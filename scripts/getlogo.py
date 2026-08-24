#!/usr/bin/env python3
"""
getlogo — find the business's own mark and put it where the kit can use it.

  python3 getlogo.py <site-url> <assets-dir>

WHY. A taqueria build shipped a page with no mark at all. Their site had one, sitting
in the header as <img class="jw-mobile-logo">, and nothing in the pipeline ever looked
for it. The kit has had a slot for it the whole time (nav.logo -> .gl-nav-mark). The
operator noticed before any check did, because no check existed.

A mark is worth more than its pixels: it is the one asset that is unmistakably theirs,
it makes the masthead look designed rather than typed, and it costs one request.

Looks in four places, best first:
  1  <img> in a header/nav whose class, id, src or alt says logo / mark / brand
  2  <link rel="apple-touch-icon">   — usually the largest clean square available
  3  <link rel="icon">               — the favicon, often a real mark at 32-192px
  4  og:image                        — last resort; frequently a photo, not a mark
"""
import io, os, re, sys, urllib.parse, urllib.request
from PIL import Image

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
WORD = re.compile(r'logo|mark|brand|crest|emblem', re.I)


def get(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def candidates(html, base):
    out = []
    head = html[:40000]

    # 1 · a header image that calls itself a logo
    for m in re.finditer(r'<img\b[^>]*>', html[:120000], re.I):
        tag = m.group(0)
        if WORD.search(tag):
            src = re.search(r'\bsrc=["\']([^"\']+)', tag, re.I)
            if src:
                out.append(("header img", urllib.parse.urljoin(base, src.group(1))))

    # 2 · apple-touch-icon, usually the biggest clean square a site publishes
    for m in re.finditer(r'<link\b[^>]*apple-touch-icon[^>]*>', head, re.I):
        h = re.search(r'\bhref=["\']([^"\']+)', m.group(0), re.I)
        if h:
            out.append(("apple-touch-icon", urllib.parse.urljoin(base, h.group(1))))

    # 3 · the favicon
    for m in re.finditer(r'<link\b[^>]*rel=["\'][^"\']*icon[^"\']*["\'][^>]*>', head, re.I):
        h = re.search(r'\bhref=["\']([^"\']+)', m.group(0), re.I)
        if h:
            out.append(("favicon", urllib.parse.urljoin(base, h.group(1))))
    out.append(("favicon.ico", urllib.parse.urljoin(base, "/favicon.ico")))

    # 4 · og:image, which is as often a dish as a mark
    for m in re.finditer(r'<meta\b[^>]*og:image[^>]*>', head, re.I):
        c = re.search(r'\bcontent=["\']([^"\']+)', m.group(0), re.I)
        if c:
            url = c.group(1).replace("&#x2F;", "/").replace("&#x3A;", ":").replace("&amp;", "&")
            out.append(("og:image", urllib.parse.urljoin(base, url)))

    seen, uniq = set(), []
    for why, u in out:
        if u not in seen:
            seen.add(u); uniq.append((why, u))
    return uniq


def knockout_white(im):
    """A mark saved on a flat white card becomes a white rectangle on a dark masthead.
       A taqueria mark arrived exactly like that: 1495x1039, no alpha, corners pure white.
       Keying the white to transparency keeps the artwork and loses the card. Only done
       when the image really is artwork-on-white — all four corners white and most of the
       frame near-white — so a photograph is never punched full of holes."""
    import numpy as _np
    if im.mode in ("RGBA", "LA") and _np.asarray(im.convert("RGBA"))[:, :, 3].min() < 250:
        return im, False                       # it already has real transparency
    rgb = _np.asarray(im.convert("RGB"), dtype=_np.float32) / 255
    h, w = rgb.shape[:2]
    k = max(6, min(h, w) // 40)
    corners = _np.concatenate([rgb[:k, :k].reshape(-1, 3), rgb[:k, -k:].reshape(-1, 3),
                               rgb[-k:, :k].reshape(-1, 3), rgb[-k:, -k:].reshape(-1, 3)])
    if corners.min() < 0.88:
        return im, False                       # not sitting on a white card
    white = rgb.min(2)                          # how close each pixel is to pure white
    if (white > 0.92).mean() < 0.45:
        return im, False                       # mostly ink — probably a photo, leave it
    alpha = _np.clip((0.96 - white) / 0.34, 0, 1)
    out = _np.dstack([rgb, alpha]) * 255
    return Image.fromarray(out.astype("uint8"), "RGBA"), True


def main(argv):
    if len(argv) < 2:
        print(__doc__.strip()); return 1
    url, dest = argv[0], argv[1]
    if not url.startswith("http"):
        url = "https://" + url
    os.makedirs(dest, exist_ok=True)

    try:
        html = get(url).decode("utf-8", "ignore")
    except Exception as e:
        print(f"  could not read {url}: {e}"); return 1

    print(f"\n  looking for their mark on {url}")
    best = None
    for why, u in candidates(html, url)[:10]:
        try:
            raw = get(u, 15)
            im = Image.open(io.BytesIO(raw))
            w, h = im.size
        except Exception:
            print(f"    ·  {why:17} unreadable   {u[:58]}")
            continue
        ratio = max(w, h) / max(1, min(w, h))
        # a mark is small-ish and roughly square or a wide lockup; a hero photo is neither
        score = (w * h) ** 0.5 * (1.6 if why == "header img" else 1.0) / (1 + max(0, ratio - 3))
        print(f"    ·  {why:17} {w}x{h:<6} score {score:6.0f}   {os.path.basename(u)[:34]}")
        if w < 24 or h < 24:
            continue
        if best is None or score > best[0]:
            best = (score, why, u, raw, im.format or "PNG", (w, h))

    if not best:
        print("  no mark found. The masthead will be their name set in type, which is fine —"
              "\n  but check the site header yourself before accepting that.")
        return 2

    _, why, u, raw, fmt, (w, h) = best
    ext = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp", "GIF": "gif",
           "ICO": "png", "SVG": "svg"}.get(fmt.upper(), "png")
    out = os.path.join(dest, f"logo_mark.{ext}")
    im = Image.open(io.BytesIO(raw))
    im, knocked = knockout_white(im)
    if knocked or fmt.upper() == "ICO":
        out = os.path.splitext(out)[0] + ".png"
        im.save(out)
    else:
        open(out, "wb").write(raw)
    print(f"\n  KEPT  {os.path.basename(out)}  {w}x{h}  (from {why})")
    print(f"  Put it in the spec as:   \"nav\": {{ \"logo\": \"{out}\" }}")
    print("  The kit renders it as .gl-nav-mark beside their name.")
    return 0


sys.exit(main(sys.argv[1:]))

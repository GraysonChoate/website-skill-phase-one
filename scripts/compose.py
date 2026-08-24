#!/usr/bin/env python3
"""
compose — turn a small JSON spec into the finished single-file page.

    p1 compose page.json out.html

WHY. Measured across four builds: the model spends 28-47% of every run READING AND
GREPPING ITS OWN HTML, plus another 10-15% editing it. Actual research is 3-6% and
composing is 9%. The loop — write HTML, read it back, hunt for the thing the audit
named, edit, re-read — is the whole cost.

A spec is ~120 lines instead of ~3000. You change one field and re-render. There is
no HTML to navigate, no geometry to get wrong, no grep.

SPEC (every field optional unless marked):
{
  "business": "<Their Name>",                 // required
  "title":    "<Their Name> — <City>",
  "manifest": "…the full PHASE 1 MANIFEST text…",
  "tokens":   {"g1":"#f7f2e8","g2":"#e6d3b2","warm":"#d8a24a","accent":"#c98822",
               "ink":"#1d160f","navbg":"#1a1410","navink":"#f6efe2"},
  "fonts":    {"display":"Georgia, serif", "text":"-apple-system, system-ui, sans-serif"},
  "nav":      {"brand":"<Their Name>", "logo":"assets/mark.png", "links":["...","..."]},
  "sections": [ {...}, ... ]
}

SECTION TYPES — pick one per screen, nothing else to decide:
  hero    image, eyebrow, h, sub
  (nav takes an optional "logo": path — always use their mark if they have one)
  split   image, eyebrow, h, body, flip:true
  quiet   h, note                      <- every page needs exactly one
  band    image, eyebrow, h, body
  hold    image_a, image_b, eyebrow, h, body   <- a pin that crossfades. At most ONE per page.
  num     image, number, label, body
  gallery eyebrow, h, images:[...]
  list    eyebrow, h, items:[{image,h,body,meta}]
  quote   eyebrow, h, items:[{q,cite}]
  facts   eyebrow, h, cols:[{h,lines:[...]}]
  foot    cols:[{h,lines:[...]}], note

IMAGE SIZE PER SLOT — hero/band/hold want 1400px+, split/num 800px+, gallery 600px+.
  hero, band and hold RESCUE anything smaller: the sharp original is placed at its own
  native size on a blurred wash of itself, so nothing is upscaled and nothing is lost.
  A build once had an 812px storefront photograph — the hand-painted sign, the dog, the
  neon — and the old hard gate dropped it silently. It shipped a comics shelf instead and
  told the wrong story about the business. The other slots still refuse: fetch a bigger one.

MOTION IS PLACED FOR YOU. Do not hand-roll it and do not add your own scroll code:
  hero     IMG-01 slow reframe + TYP-03 tracking open on the headline
  split    DEP-01 multi-plane parallax, alternating direction down the page
  band     REV-01 gradient mask wipe
  hold     IMG-01 reframe, so a pinned screen pays for the scroll it takes
  quiet    TYP-03 tracking open
  gallery  DEP-01 parallax, staggered so the grid reads as planes
  quote    REV-01 wipe upward
  num      TYP-06 counter roll
  Every run prints a SCROLL SCORE naming what it placed. Copy those CARD-IDs into the
  manifest. Two runs in a row shipped a page whose only motion was a fade because they
  hand-rolled it; the audit measured 111 property changes across an entire scroll.
"""
import sys, os, json, base64, html, re
from PIL import Image

S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def b64(p):
    if not p: return ""
    if p.startswith("data:"): return p
    if not os.path.exists(p):
        MISSING.append(p); sys.stderr.write(f"  MISSING IMAGE: {p}\n"); return ""
    ext = p.rsplit('.', 1)[-1].lower()
    mime = 'jpeg' if ext in ('jpg', 'jpeg') else ext
    return f"data:image/{mime};base64," + base64.b64encode(open(p, 'rb').read()).decode()

def dims(p):
    try: return Image.open(p).size
    except Exception: return (None, None)

def scrim_for(path, zone="left"):
    """How dark must the wash be for type to read on THIS photograph?

    A fixed scrim is wrong twice: a snow scene stays unreadable and a dark interior goes
    muddy for no reason. Measure the luma where the text will actually sit — the left band
    for a hero, the centre for a band — and scale the wash to it.

    Returns (opacity, note). Opacity is what --gl-scrim gets."""
    try:
        im = Image.open(path).convert("RGB").resize((160, 160), Image.LANCZOS)
    except Exception:
        return 0.62, "unreadable file — default"
    import numpy as _np
    a = _np.asarray(im, dtype=_np.float32)
    lin = _np.where(a/255 <= .03928, (a/255)/12.92, (((a/255)+.055)/1.055)**2.4)
    L = .2126*lin[:,:,0] + .7152*lin[:,:,1] + .0722*lin[:,:,2]
    # WHERE THE TYPE ACTUALLY SITS. The headline lands in the middle third, not the top —
    # measuring the whole frame let a dark-on-average photo through whose type ran across
    # bright DVD spines. Verified by looking: the number passed, the page did not.
    band = L[52:132, :96] if zone == "left" else L[52:132, 32:128]
    mean = float(band.mean())
    p90  = float(_np.percentile(band, 90))
    # BUSY BEATS DARK. Type over high-frequency clutter is hard to read at any mean luma —
    # a wall of book spines is the worst case and it is exactly what these businesses have.
    gx   = _np.abs(_np.diff(band, axis=1, prepend=band[:, :1]))
    busy = float(gx.mean()) * 6.0
    target = 0.135   # operator's eye, not the check: 0.16 read as 'a smidge too light'
    # busy dominates: a wall of book spines at mean-luma 0.11 still eats white type.
    # Calibrated by LOOKING at the rendered frame, not by the contrast number, which
    # passed a headline that was plainly hard to read.
    ref = (mean * .30) + (p90 * .35) + (busy * 1.25)
    alpha = 0.0 if ref <= target else min(0.88, 1 - (target / max(ref, 1e-3)))
    alpha = max(0.46, round(alpha, 2))
    if   alpha >= .74: note = "bright or very busy — heavy wash"
    elif alpha >= .60: note = "bright"
    elif alpha >= .48: note = "mid"
    else:              note = "dark and calm — light wash"
    return alpha, f"{note} (mean {mean:.2f}, p90 {p90:.2f}, busy {busy:.2f})"

# Minimum native width per slot. A build placed a 242x215 thumbnail in a full-bleed
# section and it rendered at 1101x978 — a 4.5x upscale the operator called "just awful,
# a bunch of blurry images plopped in". The slot map warned about it and nothing enforced it.
SLOT_MIN = {"hero":1400, "band":1400, "hold":1400, "split":800, "num":800,
            "gallery":600, "list":300, "quiet":0, "quote":0, "facts":0, "foot":0}
REJECTED = []
RESCUED  = []
SCRIM_LOG = []
SCORE     = []
_SEQ      = {}

# THE SCROLL SCORE — assigned here, not left to the build.
# Two runs in a row shipped a page whose only motion was a fade, both times with the
# effects library unopened. The audit measured it: 111 property changes across a whole
# scroll, scroll-timeline elements 0, filter/clip/tracking families untouched. Asking
# for effects in prose has now failed twice, so the composer places them itself.
# Names are Toolroom CARD-IDs so the manifest and the audit speak the same language.
CARD = {"track":"TYP-03 tracking open", "split":"TYP-02 line mask reveal",
        "odo":"TYP-06 counter roll",    "wipe":"REV-01 gradient mask wipe",
        "parallax":"DEP-01 multi-plane parallax", "reframe":"IMG-01 slow reframe",
        "reveal":"REV-03 proportional fill", "grain":"AMB-01 animated film grain",
        "lume":"AMB-02 aurora drift"}

def place(kind, where, note=""):
    """Record a motion placement and return the attribute markup for it."""
    _SEQ[kind] = _SEQ.get(kind, 0) + 1
    SCORE.append((CARD.get(kind, kind), where, note))
    return ""


def focus_of(p):
    """Where is the subject? Detail concentrates where a photograph is about something —
       but SKY is full of detail and about nothing. A storefront shot centre-cropped on
       edge energy alone lands on the clouds and guillotines the sign, which is the only
       part of the frame that says whose shop this is. So sky is suppressed first."""
    import numpy as _np
    from PIL import Image as _I
    im = _I.open(p).convert("RGB").resize((64, 64), _I.LANCZOS)
    a  = _np.asarray(im, dtype=_np.float32) / 255.0
    g  = a.mean(2)
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    # sky: blue leads, bright, and low red — plus overcast white, which is bright and flat
    sky = ((B > R + .04) & (B > .35) & (g > .45)) | (g > .82)
    rows = _np.arange(64)[:, None] / 63.0
    sky = sky & (rows < .72)                      # only the upper part can be sky
    w = _np.abs(_np.diff(g, axis=0, prepend=g[:1, :])) + \
        _np.abs(_np.diff(g, axis=1, prepend=g[:, :1]))
    w = w * (~sky)                                # detail in the sky is not subject
    sat = (a.max(2) - a.min(2))
    w = w + sat * .35                             # colour draws the eye too
    if w.sum() < 1e-4: return "50% 50%"
    ys, xs = _np.mgrid[0:64, 0:64]
    cy = float((w * ys).sum() / w.sum()) / 63.0
    cx = float((w * xs).sum() / w.sum()) / 63.0
    clamp = lambda v: max(.15, min(.85, v))
    return f"{clamp(cx)*100:.0f}% {clamp(cy)*100:.0f}%"

def blurthumb(p, w=48):
    """A 48px-wide copy, base64. Blurred to a wash at display size it is
       indistinguishable from the full image and weighs about two kilobytes."""
    import io, base64
    from PIL import Image as _I
    im = _I.open(p).convert("RGB")
    im = im.resize((w, max(1, round(w * im.height / im.width))), _I.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=72)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

def img(p, alt="", cls="", slot=None, extra=""):
    if not p: return ""
    w, h = dims(p)
    if slot: graphic_check(p, slot)
    need = SLOT_MIN.get(slot, 0)
    if need and w and w < need:
        # An 812px storefront photograph — the hand-painted sign, the dog, the neon BOOKS —
        # was the most characterful asset a build had, and this gate refused it outright.
        # The build silently substituted a comics shelf and the page told the wrong story
        # about the business. A resolution minimum must never make the art-direction call.
        # If the asset can still carry the frame, RESCUE it instead of dropping it: a tiny
        # blurred copy fills the bleed (blur hides any amount of upscale) and the sharp
        # original sits on top at its own native size, never stretched.
        if slot in ("hero", "band", "hold") and w >= need * 0.5:
            RESCUED.append((os.path.basename(p), f"{w}x{h}", slot, need))
            s_focus = focus_of(p)
            return (f'<div class="gl-rescue" style="--gl-rw:{w}px;--gl-rpos:{s_focus}">'
                    f'<img class="gl-rescue-bg" src="{blurthumb(p)}" alt="" aria-hidden="true">'
                    f'<img class="gl-rescue-fg" src="{b64(p)}" alt="{html.escape(alt or "")}" '
                    f'width="{w}" height="{h}"{extra}>'
                    f'</div>')
        REJECTED.append((os.path.basename(p), f"{w}x{h}", slot, need))
        return (f'<!-- REFUSED: {os.path.basename(p)} is {w}x{h}, slot "{slot}" needs {need}px+. '
                f'Placing it would upscale and read as blurry. Fetch a bigger one or change the slot. -->')
    wh = f' width="{w}" height="{h}"' if w else ""
    c  = f' class="{cls}"' if cls else ""
    return f'<img{c} src="{b64(p)}" alt="{html.escape(alt or "")}"{wh}>'

def e(t): return html.escape(str(t or ""))
def eyebrow(t): return f'<p class="eyebrow" data-gl-reveal>{e(t)}</p>' if t else ""
def head(t, lvl="h2", extra=""):
    return f'<{lvl} class="gl-display" data-gl-split="line"{extra}>{e(t)}</{lvl}>' if t else ""
def body(t): return f'<p data-gl-reveal>{e(t)}</p>' if t else ""

_FIELDS = None
def fields_for(t):
    """Valid field names per section type, read out of sec() itself so this can never
       drift. A run opened compose.py EIGHT times — 144KB of source re-billed into
       context — working out what a section accepts. It never needed to: it just had
       no way to ask. Now a wrong key answers the question at the moment it is asked."""
    global _FIELDS
    if _FIELDS is None:
        import re as _re, inspect
        src = inspect.getsource(sec)
        _FIELDS = {}
        for blk in _re.split(r'\n    if t == "', src)[1:]:
            _FIELDS[blk[:blk.index('"')]] = set(_re.findall(r's\.get\("([a-z_]+)"', blk))
    return _FIELDS.get(t, set())

def check_spec(sections):
    problems = []
    for n, s in enumerate(sections):
        t = s.get("type")
        known = fields_for(t)
        if not known:
            problems.append(f'  section {n}: type "{t}" is not a section type. '
                            f'Valid: {", ".join(sorted(_FIELDS))}')
            continue
        for k in s:
            if k != "type" and k not in known:
                problems.append(f'  section {n} ({t}): "{k}" is ignored — '
                                f'{t} takes: {", ".join(sorted(known))}')
    if problems:
        print("\n  SPEC WARNINGS — these fields did nothing:")
        for x in problems: print(x)
        print("  Run compose.py with no arguments for the whole format. Do not read the source.")


GRAPHICS = []
MISSING  = []
MARK_REJECT = []
def graphic_check(path, slot):
    """Is this a photograph, or a sign someone wrote with a marker? Small businesses post
       far more announcements than photographs, and a text card placed as a photograph is
       the single most damaging thing on a page — an operator reviewing a build called it
       "weird images oddly placed... a lot of randomness for no reason". imagesmith has
       had this detector all along and nothing in the pipeline ever ran it. This is the
       last gate before the pixel is inlined, so it runs here."""
    try:
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "imagesmith", os.path.join(os.path.dirname(os.path.abspath(__file__)), "imagesmith.py"))
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        from PIL import Image as _I
        is_g, why = mod.is_graphic(_I.open(path))
        if is_g: GRAPHICS.append((os.path.basename(path), slot, why))
    except Exception:
        pass


_ATMOS_N = [0]
def atmos(kind):
    """EVERY SECTION GETS AIR IN IT. The composer dressed the hero — gl-lume, gl-grain —
       and left the other eight sections bare, so the page alternated between a cinematic
       opening and flat coloured fields. The operator kept saying the same thing: "a lot of
       empty, unused space that could have had some kind of cool gradient or particle
       effect", and "I am still not getting that beautiful cinematic emotional scroll".
       The runtime had aurora drift, film grain and texture the whole time; nothing placed
       them. Quiet screens get the most, because they have the least else to offer, and the
       treatment rotates down the page so it reads as weather rather than wallpaper."""
    n = _ATMOS_N[0]; _ATMOS_N[0] += 1
    if kind == "quiet":                       # the emptiest screen earns the most air
        SCORE.append(("AMB-02 aurora drift + AMB-01 film grain", "quiet screen", ""))
        return " gl-lume gl-tex gl-grain"
    if kind in ("band", "hold"):              # a photograph underneath: light, not texture
        SCORE.append(("AMB-02 aurora drift", kind, ""))
        return " gl-lume gl-grain"
    if kind == "hero":
        return " gl-lume gl-grain"
    # everything else alternates so no two neighbours wear the same coat
    coats = (" gl-tex gl-grain", " gl-lume gl-grain", " gl-tex", " gl-grain gl-seam")
    pick = coats[n % len(coats)]
    SCORE.append(("AMB-01 film grain / AMB-06 colour drift", f"{kind} section", ""))
    return pick


def sec(s):
    t = s.get("type")
    if t == "hero":
        sc, why = scrim_for(s.get("image"), "left")
        SCRIM_LOG.append(("hero", os.path.basename(s.get("image") or "-"), sc, why))
        return f'''<section class="gl-hero{atmos("hero")}" style="--gl-scrim:{sc}">
{img(s.get("image"), s.get("alt",""), slot="hero", extra=" data-gl-reframe")}{place("reframe","hero image")}
<div class="gl-hero-copy">{eyebrow(s.get("eyebrow"))}{head(s.get("h"),"h1"," data-gl-track")}{place("track","hero headline")}{body(s.get("sub"))}</div>
</section>'''
    if t == "split":
        flip = " gl-split--flip" if s.get("flip") else ""
        return f'''<section class="gl-s gl-split{flip}{atmos("split")}">
<figure data-gl-parallax style="--gl-amt:{(-1)**_SEQ.get("parallax",0) * 64}px">{img(s.get("image"), s.get("alt",""), slot="split")}</figure>{place("parallax","split figure")}
<div>{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}{body(s.get("body"))}</div>
</section>'''
    if t == "quiet":
        note = f'<p class="gl-q-note" data-gl-reveal>{e(s.get("note"))}</p>' if s.get("note") else ""
        return f'''<section class="gl-quiet{atmos("quiet")}">
<h2 class="gl-q-line gl-display" data-gl-split="line" data-gl-track>{e(s.get("h"))}</h2>{place("track","quiet line")}{note}
</section>'''
    if t == "band":
        sc, why = scrim_for(s.get("image"), "left")
        SCRIM_LOG.append(("band", os.path.basename(s.get("image") or "-"), sc, why))
        return f'''<section class="gl-band{atmos("band")}" style="--gl-scrim:{sc}">
{img(s.get("image"), s.get("alt",""), slot="band", extra=' data-gl-wipe')}{place("wipe","band image")}
{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}{body(s.get("body"))}
</section>'''
    if t == "hold":
        return f'''<section class="gl-hold{atmos("hold")}">
<div class="gl-hold-stick">
{img(s.get("image_a"), s.get("alt_a",""), "gl-hold-a", slot="hold", extra=" data-gl-reframe")}{place("reframe","hold plate A")}
{img(s.get("image_b"), s.get("alt_b",""), "gl-hold-b", slot="hold")}
<div class="gl-hold-copy">{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}{body(s.get("body"))}</div>
</div></section>'''
    if t == "num":
        return f'''<section class="gl-s gl-num{atmos("num")}">
<figure>{img(s.get("image"), s.get("alt",""), slot="num")}</figure>
<div class="gl-n gl-odo" data-gl-odo>{e(s.get("number"))}</div>
<div class="gl-n-say">{eyebrow(s.get("label"))}{body(s.get("body"))}</div>
</section>'''
    if t == "gallery":
        figs = "".join(f'<figure data-gl-parallax style="--gl-amt:{28 + (n % 3) * 26}px">'
                       f'{img(i.get("src") if isinstance(i,dict) else i, (i.get("alt") if isinstance(i,dict) else ""), slot="gallery")}</figure>'
                       for n, i in enumerate(s.get("images", [])))
        if s.get("images"): place("parallax", f'gallery x{len(s.get("images", []))}')
        return f'''<section class="gl-s{atmos('gallery')}">{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}
<div class="gl-gallery">{figs}</div></section>'''
    if t == "list":
        rows = "".join(
            f'<div data-gl-reveal>{img(i.get("image"), i.get("alt",""))}<div><strong>{e(i.get("h"))}</strong>'
            f'<p>{e(i.get("body"))}</p></div><span>{e(i.get("meta"))}</span></div>'
            for i in s.get("items", []))
        return f'''<section class="gl-s{atmos('list')}">{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}
<div class="gl-list">{rows}</div></section>'''
    if t == "quote":
        qs = "".join(f'<blockquote data-gl-reveal data-gl-wipe="up">{e(i.get("q"))}<cite>{e(i.get("cite"))}</cite></blockquote>'
                     for i in s.get("items", []))
        if s.get("items"): place("wipe", f'quote x{len(s.get("items", []))}')
        # A section padded for a full screen with only 1-2 short quotes in it leaves a bare
        # rectangle bottom and top (audit checks void/breathe) — light content gets the tight
        # rhythm instead of being stretched to fill a frame it cannot fill honestly.
        tight = " gl-s--tight" if len(s.get("items", [])) <= 2 else ""
        return f'''<section class="gl-s{tight}{atmos('quote')}">{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}
<div class="gl-quote">{qs}</div></section>'''
    if t == "facts":
        cols = "".join(f'<div data-gl-reveal><h3>{e(c.get("h"))}</h3>' + "".join(f'<p>{e(l)}</p>' for l in c.get("lines", [])) + '</div>'
                       for c in s.get("cols", []))
        nlines = sum(len(c.get("lines", [])) for c in s.get("cols", []))
        tight = " gl-s--tight" if nlines <= 12 else ""
        return f'''<section class="gl-s{tight}{atmos('facts')}">{eyebrow(s.get("eyebrow"))}{head(s.get("h"))}
<div class="gl-facts">{cols}</div></section>'''
    if t == "foot":
        cols = "".join(f'<div><h3>{e(c.get("h"))}</h3>' + "".join(f'<p>{e(l)}</p>' for l in c.get("lines", [])) + '</div>'
                       for c in s.get("cols", []))
        note = f'<p class="gl-foot-note">{e(s.get("note"))}</p>' if s.get("note") else ""
        return f'''<footer class="gl-s gl-s--tight"><div class="gl-facts">{cols}</div>{note}</footer>'''
    sys.stderr.write(f"  UNKNOWN SECTION TYPE: {t}\n"); return ""

def build(spec):
    css = open(f"{S}/runtime/gl.css").read()
    js  = open(f"{S}/runtime/gl.js").read()
    tk  = spec.get("tokens", {}); fo = spec.get("fonts", {})
    vars_ = " ".join(f"--gl-{k}:{v};" for k, v in tk.items())
    nav = spec.get("nav", {})
    navhtml = ""
    if nav:
        links = "".join(f'<a href="#">{e(l)}</a>' for l in nav.get("links", []))
        # A LOGO LOCKUP, not just a word. If they have a mark, use it — a build graded a
        # client mascot for a list icon and never thought to put it in the masthead.
        mark = nav.get("logo")
        # A MARK IS ARTWORK, NOT A PHOTOGRAPH. A build could not find the real logo and put
        # a cropped photo of bread rolls in the masthead instead — a 40px rectangle of
        # blurry food beside the name, which reads as a mistake rather than a brand. The
        # graphic detector separates them cleanly: a drawn mark is flat and hard-edged, a
        # photograph is neither. Their real logo scored .63 flat; the bread scored .09.
        if mark and os.path.exists(mark):
            before = len(GRAPHICS)
            graphic_check(mark, "logo")
            if len(GRAPHICS) == before:          # not detected as artwork -> it is a photo
                MARK_REJECT.append(os.path.basename(mark))
                mark = None
            else:
                GRAPHICS[:] = [x for x in GRAPHICS if x[1] != "logo"]
        mw, mh = dims(mark) if mark and os.path.exists(mark) else (0, 0)
        lock = (f'<img class="gl-nav-mark" src="{b64(mark)}" alt="{e(spec.get("business"))} mark" width="{mw}" height="{mh}">'
                if mark and os.path.exists(mark) else "")
        navhtml = (f'<header class="gl-nav">{lock}'
                   f'<strong>{e(nav.get("brand", spec.get("business")))}</strong>'
                   f'<nav class="gl-nav-end">{links}</nav></header>')
    man = spec.get("manifest", "")
    manifest = f"<!--\n{man}\n-->\n" if man else ""
    check_spec(spec.get("sections", []))
    sections = "\n".join(sec(s) for s in spec.get("sections", []))
    return f"""<!DOCTYPE html>
{manifest}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(spec.get("title") or spec.get("business"))}</title>
<style>
*{{box-sizing:border-box}}
body{{margin:0;color:var(--gl-ink,#1d160f);
  font:400 17px/1.65 {fo.get("text","-apple-system,system-ui,sans-serif")};
  {vars_}}}
.gl-display{{font-family:{fo.get("display","Georgia,serif")}}}
h1.gl-display{{font-size:clamp(46px,7.5vw,112px);line-height:.94;font-weight:400;
  letter-spacing:-.022em;margin:0 0 .35em;padding-block:.08em .16em}}
h2.gl-display{{font-size:clamp(36px,5.2vw,72px);line-height:1;font-weight:400;
  letter-spacing:-.02em;margin:0 0 .4em;padding-block:.06em .14em}}
.eyebrow{{font:600 11px/1 ui-monospace,monospace;letter-spacing:.3em;text-transform:uppercase;
  opacity:.62;margin:0 0 1rem}}
.gl-hero-copy{{padding:var(--gl-bar,76px) var(--gl-pad,7vw) 0;color:#fff}}
.gl-hero-copy > *{{max-width:22ch}}
.gl-hero-copy .eyebrow{{max-width:none;line-height:1.55}}
.gl-hero-copy > p{{max-width:44ch}}
.gl-hero-copy .eyebrow{{color:#fff;opacity:1;text-shadow:0 1px 14px rgba(0,0,0,.7)}}
.gl-hero-copy p{{color:#fff;opacity:.94;text-shadow:0 1px 16px rgba(0,0,0,.6)}}
.gl-hero-copy h1{{color:#fff;text-shadow:0 2px 22px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.8)}}
.gl-foot-note{{margin-top:3rem;font-size:.72rem;opacity:.5}}
.gl-nav-mark{{height:30px;width:auto;object-fit:contain;margin-right:.7rem}}
</style>
<style>{css}</style>
<body data-gl-ground>
{navhtml}
{sections}
<script>{js}</script>
</body>"""

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    spec = json.load(open(sys.argv[1]))
    out = build(spec)
    open(sys.argv[2], "w").write(out)
    n = len(spec.get("sections", []))
    print(f"  composed {sys.argv[2]} · {n} sections · {len(out)//1024}KB")
    if MARK_REJECT:
        print(f"\n  MASTHEAD MARK REFUSED — {MARK_REJECT[0]} is a photograph, not a mark.")
        print("      A drawn logo is flat and hard-edged; a photograph is neither, and shrunk")
        print("      into a 40px box beside their name it reads as a mistake. Run:")
        print("          p1 logo <their-site-url>")
        print("      It looks in the header, the favicon and og:image. If there genuinely is no")
        print("      mark, leave nav.logo out — their name set well in type is the better answer.")

    if MISSING:
        print(f"\n  *** {len(MISSING)} IMAGE(S) DID NOT EXIST — the page has empty frames where")
        print("      photographs should be. This is not a warning, the page is not finished:")
        for m in MISSING[:8]: print(f"        {m}")
        print("      Check the paths in the spec against what is actually on disk.")

    if GRAPHICS:
        print("\n  NOT PHOTOGRAPHS — these read as signs, flyers or scanned documents:")
        for nm, slot, why in GRAPHICS:
            print(f"    {nm:36} in {slot:8} flat={why['flat']} sat={why['sat']} hard={why['hard']}")
        print("    A marker-pen sign blown up to half a screen is the thing operators call")
        print("    \"weird images oddly placed\". Use a real photograph, or place this small")
        print("    as an artefact inside a wider frame — never as the picture of the section.")

    if SCORE:
        agg = {}
        for card, where, _ in SCORE:
            agg.setdefault(card, []).append(where)
        print("\n  SCROLL SCORE · placed by the composer, named in Toolroom cards:")
        for card in sorted(agg):
            w = agg[card]
            print(f"    {card:34} {len(w)}x  {', '.join(w[:3])}{' …' if len(w) > 3 else ''}")
        print(f"    {len(agg)} distinct cards over {len(SCORE)} placements — "
              f"copy these CARD-IDs into the manifest.")

    if SCRIM_LOG:
        print("\n  SCRIM · darkness set from each image, not guessed:")
        for kind, nm, sc, why in SCRIM_LOG:
            print(f"    {kind:5} {nm[:30]:32} --gl-scrim:{sc}   {why}")
    if REJECTED:
        print(f"\n  REFUSED {len(REJECTED)} image(s) — too small for the slot, would have rendered blurry:")
        for nm, sz, sl, need in REJECTED:
            print(f"    {sz:>10}  {nm[:34]:36} slot \"{sl}\" needs {need}px+")
        print("    Those sections now have a GAP. Fill them properly:")
        print("      p1 fetch assets/ \"<OBJECT> <SETTING>\" -n 6")
        print("    or move the image to a smaller slot (gallery/list) and put a real one here.")
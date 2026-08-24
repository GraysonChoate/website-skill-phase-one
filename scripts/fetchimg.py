#!/usr/bin/env python3
"""
fetchimg — go and get real photographs. ONE COMMAND, no browser.

    p1 fetch assets/ "used bookstore stacked paperbacks" -n 8
    p1 fetch assets/ "concha pan dulce bakery case" "jebena coffee ceremony"

Queries the Openverse and Wikimedia Commons APIs, downloads full-resolution originals,
measures them, and keeps only what is large enough to place. No scraping, no rate limits,
no browser required.

WHY THIS EXISTS. Across seven measured builds, not one ever downloaded an off-site
photograph. Every run opened a search, looked at it, and took nothing — then stretched a
90-pixel strip to 820px and left dead space where the pictures ran out. The manual chain
was five calls per image and it never once got made. This is one call for eight images.

These pages are never published; every image is replaced by commissioned photography once
the client signs. A sharp, specific placeholder beats a hole, a stretch or a procedural
texture every time — see rung 4.5 in references/04-imagery.md.

SEARCH THE OBJECT, NOT THE CATEGORY:
   good  "used bookstore stacked paperbacks warm light"   "concha pan dulce bakery case"
   bad   "bookstore"                                       "mexican bakery"

Afterwards:  grade.py <dir>   then   harvest.py <dir>
Record every file as PLACEHOLDER in the manifest.
"""
import sys, os, re, io, json, time, hashlib, urllib.parse as up, urllib.request as ur
from PIL import Image

# Wikimedia enforces a User-Agent policy and returns 429 to generic agents. It must
# name the tool and a contact. Without this, 7 of 8 downloads were refused.
UA   = ("GroundedLabsPhaseOne/1.0 (https://github.com/grounded-labs; concept-mockups) "
        "python-urllib/3")
THROTTLE = 0.4   # be a good citizen; unthrottled bursts get the whole run blocked
MINW = 1100
MAXW = 2600

def api(url):
    try:
        r = ur.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
        return json.loads(ur.urlopen(r, timeout=18).read().decode("utf-8", "ignore"))
    except Exception as e:
        sys.stderr.write(f"    (api: {str(e)[:60]})\n"); return None

def blob(url):
    time.sleep(THROTTLE)
    try:
        r = ur.Request(url, headers={"User-Agent": UA})
        return ur.urlopen(r, timeout=25).read()
    except Exception:
        return None

def openverse(q, k=24):
    d = api("https://api.openverse.org/v1/images/?q=" + up.quote(q) +
            f"&page_size={k}&mature=false")
    if not d: return []   # 401 = anonymous quota spent; Wikimedia carries the run
    return [(r.get("url"), r.get("width") or 0, r.get("height") or 0,
             (r.get("source") or "openverse")) for r in d.get("results", []) if r.get("url")]

def wikimedia(q, k=14):
    d = api("https://commons.wikimedia.org/w/api.php?action=query&generator=search"
            "&gsrnamespace=6&gsrsearch=" + up.quote(q) +
            f"&gsrlimit={k}&prop=imageinfo&iiprop=url|size&iiurlwidth=2000&format=json")
    if not d: return []
    out = []
    for v in ((d.get("query") or {}).get("pages") or {}).values():
        ii = (v.get("imageinfo") or [{}])[0]
        u = ii.get("thumburl") or ii.get("url")
        if u: out.append((u, ii.get("thumbwidth") or ii.get("width") or 0,
                          ii.get("thumbheight") or ii.get("height") or 0, "wikimedia"))
    return out

def main(dest, queries, n):
    os.makedirs(dest, exist_ok=True)
    kept, tried, seen = [], 0, set()
    for q in queries:
        print(f"\n  searching: {q}")
        # Wikimedia first: no key, no rate limit, reliably 2000px. Openverse is a
        # bonus and 401s once its anonymous quota is spent — never depend on it.
        #
        # THESE APIS DO STRICT AND-MATCHING. A long phrase returns zero every time:
        # "tattoo studio interior workstation" -> 0 results, "tattoo studio" -> 248.
        # The imagery doctrine correctly says search the OBJECT, not the category, which
        # produces long phrases. So start specific and shorten until something lands.
        words = q.split()
        pool = []
        for n in range(len(words), 1, -1):
            probe = " ".join(words[:n])
            pool = wikimedia(probe, 24) + openverse(probe)
            if pool:
                if n < len(words):
                    print(f'    (no hits for the full phrase — broadened to "{probe}")')
                break
        if not pool:
            print("    (nothing found even when broadened — try different words)")
        for u, w, h, src in pool:
            if len(kept) >= n: break
            if w and w < MINW: continue
            tried += 1
            b = blob(u)
            if not b:                       # one retry, slower, before giving up
                time.sleep(1.2); b = blob(u)
            if not b or len(b) < 45000: continue
            hs = hashlib.md5(b[:20000]).hexdigest()
            if hs in seen: continue
            try: im = Image.open(io.BytesIO(b)); W, H = im.size
            except Exception: continue
            if W < MINW: continue
            ar = W / max(1, H)
            if ar > 4.0 or ar < 0.4: continue
            seen.add(hs)
            im = im.convert("RGB")
            if W > MAXW:
                im = im.resize((MAXW, round(MAXW * H / W)), Image.LANCZOS); W, H = im.size
            slug = re.sub(r'[^a-z0-9]+', '-', q.lower())[:24].strip('-')
            fn = os.path.join(dest, f"src-{slug}-{len(kept)+1}.jpg")
            im.save(fn, quality=92)
            kept.append(fn)
            print(f"    ✓ {W}x{H:<5} {os.path.basename(fn)}   [{src}]")
        if len(kept) >= n: break
    print(f"\n  kept {len(kept)} of {tried} candidates (floor {MINW}px wide)")
    if kept:
        print("  NEXT:  p1 grade     then     p1 harvest     (p1 already knows the directory)")
        print("  Record each as PLACEHOLDER — replace with commissioned photography.")
        return 0
    print("  Nothing cleared the bar. Name the OBJECT, not the category, and try again.")
    return 1

if __name__ == "__main__":
    argv = sys.argv[1:]; n = 8
    if "-n" in argv:
        i = argv.index("-n"); n = int(argv[i+1]); del argv[i:i+2]
    a = [x for x in argv if not x.startswith("-")]
    if len(a) < 2: print(__doc__); sys.exit(1)
    sys.exit(main(a[0], a[1:], n))

#!/usr/bin/env python3
"""
imagesmith — you cannot create images. You can only take what exists and work it.
Every operation here turns found material into placeable material.

  probe    <img>                     what is this? size, borders, text bands, energy map
  strip    <img> <out>               remove letterbox bars, IG borders, watermark/text bands
  crops    <img> <outdir> [-n 5]     ONE photo -> N compelling crops at useful aspects
  crop     <img> <out> --box x,y,w,h [--ar 16:9]
  food     <img> <out>               warmth + saturation lift for anything edible
  layers   <img> <outdir>            split into scrim/mid/detail PNGs for parallax
  frames   <video> <outdir> [-n 8]   pull stills from a video (their clip, a YouTube grab)
  webp     <img> <out> [-q 72] [-w 1600]
  graphic  <img>                     photograph, or a poster/text card? Never place a graphic.
  triage   <dir>                     LOOK AT EVERYTHING FIRST. Classify every asset, rank hero
                                     candidates, extract the real palette, say what the set needs.
"""
import sys, os, json, subprocess
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageOps
import numpy as np

def load(p):
    im = Image.open(p); im = ImageOps.exif_transpose(im)
    return im.convert('RGB')

def energy(im, dw=180):
    """Edge/detail energy — a cheap saliency proxy. Interesting pixels have gradient."""
    g = im.convert('L').resize((dw, max(1, int(dw*im.height/im.width))), Image.LANCZOS)
    a = np.asarray(g, dtype=np.float32)
    gx = np.abs(np.diff(a, axis=1, prepend=a[:, :1]))
    gy = np.abs(np.diff(a, axis=0, prepend=a[:1, :]))
    e  = gx + gy
    # local contrast matters more than raw edges — blur and add variance
    blur = np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(4)), dtype=np.float32)
    return e + np.abs(a - blur)

def bands(im):
    """Rows that look like overlaid text/watermark: high horizontal edge density,
       low vertical variety, and unusually uniform background. Also flat letterbox bars."""
    e = energy(im); h, w = e.shape
    row = e.mean(axis=1)
    g = np.asarray(im.convert('L').resize((e.shape[1], h), Image.LANCZOS), dtype=np.float32)
    rowvar = g.std(axis=1)
    flat = rowvar < 6                                  # letterbox / solid bar
    texty = (row > row.mean() + row.std()*1.15) & (rowvar < g.std()*0.75)
    return flat, texty, h

def strip_edges(im):
    """Trim solid letterbox bars and IG white/black borders from all four sides."""
    a = np.asarray(im.convert('L'), dtype=np.float32)
    h, w = a.shape
    def scan(vals, lim):
        i = 0
        while i < lim and vals[i] < 6: i += 1
        return i
    top    = scan(a.std(axis=1), h//3)
    bottom = scan(a.std(axis=1)[::-1], h//3)
    left   = scan(a.std(axis=0), w//3)
    right  = scan(a.std(axis=0)[::-1], w//3)
    if top+bottom+left+right == 0: return im, (0,0,0,0)
    return im.crop((left, top, w-right, h-bottom)), (left, top, right, bottom)

def strip_text(im):
    """Drop text/watermark bands that sit within the outer thirds (captions, logos, chyrons)."""
    flat, texty, hh = bands(im)
    bad = flat | texty
    keep_top, keep_bot = 0, im.height
    scale = im.height / hh
    i = 0
    while i < hh//3 and bad[i]: i += 1
    keep_top = int(i*scale)
    j = 0
    while j < hh//3 and bad[hh-1-j]: j += 1
    keep_bot = im.height - int(j*scale)
    if keep_bot - keep_top < im.height*0.45: return im, False
    if keep_top == 0 and keep_bot == im.height: return im, False
    return im.crop((0, keep_top, im.width, keep_bot)), True

ASPECTS = [("hero", 16/9), ("wide", 21/9), ("portrait", 3/4), ("square", 1.0), ("tall", 2/3)]

def best_window(e, ar, im_w, im_h, dw):
    """Slide a window of the given aspect over the energy map, score by mean energy
       with a mild centre-of-mass bonus so the subject isn't glued to an edge."""
    eh, ew = e.shape
    sc = im_w/ew
    best = None
    for frac in (1.0, 0.82, 0.66, 0.5):
        if ar >= im_w/im_h:
            w = im_w*frac; h = w/ar
        else:
            h = im_h*frac; w = h*ar
        if w > im_w or h > im_h: continue
        ww, hh = max(2,int(w/sc)), max(2,int(h/sc))
        if ww > ew or hh > eh: continue
        step = max(1, min(ww, hh)//8)
        for y in range(0, eh-hh+1, step):
            for x in range(0, ew-ww+1, step):
                win = e[y:y+hh, x:x+ww]
                s = float(win.mean())
                # prefer windows whose own energy is off-centre-ish (subject placement)
                cy, cx = win.shape[0]//2, win.shape[1]//2
                s += float(win[cy//2:cy+cy//2, cx//2:cx+cx//2].mean())*0.25
                s *= (0.85 + 0.15*frac)          # mild bias to tighter, more decisive crops
                if best is None or s > best[0]:
                    best = (s, int(x*sc), int(y*sc), int(ww*sc), int(hh*sc))
    return best

def is_graphic(im):
    """Photograph or graphic? Small businesses post far more announcements than photos —
    eleven Instagram posts from a real bookshop were two photographs, five holiday-hours
    text cards, three event flyers and a car park. A text card inlined as a hero is the
    worst thing a page can do, and resolution checks wave it straight through."""
    import numpy as _np
    g = _np.asarray(im.convert('L').resize((260, 260), Image.LANCZOS), dtype=_np.float32)
    a = _np.asarray(im.convert('RGB').resize((160, 160), Image.LANCZOS), dtype=_np.float32)
    # 1 · flat ground: posters sit on one colour, photographs almost never do
    hist, _ = _np.histogram(g, bins=32, range=(0, 255))
    flat = float(hist.max() / hist.sum())
    # 2 · bimodal: ink on paper is two spikes, a photograph is a spread
    top2 = float(_np.sort(hist)[-2:].sum() / hist.sum())
    # 3 · colour poverty
    mx, mn = a.max(2), a.min(2)
    sat = float(_np.mean((mx - mn) / (mx + 1e-6)))
    # 4 · hard edges everywhere (type), not soft gradients (optics)
    gx = _np.abs(_np.diff(g, axis=1, prepend=g[:, :1]))
    hard = float((gx > 60).mean())
    score = (flat > .34) + (top2 > .52) + (sat < .17) + (hard > .055)
    return score >= 2, dict(flat=round(flat,3), top2=round(top2,3),
                            sat=round(sat,3), hard=round(hard,3), score=score)

def cmd_graphic(p):
    im = load(p); g, m = is_graphic(im)
    print(f"  {'GRAPHIC — do not place as a photograph' if g else 'photograph (probably)'}  {m}")
    if not g:
        print("  NOTE: this is a PRE-FILTER, not a verdict. Measured on a real Instagram pull it")
        print("  caught 4 of 9 graphics — every pure text card, but NOT a poster or flyer built")
        print("  on top of a photograph, which reads as a photograph to every statistic here.")
        print("  LOOK AT THE CONTACT SHEET. Only your eyes catch a flyer with a picture behind it.")

def cmd_probe(p):
    im = load(p); e = energy(im)
    _, st = strip_edges(im); _, had = strip_text(im)
    flat, texty, hh = bands(im)
    print(json.dumps({
        "file": os.path.basename(p), "w": im.width, "h": im.height,
        "aspect": round(im.width/im.height, 3),
        "border_px": {"l": st[0], "t": st[1], "r": st[2], "b": st[3]},
        "text_bands_found": bool(had),
        "flat_rows_pct": round(float(flat.mean())*100, 1),
        "energy_mean": round(float(e.mean()), 1),
        "energy_spread": round(float(e.std()), 1),
        "verdict": ("flat/low-detail — crop hard or use as a ground, not a hero"
                    if float(e.mean()) < 14 else "has detail — crops will hold up")
    }, indent=2))

def cmd_strip(p, out):
    im = load(p)
    im, st = strip_edges(im)
    im, had = strip_text(im)
    im.save(out, quality=95)
    print(f"  stripped borders {st} · text-bands {'yes' if had else 'no'} → {im.width}x{im.height} {out}")

def cmd_crops(p, outdir, n=5):
    os.makedirs(outdir, exist_ok=True)
    im = load(p); im, _ = strip_edges(im); im, _ = strip_text(im)
    e = energy(im)
    base = os.path.splitext(os.path.basename(p))[0]
    made = []
    for name, ar in ASPECTS[:n]:
        b = best_window(e, ar, im.width, im.height, e.shape[1])
        if not b: continue
        _, x, y, w, h = b
        c = im.crop((x, y, x+w, y+h))
        if c.width < 600: c = c.resize((900, int(900*c.height/c.width)), Image.LANCZOS)
        o = os.path.join(outdir, f"{base}--{name}.webp")
        c.save(o, "WEBP", quality=80)
        made.append((name, f"{c.width}x{c.height}", o))
    print(f"  {len(made)} crops from one photo:")
    for m in made: print(f"    {m[0]:<9} {m[1]:<12} {m[2]}")
    print("  ONE photo is five images. This is how six assets fill a whole page.")

def cmd_crop(p, out, box, ar=None):
    im = load(p); x,y,w,h = [int(v) for v in box.split(',')]
    c = im.crop((x,y,x+w,y+h))
    c.save(out, quality=95); print(f"  {c.width}x{c.height} → {out}")

def cmd_food(p, out):
    """Anything edible must look appetising: never dull, never muted, never sepia.
       This CONVERGES to a target band — it lifts a flat photo and rescues an over-cooked one."""
    def stats(x):
        a = np.asarray(x, dtype=np.float32)
        mx, mn = a.max(2), a.min(2)
        return float(np.mean((mx-mn)/(mx+1e-6))), float(a[:,:,0].mean()-a[:,:,2].mean()), float(a.mean())
    TSAT, TWARM, TLUMA = 0.60, 26.0, 132.0      # appetising, natural, not sepia
    im = load(p); s0, w0, l0 = stats(im)
    a = np.asarray(im, dtype=np.float32)
    # warmth: move R-B toward target, in either direction
    d = (TWARM - w0) * 0.55
    a[:,:,0] += d*0.5; a[:,:,2] -= d*0.5
    a = np.clip(a, 0, 255)
    im = Image.fromarray(a.astype('uint8'))
    s1, w1, l1 = stats(im)
    im = ImageEnhance.Color(im).enhance(float(np.clip(1 + (TSAT-s1)*1.5, 0.85, 1.55)))
    im = ImageEnhance.Brightness(im).enhance(float(np.clip(1 + (TLUMA-l1)/520, 0.94, 1.14)))
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=42, threshold=3))
    # converge: clipping and the saturation lift both re-widen warmth, so iterate
    for _ in range(6):
        _, wn, _ = stats(im)
        if abs(wn - TWARM) < 2.5: break
        a = np.asarray(im, dtype=np.float32); dd = (TWARM - wn) * 0.7
        a[:,:,0] += dd*0.5; a[:,:,2] -= dd*0.5
        im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    s2, w2, l2 = stats(im)
    if out.lower().endswith('.webp'): im.save(out, "WEBP", quality=82)
    else: im.save(out, quality=95)
    print(f"  saturation {s0:.3f} -> {s2:.3f} (target {TSAT})")
    print(f"  warmth R-B {w0:+.1f} -> {w2:+.1f} (target {TWARM:+.0f})")
    print(f"  luma       {l0:.1f} -> {l2:.1f} (target {TLUMA:.0f})")
    print(f"  {os.path.getsize(out)//1024}KB -> {out}")

def cmd_layers(p, outdir):
    """A flat photo cannot move. Split it and the parts can move at different rates."""
    os.makedirs(outdir, exist_ok=True)
    im = load(p); base = os.path.splitext(os.path.basename(p))[0]
    g = np.asarray(im.convert('L'), dtype=np.float32)
    e = np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(6)), dtype=np.float32)
    m = (e - e.min())/(np.ptp(e)+1e-6)
    detail = Image.fromarray((np.clip(m*255*1.6,0,255)).astype('uint8'))   # busy areas
    im.filter(ImageFilter.GaussianBlur(14)).save(f"{outdir}/{base}--scrim.webp","WEBP",quality=72)
    im.save(f"{outdir}/{base}--mid.webp","WEBP",quality=82)
    rgba = im.convert('RGBA'); rgba.putalpha(detail)
    rgba.save(f"{outdir}/{base}--detail.png")
    print(f"  3 layers → {outdir}/{base}--scrim|mid|detail")
    print("  Move scrim 1.15x, mid 1.0x, detail 0.88x on scroll. A still photo now has depth.")

def cmd_frames(v, outdir, n=8):
    os.makedirs(outdir, exist_ok=True)
    d = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",v],
                       capture_output=True, text=True).stdout.strip()
    try: dur = float(d)
    except: dur = 0
    if dur <= 0: print("  could not read duration"); return
    for i in range(n):
        t = dur*(i+0.5)/n
        o = os.path.join(outdir, f"frame-{i:02d}.png")
        subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i",v,"-frames:v","1","-y",o], check=False)
    got = sorted(os.listdir(outdir))
    print(f"  {len(got)} stills from {dur:.1f}s of video → {outdir}")
    print("  Now run `probe` on each and `crops` on the best. A video is a free photo shoot.")

def cmd_webp(p, out, q=72, w=1600):
    im = load(p)
    if im.width > w: im = im.resize((w, int(w*im.height/im.width)), Image.LANCZOS)
    im.save(out, "WEBP", quality=q)
    print(f"  {im.width}x{im.height} q{q} · {os.path.getsize(out)//1024}KB → {out}")


# ---------------------------------------------------------------------------
# TRIAGE — what a master does before deciding anything: lay it all out and look.
# ---------------------------------------------------------------------------
def kmeans(px, k=5, iters=12):
    px = px.astype(np.float32)
    idx = np.linspace(0, len(px)-1, k).astype(int)
    C = px[idx].copy()
    for _ in range(iters):
        d = ((px[:,None,:]-C[None,:,:])**2).sum(2)
        lab = d.argmin(1)
        for i in range(k):
            m = lab == i
            if m.any(): C[i] = px[m].mean(0)
    _, cnt = np.unique(lab, return_counts=True)
    order = np.argsort(-cnt)
    return [(tuple(int(v) for v in C[i]), float(cnt[i]/len(px))) for i in order if i < len(C)]

def hexof(c): return '#%02x%02x%02x' % c

def measure(p):
    im = load(p); w, h = im.size
    a  = np.asarray(im, dtype=np.float32)
    mx, mn = a.max(2), a.min(2)
    sat  = float(np.mean((mx-mn)/(mx+1e-6)))
    luma = float(a.mean()); warm = float(a[:,:,0].mean()-a[:,:,2].mean())
    con  = float(a.mean(2).std())
    blown   = float((a.mean(2) > 249).mean())
    crushed = float((a.mean(2) < 8).mean())
    e = energy(im); eh, ew = e.shape
    # dead space: 3x3 grid, quietest cell = where display type can live
    cells = {}
    for r,rn in enumerate(('top','middle','lower')):
        for c,cn in enumerate(('left','centre','right')):
            cells[f'{rn} {cn}'] = float(e[r*eh//3:(r+1)*eh//3, c*ew//3:(c+1)*ew//3].mean())
    quiet = min(cells, key=cells.get); qv = cells[quiet]
    ar = w/h
    small = px = a.reshape(-1,3)
    pal = kmeans(px[np.random.default_rng(0).choice(len(px), min(4000,len(px)), replace=False)], 4)

    path = []
    gfx, _gm = is_graphic(im)
    if gfx:                                  path.append('GRAPHIC-not-a-photo')
    if max(w,h) < 800:                       path.append('low-res')
    if luma < 78:                            path.append('dark')
    if luma > 190:                           path.append('washed')
    if blown > 0.06:                         path.append('blown-highlights')
    if crushed > 0.10:                       path.append('crushed-shadows')
    if sat < 0.22:                           path.append('desaturated')
    if warm > 45:                            path.append('sepia/over-warm')
    if warm < -12:                           path.append('cold/fluorescent')
    if con < 38:                             path.append('flat-contrast')
    if float(e.mean()) < 16:                 path.append('low-detail')
    if 0.70 < ar < 0.85 and max(w,h) < 1500: path.append('phone-portrait')

    if gfx:                                                          role = 'REJECT — poster/text card'
    elif 'low-res' in path or max(w,h) < 500:                        role = 'reject'
    elif float(e.mean()) < 13 and con < 42:                          role = 'texture/ground'
    elif w >= 1600 and ar >= 1.2 and qv < float(e.mean())*0.8:       role = 'HERO candidate'
    elif w >= 1600 and ar >= 1.2:                                    role = 'hero (no type space)'
    elif w >= 1100:                                                  role = 'band / full-width'
    elif ar < 0.95:                                                  role = 'column / portrait'
    else:                                                            role = 'card / grid'

    heroscore = 0.0
    if w >= 1600: heroscore += 2
    if w >= 2200: heroscore += 1
    heroscore += min(2.0, float(e.mean())/40)
    if qv < float(e.mean())*0.8: heroscore += 2          # room for type
    if 1.2 <= ar <= 2.4: heroscore += 1
    heroscore -= len([x for x in path if x in ('dark','washed','blown-highlights','flat-contrast','low-detail')])*0.9
    return dict(file=os.path.basename(p), w=w, h=h, ar=round(ar,2), luma=round(luma,1),
                sat=round(sat,3), warm=round(warm,1), contrast=round(con,1),
                detail=round(float(e.mean()),1), quiet=quiet, path=path, role=role,
                hero=round(heroscore,2), pal=[hexof(c) for c,_ in pal])

def cmd_triage(d):
    exts = ('.jpg','.jpeg','.png','.webp','.avif','.bmp','.tif','.tiff')
    files = sorted(f for f in os.listdir(d)
                   if f.lower().endswith(exts) and not f.startswith("_"))   # skip _contactsheet.png
    if not files: print("  no images in " + d); return
    rows = []
    for f in files:
        try: rows.append(measure(os.path.join(d,f)))
        except Exception as ex: print(f"  [skip] {f}: {str(ex)[:60]}")
    if not rows: return
    print(f"\n  {len(rows)} assets\n")
    print(f"  {'file':<28}{'size':<12}{'role':<22}{'hero':>5}  {'lum':>5}{'sat':>6}{'warm':>6}{'det':>5}  pathologies")
    print("  " + "-"*118)
    for r in sorted(rows, key=lambda x: -x['hero']):
        print(f"  {r['file'][:27]:<28}{str(r['w'])+'x'+str(r['h']):<12}{r['role']:<22}{r['hero']:>5.1f}"
              f"  {r['luma']:>5.0f}{r['sat']:>6.2f}{r['warm']:>+6.0f}{r['detail']:>5.0f}  {' '.join(r['path']) or '-'}")

    L = [r['luma'] for r in rows]; S = [r['sat'] for r in rows]; W = [r['warm'] for r in rows]
    spread = lambda v: max(v)-min(v)
    px = []
    for f in files[:14]:
        try:
            im = load(os.path.join(d,f)).resize((40,40), Image.LANCZOS)
            px.append(np.asarray(im, dtype=np.float32).reshape(-1,3))
        except Exception: pass
    pal = kmeans(np.vstack(px), 6) if px else []

    print(f"\n  SET PALETTE (from their actual photographs — build the page from THESE)")
    print("    " + "  ".join(f"{hexof(c)} {int(w*100)}%" for c,w in pal))
    print(f"\n  SET COHERENCE")
    print(f"    luma spread {spread(L):.0f}   saturation spread {spread(S):.2f}   warmth spread {spread(W):.0f}")
    score = (spread(L) > 45) + (spread(W) > 28) + (spread(S) > 0.34)
    if score >= 2:
        print("    -> MISMATCHED SET. Run grade.py before placing anything, or it reads as a scrapbook.")
    elif score == 1:
        print("    -> borderline; grading will help but the set will hold together without it.")
    else:
        print("    -> coherent. Warmth and luma agree across the set; place directly.")

    heroes = [r for r in rows if r['hero'] >= 4.5]
    print(f"\n  HERO")
    if heroes:
        h = max(rows, key=lambda x: x['hero'])
        print(f"    {h['file']} — {h['w']}x{h['h']}, detail {h['detail']:.0f}, quiet zone: {h['quiet']}")
        print(f"    Put the display type in the {h['quiet']}. Crop to its strongest moment, place it enormous.")
    else:
        print("    NO IMAGE IS HERO-CAPABLE. This is the most common situation and it is not a problem.")
        print("    Do one of these, in order of preference:")
        print("      1. Go to Google/Wikimedia for ONE great full-bleed image of what this business IS.")
        print("      2. Pull frames from a YouTube video (`frames`) — often better than any still they own.")
        print("      3. Build a TYPE-LED hero (HERO-01): massive display type on a graded field")
        print("         drawn from the set palette above, with their best detail crop as a supporting band.")
        print("      Never stretch a small image to fill a hero. Never use a grey box.")

    counts = {}
    for r in rows: counts[r['role']] = counts.get(r['role'],0)+1
    print(f"\n  ROLES  " + " · ".join(f"{k}: {v}" for k,v in sorted(counts.items(), key=lambda x:-x[1])))
    port = len([r for r in rows if r['ar'] < 0.95])
    if port > len(rows)*0.6:
        print("    NOTE: this set is mostly phone-portrait. Do not force them full-bleed —")
        print("    stack them as a column, an offset grid, or a scroll-driven filmstrip; and crop")
        print("    landscape details OUT of their centres for the wide bands.")
    # only flag genuinely dull/cold — a set graded to a neutral target is CORRECT, not cold
    dull = [r for r in rows if r['sat'] < 0.34 or r['warm'] < 4]
    if dull:
        print(f"    NOTE: {len(dull)} asset(s) genuinely dull or cold. If this business serves food, run `food` on those.")
    print(f"\n  ONE photo is five images — run `crops` on every keeper before you decide you are short.\n")

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(0)
    c = a[0]
    def opt(f, d=None):
        return a[a.index(f)+1] if f in a else d
    try:
        if   c=="probe":  cmd_probe(a[1])
        elif c=="strip":  cmd_strip(a[1], a[2])
        elif c=="crops":  cmd_crops(a[1], a[2], int(opt("-n", 5)))
        elif c=="crop":   cmd_crop(a[1], a[2], opt("--box"), opt("--ar"))
        elif c=="food":   cmd_food(a[1], a[2])
        elif c=="layers": cmd_layers(a[1], a[2])
        elif c=="frames": cmd_frames(a[1], a[2], int(opt("-n", 8)))
        elif c=="webp":   cmd_webp(a[1], a[2], int(opt("-q",72)), int(opt("-w",1600)))
        elif c=="triage": cmd_triage(a[1])
        elif c=="graphic": cmd_graphic(a[1])
        else: print(__doc__)
    except IndexError:
        print(__doc__)

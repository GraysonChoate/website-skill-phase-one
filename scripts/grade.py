#!/usr/bin/env python3
"""
Normalise mixed-source photography to ONE grade, then emit inlined WEBP.

Images arrive from three places — their site, their Instagram, Google — shot on different
cameras under different light. Assembled unedited they read as a scrapbook. This measures each
image and corrects it toward a shared target before inlining.

  python3 grade.py <in_dir> <out_dir> [--target warm|neutral|cool] [--width 1600]

Prints a BEFORE/AFTER spread. Falling spread = the set now reads as one shoot.
"""
import sys, os, glob, base64, math
from PIL import Image, ImageEnhance, ImageStat

TARGETS = {  # mean luma, mean saturation, warm bias (R−B)
    'warm':    (128, 0.42,  14),
    'neutral': (128, 0.38,   0),
    'cool':    (126, 0.36, -10),
}

def measure(im):
    rgb = im.convert('RGB'); s = ImageStat.Stat(rgb)
    r, g, b = s.mean
    luma = 0.299*r + 0.587*g + 0.114*b
    hsv = ImageStat.Stat(rgb.convert('HSV'))
    return luma, hsv.mean[1]/255.0, r - b

def grade(im, tgt):
    tl, ts, tw = tgt
    for _ in range(2):                                   # converge, don't overshoot
        luma, sat, warm = measure(im)
        if luma > 4:
            im = ImageEnhance.Brightness(im).enhance(
                 max(.72, min(1.38, tl/luma)))
        if sat > .02:
            im = ImageEnhance.Color(im).enhance(
                 max(.55, min(1.5, ts/sat)))
        _, _, warm = measure(im)
        shift = (tw - warm) * 0.5
        if abs(shift) > 1.5:                             # channel-wise white balance
            r, g, b = im.convert('RGB').split()
            r = r.point(lambda v: max(0, min(255, v + shift*0.6)))
            b = b.point(lambda v: max(0, min(255, v - shift*0.6)))
            im = Image.merge('RGB', (r, g, b))
    return ImageEnhance.Contrast(im).enhance(1.04)

def spread(vals):
    if len(vals) < 2: return 0.0
    m = sum(vals)/len(vals)
    return math.sqrt(sum((v-m)**2 for v in vals)/len(vals))

def main():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        print(__doc__.strip()); return
    # One argument = grade in place. Every message in the toolchain says "grade.py <dir>",
    # and requiring a second one crashed the pipeline end to end.
    ind  = a[0]
    outd = a[1] if len(a) > 1 else os.path.join(a[0], "graded")
    tgt = TARGETS[a[a.index('--target')+1]] if '--target' in a else TARGETS['neutral']
    W = int(a[a.index('--width')+1]) if '--width' in a else 1600
    os.makedirs(outd, exist_ok=True)
    files = sorted(f for e in ('jpg','jpeg','png','webp') for f in glob.glob(f'{ind}/*.{e}'))
    if not files: print('no images found'); return
    before, after, rows = [], [], []
    for f in files:
        # A MARK IS NOT A PHOTOGRAPH. Grading exists to pull a mixed set of photos toward
        # one look; a logo is not part of that set. Running one through cost a build its
        # masthead: the transparent knockout was flattened to RGB and the white card came
        # back as a grey rectangle, graded to luma .627, sitting behind the mark on a dark
        # nav. Marks pass through untouched, alpha intact.
        base = os.path.basename(f).lower()
        if 'logo' in base or 'mark' in base:
            src = Image.open(f)
            keep = src.convert('RGBA') if src.mode in ('RGBA', 'LA', 'P') else src
            name = os.path.splitext(os.path.basename(f))[0] + '.webp'
            keep.save(os.path.join(outd, name), 'WEBP', quality=88, method=6, lossless=True)
            print(f"  {os.path.basename(f)[:26]:<28} passed through ungraded (a mark, not a photograph)")
            continue
        im = Image.open(f).convert('RGB')
        b_l, b_s, b_w = measure(im)
        before.append((b_l, b_s, b_w))
        im.thumbnail((W, W*10), Image.Resampling.LANCZOS)
        g = grade(im, tgt)
        a_l, a_s, a_w = measure(g)
        after.append((a_l, a_s, a_w))
        name = os.path.splitext(os.path.basename(f))[0] + '.webp'
        g.save(os.path.join(outd, name), 'WEBP', quality=72, method=6)
        kb = os.path.getsize(os.path.join(outd, name))/1024
        rows.append((os.path.basename(f)[:26], b_l, a_l, b_w, a_w, kb))
    print(f"{'file':<28}{'luma':>13}{'warm(R-B)':>16}{'KB':>8}")
    for n,bl,al,bw,aw,kb in rows:
        print(f"  {n:<26}{bl:5.0f} → {al:3.0f}   {bw:6.1f} → {aw:5.1f}  {kb:6.0f}")
    for i,label in enumerate(['luma','saturation','warmth']):
        b, af = spread([x[i] for x in before]), spread([x[i] for x in after])
        flag = 'unified' if af < b else 'WIDENED — check target'
        print(f"  spread {label:<11} {b:7.2f} → {af:6.2f}   {flag}")
    tot = sum(os.path.getsize(p) for p in glob.glob(f'{outd}/*.webp'))
    print(f"  {len(files)} images · {tot/1024:.0f} KB raw · ~{tot*1.34/1024:.0f} KB as base64")

if __name__ == '__main__':
    main()

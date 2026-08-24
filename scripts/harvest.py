#!/usr/bin/env python3
"""
harvest — the imagery gate. RUN THIS BEFORE YOU COMPOSE ANYTHING.

    p1 harvest <assets-dir>

Counts what you actually have and refuses to let you start building on a thin set.
Written because "come back with 15+ images" as a paragraph failed four times running:
a build opened two Instagram accounts holding 1,010 posts, ran one image search, took
NOTHING from it, came back with 12 pictures and stretched a 90-pixel strip to 820px.

Sourcing more costs ~5 calls per image. Building a page around a thin set costs an hour.
"""
import sys, os, glob
from PIL import Image

FLOORS = {"total": 15, "hero_px": 1400, "hero_count": 3, "band_px": 1200}

def main(d):
    exts = ('.jpg','.jpeg','.png','.webp','.avif','.bmp','.tif','.tiff')
    files = [f for f in glob.glob(os.path.join(d,'**','*'), recursive=True)
             if f.lower().endswith(exts)]
    sizes = []
    for f in files:
        try: sizes.append((os.path.basename(f),) + Image.open(f).size)
        except Exception: pass
    if not sizes:
        print(f"  NO IMAGES in {d}"); return 1

    sizes.sort(key=lambda x: -x[1])
    total = len(sizes)
    heroes = [s for s in sizes if s[1] >= FLOORS["hero_px"]]
    bands  = [s for s in sizes if s[1] >= FLOORS["band_px"]]
    print(f"\n  HARVEST · {d}")
    print(f"    {total} images · {len(heroes)} at {FLOORS['hero_px']}px+ · {len(bands)} at {FLOORS['band_px']}px+")
    print(f"    widest five: " + " ".join(f"{w}x{h}" for _, w, h in sizes[:5]))

    # SLOT MAP. A build read triage, correctly went type-led for the hero because nothing
    # was hero-capable, then put the same low-res photo full-bleed in the NEXT section and
    # discovered it via the audit. Resolution must be matched to slot BEFORE composing.
    print("\n  SLOT MAP · what each image may be used for")
    for name, w, h in sizes:
        ar = w / max(1, h)
        # HEIGHT MATTERS AS MUCH AS WIDTH. An 800x90 strip was classed on width alone and
        # then stretched to 820px tall — a 9.1x upscale, the worst defect on that page.
        if   ar > 4.5:  slot = f"LETTERBOX STRIP ONLY (aspect {ar:.1f}:1) — never full-height"
        elif ar < 0.42: slot = f"TALL SLIVER ONLY (aspect {ar:.2f}:1) — never full-width"
        elif w >= 1400 and h >= 800: slot = "hero / band / full-bleed"
        elif w >= 1200 and h >= 600: slot = "band, full-width"
        elif w >=  800 and h >= 500: slot = "half-width, column"
        elif w >=  600 and h >= 400: slot = "card in a grid"
        elif w >=  380: slot = "thumbnail only"
        else:           slot = "DO NOT PLACE — too small for anything"
        print(f"    {w:>5}x{h:<5} {name[:30]:32} {slot}")
    print("    Placing an image above its slot is the upscale failure (check 75). Match it here.")

    fails = []
    if total < FLOORS["total"]:
        fails.append(f"only {total} images (floor {FLOORS['total']})")
    if len(heroes) < FLOORS["hero_count"]:
        fails.append(f"only {len(heroes)} image(s) at {FLOORS['hero_px']}px+ (floor {FLOORS['hero_count']}) — nothing here can carry a full-bleed hero")

    # PAGE LENGTH IS GOVERNED BY MATERIAL. A build made 13.6 screens with 10 images:
    # 20% image area against a 40% floor, and two consecutive screens at 11% ink showing
    # the same heading. Every empty stretch was a section that existed because the outline
    # said so, not because there was anything to put in it.
    budget = min(9, max(5, round(total * 0.8)))
    print(f"\n  PAGE BUDGET · {budget} screens, {budget - 1} sections plus a footer")
    print(f"    You have {total} images. Roughly one screen per usable image, capped at 9.")
    print("    Do NOT outline more sections than this. A section with nothing to put in it")
    print("    becomes a screen of air, and the fix later costs an hour.")

    if not fails:
        print("\n  PASS — enough material to compose. Grade the set, then build to the budget above.\n")
        try:
            with open(os.path.join(d, ".gl-harvest-pass"), "w") as fh:
                fh.write(f"{total} images, {len(heroes)} at {FLOORS['hero_px']}px+, budget {budget} screens\n")
        except Exception: pass
        return 0

    print("\n  ┏" + "━"*74 + "┓")
    print("  ┃  STOP. DO NOT START COMPOSING." + " "*43 + "┃")
    print("  ┗" + "━"*74 + "┛")
    for f in fails: print(f"    ✗ {f}")
    print(f"""
    Building a page around a thin set is how you end up stretching a 90-pixel strip
    to 820px and leaving dead space where the pictures ran out. Go and get more.

    ONE COMMAND. Roughly thirty seconds. No browser needed:

      p1 fetch {d} "<OBJECT> <SETTING> <LIGHT>" -n 8

    It queries Wikimedia and Openverse, downloads full-resolution originals, and keeps
    only what is big enough to place. Then grade.py, then re-run this gate.

    SEARCH THE OBJECT, NOT THE CATEGORY:
      good  "used bookstore stacked paperbacks warm light"   "concha pan dulce bakery case"
      bad   "bookstore"                                      "mexican bakery"

    A found photograph used as a PLACEHOLDER is fine and expected (rung 4.5) — these
    pages are never published and every image gets replaced. Mark it in the manifest.
    A sharp, specific placeholder beats a hole, a stretch, or a procedural texture.

    If the browser is available, their own Instagram is still better than any stock:
    preview_start -> the grid -> the source post -> og:image. Use fetchimg to FILL THE
    GAPS their camera never covered, not to replace their photography.
""")
    return 1

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "assets"))

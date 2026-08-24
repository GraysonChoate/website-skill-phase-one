#!/usr/bin/env python3
"""
contactsheet — lay every candidate on the table at once, the way a designer would.

    p1 sheet assets/ sheet.png

Builds ONE numbered grid image of every photograph you have. Read that single image and
you have seen all of them. Then say what is IN each frame and match it to the slot that
needs it.

WHY. The slot map sorts by resolution and aspect — it has no idea whether a photograph
shows a wall of books or a truck bumper. A build with sixty good images still picked
badly, and the operator said: "it used a bunch of random blurry photos when it could have
used pictures of the bookcases — a designer would have immediately picked up on that."

Resolution tells you what a photo CAN fill. Only looking tells you what it SHOULD fill.

Reading images one at a time costs a call each and you lose the comparison. One sheet is
one call, and comparison is the whole point — a designer picks the best of six, not the
first that clears a threshold.
"""
import sys, os, glob
from PIL import Image, ImageDraw

def main(src, out="sheet.png", cols=4, cell=440):
    exts = ('.jpg','.jpeg','.png','.webp','.avif','.bmp','.tif','.tiff')
    files = sorted(f for f in glob.glob(os.path.join(src,'**','*'), recursive=True)
                   if f.lower().endswith(exts))
    files = [f for f in files if os.path.basename(f) != os.path.basename(out)]
    if not files:
        print(f"  no images in {src}"); return 1

    rows = (len(files) + cols - 1) // cols
    pad, label = 12, 34
    W = cols*cell + (cols+1)*pad
    H = rows*(cell+label) + (rows+1)*pad
    sheet = Image.new("RGB", (W, H), (22,22,24))
    d = ImageDraw.Draw(sheet)

    for i, f in enumerate(files):
        try: im = Image.open(f); im = im.convert("RGB")
        except Exception: continue
        w, h = im.size
        s = min(cell/w, cell/h)
        im = im.resize((max(1,int(w*s)), max(1,int(h*s))), Image.LANCZOS)
        cx = pad + (i % cols)*(cell+pad)
        cy = pad + (i // cols)*(cell+label+pad)
        sheet.paste(im, (cx + (cell-im.width)//2, cy + (cell-im.height)//2))
        d.text((cx+4, cy+cell+8), f"{i+1}. {os.path.basename(f)[:34]}  {w}x{h}", fill=(210,208,200))

    sheet.save(out)
    print(f"\n  CONTACT SHEET · {len(files)} images → {out}  ({sheet.width}x{sheet.height})")
    print("\n  NOW READ THAT ONE FILE, then for EVERY numbered frame write:")
    print("      n. <what is literally in it>  ->  <which slot, or REJECT and why>")
    print("""
  Judge by what is IN the frame, not by size:
    a wall of stock, the counter, a craftsman's hands, the room full of people,
    one product close and lit, the storefront, a texture worth enlarging
  REJECT without hesitation: a car park, a bumper, a wall, a blurry snapshot, a
    stranger's face, a screenshot, anything that could be any business anywhere.

  A slot deserves the BEST of what you have, not the first that clears the size floor.
  If nothing in the sheet suits a slot, that slot needs a better image — go and get one
  (their Instagram, then scripts/fetchimg.py) rather than settling.
""")
    for i, f in enumerate(files):
        try:
            w,h = Image.open(f).size
            print(f"    {i+1:>2}. {os.path.basename(f)[:38]:40} {w}x{h}")
        except Exception: pass
    return 0

if __name__ == "__main__":
    a=[x for x in sys.argv[1:] if not x.startswith("-")]
    if not a: print(__doc__); sys.exit(1)
    sys.exit(main(a[0], a[1] if len(a)>1 else os.path.join(a[0],"_contactsheet.png")))

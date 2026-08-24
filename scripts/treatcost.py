#!/usr/bin/env python3
"""
treatcost — measure what the page's treatment COSTS the photography.

  python3 treatcost.py <dressed.png> <bare.png>

WHY THIS EXISTS. Check 54 fails when type is hard to read, which pushes the wash
darker. Nothing pushed the other way. On a taqueria build the hero dish rendered at
luma .196 and saturation .104 against a source of .479 and .208 — brightness cut by
three fifths, colour halved — and every single check passed. The operator has said
three times that food must never look dull, and the audit had no way to hear it.

The two frames are the same crop of the same photograph: one as the page ships it,
one with the wash forced off. The difference is the damage, in numbers.

Exit 1 if the treatment has eaten the picture.
"""
import sys
import numpy as np
from PIL import Image

# A wash is supposed to cost something — that is its job. These are the points where
# it stops being a readability aid and starts being a filter over the product.
LUMA_LOSS_MAX = 0.42        # keep at least 58% of the original brightness
SAT_LOSS_MAX = 0.34         # keep at least 66% of the original colour


def read(p):
    a = np.asarray(Image.open(p).convert("RGB"), dtype=np.float32) / 255
    return float(a.mean()), float((a.max(2) - a.min(2)).mean())


def main(argv):
    if len(argv) < 2:
        print(__doc__.strip())
        return 0
    dl, ds = read(argv[0])
    bl, bs = read(argv[1])
    if bl < 0.02:
        return 0                                   # nothing to compare
    luma_loss = max(0.0, (bl - dl) / bl)
    sat_loss = max(0.0, (bs - ds) / bs) if bs > 0.01 else 0.0

    print(f"  treatment cost · brightness {bl:.3f} -> {dl:.3f} "
          f"({luma_loss*100:.0f}% lost) · colour {bs:.3f} -> {ds:.3f} "
          f"({sat_loss*100:.0f}% lost)")

    over = []
    if luma_loss > LUMA_LOSS_MAX:
        over.append(f"brightness down {luma_loss*100:.0f}% (ceiling {LUMA_LOSS_MAX*100:.0f}%)")
    if sat_loss > SAT_LOSS_MAX:
        over.append(f"colour down {sat_loss*100:.0f}% (ceiling {SAT_LOSS_MAX*100:.0f}%)")
    if over:
        print("  FAIL  treatment · the wash is eating the photograph — " + " and ".join(over) +
              ". A readability wash must cover WHERE THE TYPE IS, not the whole frame: narrow"
              " its reach so it falls away past the copy, or give the copy block its own plate"
              " and let the picture alone. On anything edible this is fatal — the product is"
              " the argument, and a dull plate of food argues against you.")
        return 1
    return 0


sys.exit(main(sys.argv[1:]))

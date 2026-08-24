# GRD-01 · NAV-01 · SEAM-01 — the three that separate art-directed from assembled

## Contents

- GRD-01 · grade every photograph to one look — BEFORE you build
  - The problem is structural
  - Do not fix it with CSS filters
  - Falling spread is the whole test
  - Grade first, then sample the palette
- NAV-01 · a masthead that survives a moving ground
  - Inherit, don't declare
  - Backdrop blur only once shrunk
- SEAM-01 · how one band meets the next
  - BLEED
  - OVERLAP
  - STEP
  - Rule:
- Where these sit in the running order
  - And captions




These fix problems our own sourcing model creates. None is an effect; all three are the difference
between a page that looks *collected* and one that looks *made*.

---

## GRD-01 · grade every photograph to one look — BEFORE you build

**The problem is structural.** Images arrive from three places — their site, their Instagram, Google
— shot on different cameras under different light. Assembled unedited, the page reads as a scrapbook
no matter how good the layout is. This is the commonest reason a concept looks amateur while every
individual choice was fine.

**Do not fix it with CSS filters.** Bake it in at conversion time: no runtime cost, no compression
artifacts, verifiable numbers.

```bash
python3 "$CLAUDE_SKILL_DIR/scripts/grade.py" <in_dir> <out_dir> --target warm --width 1600
```

Measures mean luma, saturation and warmth (R−B) per image, converges each toward one target over two
passes, emits WEBP, and reports the **spread before and after**. On six real Instagram photographs
from one bakery:

```
luma spread        58.72 →  0.94     (sources ran 86 to 248 — near-black to near-blown)
warmth spread      25.15 →  5.18
saturation spread   0.19 →  0.14
```

**Falling spread is the whole test.** If a spread widens, the target is wrong for that set — choose
`warm`, `neutral` or `cool` to match the register, not your preference. Craft and Community want
`warm`; Clinical wants `neutral` or `cool`.

**Grade first, then sample the palette.** A hex taken from an ungraded photo samples that photo's
white balance, not the brand's colour.

---

## NAV-01 · a masthead that survives a moving ground

The nav is **the only element on screen for the entire performance**, and if the page uses PAL-01 the
ground beneath it changes temperature as the reader descends. A masthead with a hardcoded colour
collides with its own background halfway down — a bug waiting to happen, not a style choice.

**Inherit, don't declare.** Use the same `--ink` token the ground animates and it inverts for free.

```css
/* ── NAV-01 · masthead that survives a moving ground ── */
.mast{position:fixed;inset:0 0 auto;z-index:60;display:flex;align-items:center;gap:20px;
  padding:22px 5vw;color:var(--ink);                    /* inherits the SAME token — cannot collide */
  transition:padding .3s var(--e),backdrop-filter .3s var(--e),background .3s var(--e)}
.mast::after{content:"";position:absolute;inset:auto 0 0;height:1px;background:currentColor;
  opacity:0;transition:opacity .3s var(--e)}
.mast.shrunk{padding:11px 5vw;backdrop-filter:blur(10px);
  background:color-mix(in oklab,var(--ground) 82%,transparent)}
.mast.shrunk::after{opacity:.14}
.mast b{font-weight:600;margin-right:auto}
.mast a{color:inherit;text-decoration:none;font-size:14px;opacity:.72}
```

```js
addEventListener('scroll', () => m.classList.toggle('shrunk', scrollY > 90), { passive: true });
```

Verified: ink travelled from near-black to near-cream across the scroll with **no JS touching colour
at all**. Padding 22px → 11px on shrink.

**Backdrop blur only once shrunk.** Per the award measurement `backdrop-filter` appears on 7 of 12
winners and *only* on nav bars, dropdowns and edge scrims — never decorative cards. Never over a live
canvas: that forces a GPU readback every frame.

---

## SEAM-01 · how one band meets the next

HANDOFF is named as a beat, but the ordinary case goes unaddressed — and **a hard horizontal edge
between two flat colours is the commonest cheap-looking moment on a long page.** Three honest answers:

```css
/* ── SEAM-01 · how one band meets the next ── */
section{padding:16vh 5vw;position:relative}
.band-a{background:#efe3cf;color:#2b211c}
.band-b{background:#784838;color:#f5ece0}
/* (1) BLEED — the incoming band fades into the outgoing one, no hard edge */
.seam-bleed{position:relative}
.seam-bleed::before{content:"";position:absolute;left:0;right:0;top:-14vh;height:14vh;
  background:linear-gradient(to bottom,transparent,#784838);pointer-events:none}
/* (2) OVERLAP — a plate crosses the boundary, stitching the two bands */
.seam-overlap{margin-bottom:-9vh;position:relative;z-index:2;
  width:min(560px,72vw);aspect-ratio:3/2;background:#c98f4e;border-radius:2px}
/* (3) STEP — a deliberate hard edge, but offset so it reads as intent not accident */
.seam-step{clip-path:polygon(0 3vh,100% 0,100% 100%,0 100%)}
```

**BLEED** — the incoming band fades up into the outgoing one over ~14vh. Use between grounds of very
different value; it removes the edge entirely.

**OVERLAP** — a plate or image crosses the boundary on a negative margin with a raised z-index. The
strongest of the three because it *stitches*: one object belongs to both bands. Spend it once, on the
most important image.

**STEP** — a deliberate hard edge angled a few vh off horizontal via `clip-path`, so it reads as
intent rather than accident. Cheapest, and safe to repeat.

**Rule:** at most two seam treatments per page, never the same one twice in a row. An untreated hard
edge is fine — it just has to be a decision, not a default.

---

## Where these sit in the running order

```
BEFORE the build    GRD-01   grade the set, THEN sample the palette from a graded frame
beat 0              NAV-01   present from first paint, never leaves
between bands       SEAM-01  at most two treatments, never adjacent
```

**And captions.** The most under-used typographic surface on any page — real editorial design lives
in them. A caption naming the dish, the year, or who is in frame does more credibility work per
character than any body copy you will write.
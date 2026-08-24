# STANDARDS (converted from VERSION 2026-08-20 · v8 — newest in this build: STEP 0 sight gate · BLD 05a · 35 checks · VER card · transform-containing-block trap · PROTECT · SHOW-NEVER-SEND)

## Contents

- The floor you don't go below
  - Anything added to Effects must register through the shared loop
  - How to use this
  - The architecture that matters more than any single effect:
  - Every plate here is procedural
  - Demo values are not ship values




The tolerances

### The floor you don't go below

Ordered by when you hit it: while building, then before shipping.

#### 1 · Demo values are not ship values

Everything in the Effects tab is tuned so the effect is **obvious at a glance**. Production wants the opposite: the page feels alive and the reader **never notices the mechanism**. Ship roughly **40–50%** of demo values.

If a colleague can describe what the animation did, it's too strong.

The four that most need dialling back: depth travel, velocity skew, particle repulsion, magnet pull. Reveals and staggers were already tuned for production — ship those as-is.

#### 2 · One loop, gated

One `requestAnimationFrame` for the whole page. Every animated section gated by an `IntersectionObserver` so nothing off screen computes. A dozen private loops will idle a page at 100% CPU.

**Anything added to Effects must register through the shared loop.** A technique that ships its own rAF doesn't go in.

#### 3 · Performance

- **Animate `transform` and `opacity` only** where possible — they're compositor-only. Animating `top`, `width` or `height` forces layout every frame.

- **`will-change`** on anything animating `mask-image`, `clip-path` or `filter`.

- **Separate reads from writes.** Batch every `getBoundingClientRect` before any style write. Interleaving forces synchronous layout each frame — the actual cause of most "why is my scroll animation janky."

- **Passive listeners** on scroll, wheel and touchmove.

- **Clamp inputs before mapping**, never outputs after.

- `content-visibility: auto` on long offscreen sections.

#### 4 · Accessibility

- **`prefers-reduced-motion` is a designed state, not a kill switch.** Turning effects off leaves a dead page. Design the deliberate static composition. This is also the honest answer for vestibular disorders, which large-field parallax genuinely triggers.

- **`aria-label` on any split text.** Splitting a headline into spans destroys the accessible string — label the parent, `aria-hidden` the pieces.

- **Visible `:focus-visible`** on every control.

- **Real controls.** Buttons are `<button>`. State is announced. A styled div is not a control.

- **Contrast holds during motion** — text mid-blur still has to be readable at every frame it's legible in.

#### 5 · Mobile

- **Re-check axis-dependent effects.** A horizontal wipe on a one-column phone layout reveals nothing.

- **Pointer effects need a touch story.** Tilt, magnetism and cursor-followers do nothing on a phone — provide a device-orientation equivalent or design the static state.

- **Halve particle counts and blur radii.** Blur is expensive on mobile GPUs.

#### 6 · Typography

- **Font loading must not shift layout** — `font-display: swap` plus `size-adjust` and metric overrides on the fallback.

- Running text near 65 characters; `text-wrap: balance` on headings.

- `tabular-nums` wherever digits line up in columns.

#### 7 · Concept work

- **Label it in the page** — visible and persistent.

- **Invent nothing.** No prices, reviews, testimonials, credentials or links you haven't verified.

- **Carry the ®** on registered marks.

- **Never imply a relationship that doesn't exist.**

#### Before anything ships

- Ship values, not demo values

- One rAF loop, all sections gated

- Reduced-motion has a designed state, not a blank one

- Split text carries aria-label

- Every control keyboard-operable with visible focus

- Mobile: axis effects re-checked, pointer effects have a fallback

- No layout thrash — reads batched before writes

- Fonts don't shift layout on load

**How to use this.** Each bench is independent — lift the snippet, keep the constants, swap the palette tokens. The constants marked in gold are the ones that were tuned by feel; they're the difference between the effect working and the effect being visible.

**The architecture that matters more than any single effect:** one `requestAnimationFrame` loop drives every demo on this page, and each stage is registered with an `IntersectionObserver` so nothing off screen computes a thing. Fifty-three private loops would idle this page at 100% CPU. That pattern is the actual takeaway, and it is the same one every build is required to follow.

**Every plate here is procedural** — layered gradients standing in for architecture, light and material. That is deliberate: it proves the techniques need no assets. Drop real photography into DEP-01 and DEP-03 and the depth stops being a demonstration and becomes a place.

**Demo values are not ship values.** Constants here are tuned so each effect is obvious at a glance. Production wants the opposite — the page feels alive and the reader never notices the mechanism. Ship roughly 40–50% of these numbers — the amplitude column in CHO 00 is the full dial.

General template · Grounded Labs palette · client-agnostic · swap the `:root` tokens to re-skin
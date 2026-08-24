# THE GL RUNTIME — compose, never re-author

## Contents

- Why this exists
- The contract
- The vocabulary
  - Use the composite patterns — they bundle the fixes
- REAL DEPTH NEEDS REAL LAYERS
- Where identity still lives — the runtime is not the design
- THE SCRIM IS MEASURED, NOT GUESSED
- WRITE A SPEC, NOT HTML — `scripts/compose.py`
- THE SECTION KIT — the geometry is already correct
- Build in sections, not one monolith


`runtime/gl.css` and `runtime/gl.js` are **tested motion primitives**. Inline both into the page.
Then build by adding attributes and classes. **Do not hand-write these mechanisms.**

## Why this exists

A measured build spent its time like this:

```
 35%  grep/sed its own build file
 19%  read its own build file
 19%  edit its own build file
────
 73%  fighting a 3,000-line HTML file it wrote

  6%  reading these chapters
  3%  image work
  1%  fetching their website
```

Nearly three-quarters of a 39-minute run was the model debugging mechanisms it re-derived from
scratch. And every mechanism it re-derived, it got wrong in a way that shipped:

| shipped defect | cause |
|---|---|
| `<h1>` 900px wide × **4851px tall** | character spans wrapped one glyph per line |
| ghost digits inside a counter | 86px window holding 93px glyphs |
| hero **grey forever** on iPad | duotone released on `hover` |
| sections **invisible at rest** | reveals parked at `opacity:0`, never completed |
| clipped `g` and `y` in headings | `line-height:0.82` with no descender padding |
| food squashed | `width`/`height` attributes that disagreed with the file |

**Every one of those is impossible with the runtime**, because the runtime already solved it and was
verified in a browser before shipping.

## The contract

- **VISIBLE IS THE BASE STATE.** `@property --p` has `initial-value: 1`. With no JS, no support, or
  reduced motion, everything renders fully visible and readable. JS only *adds* motion.
- **Nothing is gated on hover.** Scroll is the only guaranteed input.
- **`--p`** is entry progress, completing early so nothing is faint at rest.
  **`--pc`** is full-traversal progress, so elements keep drifting after they arrive.
  **`--gp`** is page progress, driving the ground.
- One `requestAnimationFrame` loop, one `IntersectionObserver`. No library.

## The vocabulary

```html
<body data-gl-ground>                     <!-- the page as one continuous take -->

<h2 data-gl-split="line" data-gl-track>   <!-- line-by-line arrival + tracking settles -->
<h2 data-gl-split="char">                 <!-- per character; spans are inline-block, always -->
<p  data-gl-reveal>                       <!-- rise + fade, completes early, then drifts -->
<p  data-gl-reveal="soft|far">            <!-- smaller / larger rise -->

<span data-gl-odo>2014</span>             <!-- the NUMBER GOES IN THE HTML, not the attribute,
                                               so it is readable with no JS. Cell height is one --dh, in em. -->
<img data-gl-push data-gl-reframe>        <!-- camera pushes in; framing drifts -->
<img data-gl-parallax>                    <!-- travels against its surroundings -->
<div data-gl-wipe="up|left">              <!-- reveal by clip, not by fade -->

<section class="gl-tex">                  <!-- textured ground; never a flat fill -->
<section class="gl-seam">                 <!-- the band edge moves as you cross it -->
<div class="gl-layers">                   <!-- .gl-scrim / .gl-mid / .gl-detail at 3 rates -->
<div class="gl-lume">                     <!-- radiance follows the cursor (additive) -->
<div class="gl-duo">                      <!-- duotone releasing to FULL colour on scroll -->
<h1 class="gl-display">                   <!-- tight leading WITH descender padding -->
<span class="gl-display--tight">          <!-- tighter still, more padding -->
<div class="gl-marquee">
```

### Use the composite patterns — they bundle the fixes

```html
<section class="gl-hero">          <!-- camera pushes in + readability scrim, both automatic -->
  <img src="..." alt="...">
  <h1 class="gl-display" data-gl-split="line">…</h1>
</section>

<div class="gl-cards">             <!-- staggered arrival + pointer ripple + min-width -->
  <article>…</article>
</div>

<section class="gl-sec">           <!-- top padding that clears an opaque masthead -->
```

Each one exists because the same defect kept shipping when the fix was opt-in: a static hero,
white type unreadable on a bright photograph (173 contrast failures on one page), cards arriving
all at once, quotes squeezed to 62px wide, and headings running under the sticky bar at 12 of 17
scroll positions. **Reach for these first — hand-rolling a hero or a grid is how those come back.**

Tunable knobs, all with fallbacks: `--gl-rise --gl-drift --gl-amt --gl-push --gl-lean
--gl-lume-c --gl-lume-o --gl-g1 --gl-g2 --gl-warm --gl-duo-shadow --gl-mq-dur`.

## REAL DEPTH NEEDS REAL LAYERS

Two builds independently reported the same gap. One admitted: *"I used the same photo twice — a
blurred, scaled copy behind and the sharp one in front — instead of true multi-plane parallax.
Since both layers are the same image, the differential motion is nearly imperceptible. There is no
depth cue, just two nearly-identical rectangles drifting a few px apart. That is a real shortcut,
not a design choice."* The other said flatly: *"nothing on the page uses true multi-plane parallax."*

**`.gl-layers` will happily accept the same photograph three times and produce nothing.** The
mechanism is correct; the material has to be too.

**What actually reads as depth — pick one:**
- **Three genuinely different frames** of the same place: a wide of the room, a mid of the counter,
  a tight detail of one object. Their own gallery usually has all three.
- **Two crops far enough apart to be different pictures** — a corner of a wide shot as the ground,
  a hard detail crop as the foreground. `imagesmith.py crops` gives you these.
- **A cut-out foreground element.** One object on a transparent PNG, travelling faster than the
  scene behind it, is the strongest depth cue available and it works from a single photo.
- **Type as the middle plane.** Display type between a background photo and a foreground crop,
  all three at different rates, reads as depth without needing a third image.

**The test: cover the middle plane. If the picture barely changes, you built one image, not three.**

## Where identity still lives — the runtime is not the design

The runtime supplies **mechanisms only**. Everything that makes the page *theirs* is still yours:
palette sampled from their photographs, which images and which crops, typography, copy, composition,
scale contrast, what moves where, and the timing. Two pages built on this runtime should look
nothing alike. **If your page looks like the harness, you used the runtime as a template instead of
a toolkit.**

## THE SCRIM IS MEASURED, NOT GUESSED

**`compose.py` sets `--gl-scrim` per image from the pixels.** You never choose it. But understand
what it is doing, because the same reasoning applies anywhere type sits on a photograph.

```
dark, calm photograph        →  ~0.46   light wash, keeps its atmosphere
bright photograph            →  ~0.73   heavy wash
dark but VISUALLY BUSY       →  ~0.70   busy beats dark
```

**Three things that a naive brightness check gets wrong, all found by looking at the render:**

1. **Busy beats dark.** A wall of book spines measures a mean luminance of 0.11 — very dark — and
   still eats white type alive, because the type crosses hundreds of small bright edges. The
   calculation weights high-frequency content heavily for exactly this reason. Small businesses
   photograph shelves, racks, crates and counters; this is the normal case, not the edge case.
2. **Measure where the type sits, not the whole frame.** A headline lands in the middle third. An
   early version measured the entire image, passed a photograph that was dark at the top and
   bright behind the words, and produced a hero nobody could read.
3. **The dark region must span the headline.** A gradient that fades by 42% leaves the back half of
   a display line on bare photograph. Hold the plateau to ~46%, release by 92%, and lay a light
   floor wash across the whole frame so no part of it is ever bare.

> **A pseudo-element collision silently deleted the scrim entirely.** `.gl-hero::after` and
> `.gl-grain::after` fought for the same slot, grain won, and **every hero the kit built had bare
> white type on a photograph** while the code looked correct and the contrast check passed. The
> scrim now lives on `::before`; grain and radiance keep `::after`.
>
> **Neither contrast check caught it. Both agreed with each other and disagreed with the page.**
> That is the whole argument for the filmstrip: run the audit, then OPEN THE FRAMES.

## WRITE A SPEC, NOT HTML — `scripts/compose.py`

The kit below is what the composer renders. **You should rarely touch these classes directly.**
Author `page.json`, run `compose.py`, get the finished page. Run the script with no arguments for
the spec format. Everything below documents what each section type produces.

## THE SECTION KIT — the geometry is already correct

**Across four measured builds, 57% of every debug edit was fixing layout geometry the build had
just written** — padding, grid-template, min-width, overflow, position, aspect-ratio. Motion was
5%, because the runtime already owned it. The kit is the same move, one level up.

**You supply content, imagery, palette tokens, copy and timing. You do NOT write `padding`,
`grid-template-columns`, `min-width`, `overflow`, `position` or `aspect-ratio`. If you are typing
one of those, you picked the wrong section.**

```html
<section class="gl-s gl-split">        <!-- image 55% / words 45%, image pushes in -->
<section class="gl-s gl-split gl-split--flip">
<section class="gl-quiet">             <!-- ONE line, enormous space. THE ONE BUILDS SKIP. -->
<section class="gl-band">              <!-- full-bleed photo + automatic scrim + words -->
<section class="gl-s gl-num">          <!-- a number INSIDE a composition, with imagery -->
<section class="gl-s"><div class="gl-gallery">   <!-- image-forward grid, hero cell spans 2 -->
<section class="gl-s"><div class="gl-list">      <!-- menu rows, each with a thumbnail -->
<section class="gl-s"><div class="gl-quote">     <!-- max 2, so nothing squeezes -->
<section class="gl-s"><div class="gl-facts">     <!-- locations / hours, columns that hold -->
<section class="gl-hero">              <!-- camera push + scrim, both automatic -->
```

Modifiers: `.gl-s--tight` `.gl-s--loose` `.gl-s--full` `.gl-s--plain`.

**What the kit fixes by construction** — these four consumed the entire debug phase of two runs:

| failure | rounds burned | how the kit ends it |
|---|---|---|
| `breathe` — no quiet screen | 22 | `.gl-quiet` is a section you pick |
| `masthead` — headings under the bar | 19 | `.gl-s` top padding + `scroll-padding-top` |
| image area under 40% | 23 | `.gl-gallery`, `.gl-split`, `.gl-band` are image-first |
| squeezed columns | — | every grid has a real `min-width` |

**Every `.gl-s` carries a live ground and drifting grain.** Texture used to be opt-in and nobody
opted in — 19 rounds went into flat fills.

**`--pc` inherits.** Kit sections set it on the section and their images read it. It was declared
`inherits:false` at first and every kit image froze at the default, moving not at all. If you add a
section, set `--pc` on the section and let children read it.

## Build in sections, not one monolith

Write each section to its own file, then concatenate. The measured 54% spent grepping and re-reading
exists only because the model had a 3,000-line file to navigate. Ten 200-line files need no grep.

```bash
cat head.html s1-hero.html s2-menu.html ... foot.html > <business>-concept-v1.html
```

**Audit as you go, not at the end.** Run the audit after the first two sections — a broken hero
found at minute three costs a minute; found at minute thirty-five it costs the run.
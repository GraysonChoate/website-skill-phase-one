# THE SCROLL SCORE

## Contents

- READ THIS FIRST — what ADVANCE actually means
  - The density floor — non-negotiable
  - What to weld to scroll — reach for these first
  - VISIBLE IS THE BASE STATE
  - EVERY EFFECT WORKS IN BOTH DIRECTIONS
  - THE PAGE HAS TO BREATHE — one screen that stops talking
  - The emotional test
- The finding that should govern MACRO-STRUCTURE
- The six rules, each with its number
- Beat budget for a Phase 1 page
- How it is actually built — and it needs no library
- Traps, all measured
- Never take the scroll away
- Build for the room it is shown in


Phase 1 is a **scroll performance**. An intern opens it on a laptop or iPad, or shares it over Zoom,
and scrolls top to bottom. Scroll is the only input that is guaranteed to exist — hover may not fire
on a tablet, and nobody will click anything. **The scroll is the story. Everything else is a bonus
layer.**

Measured across 29 instrumented sites (Apple product pages, Awwwards winners, Rivian, Polestar,
Samsung, Stripe, Linear), walked in ~120px increments with pin detection cross-validated by a second
independent detector.

## READ THIS FIRST — what ADVANCE actually means

An earlier version of this chapter said *"ADVANCE — normal flow, reveals on entry"* and *"do not
build a page out of tricks."* A build followed that faithfully and produced a **static document**:
zero transforms, zero sticky, zero scroll-timeline, 8,749px of page where **nothing moved at all**.
That page is a brochure. It failed completely.

**ADVANCE is not "no motion." ADVANCE is continuous scroll-coupled motion inside ordinary flow.**

The beat taxonomy below describes **macro-structure** — how the page is *arranged*. It says nothing
about **density** — how much is *moving at any instant*. Those are separate axes, and this chapter
used to only give you one of them.

On Apple's AirPods Pro page — 95.4% ADVANCE — at every single scroll position something is being
driven by scroll: the product rotating, a case opening, layers parallaxing at different rates, type
tracking apart, a caption sliding at a different speed than the image behind it. **One measured
Awwwards site runs 2,056 scroll-coupled tweens.** All of them live *inside ADVANCE beats.*

"Ordinary flow, done extremely well" meant *the page structure is ordinary.* It never meant *the
page is still.*

### The density floor — non-negotiable

| | requirement |
|---|---|
| **Scroll-welded, not entry-triggered** | The dominant technique is a property **continuously coupled to scroll position** — `animation-timeline: view()` / `scroll()`, or `position: sticky` + a driven property. A one-shot IntersectionObserver fade is the *weakest* thing you can do and must never be the only thing. |
| **Every screen is alive** | At **any** scroll position, something visible is mid-change. Walk your own page in 12 steps; if 4+ steps look identical to the one before, the story has stopped. |
| **≥120 property changes** across the scroll | Measured by the audit. Below that the page reads as static. |
| **≥1 sticky or scroll-timeline element** | Zero means nothing is welded to scroll. Automatic fail. |
| **Two rates minimum, always** | Foreground and background must never travel at the same speed. This single rule creates depth and costs almost nothing. |

### What to weld to scroll — reach for these first

These are all ADVANCE. None of them is a "trick." All of them are continuous.

- **Differential rate** — image moves 1.0, its caption 0.85, its background 1.2. Depth, free.
- **Scale on approach** — a photograph grows 1.0 → 1.08 across its own view range. The camera is
  pushing in. (`animation-timeline: view()`)
- **Tracking / weight on entry** — a headline's `letter-spacing` opens from `-0.04em` to `0`, or a
  variable font's weight settles, as it crosses the viewport.
- **Reveal by clip, not by fade** — `clip-path` wipes an image in along its own edge. Reads as
  cinema; a fade reads as a slideshow.
- **The ground moves** — page background hue/luma driven by scroll position (PAL-01, `11-cinema.md`).
  This alone makes the whole page feel like one continuous take.
- **Line-by-line type** — a paragraph's lines arrive in sequence across the scroll range, not all at
  once.
- **Counter / number driven by scroll** (NUM-01).
- **Sticky caption over travelling imagery** — the cheapest HOLD there is, releases in under 1.5vh.
- **Masked seam between bands** — the edge between two sections moves as you cross it (SEAM-01).

**Then** interrupt two or three times with a real HOLD, PUSH, or HANDOFF. The interruptions are the
punctuation. The continuous motion is the sentence. This chapter used to only describe the
punctuation.

### VISIBLE IS THE BASE STATE

A build cleared every motion floor — 154 property changes, nothing static — and still shipped
sections that were **invisible when you stopped scrolling**: 4 of 4 elements at 0.10 opacity two
full seconds after the scroll settled. Motion was working; the reveals simply never completed.

**Animate FROM visible, or complete the reveal well before the element reaches centre screen.**
- Never leave an element parked at `opacity:0` waiting for an observer that may not fire.
- With `animation-timeline: view()`, end the entry range by `cover 35%` at the latest — a range that
  finishes at `cover 60%` leaves content faint through the whole middle of the viewport.
- The `@supports not` and `prefers-reduced-motion` fallbacks must both resolve to **fully visible**,
  never to the animation's start state.
- Jump-scrolling (a scrollbar drag, a trackpad flick, an anchor jump) must not strand anything.

The audit walks 12 positions and fails any where most content is still under 0.6 opacity at rest.

### EVERY EFFECT WORKS IN BOTH DIRECTIONS

People scroll back up. They do it constantly on a page they like — that is the compliment. An
operator scrolled back through a page he had just praised and found the counters dead, because a
one-shot `IntersectionObserver` had called `unobserve` after firing.

**Never `unobserve`. Never `{once: true}`. Never a boolean that latches.** Drive everything from
*position* — the runtime's `--p` and `--pc` are recomputed every frame from the element's rectangle,
so they reverse for free. Where you genuinely need a trigger (an odometer, a one-shot count-up),
**re-arm it when the element leaves the viewport** so it plays again on the way back.

Scroll your page down, then all the way back up. Anything that only worked once is broken.

### THE PAGE HAS TO BREATHE — one screen that stops talking

A build wrote this about its own page: *"Nothing on the page is just a huge quiet moment — no
full-bleed screen with one line of type and enormous negative space. That is usually where the
emotional peak of a scroll performance lives, and I skipped it entirely in favour of 'always
something happening.'"*

**It skipped it because this chapter told it to.** The density floor and the fill check both punish
a low-ink screen, so builds fill every screen and the page never lands anywhere.

**A quiet screen and a hole are opposites:**

| | quiet screen | hole |
|---|---|---|
| ink | under ~20% | under ~25% |
| what is in it | **one big deliberate thing** — a line of display type, or one photograph | nothing at any real scale |
| how it reads | confident, expensive, a held breath | unfinished |

**Every page needs at least one.** Put it where the story turns — after the hook, or right before
the close. One line of their own words at 120px on a field of their own colour, or a single
photograph with three screens of air around it. Let the scroll arrive, land, and move on.

**The quiet screen still moves** — the ground keeps shifting, the type still arrives, the
photograph still pushes in. Quiet is about *density*, never about stillness. The audit measures
this: it fails a page where every screen is at least 22% full.

### The emotional test

Scroll it yourself, slowly, from top to bottom. **You should be able to say what each stretch of
scroll made you feel, and why that feeling belongs to this business.** If any stretch answers
"nothing — I just read some words," that stretch is not built yet.

## The finding that should govern MACRO-STRUCTURE

Everything below is about *arrangement.* Read it with the density floor above already in force.

## The six rules, each with its number

1. **ADVANCE is the default state, not connective tissue.** `ADVANCE→ADVANCE` is 176/240 = **73%**.
2. **Open in flow.** First beat is ADVANCE on **28/29**, median length **0.62vh** — *the hook is
   shorter than one screen*. Nobody opens with the mechanism; it arrives in beat two or three.
3. **Release fast.** Pin duration median **0.8vh**; **82% release within 2vh**. Healthy band
   **0.4–1.8vh**. Beyond ~2vh is outside normal practice — and 5 of the 6 pins over 3vh are on sites
   that also fail input-fidelity tests.
4. **Exit the mechanism before the end.** **26/29** finish in ordinary flow with a plain footer.
5. **One axis.** **27/29 never change axis.** Horizontal travel is rare. If you use it, use it once.
6. **Pins are where the intensity is** — measured independently at **1.4–5.5× ADVANCE** on 10 of 11
   sites that have both. So a pin is a *statement*. Spend two or three, not eight.

**Pacing:** the "hook intense → middle calm → close intense" arc **does not hold (32%)**. What holds
is **front-loaded** — the opening third is the most intense third on **50%**. Spend your structure
early and coast out.

## Beat budget for a Phase 1 page

```
BEATS          8–12 total          (median measured: 9)
PINS           2–3, none over 2vh  (median site has 0–1; more than 4 is a smell)
AXIS CHANGES   0, or exactly 1
FIRST BEAT     ADVANCE, under 1vh
LAST BEAT      ADVANCE, ordinary footer
```

## How it is actually built — and it needs no library

**24 of 29 sites use no scroll library. Every Apple page uses zero.** No GSAP, no Lenis.

The whole mechanism:
- **HOLD** = `position: sticky` on a tall parent (9–31 sticky elements per Apple page)
- **PUSH** = sticky + `animation-timeline: view()` driving `scale`, or a `<video>` whose
  `currentTime` is scrubbed from scroll — measured advancing 3.00 → 3.19 → 3.37 in lockstep
- **LATERAL** = sticky + a horizontal translate on the same timeline
- **ADVANCE** = IntersectionObserver (see the trap below)
- **HANDOFF** = stacked sticky sections

**Native CSS cannot express ADVANCE.** `animation-timeline: view()` is *scrubbed, not fired* — it
necessarily reverses on scroll-back. **IntersectionObserver is mandatory for once-only reveals.**
Native for scrubbed beats, IO for entrance. Verified.

**Support:** Safari 26.0 shipped scroll-driven animations 2025-09-15; Chrome since 115;
**Firefox has not shipped** (Nightly, no date). ~85% reach. Always guard:

```css
@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%)) { … }
```

## Traps, all measured

- **`clip`, never `hidden`.** `overflow-x: hidden` on an intermediate wrapper creates a scroll
  container that **freezes scroll-driven animation** (constant 0.5625 across the entire range vs a
  clean 0→1). It also silently kills `position: sticky`. *It does NOT break on `html`/`body`* —
  root overflow propagates to the viewport. The footgun is wrapper divs.
- **An identity transform breaks `position: fixed`.** `rotate(0deg)` computes to
  `matrix(1,0,0,1,0,0)`, which is not `none`. So do `contain: layout/paint/strict` and
  `content-visibility: auto`. (`container-type` does **not** — that claim is stale.)
- **`getBoundingClientRect()` is transform-polluted.** It reported 1230 against a true `offsetTop`
  of 1200 on a translated element. Compute scroll progress from the layout box, not gBCR, or every
  value skews once the element starts moving.
- **Pinned + interactive is not achievable.** Focusing the 4th card of a pinned lateral left it at
  `left: 1101px` in a 414px viewport with zero scroll movement, and the `focusin`→`scrollTo`
  workaround **hung the renderer twice**. Pin it *or* make it interactive.

## Never take the scroll away

The diagnostic is **not** `preventDefault` — Locomotive calls it on 12/12 wheel events and still
delivers 1.0× fidelity with working PageDown. The real test is **delivered pixels ÷ requested
pixels**, plus whether PageDown moves the page.

Measured failures: two award-winning sites deliver **0px for a real wheel tick**; one amplifies
forward to 1.5× but reverse to **0.3×** — asymmetric, which is exactly the sensation of being
steered; a popular snapping library eats **80% of a trackpad flick**.

**Your page must return 1.0× on a wheel tick and PageDown must work.** On a Zoom demo the intern is
scrolling live — a page that fights them is the worst possible outcome.

## Build for the room it is shown in

**A compressed screenshare eats fine-grain motion.** Film grain, small particles, low-amplitude
reveals and subtle gradient drift turn to mush over Zoom. What survives is **large amplitude and
high contrast** — a full-bleed image pushing in, a whole ground changing colour, type entering at
scale. Make the signature big and structural.

**And the no-JS state should show MORE, not less.** Apple's pages render **117–148%** of their
content with scripts disabled, because JS *hides* things for progressive reveal. That is the correct
architecture: content present, JS subtracts and then restores it.
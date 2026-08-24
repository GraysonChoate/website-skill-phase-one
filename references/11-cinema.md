# CINEMA · PAL-01 · LOAD-01 · HERO-01 · NUM-01 · VID-02

## Contents

- THE RUNNING ORDER — where each belongs
- PAL-01 · the ground as a scroll instrument
- LOAD-01 · first paint, choreographed
- HERO-01 · the type-led hero
- NUM-01 · a number as the display type
  - NUM-01b · the odometer roll — use THIS, do not improvise one
- VID-02 · scrub their own clip to scroll


Five techniques that make a page feel cinematic **without WebGL** — chosen because each survives
what Phase 1 actually is: a scroll performance on a laptop, an iPad, or a compressed Zoom
screenshare. All five verified in Chrome before inclusion.

**Why not a shader.** The award research is blunt: WebGL heroes are the one thing not to port to a
local business (one shader site measured **158 DOM elements** — nothing to read, nothing to index).
Compression destroys shader detail, it is the highest jank risk on an unknown laptop, and it eats
build time. The nine `GL-` cards stay available; they should almost never be the answer here. The
narrow exception is a single displacement or dissolve **between two of their own photographs** —
one effect, structural, full-frame, so compression cannot eat it.

---

## THE RUNNING ORDER — where each belongs

The scroll score says: open in flow, front-load the intensity, two or three pins, exit clean.
These five map onto that as follows, and **the order is most of the value**:

```
beat 0   LOAD-01   before the first beat — the first 800ms, choreographed
beat 1   HERO-01   the fold. Under 1vh of scroll (measured median: 0.62vh)
  ↓      PAL-01    NOT a beat — the substrate. Runs under every beat, start to finish
beat 2-3 NUM-01    early, while intensity is still front-loaded
beat 4-6 VID-02    the ONE pin worth spending. Never before beat 3
beat 7+            ordinary ADVANCE out to a plain footer
```

**PAL-01 is the spine, not a section.** It is the only one of the five that spans the whole page,
which is exactly why it reads as one continuous thing rather than stacked bands.
**NUM-01 goes early** because the opening third is the most intense third on 50% of measured pages
— but it is a BAND INSIDE a section, never a screen of its own. See the warning on the card.
**VID-02 goes late-middle** — a pin before beat 3 fights the hook, and 28/29 sites open in flow.

---

## PAL-01 · the ground as a scroll instrument

**The biggest win available for the least code.** Not a gradient on a section — the whole page's
ground and ink travelling through a temperature range as the reader descends. It is a full-viewport
change, so **compression cannot eat it**, it works with no pointer, and it makes the page feel like
one object.

```css
/* ── PAL-01 · the page ground as a scroll instrument ── */
@property --gtemp { syntax:'<number>'; inherits:true; initial-value:0 }
:root{ --gtemp:0;
  --ground: color-mix(in oklab, #f7f1e6 calc((1 - var(--gtemp)) * 100%), #1a120c calc(var(--gtemp) * 100%));
  --ink:    color-mix(in oklab, #2b211c calc((1 - var(--gtemp)) * 100%), #f0e6d8 calc(var(--gtemp) * 100%));
  --e:cubic-bezier(.16,1,.3,1) }
html{ background:var(--ground) }
body{ margin:0; background:var(--ground); color:var(--ink); font:16px/1.6 system-ui;
      transition:background .25s linear, color .25s linear; overflow-x:clip }
@supports (animation-timeline: scroll()) {
  /* THE TRAP: --ground is computed on :root, so --gtemp must animate ON :root.
     Animating it on <body> leaves root's value at 0 and nothing moves. */
  :root{ animation:tempo linear both; animation-timeline:scroll(root block) }
  body{ transition:none }
  @keyframes tempo{ from{--gtemp:0} to{--gtemp:1} }
}
```

**THE TRAP, and it cost a build:** `--ground` is computed on `:root`, so `--gtemp` must animate
**on `:root`**. Animating it on `<body>` leaves root's value at 0 and nothing moves — with no error.

`@property` registration is what makes a custom property *interpolable*; without it the value jumps.
Firefox has not shipped scroll-driven animations, so the JS fallback below is required, not optional.

---

## LOAD-01 · first paint, choreographed

Nothing else addresses the first 800ms — and on a screenshare **that is the entire first
impression**, because the intern opens the link while the prospect watches.

```css
/* ── LOAD-01 · first paint, choreographed ── */
@keyframes fpIn{ from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
.fp{ animation:fpIn .9s var(--e) both }
.fp-1{animation-delay:.05s}.fp-2{animation-delay:.22s}.fp-3{animation-delay:.40s}.fp-4{animation-delay:.60s}
html:not(.js) .fp{animation:none;opacity:1;transform:none}
```

Stagger 3–4 elements only: eyebrow, headline, rule, CTA. **The no-JS rule inverts it** — without
scripts everything is simply present. Content is the base state; the animation subtracts and
restores. (Apple's pages render **117–148%** of their content with JS disabled for this reason.)

---

## HERO-01 · the type-led hero

The honest answer when imagery is thin — and it **reads more expensive than a mediocre photo
full-bleed**. Massive display at weight 400, one accent, enormous negative space. Measured good
folds run ~174 characters.

```css
/* ── HERO-01 · type-led hero, no photograph ── */
.hero{min-height:88svh;display:grid;align-content:center;padding:0 6vw;position:relative}
.hero h1{font:400 clamp(52px,11vw,168px)/0.92 Georgia,serif;letter-spacing:-.04em;margin:0;
  max-width:16ch;text-wrap:balance;
  padding-block:.06em .14em}   /* REQUIRED at lh<1 — see the clipping note under NUM-01 */
.hero .eyebrow{font:600 11px/1 ui-monospace,monospace;letter-spacing:.32em;text-transform:uppercase;
  opacity:.62;margin:0 0 26px}
.hero .rule{height:1px;background:currentColor;opacity:.18;margin:34px 0 0;max-width:520px}
```

Display weight is **400, never bold** — universal across every award winner measured.
`text-wrap: balance` on the headline. A `max-width` in `ch` on the h1 itself, never on a wrapper —
`ch` resolves against the *parent's* font-size.

---

## NUM-01 · a number as the display type

Every one of these businesses owns a number — *since 1991*, *30 years*, *four generations*,
*$4.50 a serving*. Set it as display type instead of burying it in body copy.

> **NEVER GIVE IT A WHOLE EMPTY SCREEN.** An earlier version of this card said to set the number
> "at 200px+ as its own band", and three separate builds put a giant numeral alone on a flat field
> — for a Venezuelan restaurant, a Mexican bakery and a bookshop. The operator called it out every
> time: *"that's a big opportunity for an image, instead of just a big fucking number."* He was
> right, and the card was wrong.
>
> **The number belongs INSIDE a composition:** over a photograph, beside a detail crop, on a
> textured ground, or paired with the sentence that gives it meaning. If the numeral is the only
> thing on the screen, you ran out of pictures — go and get one. Check 43b fails it.

```css
/* ── NUM-01 · a number as the display type ── */
.numband{padding:14vh 6vw;display:grid;gap:10px}
.numband .n{font:400 clamp(90px,22vw,300px)/0.82 Georgia,serif;letter-spacing:-.05em;
  font-variant-numeric:tabular-nums;margin:0;
  padding-block:.14em .20em}   /* REQUIRED: a 0.82 line box is SHORTER than the glyph.
                                  Without this the cap-height clips at the top and every
                                  descender clips at the bottom. Shipped broken once. */
.numband .cap{font:600 11px/1.4 ui-monospace,monospace;letter-spacing:.28em;text-transform:uppercase;opacity:.6}
```

> **TIGHT LINE-HEIGHT CLIPS UNLESS YOU COMPENSATE.** `0.82` is what makes display type look
> designed — and it makes the line box *shorter than the letters*. Any ancestor with
> `overflow:hidden` (every reveal wrapper has one) then slices the glyphs. A real build shipped a
> giant "22" with its top and bottom cut off, and clipped the `g` in "Signature Plates" and the `y`
> in "Gallery" on the same page. **Any `line-height` below 1.0 needs `padding-block` of roughly
> `(1 − lh)/2 + 0.08em` top and `+0.14em` bottom** — or no clipping ancestor at all. Check 51b
> measures it. Then screenshot the band and look at the letters.

`font-variant-numeric: tabular-nums` so the figures sit on a grid. The caption underneath is what
makes it a statement rather than a stat — say what the number *means*.

### NUM-01b · the odometer roll — use THIS, do not improvise one

A real build invented its own rolling counter and shipped **ghost digits**: the window was 86px
tall while each glyph needed 93px, so the bottom of the previous digit and the top of the next were
permanently visible inside the window. It read as a rendering fault on an otherwise beautiful page.

**The whole trick is that one number — the cell height — must be used in exactly three places and
must never be computed twice.** Derive it once, in CSS, and let everything reference it.

```css
/* ── NUM-01b · odometer roll ── */
.odo{--dh:1.05em;                       /* THE single source of truth. Must clear the glyph. */
     display:inline-flex;gap:.02em;font-variant-numeric:tabular-nums}
.odo .digit{height:var(--dh);           /* 1 · the window */
            line-height:var(--dh);      /* 2 · so each cell is exactly one window tall */
            overflow:hidden}
.odo .strip{display:flex;flex-direction:column;
            transform:translateY(calc(var(--d,0) * -1 * var(--dh)));  /* 3 · the step */
            transition:transform 1.1s cubic-bezier(.16,1,.3,1)}
.odo .strip span{height:var(--dh);line-height:var(--dh);display:block}
```

```js
// roll each digit to its value when the band enters view — scroll-driven, never hover
new IntersectionObserver((es,o)=>es.forEach(e=>{ if(!e.isIntersecting) return;
  e.target.querySelectorAll('.digit').forEach((d,i)=>
    setTimeout(()=>d.querySelector('.strip').style.setProperty('--d', d.dataset.v), i*70));
  o.unobserve(e.target);
}),{threshold:.4}).observe(document.querySelector('.odo'));
```

**The three rules, because each one has broken a real page:**
1. **`--dh` in em, never px.** A px cell hard-codes an assumption about the font that breaks the
   moment the size clamps or the face falls back.
2. **`line-height` must equal the cell height on both the window and every cell.** This is the exact
   bug above: a cell shorter than its own glyph shows its neighbours.
3. **`--dh` must be ≥ 1em, and ≥ 1.05em for any face with real descenders.** Tight display faces
   need more, not less. If you are unsure, screenshot the band and look at it.

**Verify by screenshot at the scroll position where the band sits.** Check 46b measures the
arithmetic, but only your eyes catch a glyph clipped by two pixels.

---

## VID-02 · scrub their own clip to scroll

Many of these businesses already have 20 seconds of B-roll on YouTube or Vimeo. Scrubbing an
existing clip **is the mechanism Apple uses** — measured advancing `currentTime` 3.00 → 3.19 → 3.37
in lockstep with scroll. It is the single strongest "we moved through your space" move available,
and it needs no library.

```css
/* ── VID-02 · scrub an existing clip to scroll ── */
.scrub{height:280vh;position:relative}
.scrub .stick{position:sticky;top:0;height:100svh;display:grid;place-items:center;overflow:clip}
.scrub video{width:100%;height:100%;object-fit:cover}
```

```js
// LOAD-01 fallback for browsers without animation delays honoured on load
// PAL-01 fallback where scroll() is unsupported (Firefox today)
if (!CSS.supports('animation-timeline','scroll()')) {
  const set=()=>document.documentElement.style.setProperty('--gtemp',
    (scrollY/Math.max(1,document.body.scrollHeight-innerHeight)).toFixed(3));
  addEventListener('scroll',set,{passive:true}); set();
}
// VID-02 — scrub currentTime from the pin's own progress
const sc=document.getElementById('sc'), v=document.getElementById('v');
let dur=0; v.addEventListener('loadedmetadata',()=>dur=v.duration||0);
let box=null; const measure=()=>{let y=0,n=sc;while(n){y+=n.offsetTop;n=n.offsetParent}box={y,h:sc.offsetHeight}};
measure(); addEventListener('resize',measure,{passive:true});
addEventListener('scroll',()=>{
  if(!dur||!box) return;
  const p=Math.min(1,Math.max(0,(scrollY-box.y)/(box.h-innerHeight)));
  v.currentTime=p*dur;                                   // scrub, do not play
},{passive:true});
```

**Set `currentTime`; never call `play()`.** `muted` and `playsinline` are both required or iOS takes
it fullscreen. `preload="auto"`, and always ship a `poster` — without one the box is empty until the
first frame decodes, and that is your LCP. Measure the pin from the **layout box**
(`offsetTop`), not `getBoundingClientRect`, which is transform-polluted.

Pin length here is deliberately longer than the 0.4–1.8vh band because a scrub *is* the content —
but keep it under 3vh, and it must be the only pin of that length on the page.
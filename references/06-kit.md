# KIT (converted from VERSION 2026-08-20 · v8 — newest in this build: STEP 0 sight gate · BLD 05a · 35 checks · VER card · transform-containing-block trap · PROTECT · SHOW-NEVER-SEND)

## Contents

- Everything that isn't motion
  - Rules
  - Section rhythm
  - Roles
  - Neutrals get a hue bias toward the brand
  - Three rules that make it work
  - Why this matters more than it sounds
  - Locked →
  - One display face
  - Pair on contrast of structure, never on similarity
  - The exception that matters ·
  - Subset
  - Everything named above is SIL Open Font License
  - Preference order ·
  - NORTHVALE
  - NORTHVALE
  - NORTHVALE
  - NORTHVALE
  - If none of the three work
  - Don't
  - What buys perceived quality
  - What doesn't
  - The mechanism is contrast, and it needs to be big
  - Asymmetry is where the interest is
  - Break the grid once
  - Crop deliberately; never fit an image into a box
  - Don't
  - Trust copy goes under the action, not in a badge row at the top
  - Not in the footer ·
  - Six to eight sections total
  - Today's row is highlighted and the open/closed state is computed
  - Never a PDF
  - Above the fold, and again beside the CTA
  - Lead with the low-commitment option
  - One action, one colour, used nowhere else on the page
  - The recipe
  - Crop discipline
  - The rejection rule
  - Why this belongs next to the duotone recipe ·
  - If you do generate ·
  - Contrast-safety, not just style ·
  - Where it goes wrong ·
  - Default to the hairline
  - Mesh gradient
  - Grain
  - The test that matters ·
  - How a reference becomes CSS ·
  - Hairline grid
  - Never:
  - Pick a single icon set for the whole page
  - Real sources, not invented SVGs
  - Sizing
  - Icons take ink, not accent, by default
  - Containment, if any, follows KIT 09
  - This is a signature-moment-tier decision, not a free add-on




The furniture

### Everything that isn't motion

A mockup is roughly **80% structure and 20% motion**. This is the 80%: tokens, layout archetypes, the utility components each business type actually requires, photo treatments for imagery that arrives imperfect, and the edge language that reads as expensive in 2026.

The AI assembles from here. **It should never invent a spacing value, a type size, or a component that already exists below.** Inventing structure is where the time goes and where quality becomes a coin flip.

#### KIT 01 · Tokens

Fixed vocabulary. Every size on the page comes from these three scales — no exceptions.

##### KIT 01 · Type scale — fluid, clamp-based

One scale, viewport-fluid, no media queries. Every value is `clamp(min, preferred, max)` so it holds from an iPad to a desktop without a breakpoint. **Nothing on the page uses a size that isn't on this scale.**

**Rules.** Line-height 1.05–1.15 on display and headings, 1.6 on body. `text-wrap: balance` on every heading. Body measure capped at **62–68 characters**. Labels always uppercase with tracking — that contrast is most of what makes type look art-directed.

##### Spacing — 8pt grid

Eight values. **If a gap isn't on this list it's wrong.** This single constraint does more for perceived quality than any effect in the library, because inconsistent spacing is the number-one tell of an amateur page.

**Section rhythm.** Vertical padding between sections is **96px or 128px** and nothing else. Inside a component, gaps stay ≤ 32px. The rule that keeps it readable: **space inside an element is always smaller than space around it.**

> **WARNING** — **The grid governs the endpoints, not the in-between.** These two rules look like they contradict each other — every gap on an 8pt scale, and a fluid `clamp()` scale with no breakpoints. At any viewport between the clamp bounds you get fractional values like 86.4px, and that is correct. **Put scale values at both ends of every clamp** — `clamp(64px, 8vw, 128px)` — and let the middle land where it lands. Auditing the computed value at one viewport width will always show off-grid numbers; audit the source, not the screen.

##### Colour — derived, not chosen

Take the brand's most-repeated hex from their own HTML. Everything else is **derived from it**, so the palette can't drift off-brand.

**Roles.** Ground · surface · raised · hairline · body text · dim text · **brand (accent only)** · one cool counterpoint for shadow. **The accent is never a background.** It is the CTA, the active state, one rule, one highlight — nothing else. The fastest way to make a page look cheap is a large area of saturated brand colour.

**Neutrals get a hue bias toward the brand.** A pure grey reads as unconsidered; a grey with 3–5% of the brand hue in it reads as chosen.

##### Deriving the whole palette from one hex

Their most-frequent colour is `brand 500`. Everything else is generated from it in **OKLCH**, which is perceptually uniform — a fixed lightness step looks like a fixed step, instead of the ramp going muddy in the middle the way HSL does. **This is a two-minute mechanical operation with no taste involved**, which is exactly why it belongs here.

```
:root{
  /* 1 · convert their measured hex once */
  --brand:      oklch(62% 0.14 42);        /* L  C  H  from #B4633A */

  /* 2 · the ramp: hold H, step L, taper C at both ends */
  --brand-100:  oklch(94% 0.03 42);
  --brand-300:  oklch(80% 0.09 42);
  --brand-500:  oklch(62% 0.14 42);        /* the measured colour  */
  --brand-700:  oklch(46% 0.11 42);
  --brand-900:  oklch(30% 0.06 42);

  /* 3 · neutrals carry 8-12% of the brand chroma — never pure grey */
  --ink-900:    oklch(18% 0.012 42);
  --ink-100:    oklch(93% 0.008 42);

  /* 4 · the cool counterpoint sits 150-190° away */
  --cool-500:   oklch(58% 0.07 215);
}
```

**Three rules that make it work.** Hold the hue — the whole ramp is one H value, so nothing drifts off-brand. Taper the chroma at 90%+ and 25%− lightness, because display gamuts narrow at the extremes and un-tapered ends look radioactive. Pin lightness to roles — body text, borders and surfaces get a fixed L, so contrast stays stable no matter which brand hue you dropped in.

**Why this matters more than it sounds.** Palette is the decision most likely to be made by taste, and taste is where a page starts looking like every other page you've made. Deriving it arithmetically from a measured value means the palette **could not have come out any other way** — and that is the whole difference between their page and a template.

> **WARNING** — **Fallback ·** `oklch()` is supported everywhere that matters in 2026, but if you need a floor, ship hex values alongside and let `@supports (color: oklch(0% 0 0))` upgrade. Do the maths in OKLCH either way — converting at the end is fine, guessing in hex is not.

##### Radii and elevation

Three radii: **2px** (default — reads engineered), **3px** (media), **999px** (pills only). **2026 premium reads as sharp geometry and 1px hairlines, not soft blurred shadows** — the rounded-16px-plus-drop-shadow card is the single most dated pattern you can put on a page.

##### Things that look right and compute wrong

Not design advice — mechanics. Each of these produces a page that reads correctly in the source and is broken on the screen, which is the worst category of bug because nothing draws your eye to it.

> **CRIME** — **`ch` on a parent**Resolves against the *parent's* font-size, not the child's. A `max-width:20ch` on a wrapper containing 60px type gives a column two words wide.

> **CRIME** — **`overflow-x:hidden` on `body`**Per spec this forces `overflow-y:auto`, which creates a scrollport and silently freezes every scroll-driven animation inside it. Use `overflow-x:clip`.

> **CRIME** — **A fixed bar with no matching padding**Sticky footers, cookie bars and concept labels sit on top of the last section. Add `padding-bottom` equal to the bar's height.

> **CRIME** — **`clamp()` will not land on your grid**Between the endpoints you get 86.4px. That's correct. Put grid values at both ends and audit the source, not the computed value.

> **CRIME** — **`object-fit:cover` with no `object-position`**Centre-crops every image regardless of where the subject is. Faces, cups and products get cut. Set the position on every single image.

> **CRIME** — **`text-wrap:balance` above ~6 lines**Browsers stop balancing past a line threshold. On a long heading it silently does nothing.

> **CRIME** — **Two transforms on one element**A hover `scale` and a scroll `translate` on the same node overwrite each other. Nest them, or compose into one matrix.

> **CRIME** — **`backdrop-filter` over a canvas**Forces a GPU readback every frame. A blurred sticky nav above a WebGL section is the heaviest accident available.

> **CRIME** — **`100vh` on a phone**Not the visible height — browser chrome overlaps it. Use `100dvh`, or don't rely on full-viewport heights.

> **CRIME** — **A webfont with no metric-matched fallback**`display=swap` alone guarantees a visible reflow. Pair it with `size-adjust` on the fallback — see the loading card above.

> **CRIME** — **Equalising card text instead of card boxes**When descriptions are the client's verbatim words you may not trim them. Equalise the **box** — a min-height or a grid row — never their sentences.

#### KIT 02 · Typefaces

The single biggest lever on whether a page reads expensive — and the one place a default choice is instantly visible.

##### Check for a locked font before you open this table

If a business already uses one distinctive typeface consistently, that's a brand decision, not an accident — use it. The register menu below is for when there isn't one. Consistent typography is worth real money to a brand: it measurably speeds recognition and trust, which is the entire point of Phase 1. Replacing a font they've already committed to is a rebrand, and this toolkit doesn't rebrand.

| Step | Do this |
|---|---|
| 1 | Pull every `font-family` actually used on headings across their homepage, About page and one more page — not just `body`. |
| 2 | Check for an `@font-face` declaration or a loaded webfont link. A custom or paid font being served at all is a strong signal it was chosen deliberately. |
| 3 | Confirm it repeats — the same face on at least two different pages or sections, not a one-off heading. |
| 4 | Rule out builder defaults. **Not a lock:** Arial, Helvetica, Times New Roman, system-ui, or the literal Squarespace/Wix/Shopify theme default with no customisation. **Is a lock:** anything specific enough that a visitor would recognise the brand by it — Bebas Neue, Montserrat, Playfair Display, a custom @font-face, even an unfashionable choice, if it's clearly theirs. |

**Locked → ** use their exact face at whatever weights they load. Everything else in this section — pairing, tracking, optical adjustments, loading — still applies; only the face itself is fixed. **Not locked → ** proceed to the register table below.

##### Two families. Occasionally three.

**One display face** does the headline work. **One text face** does the reading work. A third is allowed only when a **mono** is doing a functional job — prices, times, opening hours, measurements, codes. A third *decorative* family is one of the fastest ways to make a page look assembled rather than designed.

**Pair on contrast of structure, never on similarity.** Two humanist sans-serifs of similar weight read as a mistake, because the eye registers the difference without being able to name it. The pairings that hold are structurally opposed: high-contrast serif against a neutral grotesque; a heavy condensed display against a quiet text face; a warm old-style against a geometric.

**The display face carries the register. The text face should be almost invisible.** If a visitor could describe your body font, it's competing with the words. Almost every good pairing in this list uses an unremarkable text face on purpose.

> **WARNING** — **Weight discipline.** Load **at most four weights across the whole page**, and use every one you load. An unused weight is dead payload; a page using seven weights of one family has no hierarchy, only variation.

##### Faces by register

Live specimens. All of these are free and self-hostable, which matters — a mockup that depends on a licensed font is a mockup that can't ship. If you're offline these fall back to system faces; the stacks below are still correct.

> **WARNING** — **Inter appears four times above, and that needs a caveat.** Inter used for *everything* is the most reported single signal that a page was generated — see **BLD 01**. As the quiet text face beneath a display face nobody would call a default, it's a deliberate choice and it's fine. As the display face as well, it's the absence of a decision. If you want distance from it, the text-face alternates are **Schibsted Grotesk**, **Public Sans**, **Source Sans 3**, or the plain system stack — all invisible in the same useful way.

##### Free faces that look expensive — and the ones that look like a template

| Use | Instead of | Why |
|---|---|---|
| Fraunces | Playfair Display | Optical sizing, real display drawing. Playfair is the single most-used "premium" face on the web and is recognised instantly. |
| Instrument Serif · Newsreader | Merriweather · Lora | Merriweather and Lora were drawn for screen legibility at small sizes; blown up as display type they look soft and generic. |
| Inter · Inter Tight | Poppins · Montserrat | Poppins and Montserrat are the two most recognisable free-template sans faces in the world. Geometric circles at body size also read juvenile. |
| Jost · Schibsted Grotesk | Raleway · Nunito | Raleway's **W** and Nunito's rounded terminals both date a page immediately. |
| Bricolage Grotesque · Familjen Grotesk | Quicksand · Comfortaa | Rounded geometrics cap the ceiling on how expensive the page can look, whatever else you do. |
| Anton · Archivo Expanded | Bebas Neue · Oswald | Bebas and Oswald are the default "bold gym" faces — correct register, zero differentiation. |
| JetBrains Mono · IBM Plex Mono | Courier · Roboto Mono | Only when the mono is doing functional work. Decorative mono is a 2021 tech-startup tell. |
| System stack | a fifth webfont | `-apple-system, "Segoe UI", Roboto, sans-serif` is invisible, free and instant. Not every page needs a webfont for body copy. |

**The exception that matters ·** if the client already owns a typeface — it's in their signage, their packaging, their menu — **match it, even if a better face exists.** We elevate execution; we don't rebrand. Identify what they have and find the closest free equivalent.

##### Optical adjustments

The differences between typography that was set and typography that was merely typed. Each of these is one line of CSS and each is visible.

| Adjustment | Value | Why |
|---|---|---|
| Display tracking | −.02 to −.03em | Type designed at text size opens up when scaled. Large type always needs tightening. |
| Label tracking | .14 to .22em | Uppercase at small size needs the opposite. Untracked small caps look broken. |
| Body tracking | 0 | Leave it. Tracked body copy is a reliable amateur tell. |
| Optical sizing | `font-optical-sizing:auto` | Free on any variable face with an `opsz` axis — Fraunces, Newsreader, Roboto Flex. |
| Numbers in columns | `font-variant-numeric:tabular-nums` | Prices, times, phone numbers. Proportional digits in a price list never line up. |
| Numbers in prose | `oldstyle-nums` | On a serif page, lining figures in a sentence shout. Old-style sit in the line. |
| Heading wrap | `text-wrap:balance` | Kills the one-word orphan line — the most common at-a-glance amateur tell there is. |
| Body wrap | `text-wrap:pretty` | Same for paragraphs, without the balance cost on long text. |
| Real punctuation | ’ “ ” — · | Curly quotes, em dash, middot. Straight quotes and hyphens-as-dashes are visible from across a room. |
| Hanging punctuation | `hanging-punctuation:first` | Pull quotes only. Safari alone supports it, and it degrades to nothing. |
| Never faux | — | Never synthesise bold or italic from a single weight. Load the real weight or don't use it. |
| Never fake caps | `font-variant-caps:small-caps` | Shrunken uppercase has the wrong stroke weight. Use real small caps or plain uppercase. |

##### Loading — no layout shift, ever

A page whose text jumps when the font arrives looks broken during the first second, which is the second that decides everything. Two lines fix it.

```
@font-face{
  font-family:"Display"; src:url(display.woff2) format("woff2");
  font-display:swap;                 /* text is visible immediately */
}
@font-face{                          /* metric-matched fallback     */
  font-family:"Display Fallback"; src:local("Georgia");
  size-adjust:107%; ascent-override:90%; descent-override:22%;
}
:root{ --display:"Display","Display Fallback",Georgia,serif }
```

**`size-adjust` is the whole trick.** It scales the fallback so its metrics match the webfont, and the swap becomes invisible. Preload only the faces used above the fold — typically one weight of the display face — and let everything else swap in.

**Subset.** Latin only, unless the client's copy needs otherwise. A full Google Fonts variable face can be 300KB; the Latin subset of the weights you actually use is usually under 30.

**Everything named above is SIL Open Font License** — free, embeddable, no seat counting. Staying inside that set means the font question never costs you a minute. The one thing worth *noticing* is a client running trial-licensed faces in production, because it's a genuinely useful thing to be able to tell them.

##### Type crimes

> **CRIME** — **Centred body copy**Centre a heading if you like. Never a paragraph — every line starts in a different place.

> **CRIME** — **Justified text on the web**No hyphenation engine, so it produces rivers. Left-aligned, always.

> **CRIME** — **Light weights at body size**300 at 16px is unreadable on a bright screen and fails contrast for a lot of people.

> **CRIME** — **Line length over 80 characters**The eye loses the return. Cap the measure, not the container.

> **CRIME** — **Tracked-out body copy**Letter-spacing belongs to labels and display type. Nowhere else.

> **CRIME** — **All-caps paragraphs**Fine for a five-word label. Unreadable for a sentence.

> **CRIME** — **Headline in a light weight over a photo**Contrast fails the moment the image changes. Weight is the fix, not a scrim.

> **CRIME** — **Five type sizes in one section**If it isn't on the scale in KIT 01, it isn't a size.

> **CRIME** — **Text set in an image**Not selectable, not searchable, not translatable, blurry on retina, invisible to a screen reader.

> **CRIME** — **The orphan**One word alone on the last line of a heading. `text-wrap:balance`, every time.

#### KIT 03 · Logos and marks

You can't redraw their logo. You can change everything about how it's presented — and that is usually the whole problem.

##### KIT 03 · The reframe

**A logo rarely looks cheap because it was badly drawn. It looks cheap because of how it's being shown.** Too big, sitting in a white box on a dark page, crammed against the nav, at a size nobody chose, carrying a drop shadow from 2009, in full colour when the page only needed one ink.

An ordinary logo presented with discipline reads as a confident brand. An excellent logo presented carelessly reads as a template. The gap between the two is entirely made of decisions you're allowed to make.

> **WARNING** — **The line ·** presentation is ours — size, spacing, ground, ink, placement, file quality. **The mark itself is theirs** — proportions, shapes, relationships, letterforms. Change the first freely. Never touch the second.

##### Step one: go find a better file

Most "the logo looks bad" problems are a 180px JPEG problem. Before any treatment, spend two minutes looking for a better source — it's the highest-value thing in this section and it's almost always available.

| Look here | What you often get |
|---|---|
| Inline `<svg>` in their homepage HTML | The actual vector, pasted straight into the markup. Check first, every time. |
| `/logo.svg`, `/assets/logo.svg`, the CSS `background-image` | Vector, sitting at a guessable path. |
| `<link rel="apple-touch-icon">` | 180–512px PNG, usually the cleanest raster on the site. |
| Their PDF menu or price list | **Vector.** A PDF made in InDesign or Canva carries the logo as real curves. Consistently the most overlooked source there is. |
| Facebook page profile image | Served much larger than the site's header version. |
| Google Business profile, app listings, press pages | Full-resolution originals uploaded once and forgotten. |
| Anywhere they list a "media" or "press" link | A proper asset pack, including the mono version they never use on the site. |

**Preference order ·** SVG → vector pulled from a PDF → 512px PNG → anything else. **Ask for a one-colour version specifically** — a surprising number of small businesses have one from their signage or their cups and have never put it on the website.

> **WARNING** — **If all you have is a small raster ·** use it at half its natural pixel width or less, so it's still 2× on a retina screen, and set that width in whole pixels. Never upscale. A 240px logo shown at 120px is crisp; the same file at 260px is visibly soft, and soft is the thing people read as cheap.

##### The intervention ladder

Top to bottom: safest and most effective first. **Work down the list and stop as soon as it looks right** — most logos are fixed in the first four rows without any treatment at all.

| # | Move | Why it works |
|---|---|---|
| 1 | Make it smaller | The most common single fix. Amateur sites run enormous logos; confident brands run tiny ones. Halving the size of a mediocre logo improves it more than any treatment. |
| 2 | Give it clear space | Nothing within one cap-height on any side. A logo touching a nav item reads as an accident regardless of quality. |
| 3 | Fix its ground | Knock out the baked-in white box, or give it a deliberate plate. A white rectangle floating on a dark page is the single most visible logo failure on the web. |
| 4 | Improve its neighbours | A logo borrows credibility from the type beside it. Excellent nav typography lifts a weak mark measurably. |
| 5 | Reduce to one ink | Monochrome removes clashing colour, muddy tints and dated colour trends in one move, and costs nothing. |
| 6 | Set it in a brand plate | A small solid field gives a busy mark somewhere to sit and turns a liability into a deliberate element. |
| 7 | Subtle gradient or edge light | Only on a flat single-colour mark, only in Craft or Luxury, only at low amplitude. See below. |
| 8 | Wordmark only | When the mark itself is unusable, set the name in the display face and drop the symbol. Frequently the best-looking option available. |

##### The same mark, six ways

One invented logo — a generic badge in two colours that don't quite agree, of the kind almost every local business owns. Nothing below redraws it. Every tile is presentation only.

**NORTHVALE***COFFEE CO.*

As found

Oversized, on a white plate it never asked for, with a drop shadow. Nothing is wrong with the drawing.

**NORTHVALE**

Sized and spaced

Same colours, same drawing. 30px tall, clear space held, tagline dropped. This is usually the entire fix.

**NORTHVALE**

One ink

The clashing green and orange are gone and nothing was redrawn. Works on any ground. `fill:currentColor`

**NORTHVALE**

Mark on a plate

The symbol gets its own field and stops competing with the wordmark. Useful when the mark is busy.

Gradient fill

A mask filled with a 10% lightness range, lit from the same direction as the page. Craft and Luxury only.

Wordmark only

Mark dropped, name set in the display face with deliberate tracking. Often the best-looking option on the list.

The one to notice is the second tile. It uses the client's exact file, at their exact colours, with nothing applied. The only changes are size, clear space and dropping a tagline — and it accounts for most of the distance between the first tile and the last.

##### Recolouring a mark you can't edit

Three techniques, in order of preference. All of them are presentation — the file is untouched and every one is reversible.

```
/* 1 · SVG you can reach into — the clean case */
.logo svg  { color: var(--ink) }
.logo path,
.logo circle { fill: currentColor; stroke: currentColor }

/* 2 · Any file, including a PNG — mask it and fill the fill */
.logo {
  width: 132px; aspect-ratio: 132 / 30;
  background: var(--ink);                    /* or a gradient */
  -webkit-mask: url(logo.png) center / contain no-repeat;
          mask: url(logo.png) center / contain no-repeat;
}
/* Works on any single-colour artwork with a transparent background.
   This is the workhorse — it makes any mark inherit any colour. */

/* 3 · A logo baked onto a solid white box, no transparency */
.logo { mix-blend-mode: multiply }            /* on a LIGHT ground  */
.logo { mix-blend-mode: screen }              /* black box on DARK  */
/* Knocks out the box. Only exact white or exact black grounds —
   an off-white JPEG leaves a visible rectangle, so check at 400%. */
```

**If none of the three work** — a multicolour logo baked onto an off-white JPEG — stop trying to rescue the file and give it a deliberate light plate with generous padding. A logo sitting in an obviously intentional field reads as a decision. The same logo with a ragged near-white halo reads as a mistake.

##### Gradients, done properly

A restrained gradient can lift a flat mark, and an unrestrained one is the fastest way to make a page look like a 2011 template. The difference is entirely amplitude.

**Do**

- **8–14% lightness range**, no more. It should be almost invisible as a gradient and read as light falling on a surface.

- **One hue.** Same colour, two lightnesses. Never a hue shift.

- **Angle matches the page's light direction** — whatever direction your edge highlights already run.

- Flat, single-colour, geometric marks only.

- Craft and Luxury registers. Occasionally Raw with a metal feel.

- Test it at nav size. Most gradients that look good at 200px vanish at 30px — if it vanishes, drop it.

**Don't**

- Gradient across a mark that already has more than one colour.

- Chrome, bevel, emboss, or a highlight sweep.

- Rainbow, duotone, or anything crossing hues.

- Gradient plus drop shadow. Pick neither.

- Clinical or Community registers — it reads as effort in exactly the places that need to read as plain.

- Animating it. A logo that shimmers is a logo nobody trusts.

```
.logo {
  background: linear-gradient(160deg,
    color-mix(in oklab, var(--brand) 100%, white 8%),
    color-mix(in oklab, var(--brand) 100%, black 6%));
  -webkit-mask: url(logo.svg) center / contain no-repeat;
          mask: url(logo.svg) center / contain no-repeat;
}
/* 14% total range. If you can point at where it starts and stops,
   it's too strong — halve it and look again. */
```

##### Size, spacing, placement

| Decision | Value | Note |
|---|---|---|
| Nav logo height | 28–40px | Measured on the **cap height of the artwork**, not the bounding box — files carry wildly different amounts of built-in padding. |
| Footer logo height | 40–64px | The one place it can be larger, because nothing is competing with it. |
| Clear space | ≥ 1 cap height | On all four sides. Nothing enters it — not a nav item, not a border, not a badge. |
| Times it appears | 2 | Nav and footer. A logo repeated mid-page is a tell, not branding. |
| Alignment | optical | Round and pointed shapes must overshoot to look aligned. Trust your eye over the bounding box, always. |
| Against nav items | 1.5–2× the nav gap | The logo needs visibly more room than the space between links, or it reads as another link. |
| Raster width | whole pixels | A logo at `117.4px` is soft on every screen. Round it. |
| Favicon | the mark only | Never the full lock-up. At 16px a wordmark is a smudge — and a missing favicon is a visible tell in the tab strip. |

##### Difficult cases

| What you've got | Do this |
|---|---|
| Multicolour mark, no mono version | Reduce to the darkest of **their own** colours and use it as the single ink. You've chosen from their palette, not imposed one. |
| Logo with a tagline baked in | Use it at a size where the tagline is legible, or crop to the mark and set the tagline as live text. Never show illegible type. |
| Very wide horizontal lock-up | Use the stacked or mark-only version if one exists. If not, give the nav more height rather than shrinking the logo into illegibility. |
| Very tall or square lock-up | Set it beside the nav rather than above it, and let the nav bar grow. Squashing is the one thing you can't do. |
| Thin strokes that disappear at 30px | Use the mark larger in the footer and the wordmark alone in the nav. Never thicken the strokes. |
| Photographic or gradient-mesh logo | Treat it as an image, not a mark — give it a plate, keep it small, and never mask or recolour it. |
| Text-only logo in a licensed font | Use their artwork as-is. Do **not** re-set their name in a lookalike face; that's redrawing the logo with extra steps. |
| No logo anywhere on the site | Wordmark in the display face: caps or title case, tracking `.06–.12em`, one weight, at nav size. State in the hand-over that no logo file was found. |

##### Never

> **CRIME** — **Redraw, retrace or "clean up" the shapes**The moment you move a curve it's a rebrand, and it's not ours to do.

> **CRIME** — **Stretch, squash or change proportions**Including a 1% nudge to make it fit a container. Change the container.

> **CRIME** — **Drop shadow on a logo**The single most reliable cheap tell in this entire document.

> **CRIME** — **Bevel, emboss, outer glow, 3D, chrome**All of it, everywhere, without exception.

> **CRIME** — **Recolour a multicolour mark to new colours**Reducing to one of their own inks is presentation. Picking different colours is a redesign.

> **CRIME** — **Put it in a circle or badge it wasn't drawn for**Containing a mark changes the mark.

> **CRIME** — **Animate it on load**A drawn-on logo animation costs the first second and buys nothing. Fade the whole nav in, at most.

> **CRIME** — **Upscale a raster past its natural size**Soft edges read as cheap faster than almost anything else on a page.

> **CRIME** — **Replace it with something better**Even when something better is obvious. Note it in the hand-over and move on.

#### KIT 04 · Composition

Where things sit and how big they are. The layer most often left to defaults, and the one a visitor reads before a single word.

##### KIT 04 · Premium is a subtraction

The most consistent finding in perceived-quality research, and the one most often ignored because it feels like doing less work. **Large amounts of empty space measurably raise how expensive and how high-quality something is judged to be** — a 2025 study in the Journal of Sensory Studies tested it on 1,193 participants and found exactly that, and consumer research has put the effect on perceived value in the same direction and about as large as anything else you can do to a layout.

The mechanism is a signal: **space says you don't need to justify yourself.** A page that fills every region with a reason to buy reads as a page that expects an argument.

**What buys perceived quality**

- **Space** — the single strongest lever. Section padding at the top of the range, not the bottom.

- **Fewer type families** — two, and use both properly.

- **One strong visual per section** doing all the work.

- **A restrained palette** — one accent, small area.

- **Consistency** — the same decisions repeated without variation.

- **Size contrast** between hierarchy levels, and plenty of it.

**What doesn't**

- More animation.

- Custom illustration bolted onto a weak layout.

- Additional sections.

- Gradients, glows, shadows, glass.

- More adjectives.

- A second accent colour.

The practical version · when a section isn't working, the productive move is almost always **remove an element**, not add one. And when a page feels cheap and you can't say why, take the two largest gaps and double them before you touch anything else.

##### One dominant element per screen

Every screenful needs an obvious **first thing** — the element the eye lands on before it chooses. If three elements are competing for that role, the composition has no hierarchy and the page reads as busy no matter how clean the individual parts are.

**The mechanism is contrast, and it needs to be big.** A headline at 46px against body at 16px is a hierarchy. The same headline at 22px is a suggestion. Timid contrast is the most common reason a technically-correct page still looks amateur.

| Contrast axis | Weak | Works |
|---|---|---|
| Size | 1.4× | 2.5–4× |
| Weight | 400 vs 500 | 400 vs 700, or one weight and a size jump |
| Colour | two mid greys | full-strength ink against a genuinely dim one |
| Space | even gaps | one gap three times any other |
| Area | three equal columns | one element taking 60%+ |

##### The grid, and when to break it

**12 columns, a gutter from the 8pt scale, and one page margin held on every section.** The margin never changes between sections — a page whose content edge wanders is the fastest way to look unfinished, and almost nobody notices the cause.

| Container | Width | For |
|---|---|---|
| Full bleed | 100vw | Hero media, colour fields, one signature moment. |
| Wide | 1200–1320px | Galleries, component rows, anything gridded. |
| Default | 1040–1120px | Most sections. This is the page's real width. |
| Text | 62–68ch | Any paragraph. Independent of the container it sits in. |
| Narrow | 560–680px | A statement, a pull quote, a single centred idea. |

**Asymmetry is where the interest is.** A page of centred, full-width, evenly-spaced blocks is the default every template produces. **7/5 and 8/4 splits**, a headline set against the left third with an image running past the right margin, a caption hanging in the gutter — these cost nothing and are most of what "editorial" means.

**Break the grid once.** One element that escapes the margin or overlaps two columns creates a focal point the eye returns to. Two such elements cancel each other out.

##### Vertical rhythm and the fold

| Rule | Value | Why |
|---|---|---|
| Section padding | 96 or 128px | Two values only. Sections that all breathe differently read as separate documents. |
| Proximity | inside < outside | Space within an element is always smaller than space around it. This single rule does most of the work of grouping. |
| Above the fold | 4 elements | Logo, headline, sub-line, action. A fifth thing above the fold is a thing that made the first four weaker. |
| Hero height | 72–88vh | Not 100vh. A hero that exactly fills the viewport hides the fact that the page continues; leaving a slice of the next section visible is a deliberate, free improvement. |
| Section count | 5–7 | For a Phase 1 homepage. More than seven and the page has stopped arguing anything. |
| Alternation | never mechanical | Left / right / left image alternation reads as a template. Vary the archetype instead. |

##### Optical over numeric

Six places where the correct number is visibly wrong. Each is a one-line fix, and together they're a large part of what separates typeset from typed.

> **CRIME** — **Circles and triangles need to overshoot**A circle set to the same height as a square looks smaller. Scale it up 2–4%.

> **CRIME** — **Text beside an icon aligns on cap height**Not on the bounding boxes, which include invisible padding.

> **CRIME** — **Centred text is rarely optically centred**Descenders and punctuation pull it down. Nudge up 1–2px.

> **CRIME** — **Quote marks hang outside the measure**Otherwise the first line looks indented.

> **CRIME** — **Buttons need less padding below than above**Uppercase and lining figures sit high in the box.

> **CRIME** — **A heavier weight needs more letter-spacing removed**Tracking that suits 400 is loose at 700.

##### Cropping and image scale

**Crop deliberately; never fit an image into a box.** An image dropped into a container at `object-fit: cover` with no thought about the subject is the most common photographic failure in a mockup, and it's free to fix.

**Do**

- Crop **tighter than feels comfortable**. Close beats wide almost every time — especially for food, product and detail shots.

- Set `object-position` deliberately on every single image.

- Let one image be significantly larger than the others. Equal-sized images are a catalogue, not a composition.

- Use their real aspect ratios where the subject demands it — a tall room in a wide box is a lie about the space.

- Break the container with one image. Full-bleed, or running past the margin.

**Don't**

- Crop a face, a product or a logo at the edge of frame.

- Put five images at the same size in a row.

- Use a 16:9 crop for something vertical because the grid said so.

- Apply a heavy filter to hide that the photo is bad. Small and sharp beats large and treated.

- Add a caption unless it says something the image doesn't.

##### Composition anti-patterns

> **CRIME** — **Everything centred**Centre for a statement. A whole page centred has no structure to read.

> **CRIME** — **Three icon-and-heading cards of vague benefits**"Quality · Service · Value." The most recognisable filler section on the web.

> **CRIME** — **Equal visual weight everywhere**Nothing important means nothing read.

> **CRIME** — **A full-width image with text laid over the middle**Contrast fails somewhere in the image, always. Text goes in a deliberate zone, or on a ground.

> **CRIME** — **Content edges that shift between sections**One page margin, held everywhere. No exceptions.

> **CRIME** — **Border on everything**A border should separate two things that would otherwise be confused. Most borders separate nothing.

> **CRIME** — **Sections that all look the same height**Rhythm needs variation. Two long, one short, one very long.

> **CRIME** — **The 100vh hero with a bouncing scroll arrow**If the composition needs an arrow to explain that the page scrolls, the composition is the problem.

#### KIT 05 · Navigation and the money action

The most-looked-at element on the page and the one most often copied from whatever the last project used.

##### KIT 05 · One action, styled unlike anything else

Every pattern in the classifier ends in a single action. **That action lives in the nav, in a colour used nowhere else on the page, and it stays visible.** Everything else in the nav is a plain link.

| Pattern | Nav action | Where it repeats |
|---|---|---|
| A · Book a slot | Book | Hero, after services, after proof, footer |
| B · Come and consume | Menu — or Directions if they're a destination | Hero, beside hours, footer |
| C · Join | Free trial | Hero, after pricing, after results, footer |
| D · Hire for a job | The phone number itself, as a link | Every scroll position — a sticky bar is correct here |
| E · Retain a professional | Book a consultation | Hero, after credentials, footer |
| F · Buy a product | Shop | Hero, after the product story, footer |
| G · Attend an occasion | Check a date | Hero, after capacity, footer |
| H · Enrol | Enrol — or Book a trial class | Hero, after the timetable, footer |

**Trust copy goes under the action, not in a badge row at the top** — doubt happens at the click, not at the top of the page. The wording per pattern is in **CPY 05**; the only rule that belongs here is that it sits *beside the button*.

##### The bar itself

| Decision | Default | Note |
|---|---|---|
| Items | 4–6 | Plus the action. More than six and the nav is doing the sitemap's job. |
| Order | their busiest first | Take the order from their existing nav unless it's obviously wrong. They know which page people want. |
| Height | 64–80px | Enough for the logo plus clear space. Let it grow rather than shrinking the logo. |
| Sticky | yes, after 1 screen | Appear on scroll-up or after the hero leaves — not glued from pixel zero, which wastes the hero. |
| Ground when stuck | solid or near-solid | Heavy blur over moving content costs real frames and rarely reads better than a flat ground. |
| Height when stuck | shrink 15–20% | Enough to feel responsive, not enough to be a event. |
| Hamburger on desktop | never | Hiding four links behind a button costs clicks and buys a look. |
| Dropdowns | avoid in Phase 1 | A homepage mockup has nowhere to drop to. Flat links only. |
| Anchor links | preferred | In a one-page mockup, nav items scroll to real sections. It makes the page feel built rather than drawn. |

##### The footer is not a dumping ground

It's the last thing anyone reads and the second-most-used navigation on most small business sites. **Five blocks, in this order:**

| 1 | The action, one more time |
|---|---|
| 2 | Address and hours, as live text — the most-copied content on any local business site |
| 3 | Phone and email, both as real links |
| 4 | Social links that actually exist, verified — no icon for a platform they don't use |
| 5 | Logo, legal line, marks with their ® |

**Not in the footer ·** a newsletter signup nobody asked for, a second nav duplicating the first, an embedded map that loads a megabyte, a "web design by" line, or a sitemap of pages that don't exist.

##### Structural anti-patterns

Each of these is common, each looks like a feature, and each measurably hurts. They stay out in both phases unless the client insists — in which case it goes in the hand-over as their call.

> **CRIME** — **A hero carousel**Almost nobody sees slide two. It halves the impact of slide one and doubles the build.

> **CRIME** — **Auto-playing anything with sound**Instant back-button.

> **CRIME** — **A modal on arrival**Interrupting someone before they've seen the page is asking for a favour before saying hello.

> **CRIME** — **A cookie banner covering the hero in a mockup**Not needed in a concept. Leave it out entirely.

> **CRIME** — **Scroll-jacking or custom scroll speed**Breaks trackpads, keyboards, and every accessibility expectation at once.

> **CRIME** — **Infinite scroll on a marketing page**There's no footer any more, and the footer had the address in it.

> **CRIME** — **Hover-only content**Doesn't exist on a phone and doesn't exist for keyboards.

> **CRIME** — **A PDF for anything a visitor needs**Menus, prices, timetables. Always live text.

> **CRIME** — **Contact information only in a form**Some people want to phone. Some need to know you're twelve minutes away.

> **CRIME** — **A splash or "enter site" page**Still happens. Still costs everything and returns nothing.

#### KIT 06 · Layout archetypes

Pick one hero and one section rhythm. Never design a layout from scratch — that is where the twenty minutes goes.

##### KIT 06 · Hero archetypes — pick exactly one

##### Section rhythm

After the hero, alternate **wide → narrow → wide**. Never run three full-width sections in a row — the page stops having a pulse and starts feeling like a scroll. Content column caps at **1120px**; prose caps at **68ch** regardless of container.

**Six to eight sections total.** Fewer reads thin, more reads like a template. Every section earns its place by answering one question the visitor actually has.

#### KIT 07 · Utility components

The functional furniture. Which of these are *required* is decided by the business pattern — see the Patterns tab.

##### KIT 07 · Hours · pattern A B C

**Today's row is highlighted and the open/closed state is computed.** That one detail reads as a real site rather than a mockup, and it costs four lines.

##### Menu — live text · pattern B

**Never a PDF.** 85% of café visitors check the menu on a phone, and a PDF menu is the single most common failure in this category. Live text, categorised, with prices and dietary marks.

##### Schedule · pattern A C H

Time, class, instructor, spots. **Must be readable without a login** — a timetable behind a login is a conversion blocker, and showing scarcity is what makes it feel live.

##### Review proof · all patterns

"I drive across town for this. Genuinely the best in the city."

— verified Google review

**Above the fold, and again beside the CTA.** A rating next to the action outperforms the same rating in the header. Reviews are the highest-weight trust signal there is — if only one gets used, use this.

##### Before / after · pattern C D

Drag it. **Before/after and named client stories outperform written testimonials** for gyms, trainers and trades. If they have any pair of images at all, this is worth a section.

##### Pricing tiers · pattern C E H

- Any class

- No commitment

- All classes

- Guest passes

- Priority booking

**Lead with the low-commitment option** — a trial or drop-in converts far better than asking for a monthly commitment from someone who has never walked in. Mark one tier, never two.

##### Staff / practitioners · pattern A E H

For any business where you're buying **a person's competence**, faces and credentials do the converting. Name, role, one credential. Never a stock portrait — an obviously fake face costs more trust than an empty slot.

##### Location · pattern A B C G

Address as **live text, not baked into an image**, plus neighbourhood name in the copy. "Where is it" is one of the three reasons anyone opens a local business site.

##### Sticky action bar · all patterns

**One action, one colour, used nowhere else on the page.** Persistent at the bottom. The most common failure on a small-business site is a booking link that's three clicks deep and invisible — fixing that alone changes how the site feels.

#### KIT 08 · Photo treatment

Client photography arrives inconsistent. Treatment is what turns a mixed bag into a set.

##### KIT 08 · Four recipes, in order of how much they rescue

**The recipe.** Desaturate → fix levels and contrast → gradient-map shadows to the brand's dark and highlights to its light → set the map to soft-light or colour → pull opacity back until it stops looking like a filter.

**Crop discipline.** Three ratios only — **16:9** wide, **4:3** standard, **3:4** portrait. Mixed arbitrary ratios are the second-biggest tell of an amateur page after inconsistent spacing.

**The rejection rule.** Under 1200px wide, visibly blurry, or watermarked → don't rescue it, drop it and change archetype. **Type-first hero exists precisely for this case.** And generated imagery must never depict the actual business — no invented storefronts, no invented staff. Abstract, textural or product-adjacent only.

##### How a photo MEETS what's behind it — the pasted-in tell

Treatment fixes a photo's *colour*. It does nothing about its **edge**, and the edge is what gives a page away. A hard-cornered rectangle sitting on top of a generative background — a mesh gradient, a grain field, a WebGL canvas — reads as pasted in, no matter how well the image itself is graded. The photo and the background were obviously made by different processes, and a sharp edge announces it.

| What's behind the photo | Edge treatment |
|---|---|
| A flat token colour (paper, paper-2) | **Hard edge is correct.** 2px radius, hairline per KIT 09. Two flat surfaces meeting cleanly is honest — nothing to blend into. |
| A mesh gradient, grain field, or live canvas | **Feather it.** A radial `mask-image` fading the image (and its duotone layers) to transparent at the edges, so the background shows through and the two become one surface. |
| A full-bleed photo hero | Gradient wash for legibility only — the photo IS the ground, so there's no seam to hide. |

```
/* the mask must wrap the image AND its duotone pseudo-elements —
   masking the img alone leaves the two colour layers as a visible
   hard rectangle, which is the exact bug this is meant to fix.  */
.photo-media {
  position: absolute; inset: 0;
  -webkit-mask-image: radial-gradient(ellipse 72% 76% at 50% 42%,
                        #000 58%, transparent 100%);
          mask-image: radial-gradient(ellipse 72% 76% at 50% 42%,
                        #000 58%, transparent 100%);
}
// the 58% stop is the dial: higher = more photo, tighter feather.
// Below ~45% the subject itself starts dissolving — that's too far.
```

**Why this belongs next to the duotone recipe ·** both exist for the same reason. A duotone stops a photo from clashing in *colour* with the page; a feathered edge stops it from clashing in *construction*. Do the first and skip the second and you get a beautifully graded image that still looks dropped on.

> **WARNING** — **Do not reach for a soft drop shadow to solve this.** The instinct is to "lift" the photo off the background — that's the KIT 09 dated-shadow trap arriving through a side door. The fix is fewer edges, not a blurrier one.

##### When they have no usable photography at all

Small businesses often have three phone photos and a logo. The rejection rule above tells you what to throw out; this tells you what to do next. **In this order** — stop at the first one that works, never skip ahead to generation because it's more fun.

|  | Route | When |
|---|---|---|
| 1 | **Use what they have, smaller.** | A 700px photo is sharp at 700px. Crop tight, treat it, let type carry the scale. Almost always the right answer. |
| 2 | **Type-first hero, no photo.** | Their best sentence at display size on a textured ground (KIT 10). Costs nothing, never looks cheap, and several award-winning restaurant and studio sites do exactly this. |
| 3 | **Generative background as the hero itself.** | A mesh/grain field or a GL effect in their measured palette, standing in for an image rather than sitting behind one. |
| 4 | **Generate an image.** | Last resort, and only within the hard limits below. |

**If you do generate ·** it must be **abstract, textural, or product-adjacent** — a material, a surface, steam, grain, fabric, a close crop of an ingredient. Never the business itself: no invented storefront, no invented interior, no invented staff, no invented plated dish presented as theirs. Feed the generator their **measured palette** so it lands in the same ramp as everything else, treat the result through KIT 08 exactly like a client photo, and **label it as generated in the hand-over** so a person can overrule it.

> **WARNING** — **The line that decides it ·** a generated image may set a *mood*; it may never make a *claim*. "Warm, steam, dark roast" is a mood. "This is what their café looks like" is a claim, and it's a fabrication — the same hard stop as an invented price or an invented review.

##### Duotone, implemented — the code for the signature base layer

The four-recipe table above names duotone as a rescue for clashing photos. It is also the default base layer under a Phase 1 signature moment — see CHO 02 — because an untreated photo under carefully art-directed type looks assembled, not designed. This is the actual CSS, not just the idea.

```
/* two colours FROM THE OKLCH RAMP IN KIT 01 — never hand-picked.
   Using --brand-900 and --paper means the duotone can't drift
   off-brand the way an eyeballed filter pair would.            */
.duo {
  position: relative;
  isolation: isolate;              /* contain the blend to this element */
}
.duo img { display: block; width: 100%; filter: grayscale(1) contrast(1.08); }
.duo::before, .duo::after {
  content: ""; position: absolute; inset: 0; mix-blend-mode: multiply;
}
.duo::before { background: var(--brand-900); mix-blend-mode: multiply; }
.duo::after  { background: var(--paper);      mix-blend-mode: screen;
               opacity: .85; }              /* highlight colour, dial 70-90% */

/* the whole effect is two variables — swap them per business,
   never per taste:                                              */
--brand-900   shadow colour   // darkest step of the measured ramp
--paper       highlight colour // the page ground, so it disappears into it
```

**Contrast-safety, not just style ·** pick the shadow/highlight pair for a brightness gap wide enough that text sitting on top still clears 4.5:1 — check the luminance of both stops before shipping, the same as any other text-on-image case in Standards. A duotone that fails contrast is still a duotone that failed contrast.

**Where it goes wrong ·** two colours with a small hue distance (e.g. two blues) reads as a mistake, not a treatment — cross at least 40° of hue, which the brand-900/paper pair already does by construction. And never stack a duotone on top of an image that's *also* going through GL-09 dithering — pick one, they fight for the same visual role.

#### KIT 09 · Edge language

How things are separated. Small decision, disproportionate effect on perceived cost.

**Default to the hairline.** 1px at 15–20% opacity, 2px radius. 2026 premium reads as engineered precision — sharp geometry and thin rules. **The soft blurred shadow with a 16px radius is the most dated thing you can put on a page**; it reads as 2019 and it reads as a template.

Use **tonal steps** — a surface one shade lighter than its ground — where a border would be too much. Use **inset highlights** only on interactive elements, where the 1px light line along the top edge reads as a real physical control.

#### KIT 10 · Texture & material

What stops large flat areas reading as unfinished — and the layer that makes a coffee shop feel like burlap and scorched wood instead of a generic warm gradient.

##### Two mechanisms. Everything below is built from these two.

**Mesh gradient** — several soft radial blobs stacked in one `background`, each colour drawn from the OKLCH ramp in KIT 01. Real, native CSS — no image, no canvas.

```
.mesh {
  background:
    radial-gradient(circle at 18% 22%, var(--brand-300) 0%, transparent 55%),
    radial-gradient(circle at 82% 15%, var(--cool-500)  0%, transparent 50%),
    radial-gradient(circle at 60% 78%, var(--brand-700) 0%, transparent 60%),
    var(--paper);
}
// 3-6 blobs. Fewer reads as a plain gradient; more turns muddy.
// Every stop comes from the ramp — never a colour typed by eye.
```

**Grain** — an inline SVG `feTurbulence` filter, encoded once as a data URI, layered as the top `background-image`. No JS, no canvas, no external file.

```
.grain::after {
  content:""; position:absolute; inset:0; pointer-events:none;
  background-image: url('data:image/svg+xml;utf8,\\
    <svg xmlns=%22http://www.w3.org/2000/svg%22>\\
    <filter id=%22n%22><feTurbulence type=%22fractalNoise%22 \\
      baseFrequency=%220.9%22 numOctaves=%222%22/></filter>\\
    <rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>');
  opacity: .05; mix-blend-mode: overlay;
}
// baseFrequency sets grain SIZE — 0.9 is fine sand, 0.15 is coarse weave.
// opacity sets grain VISIBILITY — 25-40% opacity is where noise stops
// being seasoning and starts being the point. Stay under it.
```

##### Six materials, one per register — mix ratios, not new colours

Every material below is the **same two mechanisms**, tuned. Nothing here introduces a colour that isn't already in the OKLCH ramp — a material is a *recipe*, not a new palette.

| Register | Material | Mesh blobs | Grain baseFrequency | Grain opacity | Feel |
|---|---|---|---|---|---|
| Raw | Worn metal / concrete | 2, hard-edged (short transparent falloff), high contrast between them | 0.65 (coarse) | 8–10% | gritty, unpolished on purpose |
| Calm | Cream / linen | 4, wide soft falloff, low contrast between stops | 1.1 (fine) | 3–4% | unhurried, barely there |
| Clinical | Frost / glass | 1–2, one cool accent bloom only | — (no grain) | 0% | precise; grain would read as dirt here |
| Craft | Wood / suede | 3, elongated on one axis (directional, like grain running one way) | 0.35 x / 1.2 y (directional) | 6–7% | handmade, warm |
| Luxury | Velvet / smoke | 3, very low contrast, almost imperceptible falloff — light on dark fabric, not colour blocks | 1.4 (very fine) | 2–3% | restraint reads as the material |
| Community | Sand / canvas | 4-5, warm, medium contrast, slightly uneven spacing (organic, not gridded) | 0.5 (visible weave) | 7–9% | welcoming, textural, alive |

> **WARNING** — **"Dirty" is Raw with the grain opacity pushed toward 10% and one blob made deliberately uneven** — not a seventh material. Every register-appropriate texture is a dial on these two mechanisms, not a new technique to learn. That's what keeps six very different moods from needing six different implementations.

##### Where texture goes, and where it never does

| Placement | Rule |
|---|---|
| Hero background | Mesh + grain together, full opacity from the table above. This is the one place texture is allowed to be noticed. |
| Section dividers / empty bands | Grain only, mesh optional at half the hero's contrast. Fills without competing. |
| Card / panel surfaces | Grain only, half the hero's opacity. Enough to feel like a surface, not enough to fight the content on it. |
| Behind body text | Never at readable density. |
| On top of a duotone photo (KIT 08) | Pick one, never both. |

**The test that matters ·** squint at the section. If the texture is the first thing you see, it's too strong — a material should feel like the surface content sits on, never like content sitting on top of a graphic.

##### Material references by trade — what Register alone doesn't know

Register sets the **mix ratios** — contrast, grain size, opacity. It doesn't know that a coffee shop's real surfaces are burlap and scorched wood, or that a dental office's are frosted glass and brushed steel. **This table is that missing layer**, organised against the same Pattern letters already in the classifier so it's one system, not two.

| Pattern | Trade | Real material references |
|---|---|---|
| A · book a slot | Yoga studio | raw linen · pale ash or bamboo wood · morning mist · unglazed ceramic |
| Pilates / reformer studio | brushed aluminium (springs, frame) · pale wood flooring · chalk-white plaster |
| Barber / tattoo | dark aged leather · brushed steel · aged brick · warm steam |
| Spa · med-spa · massage · salon · nails | frosted glass · warm stone · still water · pale linen · soft lacquer sheen |
| B · come and consume | Coffee shop / café | burlap weave · roasted or scorched wood · brushed steel (the machine) · rising steam |
| Mexican restaurant | terracotta · hand-painted tile · woven textile · lime-washed plaster |
| Italian restaurant | marble · olive wood · linen · aged plaster |
| Bar / cocktail lounge | dark aged wood · brushed brass · low amber light · smoked glass |
| Bakery | flour dust · wood-fired crust texture · linen cloth |
| Brewery / juice bar / deli | raw steel tanks · reclaimed wood · butcher paper · condensation on cold glass |
| C · join | Gym / crossfit / climbing | raw steel · rubber flooring · chalk dust · unfinished concrete · rope fibre |
| Coworking / recovery club | brushed concrete · warm wood desks · frosted glass · still water |
| D · hire for a job | General trades (plumber, electrician, HVAC) | galvanised steel · painted metal · work-worn canvas · clean concrete |
| Landscaper / roofer | raw soil · cut wood grain · weathered shingle · morning dew |
| Trucking / logistics / national franchise | diesel-stained asphalt · chromed or galvanised steel · heavy canvas tarp · road grit |
| E · retain a professional | Law / accounting / financial advisory / insurance | brushed titanium · frosted glass · dark walnut · fine paper grain |
| Oil, energy, industrial-professional | rig-grade brushed steel · dark earth · heavy canvas · weathered metal |
| F · buy a product | Boutique apparel | raw linen or canvas · soft cotton weave · brushed brass fixtures |
| Jewellery / furniture / home goods | polished metal · velvet (display, not the whole page) · raw wood grain · natural stone |
| G · attend an occasion | Wedding / event venue | raw linen · aged wood beams · warm candlelit plaster · dried floral texture |
| H · enrol | Music, swim, martial arts, tutoring | chalk and paper grain · pale wood · woven mat texture · chlorine-blue water shimmer |

> **WARNING** — **This is a menu to check against evidence, not a rule to apply blindly — same discipline as the regional-bias note in Patterns.** A minimalist modern Mexican restaurant that never touches terracotta in its own photography doesn't get terracotta because it's Mexican; it gets whatever its *own* interior actually shows. The table exists so you recognise the right reference when you see it in their evidence, not so you invent one they never had.

**How a reference becomes CSS ·** pick the closest colour and contrast character from the six-material table above (a coffee shop's burlap and scorched wood is Craft's directional-grain wood recipe; a med-spa's frosted glass is Clinical's near-grainless frost). **The trade tells you which reference is true. Register tells you how hard to turn the dial.** Nothing here adds a third mechanism — it's still only mesh and grain.

**Hairline grid** — a 1px rule every 96px at 4% opacity. Almost invisible, but makes the layout feel engineered rather than floated. **Cheapest premium signal in the kit**, and it layers under any material above without conflict.

**Never:** a visible noise PNG, a paper texture at high opacity, a mesh gradient bright enough to read as coloured blobs, or any material sitting under body text.

#### KIT 11 · Icons

Every page needs some — nav, features, contact, social. Left undecided, the AI reaches for whatever generic set it defaults to, which is the same unconsidered choice this whole document exists to prevent.

##### One source, one style, one stroke weight

**Pick a single icon set for the whole page.** Mixing icon libraries is as visible as mixing type families — different corner radii, different stroke weights, different visual density sit next to each other and read as assembled, not designed.

| Register | Icon style | Weight |
|---|---|---|
| Raw | Solid / filled, geometric | heavy |
| Calm · Community | Line, rounded joins | 1.5–1.75px |
| Clinical | Line, sharp joins, no decoration | 1.5px, consistent |
| Craft | Line, slightly irregular joins (hand-drawn character, not wobbly) | 1.5–2px |
| Luxury | Line only, extremely thin, generous padding around each glyph | 1px |

**Real sources, not invented SVGs.** Lucide, Phosphor, Heroicons — all free, all consistent internally, all cover the common set (phone, mail, map pin, clock, social marks, arrow, check, star). **Never hand-draw a path from scratch** when a mature set already solved it; a slightly-off hand-built icon is a more visible tell than most typography mistakes, because icons are small enough that any inconsistency reads immediately.

**Sizing.** On the 8pt scale from KIT 01 — 16, 20, 24px for inline/label icons, 32–40px for a standalone feature icon. Stroke width scales with size; a 1.5px stroke at 40px looks thin, not refined.

##### Colour and containment

**Icons take ink, not accent, by default.** `currentColor` inheriting from the surrounding text is correct almost everywhere. The brand accent is reserved for the same ≤5%-of-the-page budget as everywhere else — one active-state icon, one icon inside the CTA, never a whole row of accent-coloured feature icons.

**Containment, if any, follows KIT 09.** A tonal circle behind a feature icon (not a bordered box, not a drop-shadowed badge) reads as considered. A hard-bordered square around every icon in a row is the fastest way to make a feature grid look like a template's default component.

> **WARNING** — **Never mix filled and line icons on one page.** A filled social-media icon set next to a line-style feature icon set is the icon equivalent of mixing two unrelated type families — it reads as two different people built two different sections.

#### KIT 12 · Cursor & pointer

The cursor is the one element present on every single pixel of the page and almost never designed. It's also one of the fastest tells that separates an agency build from a template — because a default arrow is what every template ships with.

##### Three moves, pick at most two

| Move | What it is | Where |
|---|---|---|
| Following dot | A small circle that trails the real cursor with a slight lag, scales up over interactive elements | Registers with room for personality — Raw, Craft, Community. Skip in Clinical. |
| Label swap | The cursor becomes a small pill of text — "View", "Play", "Order" — when over a specific element | Image cards, the origin-run photos, anything that would otherwise need a visible button overlay |
| Magnetic pull | A button or icon shifts a few px toward the cursor as it approaches, snapping back on leave | The one primary CTA only. Applied to every button on the page it stops reading as attention and starts reading as a UI bug. |

**This is a signature-moment-tier decision, not a free add-on.** Treat it like anything else in CHO 02 — pick what serves the one feeling from BLD 02 step 2, not every trick available. A following dot AND a label swap AND magnetic pull on everything is the cursor equivalent of the effect-scatter CHO 02 already warns against.

```
.cursor-dot {
  position: fixed; width: 10px; height: 10px; border-radius: 50%;
  background: var(--brand); pointer-events: none; z-index: 200;
  transform: translate(-50%,-50%); transition: width .2s, height .2s;
  will-change: transform;
}
// position via rAF-smoothed pointer coords — the SAME shared loop
// from Standards, never a second listener-driven loop of its own.
document.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
// in the shared tick():
cx = lerp(cx, tx, 0.18); cy = lerp(cy, ty, 0.18);
dot.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
```

##### Never

> **CRIME** — **A custom cursor with no touch fallback**It does nothing on a phone. Design the tap state, don't just let it silently not exist.

> **CRIME** — **Hiding the real cursor without replacing it fast enough**A gap between the native cursor disappearing and the custom one rendering reads as a bug, not a feature.

> **CRIME** — **Custom cursor over form fields or text**Native text-select and native form cursors exist for a reason — restore the system cursor over anything editable or selectable.

> **CRIME** — **A second animation loop for it**Same rule as everything else in Standards — one shared rAF, IntersectionObserver-gated, or it doesn't ship.
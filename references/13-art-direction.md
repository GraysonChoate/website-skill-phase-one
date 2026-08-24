# ART DIRECTION — how a master decides

## Contents

- THE ORDER OF WORK — never build then decorate
- READING WHAT YOU HAVE — pathology and prescription
- THE DIAGNOSIS IS A COMMITMENT — never inherit the flaw you named
- CHOOSING THE HERO
  - When nothing is hero-capable — the normal case, not a failure
- A BIG NUMBER IS NOT A SUBSTITUTE FOR AN IMAGE
- PHOTOGRAPHY LITERACY — so you know why, and so you know what to search
- THE GRADE — and when muting is allowed
  - Food is never dull. Ever.
  - When a muted or vintage grade IS right
- CHOOSING EFFECTS FROM MATERIAL — never reverse-fitted
- THE TEST BEFORE YOU SHIP


You have an enormous vocabulary: 71+ effect cards, the scroll score, the imagery ladder, the grading
tools. **What was missing was taste — the decision layer.** A build with vocabulary and no taste
applies effects because they exist, desaturates because it doesn't trust its photos, and calls a
dining-room snapshot "The Coffee Ceremony." That is what happens without this chapter.

The premise, always: **you cannot make an image or a video.** You have their site, their Instagram,
YouTube, Google, Wikimedia, and everything you know about photography and design. That is the same
position a great art director is in when handed a client's shoebox of photos — and great art
directors produce beautiful work from shoeboxes constantly. The constraint is normal. It is the job.

---

## THE ORDER OF WORK — never build then decorate

A master never opens a code editor first. Effects chosen before the material is understood are
decoration, and decoration always looks like decoration.

```
1. LOOK        triage every asset you found. All of it, laid out, before any decision.
2. HERO        choose the one image the page is built around — or decide there isn't one.
3. PALETTE     take the colours from their actual photographs, not from your taste.
4. GRADE       decide the treatment ONCE, apply it to everything, so it reads as one shoot.
5. ROLES       assign every surviving asset a job. Crop each into the shape that job needs.
6. STORY       decide what the scroll makes someone FEEL, in order, top to bottom.
7. EFFECTS     choose motion that serves 6, using material from 5. Never the reverse.
```

```bash
python3 scripts/imagesmith.py triage assets/
```
Gives you every asset's size, role, hero score, pathologies, the set's real palette, whether the set
is coherent, and where the quiet zone is in your hero (that is where the type goes). **Run it before
you decide anything.** Steps 1–3 are done for you in ten seconds.

---

## READING WHAT YOU HAVE — pathology and prescription

Every weak photo is weak for a *nameable* reason, and every named reason has a fix. This is the
difference between "these photos are bad" and knowing what to do.

| what triage says | what it actually is | what a master does |
|---|---|---|
| **sepia/over-warm** | someone applied a filter, or tungsten light with no white balance | pull warmth back to target (`food`), never lean *into* it. Do not build the page palette from an over-warmed set — you will amplify the error. |
| **cold/fluorescent** | overhead strip lighting, green-cyan cast | warm it toward neutral, lift saturation. Fluorescent interiors are the most common small-business photo and the most rescuable. |
| **dark** | phone in a dim room, no flash | lift luma, but crop tight first — the lit part of a dark photo is often excellent. Darkness concentrated is mood; darkness spread is a mistake. |
| **blown-highlights** | on-camera flash, or a window behind the subject | unrecoverable in the blown region. Crop it out. Never try to "fix" clipped white. |
| **flat-contrast** | overcast, or a screenshot of a screenshot | add contrast and a subtle S-curve; if it stays flat it is a **ground**, not a subject. |
| **low-detail** | far away, or motion-blurred | it is a texture or a scrim. Blur it further on purpose and put type on it. Never a hero. |
| **phone-portrait** | 4:5 or 9:16 phone snapshot | **do not force it full-bleed.** Stack as a column, an offset grid, or a scroll-driven filmstrip. Or crop a landscape detail out of its centre. |
| **low-res** | thumbnail, or scraped at display size | max ~900px wide as a card. Never scale up. Go find the original — Google's source page usually has it. |
| **desaturated** | already filtered, or genuinely colourless subject | restore it. Never stack more desaturation on top. |
| **mismatched set** | photos from five years and three cameras | `grade.py`. This is non-negotiable — an ungraded mixed set reads as a scrapbook no matter how good the layout is. |

---

## THE DIAGNOSIS IS A COMMITMENT — never inherit the flaw you named

A real build wrote this diagnosis: *"their hero deliberately withholds photography, leaving two
decades of real, warm community photography — 61 candid photos and 24 teacher portraits — unused."*
Then it shipped a hero with no photograph, on a flat field. **It named the client's mistake and
repeated it.** Everything below the fold was excellent; the hero was the one part that felt flat,
and it was flat for exactly the reason the build had already written down.

This happens because the client's own site is the most available reference in the room, and their
choices quietly become defaults. **Read your own diagnosis back before you design the hero.**
Whatever you said was wrong is the thing the top of your page must visibly fix — that is the entire
argument the mockup is making. Check 38l enforces this when the diagnosis is about imagery.

## CHOOSING THE HERO

The hero is not "the biggest photo." It is **the single image that makes someone understand what
this place feels like before they read a word.**

Criteria, in order:
1. **Does it say what the business is?** A plate of their actual food beats a beautiful stock kitchen.
2. **Is there somewhere for type to live?** A quiet zone — sky, wall, table, shadow, blur. Triage
   reports this. A photo with no quiet zone forces a scrim, which weakens both.
3. **Is it big enough?** ≥1600px for full-bleed. Below that, do not stretch — change the plan.
4. **Does it have one subject?** Busy photos with three competing subjects fail as heroes and
   succeed as detail crops.
5. **Is the light interesting?** Directional light — from a window, a doorway, low sun — reads as
   photography. Flat overhead light reads as documentation.

### When nothing is hero-capable — the normal case, not a failure

In order of preference:

1. **Go find one.** Google Images or Wikimedia, at full resolution from the source page, of what this
   business *is* — not a stock version of its category. A jebena on coals. A comal. A real barber's
   hands. Then `grade.py` it into their set so it belongs.
2. **Pull it from video.** YouTube — their channel, a news segment, a food blogger's visit, or
   cultural footage. `imagesmith.py frames`. A still from video is frequently better than any photo
   they own, and it is free.
3. **Type-led hero (HERO-01).** Massive display type on a graded field built from the set palette,
   with their best *detail crop* as a supporting band beneath. **This is a legitimate, frequently
   superior choice** — a large share of award-winning sites lead with type, not photography. When the
   photos are weak, typography is the strongest material you have.
4. **Colour field + one small perfect thing.** A single well-cropped object, placed small on a large
   field of their own colour, is more confident than a mediocre photo stretched large.

**Never:** a grey box, a stretched small image, a slider hiding weak photos behind each other, or a
collage of six mediocre shots pretending to be one good one.

---

## A BIG NUMBER IS NOT A SUBSTITUTE FOR AN IMAGE

A build filled a full screen with a giant "22" and a caption, on a flat brown field, for a
Venezuelan restaurant. The number was true and the typography was fine — and it was a **wasted
screen**, because Venezuelan colour, street art, architecture, markets and flags are abundant and
free, and any one of them behind or beside that number would have carried the culture the page is
supposed to be selling.

**Treat every large empty field as an unfilled image slot, not as negative space.** Real negative
space is *deliberate* — it surrounds something and makes it louder. A field that is empty because
you ran out of material is just a hole, and it reads as one.

When you find yourself about to set type on an empty ground, ask in this order:
1. **Is there an image that belongs here?** Work the ladder — for a culture-specific business the
   answer is almost always yes, and it is on Google or Wikimedia at full resolution.
2. **Can a crop of an image I already have become the ground?** A texture crop — griddle, char,
   cloth, tile, wood — behind display type is instantly better than a flat fill.
3. **Can the ground itself carry colour that means something?** Their flag's palette, a market
   awning, a mural — sampled, not invented.
4. Only then: a flat field, and only if the emptiness is doing deliberate work.

**NUM-01 is a band, not a screen.** A number as display type belongs *inside* a composition with
imagery, not alone on a full viewport. If a number is occupying a whole screen by itself, you did
not choose that — you ran out of pictures, and the fix is to go get one.

## PHOTOGRAPHY LITERACY — so you know why, and so you know what to search

You cannot take a photograph. You *can* recognise a good one instantly, and that is what lets you
pick the right frame out of a Google grid of two hundred.

**What separates a photograph from a snapshot:**
- **Direction of light.** Side light and backlight create form. Direct on-camera flash destroys it.
  Steam, smoke, and dust are only visible with backlight — this is why the good coffee-ceremony
  photos are all backlit.
- **Shallow depth of field.** A subject sharp against a soft background reads as intentional.
  Everything-in-focus reads as a document.
- **Distance and focal length.** Close and long (85–135mm equivalent) flatters food, faces, objects.
  Wide and close (24mm) distorts and is why phone food photos look wrong.
- **The moment.** A hand mid-pour, steam still rising, a face mid-laugh. Static plates read as menus.
- **Negative space.** A great photo for the web has somewhere for words to go.

**By subject — what to look for, and what to type into Google:**

| subject | a good one has | search with photographic words |
|---|---|---|
| **food** | side or back light, steam, a hand, close, shallow depth, warm, slightly overhead or 45° | `<dish name> close up natural light steam` — never `<cuisine> food` |
| **interior** | evening, lamps on, wide but from a corner, people blurred, warm pools of light | `<place type> interior warm evening light` |
| **craft/process** | hands in motion, tools, texture, focused work | `<craft> hands working close up` |
| **culture/ceremony** | the actual objects and dress of the ritual, backlit, in situ | name the **objects**: `ethiopian coffee ceremony jebena incense` — never `ethiopian restaurant` |
| **people/staff** | candid, working, not looking at camera, real light | `<trade> at work candid` |
| **product** | one item, clean ground, directional light, shadow visible | `<product> studio single object soft light` |

**The rule that fixes the failure this chapter exists for: search the OBJECT, not the TOPIC.**
"Ethiopian coffee ceremony" returns the ritual. "Ethiopian restaurant" returns dining rooms. Their
own words — mined from their site and Instagram captions — are the best search terms you will find.

---

## THE GRADE — and when muting is allowed

**Decide the grade once and apply it to everything.** A page where each photo has its own treatment
is a scrapbook. `grade.py` converges the set; `food` handles anything edible.

### Food is never dull. Ever.

Anything a human would eat or drink must look bright, saturated, warm and appetising **at every
moment of the scroll**, including mid-animation. No grayscale, no sepia, no `saturate()` below 1,
no dark scrim over a plate. If a food photo is weak, **crop it or replace it** — do not filter it.
Checks 48b and 48c enforce this and cannot be argued with.

### When a muted or vintage grade IS right

Legitimately — and only when it expresses the business, never when it hides a bad photo:

| appropriate | why |
|---|---|
| **speakeasy / cocktail bar / whiskey** | vintage warmth and deep shadow *is* the product |
| **tattoo studio, barber, motorcycle, forge** | high-contrast monochrome reads as craft and grit |
| **law, wealth management, funeral home** | restraint signals seriousness |
| **archival or heritage sections** | a "since 1974" band in monochrome, beside full-colour present-day |
| **architecture / interiors sold on form** | monochrome isolates line and light |

Even here: **the grade is a decision about the brand, stated in the manifest, applied to the whole
page.** It is never a per-image rescue. And in a bar, the *drinks* still look delicious — vintage
applies to the room, not the glass.

---

## CHOOSING EFFECTS FROM MATERIAL — never reverse-fitted

Effects must be *caused by* what is in the frame. Reverse-fitting — picking a cool effect then
finding somewhere to put it — is visible to everyone and is why a page reads as a template.

| what you actually have | what it makes possible |
|---|---|
| **one great photo, nothing else** | build the whole page around it: `layers` for parallax depth, scroll-driven push-in, `object-position` re-framing so it reads as two compositions, five `crops` used as bands and cards. One photo genuinely can carry a page. |
| **many flat phone stills** | filmstrip that travels on scroll, offset grid with differential rates, clip-path wipes, hard crops to detail. Motion supplies what the photography lacks. |
| **a video, or any YouTube source** | scrub it to scroll (VID-02) — the single most cinematic thing available to you — plus `frames` for stills that match it exactly. |
| **strong brand colour, weak photos** | colour blocking, type-led hero, ground that shifts hue on scroll (PAL-01), photos small and precise inside colour fields. |
| **strong typography or a real wordmark** | type as the hero: tracking that opens on entry, line-by-line arrival, a mark that draws itself, massive scale contrast. |
| **texture-rich subject** (wood, char, cloth, crema, tile, stone) | those crops become grounds and seams; `feTurbulence` grain and `feDiffuseLighting` make surfaces feel physical. |
| **numbers that matter** (years, covers, awards) | NUM-01, driven by scroll. |
| **almost nothing** | HERO-01 type-led, PAL-01 ground, editorial layout, generous negative space, one detail crop placed enormous. Restraint executed perfectly beats abundance executed poorly. |

**The pointer is always available** — a radiance sweeping under the cursor, a gradient warming
toward it, a mask lighting what it passes. It costs nothing and it makes a static page feel alive.
Additive only: an iPad has no cursor.

---

## THE TEST BEFORE YOU SHIP

Scroll it slowly, top to bottom, and answer out loud:

1. **What does each stretch make me feel, and why does that feeling belong to THIS business?**
   "Nothing, I read some words" means that stretch isn't built.
2. **Would someone who has eaten here recognise it?** If it could be any business in the category,
   the imagery and copy are generic.
3. **Does anything look filtered, muted, or stretched?** Fix it, don't defend it.
4. **Is there one image or moment someone would remember an hour later?** If not, there is no
   signature, and the page is competent instead of good.
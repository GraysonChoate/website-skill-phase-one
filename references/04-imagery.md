# IMG · GETTING IMAGES WHEN THE CLIENT HAS NONE

## Contents

- STEP 0 · Probe before you plan
- THE LADDER — work it in order, and record which rung you reached
  - Rung 1 · Their own assets
  - Rung 0 · CHECK `assets/` FIRST
  - Rung 2 · THEIR INSTAGRAM — the exact recipe, verified working
  - Rung 2 (old note) · Their Instagram — and it is a FACT source, not just an image source
  - Rung 3 · Google Images → the source page → `og:image`
  - Rung 4 · Wikimedia Commons — the best originals, machine-queryable
  - Rung 4.5 · A PLACEHOLDER THAT IS RIGHT — better than a hole, a stretch, or a texture
  - Rung 5 · Procedural — MAT-01…06
- Search terms come from their words, never the vertical
- Match the source to the SLOT — resolution decides
- Download and inline. Never hotlink.
- THE BROWSER IS OFTEN GENUINELY ABSENT — and it does not matter
- The old browser note, kept for when you do have one
- Screenshot-and-crop — the universal fallback
- Verify before you place
- THE LADDER RUNS PER SLOT, NOT PER PAGE — read this before you stop searching
- The five places every pixel comes from
- THE GATE — `scripts/harvest.py assets/`
- THE LADDER HAS A YIELD TARGET — do not stop at the first result
- LOOK AT THEM ALL AT ONCE — `scripts/contactsheet.py`
- THE CROP IS THE DESIGN
- Work every image. Nothing goes on the page raw.
- Making a flat still feel cinematic — this is where the motion lives
- Two rules that follow from having no camera


**This is the most common reason a build ships something mediocre.** A food, place, or people
business with no photography on the page has failed at *sourcing*, not at design. There is almost
always a way to get real imagery. Work the ladder before you reach for a gradient.

**Everything below was tested end to end, not assumed.**

---

## STEP 0 · Probe before you plan

Run a control fetch first. What works varies by environment and you cannot know it in advance.

| probe | if it works | if it fails |
|---|---|---|
| `curl` a known-good URL | **Class A** — direct fetching | **Class B** — go to the browser |
| the operator's real browser | full access, residential IP | ask for the unlock below |
| the site itself | read it | Wayback Machine, then search cache |

**A throwaway headless browser is not the same as the operator's browser.** Google Images serves a
CAPTCHA to a datacenter IP with no history and loads perfectly in a real Chrome profile. That is a
property of *which browser*, never of the source.

**Never ask a design question. Asking for a key is not a design question.** Ask once, at STEP 0,
with the exact click, then run unattended. And **name the app that must be focused** — a vague
unlock line is as useless as none:

> "Click Chrome in your dock. Then View → Developer → Allow JavaScript from Apple Events."

**Never attempt a CAPTCHA yourself.** Surface it and wait.

---

## THE LADDER — work it in order, and record which rung you reached

### Rung 1 · Their own assets
Their site's `<img>`, CSS backgrounds, and `og:image`. Platform CDNs usually take a resize suffix —
e.g. a Wix image accepts `/v1/fill/w_1920,h_1280,al_c,q_85/file.jpg`. **Always check the footer and
ad scripts first** to confirm the page is actually theirs and not a squatter's.

### Rung 0 · CHECK `assets/` FIRST

If images are already staged there, use them. Someone with a browser put them there for you.

### Rung 2 · THEIR INSTAGRAM — the exact recipe, verified working
*(standalone runbook: `scripts/igpull.md`)*

**No login. No Chrome extension. Their public grid renders in any browser and the CDN serves
the files to plain `curl` once you have the URLs.** This was proven end to end on
a bookshop's second account: 12 real post photographs found, 3 downloaded and opened.

**You need a browser for step 2 only.** `curl` on the profile returns a 598KB JavaScript shell
containing zero photo URLs — verified against raw, escaped, and unicode-escaped forms. There is
no scriptable substitute. If you have any browser, do this:

```
1  tabs_create  (never reuse a tab pinned to a local file — it refuses to navigate)

2  navigate  https://www.instagram.com/<handle>/

3  javascript_tool — scroll to load the grid, then take the post images:

   (async () => {
     window.scrollTo(0, 2500); await new Promise(r=>setTimeout(r,2500));
     window.scrollTo(0, 5000); await new Promise(r=>setTimeout(r,2500));
     return JSON.stringify([...document.querySelectorAll('img')]
       .filter(i => i.naturalWidth >= 320 && /Photo by|May be an image/i.test(i.alt||''))
       .map(i => ({w:i.naturalWidth, h:i.naturalHeight, src:i.currentSrc||i.src, alt:i.alt})));
   })()

   The alt filter is what separates POST PHOTOS from profile pictures, story-highlight
   thumbnails and UI chrome. Without it you get 32x32 favicons — which is exactly what a
   build reported as "only got the tiny profile pic".

4  curl each src with a normal browser User-Agent. The CDN does not check auth:
     curl -sL -A "Mozilla/5.0 ... Chrome/120 Safari/537.36" "<src>" -o assets/ig-1.jpg
```

**What you get:** 480–640px on the grid. Below the 1400px hero floor, so use them for cards,
bands, split figures and texture — and open individual posts (`/p/<shortcode>/`) for larger
versions when you need a hero. **They are THEIR photographs**, which beats a 2600px archive
photo of somebody else's shop every time.

**Also mine the captions.** They carry facts the website never states — one post read *"This
wall behind us? That's just the TV show DVD/VHS collection. The movies have a wall of their
own."* That is a section heading, a fact, and a photograph in one post.

### Rung 2 (old note) · Their Instagram — and it is a FACT source, not just an image source
A public profile grid renders real post images in a real browser. Two things nobody exploits:

**Instagram writes descriptive alt text on every image, free:**
```
"May be an image of tart, baguette, egg yolk, cream..."   <- a usable photograph
"May be a graphic of poster and text that says..."        <- a promo graphic, skip it
```
Read the alt **before** downloading. It tells you photograph vs text-graphic — the difference
between a hero and a disaster, since a grid is full of promo posters that look like photos.

**And the captions carry facts the website does not have.** One pull surfaced an owner's name and a
national award that appeared nowhere on their site. **Run the Instagram pass before writing copy**,
not when you need pictures.

**Cap: 640×640 on the grid.** Never assign it to a full-bleed hero. Perfect for cards and proof.

### Rung 3 · Google Images → the source page → `og:image`
**Google Images is a finder, not a source.** It returns ~45 results, all proxied thumbnails capped
around 721px. The value is the **source-page URLs alongside them.**

```
1. Search in the operator's real browser, using terms mined from THEIR OWN copy
2. Harvest source pages:  [...document.querySelectorAll('a[href^="http"]')]
                            .map(a=>a.href)
                            .filter(h=>!/google\.com|gstatic|googleusercontent/.test(h))
3. Fetch each page, read its <meta property="og:image">   <- the full-resolution original
   Send the source page as Referer or some hosts refuse.
4. Verify, resize, inline.
```
**Measured yield: ~2 usable full-res originals per 3 source pages.** Roughly a third have no
`og:image` — harvest more than you need and drop the misses. Real results: 1200×1600 and 1200×1200
editorial photographs.

### Rung 4 · Wikimedia Commons — the best originals, machine-queryable
Returns direct file URLs with dimensions and licence, via API:
```
https://commons.wikimedia.org/w/api.php?action=query&format=json
  &generator=search&gsrsearch=filetype:bitmap <term>&gsrnamespace=6&gsrlimit=5
  &prop=imageinfo&iiprop=url|size&iiurlwidth=1600
```
Originals run **3000–6000px**. **Gotcha: you cannot hand-build a thumb URL** — a constructed
`1600px-…` path returns **400**. Use the API's returned `thumburl` verbatim, or fetch the full file.

### Rung 4.5 · A PLACEHOLDER THAT IS RIGHT — better than a hole, a stretch, or a texture

**When a slot cannot be filled with their real material, fill it with a found photograph of the
right thing and mark it as a placeholder.** These pages are never published. Every image gets
replaced by commissioned photography once the client signs. Do not stall on sourcing, do not leave
a slot empty, and do not spend turns agonising over provenance.

A build with a thin source site once shipped a 384x131 pixel image stretched to 513x321 as the hero
of a bookshop. A generic, sharp, well-chosen photograph of stacked secondhand books would have been
**better in every way** — and it was one search away.

**The order of preference inside a slot:**

```
1  their photograph, even an imperfect one, cropped hard          <- always try first
2  a found photograph of THE SAME SPECIFIC THING (their dish,
   their craft, their ceremony) graded into their set
3  a found photograph of the right CATEGORY, clearly a placeholder <- rung 4.5, this rung
4  type-led, a colour field, or a texture crop                      <- HERO-01
5  procedural material                                              <- MAT-01..06, genuinely last
```

**Rung 4.5 is a rescue, never a default.** A page built mostly from stock reads as a template and
the owner spots it in two seconds — that is why their own material always comes first, and why
"we found 43 photographs of your shop" is part of the pitch. But **one** well-chosen placeholder in
a slot their camera never covered is invisible, and infinitely better than the alternatives.

**Rules for a placeholder — and they are looser than you think:**

> **USE THE GOOD PHOTOGRAPH.** A build fetched eight large, beautiful bookshop interiors and
> **rejected every one** because they were recognisable shops — El Ateneo, Daunt Books — citing
> an earlier, stricter version of this page. It then built the page from the client's own
> 640x480 snapshots and the operator called the result awful. That was the rule's fault, not
> the build's.
>
> **Nothing here is published. Every image is replaced by commissioned photography once the
> client signs. There is no byline, no credit line, no logo, no claim of ownership on the page.**
> A gorgeous shot of a famous bookshop, cropped so its signage is out of frame and graded into
> their palette, is a *better* placeholder than a blurry photo of the actual shop — because the
> point of the mockup is to show the owner what their business COULD look like.

- **Beautiful and large beats literal and small.** Every time. A 2000px interior that feels like
  their kind of place wins over a 400px photo that literally is their place.
- **Crop out anything that names someone else** — signage, a wordmark, a distinctive facade.
  `imagesmith.py crops` does this in one call, and the crop is the design anyway.
- **Grade it into their set** (`grade.py`) so it does not announce itself.
- **Record it in the manifest** as `PLACEHOLDER — replace with commissioned photography`.
- **The one real limit: an EVIDENCE slot.** If the copy says "our reading room" or "our team",
  that has to be them. A placeholder fills a *mood* slot — the ground under a headline, a
  texture band, a gallery tile, the feeling of the room. Never the proof of a claim.

**When in doubt, use it.** A hole, a stretch, or a procedural texture is always worse.

### Rung 5 · Procedural — MAT-01…06
Only after 1–4 genuinely failed. **A gradient or texture hero is a rescue, not a ritual.** Declaring
rung 5 without evidence of the search is a failed build, not a stylistic choice.

---

## Search terms come from their words, never the vertical

Mine their own copy and count. One bakery's page yielded `pan dulce ×12`, `bolillo ×5`,
`quinceañera ×4`, `concha ×3`. Searching **"concha"** returns their actual product at 6000×4000.
Searching **"mexican bakery"** returns slop.

The highest-value term is usually not a product at all — `quinceañera` is a *cultural service*, and
that is the fact that turns cultural imagery from decoration into evidence.

---

## Match the source to the SLOT — resolution decides

| slot | needs | source |
|---|---|---|
| Full-bleed hero | ≥1600px | Wikimedia, or rung-3 originals |
| Section ground / texture | ≥1200px | Wikimedia, or **MAT-01…06 — no photo needed** |
| Product / dish cards | 640px fine | **their Instagram** |
| Proof: owner, staff, storefront | 640px fine | **their Instagram** — nothing else has it |

---

## Download and inline. Never hotlink.

The page is a mockup opened as a file on a laptop. It must work offline, which also removes hotlink
breakage and link rot entirely. **Inline every image as a base64 data URI.**

Measured, from a real 1920×1280 JPEG:

| target | format | raw | **as base64** |
|---|---|---|---|
| 1600px | JPEG q78 | 152 KB | 203 KB |
| 1600px | **WEBP q72** | **63 KB** | **84 KB** |
| 1200px | WEBP q72 | 41 KB | 55 KB |
| 900px | WEBP q72 | 26 KB | 35 KB |

**WEBP q72 is ~2.4× cheaper than JPEG q78 at the same size.** One 1600px hero plus eight 900px cards
≈ **365 KB** of base64. That is the budget and it is comfortable.

---

## THE BROWSER IS OFTEN GENUINELY ABSENT — and it does not matter

Four measured runs: `preview_start` never existed in a terminal session, and the Chrome
extension was connected exactly once. **`scripts/fetchimg.py` needs no browser** and returns
full-resolution originals from Wikimedia and Openverse over plain HTTP in about thirty seconds.

The browser is worth having for exactly one reason — **their Instagram**, which is almost
always their best photography and is unreachable without one. When you have a browser, work
the grid. When you do not, say so in one line, run `fetchimg`, and keep building.

## The old browser note, kept for when you do have one

**The browser tools are deferred — they do not appear until you ToolSearch for them.** A real build
wrote *"No browser available, I'll continue with direct fetches"* and silently abandoned the Google
Images rung on a business whose own site had **one image**. The browser was one call away.

```
ToolSearch: select:mcp__Claude_Browser__preview_start,mcp__Claude_Browser__navigate,mcp__Claude_Browser__read_page,mcp__Claude_Browser__get_page_text,mcp__Claude_Browser__javascript_tool
preview_start({url: "https://duckduckgo.com/?q=concha+pan+dulce+bakery+case&iax=images&ia=images"})
```

**GOOGLE IS FREQUENTLY BLOCKED BY POLICY HERE. DuckDuckGo is not, and it indexes the same source
pages.** If `google.com` comes back "navigation denied", that is a policy decision about one domain
— it is not a broken browser and it is not a reason to abandon the rung. Switch engines.

**The verified chain, measured end to end:**

```
preview_start  duckduckgo images         -> 14 results + external SOURCE-PAGE links
javascript_tool  collect the <a> hrefs    -> azcentral, maricruzavalos, amigofoods ...
navigate  a source page                   -> read its <meta property="og:image">
curl the og:image                         -> 1400x1400, 217KB, hero-capable
```

**Take the source page's original, never the search thumbnail.** DuckDuckGo's thumbnails are ~474px
— fine for a card, useless for a hero. The og:image on the page behind it is the real photograph.
Then `grade.py` it into their set so it belongs.

`preview_start` with a `url` **opens** the in-app browser at that page. No dev server, no
`launch.json`, nothing to configure. Then `read_page` for the result links, `navigate` to the source
page, and take the full-resolution original from there — never the thumbnail.

Before you write "no browser" anywhere, you must be able to name the call you made and quote what it
returned. An empty tool list is not evidence.

## Screenshot-and-crop — the universal fallback

Anything a browser can display, a browser can screenshot and crop. Use it when a source renders but
will not hand over a file. **Cost: you capture screen pixels, not the original** — a 1440px viewport
yields at most 1440px of real detail, 2880 at 2× DPR. Crop to the element's bounding box, never the
whole viewport. Fine for cards and proof; **never for a full-bleed hero.**

---

## Verify before you place

1. Alt text or your own eyes say **photograph**, not graphic.
2. Look at it. Text baked into the pixels disqualifies it as a hero.
3. Measure width. Reject anything under the slot's floor.
4. **Food is never desaturated.** Treatment is a rescue, not a ritual — if the photo already carries
   the palette, the correct treatment is none.
5. Backgrounds behind skin: **off-black, never `#000`** — pure black clips the shadow side of a
   curved limb and kills the midtones.
6. Never state a fact you read off an image without saying where it came from.

---

## THE LADDER RUNS PER SLOT, NOT PER PAGE — read this before you stop searching

**This is the failure that produced the worst section of a real build.** A restaurant's site had 61
images, so rung 1 "succeeded" and the search stopped. But the page's signature section was the
Ethiopian coffee ceremony — and their site contains no jebena, no incense, no ceremony. The build
used a generic interior shot, desaturated it, and captioned it *"The Coffee Ceremony."* A single
image search returns hundreds of the real thing.

**Rung 1 succeeding for the page does not mean it succeeded for a slot.**

Work the ladder **once per named slot**, and exit only when *that slot* is filled:

```
for each slot (hero · each section · each card):
    what does this slot need to SHOW?   ← name the object, not the topic
    is it in what rung 1 gave me?       ← be honest; "a room" is not "a ceremony"
    if no -> rungs 2, 3, 4 FOR THIS SLOT
```

**The test: read your own heading and caption, then look at the image.** If the caption says *clay
ware, incense, three rounds* and the photo shows a dining room, the slot is empty — no matter how
many images the page has.

**Culture-specific slots almost never survive rung 1.** A ceremony, a festival, a technique, a
regional ingredient, a craft process — a small business rarely photographs these; the world
photographs them constantly. These are the slots rung 3 and rung 4 exist for.

**Name the object in the search, never the topic.** "Ethiopian coffee ceremony jebena" returns the
ritual. "Ethiopian restaurant" returns dining rooms. This is the same rule as mining their copy for
`concha` instead of `mexican bakery` — and the payoff is larger, because a cultural slot filled with
the real thing is what makes the page feel like it belongs to them.

**Then grade the found image into the set** (`scripts/grade.py`) so a sourced photograph and their
own photography read as one shoot.

---

# YOU CANNOT CREATE IMAGES. THIS IS THE WHOLE DISCIPLINE.

There is no image generation. There is no stock budget. There is no photographer. Nobody is going
to shoot anything. **Every pixel on the page must already exist somewhere in the world, and your
job is to find it, cut it, and work it until it is beautiful.**

This is not a limitation to apologise for. It is the craft. A film editor does not shoot new
footage when a scene isn't working — they find the frame that was always there.

**Never** describe a photograph you wish you had. **Never** leave a grey box, an empty field, or a
stretched thumbnail. If their material cannot fill a slot, work rung 4.5 above — a sharp, specific,
graded placeholder — and say so in the manifest. **Never** ship a section whose image doesn't show what the heading says it shows.

## The five places every pixel comes from

| source | what it's for | how |
|---|---|---|
| **Their website** | the baseline — their room, their staff, their product | scrape every `<img>`, every CSS `background-image`, every `og:image`. Take them all, even the bad ones — a bad photo often contains a good crop. |
| **Their Instagram** | almost always their best photography, and a fact source | grid + individual posts. Captions tell you dish names, events, people, the words they use. |
| **YouTube** | **a free photo shoot** — the most underused source | their own channel, a local news segment, a food blogger's visit, or cultural/vertical footage. `imagesmith.py frames` pulls stills. One 3-minute video is dozens of usable frames at full motion-blur-free resolution. |
| **Google Images** | the culture, the craft, the ceremony, the ingredient | search → open the **source page** → take the full-resolution original. Never the thumbnail. This is the rung that fills slots their own camera never pointed at. |
| **Wikimedia Commons** | the best originals, machine-queryable | highest resolution, cleanest licensing, ideal for full-bleed heroes. |

Plus: **a screenshot of any of the above is a valid image.** If it renders, you can capture it.

## THE GATE — `scripts/harvest.py assets/`

**Run it before you compose anything.** 15 images, 3 at 1400px+. It prints the five-call
sourcing recipe when you are short. Everything below is why it exists.

## THE LADDER HAS A YIELD TARGET — do not stop at the first result

A build opened **both** of a bookshop's Instagram accounts (809 and 201 posts between them), ran
**one** image search, and came back with **seven images** filling 27% of the page — with a hero that
was 384x131 pixels stretched to 513x321. The operator's first words were *"the images suck and the
hero is blurry and unrecognisable."*

**The machinery worked. The harvest didn't.** Touching a rung is not working it.

**Come back with at least 15 usable images, and at least 3 at 1400px or wider.** If a rung gives you
two, that rung is not finished — scroll the grid, open more posts, run a second and third query with
different words. A business with 1,000 Instagram posts has not given you two photographs.

| slot | minimum native width |
|---|---|
| full-bleed hero | **1400px** — below this it is visibly soft on a laptop |
| full-width band | 1200px |
| half-width / column | 800px |
| card in a grid | 600px |

**Never upscale.** An image stretched past 1.5x is the most obvious possible tell that a page was
assembled rather than designed. If the only copy you have is small, place it small, or go get the
original — the source page behind a search thumbnail almost always has one. Checks 75 and 76
measure this.

## LOOK AT THEM ALL AT ONCE — `scripts/contactsheet.py`

```bash
python3 scripts/contactsheet.py assets/ && Read assets/_contactsheet.png
```

**One numbered grid of every candidate. One Read. Then judge what is IN each frame.** Resolution
tells you what a photograph CAN fill; only looking tells you what it SHOULD fill. A build with
sixty good images still picked a truck bumper, and the operator's verdict was *"a designer would
have immediately picked up on that."*

**What this catches that nothing else does: most of an Instagram grid is not photographs.**
Eleven posts pulled from a real bookshop's account came back as:

```
 2 photographs        the media wall, a sign with shelves behind
 5 text graphics      "OPEN JULY 4TH 11am-7pm", "OPEN MEMORIAL DAY", "New Year's Day"
 3 posters/flyers     an author event, a bookstore crawl, a coffee pop-up
 1 snapshot           a snowy car park
```

**Two usable out of eleven.** Small businesses post announcements, not photo essays. An alt-text
filter correctly returns *posts* — it cannot tell a photograph from a JPEG of text. Only looking
can. **So pull generously (20–30 posts), expect to keep a fifth of them, and never place an image
you have not seen.**

**A pre-filter helps but does not replace looking.** `imagesmith.py triage` now flags obvious
text cards as `GRAPHIC-not-a-photo` and marks them REJECT. Measured against that same pull it
caught **4 of 9** — every pure text card, and none of the three posters built on top of a
photograph. A flyer with a picture behind it is statistically indistinguishable from a picture.
**The contact sheet is the judgment; the detector only saves you from the easy ones.**

For every frame, write one line before you compose:

```
n. <what is literally in it>  ->  <slot, or REJECT and why>
```

**Reject without hesitation:** text graphics, posters, flyers, screenshots, car parks, blurry
snapshots, strangers' faces, anything that could be any business anywhere. **A slot deserves the
best of what you have, not the first thing that clears the size floor** — and if nothing suits it,
go and get something rather than settling.

## THE CROP IS THE DESIGN

**This is the single most important idea in this chapter.**

A small business will give you six usable photos. A page needs twenty images. The gap is not closed
by finding fourteen more photos — it is closed by understanding that **one photograph is five
images.**

```bash
python3 scripts/imagesmith.py crops photo.jpg out/
#   hero      870x488     ← the wide establishing view
#   wide      870x371     ← a cinematic letterbox band
#   portrait  900x1215    ← a tall column beside text
#   square    900x900     ← a card in a grid
#   tall      900x1339    ← a full-height panel
```

It scores every candidate window by detail energy and picks the strongest for each aspect. Five
compositions, one source, no new photography.

**Crop harder than feels comfortable.** The mediocre wide shot of a dining room contains: a hand on
a cup, steam over a rim, the grain of one table, a fold of cloth, a face half-lit. Those five
details, placed large and moving, read as *intentional photography.* The wide shot placed whole
reads as *a website from 2011.*

- A **detail crop, placed enormous**, is the cheapest way to look expensive.
- **Texture crops** — wood, cloth, char, crema, tile — are grounds and section dividers, and there
  are dozens hiding in every photo you already have.
- **The same photo can appear three times** at three crops and nobody notices — because they are
  three different images.

## Work every image. Nothing goes on the page raw.

```bash
imagesmith.py probe  photo.jpg           # size, borders, text bands, is it flat or detailed?
imagesmith.py strip  photo.jpg clean.jpg # kill letterbox bars, IG borders, watermark/caption bands
imagesmith.py food   photo.jpg out.webp  # CONVERGES to appetising — see below
imagesmith.py layers photo.jpg lay/      # split into scrim/mid/detail for parallax
imagesmith.py frames clip.mp4 stills/    # a video becomes a photo shoot
imagesmith.py webp   photo.jpg out.webp -q 72 -w 1600
```

**`food` converges to a target band, in either direction.** It lifts a dull photo *and* rescues an
over-cooked one — a heavily sepia'd source measured at R−B **+79** came back at **+28**; two dull
ones went **0.30 → 0.43** and **0.38 → 0.55** saturation. Run it on anything edible, always.

**Then run `grade.py`** so found images and their own photography read as one shoot. A Google-sourced
photograph that hasn't been graded into the set announces itself instantly.

## Making a flat still feel cinematic — this is where the motion lives

You have a still photograph and no budget. Here is how it becomes an experience. **Every one of
these is scroll-coupled** — see `01-scroll-score.md`.

1. **Split it and move the parts.** `imagesmith.py layers` gives you scrim / mid / detail. Move them
   at 1.15× / 1.0× / 0.88× on scroll. A flat photo now has depth. This is the highest-value trick
   you own and it works on literally any image.
2. **Push the camera in.** Scale 1.0 → 1.08 across the image's own view range. Never zoom out —
   pushing in reads as attention, pulling out reads as leaving.
3. **Reveal by clip, not by fade.** Wipe it in along its own edge with `clip-path`. Cinema, not
   slideshow.
4. **Colour arrives.** Start it graded down and let it reach full colour as it crosses centre
   screen — *only* if it ends at **full** colour. A photo that stays desaturated is a dead photo,
   and food must never be muted for even a moment.
5. **Light it with the pointer.** A radial highlight following the cursor across a `mix-blend-mode`
   layer makes a flat image feel lit and physical. Additive only.
6. **Grain and a gradient scrim.** An `feTurbulence` grain at 3–6% and a directional scrim unify
   mismatched sources and make cheap images read as film.
7. **Let it break its frame.** One image per page should escape its container — full-bleed while
   everything around it is columned.
8. **Crop it differently at two scroll positions.** `object-position` driven by scroll re-frames the
   same photograph as you pass it. One image, two compositions, no second photo.

## Two rules that follow from having no camera

**Never desaturate to hide a weak photo.** Desaturation is what a build does when it doesn't trust
its imagery, and it makes food inedible and rooms lifeless. If a photo is weak: crop it harder, or
go find a better one. Check 48b fails any desaturated image.

**Never stretch.** `object-fit: cover` always; crop to the aspect you need with `imagesmith.py`
rather than squeezing a photo into a box. Check 48c fails any distorted image.
# RESEARCH (converted from VERSION 2026-08-20 · v8 — newest in this build: STEP 0 sight gate · BLD 05a · 35 checks · VER card · transform-containing-block trap · PROTECT · SHOW-NEVER-SEND)

## Contents

- Measure before you cut
  - Seven phases, in order
  - Access check · 10 min
  - First-party scrape · 30 min
  - Measure · 20 min
  - Mine words & structure · 30 min
  - Diagnosis · 15 min
  - Direction · 45 min
  - Build · varies
  - The person running this gathers nothing
  - Never fetch instagram.com directly
  - Two failures on one route means change route, not technique
  - Worked example, from the first real run
  - If every route fails
  - Two verdicts matter
  - Search queries that actually return usable texture
  - Never place a sourced or generated image as a plain rectangle




The gauge

### Measure before you cut

Research is the whole job. Direction, palette, copy and motion are all derivatives of this phase. Get it wrong and you produce something confident, polished, and about a company that doesn't exist.

**Seven phases, in order.** Each has a gate — don't start the next until it passes. Most of the damage in the first run came from skipping ahead.

#### The workflow

**Access check · 10 min**

One probe per source. Write down what you reached and what you didn't.

GATE — a written statement of what you could *not* reach.

**First-party scrape · 30 min**

A small business's own site almost never fights scrapers. Pull the homepage, about, story and menu pages. Extract platform, fonts, hex frequency, nav IA, image assets.

GATE — HTML on disk, 200 status, non-trivial byte count.

**Measure · 20 min**

Hex frequency in their HTML ranks brand importance. ImageMagick on their own photography gives the photographic palette and **mean brightness** — which is a design directive, not a mood.

GATE — a palette table where every hex traces to a measured source.

**Mine words & structure · 30 min**

Hunt a latent narrative structure, a tagline they own, their best sentence, a naming system, a latent interaction, and trademarks. **Never invent an arc before checking for theirs.**

GATE — verbatim quotes with the page each came from.

**Diagnosis · 15 min**

List what the homepage leads with. List their strongest owned material. The gap is the thesis.

GATE — one sentence. If it needs a paragraph, you don't have it yet.

**Direction · 45 min**

Constraints first, all from measured data. Then one direction and one signature interaction. **Ban imported mood** — steal a reference's mechanics, reject its genre.

GATE — written direction, zero code, every claim traceable.

**Build · varies**

Effects tab for the parts, Standards tab for the floor.

#### Evidence tiers

Tag every claim. Mixing tiers is how a guess becomes a build spec.

| Tier | Source | Use it? |
|---|---|---|
| A — Measured | bytes you downloaded and parsed | build on it |
| B — Verbatim | their copy, quoted exactly, with the URL | build on it |
| C — Human-verified | screenshot or statement from a person | build on it |
| D — Search summary | third-party paraphrase | **lead only** — corroborate first |
| E — Inference | reasoned from A or B | label it; say what would disprove it |
| F — Imagination | your mental model of the brand | **never ship** |

From the first run: an *inference* that a site ran on Shopify — reasoned from its URL patterns — was correct. A *guess* about the brand's dominant colour survived three rounds until measurement killed it. The guessed colour wasn't even in their palette.

The difference wasn't luck. The inference was falsifiable and got checked.

#### Getting the social, without asking anyone

**The person running this gathers nothing.** Social is not an optional extra — for a café, studio, gym, salon or restaurant the brand lives on Instagram more than on the website, and skipping it means missing the voice. So it has to be reachable by you.

**Never fetch instagram.com directly.** From any datacenter address it returns 429, a 400 from the API, or an empty JavaScript shell. Every attempt is wasted. **You do not need the site — you need what it says**, and a search results page carries that in plain text.

| # | Try this | What it reliably gives you |
|---|---|---|
| 1 | Read the **handle off their own website** — the footer or social row | The exact account, with no guessing at a name. |
| 2 | Web-search `<business name> instagram` or `<business> IG` — **and read the results page itself** | The bio verbatim, follower count, and the captions, dates and like counts of recent posts. This is the workhorse. It is almost always enough. |
| 3 | Web-search `site:instagram.com <handle>` | More individual posts, with their caption text in the result snippets. |
| 4 | Web-search the business name alone, and read what **other** accounts said | Food bloggers and local accounts describe the room better than the owner does — interior, atmosphere, what it's good for. |
| 5 | Their Google Business / Maps listing | Hours, photographs, review themes, the category they file themselves under. |
| 6 | A text-extraction proxy in front of the profile url | Occasionally returns the bio when a direct fetch will not. |
| 7 | A different search engine | Different index, different snippets. Cheap to try once. |

**Two failures on one route means change route, not technique.** The first run of this process burned four attempts on instagram.com — profile, API, embed, headless browser — when step 2 above would have answered it in one call.

#### What to take off the results page

| Take | Why it matters | Tier |
|---|---|---|
| The bio line, word for word | The shortest, most deliberate description of the business that exists anywhere. Frequently a better hero sub-line than their whole homepage. | C |
| Recent caption text | Their actual voice, unedited by a web designer. This is where the best headline usually is. | C |
| Follower count | Scale, and how much of their attention lives here. | D |
| Post dates and like counts | Whether the account is alive, and what people respond to. | D |
| How other accounts describe them | Outside language about the room and the atmosphere. | D |
| Repeated phrases across posts | Their real positioning, stated more honestly than on the site. | C |

**Worked example, from the first real run.** The website's best line was *"Experience the world, one cup at a time."* Their Instagram bio and captions gave *"Cozy café to study, work, or connect"* and *"No rush here. Just a good seat, good coffee."* — both better, both theirs, neither anywhere on the website. Every word came off a search results page. Nobody was asked for anything.

**If every route fails**, write one line in the hand-over saying the social was unreachable and carry on with the website alone. **Do not ask the person running this to fetch it** — they are not part of the research, and stopping to ask is a failed run.

#### Verify — the part that gets skipped

##### Two-source rule

Anything load-bearing — a fact that changes the design if it's wrong — needs two *independent* sources. Their About page and their homepage are one source: the company.

##### Tier audit

Walk every field and downgrade ruthlessly. Claims drift upward through repetition — the palette guess was being treated as measured within two messages purely from being restated.

##### Falsification — three attacks

- **Palette attack.** If I'm wrong about the dominant colour, what would I expect instead? Go look for it on a page you haven't scraped.

- **Story attack.** Am I building on what *they* emphasise, or what *I* find charming? If it appears once in a footer, it's your preference.

- **Customer attack.** Does my read contradict the reviews? **If they disagree, the reviews win.**

#### Customer voice — do not skip

Read 20+ reviews and the comments under their top posts. You are hunting one thing: the gap between how the business describes itself and how customers describe it.

| The brand says | Customers say |
|---|---|
| "our signature blend" | *"this stuff is addictive"* |
| "a distinctive experience" | *"I drive across town for this"* |

**The word customers use that the brand never does is usually your headline.**

#### Definition of done

- Every card field filled or marked NOT FOUND

- Every fact carries a tier and a source URL

- Every load-bearing fact has two sources, or a SINGLE-SOURCE flag

- Tier audit done; nothing below C entering the direction

- All three falsification attacks attempted and recorded

- Customer-voice pass done; the gap written down

- Diagnosis is one sentence

A colleague should reach your diagnosis from the card alone, without you in the room. If it only works with your narration, you're carrying it — not the research.

#### The motif inventory — where the look actually comes from

Before choosing a single texture, find **what already recurs across the surfaces this business owns**: their homepage, their service pages, their Instagram, their Facebook, and above all **the contents of their own photographs**. That recurring thing is the direction. It is a better instruction than picking a register, because it is **falsifiable** — you can point at their evidence and say "this is where that came from," or you can't, in which case it is your taste and it will read as a template however well executed.

Samoa Beauty got florals because there is a **real floral arch physically installed in their studio**, present in the hero photograph itself. That single observation is what made supplied orchid and petal plates legitimate rather than decorative: the page was **continuing a motif the business already owns**, not importing one.

| Motif | Homepage | Instagram | Their photographs | Verdict |
|---|---|---|---|---|
| **Floral arch** | behind the hero | frequent | **in the hero itself** | **Amplify** — it recurs everywhere |
| **Dogs in the studio** | absent | constant | in most posts | **Surface it** — this gap is the diagnosis |
| **Gold script** | logo only | rare | — | Leave it alone |

**Two verdicts matter.** Amplify what recurs on every surface. Surface what is heavy off-site and missing on-site — they already own the material and their site is under-serving it, which is a much stronger thing to tell a cold lead than "your spacing is inconsistent." Anything appearing once, in a footer, is your preference. Drop it.

> **WARNING** — **A category kit is real, and it is one step from a template.** The **techniques** transfer — how to measure a ground colour, build a scrubbed wipe, feather a plate, hold contrast in every state. The **motif, palette, typeface and the subject of every plate** do not, and must be re-derived from each client's own evidence every time. Samoa got orchids because there is an orchid wall in their studio; a med spa of concrete and steel with no flowers gets concrete and steel — same wipe, same spotlight, same contrast discipline, entirely different material. **If two pages out of this document look like each other, this step was skipped.**

#### Sourcing the imagery — and adapting to whatever tools the operator actually has

A page is mostly pictures. This is the step most likely to be improvised, and improvising it is how a build ends up either empty or generic. **Work strictly down this ladder. Never skip a rung because the next one is easier.**

|  | Source | Use it for | Rule |
|---|---|---|---|
| 1 | **Their own photography** — site, Instagram, Facebook, Google Business, booking platform | Hero, team, product, interior, proof. **Anything depicting the business.** | **Always first, always preferred.** Their real hero beats anything you could source or make. If it is good, it stays — see BLD 07 · 01b. |
| 2 | **Assets the operator hands you** — a folder of textures, fabrics, florals, overlays | Grounds, overlays, framing, mosaic layers, section texture. | **Additive only.** These sit behind, around and between their photography. They never replace it. |
| 3 | **Searched imagery** — the operator finds fabric, water, florals, smoke, marble | The same additive roles as row 2. | Abstract and textural **only**. Licensing is the operator's call — flag anything you cannot confirm is free to use. |
| 4 | **Generated imagery** — whichever generator this operator actually has | Texture and atmosphere that could not be found. Last resort, not first reach. | **Never depicting the business.** No invented storefronts, staff, products or interiors. Abstract, textural or product-adjacent only (KIT 08). |

##### Ask what they have. Do not assume a tool.

Operators run wildly different stacks and **you cannot detect this from the request**. One line, once, at the start — then never again:

**“For any imagery I can't source from the business itself: do you have an image generator I should use (Midjourney, ChatGPT/DALL·E, Gemini, Higgsfield, Firefly, something else), or would you rather find and send textures yourself?”**

| What they have | How you work |
|---|---|
| **A generator you can call directly** (an MCP tool, an API) | Generate to a locked palette. If the generator takes explicit colours, pass the measured client ramp — that is the difference between on-brand texture and stock-looking filler. |
| **Midjourney, or any generator they drive by hand** | You cannot call it. **Write the prompts for them** — numbered, copy-paste ready, with aspect ratio and the measured hex values named in the prompt — and say exactly what each asset is for. |
| **ChatGPT / Gemini / Firefly** | Same as above. Prompts written for a text-to-image model that will not honour hex codes reliably — so name the colours in words too (“warm cream, blush-nude, deep roast brown”). |
| **Nothing — they will search** | Give them **search queries**, not vague requests. Name the subject, the treatment and the negative space you need. |
| **Nothing at all, and no time** | Build it in code. Mesh gradients and SVG grain (KIT 10) cost nothing and never look like stock. **A type-led page with real texture beats a page with bad photography.** |

##### What to ask for — the brief is the same whoever makes it

Whether you generate it, they generate it, or they search for it, an additive asset needs the same four things. **State all four every time.**

| Say | Because |
|---|---|
| **The role** — hero ground, section texture, mosaic tile, framing edge | Role sets aspect ratio and where the negative space has to be. |
| **The colours, measured** — actual hex values from their ramp, plus plain-word equivalents | An asset that is not in their palette will be visible as an import forever. |
| **The negative space** — “subject on the right third, empty on the left two thirds” | This is what makes an image usable behind copy. Almost nobody asks for it, and it is the single most common reason a sourced image cannot be used. |
| **No text, no people, no logos** | Text cannot be restyled or translated; people imply staff you do not have; logos are somebody else's mark. |

**Search queries that actually return usable texture** — give these verbatim: `cream silk fabric folds soft light close up` · `white orchid petals falling on beige background copy space` · `water droplets macro rose gold bokeh` · `marble texture warm grey seamless` · `smoke wisps on dark background isolated`. **Always append the negative-space phrase** — *copy space*, *isolated on plain background*, *minimal composition* — or you will get a busy image you cannot put type on.

**Never place a sourced or generated image as a plain rectangle.** That is the tell that it was imported. Every additive asset arrives masked, feathered, blended or framed — radial mask to fade its edges, a blend mode so it sits in the ground rather than on it, or a shaped frame (arch, lens, pillar). See KIT 08 and the mosaic approach in KIT 06.

> **WARNING** — **The failure this prevents ·** a build was handed a folder of beautiful florals and fabrics as *additive* texture, and used them as **section tiles in place of the client's own photography** — while also degrading the client's genuinely good hero. Both halves of that were backwards. **Row 1 is the page. Rows 2–4 are the room it sits in.**
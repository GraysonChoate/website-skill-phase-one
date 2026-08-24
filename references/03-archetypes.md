# ARCH-01…05 · COME AND CONSUME

## Contents

- ARCH-01 · BAKERY / PANADERÍA — Pattern B · Craft, Community
- ARCH-02 · CAFÉ / ROASTER — Pattern B or F · Calm, Craft
- ARCH-03 · RESTAURANT — Pattern B/G · any register
- ARCH-04 · BAR / BREWERY / TAPROOM — Pattern B · Raw, Craft, Community
- ARCH-05 · CANDY / CHOCOLATE — Pattern F · Craft, Luxury
- ARCH-06 · HAIR SALON — Pattern A · Luxury, Craft
- ARCH-07 · BARBERSHOP — Pattern A · Raw, Craft
- ARCH-08 · NAIL BAR — Pattern A · Calm or Playful
- ARCH-09 · TATTOO / PIERCING — Pattern A/E · Raw, Craft
- ARCH-10 · MED SPA / INJECTABLES — Pattern A · Clinical × Luxury
- ARCH-11 · GENERAL CLINICAL — dental, chiro, optometry, PT · Pattern A · Clinical
- ARCH-12 · VETERINARY — Pattern A · Community, Craft
- ARCH-13 · URGENT CARE — Pattern A · Clinical
- ARCH-17 · SCHEDULED TRADE — landscaping, cleaning, roofing, remodel, pest · Pattern D
- ARCH-18 · PET SERVICES — grooming, boarding, daycare, training · Pattern A · Community
- ARCH-19 · CHILD-FACING — daycare, preschool, tutoring, kids' classes · Pattern H · Calm
- ARCH-20 · BOUTIQUE RETAIL — clothing, gift, plant, book, home · Pattern F · Craft, Calm
- NOT YET WRITTEN
- ARCH-21 · SMALL LAW FIRM / SOLO ATTORNEY — Pattern E · Clinical, Craft
- ARCH-22 · ACCOUNTANT / CPA / BOOKKEEPER / FINANCIAL ADVISOR — Pattern E · Clinical, Calm
- ARCH-23 · REAL ESTATE AGENT / SMALL BROKERAGE — Pattern E/F · Luxury, Community


Only what Pattern × Register cannot already tell you. Copy budgets are measured medians, and the
spread across these five is **13×** — classify before you write a word.

---

## ARCH-01 · BAKERY / PANADERÍA — Pattern B · Craft, Community

**MONEY** Foot traffic, not cart. Fresh pan dulce is an e-commerce SKU **nowhere** — one bakery's
online store carries 31 products and **zero conchas**. Shelf-stable goods drive the cart; the case
drives the visit. Custom-cake orders are the highest-margin line and **0 of 16 DFW panaderías let
you order one online** — that gap is the pitch.
**ABOVE FOLD** Today's hours resolved live, address, phone, the case.
**PROOF** Years, family, the specific product vocabulary. Owner name if you can source it.
**IMAGERY** 50–72% rendered area, ~1,200 characters of copy. Portrait crops 4:5 and 2:3. Shallow
depth of field, natural light, warm cast, **hands in frame doing something.**
**COPY** Mine *their* words for search terms and headings — one site yielded `pan dulce ×12`,
`bolillo ×5`, `quinceañera ×4`, `concha ×3`. Never "Mexican bakery."
**PALETTE+TYPE** Warm ground `#f4eee6`–`#fbf3e8`; ink warm-dark, never `#000`. Deep cochineal
`#74003D` / `#A02741` / `#c7436a` — **not rosa mexicano `#E4007C`, which is the tourist version.**
Concha topping is a **tinted white**: `#F6EAC6` / `#EADEBA`, crust `#784838`.
**One display face maximum, used as seasoning.** The best Latin food brands use *none* — one ships
a system font stack, another sets body copy in Inter.
**TELLS** **Mesquite has no Mexican provenance** — it is a 1990 Adobe digitisation of *American*
Antique Tuscan wood type, named after a kind of wood. Same for Rosewood, Ponderosa, Cantina.
Honest substitutes from Mexican foundries: **Barrilito**, **Pasticcino**. Also: eight font families
on one page (four of them scripts), menu as JPEG, `alt` = filename.
**CHECKS** 43 · 45 · 50 · 57 (≤1,800 ch) · 64 · 66

---

## ARCH-02 · CAFÉ / ROASTER — Pattern B or F · Calm, Craft

**Two different businesses wear this label and misclassifying them is the category error.**
*Roaster-first* is an ecommerce store that owns a room — median homepage **6,280 ch**, and "Visit"
sits third in the nav behind Shop and Subscribe. *Café-first* is a storefront at ~1,700 ch.
**MONEY** The bag and the subscription, never the latte. Order-ahead is deep-linked **per location**,
never one generic "Order Online". Wholesale is a nav link, never a homepage section.
**ABOVE FOLD** Seasonal drop + price + tasting notes *in the hero itself* — the hero is a product
teaser, not a mood shot. Hours and address are not above fold on a roaster site.
**PROOF** A hardcoded review count as an H2 above the headline is a genuine category convention
("2,000+ 5-Star Reviews"). Plus origin and producer names.
**IMAGERY** Process > product > room > **people are nearly absent** (1 of 78 on one site, 0 of 45 on
another). The hero is the roaster's cooling tray, not a cup. Portrait-dominant, median ratio 0.73.
Rendered media 69–90%.
**COPY** Long but atomised — the copy *is* tasting notes. Three nouns, comma-separated. Nobody
writes a paragraph about the room.
**PALETTE+TYPE** **0 of 9 dark.** Warm off-white: `#fbfaf3` `#f2efe7` `#f4eee5` `#f8f1ec`.
**TELLS** Roboto + Oswald + builder-orange `#f47c20`. Autoplay video with no poster frame. Two
modals on entry (cookie banner + region selector) pinning the page.
**CHECKS** 43 · 47 · 50 · 57 (classify first — 6,280 vs 1,700) · 66

---

## ARCH-03 · RESTAURANT — Pattern B/G · any register

**The homepage is a door, not a page. Median 465 characters / 73 words.** Le Bernardin 145. Zahav 80.
Anything you would call a "section" is already off-register.
**MONEY** The reservation — and **0 of 9 embed a booking widget.** All deep-link to Resy, Tock,
SevenRooms. That is the answer to "the widget wrecks the design": nobody good embeds it.
**Tock is being folded into Resy with its consumer site going dark** — any `exploretock.com` link
has a shelf life.
**ABOVE FOLD** One full-bleed image, the wordmark, the reservation link. That is the whole page.
**PROOF** A James Beard medallion, press quotes, the chef's name. **Not** star counts or
testimonials — the café's review-count move is wrong here.
**MENU** HTML with prices inline, ~18px. PDF only for a full wine list. The instructive failure:
a James Beard winner serves its menu as two JPG artboards with `alt=""`, filename marked DRAFT,
rendering at 350×541 on a phone — then patches it with a `/text` route carrying 115 text nodes and
133 prices. **Steal the `/text` route; never the artboard.**
**IMAGERY** Two legitimate looks: chiaroscuro (medV 0.20, blown 0.2%) or desaturated daylight
(saturation 0.21). Good work never blows past ~3%.
**COPY** Hours in the restaurant's own voice, in the footer, as the entire personality budget.
Menu items lowercase, period-delimited: `olive all'ascolana. fried green olives with pork sausage. $17`
**PALETTE+TYPE** **8 of 9 are light; 7 are pure `#ffffff`. Dark is not the fine-dining move.**
Serif display over a quiet grotesque.
**TELLS** PDF-only menus · menu-as-image with no text route · `.00` on a hand-set menu · accessibility
overlays · broken `/menu` URLs.
**CHECKS** 43 · 45 · 47 · 57 (**465 ch**) · 69

---

## ARCH-04 · BAR / BREWERY / TAPROOM — Pattern B · Raw, Craft, Community

**MONEY** The visit, so the primary CTA is usually the **menu**, not booking. Breweries route to
Toast **per taproom** (one carries 22 distinct links) or Arryved; shipping is a separate second path.
**ABOVE FOLD** **The room is the hero, not the drink** — shot from a customer's eye-line at the rail,
lit by the bar's own tungsten. One of the best runs 500 characters total and no reservation link.
**TAPLIST** This is the solved problem nobody knows is solved: **Untappd for Business pushes the live
POS list**, timestamped to the minute. Cost: 100% JS-injected — zero beer names in raw HTML, so it
must degrade to a published range. The alternative is a human re-exporting a dated PDF forever.
Machine tell: the feed writes `$7.00`; hand-set menus write `$19.50` and `$23`.
**IMAGERY** Image *counts* are tiny (median 3) but rendered share is the highest of the three
(median 146% — over 100% because stacked carousel slides hold layout, itself a tell).
**COPY** Median 1,134 ch. Plainspoken and funny beats reverent.
**PALETTE+TYPE** The only archetype where dark is normal — but still just 4 of 9, and when it goes
dark it goes to true `#000`. The best-looking one is the opposite: cream `#fceacd` on teal `#005b55`,
no photography above the fold.
**TELLS** Dated PDF taplists · a splash gate on its own URL · `#000` as a shortcut to "moody" ·
an events page that is a screenshotted Instagram post.
**CHECKS** 43 · 47 · 57 · the age-gate note below

---

## ARCH-05 · CANDY / CHOCOLATE — Pattern F · Craft, Luxury
Treat as ARCH-02 roaster-first: it is a product company with a room. Packaging photography carries
the page; portrait crops; the shop is the money action and the store is a nav item. Seasonal drops
structure the year. Gift and corporate are separate paths, not homepage sections.
# ARCH-06…10 · CHAIR, BODY, AND BOOKED TIME

---

## ARCH-06 · HAIR SALON — Pattern A · Luxury, Craft

**MONEY** Book, routed **by discipline → artist**, not by time. Stylist ≠ colorist and the nav must
say so. Secondary: **gift card as its own endpoint** (every good site links it apart from Book), and
**consultation-as-a-bookable-service**, which doubles as the price carve-out.
**ABOVE FOLD** Which of the 4–5 verticals they actually do; one named human's face; a Schedule pill.
Salon vocabulary is **"See the Menu,"** not "Services."
**PROOF** Press mastheads and editorial work as its own page. Star ratings are near-absent here —
**press replaces them.** The owner named with a compound title ("Owner, Colorist, Chief Creative
Officer").
**IMAGERY** Lookbook is **3:4 portrait**, locked (82 of 202 images at exactly 0.75). Hero 1.6:1 or
16:9, often video. **Never before/after** — zero occurrences across every hair site measured; it is a
med-spa convention and using it reads as "lash tech."
**COPY** Name the **texture**, not the client: "golden-blonde custom colour on natural coily texture."
Publish ranges with a plus and a consultation carve-out: `Haircut: $120–$200+`.
**PRICING** Publish the 15 most-requested services with prices. Never split a price line by gender — write it by length or service: *"Long haircut — starting length below the jawline or longer."*
**PALETTE+TYPE** Two registers. Dark: `#0a0a0a` ground / `#faf7f2` text / `#c2a176` gold.
Warm: `#f1ede8` / `#2d2d2d` / `#961416`.
**TELLS** `/universal/svg/social-accounts.svg` in source = unstyled Squarespace · Montserrat + Roboto
all-caps at +4.5px tracking (the "luxury" default) · `alt` = filename (22 of 62 on one site).
**CHECKS** 45 · 50 · 51 · 61 · 66 · gendered-pricing regex

---

## ARCH-07 · BARBERSHOP — Pattern A · Raw, Craft

**The real question is not "what services" but "can I get in right now, and with whom."**
Walk-in vs appointment is the entire information architecture.
**MONEY** Book — and the platform tells you the tier. One barbershop-only booker's URL literally ends
in `/barber`: **barber first, then time.** Secondary: **`tel:` as a peer, not a fallback** — one shop
runs Book (267×56) and Call (330×56) side by side at equal weight.
**ABOVE FOLD** (1) open/closed **right now** as a live pill; (2) walk-in yes/no as its own
destination in top nav *beside* Book; (3) a price floor; (4) the Book+Call pair.
**PROOF** "Since YYYY" and Google/Yelp deep links. **Zero press mentions** across 12 shops. Named
barbers with a specialty list, years, pronouns, first-person voice. Explicit tiers work: *"performed
by a Junior Barber… does not include skin fades. If you're looking for one of these, book with a
Fellow or Senior."*
**THE CHAIN AXIS** Chains sell **fungibility** ("it never matters who cuts my hair — I select
'anyone' in the app"). Independents sell **the specific person.** Never blend the two.
**IMAGERY** 4:5 portrait of the barber at the chair. The good local shop is **text-led**: 26.6%
rendered image area against 6,947 characters — versus the luxury salon at 70–93%.
**COPY** Cancellation windows differ **by service** (1 hour for cuts, 24 for colour). Tipping norms
are load-bearing enough that one shop ships `VENMO AND CASH GRATUITIES ONLY!` as an `<h1>`.
**PALETTE+TYPE** Near-black, **never `#000`**: `#141414` `#121212` `#191514` `#1a1a1a`. Exactly one
saturated accent.
**TELLS** Poppins plus a condensed "masculine" face — one site loads seven families · Gutenberg
palette raw · free grunge display faces.
**CHECK — the one that catches a lie:** `Book with {Name}` must resolve to a **distinct href per
barber.** One shop's David / Lucca / Maria buttons all point at the same root URL. Assert href
uniqueness across the roster. Also: "Open now" must derive from JSON-LD `openingHoursSpecification`,
not hardcoded text.
**CHECKS** 45 · 50 · 64 · 66 · href-uniqueness

---

## ARCH-08 · NAIL BAR — Pattern A · Calm or Playful

**A chemistry-and-hygiene business wearing a design skin.** The menu is organised by **system**, not
body part: Polish / Gel / BIAB / Extensions / Nail Art — with **"Price List" as a first-class nav item.**
**MONEY** Book. At the low end the booking platform *is* the website; at the very low end the money
action is `tel:` behind a "book now" button. Secondary: **membership** and gift card.
**BOOKING IS GATED — unique to this archetype.** One studio puts **"HOW TO BOOK" in top nav** and
runs three steps: mandatory pre-appointment form → card on file for new clients → book. Same-day is
phone-only. The reason given is time estimation for nail art. **A one-click booker on a nail-art
studio is wrong about the business.**
**PROOF** A named **"PRODUCT + PRACTICES"** block with no analogue in hair or barber: "5-7-9 free
polishes," "vegan and formaldehyde-free," "jet-less water basins," "medically sterilised tools,"
"licensed manicurist or esthetician." Licensing mentions run 4–13 per site — **versus zero across all
12 barbershops.**
**IMAGERY** A hard-locked grid: **58 of 58 images at exactly 4:5.** Hands, never faces. Nail art must
stay legible at 400px, which rules out wide crops.
**PRICING** A visible price list by system, and any "from $X" must say what moves the price. Post a refund line even if it is "no refunds" — it reads as confidence, not caution.
**PALETTE+TYPE** Calm ground sits in a tight warm off-white band — `#f7f4ec` `#f8f7f2` `#f3f1f0`
`#faf7ef`. Never pure `#fff`, never dark. Accents clay/blush/sage.
**TELLS** Open Sans in place of a real face · stock with the receipt attached
(`alt="AdobeStock_158358039.jpeg"`) · Squarespace filename-as-alt at scale (24 of 41).
**CHECKS** 43 · 44 (ratio variance = 0) · 45 · 50 · 66 · price-range-reason regex

---

## ARCH-09 · TATTOO / PIERCING — Pattern A/E · Raw, Craft

**Not a business with staff — a building housing N sole traders.** The studio is a landlord and a
quality filter; **the artist is the brand.** Piercing is a different animal: it is jewellery retail
with a service attached, and needs a different IA.
**MONEY** Consult → **non-refundable deposit** applied to final price. Collected by Venmo or cash,
not a platform. No tattoo-specific booking SaaS exists — it is Wix Bookings, Squarespace forms, or
"call us."
**ABOVE FOLD** Work, immediately. Never a logo lockup over a shop interior. **Walk-in status is
load-bearing** — appointment-only shops never say the word at all; that binary belongs above the fold.
**PROOF** The portfolio is the entire proof layer. **No review widgets, no star ratings, no
testimonials** — importing them reads as insecurity here.
**STRUCTURE — the whole register in one decision:** every artist gets a **root-level URL**
(`/nemo`, `/mr-k`), *not* `/artists/nemo`. **A directory nests; a roster of brands does not.**
**IMAGERY** Artist index is a square grid, ratio exactly 1.00; the thumbnail is **the work**, not the
face. Headshots live on the artist's own page. **Backgrounds behind skin must be off-black, never
`#000`** — pure black clips the shadow side of a curved limb and kills skin midtones.
**COPY** Short. The real content is practical: deposit terms, 18+ and ID, aftercare, walk-in policy.
Aftercare is the deepest page on the site and functions as an SEO asset.
**PALETTE+TYPE** Off-black grounds. **Type carries the register, not colour.** The most famous studio
in the world runs Squarespace with **Space Mono**. Grotesk, mono, or a custom face — never
blackletter, never gothic, never script. Generic dark-edgy fails because it is the one thing anyone
can buy from a template.
**TELLS** Free-tier subdomain · Anton or literal Impact · autoplay video.
**CHECKS** 44 (1.00 ±0) · 45 · root-level artist URLs · deposit + age policy stated in words

---

## ARCH-10 · MED SPA / INJECTABLES — Pattern A · Clinical × Luxury

**A medical practice wearing a spa costume.** The costume is the problem: the register promises calm,
the law demands disclosure. Best sites resolve it by being **more precise, not more soothing.**
**MONEY** Free consult → booking widget. Only 1 of 9 runs a triage quiz ahead of booking.
**ABOVE FOLD** A **four-word** headline in the good tier; ten words plus a 47-word paragraph in the
slop tier. **Headline length tracks design quality inversely, exactly.**
**PROOF** **7 of 9 good sites show no before/afters at all** — they substitute named providers with
real credentials, press logos, written reviews. Name the medical director — **0 of 9 sites name one**, so it is both the biggest trust asset in the category and the one nobody uses.
**COPY** Name the actual drug or device — "Juvéderm", "Sculptra", "Morpheus8". Euphemism ("wrinkle
relaxer") reads as evasion and belongs only as a category label.
**PALETTE+TYPE** **No good site uses `#FFFFFF` as its ground** — `#FFF7EE` `#f7f6f3` `#f7f6f4`.
Boutiques license a distinctive serif or skip serif entirely. **Playfair Display + geometric sans is
the *chain* look.**
**TELLS** — corrected by measurement: Playfair does **not** appear in the slop tier at all (it
surfaces only in Elementor's font-picker preconnect list). The dominant slop face is a **geometric
sans** — Poppins, Montserrat. And there are **zero stock-photo signatures** in nine sites; the real
tell is **SEO-stuffed filenames** and **auto-generated alt text that is the filename with the dashes
removed**: `alt="glow medical tulsa 362 1 2048x1365 1"`.
**CHECKS** 45 · 50 · 61 · 62 · 66 · all of 
# ARCH-11…15 · CLINICAL AND MEMBERSHIP

---

## ARCH-11 · GENERAL CLINICAL — dental, chiro, optometry, PT · Pattern A · Clinical

**Insurance-gated, anxiety-taxed intake.** Two gates in series: *will they take my money*, and
*will it hurt / will they judge me.* Most sites answer neither and write 1,200 words of warmth.
**MONEY** Strong sites say **Book** and never *Request* (33 book / 0 request on one). Weak ones say
Request and lean on `tel:`. Worst measured: a practice with **no booking link at all**.
**ABOVE FOLD — insurance beats reviews, badly.** **89% rate "accepts my insurance" very important
vs 19% for online ratings** (JAMA 2014, n=2,137); **92% of real bookings are in-network.**
Best pattern: named carriers + **plan-type scoping** — "most major **PPO** plans, including (but not
limited to)". The word PPO is the honest part; it excludes DMO/HMO before a wasted call. Add the
verification promise, and always a **no-insurance number**.
Weak: punting ("contact your insurance company") and the **logo wall** — unsearchable, unscannable,
silently stale.
**PROOF** Most credentials are vanity, and it is measured: **<20% of the public knows DDS and DMD are
equivalent; of those who think there's a difference, 69% believe DMD means more training.** Quantify
and explain the credential instead of badging it.
**IMAGERY** Shoot each location's **building exterior** so patients recognise where to park. Real
doctor-with-patient at 16:9, headshots 1:1.
**COPY — the dental barrier is shame, not needles.** Avoidance runs 2–6 years. *"Whether it's been 6
months or 6 years… no judgment, ever."* And note: **music, video, VR and aromatherapy all have pooled
RCT evidence against them** (173 RCTs) for reducing anxiety. What patients ask for is preparedness,
control, being believed.
**First visit must state four facts: duration, what to bring, what happens, what it costs.** One
practice's 1,161-word "first visit" page contains **none of them**.
**PALETTE+TYPE** The register break is warm-neutral, not blue: `#f8f3ee` `#ebdacb` camel `#bc8452`
sage `#698680`; or deep teal `#004d49` with lime and amber.
**TELLS** The **DSO template**, confirmed by fingerprint: three practices in different states share
identical Elementor kit hashes, identical H1 template *"Your Trusted Dentist in {City}, {ST}"*, and
the same syndicated blog post. Also `_migrated` on every image, keyword-stuffed filenames,
republished Google reviewer avatars with full names (**a HIPAA problem — see **).
**CHECKS** 45 · 54 · 61 · 62 · 66 · 68 · 69 · 70 · all of 

---

## ARCH-12 · VETERINARY — Pattern A · Community, Craft

**No HIPAA, no insurance system, and a customer who calls the patient family.** The gate is **price
and availability**, not coverage.
**ABOVE FOLD — availability is the headline, literally.** *"Open 7 days a week at most locations.
Walk-ins welcome."* Owners define access as availability 78%, communication 78%, affordability 75%.
**~96% of US pets are uninsured — do not port the dental insurance architecture.**
**52% skipped needed vet care last year; 71% of those for financial reasons.**
**PROOF — the best credential treatment found anywhere in this project:**
*"AAHA Accredited — one of only 12–15% of practices in North America to meet 900+ standards of care."*
Explained and quantified, not displayed. Counter-evidence to design against: **54.7% of care-seekers
report distrusting their vet**, and the gap is *communicative*, not clinical — so do not fix it with
clinical bragging.
**IMAGERY** Real clinic, real named pets, consistent 3:2 crop at 32–129 KB. **Pet before/afters and
named client testimonials are fine** — get a release for the *human* in frame, not the dog.
**COPY** Warm, funny, specific. **Publish real prices** — exam $85, dental cleaning $715+ — owners
without an established vet hold significantly *lower* cost expectations, so silence costs you.
**END-OF-LIFE BELONGS IN THE NAV.** One excellent site lists Euthanasia at top level with a
1,199-word page, one photo, and an H2 sequence that is decision-support, not sales: *"Deciding when
to say goodbye" → "What is quality of life?"* — the artifact clients actually want is a
**quality-of-life assessment tool**. Never say "replacement pet." Note "painless" is legally fine
here; the dental prohibition has no veterinary analogue.
**PALETTE+TYPE** Warm and un-clinical, never blue-white: `#ea7927` + cream `#f8f1df`; bone `#f4f0e2`
with periwinkle; navy + coral + peach. All-lowercase headlines work in this register.
**TELLS** Bootstrap 4 var block · one dominant vet template vendor · raw CSS media queries leaking
into H3s · a photo carousel doing the job of a value proposition.
**CHECKS** 45 · 50 · 62 · 66 · price table present · end-of-life in nav

---

## ARCH-13 · URGENT CARE — Pattern A · Clinical

**A triage decision under time pressure.** The visitor is not browsing. **Copy length is a liability**
— 375 and 521 characters on the good ones; a 1,529-word homepage is the weaker page.
**MONEY** Not a booking — **a queue position.** One chain trademarks it: *"Web Check-In®… **Wait from
anywhere.**"* That last phrase is the whole product.
**ABOVE FOLD** Location + hours + wait + check-in. Nothing else.
**LIVE WAIT TIMES ARE AN EHR EMBED, NOT A BUILD** — Epic MyChart, Waitwhile, Clockwise.MD, Solv.
**Caveat worth naming to the client:** one dedicated wait-time domain renders **0 words without JS**.
A widget that fails closed is worse than a published range.
**PROOF** Operational, not academic: conditions treated, X-ray on site, hours, insurance breadth.
Board certification is invisible to this visitor.
**IMAGERY** Least stock-tolerant category and the worst offender — one site whose entire value
proposition is speed ships **7.95 MB and 14.2 MB Getty heroes with the Getty ID still in the
filename.** Shoot the actual door and signage so people find it at 9pm.
**COPY** Two jobs: *is this us or the ER*, and *what will it cost*. Do the first as a **scope list,
never symptom triage** . Name the
unit on cost: an ED visit averages **$2,453 allowed / $646 out-of-pocket** — not the same number as a
charge, a list price, or a self-pay rate, and most sites blur all four.
**PALETTE+TYPE** Urgency reads as red/orange, and the good ones know it: `#d80032` on white with a
**two-weight** type system and nothing else.
**TELLS** Queue-vendor fingerprints · 120×120 generic icon rows standing in for photography ·
un-renamed `GettyImages-*.jpg` · a homepage needing 1,500 words to say "we're open."
**CHECKS** 48 (**hero < 200 KB — the speed promise must be true of the page**) · 57 (<600 ch) ·
no-JS degradation · scope list not triage

---

## ARCH-14 · CLASS-BASED STUDIO — yoga, pilates, CrossFit, dance, MA · Pattern C · any register

**The timetable is the highest-traffic content and the worst conversion surface. Best sites demote it.**
**MONEY** **Paid intro converts 50–80%; free trial 20–45%.** Free wins leads, loses revenue. Price at
friction, not zero: one studio's intro is **$8**, and "$8" appears **22 times** — the nav button,
every class card, the `<title>` tag, and the 404 page.
**ABOVE FOLD** The best hero in the corpus has **no photograph**: flat navy, a 4%-opacity dot field,
two blur glows. Eyebrow pill → 3-line stacked H1 → subhead carrying a **physical spec**
("96-degree heated studio") → two buttons where **price beats schedule.**
**THE SCHEDULE — the platform's stylability is a fact you can read from source before you pitch.**
Mindbody's widget **v2 is an iframe with no custom CSS**; v1 is inline and CSS-injectable. Momence
publishes overridable tokens. Walla sends users off-site; Arketa is white-labeled.
**The radical answer:** the best small-studio site has **no `/schedule` route at all** — it 404s.
"Schedule" anchors to a band of operating hours plus *"book a class now, or simply show up."*
Where you must embed, the page is 20% widget and 80% envelope: how late you can book, mats provided,
**where to park.**
**PROOF** Aggregate ratings **with counts, per platform** — and the booking platform usually holds
the biggest pile because it prompts post-class. Nobody else uses it.
**INSTRUCTORS — delete the bios.** 28 people rendered as name + **year joined**, 358 words total.
Tenure is the credential. Missing headshots render as initials + "Photo coming soon," never a stock
silhouette. (One competitor ships **lorem ipsum on /teachers in production.**)
**IMAGERY — zero bodies above the fold.** Mirrored studios measurably raise social physique anxiety,
which is why **"no mirrors, which means no judgment"** is a *marketable feature*. Real-member grids
at deliberately mixed ratios.
**MOTION** The signature primitive is the **marquee** — an infinite ticker of class names and stats.
Reads as energy without showing a body.
**PALETTE+TYPE** Calm-Craft `#234242`/`#C2A97C`/`#722E2A`; Raw `#364368`/`#BC2020`; Clinical single
accent `#036CFF` on black-and-white.
**TELLS** **Montserrat in 13 of ~35 sites** · Cormorant Garamond + Montserrat = boutique-yoga cliché ·
Oswald/Bebas + Open Sans = CrossFit box · one national chain ships the entire unedited Bootstrap 4
swatch set · empty or placeholder H1.
**COMPONENT** The waiver is a **checkbox inside the intro form** — never a separate page. It is one line of the booking component, not a section.
**CHECKS** 43 · 45 · 57 · 66 · intro price in nav + `<title>` · instructor = name + tenure

---

## ARCH-15 · FACILITY MEMBERSHIP — gym, athletic club, climbing · Pattern C · Community, Luxury

**Access is the product, so the site sells territory, not sessions.**
**MONEY** The CTA is **hospitality, not a form**: *"Can we show you around?"* **"First Visit" as a
top-level nav item** is the climbing convention — the intro offer here is not a discount, it is an
**orientation page** (what to wear, rentals, do I need a partner).
**ABOVE FOLD** **Facility inventory as the hero stat** — square footage, lane counts, wall height do
the work a body shot would. Muted looping facility video is the norm.
**PRICING — publish the initiation fee.** It is the one number everyone expects hidden. One club
publishes the full table on the homepage including a **$15 rate for EBT/MediCal holders** and
"financial assistance available."
**PROOF** Tenure, partner logos, member counts — **not transformations.**
**IMAGERY** The Community register is legible entirely in alt text: *"Girl walking on treadmill /
Lifeguard smiling / Kid swimming / Youth playing soccer at sunset."* Nobody is shredded; children,
staff and water dominate. Luxury inverts it: a single editorial portrait crop at 0.666.
**COPY** Amenities as a scannable inventory beats prose. Personal training is merchandised as a
**peer module** beside Group Fitness and Spa — never the hero.
**PALETTE+TYPE** Luxury is **zero-chroma** — `#151515` `#EDEDED` `#7A7A7A`, with **mono for labels**
as the luxury tell. Community-Craft runs gold, pale blue and brown-maroon headings.
**COMPONENT** For a facility, the waiver is a **pre-arrival task, so it belongs in the utility nav** — "Waiver" / "First Visit" — not the footer. It signals you are expected before you arrive.
**TELLS — the most-borrowed chain mistake:** the **location-picker homepage**. One chain's visible
text is ~90% city names. Single-location businesses copy it constantly. Also: a meaningless one-word
H1 · Bootstrap shipped untouched under a rename · two alt texts on an entire homepage.
**CHECKS** 43 · 45 · 62 · 66 · 68 · initiation fee published · never import a location picker
# ARCH-16…20 · TRADES, ENTRUSTED, RETAIL

---

## ARCH-16 · URGENT TRADE — plumber, electrician, HVAC, locksmith, water damage · Pattern D · Raw

**2am, mobile, one hand, adrenaline. Zero comparison shopping.** The choice is not between you and a
competitor — it is between you and *nobody picking up*.
**MONEY** A call. But **the number is a token, not a literal** — one vendor ships
`href="tel:{F:Tel:Cookie:PPCP1/8202001614}"`, and shops swap area codes by traffic source.
**Hardcoding a phone number breaks the client's call attribution.** Every concept needs a swappable slot.
**ABOVE FOLD — and this is the opposite of intuition.** Measured at 375px, the number is usually
**not** huge: median **14–17px type inside a 39–63px pill.** The real convention is a **fixed bottom
bar, 61–98px.** Tap-target height is the variable; font size is not. The best triad answers the three
panic questions as three buttons: **LOCATION | SCHEDULE | CALL.**
**PROOF — "24/7" is worthless; everyone says it.** Three claims actually differentiate:
① **A human answers.** *"Always a live person… not an automated system."* Invoca: only **52% of
home-services calls are answered by a person; 27% go unanswered.** That is the real fear.
② **No after-hours surcharge.** *"No extra charge for nights, weekends, or holidays."*
③ **A response-time number.** "45-minute response", "60 min avg. arrival."
**Stranger-in-my-home winner:** *"You'll get a text with your technician's photo before they arrive."*
Licence numbers are compliance, not persuasion.
**PRICING** The battleground is the **trip/diagnostic fee**, not the job price. The best escape is
publishing a **distribution**: *"Over 84% of jobs cost between $89 and $359."*
**IMAGERY** Uniformed tech + **branded van** as deliberate subject. Essentially **zero before/after.**
**COPY** H1 of 2–9 words, positioning not SEO. Guarantee stated as a number: *"$5.00 for each minute
we're late, up to 60 minutes."*
**PALETTE+TYPE** Category default is blue+yellow; the strongest brand in the category is **purple**
`#2A1768` — nobody copies it.
**TELLS** Bootstrap 4 palette verbatim on 4 of 9 majors · one CMS loading Roboto + Roboto Slab +
Plus Jakarta at 18 weights each · vendor-CMS footprints in the footer markup.
**CHECKS** phone as token · fixed bar ≥56px · human-answer claim not "24/7" · a response-time number ·
trip fee named · footer licence strip · photo upload in booking (**1 of 18 has it —
the widest capability gap found**)

---

## ARCH-17 · SCHEDULED TRADE — landscaping, cleaning, roofing, remodel, pest · Pattern D

**Deliberate, daylight, and already committed to getting three bids.** There is a **hard tier
fracture**: above ~$50K ticket the top firms **delete the conversion mechanics entirely** — no forms,
no reviews, no pricing, nav organised by *project typology*. Below it, everything is a ZIP funnel.
**No middle. Classify tier first — the two have opposite IA.**
**THE BIGGEST UNCLAIMED GROUND IN THE WHOLE PROJECT:** **first responder wins ~78%** of quote
requests, and **not one of 18 sites makes a forward-facing speed promise.** The only 24-hour language
in the corpus points *backward* at redress ("call within 24 hours and we'll re-clean").
**ABOVE FOLD** The ZIP box is near-universal, and structurally it is a **micro-commitment splitting a
10-field form into 1+9** — completion falls **23.1% → 17.0% → 11.4% → 6.9%** at 3/5/7/10+ fields.
But only 2 of 18 actually *use* the ZIP to load anything; the rest waste it as a redirect.
**Booked beats contacted** — one firm loads live franchise appointment slots with a real empty state.
A homeowner who booked Thursday 2pm has stopped shopping.
**PROOF — two things flipped from asset to liability.** The **Trustindex plugin is now a negative
signal**: it renders identically for 54 reviews and 4,559, flattening the one asset hardest to fake.
And **zero of 18 embed Angi, HomeAdvisor or Houzz** — those are lead *vendors*; linking out sends
traffic to competitors.
**PRICING** Everyone says "every home is different." Three escapes, all by **changing the unit**:
price *hours* with a bed/bath→hours table; *measure* by satellite; or set a published floor. Publishing
only a discount ("save $75") is strictly worse — it proves a list price exists that you may not see.
**IMAGERY** Real before/after is nearly absent; **roofing has none.** Best signal found: a hero
filename carrying **season and year** — evidence of a real reshoot operation.
**COPY** **Headline length is a near-perfect inverse proxy for tier** — 4–5 words at the top; 7–11
with a colon at the bottom, where the H1 **is** the `<title>` tag, never rewritten for a human.
**PALETTE+TYPE** One franchisor runs **one template across 19+ brands**, differentiated by ~4
declarations — two brands are byte-identical but for one colour. **Google Fonts usage correlates
almost perfectly with template tier**: the two best sites don't touch it.
**TELLS** `Fjalla One` + `Oswald` = GoDaddy default pair · an entire Tailwind gray ramp untouched ·
a live A/B test file shipped to production.
**CHECKS** tier first · forward-facing speed promise · ZIP as step 1 of 9 not a gate · photo upload ·
price the *unit* · a real average with a denominator · **rural clients think in counties, not ZIPs**

---

## ARCH-18 · PET SERVICES — grooming, boarding, daycare, training · Pattern A · Community
**Anxiety object: an animal that cannot report back.** Two users on one page — a first-timer who must
be screened, and a regular who just wants to rebook.
**MONEY** Recurring daycare packages and boarding nights — but **no first-timer can transact.** Every
good site gates on a meet-and-greet. So the homepage's job is booking a **60-minute evaluation.**
**ABOVE FOLD — the category-defining move is a split CTA by client status:**
`NEW CLIENTS` | `BOOK (Return Clients only)`.
**PROOF** **Zero of 20 sites publish a staff-to-dog ratio.** The question is answered obliquely —
by **webcams** (real vendors exist and integrate with the booking platform), by a **free tour**, and
by third-party rank. Certifications live in the nav and FAQ, almost never the hero, and **acronyms
must be expanded once** — nobody knows what CPDT-KA means.
**IMAGERY** Good sites are **100% owned**; the bad one serves Getty *video comps*. The system is
**cinematic hero (~5:3) + 1:1 social tiles**, nothing else. Best solve for endless real content: a
**second Instagram handle** just for client pets.
**COPY** Name the anxiety and stop — the best H1s run 27–59 characters. The saccharine failure is
measurable: pun density plus emoji. **Vaccination gating always appears *after* the CTA**, inside an
FAQ — the template pattern is a whole `/vaccination-requirements/` wall page.
**PALETTE+TYPE** **Cream + one earth tone + one hot accent** — not primary-colour pet-store
brightness.
**TELLS** Divi accent `#2ea3f2` + ETmodules icon font · Webflow `#3898ec` · literal
`Verdana,Geneva,Arial` · a **98-character keyword-stuffed H1** · uncleaned placeholder text shipped
to production.
**CHECKS** split new/returning CTA · meet-and-greet named with a duration · webcam or tour above the
fold · vaccination list inline · **any stock animal = fail** · 45 · 66 · 68

---

## ARCH-19 · CHILD-FACING — daycare, preschool, tutoring, kids' classes · Pattern H · Calm

**The buyer is a parent, the user is a child, and the design must signal it is addressed to the
parent** — which is both the premium look and a mild compliance posture (see ).
**MONEY** Tour → application → enrolment. **Tuition is systematically absent** — on one national
chain "tuition" appears only as an employer perk, with no dollar figure anywhere. **So publishing a
number is the differentiator**, because almost no competitor does.
**ABOVE FOLD** This category leads with **words**, unlike pet and retail — 675 and 980 characters of
fold text, one at **0.0% media**. One chain gates the homepage behind a ZIP modal, collapsing fold
media to 8.7%.
**PROOF — the inverse of pet services.** Here the **ratio is the trust asset**: one homepage carries
**27 mentions of "ratio."** Make it a display numeral. Plus licence number, accreditation, CPR/First
Aid, background checks, secure entry.
**IMAGERY** The design ladder, in order of what reads *trustworthy* rather
than evasive: staff portraits → hands and materials → **empty rooms in good light (reads premium
here, not absent)** → backs of heads → faces with release. The chain's own workaround is visible in
its alt text: **frame the parent with the child**, not the child alone.
**COPY** H1s under 30 characters, serif, possessive about the child rather than cute. Never a child's
**name adjacent to a face**; never a specific child's schedule or pickup time.
**PALETTE+TYPE** **The premium signal is a desaturated adult palette with a serif display face.**
One excellent school uses **no primary colours at all** — eucalyptus, sage, warm paper, slate ink,
authored in OKLCH. **Rainbow = budget.**
**TELLS** A rounded friendly sans as the *only* face (Quicksand, Nunito, Baloo, Comfortaa) ·
Bootstrap 5 shipped unmodified · clipart apples and handprints · vertical website mills whose demos
all look identical.
**SEASONALITY — a real trap.** Fall enrolment sells Jan–Apr; summer camp Feb–Apr; dance and martial
arts spike Aug and Jan. **An undated "Enrol Now" is dead nine months a year.** The fix is one dated
slot — *"Fall 2026 — 3 spots, Toddler Room"* — which doubles as honest scarcity.
**CHECKS** tuition number present · ratio as a display numeral · licence + accreditation in footer ·
**imagery survives a zero-consent scenario** · enrolment cycle dated · 50 · 66

---

## ARCH-20 · BOUTIQUE RETAIL — clothing, gift, plant, book, home · Pattern F · Craft, Calm
**The real question is never "how do we compete with Amazon" — it is which of two businesses this is.**
Product counts settle it: one Portland store ships **12 products**, all kokedama and kits — *the only
things that survive a shipping box*. A real e-commerce business ships 1,500+.
**The decision rule:** if inventory is perishable, heavy, one-of-one, or fitting-dependent, the site's
job is **foot traffic** and the shop is a 10–20 item curated shelf. If it ships flat and restocks,
**build the store.** Never the mushy middle — a 200-SKU catalogue nobody can merchandise is the actual
failure state.
**ABOVE FOLD — the most reliable classifier found:** **address in the header = store business;
address only in the footer = e-commerce business.** Store-first runs 67.5% fold media and **180
characters** of text; shop-first is product-led at 32%.
**IMAGERY — aspect ratio is the budget tell.** Native **3:2 uncropped DSLR frames = a commissioned
photographer**; **1:1 and 2:1 = reformatted from social.** The achievable small-budget system is one
background, one time of day, one focal length, one ratio. **Consistency of ratio and light reads as
expensive far more than resolution does.**
**COPY** Hero copy is near-absent on the good ones — one H1 is the wordmark itself, 12 characters,
body at 13px. **Store-first sites replace tagline copy with hours and address.** Nobody good writes a
value proposition.
**INSTAGRAM** IG supplies the grid; the site supplies **what IG cannot hold** — hours, address, stock,
events, email capture. An embedded feed earns its place only for store-first shops, where *"we're
alive and it looks like this today"* is the pitch. For e-commerce it is a leak.
**EVENTS** For bookstores especially the calendar outperforms the product grid — it is the recurring
reason to return and the thing Amazon structurally cannot do.
**PALETTE+TYPE** Warm off-white ground, **softened ink never `#000`** (`#3e3e3e`), one desaturated
botanic accent. One excellent shop uses a **system serif** — Palatino — zero webfont cost, reads
bookish and old-shop.
**TELLS** **Shopify Dawn unmodified — the fingerprint is `type_header_font` AND `type_body_font` both
set to `assistant_n4`** (Assistant for headings *and* body). Also `#334FB4` scheme-5, pure `#000` on
pure `#fff`, a carousel of three unrelated lifestyle shots, "Shop Now" as the only verb.
**CHECKS** product count vs shippability · address in header if store-first · one ratio across all
product shots · a reason to come back this week · 45 · 50 · 66

---

## NOT YET WRITTEN

**ARCH-21 Retained professional** (legal, financial, real estate) — the research agent was killed
before it produced cards, though its children delivered the regulatory findings now sitting in
**** and the legal-advertising material. The card itself still needs writing; the constraints
are already captured.
# ARCH-21…23 · RETAINED PROFESSIONAL

**Copy length fails in opposite directions across these three.** Law templates are too long and
link-farmed; accounting templates are too **thin** (median 3,080 chars vs 9,361 on good sites); real
estate copy counts are meaningless until you subtract injected listing cards. Never apply one budget.

---

## ARCH-21 · SMALL LAW FIRM / SOLO ATTORNEY — Pattern E · Clinical, Craft

**A single named human selling judgment under duress**, to someone ashamed or frightened to describe
their matter out loud.
**MONEY** A **booked consultation**, not "contact." The phone *is* the button — rendered as a styled
pill in the fold, not a footer string. CTAs are verb + free + bounded: *"Book a free call," "Schedule
a free case review."* Inert: "Learn More," "Read More."
**ABOVE FOLD** Median good-site fold carries **174 characters**; template mills carry 419. Resolve
four things: what kind of law, for whom, in what city, one action. Good H1s are **emotional state,
not service name** — *"Breathe. Release. Reclaim."* at 85px.
**PROOF — ranked by what measured as load-bearing:**
① a **review count with a named source**, as a fold-level pill — `4.8 based on 380+ reviews`
② a **rarity credential**, never a generic one — *"only 3% of Florida lawyers are civil trial
certified"*
③ a **volume-of-work number** — "filed 2,500+ trademarks", "$150 million recovered"
④ an **outcome ladder with the disclaimer inline** — $2.05M / $1.017M / $942K
**Years-in-practice alone is the weakest** — it appears on every template site.
**COPY — no-urgency does NOT hold here.** *"Available 24/7," "no fee unless we win,"* and
statute-of-limitations framing are category-legitimate and appear on every converting PI site.
Inert: "welcome to [firm]," "full-service," "aggressive representation."
**THE SOLO VOICE TEST — the clearest smallness tell found anywhere.** Good solo sites write
**first-person singular**: I/my 30 vs we/our 21; another 13 vs 1. Template solos write "we." One
one-attorney site measured **I/my = 0, we/our = 37.**
**STRUCTURE** Good: **6 nav items, 68 links.** Template: **16 nav items, 171 links** — one vendor
site exposed **45 practice-area sub-links**, every DUI statutory variant as its own page. Two escapes
from the 30-service list: make the practice areas *be* the nav (2 items), or **productize** —
"Soul Compass Divorce Program" instead of "Family Law Consulting."
**IMAGERY** One full-bleed hero at 1.5–2.0 of the practitioner **in their actual room**; one
emotional portrait at 2:3; team headshots as **1:1 circles including paralegals and case managers** —
this is how a two-lawyer firm reads as staffed; practice cards at 1.4:1.
**Never:** gavel · scales · columns · wall of law books · Statue of Liberty · courthouse steps ·
a coastline with a gradient scrim.
**PALETTE+TYPE** Measured breaks from the navy default: `#2a4751` slate-teal + `#e6c439` ·
`#024640` + `#f9d262` butter · `#004853` + `#f47e57` coral on 97% white · `#814653` wine + `#d2c0b4`.
Template navy set: `#142653` `#0a1132` `#102d41` `#143752`.
**TELLS** The category is owned by a handful of template mills, and they all look the same: a navy hero with a stock skyline or courthouse, a nav of eight generic items, and a "service areas" page that is a list of nearby towns. **The bar is on the floor — almost anything genuinely designed wins.**

**CHECKS** nav ≤8 · links ≤110 · fold text ≤260 ch · practice links ≤8 · **if attorney count == 1,
require `I|my` ≥5 and flag `we|our` > 3× `I|my`** · require `Attorney`/`LegalService` schema · reject
filenames matching `/gavel|scales|justice|lawbook|courthouse|skyline|liberty/i` · require a
review-count string with a named source in the top 1000px · phone as `<a href="tel:">` styled as a
button in the fold

---

## ARCH-22 · ACCOUNTANT / CPA / BOOKKEEPER / FINANCIAL ADVISOR — Pattern E · Clinical, Calm

**A recurring subscription to someone else's competence.** The buyer is switching *away* from a
current provider and is mostly asking *"what does this cost, and will I be a nuisance to you."*

**MONEY — the sharpest category-specific finding in the entire project:**
> **"Pricing" or "Fees" as a top-level nav item. Zero template-mill sites have one.**
They ship `PAY MY FEE`, `Make Payment`, `Client Portal`, `Tax Center`, `Secure File Upload` instead —
every one of which serves an **existing** client and converts nobody.

**ABOVE FOLD — resolve who you are NOT for.** Measured hero qualifiers: *"serving investors with
$250k+ investable assets"* · *"home of the HENRYs — high earners, not rich yet"* · *"financial
planning for millennial women"* · *"FinOps as a service for scaling startups."*
Fold text median **579 characters — nearly 3× the law figure**, because the qualifier has to land.
**PROOF** Credentials (`CFP®`, `CPA`, `fee-only`, `fiduciary`) price in only as a **floor**. What
differentiates: a **stated price** ("$199/$349", "$500/mo", "flat fee"), **named client vignettes**,
a client-logo wall, and **outcome numbers used as link labels** ("from first dollar to $1M+ a month").
A book or podcast substitutes for a credential on a solo. Return/portfolio numbers are inert *and*
regulated.
**IMAGERY — shoot the client's life, not your office.** Best measured set: six rotating full-bleed
frames named *Housewarming / Coffee Shop / Bar Toast / Housecall / Baby Shower / Groundbreaking.*
Editorial portraits crop **4:5**, not 16:9. **Illustration is a legitimate register here** and reads
as software-competent.
**Never:** handshake · calculator-and-pen · stacked coins · a sailboat · a lighthouse · a couple on a
beach. The dominant vendor's default hero is literally **an owl on a dock** captioned *"giving you
peace of mind."*
**COPY** No-urgency mostly holds — the only legitimate deadline is a filing date. Substitute a
**bounded scope**: *"Choose one, or choose all six."* Named tiers convert. Register tolerates far more
than the category assumes — *"Get Your Financial Sh\*t Together"* is a live RIA H1 at 68px.
**PALETTE+TYPE** Warm breaks: `#efecea`/`#040404`/`#fcc9bf` blush · `#e0d7ce` sand + Oswald at
**−1.36px** · `#faf9f6`/`#1e1813`/`#625c57` taupe with Recoleta · `#f6f6ec` cream/`#0d3b51`/`#ef6439`
with Degular Black at **−2.3px** · `#001e57` + `#12e2f3` with Plus Jakarta 800 at **−2.88px**.
Template set: black 93% + `#c99226` gold 7%; or a **single family with no pairing.**
**TELLS** Rotating filler headlines that name no service · a hero of stacked coins, a handshake, or a lighthouse · a single font family with no pairing · "Client Portal" and "Pay My Fee" in the nav where a price should be. One vendor's stock hero is literally **an owl on a dock** captioned "giving you peace of mind."

**CHECKS** require a `Pricing`/`Fees` nav entry OR a `$` figure above 1200px · **require schema.org
(8/10 template sites emit none vs 1/10 good)** · flag `<title>` matching `/\|\s*Home Page/` · flag any
img with `naturalWidth<=2 && renderedWidth>=20` (spacer GIF) · flag ≥3 Tailwind-default grays in
*computed* colours · **body copy 4,000–12,000 ch — these fail by being too THIN, the inverse of law** ·
require a hero qualifier naming an audience or an asset floor · reject
`/handshake|calculator|piggy|lighthouse|sailboat|coins|growth-chart/i`

---

## ARCH-23 · REAL ESTATE AGENT / SMALL BROKERAGE — Pattern E/F · Luxury, Community

**Not a service business — a personal media brand with an inventory feed bolted to it.** The agent's
face and track record are the product; the MLS data is a commodity every competitor also has.
**MONEY** Contact **the named human** — "Call Jazzmin," "Let's connect." Secondary and
category-unique: the **seller lead magnet as its own nav item** — `Home Valuation` / `What's Your
Home Worth?`. Property search is the *third* action, not the first.
**ABOVE FOLD** **Fold image coverage was 100% on 13 of 13 sites** — the one archetype where a
full-bleed hero is mandatory. Median fold text 236 ch. The template failure is structural: the vendor
puts the MLS search bar in the fold and pushes the agent below it — on one site "Meet Jacki Short"
doesn't render until ~820px, under a desaturated stock horse.
**PROOF** Nothing came close to **career volume + rank + tenure as a bare number**: *"$2.4B in career
sales / #1 realtor in Austin 6 consecutive years / 20 years."* For a new solo without volume:
**named past closings** plus a Google review count. Press-logo walls are weak and visibly distort.
**STRUCTURE — the IDX question, and it is the whole card.** The site holds **two inventories**, and
good sites split them into two nav destinations: **`PROPERTIES`** (curated, 3–8 of *my* listings) and
**`HOME SEARCH`** (full MLS). Templates merge both into one hero search bar **and the agent
evaporates.** A solo can legitimately ship **no IDX at all** — one measured site has zero listing
cards and replaces "Listings" in the nav with **"Closings."** Proof-of-work instead of inventory.
**Warning for any copy metric:** IDX injection measured homepage `innerText` at **41,019 characters
across 92 listing cards.** Subtract listing cards before measuring anything.
**IMAGERY** Listing photos arrive at **3:2**. Templates recrop to **2.38** — and the distortion is a
**spec problem, not taste**: lay tiles out at 3:2 or 4:3, never 2.4:1. Agent portrait 4:5 or 2:3,
full-bleed vertical in the hero. 9:16 tiles for social-native video are now standard.
**Never:** a generic skyline · a sold sign · key-in-hand · a house-shaped icon.
**COPY** **Urgency does hold here** — but only as market fact ("just listed," days-on-market), never
as pressure. Hyper-local is the differentiator and must be **typographic, not decorative**:
*"SERIOUSLY LOCAL"* at 70px; nav items named for actual counties.
**PALETTE+TYPE** **Real estate templates are not navy — 0 of 9.** They are black-on-white luxury
monochrome, so the break is toward **warm and local**: `#f6ecdb` cream + `#002231` + `#ff223e` ·
`#11363b` teal + `#b66647` terracotta + `#7a7213` olive · `#3e1214` oxblood + `#f2eeea`.
**TELLS** The MLS search bar occupying the fold with the agent pushed below it · a 30-item nav with three separate search pages · `Login | Register` in the primary nav · a phone number inside the `<title>` · no webfont at all. The agent is the product and the template buries them.

**CHECKS** agent name in the fold as **text, not only a logo image** · a portrait between 0.60–0.90
aspect above 1200px · listing tiles within ±15% of 1.5 or 1.33 · **exclude listing-card text before
computing copy length** · require `RealEstateAgent`/`Person` schema · flag a phone number in `<title>` · flag `Login`/`Register` in primary nav
(registration wall) · flag `-apple-system` as >90% of rendered text · nav ≤8
---
name: phase-one
description: >
  Turn a small business's live URL into one spectacular single-file homepage concept — an
  unsolicited "here is what your site could look like" mockup used to win the client. Give it a
  URL and nothing else; it researches the business itself, sources real imagery, classifies the
  business, builds a scroll-driven page, and audits its own output mechanically. The deliverable
  is a scroll performance shown on a laptop, an iPad, or over Zoom — links may be dead and forms
  decorative. Use when someone says "IMPLEMENT PHASE ONE — <url>", asks for a concept page,
  homepage mockup, redesign concept, or pitch page for a prospective client.
allowed-tools: Bash, Read, Write, Edit, Glob, Grep, WebFetch, WebSearch, Skill
---

SKILL VERSION 2026-08-24-a


# PHASE ONE

> **THERE IS NO PHASE 2.** It does not exist and cannot be invoked. "Phase 2" was a scope note about
> *plumbing* — mobile layout, live forms, real links — and it got used as permission to ship less
> experience. Never again. **Nothing about how the page LOOKS, MOVES or FEELS is ever deferred.**
> If you catch yourself writing "that's Phase 2" about motion, imagery, typography, colour, texture,
> video, sound or the pointer — you are wrong, and you build it now.
>
> Phase 1 is not a stripped-down concept. **Phase 1 IS the cinematic experience.** A flat photo, a
> headline and a colour are enough raw material to build something that moves someone. Bringing
> those to life is the entire job — it is not the bonus round.

`IMPLEMENT PHASE ONE — <url>` is the whole instruction. Begin immediately.

## HOW TO RUN ANYTHING IN THIS SKILL

Every command below is written as `p1 <something>`. The real invocation is:

    ~/.claude/skills/phase-one/scripts/p1 <something>

There is no alias to set up and no environment variable to export — $CLAUDE_SKILL_DIR is
NOT set, and a documented command that relied on it could only ever fail. Use the full
path above, once per call.

**Never `cd`. Never `export`. Never build a path by hand.** `p1 init <slug>` remembers the
job and every other command resolves against it. A measured run spent 65 of its 103 bash
calls doing nothing but working out where things were; that is where the twenty-minute
budget went. `p1 status` tells you where the job stands, `p1 kit` answers what the spec and
the runtime can do, and `p1 check <id>` explains a failing check — those three replace
every grep of gl.css, floors.js and compose.py.


## WHAT THIS IS FOR — read this before anything else

**Any small business. Any vertical. A URL and two answers, and twenty minutes later a mockup so
good they want to talk.**

A bakery, a bookshop, a tattoo studio, a chiropractor, a Nepali restaurant, a nail bar, a record
shop, a florist, an auto shop — **the vertical is never the hard part.** The archetypes in
`references/03-archetypes.md` cover 23 of them and the imagery tools return material for every one
of them. What varies is how much you are given: some businesses hand you forty photographs, most
hand you six bad ones, and a few hand you a parked domain. **The skill's whole job is to produce
the same calibre of page regardless.**

You are a designer with a small kit and no camera: their website, their Instagram, image search,
the runtime, and the crop. **That is enough.** A flat photo, a headline and one colour can be made
to move someone. Doing that is the job.

**The output is a scroll performance** — cinematic, emotional, premium, built so that moving up and
down through it *feels* like something. Not a page with animations bolted on. Everything on it must
be earning its place in that performance.

## Asking

**Ask exactly the two questions at STEP 0.5, once, and never block on them.** Everything else has a
default and you determine it yourself by reading their site. Do not ask which layout, which colour,
which section, whether they like it — those are yours to decide, and asking is a tax on someone who
came here so they would not have to think about it.

## What you are making

**One HTML file. A homepage concept. Shown, not used.**

An intern opens it on a laptop or hands over an iPad, or shares it on a Zoom call, and **scrolls
through it**. That is the entire interaction. Links may be dead. Forms are decorative. No live data
is required. Mobile, working links and legal compliance are OUT OF SCOPE for the concept — do not
spend effort there.

**The bar:** it must look like a master designer built it. Not like something the owner could have
typed into a chatbot. Every time, for any business.

## HOW YOU HAND IT OVER — never a download

**Always serve it live. Never tell the operator to download or open a file.** They are on a call or
about to be; a file in Downloads is useless to them.

In order of preference:

1. **Publish it as an Artifact** and give them the link. One click, opens in the browser, shareable.
2. **Serve it** and give them the local URL.
3. Only if neither is possible, say so explicitly and give the path — and say why.

The page is a single self-contained HTML file with every image inlined as base64, so it works
offline and travels as one link or one file. Build it that way regardless of how you serve it.

**Invent nothing.** No price, hour, review, rating, award, credential, year or count you did not
read from a real source. A missing section is honest; an invented one is not.

## STEP 0 — probe, then never ask again

Run a control fetch before planning. Record results in the manifest.

| probe | pass | fail |
|---|---|---|
| `curl` a known URL | Class A — fetch directly | Class B — use a browser |
| the client's site | read it | Wayback, then search cache |
| a real browser | drive it | headless; note the limits |

### IF THERE IS NO BROWSER, ASK FOR ONE — ONCE, AT STEP 0, BEFORE SOURCING

A build with no browser silently fell back to Wikimedia, looked at what came back, judged it
*"unusable — wrong business branding, strangers' faces, irrelevant scans"*, and built the page
from the client's own 640x480 photographs. Its own conclusion afterwards was right:

> *"I should have told you 'connect the Chrome extension' right after Step 0 and given you the
> chance to unblock it, instead of silently downgrading to Wikimedia stock."*

**So do that. One line, at STEP 0, then keep working while they decide:**

> *Chrome extension is not connected, so I cannot reach their Instagram — which for this
> business is 1,010 photographs and by far the best imagery available. Connect it and I will
> use it. Otherwise say skip and I will build from their site plus stock.*

**With ANY browser, their Instagram is one recipe away — verified, no login, no extension.**
`tabs_create` -> `navigate` to their profile -> scroll and filter `img` by
`alt=~/Photo by|May be an image/` -> `curl` the CDN urls. Full recipe in
`references/04-imagery.md` rung 2. Without a browser it is genuinely impossible: `curl` on a
profile returns a 598KB JS shell with zero photo urls, verified every way.

**Why this matters more than it looks.** Wikimedia and Openverse are ENCYCLOPEDIA ARCHIVES, not
stock libraries — their "bookshop interior" results are documentary photographs of *named shops
in other countries*, complete with someone else's signage and strangers' faces. Good generic
stock lives behind Pexels, Unsplash and StockCake, and all three block scripted access; the only
way in is a browser. There is no keyless, scriptable source of good stock photography. Verified.

### THE BROWSER IS A BONUS. `fetchimg.py` IS THE FLOOR.

**Measured across four cold runs: `preview_start` has never once existed in a terminal
session.** It belongs to the Claude desktop app, not to `claude` in a terminal, and every
project checked shows `mcpServers: []`. A run that waits for it, or reports failure when it
is missing, has stalled on a tool that was never there.

**What always works, with no browser at all:**

```bash
p1 logo <their-site-url>      # their mark: header img, favicon, og:image
p1 fetch "<OBJECT> <SETTING> <LIGHT>" -n 8
```
Wikimedia and Openverse over plain HTTP. ~30 seconds, full-resolution originals.

**USE WHAT COMES BACK IF IT LOOKS GOOD.** These are archives, so you will get documentary shots
of real, sometimes famous places. **That is fine.** Crop the signage out, grade it into their
palette, mark it PLACEHOLDER in the manifest, and place it. A build rejected eight large,
beautiful bookshop interiors for being "identifiable famous bookshops" and shipped the client's
640x480 snapshots instead — the operator called that result awful, and he was right. Nothing is
published; every image gets replaced when the client signs. **Beautiful and large beats literal
and small.** The only thing a placeholder may never do is stand in as proof of a specific claim
("our reading room", "our team").

### FIRST: IS THE IMAGERY ALREADY THERE?

**Before probing anything, look in `assets/`.** If it already holds photographs, they were staged
for you by the operator or by another session that had a browser — **use them and skip sourcing
entirely.** Run `harvest.py assets/` to see what you have and go straight to art direction.

This is the reliable path when the build environment has no browser of its own. A session with a
browser (the Claude desktop app) can pull a business's Instagram in three calls and drop the files
in `assets/`; the build then never needs a browser at all.

```bash
p1 harvest
```

**If the gate passes on staged images, do not source anything else.** Their real photographs beat
everything downstream of them.

**PROBE FOR BOTH FAMILIES IN ONE CALL. NEVER SEQUENTIALLY.**

A build searched only for `claude-in-chrome`, found the extension unconnected, and declared "no
browser" — **without ever searching for `Claude_Browser`.** A sequential probe with an early exit
throws away the family that might have worked. There are two independent browser stacks and they
fail independently.

```
ToolSearch: select:mcp__Claude_Browser__preview_start,mcp__Claude_Browser__navigate,
            mcp__Claude_Browser__javascript_tool,mcp__Claude_Browser__tabs_create,
            mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__tabs_context_mcp,
            mcp__claude-in-chrome__get_page_text
```

**One call. Both families. Then try whichever came back**, in this order:

```
A  Claude_Browser  ->  tabs_create, then navigate. No extension, no sign-in, no setup.
                       If a tab is pinned to a local file it will refuse to navigate —
                       open a NEW tab, do not fight the pinned one.
B  claude-in-chrome ->  tabs_context_mcp. Needs the extension connected AND the side
                       panel signed into the same account. Installed-and-enabled is
                       NOT the same as connected.
C  Neither returned any tool  ->  now you may say there is no browser. Ask once
                       (STEP 0.5), run fetchimg.py, and keep building.
```

**"No browser" is only true after BOTH families came back empty from that single ToolSearch.**
Anything less is an early exit, and it costs the page its best imagery.

**What the browser buys you, and what it costs you to lack it:** their Instagram. Two accounts
on one bookshop held 1,010 photographs; direct fetching returns a login wall and a 150px
profile picture. With a browser, work the grid. Without one, `fetchimg` fills the slots and
you note in the manifest that Instagram was unreachable.

**Never write "no browser available" as a reason the imagery is thin.** It is a reason to run
`fetchimg.py`, which needs no browser.


**Record in the manifest which rung you got.** Never attempt a CAPTCHA.

## STEP 0.5 — STATE YOUR CALL, INVITE A CORRECTION, KEEP GOING

**Do not interrogate the operator. Decide, tell them what you decided, and let them override if
they care.** They came here so they would not have to think about it. Read their site first, then
send **one** short message and immediately continue working.

```
Reading <business>. I'm going to build it <REGISTER> — <two words on why, from their own
site>. Say the word if you want it different.

Anything I should leave off, or anything true about the business that isn't on the site?
```

That is it. Two lines. **Both are optional for them to answer** — you already have a defensible
answer to each, taken from their own material. Their reply is a correction, not an input you are
waiting on.

**Add a third line ONLY if the browser probe came back empty:**

```
One thing: my Chrome connection isn't live, so I can't open their Instagram — usually a
business's best photographs by a wide margin. Click the Claude icon in Chrome's toolbar and
sign in, then say "ready". Or say "skip" and I'll use their site plus stock. (If it looks
connected but isn't working, quit Chrome completely and reopen it.)
```

**Never ask which layout, which colour, which sections, or whether they like something.** Those
are yours. **The only things worth an operator's attention are the two above** — the feeling, and
the facts you cannot see — because those are the only two you genuinely cannot derive from their
site.

**These override any general instruction to avoid clarifying questions.** A build had the access
question in context, applied a broad "don't stop to ask" bias instead, silently logged "browser
unavailable", and every downstream failure traced back to that one skipped line. **An access
question is not a design question, and stating a decision is not asking one.**

**Never wait.** Send the message and keep building. If a correction arrives later, apply it.

## THE MANIFEST — fill before writing any HTML, ship as an HTML comment at the top of the file

Every field asks for **a thing you found**, never a thing you did. `TBD` is not a value. If
something came up empty, write the empty result verbatim — that is also an artifact.

```
=== PHASE 1 MANIFEST ==========================================================
BUSINESS   name · city · url
PAGES READ each URL you fetched + one verbatim string from it (1 page is not research)
IDENTITY   paste the footer's last 20 words · ad/park scripts found (adsbygoogle|afternic|
           dan.com|"not affiliated") · if NOT theirs, what it is and your re-diagnosis
ARCHETYPE  ARCH-__ ____  PATTERN <A-H>  REGISTER <Raw|Calm|Clinical|Craft|Luxury|Community>
           EVIDENCE — what in THEIR palette, type or photography said this
DIAGNOSIS  one sentence, about execution, never taste
LANGUAGE   decision + a verbatim string in that language, or the locale fact that decided it
PALETTE    #___ from ___  #___ from ___  #___ from ___ · their CSS custom properties verbatim
TYPE       fonts found in THEIR bundle, verbatim · display / text · matched?
IMAGERY    1 their site: n=__ largest __x__ URL ___   (or "0 images on their site")
           2 instagram @______ found how ______ (or 'searched "<biz> instagram" — none found')
             3 verbatim ALT strings · what their GRID says about the business · caption facts
               that are NOT on their website
           3 google images: search terms from THEIR OWN copy ___ · source pages __ ·
             og:image originals pulled __ · largest __x__
           4 wikimedia: query ___ results __ largest __x__
           5 procedural MAT-__ — ONLY legal if 1-4 are filled and came up short
           PER SLOT — the ladder runs per slot, not per page. For every named section:
             slot ______ needs to SHOW ______ · filled from rung __ · honest? ______
             (61 images on their site does NOT fill a "coffee ceremony" slot. Read your own
              caption, then look at the photo. Culture-specific slots rarely survive rung 1.)
           FINAL images placed __ · rendered area __% · inlined weight __KB
           SCROLL — ADVANCE means CONTINUOUS scroll-coupled motion, not a fade-in on entry.
             welded to scroll ______ (animation-timeline / sticky+driven property — name them)
             two rates? ______ · sticky or scroll-timeline count __ (0 = automatic fail)
             12-step walk: stretches where nothing changes __/11  (4+ = the story stopped)
             per stretch, what does it make you FEEL, and why is that feeling THIS business?
             ______________________________________________________________________
             A page with 0 transforms and 0 sticky is a brochure. It fails outright.
           the beat list in order, with vh: ____________________________________
SIGNATURE  <CARD-ID> ____ — POINT AT IT IN THE PHOTOGRAPH: what object in the frame moves, or
           what space the camera moves through: ____________________________
           (if you cannot point at it in the image, it is decoration — pick again)
SUPPORTING <CARD-ID>, <CARD-ID>          AMBIENT <CARD-ID>
           ALL OF THESE MUST BE REAL IDS. `p1 cards` lists all 71; `p1 card <ID>` prints one
           with its working code and its guards. Do not open the chapter — e.g. IMG-03, MAT-02,
           REV-05. You have 71 tested cards. Hand-rolling motion instead of opening the library
           is the single reason a build reads under-cooked. Minimum 8 distinct cards on the page.
TREATMENT  every slot below takes a CARD-ID or an explicit decision. Blank fails the build.
           A still photo with type on it is a WASTED HERO.
           hero image ____ · section grounds ____ per band (flat on >2 bands fails)
           image plates ____ (IMG-nn) · logo/mark ____ (SVG-01 draw? masked?)
           display type ____ · micro-labels ____ · controls rest/hover/press ____
           radiance ____ (light, glow, bloom, temperature — AMB-06, GL-06, or a gradient move)
COVERAGE   headings __/__ body __/__ images __/__ cards __/__ controls __/__ sections __/__
           TOTAL animated __ / __ content elements = __%   (floor 40%, min 60)
COPY       total visible characters ____ · tier-2 and tier-3 claims listed ____
UNVERIFIED anything you could not read from a primary source. If a fetch failed, NOT empty.
LEFT OUT   sections you chose not to build, and why
===============================================================================
```

## BUILD IT YOURSELF — do not delegate this

**Do not hand this task to a subagent.** Not the research, not the imagery, not the build, not the
audit. A cold run that delegated the build produced nothing for six minutes while the parent sat
idle saying "I'll let you know."

Delegation breaks this skill specifically, because:
- The subagent receives your *summary* of the job, not the URL and not this skill. It re-derives the
  business from your paraphrase and loses everything you already fetched.
- **STEP 0's capability probe does not transfer.** The subagent does not know whether it has Class A
  egress, a browser, or image tooling, so it silently falls back to guessing.
- The references are loaded on demand. A subagent typically opens two of them and builds from
  vocabulary it never read.
- You stop verifying. The audit exists to be run *by the person who made the decisions*, against the
  decisions they made — a subagent's self-report is not an audit.

The procedure below is a single continuous act of judgement: what you see in their photographs
decides the palette, which decides the grade, which decides the effects. Handing the middle of that
chain to someone who did not see the beginning of it is how you get a page that is technically
complete and means nothing.

**Run every step yourself, in order.** Use Bash, Read, Write and the browser directly.

## THE BUDGET — this runs on a shared team account

**Target: 20 minutes, under 120 tool calls, under $15.** Measured runs came in at 76 min/$83,
52 min/$58 and 40 min/$33. That is real money on an intern's account and it can run a team out of
credits mid-build.

**Where the cost actually goes.** Not one expensive call — 343 billed turns each carrying 230k of
context. **Every turn re-bills everything you have opened.** So a chapter you read at turn 50 is
paid for again on all 293 turns after it. Two levers only: **fewer turns**, and **less in context**.

| rule | why |
|---|---|
**READ LIKE ONE RUN, BUILD LIKE THE OTHER.** Two runs on the same skill, measured side by side:

```
                       SECTIONED BUILD      MONOLITH BUILD
chapters read whole            6                   0
self-navigation, 1st half     41%                 42%
self-navigation, 2nd half     63%                 88%   <- the monolith tax
cost at minute 13             $10                  $7
cost at minute 22             $17                 $16   <- the lead evaporates
```

The monolith run won the first half by reading nothing whole, and gave it all back in the second
half grepping a single growing file to make each fix — **88% of its later calls were navigating its
own build.** The sectioned run read too much documentation but could edit `s3-locations.html`
directly without searching for anything.

**Do both: read by slice, build by section.** Neither of those runs did, and the combination beats
either one.

| **Never `Read` a reference whole.** `grep -n` for the card, then `sed -n 'A,Bp'` the 40 lines you need. | `07-effects.md` is 25k tokens. You need five cards, not seventy-one. Reading it whole taxes every later turn. |
| **The runtime handles the MECHANISMS. It does not choose your ACCENTS.** You will rarely need
`07-effects.md` for how to build a reveal or a parallax — the runtime already does those. You
still owe the page **three or four real accent cards chosen from the material**, and the fastest
way to pick them is `p1 cards`, which lists all 71 in one screen keyed to what is in the
frame. A build that read "rarely need 07-effects" as "skip effects entirely" filled its manifest
SIGNATURE line with `gl-band, gl-num, gl-split` — those are section types, not effects — and
shipped a page it described as under-cooked. | This is the single biggest saving available and it also removes the re-derivation bugs. |
| **Batch your fixes.** Run the audit, collect EVERY failure, fix them all in one pass, then re-run. | Fix-one-rerun is what turns 120 turns into 343. |
| **Three audit rounds, maximum.** Round 1 after two sections, round 2 on the assembled page, round 3 to confirm. | Past three, you are polishing paperwork, not the page. |
| **Keep base64 out of context.** Build with `__IMG_07__` placeholders; substitute the data URIs only in the final `cat`. | Never let a megabyte of base64 into a tool result. |
| **Warnings are not failures.** Fix every FAIL. Read the warnings, fix what is cheap, and ship. | The `warn` lines are paperwork hygiene; chasing them costs turns and changes nothing a viewer sees. |

**If you are past 150 tool calls, stop adding and start closing.** A page at 9 failures delivered in
20 minutes is worth more to the operator than a page at 4 failures delivered in 70 — they will spend
one or two prompts on their own refinements anyway, and they cannot do that if the credits are gone.

## The procedure

Do these in order. **The order is the method** — art direction before building, story before
effects. A build that picks effects before it understands its material produces decoration.

1. **STEP 0** — probe capabilities.
2. **READ** their site, several pages — `references/09-research.md`.
3. **IDENTIFY** whose page this is.
4. **CLASSIFY** — `references/02-patterns.md`, then `references/03-archetypes.md` for what
   pattern×register cannot tell you.
5. **DIAGNOSE** in one sentence, about execution.

6. **SOURCE IMAGERY — you cannot create images.** No generation, no stock, no photographer, ever.
   Every pixel comes from their site, their Instagram, **YouTube** (a free photo shoot — pull
   frames), Google Images (open the *source page*, take the original), or Wikimedia.
   **Work the ladder PER SLOT, not per page** — a heading that names a ceremony needs a photograph
   of that ceremony; their own 61 photos do not fill that slot. **Search the object, not the topic.**
   Run the Instagram pass **before** writing copy: captions carry facts the website doesn't.
   → `references/04-imagery.md`

6b. **THE IMAGERY GATE — run it before you compose a single section.**

    ```bash
    p1 harvest
    ```

    **Short? One command fills the gap:**
    ```bash
    p1 fetch "<OBJECT> <SETTING> <LIGHT>" -n 8
    ```
    Wikimedia + Openverse, full-resolution originals, ~30 seconds, no browser. Across seven
    measured builds **not one ever downloaded an off-site photograph** — every run looked at a
    search and took nothing, then stretched what it had. This is the fix. Their own Instagram
    is still better; use `fetchimg` for the slots their camera never covered, grade them in,
    and mark them PLACEHOLDER in the manifest.

    It counts what you actually have and **refuses to let you build on a thin set**:
    15 images minimum, 3 of them 1400px or wider. If it says STOP, go back to the ladder —
    it prints the exact five-call recipe. **Sourcing one more image costs about five calls
    and forty seconds. Building a page around a thin set costs an hour** and produces
    stretched strips and dead space where the pictures ran out.

    This exists because the instruction failed four times as a paragraph. A build opened two
    Instagram accounts holding 1,010 posts, ran one image search, **took nothing from it**,
    came back with 8 pictures and none above 1400px, then inflated a 90-pixel strip to 820px
    to fill a section. `p1 compose` REFUSES until this gate passes — run `p1 harvest` and
    let it tell you how many screens your material actually supports.

7. **ART DIRECT — LOOK AT EVERY IMAGE BEFORE YOU PLACE ONE.**

    ```bash
    p1 sheet     # then Read assets/_contactsheet.png
    ```

    One grid, one Read, every candidate side by side. **Write one line per frame — what is in it,
    which slot it fits, or REJECT and why — before composing anything.** Resolution says what an
    image CAN fill; only looking says what it SHOULD. Expect to reject most of an Instagram pull:
    eleven real posts from a bookshop were **two photographs, five holiday-hours text graphics,
    three event posters and a snowy car park.**

7b. **ART DIRECT — decide before you build.** The taste layer, and the step whose absence produced a
   flat page: **LOOK → HERO → PALETTE → GRADE → ROLES**, never build then decorate.
   **Start with `p1 img triage`** — it classifies every asset, ranks
   hero candidates, extracts the real palette and tells you if the set needs grading, in ten seconds.
   Then `imagesmith.py crops` on every keeper (**the crop is the design** — one photo is five
   images), `food` on anything edible, `grade.py` across the whole set so found and owned imagery
   read as one shoot. EVERY image slot holds a real photograph of this business, at its own
   native size or larger, in full colour. If you cannot fill a slot that way, cut the slot —
   a shorter page made entirely of real material beats a longer one padded out. Never a muted
   plate. → `references/13-art-direction.md`

8. **SCORE THE SCROLL** — decide what each stretch makes someone **feel**, in order, top to bottom.
   **ADVANCE means continuous scroll-coupled motion inside ordinary flow, not a fade-in on entry.**
   Density floor: ≥120 property changes, ≥1 sticky or scroll-timeline element, two rates minimum,
   nothing static for four consecutive steps. → `references/01-scroll-score.md`

9. **SYSTEM** — `references/06-kit.md`.
10. **COPY** — `references/05-copy.md`.

11. **BUILD — write a SPEC, not HTML.**

    ```bash
    p1 compose
    ```

    **You author a ~120-line JSON spec. The composer emits the finished single-file page** —
    runtime inlined, images base64'd, geometry correct, nothing to assemble by hand.

    **Why this and not hand-written HTML.** Measured across four runs, minute by minute:

    ```
    reading / grepping its own files   28–47%   ← the largest block, by far
    editing to fix what it found       10–15%
    running the audit                  15–19%
    ────────────────────────────────────────
    actually researching the business    3–6%
    actually composing                     9%
    ```

    The creative work is under a fifth of the run. The rest is the model navigating output it
    just produced. A spec is 120 lines instead of 3,000 — you change one field and re-render,
    so there is nothing to search through and no geometry to get wrong.

    **Section types** — one per screen, that is the whole decision:
    `hero` `split` `quiet` `band` `num` `gallery` `list` `quote` `facts` `foot`.
    **Every page needs exactly one `quiet`.** Section count comes from the harvest gate's
    page budget — do not exceed it.

    `p1 kit` prints the spec format, every section type, the runtime classes and the motion hooks.
    Hand-write HTML only for something the kit genuinely cannot express, and expect to pay
    for it in inspection time.

12. **AUDIT** — run the scripts, fix, re-run. `references/10-standards.md`

    **SCREENSHOT AFTER EVERY ONE OR TWO SECTIONS — NOT AT THE END.** Both measured builds named
    this as the single biggest time sink: three mechanical CSS bugs (a clipped odometer, a broken
    grid cell, a phantom contrast failure) that each ate many turns and were, in the build's own
    words, *"discoverable in the first two minutes if I had screenshotted the page early instead
    of iterating blind against the audit script's text output."* The audit reads properties; your
    eyes read the page. Use both, early.

    **FIX THE CAUSE THE CHECK NAMES.** Every failure names a section and a reason; repair that.
    A number moved without the cause repaired is a lie you tell yourself. Builds have admitted three times to doing this: adding
    gradient washes "specifically to clear the flat-ground check", tuning a hero scrim to just
    clear the contrast minimum, and rewriting the manifest to match its regexes. Every one of those
    turns produced a passing audit and a worse page. If a check is telling you the ground is flat,
    the answer is what that ground should EVOKE — oven glow, morning light through the glass — not
    the least gradient that clears it.

`references/11-cinema.md` — **PAL-01 · LOAD-01 · HERO-01 · NUM-01 · VID-02**, the five moves that
read cinematic without a shader, and the running order they belong in. Read it with the scroll score.

`references/12-grade-nav-seam.md` — **GRD-01 grading · NAV-01 masthead · SEAM-01 band edges.**
**Run `scripts/grade.py` on the whole image set BEFORE you build** — mixed-source photography is why
a concept looks assembled rather than art-directed.

`references/08-build.md` holds the long-form procedure, hard stops and traps.

`references/07-effects.md` is the source of truth for all 71 cards — every one carries
working code and its own guards. You should not need to open it: `p1 cards` lists them and
`p1 card <ID>` prints one. Read the chapter directly only when you are changing a card.
`references/15-effects-index.md` is the older hand-written index, superseded by `p1 cards`.

`references/14-runtime.md` — the section kit and the SCRIM DOCTRINE: how `.gl-hero`, `.gl-band`
and the rest are built, why the readability wash is measured per image rather than guessed, and
the pseudo-element collisions that once silently killed three effects at once. Read it before
changing anything in `runtime/`.

## The scroll is the story

Measured across 29 instrumented sites: **73% of all beat transitions are ADVANCE→ADVANCE. 16 of 29
pages are pure ordinary flow.** Apple's AirPods page is 95.4% ADVANCE with one 1.4vh pin.

**Build excellent ordinary flow, then interrupt it two or three times.** Open in flow (28/29 do).
Release pins fast (median 0.8vh; 82% under 2vh). Exit the mechanism before the end (26/29).
One axis. **24 of 29 use no scroll library — Apple uses zero.** Full detail and the traps:
`references/01-scroll-score.md`.

**Budget counts ideas. Coverage counts reach.** One reveal on forty headings is one effect, not
forty. **A rescue is not a ritual** — a gradient hero, a duotone, a texture ground are each what you
do when the honest option failed, and each becomes slop the moment it becomes a default.

## Audit — run it, do not read it

```bash
p1 audit          # grade your output
~/.claude/skills/phase-one/scripts/p1 audit "" diagnose   # or: p1 audit <their-url> diagnose      # read THEIR site at STEP 0
```

Fix every FAIL and re-run. **If you find a bug, fix it — do not report it.** Then re-open the actual
card for every technique you used: memory of a rule is not application of a rule.

## Hard stops

Never invent a fact · never describe an unreachable source as read · never ask a design question ·
never ship `LocalBusiness` JSON-LD · **never put a visible disclaimer, badge or watermark on the page** — provenance lives in the HTML comment manifest, never on the artwork · never take the scroll away from the
user (1.0× wheel fidelity, PageDown must work) · never let JS-off blank the page — content is the
base state and JS subtracts from it.

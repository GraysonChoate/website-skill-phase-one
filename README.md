# Phase One

A Claude Code skill that turns a small business's web address into a single-page
website concept good enough to put in front of them — in about twenty minutes.

Everything on the page is real: their own photographs, their own words, their own
colours, pulled from their site and their Instagram. Nothing is generated.

---

## Install

The skill has to live in Claude Code's skills folder, and the folder name matters —
it must be `phase-one`, even though this repo is named differently:

```bash
git clone https://github.com/GraysonChoate/website-skill-phase-one.git ~/.claude/skills/phase-one
```

Then check the machine has what it needs. This prints `READY`, or the exact command
to fix whatever is missing:

```bash
bash ~/.claude/skills/phase-one/scripts/preflight.sh
```

## Update

Whenever there is a new version:

```bash
cd ~/.claude/skills/phase-one && git pull
```

That is the whole update. No files to hand around.

## Run a build

Start Claude Code (`claude`), then type this **to Claude** — not to the terminal:

```
IMPLEMENT PHASE ONE - https://theirwebsite.com
```

It asks two short questions early on. After that it works for about twenty minutes
without needing you.

Some businesses take longer, and it is always the same reason: **photographs**.
Nothing is generated, so every picture has to be found and made good enough to fill
a screen. A business with a decent Instagram is quick. A business whose site photos
are tiny, or whose Instagram is mostly flyers and opening-hours cards, takes longer
because the search has to go wider.

---

## What to judge

Five things. Everything else is a maintenance problem, not yours.

1. **The opening photograph is the most recognisable thing about them** — their sign,
   their shopfront, their room. A close-up of a shelf is a miss.
2. **The scroll feels like it is taking you somewhere** — continuous movement, not a
   series of things fading in.
3. **No screen is mostly empty.** One deliberate quiet screen is good; a blank field
   with a small line of type adrift in it is not.
4. **Every photograph looks like this business** — not stock, not a scanned flyer, not
   a handwritten sign blown up to fill half a screen.
5. **Words on top of photographs are easy to read.** If you have to work at it at all,
   it fails.

Send back the link, roughly how long it took, whether that business had good
photographs to work from, and a screenshot of anything that looked wrong.

Do not repair a broken page by hand — a broken page is useful evidence, a repaired
one is not.

---

## For anyone working on the skill itself

```bash
p1=~/.claude/skills/phase-one/scripts/p1

$p1 selftest        # check the skill has not broken itself — run this after any edit
$p1 kit             # spec format, section types, runtime classes, motion hooks
$p1 cards           # all 71 effect cards, one line each
$p1 card IMG-03     # one card, with its working code and its guards
$p1 check 54        # what a failing audit check actually means
```

Two things worth knowing before changing anything:

**Rules must be tools, not prose.** Every rule written as a sentence has eventually
been ignored under time pressure; every rule a script refuses to skip has held. This
is not a discipline problem — prohibitions measurably decay as an agent's context
grows, while requirements persist. When a build ships a defect, find the tool that
could have refused it rather than adding another warning to a chapter.

**Run `p1 selftest` after every edit.** An apostrophe typed into a *comment* inside
`run-audit.sh` has silently killed the entire audit four separate times. `bash -n`
passes; the only symptom is suspiciously few failures.

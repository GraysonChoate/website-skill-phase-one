#!/usr/bin/env python3
"""
selftest — check the skill has not broken itself.

The most expensive failure in this system is not a bad page; it is a broken tool,
because every build afterwards inherits it. Two that actually happened:

  · Four separate times an apostrophe typed into a COMMENT inside run-audit.sh
    terminated the single-quoted node script and the entire audit stopped running.
    `bash -n` passed every time, so the damage was invisible until a build reported
    suspiciously few failures.

  · A pseudo-element collision in gl.css meant the readability scrim never painted
    on any hero the kit built, while both contrast checks agreed the page was fine.

Run it after touching anything in the skill, and before trusting an audit result.
"""
import ast, glob, os, re, subprocess, sys

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(SKILL, "scripts")
ok = True


def say(good, label, detail=""):
    global ok
    if not good:
        ok = False
    print(f"  {'ok  ' if good else 'FAIL'}  {label:34} {detail}")


# ---- python ---------------------------------------------------------------
bad = []
for f in sorted(glob.glob(f"{S}/*.py")):
    try:
        ast.parse(open(f).read())
    except SyntaxError as e:
        bad.append(f"{os.path.basename(f)}:{e.lineno}")
say(not bad, "python scripts parse",
    f"{len(glob.glob(f'{S}/*.py'))} files" if not bad else ", ".join(bad))

# ---- javascript -----------------------------------------------------------
for rel in ("runtime/gl.js", "scripts/floors.js"):
    p = os.path.join(SKILL, rel)
    r = subprocess.run(["node", "--check", p], capture_output=True, text=True)
    say(r.returncode == 0, f"{os.path.basename(rel)} parses",
        "" if r.returncode == 0 else r.stderr.strip().splitlines()[-1][:60])

# ---- shell ----------------------------------------------------------------
for name in ("run-audit.sh", "p1", "preflight.sh"):
    p = os.path.join(S, name)
    if not os.path.exists(p):
        continue
    r = subprocess.run(["bash", "-n", p], capture_output=True, text=True)
    say(r.returncode == 0, f"{name} parses",
        "" if r.returncode == 0 else r.stderr.strip()[:60])

# ---- THE APOSTROPHE TRAP --------------------------------------------------
# run-audit.sh passes its whole checker to node inside a single-quoted argument.
# One apostrophe anywhere in there — including in prose a human wrote for a human —
# closes the quote and silently truncates the script.
q = chr(39)
src = open(os.path.join(S, "run-audit.sh")).read()
try:
    a = src.index("node -e " + q)
    b = src.index(q + ' "$T"', a)
    n = src[a + 9:b].count(q)
    where = ""
    if n:
        seg = src[a + 9:b]
        line = seg[:seg.index(q)].count("\n") + src[:a].count("\n") + 1
        where = f"first at run-audit.sh:{line}"
    say(n == 0, "no apostrophe inside node script", where or "clean")
except ValueError:
    say(False, "no apostrophe inside node script", "could not locate the node block")

# ---- css ------------------------------------------------------------------
css = open(os.path.join(SKILL, "runtime", "gl.css")).read()
stripped = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
o, c = stripped.count("{"), stripped.count("}")
say(o == c, "gl.css braces balanced", f"{o} open / {c} close")

# ---- pseudo-element collisions --------------------------------------------
# Two classes that land on the same element and paint the same pseudo: one wins
# silently. This is how the scrim went missing from every hero the kit built.
own = {}
for sel, pe in re.findall(r'([.\w\-\[\]="\' >,:()]+)::(before|after)\s*\{', css):
    for one in sel.split(","):
        one = one.strip().lstrip(".").split(":")[0].split(" ")[-1].lstrip(".")
        if one.startswith("gl-"):
            own.setdefault(one, set()).add(pe)
COMBOS = [("gl-hero", "gl-lume"), ("gl-hero", "gl-grain"), ("gl-hero", "gl-tex"),
          ("gl-band", "gl-grain"), ("gl-band", "gl-lume"), ("gl-s", "gl-tex"),
          ("gl-s", "gl-seam"), ("gl-quiet", "gl-tex"), ("gl-hold", "gl-grain"),
          ("gl-duo", "gl-lume"), ("gl-hero", "gl-rescue")]
clash = [f"{a}+{b}::{'/'.join(sorted(own.get(a, set()) & own.get(b, set())))}"
         for a, b in COMBOS if own.get(a, set()) & own.get(b, set())]
say(not clash, "no pseudo-element collisions", ", ".join(clash) or "checked 11 pairs")

# ---- reachability ---------------------------------------------------------
skillmd = open(os.path.join(SKILL, "SKILL.md")).read()
linked = set(re.findall(r"references/([\w-]+\.md)", skillmd))
exist = {os.path.basename(f) for f in glob.glob(f"{SKILL}/references/*.md")}
orphan = exist - linked
say(not orphan, "every chapter reachable from SKILL.md", ", ".join(sorted(orphan)) or f"{len(exist)} chapters")

print()
print("  SELFTEST PASS" if ok else "  SELFTEST FAILED — fix this before building anything")
sys.exit(0 if ok else 1)

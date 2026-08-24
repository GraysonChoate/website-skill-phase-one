#!/usr/bin/env bash
# preflight — run this ONCE on a new machine before the first build.
# It checks everything the skill needs and prints the exact command to fix
# anything missing. A tester should never have to read a dependency list.
echo ""
echo "  PHASE ONE — PREFLIGHT"
echo "  ---------------------"
ok=1
fix=()

say() { printf "  %-28s %s\n" "$1" "$2"; }

# --- python + the two libraries the image pipeline needs -------------------
if command -v python3 >/dev/null 2>&1; then
  say "python3" "$(python3 -V 2>&1 | awk '{print $2}')"
  miss=()
  for mod in PIL numpy; do
    python3 -c "import $mod" >/dev/null 2>&1 || miss+=("$mod")
  done
  if [ ${#miss[@]} -eq 0 ]; then
    say "  image libraries" "all present"
  else
    say "  image libraries" "MISSING: ${miss[*]}"
    pkgs=$(printf '%s\n' "${miss[@]}" | sed 's/^PIL$/pillow/' | tr '\n' ' ')
    fix+=("pip3 install $pkgs")
    ok=0
  fi
else
  say "python3" "NOT FOUND"
  fix+=("Install Python 3 from https://www.python.org/downloads/")
  ok=0
fi

# --- node, used only by the audit ------------------------------------------
if command -v node >/dev/null 2>&1; then
  say "node" "$(node -v)"
else
  say "node" "NOT FOUND"
  fix+=("Install Node from https://nodejs.org  (the LTS button)")
  ok=0
fi

# --- a browser for the audit to drive --------------------------------------
CH="$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/* 2>/dev/null | head -1)"
[ -z "$CH" ] && [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] \
  && CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ -n "$CH" ]; then
  say "browser for the audit" "found"
else
  say "browser for the audit" "NOT FOUND"
  fix+=("Install Google Chrome from https://www.google.com/chrome/")
  ok=0
fi

# --- the skill's own files --------------------------------------------------
S="$(cd "$(dirname "$0")/.." && pwd)"
n_ref=$(ls "$S"/references/*.md 2>/dev/null | wc -l | tr -d ' ')
n_scr=$(ls "$S"/scripts/*     2>/dev/null | wc -l | tr -d ' ')
if [ "$n_ref" -ge 15 ] && [ "$n_scr" -ge 14 ]; then
  say "skill files" "$n_ref chapters, $n_scr scripts"
else
  say "skill files" "INCOMPLETE ($n_ref chapters, $n_scr scripts)"
  fix+=("Re-extract the package — some files did not unpack")
  ok=0
fi
grep -m1 '^SKILL VERSION' "$S/SKILL.md" 2>/dev/null | sed 's/^/  /'

echo ""
if [ $ok -eq 1 ]; then
  echo "  READY. Start a build by typing this to Claude Code:"
  echo ""
  echo "      IMPLEMENT PHASE ONE - https://theirwebsite.com"
  echo ""
else
  echo "  NOT READY. Run these, then run preflight again:"
  echo ""
  for f in "${fix[@]}"; do echo "      $f"; done
  echo ""
fi
exit $(( 1 - ok ))

#!/usr/bin/env python3
"""Read the effects chapter and answer questions about one card, so nobody has to
   open a 2,600-line file. 71 cards with working code lived in there and two builds
   in a row never opened it; the chapter is not the problem, the door is."""
import re, sys, os

CH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "references", "07-effects.md")
FAMILY = {"AMB":"ambient","DEP":"depth","IMG":"image","PLT":"plate","REA":"reactive",
          "REV":"reveal","TYP":"type","MAT":"material","SVG":"svg","VID":"video",
          "FRM":"frame","ACC":"accessibility","TXP":"text-plate","VFA":"video-fallback",
          "GL":"guidance","SYS":"system"}

def parse():
    lines = open(CH).read().splitlines()
    cards, cur, buf = {}, None, []
    for L in lines:
        m = re.search(r'\b([A-Z]{2,6}-\d{2})\b', L)
        if m and (L.startswith("#") or L.startswith("**") or re.match(r'^\s*[·•-]', L) or len(L) < 120):
            if cur: cards.setdefault(cur, []).extend(buf)
            cur, buf = m.group(1), [L]
            continue
        if cur: buf.append(L)
    if cur: cards.setdefault(cur, []).extend(buf)
    return cards

def title_of(block):
    for L in block[:4]:
        t = re.sub(r'^[#*\s·•-]+', '', L)
        t = re.sub(r'\b[A-Z]{2,6}-\d{2}\b', '', t).strip(" —·-–:*")
        if len(t) > 3: return t[:74]
    return ""

def main(a):
    cards = parse()
    if not a or a[0] in ("-h","--help"):
        print("  p1 cards [family]     list every card\n  p1 card  <ID>         show one card and its code"); return
    if a[0] == "list":
        fam = a[1].upper() if len(a) > 1 else None
        for cid in sorted(cards):
            f = cid.split("-")[0]
            if fam and f != fam: continue
            print(f"  {cid:8} {FAMILY.get(f,''):14} {title_of(cards[cid])}")
        print(f"\n  {len(cards)} cards. Show one with:  p1 card <ID>")
        return
    cid = a[0].upper()
    if cid not in cards:
        near = [c for c in cards if c.startswith(cid.split("-")[0])]
        print(f"  no card {cid}." + (f" Try: {' '.join(near[:8])}" if near else "")); return
    print(f"\n  {cid} — {title_of(cards[cid])}\n")
    print("\n".join("  " + l for l in cards[cid]))

main(sys.argv[1:])

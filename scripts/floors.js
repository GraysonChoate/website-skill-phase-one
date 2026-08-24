((MODE = 'audit') => {
  // MODE 'audit'    — grading OUR concept output. Every check runs.
  // MODE 'diagnose' — reading THEIR live site in STEP 0. Findings are about them,
  //                   and the three output-only checks are skipped because a real
  //                   business SHOULD assert its own identity and may run pixels.
  const AUDIT = MODE === 'audit';
  const F = [], W = [];
  // WHERE, not just what. Measured: builds spend 28-47% of every run grepping their own
  // files to locate what a failure refers to, because the message names a symptom and not
  // a place. `where(el)` turns "text squeezed" into "in <section id=locations>, near
  // '911 W. Jefferson'" — one open instead of a hunt.
  const where = (el) => {
    if (!el || !el.closest) return '';
    const sec = el.closest('section,header,footer,main>div');
    const id  = sec ? (sec.id || (sec.className||'').toString().trim().split(/\s+/)[0] || sec.tagName.toLowerCase()) : '';
    const txt = (el.textContent || el.getAttribute?.('alt') || '').trim().replace(/\s+/g,' ').slice(0, 26);
    const bits = [];
    if (id)  bits.push(`section "${id}"`);
    if (txt) bits.push(`near "${txt}"`);
    if (!bits.length && el.tagName) bits.push(`<${el.tagName.toLowerCase()}>`);
    return bits.length ? `  →  ${bits.join(', ')}` : '';
  };
  const ok     = (id, c, m, el) => c ? null : F.push(`${id} · ${m}${where(el)}`);
  const warnIf = (id, c, m) => c ? null : W.push(`${id} · ${m}`);
  const warn = (id, m)    => W.push(`${id} · ${m}`);
  const $$ = s => [...document.querySelectorAll(s)];
  const cs = e => getComputedStyle(e);
  const vis = e => e.offsetHeight > 0 && e.offsetWidth > 0;

  // Resolve ANY css colour through a 1x1 canvas. getComputedStyle returns oklch()/color-mix()
  // verbatim in modern engines, and the old parser did match(/[\d.]+/) then /255 — so
  // oklch(0.62 0.09 62) became 0.62/255 and produced garbage. A real page reported 173
  // contrast failures that were mostly phantom, and the build spent turns chasing them.
  const __cx = (() => { try { const c = document.createElement('canvas');
    c.width = c.height = 1; return c.getContext('2d', { willReadFrequently: true }); } catch { return null; } })();
  const __cache = new Map();
  const toRGB = c => {
    if (!c) return null;
    if (__cache.has(c)) return __cache.get(c);
    let out = null;
    const plain = /^rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(c);
    if (plain) out = [+plain[1], +plain[2], +plain[3]];
    else if (__cx) {
      try {
        __cx.clearRect(0, 0, 1, 1);
        __cx.fillStyle = '#000';           // reset so an invalid string cannot silently persist
        __cx.fillStyle = c;
        __cx.fillRect(0, 0, 1, 1);
        const d = __cx.getImageData(0, 0, 1, 1).data;
        out = [d[0], d[1], d[2]];
      } catch { out = null; }
    }
    __cache.set(c, out);
    return out;
  };
  const lum = c => { const rgb = toRGB(c); if (!rgb) return null;
    const f = rgb.map(v => { v = v/255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; });
    return .2126*f[0] + .7152*f[1] + .0722*f[2]; };
  const TXT = document.body.innerText;
  // top-level comments sit OUTSIDE documentElement — the manifest lives there by design
  const PRE = [...document.childNodes].filter(n => n.nodeType === 8).map(n => n.nodeValue).join('\n');
  const SRC = PRE + '\n' + document.documentElement.outerHTML;
  const MAN = (SRC.match(/=== PHASE 1 MANIFEST[^\n]*\n[\s\S]*?\n={10,}/) || SRC.match(/=== PHASE 1 MANIFEST[\s\S]{200,6000}/) || [''])[0];

  /* ---------- 36 MOTION COVERAGE ---------- */
  const isContent = e => {
    const t = e.tagName;
    if (/^(H1|H2|H3|H4|P|LI|IMG|FIGURE|BLOCKQUOTE|BUTTON|HR|VIDEO)$/.test(t)) return true;
    const k = [...e.children];
    return /^(DIV|A|SPAN)$/.test(t) && k.length <= 4
      && (e.textContent || '').trim().length > 0
      && k.every(c => !/^(DIV|SECTION)$/.test(c.tagName));
  };
  const moves = e => {
    if (e.hasAttribute('data-rv') || e.hasAttribute('data-signature')) return true;
    if (e.style.getPropertyValue('--prox')) return true;
    const s = cs(e);
    if (s.animationName && s.animationName !== 'none') return true;
    if (s.transitionDuration && !/^0(\.001)?s$/.test(s.transitionDuration)) return true;
    return !!e.closest('[data-rv],[data-gl-reveal],[data-gl-split],[data-gl-parallax],[data-gl-push],[data-gl-wipe],[data-signature]');
  };
  const content = $$('body *').filter(vis).filter(isContent);
  const moved   = content.filter(moves);
  const cov     = moved.length / Math.max(1, content.length);
  ok('36', cov >= 0.40 && moved.length >= 60,
     `motion coverage ${moved.length}/${content.length} (${(cov*100).toFixed(0)}%) — floor 40% & 60`);

  /* ---------- 37 ANIMATED PROPERTY CEILING ---------- */
  const props = new Set();
  for (const e of $$('body *')) {
    const s = cs(e);
    if (s.transitionDuration && !/^0(\.001)?s$/.test(s.transitionDuration))
      s.transitionProperty.split(',').map(p => p.trim()).forEach(p => p && p !== 'none' && props.add(p));
  }
  for (const sh of [...document.styleSheets]) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    for (const r of rules || []) if (r.type === CSSRule.KEYFRAMES_RULE)
      for (const kf of r.cssRules) for (const p of kf.style) props.add(p);
  }
  props.delete('all');
  const norm = new Set([...props].map(p =>
    /transform|translate|scale|rotate/.test(p) ? 'transform' :
    /opacity|visibility/.test(p) ? 'opacity' :
    /filter|blur/.test(p) ? 'filter' :
    /clip|mask/.test(p) ? 'clip-path' : p));
  ok('37', norm.size <= 3, `${norm.size} animated properties (${[...norm].join(', ')}) — ceiling 3`);

  /* ---------- 38 EASING CEILING ---------- */
  const eases = new Set();
  for (const e of $$('body *')) {
    const s = cs(e);
    if (s.transitionDuration && !/^0(\.001)?s$/.test(s.transitionDuration))
      s.transitionTimingFunction.split(/,(?![^(]*\))/).forEach(f => eases.add(f.trim()));
    if (s.animationName !== 'none') eases.add(s.animationTimingFunction.trim());
  }
  eases.delete('ease'); // browser default on untransitioned elements
  ok('38', eases.size <= 2, `${eases.size} easing curves — ceiling 2 · ${[...eases].join(' | ').slice(0,120)}`);

  /* ---------- 38a MANIFEST PRESENT AND FILLED ---------- */
  if (AUDIT) {
    const blanks = (MAN.match(/_{4,}|\bTBD\b/g) || []).length;
    ok('38a', MAN.length > 400 && blanks === 0,
       MAN.length < 400 ? 'no manifest in output — the self-check cannot verify anything'
                        : `${blanks} unfilled field(s) in the manifest`);
  }

  /* ---------- 38c EVIDENCE FIELDS CARRY ARTIFACTS, NOT ASSERTIONS ---------- */
  if (AUDIT && MAN.length > 400) {
    const q = (MAN.match(/"[^"\n]{12,}"/g) || []).length;          // verbatim quoted strings
    const px = (MAN.match(/\b\d{3,4}\s?[x×]\s?\d{3,4}\b/g) || []).length;
    const hex = (MAN.match(/#[0-9a-f]{6}\b/gi) || []).length;
    const urls = (MAN.match(/https?:\/\/\S{8,}/g) || []).length;
    warnIf('38c', q >= 4 && hex >= 3 && urls >= 1,
       `manifest artifacts thin — verbatim quotes ${q}/4, sampled hexes ${hex}/3, urls ${urls}/1, pixel dims ${px}`
       + ' · these cannot exist unless the work was done');
  }

  /* ---------- 38d SIGNATURE IS TIED TO A REAL FACT ---------- */
  if (AUDIT && MAN.length > 400) {
    const m = MAN.match(/SIGNATURE[\s\S]{0,600}?(?:POINT AT IT[^:]*:|verbatim:)\s*([\s\S]{12,700}?)(?=\n\s*SUPPORTING|\n\s*AMBIENT)/i);
    const claim = m ? m[1].toLowerCase() : '';
    // reverse-fitted decoration: a particle/ember/spark layer justified by a SERVICE rather than
    // by an object in the frame. "standing in for" / "represents" / "evokes" are the tells.
    const fitted = /(particle|ember|spark|dust|bokeh|glitter)/.test(claim)
                && /(standing in for|stands in for|represent|evoke|symbol|nod to)/.test(claim);
    ok('38d', !!m && !fitted,
       !m ? 'SIGNATURE names no object in the frame — point at what is moving, or it is decoration'
          : 'SIGNATURE is a generic particle layer reverse-fitted to a fact — animate what is IN the shot, move the camera through it, or move the palette');
  }

  /* ---------- 38e COVERAGE NUMBERS MATCH THE DOM ---------- */
  if (AUDIT && MAN.length > 400) {
    const c = MAN.match(/TOTAL elements carrying motion:\s*(\d+)\s*\/\s*(\d+)/i);
    if (c) {
      const claimed = +c[1], drift = Math.abs(claimed - moved.length) / Math.max(1, moved.length);
      ok('38e', drift <= 0.25, `manifest claims ${claimed} animated elements; DOM has ${moved.length}`);
    } else warn('38e', 'COVERAGE total not stated in the manifest — count them, do not estimate');
  }

  /* ---------- 38b IMAGERY EVIDENCE IS REAL, NOT CLAIMED ---------- */
  if (AUDIT) {
    const ig   = /instagram[^\n]*@[\w.]{2,}|no account found/i.test(MAN);
    const alts = (MAN.match(/May be an? (?:image|graphic|photo)[^\n]{8,}/gi) || []).length;
    const terms= /search terms used[^\n]*[a-z]{4,}/i.test(MAN);
    const dims = (MAN.match(/\b\d{3,4}\s?[x×]\s?\d{3,4}\b/g) || []).length;
    const cm = MAN.match(/grid tells you[^\n]*\n?([\s\S]{0,300}?)(?=FACTS|3 google|\n\s*\d\s)/i);
    const culture = !!(cm && (cm[0] + cm[1]).replace(/\s+/g, ' ').trim().length >= 60);
    warnIf('38b', ig && terms && dims >= 1 && culture && (alts >= 3 || /no account found/i.test(MAN)),
       `imagery evidence thin — handle:${ig?'y':'n'} alt:${alts}/3 terms:${terms?'y':'n'} dims:${dims} cultureRead:${culture?'y':'n'}`
       + ' · a rung you did not work leaves no artifact');
  }

  /* ---------- 38f SIGNATURE/SUPPORTING/AMBIENT MUST BE REAL CARD IDS ---------- */
  if (AUDIT) {
    if (MAN.length <= 400) ok('73', false, 'no manifest — 38f/38g/38h cannot verify anything; write the manifest');
    const sig = /SIGNATURE[^\n]*\b[A-Z]{2,3}-\d{2}\b/.test(MAN);
    const sup2 = (MAN.match(/SUPPORTING[^\n]*/i)||[''])[0].match(/\b[A-Z]{2,3}-\d{2}\b/g) || [];
    const amb = /AMBIENT[^\n]*\b[A-Z]{2,3}-\d{2}\b/.test(MAN);
    warnIf('38f', sig && sup2.length >= 2 && amb,
       `effects not named by CARD-ID — signature:${sig?'y':'n'} supporting:${sup2.length}/2 ambient:${amb?'y':'n'}`
       + ' · you have 71 tested cards; hand-rolling motion is why the page reads under-cooked');
  }

  /* ---------- 38g REMOVED ----------
     Was: "use at least 8 distinct effect cards".
     DELETED, with cause. It pushed one build to apply IMG-03 duotone indiscriminately and
     grey out a restaurant hero, and another to bolt on techniques it did not need. Meanwhile
     the best page in the series named exactly TWO cards. Counting techniques does not measure
     design. What the page DOES is measured by 38m (technique families, read from the rendered
     DOM), motion, pin, settle and the imagery checks — all of which read pixels, not claims. */

  /* ---------- 38k THE MANIFEST MUST BE WRITTEN BY WHOEVER BUILT IT ---------- */
  // A delegated build reports completion instead of evidence. The manifest is the tell:
  // it comes back with the shape filled in and the artifacts missing.
  if (AUDIT && MAN.length > 400) {
    const blanks = (MAN.match(/_{4,}/g) || []).length;
    ok('38k', blanks <= 4,
       `${blanks} unfilled blanks left in the manifest — the manifest is the record of decisions `
       + 'you actually made, not a form. If you cannot fill a line, you skipped the step it records. '
       + '(Did you delegate the build? Do not — see SKILL.md.)');
  }

  /* ---------- 35a CATASTROPHIC LAYOUT BREAKAGE ---------- */
  // A real build shipped an <h1> 900px wide and 4851px TALL: 48 character-spans for a
  // letter-by-letter reveal, each wrapping onto its own line. Two full screens of vertical
  // letters where the hero should be. Forty-five checks passed it, because every one of them
  // measured a property rather than asking whether the thing was the right SHAPE.
  {
    const vh = innerHeight;
    const tall = $$('h1,h2,h3,p,blockquote,figcaption').filter(vis).filter(e => {
      const r = e.getBoundingClientRect();
      return r.height > vh * 1.15 && r.width < innerWidth * 0.9;
    });
    ok('35a', tall.length === 0,
       tall.map(e => `<${e.tagName.toLowerCase()}> "${(e.textContent||'').trim().slice(0,22)}" `
         + `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}px`).join(' · ')
       + ' — text taller than the viewport is a broken layout, not a design choice');
  }

  /* ---------- 35b SPLIT TEXT MUST STAY ON ITS LINE ---------- */
  // Character/word-split reveals are the most common source of 35a. The spans must be
  // inline-block and must not wrap: one glyph per line is always a bug.
  {
    const bad = $$('h1,h2,h3,.split,[class*=char],[class*=ch-]').filter(vis).filter(e => {
      const kids = [...e.querySelectorAll('span')].filter(k => (k.textContent||'').trim().length <= 2);
      if (kids.length < 6) return false;
      const tops = new Set(kids.slice(0, 24).map(k => Math.round(k.getBoundingClientRect().top)));
      return tops.size > kids.slice(0, 24).length * 0.6;   // most glyphs on their own line
    });
    ok('35b', bad.length === 0,
       `${bad.length} split-text element(s) wrapping one glyph per line — give the spans `
       + '`display:inline-block` and the wrapper `white-space:normal` with the LINE as the flex/block '
       + 'unit, not the character. Verify by screenshot, never by reading the CSS.');
  }

  /* ---------- 46b ODOMETER / CLIPPED GLYPH ARITHMETIC ---------- */
  // A shipped page had an 86px digit window holding glyphs that needed 93px, so the previous
  // and next digits were permanently visible inside it. Ghost digits on a beautiful page.
  {
    const wins = $$('*').filter(vis).filter(e => {
      if (cs(e).overflow !== 'hidden' && cs(e).overflowY !== 'hidden') return false;
      const r = e.getBoundingClientRect();
      if (r.height < 12 || r.height > 400) return false;
      const t = (e.textContent || '').replace(/\s/g, '');
      return /^[0-9]{6,}$/.test(t);            // a digit strip lives inside
    });
    const bad = wins.filter(e => {
      const cellH = e.clientHeight;
      const kids = [...e.querySelectorAll('span,div')].filter(k => /^[0-9]$/.test((k.textContent||'').trim()));
      if (!kids.length) return e.scrollHeight % Math.max(1, cellH) > 2;
      return kids.some(k => Math.abs(k.getBoundingClientRect().height - cellH) > 1.5);
    });
    ok('46b', bad.length === 0,
       `${bad.length} rolling-counter window(s) whose cell height does not match the glyph height — `
       + 'neighbouring digits bleed into the window. Use NUM-01b: one `--dh` in em, applied to the '
       + 'window height, the line-height, every cell AND the translate step. Then screenshot it.');
  }

  /* ---------- 38l NEVER INHERIT THE FLAW YOU DIAGNOSED ---------- */
  // A build wrote: "their hero deliberately withholds photography ... leaving 61 candid photos
  // and 24 teacher portraits unused" — and then shipped a hero with no photograph on a flat
  // field. It named the client's mistake and repeated it. The diagnosis is a COMMITMENT:
  // whatever you said was wrong is the thing your page must visibly fix, in the hero.
  if (AUDIT && MAN.length > 400) {
    const diag = (MAN.match(/DIAGNOS[EI]S([\s\S]{0,420}?)(?=\n[A-Z]{4,}|\n={5,})/i) || ['',''])[1].toLowerCase();
    const aboutImagery = /photo|imagery|image|picture|photograph/.test(diag);
    if (aboutImagery) {
      const firstScreen = $$('img,video,picture').filter(vis).filter(e => {
        const r = e.getBoundingClientRect();
        return r.top < innerHeight * 0.95 && r.width * r.height > innerWidth * innerHeight * 0.16;
      });
      ok('38l', firstScreen.length > 0,
         'your DIAGNOSIS says their photography is wasted or withheld — and your own hero has no '
         + 'photograph at any real scale. You named the flaw and reproduced it. The hero is where '
         + 'the diagnosis has to be visibly answered.');
    }
  }

  /* ---------- 71 NO VISIBLE DISCLAIMER, EVER ---------- */
  // A build pinned "CONCEPT STUDY - UNSOLICITED REDESIGN - NOT AFFILIATED WITH..." to the
  // corner of every screen, on top of the hero. This is a pitch mockup shown by a person who
  // is standing right there. Provenance goes in the HTML comment manifest, never on the artwork.
  {
    const RX = /(concept study|unsolicited|not affiliated|not endorsed|commissioned by|for demonstration|mockup only|proof of concept|no rights|placeholder site)/i;
    const bad = $$('*').filter(vis).filter(e => {
      if (e.children.length) return false;
      const t = (e.textContent || '').trim();
      return t.length > 6 && t.length < 400 && RX.test(t);
    });
    ok('71', bad.length === 0,
       `visible disclaimer on the page: "${bad.map(e=>(e.textContent||'').trim().slice(0,58)).join(' | ').slice(0,140)}" — `
       + 'delete it entirely. No badge, watermark, ribbon or corner label. Nothing is published and '
       + 'the intern says what it is out loud. Provenance belongs in the HTML comment manifest.');
  }

  /* ---------- 51b TIGHT LINE-HEIGHT CLIPS GLYPHS ---------- */
  // Display type at line-height < 1 has a line box SHORTER than its letters. Every reveal
  // wrapper has overflow:hidden, so the caps slice off the top and the descenders off the
  // bottom. A shipped page had a giant "22" cut off top and bottom, a clipped 'g' in
  // "Signature Plates" and a clipped 'y' in "Gallery" — all from this one cause.
  {
    const risky = $$('h1,h2,h3,h4,.n,[class*=display],[class*=title],[class*=num]').filter(vis).filter(e => {
      const c = cs(e), fs = parseFloat(c.fontSize);
      if (fs < 40) return false;
      const lh = parseFloat(c.lineHeight) || fs * 1.2;
      if (lh >= fs * 0.99) return false;
      const padT = parseFloat(c.paddingTop) || 0, padB = parseFloat(c.paddingBottom) || 0;
      const need = (fs - lh) / 2 + fs * 0.08;
      if (padT >= need * 0.7 && padB >= need) return false;      // compensated
      let n = e.parentElement;                                    // or nothing clips it
      while (n && n !== document.body) {
        const pc = cs(n);
        if (pc.overflow === 'hidden' || pc.overflowY === 'hidden' || pc.overflow === 'clip') return true;
        n = n.parentElement;
      }
      return false;
    });
    ok('51b', risky.length === 0,
       risky.slice(0,4).map(e => `"${(e.textContent||'').trim().slice(0,18)}" ${Math.round(parseFloat(cs(e).fontSize))}px lh${(parseFloat(cs(e).lineHeight)/parseFloat(cs(e).fontSize)).toFixed(2)}`).join(' · ')
       + ` (${risky.length} total) — line-height under 1 inside an overflow:hidden ancestor clips caps and descenders. `
       + 'Add padding-block ≈ (1−lh)/2 + .08em top, +.14em bottom. Then LOOK at the letters.');
  }

  /* ---------- 38n "NO BROWSER" REQUIRES EVIDENCE ---------- */
  // Browser tools are deferred. A build that reads its tool list, sees no browser and
  // gives up has abandoned the Google Images rung without trying. If the manifest claims
  // no browser, it must name the call that failed.
  if (AUDIT && MAN.length > 400) {
    const claims = /no browser|browser unavailable|browser not available|without a browser|class b/i.test(MAN);
    // Naming the FALLBACK is not evidence. preview_start is the one that works without
    // an extension, and a run that skipped it shipped a stock photo as a bookshop hero.
    const evidence = /preview_start/i.test(MAN);
    ok('38n', !claims || evidence,
       'the manifest says a browser was unavailable but names no call that failed — browser tools '
       + 'are DEFERRED. You have not exhausted the browser until you have called preview_start({url}) '
       + '— the IN-APP browser, which needs no Chrome extension — and it failed. The Chrome '
       + 'extension is the FALLBACK and is often not connected. See STEP 0.');
  }

  /* ---------- 51c SQUEEZED TEXT COLUMNS ---------- */
  // A shipped page put five testimonials in a flex row with no min-width. One rendered
  // 62px wide at 17px font: 16 lines, 5.7 characters per line. Technically present,
  // completely unreadable. Every measure of "is there text here" said yes.
  {
    const bad = $$('p,blockquote,li,figcaption,h1,h2,h3').filter(vis).filter(e => {
      if (e.children.length > 2) return false;
      const t = (e.textContent || '').trim();
      if (t.length < 25) return false;
      const r = e.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      const c = cs(e), fs = parseFloat(c.fontSize);
      // DISPLAY TYPE IS EXEMPT. A 72px headline breaking at 13 characters a line is
      // correct editorial typography. This rule is about BODY copy squeezed into a
      // column too narrow to read.
      if (fs >= 26) return false;
      const lh = parseFloat(c.lineHeight) || fs * 1.2;
      const lines = Math.round(r.height / lh);
      if (lines < 4) return false;
      return (t.length / lines) < 22;              // fewer than ~22 chars per line
    });
    ok('51c', bad.length === 0,
       bad.slice(0,3).map(e => {
         const r = e.getBoundingClientRect(), fs = parseFloat(cs(e).fontSize);
         const lh = parseFloat(cs(e).lineHeight) || fs*1.2;
         return `"${(e.textContent||'').trim().slice(0,20)}" ${Math.round(r.width)}px @${Math.round(fs)}px = ${((e.textContent||'').trim().length/Math.round(r.height/lh)).toFixed(1)} chars/line`;
       }).join(' · ')
       + ` (${bad.length} total) — text squeezed into columns too narrow to read. Give flex/grid `
       + 'children a min-width (about 22ch), or fewer columns. Readable body text needs 45-75 '
       + 'characters per line; under 22 is broken, not dense.', bad[0]);
  }

  /* ---------- 43b A BIG NUMBER IS NOT A SUBSTITUTE FOR AN IMAGE ---------- */
  // Shipped twice despite the doctrine being written in prose: a giant numeral alone on a
  // flat field, holding most of a screen, for a business whose culture is photographed
  // everywhere. Not negative space — an unfilled image slot.
  // A number band WITH imagery or real copy around it is fine. This targets the case where
  // the numeral IS the screen.
  {
    const vh = innerHeight, vw = innerWidth;
    const lonely = $$('section').filter(vis).filter(sec => {
      const r = sec.getBoundingClientRect();
      if (r.height < vh * 0.6 || r.width < vw * 0.6) return false;
      const big = [...sec.querySelectorAll('*')].filter(e => {
        if (e.children.length) return false;
        const t = (e.textContent || '').trim();
        if (!/^[\d.,:]{1,7}[a-zA-Z+%]{0,3}$/.test(t)) return false;
        return parseFloat(cs(e).fontSize) >= 90;         // genuinely display scale
      });
      if (!big.length) return false;
      const words = (sec.innerText || '').trim().split(/\s+/).filter(Boolean).length;
      if (words > 45) return false;                       // a rich band, not a bare number
      const ink = [...sec.querySelectorAll('img,video,picture')].filter(vis)
        .reduce((a, i) => { const b = i.getBoundingClientRect(); return a + Math.max(0,b.width) * Math.max(0,b.height); }, 0);
      return ink < r.width * r.height * 0.08;
    });
    ok('43b', lonely.length === 0,
       `${lonely.length} screen(s) given to a giant number on an empty ground with almost no imagery `
       + 'or copy — treat a large empty field as an UNFILLED IMAGE SLOT, not as negative space. Work '
       + 'the ladder for something that belongs there, or put a texture crop behind the numeral. '
       + 'NUM-01 is a band inside a composition, never a whole screen by itself.');
  }

  /* ---------- 72 NO SCROLL CUE ---------- */
  // A "SCROLL" label with a little line under the hero. Every template ships one. It tells
  // the viewer the page does not trust them to know what a mouse wheel is, and it is the
  // first thing on an otherwise beautiful hero.
  {
    const bad = $$('*').filter(vis).filter(e => {
      if (e.children.length) return false;
      const t = (e.textContent || '').trim();
      if (t.length > 22) return false;
      if (!/^(scroll|scroll down|scroll to explore|explore|discover more|swipe|↓|▼)$/i.test(t)) return false;
      return e.getBoundingClientRect().top < innerHeight * 1.3;
    });
    ok('72', bad.length === 0,
       `visible scroll cue: "${bad.map(e=>(e.textContent||'').trim()).join('", "')}" — delete it. `
       + 'Everyone knows how to scroll. It is template furniture and it is the first thing on your hero.');
  }

  /* ---------- 74 FAKE PARALLAX — SAME IMAGE STACKED ---------- */
  // A build admitted using one photo twice (blurred behind, sharp in front) to fake depth.
  // Two near-identical rectangles drifting a few px apart is not a depth cue. The mechanism
  // is right; the material has to be different too.
  {
    const stacks = $$('.gl-layers,[class*=parallax],[class*=depth]').filter(vis);
    const bad = stacks.filter(st => {
      const imgs = [...st.querySelectorAll('img')].filter(i => i.getBoundingClientRect().width > 80);
      if (imgs.length < 2) return false;
      const key = i => (i.currentSrc || i.src || '').slice(-160);   // tail of the data URI
      const uniq = new Set(imgs.map(key));
      return uniq.size < imgs.length;                                // the same source more than once
    });
    ok('74', bad.length === 0,
       `${bad.length} depth stack(s) built from the SAME image repeated — that is two identical `
       + 'rectangles drifting, not parallax. Use three different frames, two crops far enough apart '
       + 'to read as different pictures, or a cut-out foreground on a transparent PNG. Test: cover '
       + 'the middle plane — if the picture barely changes, you built one image, not three.');
  }

  /* ---------- 75 NO UPSCALED IMAGES ---------- */
  // A shipped hero was 384x131 pixels stretched to 513x321 - a 2.45x upscale - and the
  // operator's first words were "the hero image is blurry and unrecognisable". Nothing in
  // the suite measured resolution. An upscaled image is the single most obvious tell that
  // a page was assembled rather than designed.
  {
    let bad = $$('img').filter(vis).filter(i => {
      const r = i.getBoundingClientRect();
      if (r.width < 120 || r.height < 120) return false;
      if (!i.naturalWidth) return false;
      return Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight) > 1.5;
    });
    const badEls = bad.slice();
    bad = bad.map(i => {
      const r = i.getBoundingClientRect();
      const up = Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight);
      return `${i.naturalWidth}x${i.naturalHeight} shown at ${Math.round(r.width)}x${Math.round(r.height)} (${up.toFixed(1)}x)`;
    });
    ok('75', bad.length === 0,
       `${bad.length} image(s) upscaled past 1.5x and therefore visibly soft: ${bad.slice(0,3).join(' · ')}`
       + ' - go back up the ladder for a bigger original (the source page behind a search '
       + 'thumbnail almost always has one), or place it smaller. Never stretch a small image.', badEls[0]);
  }

  /* ---------- 76 THE HERO MUST BE A REAL PHOTOGRAPH AT REAL RESOLUTION ---------- */
  {
    const first = $$('img,video').filter(vis).filter(e => {
      const r = e.getBoundingClientRect();
      return r.top < innerHeight * 0.95 && r.width * r.height > innerWidth * innerHeight * 0.25;
    })[0];
    if (first && first.tagName === 'IMG' && first.naturalWidth) {
      ok('76', first.naturalWidth >= 1200,
         `the hero image is only ${first.naturalWidth}x${first.naturalHeight} native - a full-bleed `
         + 'hero needs 1400px or more or it reads as soft on a laptop. This is the first thing '
         + 'anyone sees. Work the ladder for the original, or lead with type instead (HERO-01).');
    }
  }

  /* ---------- 77 EFFECTS MUST WORK SCROLLING BACK UP ---------- */
  // People scroll back up on a page they like - that is the compliment. An operator did
  // exactly that on a page he had just praised and found the counters dead, because a
  // one-shot observer had called unobserve after firing.
  {
    const html = document.documentElement.outerHTML;
    const oneShot = [];
    if (/\.unobserve\s*\(/.test(html)) oneShot.push('unobserve()');
    if (/once\s*:\s*true/.test(html)) oneShot.push('{once:true}');
    if (/\bhasRun\b|\bhasFired\b|\bdidReveal\b|\bplayedOnce\b/.test(html)) oneShot.push('a latching flag');
    ok('77', oneShot.length === 0,
       `one-shot animation triggers found (${oneShot.join(', ')}) — these die on the way back up. `
       + 'Drive from POSITION so it reverses for free, or re-arm the trigger when the element '
       + 'leaves the viewport. Scroll your page down and all the way back up before you ship.');
  }

  /* ---------- 78 A TRANSPARENT MASTHEAD FAILS ON EVERY OTHER BACKGROUND ---------- */
  // A sticky bar with no background and near-black links: fine over pale wood at the top,
  // invisible over everything the page scrolls past. Give the bar its own ground.
  {
    const bar = $$('header,nav,div').filter(vis).find(e => {
      const c = cs(e), r = e.getBoundingClientRect();
      return (c.position === 'fixed' || c.position === 'sticky')
        && r.top <= 2 && r.height > 28 && r.height < 170 && r.width > innerWidth * 0.8;
    });
    if (bar) {
      const c = cs(bar);
      const hasGround = c.backgroundColor !== 'rgba(0, 0, 0, 0)'
        || (c.backdropFilter && c.backdropFilter !== 'none')
        || (c.backgroundImage && c.backgroundImage !== 'none');
      ok('78', hasGround,
         'the sticky masthead has no background and no backdrop-filter — its text is legible '
         + 'over whatever happens to be behind it at the top of the page and illegible over '
         + 'everything else the page scrolls past. Give it a ground (the kit does this with '
         + '.gl-nav: a colour-mixed background plus backdrop-filter).');
    }
  }

  /* ---------- 38m TECHNIQUE BREADTH — MEASURED IN THE DOM, NOT CLAIMED ---------- */
  // 38f/38g read the manifest. A build that skips the manifest skips those checks.
  // This one counts real mechanisms in the rendered page and cannot be skipped.
  {
    const html = document.documentElement.outerHTML;
    const all = $$('*').slice(0, 4000);
    const anyStyle = (fn) => all.some(e => { try { return fn(cs(e), e); } catch { return false; } });
    const fam = {
      'scroll-timeline': anyStyle(c => c.animationTimeline && !/^(auto|none)$/.test(c.animationTimeline)),
      'sticky':          anyStyle(c => c.position === 'sticky'),
      'transform-3d':    anyStyle(c => /matrix3d|perspective|rotate[XY]|translateZ/.test(c.transform) || (c.perspective && c.perspective !== 'none')),
      'clip/mask':       anyStyle(c => (c.clipPath && c.clipPath !== 'none') || (c.maskImage && c.maskImage !== 'none') || (c.webkitMaskImage && c.webkitMaskImage !== 'none')),
      'blend':           anyStyle(c => c.mixBlendMode && c.mixBlendMode !== 'normal'),
      'svg-filter':      /feTurbulence|feDisplacementMap|feDiffuseLighting|feSpecularLighting|feComponentTransfer/.test(html),
      'gradient-ground': anyStyle(c => /gradient/.test(c.backgroundImage)),
      'pointer-driven':  /pointermove|mousemove/.test(html) && /setProperty\(\s*['"]--/.test(html),
      'typo-motion':     /letter-spacing|letterSpacing|font-variation-settings/.test(html) && /@keyframes|animation-timeline|transition/.test(html),
      'registered-prop': /@property/.test(html),
      'keyframes':       (html.match(/@keyframes/g) || []).length >= 3,
      'video/canvas':    !!document.querySelector('video,canvas'),
      'texture':         /feTurbulence|noise|grain|url\(#/.test(html),
      'scroll-scrub':    /scroll\(\)|view\(\)|scrollY|IntersectionObserver/.test(html) && /requestAnimationFrame/.test(html)
    };
    const have = Object.keys(fam).filter(k => fam[k]);
    const missing = Object.keys(fam).filter(k => !fam[k]);
    ok('38m', have.length >= 8,
       `only ${have.length}/14 technique families present in the BUILT page — have: ${have.join(' ')} · missing: ${missing.join(' ')}`
       + ' · you have 71 tested cards and a whole effects library; a page using three of them reads under-cooked');
  }

  /* ---------- 38j THE POINTER IS AN INSTRUMENT ---------- */
  // The intern is on a laptop with a trackpad. The cursor is a second axis of control,
  // free and always present. It must never be load-bearing (iPad has none) — but a page
  // that ignores it entirely leaves half the interaction on the table.
  {
    const html = document.documentElement.outerHTML;
    const listens = /addEventListener\(\s*['"](?:pointermove|mousemove)/.test(html);
    const drives  = /setProperty\(\s*['"]--/.test(html);
    const uses    = /var\(\s*--(?:mx|my|px|py|pointer|cursor|mouse)/i.test(html);
    ok('38j', listens && drives && uses,
       `pointer not wired as an instrument — listener:${listens?'y':'n'} sets-custom-prop:${drives?'y':'n'} consumed-in-css:${uses?'y':'n'}`
       + ' · sweep a radiance, warm a gradient, shift a parallax, light a mask — additive only, never load-bearing');
  }

  /* ---------- 38h TREATMENT SLATE — texture, radiance, hero, logo ---------- */
  if (AUDIT && MAN.length > 400) {
    const T = (MAN.match(/TREATMENT[\s\S]{0,700}?(?=\nCOVERAGE|\nCOPY|\n={5,})/i) || [''])[0];
    const filled = k => new RegExp(k + "\\s*[:_]*\\s*([^\\n·]{4,})", 'i').test(T)
                     && !new RegExp(k + "\\s*[:_]*\\s*_{3,}", 'i').test(T);
    const slots = ['hero image','grounds','plates','logo','display type','micro-labels','controls','radiance'];
    const missing = slots.filter(k => !filled(k));
    // "none" is a legitimate answer ONLY with a stated reason
    const bareNone = (T.match(/\b(?:radiance|grounds|plates|logo\/?mark|hero image)\s*[:·-]?\s*none\b(?!\s*[—,-]?\s*\w)/gi) || []);
    const flatBands = /grounds[^\n]*\b(flat|solid|none)\b/i.test(T) && !/MAT-\d\d|gradient|texture|grain|PLT-\d\d/i.test(T);
    warnIf('38h', T.length > 80 && missing.length === 0 && bareNone.length === 0 && !flatBands,
       T.length < 80 ? 'no TREATMENT slate — a still photo with type on it is a wasted hero'
       : missing.length ? `treatment slots blank: ${missing.join(' · ')}`
       : bareNone.length ? `"${bareNone[0].trim()}" declared with no reason — say why, or give it a card`
       : 'every ground is flat — no MAT/PLT texture or gradient anywhere. Grounds carry the register');
  }

  /* ---------- 38i SECTION GROUNDS ---------- */
  // A ground painted on ::before counts. .gl-tex does exactly that, and an earlier version of
  // this check reported "18/18 flat fills" on a page whose grounds were all rendering.
  const groundOf = (e) => {
    const own = cs(e).backgroundImage;
    if (own && own !== 'none') return own;
    for (const w of ['::before', '::after']) {
      const pb = getComputedStyle(e, w);
      if (pb.content && pb.content !== 'none' && pb.backgroundImage && pb.backgroundImage !== 'none')
        return pb.backgroundImage;
    }
    return 'none';
  };

  if (AUDIT) {
    const grounds = $$('section,header,footer,main>div').filter(vis);
    // AMPLITUDE, not presence. A build admitted adding radial washes "late, specifically to
    // clear the flat-ground audit check" — subtle enough to do no emotional work. A gradient
    // whose stops are nearly the same colour is a flat fill wearing a costume.
    const stopSpread = (bg) => {
      const cols = bg.match(/(?:rgba?|oklch|oklab|lab|hsl)\([^)]*\)|#[0-9a-f]{3,8}/gi) || [];
      const L = cols.map(c => lum(c)).filter(v => v != null);
      if (L.length < 2) return 0;
      return Math.max(...L) - Math.min(...L);
    };
    const treated = grounds.filter(e => {
      const st = cs(e);
      const g = groundOf(e);
      if (/gradient|url\(/.test(g) && stopSpread(g) >= 0.012) return true;
      if (st.filter !== 'none' || st.mixBlendMode !== 'normal') return true;
      return [...e.children].some(c => {
        const k = cs(c);
        return /gradient|url\(/.test(k.backgroundImage) || k.mixBlendMode !== 'normal';
      });
    });
    const flat = grounds.length - treated.length;
    ok('38i', grounds.length === 0 || flat <= 2,
       `${flat}/${grounds.length} section grounds are flat fills — texture, gradient or light on at most 2`);
  }

  /* ---------- 39 DECLARED IDS PRESENT ---------- */
  const declared = [...MAN.matchAll(/\b([A-Z]{2,3}-\d{2})\b/g)].map(m => m[1]);
  if (!AUDIT) { /* manifest is ours, not theirs */ }
  else if (declared.length) {
    const missing = declared.filter(id => !SRC.includes(id));
    ok('39', missing.length === 0, `manifest declares ${declared.join(', ')} — missing from output: ${missing.join(', ')}`);
  } else if (AUDIT) warn('39', MAN.length > 400
    ? 'manifest present but declares no CARD-IDs — see 38f/38g'
    : 'no manifest in output — the self-check cannot verify anything');

  /* ---------- 40 HEADING REVEAL AMPLITUDE ---------- */
  const hSig = $$('h1,h2,h3').filter(vis).map(h => {
    const s = cs(h);
    return `${h.getAttribute('data-rv')||h.getAttribute('data-gl-reveal')||h.getAttribute('data-gl-split')||''}|${s.transitionDuration}|${s.animationName}|${s.transform}`;
  });
  const dupes = hSig.length - new Set(hSig).size;
  ok('40', hSig.length <= 1 || new Set(hSig).size >= 2,
     `${hSig.length} headings share ${new Set(hSig).size} distinct treatments (${dupes} duplicates) — CHO 00 wants descending amplitude`);

  /* ---------- 41 NO INERT SECTION ---------- */
  const inert = $$('section').filter(vis).filter(sec =>
    ![...sec.querySelectorAll('*')].some(e =>
      moves(e) || cs(e).mixBlendMode !== 'normal' ||
      /gradient|url\(/.test(cs(e).backgroundImage) || cs(e).filter !== 'none'));
  ok('41', inert.length === 0, `${inert.length} wholly inert section(s): ${inert.map(s=>s.id||s.className).join(', ')}`);

  /* ---------- 42 REDUCED MOTION ---------- */
  let rm = false;
  for (const sh of [...document.styleSheets]) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    for (const r of rules || []) if (r.type === CSSRule.MEDIA_RULE && /prefers-reduced-motion/.test(r.conditionText)) rm = true;
  }
  ok('42', rm, 'no @media (prefers-reduced-motion:reduce) block');

  /* ---------- 43 IMAGE AREA FLOOR ---------- */
  const pageA = document.body.scrollWidth * document.body.scrollHeight;
  let imgA = 0;
  for (const e of $$('img,video,picture,svg').filter(vis)) { const r = e.getBoundingClientRect(); imgA += r.width * r.height; }
  for (const e of $$('body *').filter(vis))
    if (/url\(/.test(cs(e).backgroundImage)) { const r = e.getBoundingClientRect(); imgA += r.width * r.height; }
  const imgPct = imgA / Math.max(1, pageA);
  ok('43', imgPct >= 0.40, `rendered image area ${(imgPct*100).toFixed(0)}% — floor 40% for food/place/people verticals`);

  /* ---------- 44 ASPECT RATIO DECLARED ---------- */
  const noRatio = $$('img').filter(vis).filter(i =>
    cs(i).aspectRatio === 'auto' && !(i.getAttribute('width') && i.getAttribute('height')));
  ok('44', noRatio.length === 0, `${noRatio.length} img without aspect-ratio or width+height (CLS risk)`);

  /* ---------- 45 NO FILENAME ALT ---------- */
  const badAlt = $$('img').filter(i =>
    /^(img|dsc|photo|screenshot|adobestock|shutterstock|unsplash|getty|_b4a)[-_ ]?\d|\.(jpe?g|png|webp)$/i.test(i.alt||''));
  ok('45', badAlt.length === 0, `${badAlt.length} images alt'd with a filename or stock id`);

  /* ---------- 47 PHOTOGRAPHY THRESHOLD ---------- */
  const photos = $$('img').filter(i => i.naturalWidth >= 400 && vis(i));
  let blownWorst = 0, satWorst = 0, measured = 0;
  for (const im of photos.slice(0, 8)) {
    try {
      const c = document.createElement('canvas'); c.width = 80; c.height = 80;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0, 80, 80);
      const d = x.getImageData(0, 0, 80, 80).data;
      let blown = 0, sat = 0, n = 0;
      for (let k = 0; k < d.length; k += 4) {
        const r = d[k], g = d[k+1], b = d[k+2], mx = Math.max(r,g,b), mn = Math.min(r,g,b);
        if (mx >= 250) blown++;
        sat += mx ? (mx - mn) / mx : 0; n++;
      }
      measured++;
      blownWorst = Math.max(blownWorst, blown / n);
      satWorst = Math.max(satWorst, sat / n);
    } catch { /* cross-origin — skip */ }
  }
  if (measured) {
    ok('47', blownWorst < 0.03 && satWorst < 0.45,
       `worst photo: blown highlights ${(blownWorst*100).toFixed(1)}% (max 3%), saturation ${satWorst.toFixed(2)} (max .45)`);
  } else if (photos.length) warn('47', `${photos.length} photos present, none readable (cross-origin) — measure externally`);

  /* ---------- 48a EVERY NAMED SLOT HAS ITS OWN IMAGE ---------- */
  // A heading that names a specific thing needs a photograph OF that thing. Their site having
  // 61 images does not fill a "coffee ceremony" slot.
  {
    const NAMED = /\b(ceremony|ritual|festival|process|roast|kiln|forge|harvest|garden|kitchen|chair|studio|workshop|team|founder|owner|family)\b/i;
    const bare = $$('section').filter(vis).filter(sec => {
      const h = sec.querySelector('h1,h2,h3');
      if (!h || !NAMED.test(h.textContent || '')) return false;
      return ![...sec.querySelectorAll('img,video')].some(i => {
        const r = i.getBoundingClientRect(); return r.width > 160 && r.height > 160;
      });
    });
    ok('48a', bare.length === 0,
       `${bare.length} section(s) name a specific thing but show no image of it: `
       + bare.map(x => (x.querySelector('h1,h2,h3').textContent || '').trim().slice(0, 34)).join(' · ')
       + ' · work the imagery ladder PER SLOT, not per page');
  }

  /* ---------- 48b DESATURATION: FORBIDDEN ON FOOD, DECLARED ELSEWHERE ---------- */
  // Measured on the RENDERED element, not the source file.
  // Food/drink: never muted, at any scroll position, no exceptions.
  // Anything else: a muted or vintage grade is legitimate ONLY if it is (a) page-wide
  // consistent and (b) declared in the manifest as a brand decision. A per-image mute is
  // a build hiding a weak photo, which is never allowed.
  {
    const txt = (document.body.innerText || '').toLowerCase().slice(0, 40000);
    const FOOD = /\b(menu|dish|dishes|entree|appetiz|dessert|cuisine|restaurant|cafe|caf\u00e9|bakery|coffee|espresso|taco|pizza|kitchen|chef|brunch|breakfast|lunch|dinner|plate|flavou?r|recipe|ingredient|bar|cocktail|brewery|deli|food)\b/;
    const isFood = FOOD.test(txt);
    const gradeOf = (e) => {
      let f = cs(e).filter, n = e.parentElement;
      while (n && n !== document.body && (f === 'none' || !f)) { f = cs(n).filter; n = n.parentElement; }
      return f || 'none';
    };
    const mutedness = (f) => {
      if (!f || f === 'none') return 0;
      const gs = /grayscale\(\s*(0?\.\d+|1|\d+%)/.exec(f);
      const st = /saturate\(\s*(0?\.\d+|\d+%)/.exec(f);
      const br = /brightness\(\s*(0?\.\d+)/.exec(f);
      const pc = v => v.endsWith('%') ? parseFloat(v)/100 : parseFloat(v);
      let m = 0;
      if (gs) m = Math.max(m, pc(gs[1]));
      if (st && pc(st[1]) < 0.92) m = Math.max(m, 1 - pc(st[1]));
      if (br && parseFloat(br[1]) < 0.94) m = Math.max(m, 1 - parseFloat(br[1]));
      return m;
    };
    const imgs = $$('img,video,picture').filter(vis).filter(e => {
      const r = e.getBoundingClientRect(); return r.width >= 120 && r.height >= 120;
    });
    const muted = imgs.filter(e => mutedness(gradeOf(e)) > 0.08);

    if (isFood) {
      ok('48b', muted.length === 0,
         `${muted.length} image(s) muted on a FOOD business — food must look bright, warm and `
         + 'appetising at every scroll position. Never grayscale, sepia, saturate()<1 or a dark '
         + 'scrim over a plate. Weak photo? crop it harder or replace it — never filter it. '
         + '(scripts/p1 img food)');
    } else {
      // consistent page-wide grade + declared in the manifest = a legitimate brand decision
      const sigs = new Set(muted.map(e => gradeOf(e)));
      const declared = /\b(vintage|monochrome|black[- ]and[- ]white|duotone|desaturat|muted|sepia|archival|heritage|noir)\b/i.test(MAN || '');
      const consistent = muted.length === 0 || (sigs.size === 1 && muted.length >= imgs.length - 1);
      ok('48b', muted.length === 0 || (consistent && declared),
         `${muted.length}/${imgs.length} image(s) muted across ${sigs.size} different treatment(s) — `
         + `page-wide-consistent:${consistent?'y':'n'} declared-in-manifest:${declared?'y':'n'} · `
         + 'a muted grade is a BRAND decision applied to the whole page and stated in the manifest '
         + '(a speakeasy, a barber, a heritage band). A per-image mute is a build hiding a weak photo.');
    }
  }

  /* ---------- 48c NO DISTORTED IMAGES ---------- */
  {
    const bent = $$('img').filter(vis).filter(i => {
      if (!i.naturalWidth) return false;
      const r = i.getBoundingClientRect(); if (r.width < 60 || r.height < 60) return false;
      const fit = cs(i).objectFit;
      if (fit === 'cover' || fit === 'contain') return false;
      return Math.abs(Math.log((r.width / r.height) / (i.naturalWidth / i.naturalHeight))) > 0.06;
    });
    ok('48c', bent.length === 0,
       `${bent.length} image(s) stretched — set object-fit:cover. Squashing food or a face is the `
       + `most visible possible defect`);
  }

  /* ---------- 51 DISPLAY TYPE ---------- */
  const h1 = $$('h1').filter(vis)[0];
  if (h1) {
    const s = cs(h1), fs = parseFloat(s.fontSize), lh = parseFloat(s.lineHeight) / fs;
    const tr = parseFloat(s.letterSpacing) / fs;
    ok('51', +s.fontWeight <= 500 && lh <= 1.15 && (isNaN(tr) || tr <= 0.005),
       `h1 weight ${s.fontWeight} (≤400), line-height ${lh.toFixed(2)} (0.9–1.1), tracking ${isNaN(tr)?'normal':tr.toFixed(3)+'em'} (≤ -0.03em on sans)`);
  }

  /* ---------- 53 UNDEFINED CUSTOM PROPERTIES ---------- */
  // A var() that carries a fallback is DEFINED BY DESIGN — var(--gl-amt, 60px) is an
  // intentional knob, not a bug. And @property registers a name with an initial value.
  {
    const SRCC = [...document.querySelectorAll('style')].map(s => s.textContent).join('\n');
    const declared = new Set();
    (SRCC.match(/--[\w-]+\s*:/g) || []).forEach(m => declared.add(m.replace(/\s*:$/, '')));
    (SRCC.match(/@property\s+(--[\w-]+)/g) || []).forEach(m => declared.add(m.split(/\s+/)[1]));
    const used = new Set();
    (SRCC.match(/var\(\s*(--[\w-]+)\s*\)/g) || []).forEach(m => {   // NO fallback only
      used.add(m.replace(/var\(\s*/, '').replace(/\s*\)$/, ''));
    });
    const missing = [...used].filter(v => !declared.has(v));
    ok('53', missing.length === 0,
       `undefined custom properties with no fallback: ${missing.join(', ')}`);
  }

  /* ---------- 54 CONTRAST ---------- */

  const bgOf = e => { let n = e; while (n && n !== document.documentElement) {
    const b = cs(n).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; n = n.parentElement; }
    return 'rgb(255,255,255)'; };

  /* THE SCRIM IS INVISIBLE TO A DOM WALK, AND THAT MADE THIS CHECK UNSATISFIABLE.
     The readability wash is painted on a ::before, so this walk saw white-type-on-photo
     and failed a hero that was, on screen, perfectly legible. A build cannot fix that by
     darkening the scrim — the check never sees the scrim — so it fails at every round.
     One measured run spent audit rounds 3 through 7 chasing it and finished at 21 minutes
     with this as its only failure, while the pixel check on the same page reported that
     every sampled run cleared AA.

     The composited pixel is the authority; this walk is an estimate. So where a real wash
     is present, this check stands down and lets contrast(pixel) own the verdict. It still
     catches what it is good at: dim grey on a flat ground, with no wash involved. */
  const washOn = n => {
    let a = 0;
    for (const pe of ['::before', '::after']) {
      let st; try { st = getComputedStyle(n, pe); } catch (_) { continue; }
      if (!st || st.content === 'none') continue;
      const paint = (st.backgroundImage || '') + ' ' + (st.backgroundColor || '');
      const alphas = (paint.match(/rgba\(\s*0,\s*0,\s*0,\s*([\d.]+)\s*\)/g) || [])
        .map(m => parseFloat(m.replace(/.*,\s*([\d.]+)\s*\)/, '$1')));
      if (alphas.length) a = Math.max(a, Math.max.apply(null, alphas));
    }
    return a;
  };
  /* A WASH ONLY RESCUES LIGHT TYPE. Standing down wherever a wash existed opened a hole:
     a build set a heading in dark brown, rgb(43,31,20), inside a band carrying an 0.88
     black wash, and this check looked away from dark-on-dark. The operator read it off
     the screen immediately — "I should always be able to read the text". So the stand-down
     applies only when the wash is working FOR the type, which means the type is light.
     Dark type over a dark wash is not an estimate to defer on; it is a certain failure. */
  const isLight = e => { const L = lum(cs(e).color); return L != null && L > 0.45; };
  const underWash = e => { let n = e;
    while (n && n !== document.documentElement) { if (washOn(n) >= 0.35) return true; n = n.parentElement; }
    return false; };
  const washRescues = e => underWash(e) && isLight(e);
  const darkOnWash  = e => underWash(e) && !isLight(e);

  const low = $$('p,li,a,h1,h2,h3,h4,span,td,button').filter(vis).filter(e => (e.textContent||'').trim().length > 3)
    .filter(e => !washRescues(e))
    .filter(e => { const s = cs(e), fs = parseFloat(s.fontSize);
      const L1 = lum(s.color), L2 = lum(bgOf(e)); if (L1 == null || L2 == null) return false;
      const cr = (Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
      const big = fs >= 24 || (fs >= 18.66 && +s.fontWeight >= 700);
      return cr < (big ? 3 : 4.5); });
  const lowList = low.slice(0, 6).map(el => {
    const sec = el.closest('section,header,footer');
    const sid = sec ? (sec.id || (sec.className||'').toString().trim().split(/\s+/)[0] || sec.tagName.toLowerCase()) : '';
    return `"${(el.textContent||'').trim().slice(0,20)}"${sid ? ' in ' + sid : ''}`;
  }).join(' · ');
  const dark = $$('p,li,a,h1,h2,h3,h4,span,td,button').filter(vis)
    .filter(e => (e.textContent||'').trim().length > 3).filter(darkOnWash);
  ok('54b', dark.length === 0, `${dark.length} element(s) set in DARK type on top of a dark readability wash: `
     + dark.slice(0,4).map(e => `"${(e.textContent||'').trim().slice(0,22)}"`).join(' · ')
     + ' · a wash darkens the ground to rescue LIGHT type. Dark type over the same wash is'
     + ' dark-on-dark and cannot be read at any scrim value — raising the scrim makes it worse.'
     + ' Either set this type light, or drop the scrim on this section and let the copy sit on'
     + ' a clean ground.');

  ok('54', low.length === 0, `${low.length} elements below WCAG AA contrast — EVERY ONE: ${lowList}`
     + ' · 4.5:1 is the LEGAL MINIMUM, not the target. A build tuned its hero scrim to just clear'
     + ' this and the operator still called the copy hard to read. Design for a confident, obvious'
     + ' read — over a photograph that means a real dark wash, not the thinnest one that passes.');

  /* ---------- 55 TAP TARGETS ---------- */
  const small = $$('a,button,[role=button],input,select').filter(vis)
    .filter(e => { const r = e.getBoundingClientRect(); return r.width < 24 || r.height < 24; });
  const smallList = small.slice(0, 8).map(e => {
    const r = e.getBoundingClientRect();
    const sec = e.closest('section,header,footer'); 
    const sid = sec ? (sec.id || (sec.className||'').toString().trim().split(/\s+/)[0] || sec.tagName.toLowerCase()) : '';
    return `"${(e.textContent||e.getAttribute('aria-label')||e.tagName).trim().slice(0,18)}" `
         + `${Math.round(r.width)}x${Math.round(r.height)}${sid?' in '+sid:''}`;
  }).join(' · ');
  ok('55', small.length === 0,
     `${small.length} tap targets under 24x24 (WCAG 2.5.8 AA) — EVERY ONE: ${smallList}`);

  /* ---------- 56 FAMILIES & WEIGHTS ALL USED ---------- */
  const fams = new Set(), wts = new Set();
  for (const e of $$('body *').filter(vis)) { if (!(e.textContent||'').trim()) continue;
    const s = cs(e); fams.add(s.fontFamily.split(',')[0].replace(/["']/g,'').trim()); wts.add(s.fontWeight); }
  ok('56', fams.size <= 3, `${fams.size} font families rendered (${[...fams].join(', ').slice(0,80)}) — two families, four weights`);

  /* ---------- 58 ONE IDEA PER SECTION ---------- */
  const secs = $$('section').filter(vis);
  const phrases = {};
  for (const s of secs) for (const m of (s.innerText||'').toLowerCase().matchAll(/\b([a-z]{4,}\s+[a-z]{4,})\b/g)) {
    (phrases[m[1]] = phrases[m[1]] || new Set()).add(s);
  }
  const repeated = Object.entries(phrases).filter(([, v]) => v.size > 2).map(([k]) => k);
  ok('58', repeated.length === 0, `phrase repeated across >2 sections: ${repeated.slice(0,4).join(' · ')}`);

  /* ---------- 60 EMOTION ASSERTION ---------- */
  const emo = /\b(made with love|with love|our passion|passionate about|quality you can taste|the finest|premier|seamless|elevate your|unlock your)\b/i;
  ok('60', !emo.test(TXT), `emotion asserted: "${(TXT.match(emo)||[''])[0]}" — state the production fact instead`);

  /* ---------- 61 SUPERLATIVES ---------- */
  // a superlative INSIDE an attributed quote is honest sourcing, not a claim. Strip those first.
  const attributed = TXT.replace(/[""'"][^""'"\n]{0,200}[""'"]\s*(?:[—–-]\s*)?(?:by|per|according to|voted|named|awarded)?[^\n]{0,60}/gi, ' ')
                        .replace(/\b(voted|named|awarded|rated|featured|as seen in|according to)\b[^.\n]{0,120}/gi, ' ');
  const sup = /\b(best|#1|number one|leading|top[- ]rated|finest|superior|premier|most trusted)\b/i;
  ok('61', !sup.test(attributed),
     `unattributed superlative: "${(attributed.match(sup)||[''])[0]}" — attribute it to a named source or cut it`);

  /* ---------- 62 TRUST BADGES ---------- */
  // press mastheads and named awards are legitimate proof; generic seals are not.
  const PRESS = /(magazine|monthly|times|post|eater|austinot|beard|michelin|yelp|google|tripadvisor|zagat|d ?magazine|guide|press|featured)/i;
  const badge = $$('img').filter(i => {
    // NEVER test a base64 payload — random encoded characters produce phantom matches
    const src = (i.src||'').startsWith('data:') ? '' : (i.src||'');
    const s2 = src + ' ' + (i.alt||'');
    return s2.trim() && /badge|seal|verified|accredit|bbb|trust|certified/i.test(s2) && !PRESS.test(s2);
  });
  ok('62', badge.length === 0, `${badge.length} generic trust seal(s) — 38% of people notice zero. Named press and awards are fine; unexplained seals are not`);

  /* ---------- 63 URGENCY / SCARCITY ---------- */
  const urg = /\b(hurry|act now|limited time|only \d+ left|offer ends|don't miss|last chance|book now before)\b/i;
  ok('63', !urg.test(TXT), `urgency device: "${(TXT.match(urg)||[''])[0]}" — corrosive to a craft position`);

  /* ---------- 65 IDENTITY IN STRUCTURED DATA ---------- */
  const ld = $$('script[type="application/ld+json"]').filter(s =>
    /"@type"\s*:\s*"(LocalBusiness|Restaurant|Bakery|Dentist|HealthClub|HairSalon|BarOrPub|Physician|LegalService|RealEstateAgent)"/.test(s.textContent));
  if (AUDIT) ok('65', ld.length === 0, 'JSON-LD asserts the business identity on an unsolicited concept page — crawlers read the JSON, not your disclaimer');
  else if (ld.length) warn('65', 'their site emits LocalBusiness schema — do NOT copy it into the concept');

  /* ---------- 66 TEMPLATE PALETTE, COMPUTED ---------- */
  const TPL = {'#337ab7':'Bootstrap3','#d9534f':'Bootstrap3','#5bc0de':'Bootstrap3','#007bff':'Bootstrap4',
    '#6610f2':'Bootstrap4','#20c997':'Bootstrap4','#f0523d':'Squarespace','#00b2ff':'Squarespace',
    '#3898ec':'Webflow','#6ec1e4':'Elementor','#61ce70':'Elementor','#2ea3f2':'Divi','#116dff':'Wix',
    '#f78da7':'Gutenberg','#cf2e2e':'Gutenberg','#ff6900':'Gutenberg','#0693e3':'Gutenberg','#9b51e0':'Gutenberg'};
  const hex = c => { const m = (c||'').match(/\d+/g); return m ? '#'+m.slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join('') : ''; };
  const hits = new Set();
  for (const e of $$('body *').filter(vis)) { const s = cs(e);
    for (const c of [s.color, s.backgroundColor, s.borderTopColor]) { const h = hex(c); if (TPL[h]) hits.add(`${h} (${TPL[h]})`); } }
  ok('66', hits.size === 0, `framework default colour PAINTED: ${[...hits].join(', ')}`);

  /* ---------- 66c NAV AND LINK COUNTS ---------- */
  const nav = $$('nav a, header a').filter(vis).length, links = $$('a[href]').filter(vis).length;
  ok('66c', nav <= 8 && links <= 110, `${nav} nav items (≤8), ${links} links (≤110) — good sites 6/68, templates 16/171`);

  /* ---------- 67 STOCK RECEIPTS ---------- */
  const stock = $$('img').filter(i => /adobestock|shutterstock|gettyimages|istockphoto|unsplash_|_preview/i.test(i.src||''));
  ok('67', stock.length === 0, `${stock.length} stock-photo receipts in filenames`);

  /* ---------- 68 KEYWORD-STUFFED H1 ---------- */
  if (h1) { const t = (h1.textContent||'').trim();
    ok('68', t.length <= 60 && t !== document.title && !/,\s*[A-Z]{2}\b/.test(t),
       `h1 is ${t.length} chars${t===document.title?', identical to <title>':''}${/,\s*[A-Z]{2}\b/.test(t)?', contains city+state':''}`); }

  /* ---------- 69 ACCESSIBILITY OVERLAY ---------- */
  ok('69', !/userway|audioeye|accessibe|equalweb|accessibility-version/i.test(SRC),
     'accessibility overlay present — evidence of a known unremediated barrier, not a fix');

  /* ---------- 70 TRACKING PIXELS ---------- */
  const px = /connect\.facebook\.net|fbevents|analytics\.tiktok|snap\.licdn|googletagmanager/i.test(SRC);
  if (AUDIT) ok('70', !px, 'tracking pixel present — never on a page carrying symptom/condition/provider context');
  else if (px) warn('70', 'their site loads ad-tech on clinical context — a free differentiator to name in the pitch');

  /* ---------- REPORT ---------- */
  const line = '─'.repeat(64);
  console.log(`\n${line}\nFLOORS 36–70  ·  ${MODE.toUpperCase()}  ·  ${F.length} FAIL  ${W.length} WARN\n${line}`);
  F.forEach(f => console.log('  FAIL  ' + f));
  W.forEach(w => console.log('  warn  ' + w));
  if (!F.length) console.log('  all floors met');
  console.log(line);
  return { mode: MODE, fail: F.length, warn: W.length, failures: F, warnings: W };
})(globalThis.__GL_MODE || 'audit');   // <- change to 'diagnose' when reading the client's live site
(() => { const F = [], ok = (c,m) => c || F.push(m);
  const $$ = s => [...document.querySelectorAll(s)];
  const de = document.documentElement, cs = e => getComputedStyle(e);

  // 1 · nothing scrolls sideways
  ok(de.scrollWidth <= de.clientWidth, 'horizontal overflow ' + (de.scrollWidth-de.clientWidth) + 'px');

  // 2 · fixed BARS are not sitting on content. A full-viewport decorative
  //     overlay is not a bar — height and pointer-events tell them apart.
  $$('*').filter(e => cs(e).position === 'fixed').forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.height > 0 && r.height < innerHeight*0.25 && r.bottom >= innerHeight-2
        && cs(e).pointerEvents !== 'none')
      ok(parseFloat(cs(document.body).paddingBottom) >= r.height,
         'fixed bottom bar covers content — body needs ' + Math.ceil(r.height) + 'px padding-bottom');
  });

  // 3 · exactly one h1
  ok($$('h1').length === 1, 'h1 count is ' + $$('h1').length);

  // 4 · every link goes somewhere real
  const dead = $$('a').filter(a => { const h = a.getAttribute('href'); return !h || h === '#' });
  ok(!dead.length, dead.length + ' link(s) with no destination');

  // 5 · measure. Text LEAVES only — a wrapper reports its own font-size, not its
  //     child's, which is the ch-on-a-parent trap this check exists to catch.
  //     Skip anything that does not wrap, and anything narrower than a column.
  $$('p,blockquote,li,h1,h2,h3').forEach(e => {
    const r = e.getBoundingClientRect(), fs = parseFloat(cs(e).fontSize);
    const lh = parseFloat(cs(e).lineHeight) || fs*1.4;
    const leaf = ![...e.children].some(c => cs(c).display !== 'inline');
    if (!leaf || r.height <= lh*1.6 || r.width < 380) return;
    const ch = r.width / (fs*0.5);
    if (fs <= 22) ok(ch >= 45 && ch <= 78, 'body measure ' + Math.round(ch) + 'ch — "' + e.innerText.slice(0,40) + '"');
    else          ok(ch >= 10, 'display measure only ' + Math.round(ch) + 'ch — too narrow');
  });

  // 6 · cards in a row are the same height. Mark the row with data-row.
  $$('[data-row]').forEach(row => {
    const h = [...row.children].map(c => Math.round(c.getBoundingClientRect().height));
    ok(Math.max(...h) - Math.min(...h) <= 8, 'uneven card heights: ' + h.join(', '));
  });

  // 7 · every crop was chosen
  $$('img').forEach(i => { if (cs(i).objectFit === 'cover')
    ok(cs(i).objectPosition !== '50% 50%', 'default centre-crop on: ' + (i.alt || '(no alt)')); });

  // 8 · your own word count. Mark their verbatim copy data-verbatim to exempt it.
  const all = document.body.innerText.replace(/\s+/g,' ').trim().split(' ').length;
  const quoted = $$('[data-verbatim]').reduce((n,e) => n + e.innerText.split(/\s+/).length, 0);
  ok(all - quoted <= 320, 'you wrote ' + (all-quoted) + ' words, budget is 320');

  // 9 · shadows this soft are the single most dated pattern on the page (KIT 09).
  //     A large soft box-shadow reads as 2019, not premium. Flag anything with a
  //     blur radius over 10px unless explicitly marked data-shadow-ok.
  $$('*').forEach(e => {
    if (e.hasAttribute('data-shadow-ok')) return;
    const sh = cs(e).boxShadow;
    if (sh === 'none') return;
    const blur = sh.match(/(-?\d+(\.\d+)?)px (-?\d+(\.\d+)?)px (\d+(\.\d+)?)px/);
    if (blur && parseFloat(blur[5]) > 10)
      ok(false, 'soft shadow, blur ' + blur[5] + 'px — KIT 09 default is a 1px hairline, not this');
  });

  // 10 · backdrop-filter compositing over a live canvas forces a GPU readback
  //      every frame — the heaviest accident on the page (CHO 04). Any page
  //      using both at once needs a human to confirm they don't overlap.
  const hasBF = $$('*').some(e => cs(e).backdropFilter && cs(e).backdropFilter !== 'none');
  const hasCanvas = $$('canvas').length > 0;
  ok(!(hasBF && hasCanvas), 'backdrop-filter AND a canvas both present — verify they never stack (CHO 04), or drop the blur');

  // 11 · a logo sitting in nav/footer with no treatment at all is worth a look,
  //      even though this check can't tell a fine transparent PNG from a raw
  //      white box — see KIT 03 before deciding it's fine.
  //      This FAILS rather than warns. An advisory that can be ignored forever
  //      will be — a real build printed this same line on every run and shipped
  //      anyway, five times. Treat the logo, or mark data-logo-ok once you have
  //      actually confirmed the source file is transparent. Both resolve it; a
  //      console message you keep re-reading does not.
  $$('nav img, footer img').forEach(i => {
    if (i.hasAttribute('data-logo-ok')) return;
    const untouched = cs(i).mixBlendMode === 'normal' && cs(i).filter === 'none';
    ok(!untouched, 'logo has no treatment and is not marked data-logo-ok — confirm the source is transparent, not baked onto white (KIT 03): ' + i.src.slice(-60));
  });

  // 12 · nothing renders smaller than it can actually be read. Mark real fine
  //      print (legal, disclaimers) data-fine to allow it down to 11px. KIT 01's
  //      own label token is uppercase + tracked at 10.5px by design — that isn't
  //      a mistake, so uppercase text with real positive tracking gets a 9px
  //      floor instead of flagging the document's own prescribed scale.
  $$('p,span,a,li,h1,h2,h3,h4,h5,label,button,td,th').forEach(e => {
    if (!e.innerText || !e.innerText.trim() || e.children.length) return;
    const fs = parseFloat(cs(e).fontSize);
    const isLabel = cs(e).textTransform === 'uppercase' && parseFloat(cs(e).letterSpacing) > 0;
    const floor = e.closest('[data-fine]') ? 11 : (isLabel ? 9 : 13);
    if (fs > 0 && fs < floor)
      ok(false, 'font-size ' + fs + 'px is under the ' + floor + 'px floor — "' + e.innerText.slice(0,30) + '"');
  });

  // 13 · an image asked to render bigger than its native pixels blurs no
  //      matter how good the source was — this is the actual KIT 08 rejection
  //      rule, measured at render time instead of guessed at sourcing time.
  $$('img').forEach(i => {
    if (!i.complete || !i.naturalWidth) return;
    const dispW = i.getBoundingClientRect().width * (window.devicePixelRatio || 1);
    if (dispW > i.naturalWidth * 1.05)
      ok(false, 'image upscaled ' + Math.round(dispW / i.naturalWidth * 100) + '% past its native resolution — will read as soft or blurry: ' + i.src.slice(-60));
  });

  // 14 · a small piece of content floating alone in a much larger, otherwise
  //      empty box is dead space, not breathing room. Mark a deliberately
  //      spacious container data-spacious to exempt it.
  $$('section,div').forEach(box => {
    if (box.hasAttribute('data-spacious') || box.closest('[data-spacious]')) return;
    const kids = [...box.children];
    if (kids.length !== 1) return;
    const br = box.getBoundingClientRect(), kr = kids[0].getBoundingClientRect();
    const boxArea = br.width * br.height, kidArea = kr.width * kr.height;
    if (boxArea > 40000 && kidArea > 0 && kidArea / boxArea < 0.12)
      ok(false, 'lone child fills only ' + Math.round(kidArea/boxArea*100) + '% of its container — likely dead space, mark data-spacious if intentional');
  });

  // 15 · border-radius is 2px, 3px, or a genuine pill/circle (radius >= half the
  //      box's own smaller dimension). Elliptical "/" shapes are deliberate
  //      organic forms (KIT 10 blobs) and are exempt, as is data-radius-ok.
  $$('*').forEach(e => {
    if (e.hasAttribute('data-radius-ok') || e.closest('[data-radius-ok]')) return;
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const corners = ['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'];
    for (const c of corners) {
      const v = cs(e)[c];
      if (v === '0px' || v.includes('%') || v.includes('/')) continue;
      const px = parseFloat(v);
      if (!px) continue;
      const pill = px >= Math.min(r.width, r.height) / 2 - 1;
      if (px !== 2 && px !== 3 && !pill) {
        ok(false, 'border-radius ' + v + ' is off the 2px/3px/pill scale (KIT 01)');
        break;
      }
    }
  });

  // 16 · hairline width: any visible border is 1px, unless marked data-border-ok
  //      for a deliberate accent rule (KIT 09).
  $$('*').forEach(e => {
    if (e.hasAttribute('data-border-ok') || e.closest('[data-border-ok]')) return;
    for (const side of ['Top','Right','Bottom','Left']) {
      const style = cs(e)['border' + side + 'Style'];
      const width = parseFloat(cs(e)['border' + side + 'Width']);
      if (style !== 'none' && width > 0 && width !== 1) {
        ok(false, 'border-' + side.toLowerCase() + ' is ' + width + 'px — KIT 09 default is a 1px hairline');
        break;
      }
    }
  });

  // colour normaliser used by 17 and 18 — getComputedStyle returns oklch()/lch()
  // literally when that's how a colour was authored (KIT 01's own recommended
  // method), not converted to rgb(). Regex-matching for rgb numbers against an
  // oklch string silently reads L/C/H as R/G/B, which is wrong in every case that
  // matters here. A 1x1 canvas swatch resolves ANY valid CSS colour — rgb, hsl,
  // oklch, lab, named — to real sRGB bytes, so that's the only parser used below.
  const _sw = document.createElement('canvas'); _sw.width = 1; _sw.height = 1;
  const _swctx = _sw.getContext('2d', { willReadFrequently: true });
  const toRGBA = c => { _swctx.clearRect(0,0,1,1); _swctx.fillStyle = c; _swctx.fillRect(0,0,1,1);
    return _swctx.getImageData(0,0,1,1).data; };

  // 17 · no pure black, no pure white — anywhere, on anything with real area or
  //      text. Canvas/SVG/img content and data-tone-ok are exempt.
  const isPure = v => { const [red,g,b,a] = toRGBA(v);
    if (a < 255) return null;
    if (red===0 && g===0 && b===0) return 'black';
    if (red===255 && g===255 && b===255) return 'white';
    return null; };
  const toneExempt = e => e.hasAttribute('data-tone-ok') || e.closest('[data-tone-ok]')
    || e.tagName === 'CANVAS' || e.tagName === 'SVG' || e.tagName === 'IMG' || e.closest('svg');
  $$('*').forEach(e => {
    if (toneExempt(e)) return;
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const p = isPure(cs(e).backgroundColor);
    if (p) ok(false, 'background is pure ' + p + ' on ' + e.tagName.toLowerCase() + ' — KIT 01 neutrals carry brand hue, never 0/255');
  });
  $$('p,span,a,li,h1,h2,h3,h4,h5,label,button,td,th').forEach(e => {
    if (toneExempt(e) || !e.innerText || !e.innerText.trim() || e.children.length) return;
    const p = isPure(cs(e).color);
    if (p) ok(false, 'text color is pure ' + p + ' on "' + e.innerText.slice(0,30) + '" — KIT 01 neutrals carry brand hue, never 0/255');
  });

  // 18 · WCAG contrast: 4.5:1 body text, 3:1 for 24px+/19px+bold. Walks up for
  //      the nearest opaque background. Mark data-contrast-ok to exempt (e.g. text
  //      over a busy photo where a scrim was already checked by eye).
  const relLum = rgba => {
    const [r,g,b] = [...rgba].slice(0,3).map(c => { c/=255; return c<=0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4); });
    return 0.2126*r+0.7152*g+0.0722*b;
  };
  // bgOf walks up for a real CSS background; falls back to white when none is set,
  // which is the true rendered default. It is blind to two things that DO paint
  // pixels behind text, and both of them used to pass silently:
  //   a <canvas> (WebGL, grain, gradient loop) — caught by elementsFromPoint below;
  //   a background-image url() — a PHOTOGRAPH. bgOf walks straight past it and
  //   returns whatever flat colour sits under the photo, so a link measured 3.97:1
  //   against a colour it was never actually sitting on and cleared a 4.5:1 floor.
  // Anything painting real pixels is now unverifiable-by-computation and says so,
  // rather than reporting a number that was measured against the wrong surface.
  // Gradients are different — their stops are readable, so check 28 measures them.
  const bgOf = e => { let n = e, photo = '';
    while (n) { const st = cs(n);
      if (!photo && /url\(/.test(st.backgroundImage)) photo = n.tagName.toLowerCase();
      const rgba = toRGBA(st.backgroundColor);
      if (rgba[3] > 128) return [rgba, photo];
      n = n.parentElement; }
    return [new Uint8ClampedArray([255,255,255,255]), photo]; };
  $$('p,span,a,li,h1,h2,h3,h4,h5,label,button,td,th').forEach(e => {
    if (!e.innerText || !e.innerText.trim() || e.children.length) return;
    if (e.closest('[data-contrast-ok]')) return;
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      const stack = document.elementsFromPoint(r.left + r.width/2, r.top + r.height/2);
      if (stack.some(el => el.tagName === 'CANVAS' || el.tagName === 'IMG' || el.tagName === 'VIDEO')) {
        // also a hard fail, for the same reason as check 11: verify it by eye
        // ONCE and mark data-contrast-ok. Never leave it printing every run.
        ok(false, 'contrast unverifiable on "' + e.innerText.slice(0,30)
           + '" — a canvas, image or video is painted behind it. SAMPLE THE PIXELS, do not eyeball it '
           + '(see the worst-pixel note below), then mark data-contrast-ok');
        return;
      }
    }
    const fg = toRGBA(cs(e).color), bgPair = bgOf(e), bg = bgPair[0];
    if (bgPair[1]) {
      ok(false, 'contrast unverifiable on "' + e.innerText.slice(0,30) + '" — a photograph ('
         + bgPair[1] + ' background-image) is painted behind it, so the nearest CSS colour is not the '
         + 'surface this text sits on. DO NOT EYEBALL THIS — sample many real pixels behind the text '
         + 'region and take the WORST, not the average. A measured build read 6.8:1 median and 1.0:1 '
         + 'at its worst pixel. Then mark data-contrast-ok');
      return;
    }
    const L1 = relLum(fg), L2 = relLum(bg);
    const ratio = (Math.max(L1,L2)+0.05) / (Math.min(L1,L2)+0.05);
    const fs = parseFloat(cs(e).fontSize), bold = parseInt(cs(e).fontWeight) >= 700;
    const large = fs >= 24 || (fs >= 18.66 && bold);
    const floor = large ? 3 : 4.5;
    if (ratio < floor)
      ok(false, 'contrast ' + ratio.toFixed(2) + ':1 on "' + e.innerText.slice(0,30) + '" — needs ' + floor + ':1');
  });

  // 19 · a real detector for check 11's advisory — sample the logo's own corner
  //      pixels. Opaque and identical at all four corners means a solid raster
  //      box, not a transparent mark (KIT 03). Some CDNs block canvas read-back
  //      on cross-origin images (CORS) — many don't (Squarespace, Wix, Shopify,
  //      Cloudinary all allow it). When blocked this silently falls back to the
  //      check-11 advisory instead of guessing.
  $$('nav img, footer img').forEach(i => {
    if (!i.complete || !i.naturalWidth) return;
    try {
      const c = document.createElement('canvas');
      c.width = i.naturalWidth; c.height = i.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(i, 0, 0);
      const pts = [[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]];
      const corners = pts.map(([x,y]) => ctx.getImageData(x,y,1,1).data);
      const near = (a,b) => Math.abs(a[0]-b[0])<6 && Math.abs(a[1]-b[1])<6 && Math.abs(a[2]-b[2])<6;
      const allOpaque = corners.every(p => p[3] > 250);
      const allSame = corners.every(p => near(p, corners[0]));
      if (allOpaque && allSame)
        ok(false, 'logo corners are opaque and identical (' + Array.from(corners[0]).slice(0,3).join(',') + ') — looks like an untreated raster box, not a transparent mark (KIT 03): ' + i.src.slice(-60));
    } catch (e) { /* CORS-tainted canvas — can't sample, the check-11 advisory still runs */ }
  });

  // 20/21 · your own copy only — quoted client text (data-verbatim) is stripped
  //        out first, exactly like check 8, so a real testimonial with a real
  //        exclamation mark or the word "journey" in it never trips these.
  let ownText = document.body.innerText;
  $$('[data-verbatim]').forEach(e => { ownText = ownText.split(e.innerText).join(' '); });
  const lower = ownText.toLowerCase();
  ['journey','passionate','believe','elevate','unleash','seamless','curated','solutions'].forEach(w => {
    if (new RegExp('\\b' + w + '\\b').test(lower))
      ok(false, 'banned word "' + w + '" in your own copy — Copy checklist bans it for a reason');
  });
  ok(!/[!]/.test(ownText), 'exclamation mark in your own copy — fine in a real quote, not anywhere else');

  // ===== THE FLOOR (CHO 00) — every check above this line is a ceiling. These
  // are the only ones that fail a page for being TIMID rather than excessive,
  // which is the failure mode that survived every other check ever written here.
  // "Treated" = the element or something inside it carries a transition or an
  // animation. Mark a deliberate exception data-static-ok.
  const treated = e => {
    if (e.hasAttribute('data-static-ok') || e.closest('[data-static-ok]')) return true;
    const nodes = [e, ...e.querySelectorAll('*')];
    return nodes.some(n => { const s = cs(n);
      return (s.transitionDuration !== '0s' && s.transitionProperty !== 'none')
          || (s.animationName && s.animationName !== 'none'); });
  };

  // 22 · every heading is typographically alive (CHO 00 coverage table).
  const flatHeads = $$('h1,h2,h3').filter(h => h.innerText.trim() && !treated(h));
  ok(!flatHeads.length, flatHeads.length + ' heading(s) with no reveal or typographic treatment — "'
     + flatHeads.map(h => h.innerText.slice(0,24)).join('", "') + '" (CHO 00)');

  // 23 · every control answers the pointer.
  const deadCtl = $$('a,button').filter(a => a.innerText.trim() && !treated(a));
  ok(!deadCtl.length, deadCtl.length + ' link(s)/button(s) with no hover or focus treatment — "'
     + deadCtl.slice(0,4).map(a => a.innerText.slice(0,18)).join('", "') + '" (CHO 00)');

  // 24 · every section does something on the way past.
  const deadSec = $$('section,header,footer').filter(s => {
    const r = s.getBoundingClientRect();
    return r.height > 200 && !treated(s);
  });
  ok(!deadSec.length, deadSec.length + ' section(s) entirely inert — nothing inside reveals, moves or responds (CHO 00)');

  // 25 · the flat-field test, computed. A very large area of one flat colour with
  //      no texture, no gradient and no canvas behind it is the dead zone that
  //      reads as "generated" in a screenshot.
  $$('section,div').forEach(el => {
    if (el.hasAttribute('data-static-ok') || el.closest('[data-static-ok]')) return;
    // an element carrying a blend mode is a TREATMENT layer (duotone, grade,
    // scrim), never a dead field — it exists precisely to modify what is under
    // it. Flagging those was a false positive found on a real build.
    if (cs(el).mixBlendMode !== 'normal') return;
    const r = el.getBoundingClientRect();
    if (r.width < innerWidth*0.6 || r.height < 420) return;
    // texture on an ANCESTOR already covers this area — an inner .wrap inside a
    // properly textured section is not itself a dead field.
    const textured = n => {
      if (cs(n).backgroundImage !== 'none') return true;
      return ['::before','::after'].some(p => { const ps = getComputedStyle(n, p);
        return ps.content !== 'none' && ps.backgroundImage !== 'none'; });
    };
    let up = el, covered = false;
    while (up && up !== document.body) { if (textured(up)) { covered = true; break; } up = up.parentElement; }
    if (covered) return;
    const live = [...el.querySelectorAll('*')].some(k => {
      const ks = cs(k);
      return k.tagName === 'CANVAS' || ks.backgroundImage !== 'none'
          || (ks.animationName && ks.animationName !== 'none');
    });
    if (!live)
      ok(false, 'flat dead field ' + Math.round(r.width) + 'x' + Math.round(r.height)
         + 'px — no texture, gradient or motion on it (CHO 00 section-ground row)');
  });

  // 26 · TECHNIQUE DIVERSITY. Checks 22-25 only prove that something moves —
  //      a page built from twelve identical fade-ups passes every one of them.
  //      This one asks WHAT is moving. It counts distinct technique families
  //      actually present in the rendered page, which is the only automatic
  //      way to tell "chose from the catalogue" from "reached for the default".
  const fam = new Set();
  const seenTransform = new Set();
  $$('*').forEach(e => {
    const s = cs(e);
    if (e.tagName === 'CANVAS') fam.add('canvas/GL');
    if (s.clipPath && s.clipPath !== 'none') fam.add('clip-path');
    if ((s.maskImage && s.maskImage !== 'none') ||
        (s.webkitMaskImage && s.webkitMaskImage !== 'none')) fam.add('mask');
    if (s.mixBlendMode && s.mixBlendMode !== 'normal') fam.add('blend');
    if (s.filter && s.filter !== 'none') fam.add('filter');
    if (s.animationName && s.animationName !== 'none') fam.add('keyframes');
    if (s.overflow === 'hidden' && e.children.length &&
        [...e.children].some(c => cs(c).transform !== 'none')) fam.add('masked-slide');
    const tp = s.transitionProperty || '';
    if (tp.includes('letter-spacing') || tp.includes('font-variation') ||
        tp.includes('font-weight')) fam.add('type-axis');
    if (tp.includes('clip-path')) fam.add('clip-reveal');
    const t = s.transform;
    if (t && t !== 'none') seenTransform.add(t.startsWith('matrix3d') ? '3d' : '2d');
  });
  if ($$('[data-cursor]').length || $$('.cursor-pill,[class*=cursor]').length) fam.add('pointer');
  seenTransform.forEach(v => fam.add('transform-' + v));
  ok(fam.size >= 5, 'only ' + fam.size + ' motion technique(s) on the page ('
     + [...fam].join(', ') + ') — a Phase 1 page needs 5+. Fade-and-rise everywhere is not a choice, it is a default (BLD 02 step 6)');

  // 27 · IS THE SIGNATURE ACTUALLY LAYERED? Check 26 proves the page uses
  //      several techniques; it cannot tell whether any ONE moment stacks them.
  //      CHO 02 requires the signature to be a base treatment PLUS one or two
  //      effects on the SAME trigger. Five shallow effects in five places is a
  //      demo reel; two or three in one place is craft. Measured as: at least
  //      one element transitioning a "heavy" property (the base treatment)
  //      alongside movement, or three-plus distinct properties at once.
  const HEAVY = ['clip-path','filter','mask','mask-image','letter-spacing','backdrop-filter','background'];
  let layered = 0, deepest = 0, deepestWhat = '';
  $$('*').forEach(e => {
    const props = (cs(e).transitionProperty || '').split(',').map(x => x.trim()).filter(x => x && x !== 'none');
    if (!props.length || props.includes('all')) return;
    const set = new Set(props);
    const heavy = props.some(x => HEAVY.some(h => x.includes(h)));
    const moves = props.some(x => x.includes('transform') || x.includes('opacity'));
    if (set.size > deepest) { deepest = set.size; deepestWhat = [...set].join('+'); }
    if ((heavy && moves) || set.size >= 3) layered++;
  });
  ok(layered > 0, 'no layered moment on the page — deepest element animates ' + deepest
     + ' propert' + (deepest===1?'y':'ies') + (deepestWhat ? ' (' + deepestWhat + ')' : '')
     + '. CHO 02: the signature is a base treatment PLUS one or two effects on ONE trigger, not one flat effect');

  // ---- shared by 18, 28 and 29: pull every colour literal out of a CSS value ----
  //      A gradient, a keyframe block and a shorthand all just contain colours.
  //      toRGBA normalises each one through the swatch canvas, so oklch() and
  //      colour names resolve the same as hex.
  const LIT = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/gi;
  const colorsIn = str => {
    if (!str || str === 'none') return [];
    return (str.match(LIT) || []).map(toRGBA).filter(c => c[3] > 128);
  };
  const contrast = (fg, bg) => {
    const L1 = relLum(fg), L2 = relLum(bg);
    return (Math.max(L1,L2)+0.05) / (Math.min(L1,L2)+0.05);
  };
  const floorFor = e => {
    const fs = parseFloat(cs(e).fontSize), bold = parseInt(cs(e).fontWeight) >= 700;
    return (fs >= 24 || (fs >= 18.66 && bold)) ? 3 : 4.5;
  };
  const TEXT = 'p,span,a,li,h1,h2,h3,h4,h5,label,button,td,th';
  const isLeafText = e => e.innerText && e.innerText.trim() && !e.children.length;

  // 28 · CONTRAST THROUGH EVERY STATE THE BACKGROUND PASSES THROUGH.
  //      Check 18 measures the background as it is at the instant the check runs.
  //      The moment a background is animated that is not enough: a plate dithering
  //      between #80573C and #F9E2DD gave a measured worst case of 1.00:1 on bronze
  //      ink, 1.24:1 on white, 2.32:1 on the deepest brown. There is NO text colour
  //      that survives a background crossing that much luminance — which is why the
  //      fix is always to the BACKGROUND, never the ink. Either the animation does
  //      not travel under the type, or its palette is narrowed so every state it can
  //      reach stays on one side of the line. Narrowing that plate to its three light
  //      inks took the same black ink from 1.00:1 to 6.49-12.95:1.
  //      This reads every colour stop in the keyframes driving any ancestor, plus
  //      every stop in a gradient it paints, and tests the text against all of them.
  const KEYCOLORS = {};
  const readSheet = sheet => {
    let rules; try { rules = sheet.cssRules; } catch (err) { return; }   // cross-origin
    if (!rules) return;
    [...rules].forEach(r => {
      if (r.type === CSSRule.KEYFRAMES_RULE || r.constructor.name === 'CSSKeyframesRule') {
        const bag = KEYCOLORS[r.name] = KEYCOLORS[r.name] || [];
        [...r.cssRules].forEach(kf => {
          const s = kf.style;
          ['background','background-color','background-image','color'].forEach(p => {
            colorsIn(s.getPropertyValue(p)).forEach(c => bag.push(c));
          });
        });
      } else if (r.cssRules) readSheet(r);   // @media, @supports, @layer
    });
  };
  [...document.styleSheets].forEach(readSheet);

  $$(TEXT).forEach(e => {
    if (!isLeafText(e) || e.closest('[data-contrast-ok]')) return;
    const own = cs(e);
    if (own.webkitBackgroundClip === 'text' || own.backgroundClip === 'text') return;
    const fg = toRGBA(own.color), floor = floorFor(e);
    let worst = null, worstFrom = '';
    for (let n = e; n; n = n.parentElement) {
      const st = cs(n);
      const pool = [];
      (st.animationName || '').split(',').map(x => x.trim()).forEach(name => {
        if (name && name !== 'none' && KEYCOLORS[name]) {
          KEYCOLORS[name].forEach(c => pool.push([c, 'keyframes ' + name]));
        }
      });
      colorsIn(st.backgroundImage).forEach(c => pool.push([c, 'gradient on ' + n.tagName.toLowerCase()]));
      pool.forEach(([c, from]) => {
        const ratio = contrast(fg, c);
        if (worst === null || ratio < worst) { worst = ratio; worstFrom = from; }
      });
      if (toRGBA(st.backgroundColor)[3] > 128) break;   // opaque floor — stop walking
    }
    if (worst !== null && worst < floor)
      ok(false, 'contrast falls to ' + worst.toFixed(2) + ':1 on "' + e.innerText.slice(0,30)
         + '" in one state of ' + worstFrom + ' (needs ' + floor + ':1). Fix the BACKGROUND, not the ink — '
         + 'no text colour survives a background crossing that range. Narrow the palette the animation '
         + 'can reach, or keep it out from under the type');
  });

  // 29 · AN INTERACTIVE ELEMENT MUST LOOK INTERACTIVE IN A STILL SCREENSHOT.
  //      A link shipped with a correct href, a hover state and a focus ring, and
  //      the client said "I didn't even know that was a link until I inspected it."
  //      It measured 14.5px, #4A423D, underlined at 16% opacity. Every box ticked;
  //      nothing read as clickable. A HOVER STATE DOES NOT COUNT — nobody hovers
  //      what they never noticed. Two tiers, because a testimonial link and a link
  //      inside a paragraph are not the same promise:
  //      TIER A · a call to action (see all, testimonials, reviews, book, menu,
  //        order, contact, ver mas, reservar...) must be a SHAPE — a fill, a full
  //        border, or padding + radius. An underline is not a shape.
  //      TIER B · any other standalone link must differ from body copy on at least
  //        two of: colour, weight, an underline over 50% opacity, an ::after mark.
  //      Mark data-cta-ok on anything genuinely meant to read as prose.
  const CTA_VERB = /^\s*(ver|leer|see|view|read|learn|browse|explore|shop|book|reserve|reservar|reserva|agendar|agenda|order|pedir|start|apply|get|contact|call|find|discover|descubr|conoce|solicita|schedule)\b/i;
  const CTA_NOUN = /(testimoni|reseña|review|menú\b|\bmenu\b|appointment|\bcita\b|quote|cotiza|pricing|precios|all \w)/i;
  const alpha = c => c[3] / 255;
  $$('a[href]').forEach(a => {
    if (a.hasAttribute('data-cta-ok') || a.closest('[data-cta-ok]')) return;
    if (a.closest('nav, footer')) return;              // a list of text links is right there
  // a phone number or an email IS the conversion action on a small-business
  // page, but a pill drawn around an address is wrong design. Tier B for them.
    const plain = /^(mailto:|tel:)/i.test(a.getAttribute('href') || '');
    const t = (a.innerText || '').trim();
    const r = a.getBoundingClientRect();
    if (!t || t.length > 48 || !r.width || !r.height || cs(a).display === 'none') return;
    const s = cs(a);
    const filled  = toRGBA(s.backgroundColor)[3] > 20;
    const bordered = ['Top','Right','Bottom','Left'].every(k => parseFloat(s['border'+k+'Width']) >= 1)
                     && toRGBA(s.borderTopColor)[3] > 20;
    const shaped  = parseFloat(s.borderRadius) >= 6 && parseFloat(s.paddingLeft) >= 10
                    && parseFloat(s.paddingTop) >= 6;
    const boxed   = s.boxShadow && s.boxShadow !== 'none';

    if (!plain && (CTA_VERB.test(t) || CTA_NOUN.test(t))) {
      ok(filled || bordered || shaped || boxed,
         'call to action "' + t.slice(0,32) + '" ships as bare text — it needs a SHAPE: a fill, a full '
         + 'border, or padding + radius. A bottom-border underline is not a shape, and a hover state '
         + 'does not count because nobody hovers what they never noticed');
      return;
    }
    if (filled || bordered || shaped || boxed) return;  // already unmistakable
    // Tier B — compare against the paragraph it sits in
    const host = a.parentElement;
    if (!host) return;
    const hs = cs(host);
    const signals = [];
    const ac = toRGBA(s.color), hc = toRGBA(hs.color);
    if (Math.abs(ac[0]-hc[0]) + Math.abs(ac[1]-hc[1]) + Math.abs(ac[2]-hc[2]) > 60) signals.push('colour');
    if (parseInt(s.fontWeight) - parseInt(hs.fontWeight) >= 100) signals.push('weight');
    const underline = s.textDecorationLine.includes('underline')
      ? alpha(toRGBA(s.textDecorationColor === 'currentcolor' ? s.color : s.textDecorationColor))
      : (parseFloat(s.borderBottomWidth) >= 1 ? alpha(toRGBA(s.borderBottomColor)) : 0);
    if (underline > 0.5) signals.push('underline ' + Math.round(underline*100) + '%');
    const af = getComputedStyle(a,'::after').content;
    if (af && af !== 'none' && af !== 'normal') signals.push('::after mark');
    ok(signals.length >= 2,
       'link "' + t.slice(0,32) + '" reads as body copy — it differs on ' + (signals.length ? signals.join(' + ') : 'nothing')
       + '. Needs two of: colour, weight, an underline over 50% opacity, an ::after mark'
       + (underline > 0 && underline <= 0.5 ? ' (its underline is only ' + Math.round(underline*100) + '% opaque)' : ''));
  });

  // 30 · HUE HISTOGRAM. "It is a lot of pink" is measurable, and it was: 86% of all
  //      painted area sat in one 30-degree hue bucket. KIT 01 already says neutrals
  //      carry 8-12% of the brand chroma and the accent lands on about 5% of the
  //      page; nothing enforced it and the build had them at ~100%. Anything under
  //      0.15 chroma counts as a neutral and is not the problem — the failure is one
  //      SATURATED hue owning the page. The corrected build measured 13%.
  const chromaOf = c => (Math.max(c[0],c[1],c[2]) - Math.min(c[0],c[1],c[2])) / 255;
  const hueOf = c => {
    const rr=c[0]/255, gg=c[1]/255, bb=c[2]/255;
    const mx=Math.max(rr,gg,bb), mn=Math.min(rr,gg,bb), d=mx-mn;
    if (!d) return 0;
    let h; if (mx===rr) h=((gg-bb)/d)%6; else if (mx===gg) h=(bb-rr)/d+2; else h=(rr-gg)/d+4;
    h*=60; return h<0 ? h+360 : h;
  };
  let paintedTotal = 0; const buckets = {};
  $$('*').forEach(e => {
    const r = e.getBoundingClientRect();
    const area = r.width * r.height;
    if (area < 400) return;
    const c = toRGBA(cs(e).backgroundColor);
    if (c[3] < 128) return;
    paintedTotal += area;
    if (chromaOf(c) < 0.15) return;                 // a neutral, by KIT 01's own definition
    const b = Math.floor(hueOf(c) / 30) * 30;
    buckets[b] = (buckets[b] || 0) + area;
  });
  if (paintedTotal > 0) {
    const top = Object.keys(buckets).sort((x,y) => buckets[y]-buckets[x])[0];
    const share = top === undefined ? 0 : buckets[top] / paintedTotal;
    ok(share < 0.45, 'one hue owns the page — ' + Math.round(share*100) + '% of painted area sits at hue '
       + top + '-' + (+top+30) + ' degrees. KIT 01: neutrals carry 8-12% of the brand chroma and the '
       + 'accent lands on about 5%. Push the grounds to near-neutral and keep the saturated hue for the '
       + 'accent and one counterpoint');
  }


  // 31 · NOTHING IS INVISIBLE WITHOUT JAVASCRIPT — and nothing is left stuck.
  //      The standard reveal (opacity:0 in CSS, a class added by an observer, a
  //      transition back) fails completely wherever the animation clock is frozen:
  //      preview panes, Quick Look, mail previews, some editors. They run no
  //      JavaScript, so the class never arrives and the content stays at zero
  //      FOREVER. A reviewer opening the file sees a blank page and reports that
  //      you destroyed the build. That happened four separate times on one project
  //      and cost more than every real bug in it combined — and it is not only a
  //      review problem, because the client opens the file the same way.
  //      31a · a hidden state must be GATED on a script having run, so that without
  //            the script the content is simply visible. See BLD 04's card.
  //      31b · and after everything has run, nothing on screen is still stuck at
  //            zero — which is what the specificity trap does when the hidden rule
  //            gets the gate and the visible rule doesn't.
  const GATE = /\.(js|has-js|scripted)\b|\[data-js\b/;
  const ungated = [];
  const scanSheet = sheet => {
    let rules; try { rules = sheet.cssRules; } catch (err) { return; }
    if (!rules) return;
    [...rules].forEach(r => {
      if (!r.selectorText) { if (r.cssRules) scanSheet(r); return; }
      const st = r.style; if (!st) return;
      const op = st.getPropertyValue('opacity');
      const kills = (op !== '' && parseFloat(op) === 0) || st.getPropertyValue('visibility') === 'hidden';
      if (!kills || GATE.test(r.selectorText)) return;
      let matched = []; try { matched = [...document.querySelectorAll(r.selectorText)]; } catch (err) { return; }
  // a fixed, pointer-events:none follower (a cursor pill, a spotlight) is
  // decoration driven by the pointer, not content. It SHOULD be hidden with no
  // script — the same distinction check 2 makes between a bar and an overlay.
      const isContent = e => { const st = cs(e);
        if (st.position === 'fixed' && st.pointerEvents === 'none') return false;
        return (e.innerText || '').trim().length > 2 || !!e.querySelector('img,canvas,svg,video'); };
      if (matched.some(isContent) && ungated.indexOf(r.selectorText) < 0) ungated.push(r.selectorText);
    });
  };
  [...document.styleSheets].forEach(scanSheet);
  ok(ungated.length === 0, 'content is invisible without JavaScript — ' + ungated.length
     + ' rule(s) hide real content with no script gate, starting with "' + ungated[0]
     + '". Move the hidden state under html.js and leave the transition unconditional (BLD 04). '
     + 'A preview pane runs no JS, so this content never comes back and the page reads as destroyed');

  // an element that is deliberately at zero until you hover it is not stuck —
  // find everything a :hover or :focus rule would bring back, and leave it alone
  const revealable = new Set();
  const scanHover = sheet => {
    let rules; try { rules = sheet.cssRules; } catch (err) { return; }
    if (!rules) return;
    [...rules].forEach(r => {
      if (!r.selectorText) { if (r.cssRules) scanHover(r); return; }
      if (!/:hover|:focus/.test(r.selectorText)) return;
      if (!r.style || (r.style.getPropertyValue('opacity') === ''
          && r.style.getPropertyValue('visibility') === '')) return;
      const bare = r.selectorText.replace(/:(hover|focus|focus-visible|focus-within)/g, '');
      try { document.querySelectorAll(bare).forEach(el => revealable.add(el)); } catch (err) {}
    });
  };
  [...document.styleSheets].forEach(scanHover);

  const stuck = [];
  $$('*').forEach(e => {
    if (revealable.has(e)) return;
    const r = e.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.width < 4 || r.height < 4) return;
    const st = cs(e);
    if (st.display === 'none' || st.visibility === 'hidden') return;   // deliberately gone, not stuck
    if (st.position === 'fixed' && st.pointerEvents === 'none') return;   // a pointer follower, not content
    if (parseFloat(st.opacity) !== 0) return;
    if (e.closest('[hidden],[aria-hidden="true"],[data-static-ok]')) return;
    if ((e.innerText || '').trim().length > 2) stuck.push((e.innerText || '').trim().slice(0,24));
  });
  ok(stuck.length === 0, stuck.length + ' element(s) on screen are laid out but painting nothing — '
     + 'still at opacity 0 after everything ran: "' + stuck[0] + '". Either a reveal never fired, or '
     + 'the hidden rule out-specifies the visible one (html.js [data-rv] is 0,2,1 and [data-rv].on is '
     + '0,2,0, so the hidden rule wins and the content can never return). Gate BOTH rules or neither');


  // 32 · SOMETHING THAT IS IN THE MARKUP AND RENDERS AT NOTHING.
  //      A photo was made full-bleed with position:absolute inside a wrapper that
  //      carried a scroll-reveal class, and it VANISHED. Two failures from one
  //      cause: an element with a live transform (or will-change:transform)
  //      becomes the containing block for its absolutely-positioned descendants
  //      regardless of its own position value, so top/bottom resolved against the
  //      wrong box — and with its only in-flow child now out of flow, the wrapper
  //      collapsed to zero height. Neither shows up in the CSS by reading it.
  //      See BLD 04b for the rule. This catches the result, whatever the cause.
  const vanished = [];
  $$('img,canvas,video,svg,picture').forEach(e => {
    const st = cs(e);
    if (st.display === 'none' || st.visibility === 'hidden') return;   // deliberately gone
    if (e.closest('[hidden],[aria-hidden="true"],[data-static-ok]')) return;
    const r = e.getBoundingClientRect();
    if (r.width >= 2 && r.height >= 2) return;
    const id = e.tagName.toLowerCase() + (e.getAttribute('src') ? ' ' + e.getAttribute('src').slice(-42) : '')
      + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '');
    vanished.push(id + ' (' + Math.round(r.width) + 'x' + Math.round(r.height) + ')');
  });
  ok(vanished.length === 0, vanished.length + ' element(s) are in the markup and render at zero size: '
     + vanished.slice(0,3).join(' | ') + '. If one is position:absolute, check EVERY ancestor up to the '
     + 'intended containing block for a transform or will-change:transform — a scroll-reveal class '
     + 'disqualifies an ancestor exactly as much as an explicit transform rule does (BLD 04b)');

  // 33 · A CONTAINER THAT COLLAPSED UNDER ITS OWN CHILD — the other half of the
  //      same bug, and it reads as "the layout broke" rather than "one thing went".
  const collapsed = [];
  $$('section,div,article,aside,figure').forEach(e => {
    if (!e.children.length) return;
    const st = cs(e);
    if (st.display === 'none' || st.position === 'absolute' || st.position === 'fixed') return;
    if (e.closest('[data-static-ok]')) return;
    const r = e.getBoundingClientRect();
    if (r.height > 4) return;
    const tall = [...e.children].find(c => c.getBoundingClientRect().height > 40);
    if (!tall) return;
    collapsed.push((e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : e.tagName.toLowerCase())
      + ' is ' + Math.round(r.height) + 'px tall around a ' + Math.round(tall.getBoundingClientRect().height) + 'px child');
  });
  ok(collapsed.length === 0, collapsed.length + ' container(s) collapsed to nothing around real content: '
     + collapsed.slice(0,3).join(' | ') + '. Usually its only in-flow child was taken out of flow — '
     + 'move the absolutely-positioned element to be a DIRECT child of the block it should fill (BLD 04b)');


  // 34 · IS ANY OF THIS ACTUALLY THEIRS? A build once wrote a complete homepage
  //      for a business whose site it never loaded, ran this self-check, and
  //      reported everything passing — because every check measured the page it
  //      had just written, and none asked whether the page was ABOUT ANYBODY.
  //      Provenance is the missing measurement. Every image is either loaded
  //      from a real remote host (self-evidently sourced) or, once embedded as a
  //      data: URI per BLD 04b, carries data-source naming where it came from.
  //      An unlabelled data: URI is an image with no story, and a generated
  //      image with no label is the exact shape of passing a guess off as theirs.
  const unsourced = [], remote = [];
  $$('img').forEach(e => {
    const src = e.getAttribute('src') || '';
    if (!src) return;
    if (/^data:/i.test(src)) {
      if (!e.getAttribute('data-source') && !e.closest('[data-source]'))
        unsourced.push((e.alt || e.className || 'img').toString().slice(0,28));
    } else if (/^https?:/i.test(src)) remote.push(src);
  });
  ok(unsourced.length === 0, unsourced.length + ' embedded image(s) carry no data-source saying where '
     + 'they came from: ' + unsourced.slice(0,3).join(' | ') + '. Embedding is required (BLD 04b) but it '
     + 'erases provenance — put the original url on data-source so nobody downstream mistakes a '
     + 'generated or supplied plate for the client’s own photography');

  // 35 · THE PROVENANCE BLOCK. BLD 04 requires the file to open with a comment
  //      stating where this came from and — the half that gets dropped — what
  //      could NOT be reached. "Unverified" being empty is a claim; "Unverified"
  //      being absent is a build that never asked itself the question.
  let head = '';
  for (const n of document.childNodes) if (n.nodeType === 8) head += n.nodeValue;
  if (!head) { const w = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT);
    let c, i = 0; while ((c = w.nextNode()) && i++ < 6) head += c.nodeValue; }
  const missing = ['Source', 'Unverified'].filter(k => head.indexOf(k) < 0);
  ok(missing.length === 0, 'the provenance comment is missing ' + missing.join(' and ')
     + ' — BLD 04 requires the file to open with where this was read from AND what could not be '
     + 'reached. If STEP 0 needed the BLD 05a ladder, name the rung and the capture date here');

  console[F.length ? 'error' : 'log'](F.length ? F : 'self-check clean');
})();
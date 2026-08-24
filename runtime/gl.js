/* ═══════════════════════════════════════════════════════════════════════════
   GL RUNTIME · v1 — one scroll loop, one --p per element. No library.
   INLINE THIS FILE at the end of <body>.

   Without this file every element still renders fully visible, because
   @property --p has initial-value 1. JS only adds motion; it never gates
   readability. That is the whole safety model.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var d  = document, root = d.documentElement;
  /* Everything that HIDES content is gated on this class. If this script never runs —
     blocked, errored, an old browser — the page stays fully visible instead of showing
     a screen of 8%-opacity ghosts. Visible is the base state; motion is the enhancement. */
  root.classList.add('gl-on');
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  /* ── grain, as an inline SVG turbulence (no network) ───────────────────── */
  root.style.setProperty('--gl-grain-url',
    "url(\"data:image/svg+xml;utf8," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140">' +
      '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3"/>' +
      '<feColorMatrix type="saturate" values="0"/></filter>' +
      '<rect width="140" height="140" filter="url(#n)" opacity="0.5"/></svg>') + "\")");

  /* ── 1 · SPLIT TEXT ────────────────────────────────────────────────────────
     Lines are measured by laying out words and watching offsetTop change.
     Characters are ALWAYS inline-block — a block char-span produced a 4851px
     tall <h1> on a shipped page. */
  function split(el) {
    var mode = el.getAttribute('data-gl-split') || 'line';
    if (el.dataset.glSplitDone) return; el.dataset.glSplitDone = '1';
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    el.textContent = '';

    if (mode === 'char') {
      text.split('').forEach(function (c) {
        var s = d.createElement('span');
        s.className = 'gl-ch'; s.textContent = c === ' ' ? ' ' : c;
        el.appendChild(s);
      });
      return;
    }
    /* line mode: build word spans, group by offsetTop, wrap each group */
    var words = text.split(' ').map(function (w) {
      var s = d.createElement('span'); s.textContent = w + ' ';
      s.style.display = 'inline-block'; el.appendChild(s); return s;
    });
    var groups = [], last = null;
    words.forEach(function (w) {
      var t = w.offsetTop;
      if (last === null || Math.abs(t - last) > 2) { groups.push([]); last = t; }
      groups[groups.length - 1].push(w.textContent);
    });
    el.textContent = '';
    groups.forEach(function (g) {
      var line = d.createElement('span'); line.className = 'gl-line';
      var inner = d.createElement('span'); inner.className = 'gl-lineinner';
      inner.textContent = g.join('').trim();
      line.appendChild(inner); el.appendChild(line);
    });
  }

  /* ── 2 · ODOMETER ─────────────────────────────────────────────────────────
     Digits roll to their value when the band is reached. Cell height comes
     from --dh in CSS and is never computed here — one source of truth. */
  function odo(el) {
    if (el.dataset.glOdoDone) return; el.dataset.glOdoDone = '1';
    /* The number MUST live in the HTML as text: <span data-gl-odo>2014</span>.
       Then it is readable with no JS, and this only upgrades it to a roll. */
    var raw = (el.textContent.trim() || el.getAttribute('data-gl-odo') || '').trim();
    el.textContent = ''; el.classList.add('gl-odo');
    el.setAttribute('aria-label', raw);      /* the strip reads as "0123456789" otherwise */
    el.setAttribute('role', 'text');
    raw.split('').forEach(function (ch) {
      if (!/[0-9]/.test(ch)) {
        var lit = d.createElement('span'); lit.textContent = ch; el.appendChild(lit); return;
      }
      var win = d.createElement('span'); win.className = 'gl-digit';
      var strip = d.createElement('span'); strip.className = 'gl-strip';
      for (var i = 0; i <= 9; i++) { var s = d.createElement('span'); s.textContent = i; strip.appendChild(s); }
      win.setAttribute('aria-hidden', 'true');
      win.appendChild(strip); win.dataset.v = ch; el.appendChild(win);
    });
    if (RM) { roll(el); return; }
    /* Re-arm on exit. An operator scrolled back up and found the counter dead:
       "all effects still need to be active regardless of direction of scroll."
       Never unobserve — the page is scrubbed in both directions, always. */
    var armed = true;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && armed) { armed = false; roll(el); }
        else if (!e.isIntersecting && !armed) { armed = true; reset(el); }
      });
    }, { threshold: .35 }).observe(el);
  }
  function reset(el) {
    el.querySelectorAll('.gl-digit').forEach(function (dg) {
      dg.firstChild.style.setProperty('--d', '0');
    });
  }
  function roll(el) {
    el.querySelectorAll('.gl-digit').forEach(function (dg, i) {
      setTimeout(function () { dg.firstChild.style.setProperty('--d', dg.dataset.v); }, RM ? 0 : i * 70);
    });
  }

  /* ── 3 · THE SCROLL LOOP ──────────────────────────────────────────────────
     ONE rAF loop. Only elements currently near the viewport are measured.
     `entry` completes by 35% cover so nothing is ever faint at rest.
     `cover`  runs the full traversal, for parallax / push / reframe. */
  var tracked = [], active = new Set();
  function register(el, mode) {
    if (mode === 'both') {                 /* a second, independent tracker for --pc */
      var proxy = { el: el, m: 'both' };
      el.__glBoth = true; both.push(el); io.observe(el); return;
    }
    el.__glMode = mode; tracked.push(el); io.observe(el);
  }
  var both = [];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? active.add(e.target) : active.delete(e.target); });
    /* CRITICAL: elements already on screen at load get no scroll event, so without
       this they stay parked at their start state forever — a hero stuck at opacity
       0.08. Recompute whenever the active set changes. */
    onScroll();
  }, { rootMargin: '30% 0px 30% 0px' });

  var ticking = false;
  function frame() {
    ticking = false;
    var vh = innerHeight;
    active.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (el.__glBoth) el.style.setProperty('--pc', clamp((vh - r.top) / (vh + r.height)).toFixed(4));
      if (!el.__glMode) return;
      var p;
      if (el.__glMode === 'cover') {
        p = clamp((vh - r.top) / (vh + r.height));
      } else {
        /* Entry begins 18% BEFORE the element clears the fold and finishes once it
           has risen 40% into the viewport. The lead-in matters: without it, anything
           sitting at the bottom edge is still near-transparent, and a reader who
           stops there sees a half-empty screen. */
        p = clamp((vh * 1.18 - r.top) / (vh * 0.78));
        if (el.__glStagger) p = clamp(p - el.__glStagger * 0.07);   /* sequence, not all at once */
      }
      /* ARRIVED IS ARRIVED. The entry curve is a function of how far an element has
         risen, so anything resting inside the viewport but low in it sits mid-curve and
         stays there — a hero sub-headline measured 0.594 opacity and read as washed-out
         grey, which looked like a contrast fault and was not one. It came back on every
         scroll up, too. An element wholly on screen is finished entering, whatever route
         it took, so it is completed here rather than pinned once at load. */
      var mid = r.top + r.height / 2;
      if (mid > vh * 0.06 && mid < vh * 0.94) p = 1;
      el.style.setProperty('--p', p.toFixed(4));
    });
    var h = d.body.scrollHeight - vh;
    root.style.setProperty('--gp', h > 0 ? clamp(scrollY / h).toFixed(4) : '0');
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  /* ── 4 · POINTER — additive only. Never load-bearing; iPad has no cursor. ── */
  function pointer() {
    if (RM) return;
    var tx = .5, ty = .5, cx = .5, cy = .5, raf = 0;
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX / innerWidth; ty = e.clientY / innerHeight;
      if (!raf) raf = requestAnimationFrame(ease);
    }, { passive: true });
    function ease() {
      cx += (tx - cx) * .12; cy += (ty - cy) * .12;
      root.style.setProperty('--mx', cx.toFixed(4));
      root.style.setProperty('--my', cy.toFixed(4));
      raf = (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) ? requestAnimationFrame(ease) : 0;
    }
  }

  /* ── 5 · BOOT ─────────────────────────────────────────────────────────── */
  function boot() {
    d.querySelectorAll('[data-gl-split]').forEach(split);
    d.querySelectorAll('[data-gl-odo]').forEach(odo);

    if (RM) { d.querySelectorAll('[data-gl-reveal],[data-gl-wipe],[data-gl-track]')
                .forEach(function (e) { e.style.setProperty('--p', '1'); }); return; }

    d.querySelectorAll('[data-gl-reveal],[data-gl-wipe],[data-gl-track],[data-gl-split]')
      .forEach(function (e) { e.style.setProperty('--p', '0'); register(e, 'entry'); });
    /* the same elements ALSO get full-traversal progress, so they keep moving
       after they have arrived. A page whose reveals finish and then freeze is
       exactly the "4 of 11 stretches dead" failure. */
    d.querySelectorAll('[data-gl-reveal]').forEach(function (e) { register(e, 'both'); });
    /* wipe and track were driven by the entry observer, so they fired once and froze —
       the operator called that out by name: reveals on entry are not a scroll experience.
       Driving them from POSITION means they run both ways and stay alive the whole time
       the element is on screen. */
    d.querySelectorAll('[data-gl-parallax],[data-gl-push],[data-gl-reframe],[data-gl-wipe],[data-gl-track],.gl-layers,.gl-seam,.gl-duo,.gl-hero,.gl-band,.gl-hold,.gl-split > figure > img,.gl-num > figure')
      .forEach(function (e) { register(e, 'cover'); });
    d.querySelectorAll('.gl-hero,.gl-band,.gl-split,.gl-num,.gl-hold').forEach(function (e) { e.__glBoth = true; io.observe(e); });
    /* gallery / list / quote / facts stagger like cards */
    d.querySelectorAll('.gl-gallery,.gl-list,.gl-quote,.gl-facts').forEach(function (grid) {
      [].forEach.call(grid.children, function (c, i) {
        c.__glStagger = i; c.style.setProperty('--p', '0'); register(c, 'entry');
      });
    });
    /* card grids stagger: each child gets its own entry progress, offset by index */
    d.querySelectorAll('.gl-cards').forEach(function (grid) {
      [].forEach.call(grid.children, function (c, i) {
        c.__glStagger = i; c.style.setProperty('--p', '0'); register(c, 'entry');
      });
    });
    /* split children inherit their parent's --p, so they need no registration */

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    addEventListener('load', onScroll);            /* images change layout */
    frame(); requestAnimationFrame(frame);
    /* belt and braces for first paint: fonts and images settle late */
    setTimeout(onScroll, 60); setTimeout(onScroll, 300); setTimeout(onScroll, 900);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(onScroll);
    pointer();
  }
  d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', boot) : boot();
})();

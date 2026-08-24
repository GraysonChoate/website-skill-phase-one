(() => {
  const KEY = 'gl-protect';
  const cs = e => getComputedStyle(e);
  const key = e => {
    const p = e.parentElement;
    const i = p ? [...p.children].indexOf(e) : 0;
    return e.tagName.toLowerCase() + (e.className && typeof e.className === 'string'
      ? '.' + e.className.trim().split(/\s+/).join('.') : '') + '[' + i + ']'
      + ((e.innerText || '').trim().slice(0,18) ? ' "' + (e.innerText || '').trim().slice(0,18) + '"' : '');
  };
  // every way an element can be alive, in one flat list
  const fx = e => {
    const s = cs(e), out = [];
    const push = (label, v) => { if (v && v !== 'none' && v !== 'normal' && v !== '0s') out.push(label + ':' + v); };
    push('anim', s.animationName);
    (s.transitionProperty || '').split(',').map(x => x.trim())
      .filter(x => x && x !== 'none').forEach(x => out.push('trans:' + x));
    ['filter','maskImage','webkitMaskImage','clipPath','mixBlendMode','backdropFilter','backgroundImage','transform']
      .forEach(p => push(p, s[p]));
    ['::before','::after'].forEach(q => {
      const ps = getComputedStyle(e, q);
      if (ps.content && ps.content !== 'none') {
        out.push(q + ':present');
        if (ps.animationName && ps.animationName !== 'none') out.push(q + ' anim:' + ps.animationName);
      }
    });
    // a fill that vanished is a lost effect, but the exact colour changes for
    // legitimate reasons — so track only whether there IS one
    const _c = document.createElement('canvas'); _c.width = _c.height = 1;
    const _x = _c.getContext('2d'); _x.fillStyle = s.backgroundColor; _x.fillRect(0,0,1,1);
    if (_x.getImageData(0,0,1,1).data[3] > 20) out.push('filled');
    if (parseFloat(s.borderTopWidth) >= 1) out.push('bordered');
    // is it actually painting? an effect made invisible has been removed
    const r = e.getBoundingClientRect();
    out.push('paints:' + (parseFloat(s.opacity) > 0.02 && s.visibility !== 'hidden'
      && s.display !== 'none' && r.width > 0 && r.height > 0));
    return out;
  };
  const take = sel => {
    const root = document.querySelector(sel);
    if (!root) { console.error('PROTECT: nothing matches ' + sel); return null; }
    const map = {};
    [root, ...root.querySelectorAll('*')].forEach(e => { map[key(e)] = fx(e); });
    return map;
  };

  window.protect = sel => {
    const now = take(sel); if (!now) return;
    const store = JSON.parse(sessionStorage.getItem(KEY) || '{}');
    const before = store[sel];
    if (!before) {
      store[sel] = now; sessionStorage.setItem(KEY, JSON.stringify(store));
      console.log('PROTECT: ' + Object.keys(now).length + ' elements in ' + sel + ' recorded. '
        + 'Edit, reload, then run protect("' + sel + '") again.');
      return;
    }
    const lost = [], gone = [], dark = [];
    Object.keys(before).forEach(k => {
      if (!now[k]) { gone.push(k); return; }
      const had = before[k], has = now[k];
      const missing = had.filter(f => !f.startsWith('paints:') && has.indexOf(f) < 0);
      if (missing.length) lost.push(k + '  —  lost ' + missing.join(', '));
      if (had.indexOf('paints:true') >= 0 && has.indexOf('paints:false') >= 0) dark.push(k);
    });
    const R = [];
    if (gone.length) R.push('REMOVED FROM THE DOM (' + gone.length + '): ' + gone.join(' | '));
    if (dark.length) R.push('STILL THERE BUT NO LONGER PAINTING (' + dark.length + '): ' + dark.join(' | ')
      + '  —  invisible is removed, whatever the CSS says');
    if (lost.length) R.push('EFFECTS LOST (' + lost.length + '):\n  ' + lost.join('\n  '));
    console[R.length ? 'error' : 'log'](R.length
      ? ['PROTECT — you changed things you were not asked to change:', ...R].join('\n')
      : 'PROTECT: nothing was lost in ' + sel);
    delete store[sel]; sessionStorage.setItem(KEY, JSON.stringify(store));
  };
  console.log('PROTECT ready. protect("<selector>") before an edit, and again after.');
})();
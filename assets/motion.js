/* Motion layer for Familia Cortes Bakery: press ink, re-render pops, sliding indicators,
   tab and step transitions, scroll reveals, count-ups and the add-to-order flight.
   Everything goes through window.FX so site.js and studio.js stay readable.
   Honours prefers-reduced-motion: every effect becomes a no-op. */
(function () {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';       /* long settle, same as --ease */
  const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'; /* small overshoot for pops */
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const vis = el => !!(el && el.offsetParent !== null && el.getClientRects().length);
  const anim = (el, kf, o) => (RM || !el || !el.animate) ? null : el.animate(kf, Object.assign({ duration: 520, easing: OUT, fill: 'backwards' }, o));

  const FX = { reduced: RM };

  /* ---------- small building blocks ---------- */
  FX.pop = (el, k) => anim(el, [{ transform: `scale(${k || 0.9})` }, { transform: 'scale(1.04)', offset: 0.55 }, { transform: 'none' }], { duration: 460, easing: 'ease-out', fill: 'none' });
  FX.shake = el => anim(el, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out', fill: 'none' });

  /* staggered entrance for a list of elements; kinds give each type its own move */
  const KIND = {
    up: [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
    soft: [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
    mask: [{ opacity: 0, clipPath: 'inset(0 0 100% 0)', transform: 'translateY(0.25em)' }, { opacity: 1, clipPath: 'inset(0 0 -20% 0)', transform: 'none' }],
    img: [{ clipPath: 'inset(100% 0 0 0)', transform: 'scale(1.1)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }],
    drop: [{ opacity: 0, transform: 'translateY(-26px) rotate(-7deg)' }, { opacity: 1 }],
    wave: [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }],
    track: [{ opacity: 0, letterSpacing: '.34em' }, { opacity: 1 }],
    left: [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }]
  };
  FX.in = (els, kind, o) => {
    o = o || {};
    const kf = KIND[kind] || KIND.up, step = o.step == null ? 45 : o.step, cap = o.cap || 14;
    els.forEach((el, i) => {
      let k = kf;
      if (kind === 'drop') { const r = getComputedStyle(el).transform; k = [kf[0], { opacity: 1, transform: r === 'none' ? 'none' : r }]; }
      anim(el, k, { delay: (o.delay || 0) + Math.min(i, cap) * step, duration: o.duration || (kind === 'img' ? 1000 : kind === 'mask' ? 760 : 560) });
    });
  };

  /* ---------- count-up for money and quantities ---------- */
  FX.count = (els, delay) => {
    if (RM) return;
    els.forEach(el => {
      const txt = el.textContent.trim(), m = txt.match(/^(\$?)([\d,]+)$/);
      if (!m) return;
      const end = Number(m[2].replace(/,/g, '')); if (!end) return;
      const fmt = v => m[1] + Math.round(v).toLocaleString('en-US');
      const t0 = performance.now() + (delay || 0), dur = 820;
      el.textContent = fmt(0);
      const tick = now => {
        const p = Math.min(1, Math.max(0, (now - t0) / dur));
        el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1 && el.isConnected) requestAnimationFrame(tick); else el.textContent = txt;
      };
      requestAnimationFrame(tick);
    });
  };
  FX.bars = (root, delay) => $$('.bars .b', root).forEach((b, i) => anim(b, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { delay: (delay || 0) + i * 60, duration: 900 }));

  /* ---------- studio views ---------- */
  FX.page = root => {
    if (RM || !root) return;
    FX.in($$('.vh h1', root), 'mask');
    FX.in($$('.vh p, .vh .label, .vh .acts > *', root), 'up', { delay: 120, step: 50 });
    FX.in($$('.nums > div', root), 'up', { delay: 160, step: 70 });
    FX.count($$('.nums b, .bake b', root), 200);
    FX.in($$('.chips > *', root), 'soft', { delay: 140, step: 22, cap: 10 });
    FX.in($$('.mcal > *', root), 'wave', { delay: 160, step: 7, cap: 45, duration: 480 });
    FX.in($$('.main h2, .studio h2', root), 'up', { delay: 220, step: 60 });
    FX.in($$('.list > *, .bake li, .notes-list li, .bars li, .edit-row, .set > *, .lede, .main > .hint', root).filter(e => !e.closest('.mcal')), 'soft', { delay: 260, step: 28, cap: 16 });
    FX.bars(root, 400);
  };
  FX.soft = root => {
    if (RM || !root) return;
    FX.in($$('.list > *, .bake li, .notes-list li, .bars li, .empty-row', root), 'soft', { step: 24, cap: 16, duration: 420 });
    FX.count($$('.nums b, .bake b', root));
    FX.bars(root, 80);
  };
  FX.slide = (el, dir, o) => {
    if (!el) return;
    anim(el, [{ opacity: 0, transform: `translateX(${(dir || 1) * 26}px)` }, { opacity: 1, transform: 'none' }], Object.assign({ duration: 480 }, o));
  };
  /* fade the old view out, swap, play the new one in */
  let swapping = null;
  FX.swap = (root, fn, after) => {
    if (RM || !root || !root.children.length) { fn(); after && after(); return; }
    if (swapping) swapping.cancel();
    const a = root.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
    swapping = a;
    a.onfinish = () => { swapping = null; fn(); a.cancel(); (after || FX.page)(root); };
    a.oncancel = () => { if (swapping === a) swapping = null; };
  };

  /* order sheet contents (site and studio) */
  FX.sheet = body => {
    if (RM || !body) return;
    const kids = Array.from(body.children);
    kids.forEach((k, i) => k.classList.contains('ticket')
      ? FX.in([k], 'drop', { delay: 120 + i * 50, duration: 700 })
      : FX.in([k], 'up', { delay: 120 + i * 50 }));
    FX.in($$('.lines .line, .flow span, .text-row', body), 'soft', { delay: 220, step: 35 });
  };
  /* stamp slam on the confirmation ticket, with a short burst of sprinkles */
  FX.stamp = stamp => {
    if (RM || !stamp) return;
    anim(stamp, [{ opacity: 0, transform: 'scale(2.4) rotate(24deg)' }, { opacity: 1, transform: 'scale(.92) rotate(6deg)', offset: .7 }, { opacity: 1, transform: 'rotate(8deg)' }], { delay: 520, duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' });
    setTimeout(() => {
      if (!stamp.isConnected) return;
      const r = stamp.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const cols = ['#c42b3f', '#2446a6', '#2a1d18', '#c9ddf6'];
      for (let i = 0; i < 16; i++) {
        const d = document.createElement('i'); d.className = 'fx-sprinkle';
        d.style.cssText = `left:${cx}px;top:${cy}px;background:${cols[i % 4]};transform:rotate(${i * 37}deg)`;
        document.body.appendChild(d);
        const ang = (i / 16) * Math.PI * 2 + Math.random() * .4, dist = 50 + Math.random() * 60;
        const a = d.animate([{ transform: `translate(-50%,-50%) rotate(${i * 37}deg)`, opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist + 30}px)) rotate(${i * 37 + 200}deg)`, opacity: 0 }],
          { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
        a.onfinish = () => d.remove();
      }
    }, 860);
  };

  /* ---------- add to order: a small token flies to the bag, the count bumps ---------- */
  FX.fly = from => {
    if (RM || !from) return;
    const r = from.getBoundingClientRect(), sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    requestAnimationFrame(() => {
      const target = [document.querySelector('.top .bag'), document.querySelector('.bar .pill')].find(t => vis(t) && t.getBoundingClientRect().bottom > 0 && t.getBoundingClientRect().top < innerHeight);
      /* bag scrolled away: fly up toward where it lives and fade out at the top edge */
      const bag = document.querySelector('.top .bag');
      const t = target ? target.getBoundingClientRect() : (vis(bag) ? bag.getBoundingClientRect() : { left: innerWidth - 80, width: 0, top: 0, height: 0 });
      const tx = t.left + t.width / 2, ty = target ? t.top + t.height / 2 : -20;
      const d = document.createElement('i'); d.className = 'fx-token'; document.body.appendChild(d);
      const midX = (sx + tx) / 2, midY = Math.min(sy, ty) - 90;
      const a = d.animate([
        { transform: `translate(${sx}px, ${sy}px) translate(-50%,-50%) scale(.4)`, opacity: 0 },
        { transform: `translate(${sx}px, ${sy - 10}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: .12 },
        { transform: `translate(${midX}px, ${midY}px) translate(-50%,-50%) scale(.9)`, offset: .55 },
        { transform: `translate(${tx}px, ${ty}px) translate(-50%,-50%) scale(.35)`, opacity: .9 }
      ], { duration: 720, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      a.onfinish = () => { d.remove(); if (target) FX.pop(target, .92); $$('[data-count]').forEach(c => FX.pop(c, .5)); };
    });
  };

  /* ---------- sliding indicators (language switch, studio tabs, order steps) ---------- */
  FX.ind = (box, active, kind) => {
    if (!box) return;
    let ind = box.querySelector(':scope > .fx-ind');
    if (!ind) { ind = document.createElement('i'); ind.className = 'fx-ind fx-ind-' + kind; ind.setAttribute('aria-hidden', 'true'); box.appendChild(ind); box.classList.add('fx-has-ind'); }
    if (!active || !vis(active)) { ind.style.opacity = '0'; return; }
    let kindNow = kind;
    if (kind === 'tab') kindNow = getComputedStyle(box).display === 'flex' ? 'line' : 'dot';
    if (kind === 'step') kindNow = 'line';
    ind.dataset.k = kindNow;
    let x = active.offsetLeft, y = active.offsetTop, w = active.offsetWidth, h = active.offsetHeight;
    if (kindNow === 'dot') { x = 0; y = y + h / 2 - 3; w = 6; h = 6; }
    if (kindNow === 'line') { y = y + h - 2; h = 2; if (kind === 'step') y += 6; }
    const prev = ind.dataset.pos ? ind.dataset.pos.split(',').map(Number) : null;
    Object.assign(ind.style, { opacity: '1', width: w + 'px', height: h + 'px', transform: `translate(${x}px, ${y}px)` });
    ind.dataset.pos = [x, y, w, h].join(',');
    if (prev && !RM && (prev[0] !== x || prev[1] !== y)) {
      const stretch = kindNow === 'dot' ? [{ transform: `translate(${prev[0]}px, ${prev[1]}px)`, height: '6px' }, { height: Math.min(40, Math.abs(y - prev[1]) * .6 + 6) + 'px', offset: .45 }, { transform: `translate(${x}px, ${y}px)`, height: '6px' }]
        : [{ transform: `translate(${prev[0]}px, ${prev[1]}px)`, width: prev[2] + 'px' }, { transform: `translate(${x}px, ${y}px)`, width: w + 'px' }];
      ind.animate(stretch, { duration: 560, easing: SPRING });
    }
  };
  const langInd = () => $$('.lang').forEach(l => FX.ind(l, l.querySelector('[aria-pressed="true"]'), 'pill'));

  /* ---------- press ink on everything you can tap ---------- */
  const TAP = '.pill, .chip, .opt, .orow, .mday, .day, .seg span, .lang button, .stepper button, .cal-head button, .tabs a, .cats a, .drop, .close, .link, summary, .rail-mark, .top nav a, .mark';
  const INKED = '.pill, .chip, .opt, .orow, .mday, .day, .seg span, .stepper button, .cal-head button, .drop';
  document.addEventListener('pointerdown', e => {
    if (RM || e.button > 0) return;
    const el = e.target.closest(INKED); if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    const ink = document.createElement('i'); ink.className = 'fx-ink';
    ink.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    el.appendChild(ink);
    const a = ink.animate([{ transform: 'scale(0)', opacity: .32 }, { transform: 'scale(1)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
    a.onfinish = () => ink.remove();
  }, { passive: true });

  /* when a click re-renders the element you pressed, pop its replacement so the press still lands */
  const sig = el => {
    const attrs = Array.from(el.attributes).filter(a => a.name.startsWith('data-') && a.name !== 'data-i18n');
    return attrs.length ? el.tagName.toLowerCase() + attrs.map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : null;
  };
  document.addEventListener('click', e => {
    if (RM) return;
    const el = e.target.closest(TAP); if (!el) return;
    const s = sig(el);
    setTimeout(() => {
      if (el.isConnected) { if (el.matches('[aria-pressed], .chip, .day, .mday')) FX.pop(el, .94); return; }
      const twin = s && document.querySelector(s);
      if (!twin) return;
      FX.pop(twin, .9);
      const st = twin.closest('.stepper'); if (st) FX.pop(st.querySelector('span'), .4);
    }, 0);
  }, true);

  /* checkbox and radio toggles get a small pop on their label */
  document.addEventListener('change', e => {
    const t = e.target; if (!t.matches('input[type="checkbox"], input[type="radio"]')) return;
    FX.pop(t.closest('label') || t, .94);
  });

  /* ---------- FAQ: height follows open and close ---------- */
  document.addEventListener('click', e => {
    const s = e.target.closest('details > summary'); if (!s || RM) return;
    const d = s.parentElement; e.preventDefault();
    if (d._fx) d._fx.cancel();
    const start = d.offsetHeight;
    const opening = !d.open;
    if (opening) d.open = true;
    const end = opening ? d.scrollHeight : s.offsetHeight;
    d.style.overflow = 'hidden';
    const a = d.animate([{ height: start + 'px' }, { height: end + 'px' }], { duration: opening ? 520 : 380, easing: OUT });
    d._fx = a;
    if (opening) { const p = d.querySelector('p'); if (p) anim(p, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { delay: 90, duration: 420 }); }
    a.onfinish = () => { if (!opening) d.open = false; d.style.overflow = ''; d._fx = null; };
    a.oncancel = () => { d.style.overflow = ''; };
  });

  /* ---------- language switch: indicator slides, visible copy settles in ---------- */
  document.addEventListener('fc:lang', () => {
    langInd();
    if (RM) return;
    const vh = innerHeight;
    $$('[data-i18n], [data-menu] .name, [data-menu] h3, .opt').filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && r.width; })
      .slice(0, 80).forEach((el, i) => anim(el, [{ opacity: 0, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0)' }], { delay: Math.min(i, 30) * 8, duration: 420, fill: 'none' }));
  });

  /* ---------- error text: shake the message as it appears ---------- */
  const watch = new MutationObserver(ms => {
    ms.forEach(m => {
      const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!t) return;
      if (t.matches('[role="alert"], .err') && t.textContent.trim()) { FX.shake(t); const f = t.closest('form'); const bad = f && f.querySelector('[aria-invalid="true"], input'); if (bad && t.matches('[data-gate-err]')) FX.shake(bad); }
      if (t.matches('[data-out]') && t.children.length) {
        const tk = t.querySelector('.ticket');
        FX.in(tk ? [tk] : [], 'drop', { duration: 720 });
        FX.in($$('.timeline li', t), 'left', { delay: 260, step: 90 });
        FX.in($$('.timeline li.on', t), 'soft', { delay: 320, step: 90 });
      }
    });
  });

  /* ---------- scroll reveals: each kind of thing arrives its own way ---------- */
  const REVEAL = [
    ['.band h2, .page h1, footer .big, .cat-head h3', 'mask'],
    ['.band .label, footer .label', 'track'],
    ['.custom .pics img, .cat-head img', 'img'],
    ['.fountains .ticket', 'drop'],
    ['.strip li, .faq details, .fountains .pair .pill, footer .cols > div, .cats a', 'up'],
    ['.lede, .menu-side .note, .custom .txt > div, .prose > *, .page form .two, .page form > div', 'up'],
    ['[data-menu] .row', 'soft']
  ];
  function reveals() {
    if (RM || !('IntersectionObserver' in window)) return;
    const kindOf = new Map();
    REVEAL.forEach(([sel, k]) => $$(sel).forEach(el => { if (!kindOf.has(el)) kindOf.set(el, k); }));
    const io = new IntersectionObserver(entries => {
      const batch = entries.filter(en => en.isIntersecting).map(en => en.target).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      const groups = {};
      batch.forEach(el => { io.unobserve(el); const k = kindOf.get(el); (groups[k] = groups[k] || []).push(el); });
      Object.keys(groups).forEach(k => { FX.in(groups[k], k, { step: k === 'soft' ? 35 : 70 }); groups[k].forEach(el => { el.style.opacity = ''; }); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    kindOf.forEach((k, el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.9) return; /* already on screen: leave it be */
      el.style.opacity = '0';
      io.observe(el);
    });
  }

  /* hero photos unmask on load */
  function hero() {
    if (RM) return;
    const p1 = document.querySelector('.stage .p1'), p2 = document.querySelector('.stage .p2'), stub = document.querySelector('.stub');
    if (p1) anim(p1, KIND.img, { delay: 150, duration: 1200 });
    if (p2) anim(p2, KIND.img, { delay: 420, duration: 1100 });
    if (stub) FX.in([stub], 'drop', { delay: 380, duration: 900 });
  }

  function init() {
    document.documentElement.classList.add('fx');
    langInd();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(langInd);
    addEventListener('resize', () => { langInd(); document.dispatchEvent(new CustomEvent('fx:resize')); });
    watch.observe(document.body, { subtree: true, childList: true, characterData: true });
    hero();
    reveals();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);

  window.FX = FX;
})();

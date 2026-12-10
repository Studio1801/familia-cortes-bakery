/* Customer site: menu, order panel, calendar and confirmation. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FX = window.FX || new Proxy({}, { get: () => () => {} });
  const CATS = ['cakes', 'cupcakes', 'bundles', 'extras', 'fountains'];

  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('fc-cart')) || []; } catch (e) {}
  let draft = { step: 1, date: null, window: 'afternoon', fulfillment: 'pickup', details: {} };
  let month = null;
  let lastOrder = null;

  const saveCart = () => { try { localStorage.setItem('fc-cart', JSON.stringify(cart)); } catch (e) {} };
  const L = () => window.LANG();
  const nm = it => it[L() === 'es' ? 'es' : 'en'];
  const cartItems = () => cart.filter(l => { const it = FC.item(l.id); return it && !it.hidden && !it.soldOut; });
  const count = () => cartItems().reduce((s, l) => s + l.qty, 0);
  const hasCake = () => cartItems().some(l => FC.item(l.id).cake);
  const hasFountain = () => cartItems().some(l => FC.item(l.id).fountain);

  function add(id, opt) {
    const it = FC.item(id); if (!it || it.soldOut || it.hidden) return;
    opt = opt || it.opts[0].id;
    const l = cart.find(x => x.id === id && x.opt === opt);
    if (l) { if (it.fountain) return open(); l.qty++; } else cart.push({ id, opt, qty: 1 });
    saveCart(); refresh();
    if (it.fountain) open();
  }

  /* ---------- menu ---------- */
  function renderMenu() {
    const menu = FC.menu().filter(m => !m.hidden && !m.fountain);
    const box = $('[data-menu]');
    box.innerHTML = CATS.filter(c => c !== 'fountains').map(c => {
      const items = menu.filter(m => m.cat === c); if (!items.length) return '';
      const photo = items.find(i => i.photo);
      return `<div class="cat" id="cat-${c}"><div class="cat-head"><h3>${esc(T(c))}</h3>${photo ? `<img class="load" src="assets/${photo.photo}" alt="${esc(nm(photo))}" loading="lazy" width="112" height="112">` : ''}</div>` +
        items.map(it => {
          const opts = it.opts.map(op => {
            const inCart = cart.find(l => l.id === it.id && l.opt === op.id);
            const lab = op[L() === 'es' ? 'es' : 'en'];
            const price = (op.from ? T('from') + ' ' : '') + FC.money(op.price);
            return `<button type="button" class="opt" data-add="${it.id}" data-opt="${op.id}" aria-pressed="${inCart ? 'true' : 'false'}" aria-label="${esc(T('add') + ' ' + nm(it) + (lab ? ', ' + lab : '') + ', ' + price)}">${lab ? esc(lab) + ' · ' : ''}${esc(price)}${inCart ? ` <span class="q">×${inCart.qty}</span>` : ' <span aria-hidden="true">+</span>'}</button>`;
          }).join('');
          return `<div class="row${it.soldOut ? ' off' : ''}"><div><div class="name">${esc(nm(it))}</div>${it.soldOut ? `<div class="tag">${esc(T('soldOut'))}</div>` : ''}</div><div></div><div class="opts">${opts}</div></div>`;
        }).join('') + '</div>';
    }).join('');
    $('[data-cats]').innerHTML = CATS.map(c => {
      const n = FC.menu().filter(m => m.cat === c && !m.hidden).length;
      return n ? `<a href="${c === 'fountains' ? '#fountains' : '#cat-' + c}">${esc(T(c))}<span>${n}</span></a>` : '';
    }).join('');
    $$('[data-price]').forEach(el => { const it = FC.item(el.dataset.price); if (it) el.textContent = FC.money(it.opts[0].price); });
    $$('.fountains [data-add]').forEach(b => { const it = FC.item(b.dataset.add); b.disabled = !it || it.soldOut || it.hidden; });
    imgs();
  }

  function renderAvail() {
    const n = FC.nextOpen([{ id: 'layer' }]);
    const big = $('[data-next]'), sub = $('[data-next-sub]');
    big.classList.remove('sk'); sub.classList.remove('sk');
    if (n) { const i = FC.dayInfo(n); big.textContent = FC.fmtDate(n, L()); sub.textContent = T('spotsLeft')(i.left, i.cap); }
    else { big.textContent = T('noDates'); sub.textContent = ''; }
    const f = FC.nextOpen([{ id: 'f-choc' }]); const fb = $('[data-fnext]');
    fb.classList.remove('sk'); fb.textContent = f ? FC.fmtDate(f, L(), { weekday: 'long', month: 'long', day: 'numeric' }) : T('noDates');
  }

  function refresh() {
    const n = count();
    $$('[data-count]').forEach(e => e.textContent = n);
    $$('[data-bar-total]').forEach(e => e.textContent = FC.money(FC.totalOf(cartItems())));
    document.body.classList.toggle('has-items', n > 0);
    $('.bar').hidden = n === 0;
    renderMenu();
    if ($('#panel').classList.contains('open')) renderPanel();
  }

  /* ---------- panel ---------- */
  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    if (draft.step === 4) draft = { step: 1, date: null, window: 'afternoon', fulfillment: 'pickup', details: {} };
    const p = $('#panel'); p.classList.add('open'); p.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderPanel(); FX.sheet($('[data-body]')); FX.in([$('[data-foot]')], 'up', { delay: 260 });
    setTimeout(() => $('.close', p).focus(), 60);
  }
  function close() {
    const p = $('#panel'); p.classList.remove('open'); p.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  function summary(items) {
    const t = FC.totalOf(items), dep = Math.round(t * FC.load().settings.depositPercent / 100);
    return `<div class="sum"><div><span>${esc(T('deposit'))} (${FC.load().settings.depositPercent}%)</span><span>${FC.money(dep)}</span></div>
      <div><span>${esc(T('balance'))}</span><span>${FC.money(t - dep)}</span></div>
      <div class="tot"><span>${esc(T('estimate'))}</span><span>${FC.money(t)}</span></div></div>
      ${FC.hasFrom(items) ? `<p class="hint">${esc(T('fromNote'))}</p>` : ''}`;
  }

  function renderPanel() {
    const body = $('[data-body]'), foot = $('[data-foot]');
    $$('[data-stepsnav] span').forEach((s, i) => i + 1 === draft.step ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'));
    FX.ind($('[data-stepsnav]'), $('[data-stepsnav] [aria-current]'), 'step');
    const items = cartItems();
    if (draft.step === 1) {
      body.innerHTML = `<h3 id="sheet-h">${esc(T('yourOrder'))}</h3>` + (items.length ? `<div class="lines">${items.map(l => {
        const it = FC.item(l.id), { op } = FC.lineOf(l);
        return `<div class="line"><div>${esc(FC.lineLabel(l, L()))}<div class="hint">${(op.from ? T('from') + ' ' : '') + FC.money(op.price)}</div></div>
          <div class="stepper" role="group" aria-label="${esc(FC.lineLabel(l, L()))}"><button type="button" data-dec="${l.id}|${l.opt}" aria-label="-1">&minus;</button><span>${l.qty}</span><button type="button" data-inc="${l.id}|${l.opt}" aria-label="+1"${it.fountain ? ' disabled' : ''}>+</button></div></div>`;
      }).join('')}</div>${summary(items)}` : `<p class="empty">${esc(T('emptyBag'))}</p>`);
      foot.innerHTML = items.length ? `<button class="pill go" type="button" data-step="2">${esc(T('next'))}: ${esc(T('chooseDate'))}</button>` : `<a class="pill" href="#menu" data-close>${esc(T('toMenu'))}</a>`;
    }
    if (draft.step === 2) {
      if (!month) { const n = FC.nextOpen(items) || FC.today(); month = n.slice(0, 7); }
      body.innerHTML = `<h3 id="sheet-h">${esc(T('chooseDate'))}</h3>${calendar(items)}<p class="legend">${esc(T('legend'))}${hasFountain() ? ' ' + esc(T('fountainNote')) : ''}</p>
        <div class="field"><span>${esc(T('time'))}</span><div class="seg">${['morning', 'afternoon', 'evening'].map(w => `<label><input type="radio" name="win" value="${w}"${draft.window === w ? ' checked' : ''}><span>${esc(T(w))}</span></label>`).join('')}</div></div>`;
      foot.innerHTML = `<button class="pill go" type="button" data-step="3"${draft.date ? '' : ' disabled'}>${esc(draft.date ? T('next') + ': ' + FC.fmtDate(draft.date, L()) : T('pickDay'))}</button><button class="link" type="button" data-step="1">${esc(T('back'))}</button>`;
    }
    if (draft.step === 3) {
      const d = draft.details;
      body.innerHTML = `<h3 id="sheet-h">${esc(T('yourInfo'))}</h3><form id="of" novalidate>
        <fieldset><div class="two"><label class="field">${esc(T('name'))}<input name="name" autocomplete="name" required maxlength="80" value="${esc(draft.name || '')}"></label>
        <label class="field">${esc(T('phone'))}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" value="${esc(draft.phone || '')}"></label></div>
        <label class="field">${esc(T('email'))}<input name="email" type="email" autocomplete="email" maxlength="120" value="${esc(draft.email || '')}"></label></fieldset>
        <fieldset><legend class="field">${esc(T('howGet'))}</legend><div class="seg">${['pickup', 'delivery'].map(f => `<label><input type="radio" name="ful" value="${f}"${draft.fulfillment === f ? ' checked' : ''}><span>${esc(T(f))}</span></label>`).join('')}</div>
        <label class="field" data-addr${draft.fulfillment === 'delivery' ? '' : ' hidden'}>${esc(T('address'))}<input name="address" autocomplete="street-address" maxlength="160" value="${esc(draft.address || '')}"></label></fieldset>
        ${hasCake() ? `<fieldset><legend class="field" style="font-size:22px;letter-spacing:-.01em">${esc(T('cakeDetails'))}</legend>
          <div class="two"><label class="field">${esc(T('occasion'))}<input name="occasion" maxlength="80" placeholder="${esc(T('occasionPh'))}" value="${esc(d.occasion || '')}"></label>
          <label class="field">${esc(T('flavor'))}<input name="flavor" maxlength="80" placeholder="${esc(T('flavorPh'))}" value="${esc(d.flavor || '')}"></label></div>
          <label class="field">${esc(T('colors'))}<input name="colors" maxlength="120" placeholder="${esc(T('colorsPh'))}" value="${esc(d.colors || '')}"></label>
          <label class="field">${esc(T('writing'))}<input name="writing" maxlength="60" value="${esc(d.writing || '')}"></label>
          <label class="drop">${draft.photo ? `<img src="${draft.photo}" alt="">` : ''}<span>${esc(draft.photo ? T('photoChange') : T('photoAdd'))}</span><input type="file" accept="image/*" name="photo" class="sr"></label></fieldset>` : ''}
        <label class="field">${esc(T('notes'))}<textarea name="notes" maxlength="600" placeholder="${esc(T('notesPh'))}">${esc(draft.notes || '')}</textarea></label>
        <label class="check"><input type="checkbox" name="allergy" required${draft.allergy ? ' checked' : ''}><span>${esc(T('allergyOk'))}</span></label>
        <label class="check"><input type="checkbox" name="agree" required${draft.agree ? ' checked' : ''}><span>${esc(T('agree'))} <a href="terms.html" target="_blank">${esc(T('terms'))}</a></span></label>
        <p class="err" data-err role="alert"></p></form>${summary(items)}`;
      foot.innerHTML = `<button class="pill go" type="submit" form="of">${esc(T('placeOrder'))} · ${FC.fmtDate(draft.date, L())}</button><button class="link" type="button" data-step="2">${esc(T('back'))}</button>`;
    }
    if (draft.step === 4 && lastOrder) {
      const o = lastOrder;
      body.innerHTML = `<h3 id="sheet-h">${esc(T('doneH'))}</h3>
        <div class="ticket done-ticket"><div class="no"><span>${esc(T('orderNo'))}</span><span>${esc(FC.fmtDate(o.date, L()))}</span></div>
        <div class="big" style="color:var(--carbon)">${esc(o.id)}</div><span class="stamp">${esc(T('received'))}</span>
        <div class="perf"></div><dl class="kv"><dt>${esc(T('date'))}</dt><dd>${esc(FC.fmtDate(o.date, L(), { weekday: 'long', month: 'long', day: 'numeric' }))}, ${esc(T(o.window).toLowerCase())}</dd>
        <dt>${esc(T('howGet'))}</dt><dd>${esc(T(o.fulfillment))}</dd>
        <dt>${esc(T('total'))}</dt><dd>${FC.money(o.total)}</dd><dt>${esc(T('depositDue'))}</dt><dd>${FC.money(o.deposit)}</dd></dl>
        <div class="perf"></div><div class="hint">${o.items.map(l => esc(l.qty + ' × ' + FC.lineLabel(l, L()))).join('<br>')}</div></div>
        <p>${esc(T('doneP'))}</p><dl class="kv"><dt>${esc(T('payHow'))}</dt><dd>${esc(FC.load().settings.payInstructions)}</dd></dl><p class="hint">${esc(T('saveNo'))}</p>`;
      foot.innerHTML = `<a class="pill go" href="track/?o=${encodeURIComponent(o.id)}">${esc(T('track'))}</a><button class="link" type="button" data-close>${esc(T('keepShopping'))}</button>`;
    }
  }

  function calendar(items) {
    const first = FC.parse(month + '-01');
    const startPad = first.getDay();
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const minMonth = FC.today().slice(0, 7);
    const maxMonth = FC.addDays(FC.today(), 100).slice(0, 7);
    const dows = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i).toLocaleDateString(L() === 'es' ? 'es-MX' : 'en-US', { weekday: 'narrow' }));
    let cells = '';
    for (let i = 0; i < startPad; i++) cells += '<span></span>';
    const fountain = items.some(l => FC.item(l.id).fountain), plain = items.some(l => !FC.item(l.id).fountain);
    for (let d = 1; d <= days; d++) {
      const ds = month + '-' + String(d).padStart(2, '0');
      const i = FC.dayInfo(ds); const ok = FC.canBook(ds, items);
      let note = '';
      if (i.past || i.tooSoon) note = i.past ? '' : T('soon');
      else if (i.closed) note = T('closed');
      else if (plain && i.left < 1) note = T('full');
      else if (fountain && i.fountainLeft < 1) note = T('fFull');
      else note = plain ? i.left + ' ' + T('left') : T('fLeft');
      cells += `<button type="button" class="day" data-day="${ds}"${ok ? '' : ' disabled'} aria-pressed="${draft.date === ds}" aria-label="${esc(FC.fmtDate(ds, L(), { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + note)}"><span>${d}</span><small>${esc(note)}</small></button>`;
    }
    const title = first.toLocaleDateString(L() === 'es' ? 'es-MX' : 'en-US', { month: 'long', year: 'numeric' });
    return `<div class="cal-head"><button type="button" data-month="-1" aria-label="Previous month"${month <= minMonth ? ' disabled' : ''}>&larr;</button><b>${esc(title)}</b><button type="button" data-month="1" aria-label="Next month"${month >= maxMonth ? ' disabled' : ''}>&rarr;</button></div>
      <div class="cal">${dows.map(d => `<span class="dow">${esc(d)}</span>`).join('')}${cells}</div>`;
  }

  function grab(form) {
    const f = new FormData(form);
    draft.name = (f.get('name') || '').trim(); draft.phone = (f.get('phone') || '').trim(); draft.email = (f.get('email') || '').trim();
    draft.fulfillment = f.get('ful') || 'pickup'; draft.address = (f.get('address') || '').trim();
    draft.notes = (f.get('notes') || '').trim(); draft.allergy = !!f.get('allergy'); draft.agree = !!f.get('agree');
    ['occasion', 'flavor', 'colors', 'writing'].forEach(k => { if (f.has(k)) draft.details[k] = (f.get(k) || '').trim(); });
  }

  function submit(form) {
    grab(form);
    $$('[aria-invalid]', form).forEach(e => e.removeAttribute('aria-invalid'));
    const bad = [];
    if (!draft.name) bad.push(['name', T('req')]);
    if (draft.phone.replace(/\D/g, '').replace(/^1/, '').length !== 10) bad.push(['phone', T('badPhone')]);
    if (draft.fulfillment === 'delivery' && !draft.address) bad.push(['address', T('needAddress')]);
    if (!draft.allergy) bad.push(['allergy', T('req')]);
    if (!draft.agree) bad.push(['agree', T('req')]);
    if (bad.length) {
      bad.forEach(([n]) => form.elements[n] && form.elements[n].setAttribute('aria-invalid', 'true'));
      $('[data-err]').textContent = T('fix') + ' ' + bad.map(b => b[1]).filter((v, i, a) => a.indexOf(v) === i).join(' ');
      form.elements[bad[0][0]].focus(); return;
    }
    const items = cartItems().map(l => ({ id: l.id, opt: l.opt, qty: l.qty }));
    if (!FC.canBook(draft.date, items)) { draft.step = 2; draft.date = null; renderPanel(); return; }
    const d = draft.details; const details = {};
    Object.keys(d).forEach(k => { if (d[k]) details[k] = d[k]; });
    lastOrder = FC.placeOrder({ name: draft.name, phone: draft.phone, email: draft.email, lang: L(), date: draft.date, window: draft.window,
      fulfillment: draft.fulfillment, address: draft.fulfillment === 'delivery' ? draft.address : '', items, details, notes: draft.notes, photo: draft.photo || null });
    cart = []; saveCart();
    draft.step = 4; refresh(); renderAvail(); renderPanel();
    $('.sheet').scrollTop = 0; FX.ind($('[data-stepsnav]'), $('[data-stepsnav] [aria-current]'), 'step');
    FX.sheet($('[data-body]')); FX.stamp($('.stamp'));
  }

  function shrink(file) {
    return new Promise((res, rej) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, 640 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .78)); };
      img.onerror = rej; img.src = url;
    });
  }

  function imgs() { $$('img.load').forEach(i => { if (i.complete) i.classList.remove('load'); else i.addEventListener('load', () => i.classList.remove('load'), { once: true }); }); }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const a = t.closest('[data-add]'); if (a) { if (!a.disabled) FX.fly(a); add(a.dataset.add, a.dataset.opt); return; }
    if (t.closest('[data-open]')) { open(); return; }
    if (t.closest('[data-close]')) { close(); return; }
    const st = t.closest('[data-step]');
    if (st) { const f = $('#of'); if (f) grab(f); const was = draft.step; draft.step = Number(st.dataset.step); renderPanel(); $('.sheet').scrollTop = 0;
      const dir = draft.step > was ? 1 : -1; FX.slide($('[data-body]'), dir); FX.in(Array.from($('[data-body]').children), 'soft', { delay: 60, step: 40 }); FX.in([$('[data-foot]')], 'soft', { delay: 120 }); return; }
    const day = t.closest('[data-day]'); if (day && !day.disabled) { draft.date = day.dataset.day; renderPanel(); FX.pop($('[data-foot] .pill'), .94); return; }
    const mo = t.closest('[data-month]'); if (mo) { const d = FC.parse(month + '-01'); d.setMonth(d.getMonth() + Number(mo.dataset.month)); month = FC.iso(d).slice(0, 7); renderPanel(); const dir = Number(mo.dataset.month); FX.slide($('.cal'), dir, { duration: 420 }); FX.slide($('.cal-head b'), dir, { duration: 420 }); return; }
    const inc = t.closest('[data-inc]'), dec = t.closest('[data-dec]');
    if (inc || dec) {
      const [id, opt] = (inc || dec).dataset[inc ? 'inc' : 'dec'].split('|');
      const l = cart.find(x => x.id === id && x.opt === opt); if (!l) return;
      l.qty += inc ? 1 : -1; if (l.qty < 1) cart = cart.filter(x => x !== l);
      saveCart(); refresh(); return;
    }
    const j = t.closest('[data-jump]'); if (j) { e.preventDefault(); const el = $('#cat-' + j.dataset.jump); if (el) el.scrollIntoView(); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'win') draft.window = t.value;
    if (t.name === 'ful') { draft.fulfillment = t.value; const a = $('[data-addr]'); if (a) a.hidden = t.value !== 'delivery'; }
    if (t.name === 'photo' && t.files[0]) { const f = $('#of'); grab(f); shrink(t.files[0]).then(u => { draft.photo = u; renderPanel(); }).catch(() => {}); }
  });
  document.addEventListener('submit', e => { if (e.target.id === 'of') { e.preventDefault(); submit(e.target); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#panel').classList.contains('open')) close();
    if (e.key === 'Tab' && $('#panel').classList.contains('open')) {
      const f = $$('.sheet button:not([disabled]), .sheet a, .sheet input, .sheet textarea, .sheet select').filter(x => x.offsetParent);
      if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('fc:lang', () => { refresh(); renderAvail(); });
  document.addEventListener('fc:changed', () => { refresh(); renderAvail(); });

  refresh(); renderAvail(); imgs();
})();

/* Owner studio for Familia Cortes Bakery. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FX = window.FX || new Proxy({}, { get: () => () => {} });
  const D = () => FC.load();
  const SITE = location.origin + location.pathname.replace(/studio\/?(index\.html)?$/, '');

  const LABEL = { new: 'New request', confirmed: 'Confirmed', deposit: 'Deposit paid', baking: 'Baking', ready: 'Ready', done: 'Picked up', cancelled: 'Cancelled' };
  const NEXT = { new: ['confirmed', 'Confirm order'], confirmed: ['deposit', 'Deposit received'], deposit: ['baking', 'Start baking'], baking: ['ready', 'Mark ready'], ready: ['done', 'Picked up'] };
  const WIN = { morning: '9 to 12', afternoon: '12 to 4', evening: '4 to 7' };
  const first = n => String(n || '').split(' ')[0];
  const fd = (s, o) => FC.fmtDate(s, 'en', o);
  const itemsText = (o, lang) => o.items.map(l => l.qty + ' × ' + FC.lineLabel(l, lang || 'en')).join(', ');
  const owed = o => Math.max(0, o.total - (o.paid || 0));
  const live = () => D().orders.filter(o => o.status !== 'cancelled');

  let tab = 'today', filter = 'open', query = '', calMonth = FC.today().slice(0, 7), calDay = null, bakeRange = 3, moneyMonth = 0;

  /* ---------- gate ---------- */
  function unlock(fromForm) {
    const go = () => { $('[data-gate]').hidden = true; $('[data-app]').hidden = false; route();
      if (fromForm) FX.in($$('.rail-mark, .tabs a, .rail-note'), 'left', { step: 40, delay: 60 }); };
    if (fromForm && !FX.reduced) { $('[data-gate]').classList.add('fx-out'); setTimeout(go, 340); } else go();
  }
  try { if (sessionStorage.getItem('fc-studio') === '1') unlock(); } catch (e) {}
  $('[data-gate-form]').addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.pin.value.trim() === '1801') { try { sessionStorage.setItem('fc-studio', '1'); } catch (x) {} unlock(true); }
    else $('[data-gate-err]').textContent = 'That PIN is not right.';
  });

  function toast(msg) { const t = $('[data-toast]'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); }

  /* ---------- text messages ---------- */
  function texts(o) {
    const es = o.lang === 'es', s = D().settings;
    const date = FC.fmtDate(o.date, es ? 'es' : 'en', { weekday: 'long', month: 'long', day: 'numeric' });
    const link = SITE + 'track/?o=' + o.id;
    const items = itemsText(o, o.lang);
    const occ = o.details && o.details.occasion;
    return es ? [
      ['Confirm', `¡Hola ${first(o.name)}! Somos Familia Cortes Bakery. Tu pedido ${o.id} para el ${date} está confirmado: ${items}. Total ${FC.money(o.total)}. Un anticipo de ${FC.money(o.deposit)} aparta tu fecha. ${s.payInstructions} Sigue tu pedido aquí: ${link}`],
      ['Deposit reminder', `Hola ${first(o.name)}, te recordamos el anticipo de ${FC.money(o.deposit)} para tu pedido ${o.id} del ${date}. Sin anticipo no podemos apartar la fecha. ¡Gracias!`],
      ['Ready', `¡Hola ${first(o.name)}! Tu pedido ${o.id} está listo. ${o.fulfillment === 'delivery' ? 'Vamos en camino.' : 'Puedes recogerlo hoy.'} Falta pagar ${FC.money(owed(o))}.`],
      ['Thank you and review', `¡Gracias por tu pedido, ${first(o.name)}! Si te gustó, una reseña en Facebook ayuda mucho a nuestra panadería familiar: https://www.facebook.com/familiacortesbake`],
      ['Next year reminder', `¡Hola ${first(o.name)}! El año pasado horneamos para ${occ || 'tu celebración'}. ¿Quieres apartar la fecha de este año? Pide aquí: ${SITE}`]
    ] : [
      ['Confirm', `Hi ${first(o.name)}! This is Familia Cortes Bakery. Your order ${o.id} for ${date} is confirmed: ${items}. Total ${FC.money(o.total)}. A ${FC.money(o.deposit)} deposit holds your date. ${s.payInstructions} Track it here: ${link}`],
      ['Deposit reminder', `Hi ${first(o.name)}, a friendly reminder about the ${FC.money(o.deposit)} deposit for order ${o.id} on ${date}. We can only hold the date once it is in. Thank you!`],
      ['Ready', `Hi ${first(o.name)}! Your order ${o.id} is ready. ${o.fulfillment === 'delivery' ? 'We are on our way.' : 'You can pick it up today.'} Balance due: ${FC.money(owed(o))}.`],
      ['Thank you and review', `Thank you for your order, ${first(o.name)}! If you loved it, a quick review on Facebook helps our family bakery a lot: https://www.facebook.com/familiacortesbake`],
      ['Next year reminder', `Hi ${first(o.name)}! Last year we baked for ${occ || 'your celebration'}. Want to save this year's date? Order here: ${SITE}`]
    ];
  }
  const smsHref = (phone, body) => 'sms:' + phone.replace(/[^\d+]/g, '') + '?&body=' + encodeURIComponent(body);

  /* ---------- views ---------- */
  const row = o => `<button class="orow" type="button" data-order="${o.id}"><span class="id">${o.id}</span><span class="when">${esc(fd(o.date))}</span><span class="who">${esc(o.name)}</span><span class="what">${esc(itemsText(o))}</span><span class="amt">${FC.money(o.total)}</span><span class="st ${o.status}">${LABEL[o.status]}</span></button>`;
  const rows = (list, emptyMsg) => `<div class="list">${list.length ? list.map(row).join('') : `<div class="empty-row">${esc(emptyMsg)}</div>`}</div>`;
  const byDate = (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id);

  function bakeTotals(from, days) {
    const to = FC.addDays(from, days - 1);
    const os = live().filter(o => o.date >= from && o.date <= to && !['done'].includes(o.status));
    const map = {};
    os.forEach(o => o.items.forEach(l => { const k = FC.lineLabel(l); map[k] = (map[k] || 0) + l.qty; }));
    return { os, list: Object.entries(map).sort((a, b) => b[1] - a[1]) };
  }

  function celebrations() {
    const t = FC.today(), out = [];
    const seen = new Set();
    D().orders.filter(o => o.status === 'done' && o.details && o.details.occasion).forEach(o => {
      const next = FC.addDays(o.date, 365); const gap = FC.daysBetween(t, next);
      const already = D().orders.some(x => x.phone === o.phone && x.date > FC.addDays(o.date, 300));
      if (gap >= 0 && gap <= 60 && !already && !seen.has(o.phone)) { seen.add(o.phone); out.push({ o, next, gap }); }
    });
    return out.sort((a, b) => a.gap - b.gap);
  }

  const V = {};
  V.today = () => {
    const t = FC.today(), all = live();
    const newOnes = all.filter(o => o.status === 'new').sort(byDate);
    const todays = all.filter(o => o.date === t && o.status !== 'done').sort(byDate);
    const depositsDue = all.filter(o => o.status === 'confirmed');
    const week = all.filter(o => o.date >= t && o.date <= FC.addDays(t, 6));
    const bake = bakeTotals(FC.addDays(t, 1), 2);
    const cel = celebrations();
    const hr = new Date().getHours();
    return `<div class="vh"><div><p class="label">${esc(fd(t, { weekday: 'long', month: 'long', day: 'numeric' }))}</p><h1>${hr < 12 ? 'Good morning.' : hr < 18 ? 'Good afternoon.' : 'Good evening.'}</h1></div>
      <div class="acts"><a class="pill" href="#calendar">Open calendar</a></div></div>
      <div class="nums"><div class="${newOnes.length ? 'hot' : ''}"><b>${newOnes.length}</b><span>New requests to answer</span></div>
        <div><b>${todays.length}</b><span>Going out today</span></div>
        <div><b>${FC.money(depositsDue.reduce((s, o) => s + o.deposit, 0))}</b><span>Deposits to collect (${depositsDue.length})</span></div>
        <div><b>${week.length}</b><span>Orders in the next 7 days</span></div></div>
      <div class="cols2"><div>
        <h2>Needs your answer <small>Confirm each one by text</small></h2>${rows(newOnes, 'All caught up. No new requests.')}
        <h2>Going out today</h2>${rows(todays, 'Nothing is due today.')}
      </div><div>
        <h2>Bake list <small>Tomorrow and the day after</small></h2>
        ${bake.list.length ? `<ul class="bake">${bake.list.map(([k, q]) => `<li><b>${q}</b><span>${esc(k)}</span></li>`).join('')}</ul>` : '<p class="empty-row">Nothing to bake yet.</p>'}
        <p style="margin-top:12px"><a class="link" href="#bake">Full bake list with cake notes</a></p>
        <h2>Celebrations coming back <small>Ordered a year ago</small></h2>
        ${cel.length ? `<div class="list">${cel.map(c => `<div class="text-row"><span>${esc(c.o.name)}: ${esc(c.o.details.occasion)}<br><small class="hint">Around ${esc(fd(c.next))}</small></span><a class="link" href="${smsHref(c.o.phone, texts(c.o)[4][1])}">Text</a><button class="link" type="button" data-copy="${esc(texts(c.o)[4][1])}">Copy</button></div>`).join('')}</div>` : '<p class="empty-row">No celebrations coming up in the next 60 days.</p>'}
      </div></div>`;
  };

  V.orders = () => {
    const all = D().orders;
    const groups = { open: o => !['done', 'cancelled'].includes(o.status), new: o => o.status === 'new', confirmed: o => o.status === 'confirmed', deposit: o => ['deposit', 'baking'].includes(o.status), ready: o => o.status === 'ready', done: o => o.status === 'done', cancelled: o => o.status === 'cancelled', all: () => true };
    const names = { open: 'Open', new: 'New', confirmed: 'Waiting on deposit', deposit: 'Paid and baking', ready: 'Ready', done: 'Picked up', cancelled: 'Cancelled', all: 'All' };
    const q = query.toLowerCase();
    const list = all.filter(groups[filter]).filter(o => !q || (o.id + ' ' + o.name + ' ' + o.phone + ' ' + itemsText(o)).toLowerCase().includes(q))
      .sort(filter === 'done' || filter === 'all' ? (a, b) => byDate(b, a) : byDate);
    return `<div class="vh"><h1>Orders.</h1><div class="acts"><button class="pill" type="button" data-csv>Download for Excel</button></div></div>
      <div class="chips">${Object.keys(groups).map(k => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${filter === k}">${names[k]}<b>${all.filter(groups[k]).length}</b></button>`).join('')}
      <input class="search" type="search" placeholder="Search name, phone, order or item" value="${esc(query)}" data-search aria-label="Search orders"></div>
      ${rows(list, 'No orders here.')}`;
  };

  V.calendar = () => {
    const s = D().settings, t = FC.today();
    const f = FC.parse(calMonth + '-01'), pad = f.getDay(), days = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate();
    let cells = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span class="dow">${d.toUpperCase()}</span>`).join('');
    for (let i = 0; i < pad; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const ds = calMonth + '-' + String(d).padStart(2, '0'), i = FC.dayInfo(ds);
      const os = live().filter(o => o.date === ds).sort(byDate);
      cells += `<button type="button" class="mday${i.closed ? ' off' : ''}${ds < t ? ' past' : ''}${ds === t ? ' today' : ''}" data-cday="${ds}" aria-pressed="${calDay === ds}" aria-label="${esc(fd(ds))}: ${os.length} orders${i.closed ? ', closed' : ''}">
        <span class="d">${d}<small>${i.closed ? 'Closed' : i.used + '/' + i.cap + (i.fountains ? ' · F' : '')}</small></span>${os.slice(0, 3).map(o => `<span class="o ${o.status}">${esc(first(o.name))} · ${esc(FC.lineLabel(o.items[0]))}</span>`).join('')}${os.length > 3 ? `<span class="o">+${os.length - 3} more</span>` : ''}</button>`;
    }
    const sel = calDay && live().filter(o => o.date === calDay).sort(byDate);
    const blocked = calDay && s.blockedDates.includes(calDay);
    return `<div class="vh"><h1>${esc(f.toLocaleDateString('en-US', { month: 'long' }))}<br><span style="color:var(--soft)">${f.getFullYear()}</span></h1>
      <div class="acts"><button class="pill" type="button" data-cm="-1" aria-label="Previous month">&larr;</button><button class="pill" type="button" data-cm="0">This month</button><button class="pill" type="button" data-cm="1" aria-label="Next month">&rarr;</button></div></div>
      <p class="hint" style="margin-bottom:12px">Each day shows orders taken out of ${s.ordersPerDay}. F means a fountain is booked. Customers cannot pick full or closed days.</p>
      <div class="mcal">${cells}</div>
      ${calDay ? `<h2>${esc(fd(calDay, { weekday: 'long', month: 'long', day: 'numeric' }))}<button class="pill" type="button" data-block="${calDay}">${blocked ? 'Open this day again' : 'Close this day'}</button></h2>${rows(sel, blocked ? 'Closed. Customers cannot book this day.' : 'No orders on this day.')}` : ''}`;
  };

  V.bake = () => {
    const from = FC.addDays(FC.today(), bakeRange === 1 ? 1 : 0);
    const b = bakeTotals(from, bakeRange === 1 ? 1 : bakeRange);
    const cakes = b.os.filter(o => o.details && Object.keys(o.details).length).sort(byDate);
    return `<div class="vh"><h1>Bake list.</h1><div class="acts"><button class="pill" type="button" onclick="window.print()">Print</button></div></div>
      <div class="chips">${[[1, 'Tomorrow'], [3, 'Next 3 days'], [7, 'Next 7 days']].map(([v, l]) => `<button class="chip" type="button" data-range="${v}" aria-pressed="${bakeRange === v}">${l}</button>`).join('')}</div>
      <div class="cols2"><div>${b.list.length ? `<ul class="bake">${b.list.map(([k, q]) => `<li><b>${q}</b><span>${esc(k)}</span></li>`).join('')}</ul>` : '<p class="empty-row">Nothing to bake in this range.</p>'}</div>
      <div><h2 style="margin-top:0">Cake notes</h2><ul class="notes-list">${cakes.map(o => `<li><span class="id">${o.id} · ${esc(fd(o.date))}</span><span>${esc(itemsText(o))}</span><span class="hint">${esc(Object.entries(o.details).map(([k, v]) => k + ': ' + v).join(' · '))}</span>${o.notes ? `<span class="hint">Note: ${esc(o.notes)}</span>` : ''}</li>`).join('') || '<li class="hint">No cake notes in this range.</li>'}</ul></div></div>`;
  };

  V.customers = () => {
    const map = {};
    D().orders.filter(o => o.status !== 'cancelled').forEach(o => {
      const k = o.phone.replace(/\D/g, '');
      const c = map[k] = map[k] || { name: o.name, phone: o.phone, lang: o.lang, orders: 0, spent: 0, last: '', o };
      c.orders++; c.spent += o.status === 'done' ? o.total : 0; if (o.date > c.last) { c.last = o.date; c.o = o; c.name = o.name; }
    });
    const list = Object.values(map).sort((a, b) => b.spent - a.spent);
    const cel = celebrations();
    return `<div class="vh"><div><h1>Customers.</h1><p>${list.length} people, ${list.filter(c => c.orders > 1).length} came back more than once.</p></div></div>
      <h2 style="margin-top:0">Celebrations coming back <small>A birthday or party from a year ago</small></h2>
      ${cel.length ? `<div class="list">${cel.map(c => `<div class="text-row"><span>${esc(c.o.name)}: ${esc(c.o.details.occasion)} <small class="hint">around ${esc(fd(c.next))}</small></span><a class="link" href="${smsHref(c.o.phone, texts(c.o)[4][1])}">Text reminder</a><button class="link" type="button" data-copy="${esc(texts(c.o)[4][1])}">Copy</button></div>`).join('')}</div>` : '<p class="empty-row">None in the next 60 days.</p>'}
      <h2>Everyone</h2><div class="list">${list.map(c => `<button class="orow" type="button" data-order="${c.o.id}" style="grid-template-columns:1.2fr 1fr 90px 110px 110px"><span class="who">${esc(c.name)}</span><span class="what">${esc(c.phone)} · ${c.lang === 'es' ? 'Español' : 'English'}</span><span>${c.orders} order${c.orders > 1 ? 's' : ''}</span><span class="amt">${FC.money(c.spent)}</span><span class="hint">Last ${esc(fd(c.last, c.last.slice(0, 4) === FC.today().slice(0, 4) ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }))}</span></button>`).join('')}</div>`;
  };

  V.money = () => {
    const now = new Date(); const m = new Date(now.getFullYear(), now.getMonth() + moneyMonth, 1);
    const key = FC.iso(m).slice(0, 7);
    const os = live().filter(o => o.date.slice(0, 7) === key);
    const sales = os.reduce((s, o) => s + o.total, 0), got = os.reduce((s, o) => s + (o.paid || 0), 0);
    const owedAll = live().filter(o => o.status !== 'new').reduce((s, o) => s + owed(o), 0);
    const by = {}; os.forEach(o => o.items.forEach(l => { const it = FC.item(l.id); const k = it ? it.en : l.id; by[k] = (by[k] || 0) + FC.lineOf(l).op.price * l.qty; }));
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8), max = top.length ? top[0][1] : 1;
    const fountain = os.filter(o => o.items.some(l => (FC.item(l.id) || {}).fountain)).reduce((s, o) => s + o.total, 0);
    return `<div class="vh"><h1>Money.</h1><div class="acts"><button class="pill" type="button" data-mm="-1">&larr;</button><button class="pill" type="button" data-mm="0">${esc(m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))}</button><button class="pill" type="button" data-mm="1">&rarr;</button></div></div>
      <div class="nums"><div><b>${FC.money(sales)}</b><span>Orders this month (${os.length})</span></div><div><b>${FC.money(got)}</b><span>Collected so far</span></div>
        <div class="${owedAll ? 'hot' : ''}"><b>${FC.money(owedAll)}</b><span>Still owed, all confirmed orders</span></div><div><b>${FC.money(os.length ? Math.round(sales / os.length) : 0)}</b><span>Average order</span></div></div>
      <div class="cols2"><div><h2>What sold <small>by order total</small></h2><ul class="bars">${top.map(([k, v]) => `<li><span>${esc(k)}</span><span class="b" style="width:${Math.max(4, v / max * 100)}%"></span><span class="v">${FC.money(v)}</span></li>`).join('') || '<li class="hint">No orders this month.</li>'}</ul></div>
      <div><h2>Fountains</h2><p class="lede">${FC.money(fountain)} of ${FC.money(sales)} this month came from fountain bookings.</p>
      <h2>Records</h2><p class="hint">Download every order for taxes or your accountant.</p><p style="margin-top:12px"><button class="pill" type="button" data-csv>Download for Excel</button></p></div></div>`;
  };

  V.menu = () => `<div class="vh"><div><h1>Menu.</h1><p>Change a price or mark something sold out. The website updates right away.</p></div><div class="acts"><a class="pill" href="../#menu" target="_blank">See the website menu</a></div></div>
    <div class="list">${FC.menu().map(it => `<div class="edit-row"><span>${esc(it.en)}<br><small class="hint">${esc(it.es)}</small></span>
      <span class="ops">${it.opts.map(op => `<label>${esc(op.en || 'Price')} $<input type="number" min="0" step="1" value="${op.price}" data-price-of="${it.id}|${op.id}" aria-label="${esc(it.en + ' ' + (op.en || '') + ' price')}"></label>`).join('')}</span>
      <span class="toggles"><label><input type="checkbox" data-sold="${it.id}"${it.soldOut ? ' checked' : ''}> Sold out</label><label><input type="checkbox" data-hide="${it.id}"${it.hidden ? ' checked' : ''}> Hide</label></span></div>`).join('')}</div>`;

  V.settings = () => {
    const s = D().settings;
    return `<div class="vh"><h1>Settings.</h1></div><form class="set" data-set>
      <div class="three"><label class="field">Orders per day<input type="number" name="ordersPerDay" min="1" max="30" value="${s.ordersPerDay}"></label>
      <label class="field">Fountains per day<input type="number" name="fountainsPerDay" min="0" max="5" value="${s.fountainsPerDay}"></label>
      <label class="field">Days of notice<input type="number" name="leadDays" min="0" max="30" value="${s.leadDays}"></label></div>
      <label class="field">Deposit to hold a date (%)<input type="number" name="depositPercent" min="0" max="100" value="${s.depositPercent}"></label>
      <fieldset><legend class="field">Closed every week on</legend><div class="wd seg">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => `<label><input type="checkbox" name="cw" value="${i}"${s.closedWeekdays.includes(i) ? ' checked' : ''}><span>${d}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend class="field">Closed dates (vacations, holidays)</legend><div class="chips">${s.blockedDates.sort().map(d => `<button class="chip" type="button" data-unblock="${d}" aria-label="Open ${esc(fd(d))} again">${esc(fd(d))} &times;</button>`).join('') || '<span class="hint">None</span>'}</div>
      <div class="pay"><label class="field">Add a date<input type="date" name="bd" min="${FC.today()}"></label><button class="pill" type="button" data-addblock>Close that day</button></div></fieldset>
      <label class="field">How customers pay the deposit<textarea name="payInstructions" rows="3" maxlength="300">${esc(s.payInstructions)}</textarea></label>
      <div class="op-acts"><button class="pill go" type="submit">Save settings</button></div>
      <p class="hint">Preview only: <button class="link" type="button" data-reset>reset the made-up orders</button></p></form>`;
  };

  /* ---------- order sheet ---------- */
  function openOrder(id) {
    const o = FC.find(id); if (!o) return;
    const wasOpen = $('#op').classList.contains('open') && $('#op').dataset.id === id;
    const steps = ['new', 'confirmed', 'deposit', 'baking', 'ready', 'done'], at = steps.indexOf(o.status);
    const nx = NEXT[o.status];
    const det = o.details || {};
    $('[data-op-label]').textContent = 'Order ' + o.id;
    $('[data-op]').innerHTML = `<div class="ticket"><div class="no"><span>${o.id}</span><span>${LABEL[o.status]}</span></div>
      <div class="big" id="op-h">${esc(o.name)}</div>
      <div class="hint"><a href="tel:${esc(o.phone.replace(/[^\d+]/g, ''))}">${esc(o.phone)}</a>${o.email ? ' · ' + esc(o.email) : ''} · ${o.lang === 'es' ? 'Prefers Spanish' : 'Prefers English'}</div>
      <div class="perf"></div><dl class="kv"><dt>Date</dt><dd>${esc(fd(o.date, { weekday: 'long', month: 'long', day: 'numeric' }))}, ${WIN[o.window] || ''}</dd>
      <dt>${o.fulfillment === 'delivery' ? 'Delivery' : 'Pick up'}</dt><dd>${esc(o.address || 'At the bakery')}</dd>
      <dt>Items</dt><dd>${o.items.map(l => esc(l.qty + ' × ' + FC.lineLabel(l))).join('<br>')}</dd>
      ${Object.entries(det).map(([k, v]) => `<dt>${esc(k[0].toUpperCase() + k.slice(1))}</dt><dd>${esc(v)}</dd>`).join('')}
      ${o.notes ? `<dt>Notes</dt><dd>${esc(o.notes)}</dd>` : ''}</dl>
      ${o.photo ? `<div class="perf"></div><img class="photo-big" src="${o.photo}" alt="Customer inspiration photo">` : ''}
      <div class="perf"></div><dl class="kv"><dt>Total</dt><dd>${FC.money(o.total)}${FC.hasFrom(o.items) ? ' (has "from" prices, adjust if needed)' : ''}</dd><dt>Deposit</dt><dd>${FC.money(o.deposit)}</dd><dt>Paid</dt><dd>${FC.money(o.paid)}</dd><dt>Still owed</dt><dd>${FC.money(owed(o))}</dd></dl></div>
      ${o.status !== 'cancelled' ? `<div class="flow">${steps.map((s, i) => `<span class="${i < at ? 'on' : i === at ? 'now' : ''}">${LABEL[s]}</span>`).join('')}</div>` : ''}
      <div class="op-acts">${nx ? `<button class="pill go" type="button" data-adv="${o.id}">${nx[1]}</button>` : ''}${o.status !== 'cancelled' && o.status !== 'done' ? `<button class="pill" type="button" data-cancel="${o.id}">Cancel order</button>` : ''}${o.status === 'cancelled' ? `<button class="pill" type="button" data-restore="${o.id}">Restore order</button>` : ''}</div>
      <fieldset><legend class="label">Payments</legend><div class="pay">
        <label class="field">Amount $<input type="number" min="0" step="1" data-payamt value="${o.paid ? owed(o) : o.deposit}"></label>
        <button class="pill" type="button" data-pay="${o.id}">Record payment</button>
        <label class="field">Final total $<input type="number" min="0" step="1" data-totamt value="${o.total}"></label>
        <button class="pill" type="button" data-settotal="${o.id}">Update total</button></div></fieldset>
      <fieldset><legend class="label">Move date</legend><div class="pay"><label class="field">New date<input type="date" data-newdate value="${o.date}"></label><button class="pill" type="button" data-move="${o.id}">Move</button></div><p class="err" data-moveerr></p></fieldset>
      <fieldset><legend class="label">Text ${esc(first(o.name))} ${o.lang === 'es' ? '(in Spanish)' : ''}</legend><div class="texts">${texts(o).slice(0, 4).map(([k, v]) => `<div class="text-row"><span>${k}</span><a class="link" href="${smsHref(o.phone, v)}">Open in Messages</a><button class="link" type="button" data-copy="${esc(v)}">Copy</button></div>`).join('')}</div></fieldset>
      ${o.history && o.history.length ? `<div class="hist">${o.history.map(h => `<span>Was ${LABEL[h.s]} until ${esc(new Date(h.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</span>`).join('')}</div>` : ''}
      ${o.demo ? '<p class="hint">Made-up order for the preview.</p>' : ''}`;
    const p = $('#op'); p.classList.add('open'); p.setAttribute('aria-hidden', 'false'); p.dataset.id = o.id;
    document.body.style.overflow = 'hidden';
    if (wasOpen) { FX.pop($('.flow .now', p), .8); FX.pop($('.ticket .no span:last-child', p), .8); FX.count($$('.ticket .kv dd', p).filter(d => /^\$[\d,]+$/.test(d.textContent))); }
    else { FX.sheet($('[data-op]')); setTimeout(() => $('.close', p).focus(), 60); }
  }
  function closeOrder() { const p = $('#op'); p.classList.remove('open'); p.setAttribute('aria-hidden', 'true'); p.dataset.id = ''; document.body.style.overflow = ''; }
  function rerender() { render(); const id = $('#op').dataset.id; if (id) openOrder(id); }

  /* ---------- csv (cells starting with = + - @ are quoted so Excel never runs them) ---------- */
  function csv() {
    const safe = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const head = ['Order', 'Status', 'Date', 'Name', 'Phone', 'Email', 'Items', 'Pick up or delivery', 'Address', 'Total', 'Paid', 'Owed', 'Notes'];
    const lines = [head.map(safe).join(',')].concat(D().orders.slice().sort(byDate).map(o => [o.id, LABEL[o.status], o.date, o.name, o.phone, o.email, itemsText(o), o.fulfillment, o.address, o.total, o.paid, owed(o), o.notes].map(safe).join(',')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }));
    a.download = 'familia-cortes-orders-' + FC.today() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- routing ---------- */
  function render() {
    $('[data-view]').innerHTML = V[tab]();
    $$('[data-tab]').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const n = D().orders.filter(o => o.status === 'new').length; $('[data-newcount]').textContent = n || '';
    FX.ind($('.tabs'), $('[data-tab][aria-current]'), 'tab');
  }
  function route(animate) {
    const h = location.hash.slice(1), next = V[h] ? h : 'today';
    if (animate && next !== tab) { tab = next; FX.ind($('.tabs'), $(`[data-tab="${tab}"]`), 'tab'); FX.swap($('[data-view]'), render); return; }
    tab = next; render(); FX.page($('[data-view]'));
  }
  window.addEventListener('hashchange', () => { route(true); window.scrollTo({ top: 0, behavior: FX.reduced ? 'auto' : 'smooth' }); });
  document.addEventListener('fx:resize', () => FX.ind($('.tabs'), $('[data-tab][aria-current]'), 'tab'));
  document.addEventListener('fc:changed', rerender);

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const g = (sel) => t.closest(sel);
    let el;
    if ((el = g('[data-order]'))) return openOrder(el.dataset.order);
    if (g('[data-x]')) return closeOrder();
    if ((el = g('[data-copy]'))) { const txt = el.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Message copied'), () => toast('Copy not allowed here')); return; }
    if ((el = g('[data-adv]'))) { const o = FC.find(el.dataset.adv); const nx = NEXT[o.status]; const patch = { status: nx[0] };
      if (nx[0] === 'deposit' && (o.paid || 0) < o.deposit) patch.paid = o.deposit;
      if (nx[0] === 'done') patch.paid = o.total;
      FC.update(o.id, patch); toast(o.id + ': ' + LABEL[nx[0]]); return rerender(); }
    if ((el = g('[data-cancel]'))) { if (confirm('Cancel order ' + el.dataset.cancel + '? Its date opens up for other customers.')) { FC.update(el.dataset.cancel, { status: 'cancelled' }); toast('Order cancelled'); rerender(); } return; }
    if ((el = g('[data-restore]'))) { FC.update(el.dataset.restore, { status: 'new' }); return rerender(); }
    if ((el = g('[data-pay]'))) { const o = FC.find(el.dataset.pay); const amt = Math.max(0, Number($('[data-payamt]').value) || 0); if (!amt) return;
      const paid = Math.min(o.total, (o.paid || 0) + amt); const patch = { paid };
      if (['new', 'confirmed'].includes(o.status) && paid >= o.deposit) patch.status = 'deposit';
      FC.update(o.id, patch); toast(FC.money(amt) + ' recorded'); return rerender(); }
    if ((el = g('[data-settotal]'))) { const v = Math.max(0, Math.round(Number($('[data-totamt]').value) || 0)); const s = D().settings;
      FC.update(el.dataset.settotal, { total: v, deposit: Math.round(v * s.depositPercent / 100) }); toast('Total updated'); return rerender(); }
    if ((el = g('[data-move]'))) { const nd = $('[data-newdate]').value, o = FC.find(el.dataset.move); if (!nd || nd === o.date) return;
      const i = FC.dayInfo(nd, o.id), needSlot = o.items.some(l => !(FC.item(l.id) || {}).fountain), needF = o.items.some(l => (FC.item(l.id) || {}).fountain);
      if ((needSlot && i.left < 1) || (needF && i.fountainLeft < 1) || i.closed) { if (!confirm((i.closed ? 'That day is closed.' : 'That day is already full.') + ' Move it there anyway?')) return; }
      FC.update(o.id, { date: nd }); toast('Moved to ' + fd(nd)); return rerender(); }
    if ((el = g('[data-filter]'))) { filter = el.dataset.filter; render(); return FX.soft($('[data-view]')); }
    if ((el = g('[data-cday]'))) { calDay = el.dataset.cday; render(); const h = $('.main h2'); if (h) { FX.in([h], 'up'); FX.soft($('[data-view]')); h.scrollIntoView({ block: 'start', behavior: FX.reduced ? 'auto' : 'smooth' }); } return; }
    if ((el = g('[data-cm]'))) { const v = Number(el.dataset.cm); if (!v) calMonth = FC.today().slice(0, 7); else { const d = FC.parse(calMonth + '-01'); d.setMonth(d.getMonth() + v); calMonth = FC.iso(d).slice(0, 7); } calDay = null; render(); const dir = Number(el.dataset.cm) || 1; FX.in($$('.vh h1'), 'mask', { duration: 600 }); FX.slide($('.mcal'), dir); FX.in($$('.mcal .mday'), 'wave', { step: 6, cap: 40, duration: 420 }); return; }
    if ((el = g('[data-block]'))) { const s = D().settings, d = el.dataset.block; s.blockedDates = s.blockedDates.includes(d) ? s.blockedDates.filter(x => x !== d) : s.blockedDates.concat(d); FC.save(); render(); return FX.soft($('[data-view]')); }
    if ((el = g('[data-range]'))) { bakeRange = Number(el.dataset.range); render(); return FX.soft($('[data-view]')); }
    if ((el = g('[data-mm]'))) { const v = Number(el.dataset.mm); moneyMonth = v ? moneyMonth + v : 0; render(); FX.in($$('.nums > div'), 'soft', { step: 50 }); return FX.soft($('[data-view]')); }
    if (g('[data-csv]')) return csv();
    if ((el = g('[data-unblock]'))) { const s = D().settings; s.blockedDates = s.blockedDates.filter(x => x !== el.dataset.unblock); FC.save(); render(); return FX.in($$('.chips > *'), 'soft', { step: 30 }); }
    if (g('[data-addblock]')) { const v = $('[name="bd"]').value; const s = D().settings; if (v && !s.blockedDates.includes(v)) { s.blockedDates.push(v); FC.save(); toast('Closed ' + fd(v)); render(); } return; }
    if (g('[data-reset]')) { if (confirm('Put the made-up preview orders back? Test orders you placed will be removed.')) { FC.reset(); toast('Preview data reset'); render(); FX.page($('[data-view]')); } return; }
  });
  document.addEventListener('input', e => { if (e.target.matches('[data-search]')) { query = e.target.value; const pos = e.target.selectionStart; render(); const s = $('[data-search]'); s.focus(); s.setSelectionRange(pos, pos); } });
  document.addEventListener('change', e => {
    const t = e.target, d = D(); d.menu = d.menu || {};
    if (t.dataset.priceOf) { const [id, op] = t.dataset.priceOf.split('|'); const m = d.menu[id] = d.menu[id] || {}; m.prices = m.prices || {}; m.prices[op] = Math.max(0, Number(t.value) || 0); FC.save(); toast('Price saved'); }
    if (t.dataset.sold) { const m = d.menu[t.dataset.sold] = d.menu[t.dataset.sold] || {}; m.soldOut = t.checked; FC.save(); toast(t.checked ? 'Marked sold out' : 'Back on the menu'); }
    if (t.dataset.hide) { const m = d.menu[t.dataset.hide] = d.menu[t.dataset.hide] || {}; m.hidden = t.checked; FC.save(); toast(t.checked ? 'Hidden from the website' : 'Showing on the website'); }
  });
  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-set]')) return; e.preventDefault();
    const f = e.target, s = D().settings, n = (k, min, max) => Math.min(max, Math.max(min, Math.round(Number(f[k].value) || 0)));
    s.ordersPerDay = n('ordersPerDay', 1, 30); s.fountainsPerDay = n('fountainsPerDay', 0, 5); s.leadDays = n('leadDays', 0, 30); s.depositPercent = n('depositPercent', 0, 100);
    s.closedWeekdays = $$('[name="cw"]:checked', f).map(c => Number(c.value)); s.payInstructions = f.payInstructions.value.trim();
    FC.save(); toast('Settings saved'); render(); FX.pop($('[data-set] .pill.go'), .9);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#op').classList.contains('open')) closeOrder(); });
})();

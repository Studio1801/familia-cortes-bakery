/* Familia Cortes Bakery: shared data for the customer site and the owner studio.
   This preview keeps everything in the browser (localStorage) so the customer site and
   /studio talk to each other on one device. At launch this file is the only part that
   changes: the same functions read and write the bakery's live order sheet instead. */
(function () {
  const KEY = 'fc-bakery-demo-v2';

  const MENU = [
    { id: 'bundt', cat: 'cakes', en: 'Bundt cake', es: 'Pastel bundt', opts: [
      { id: 'mini', en: 'Mini', es: 'Mini', price: 3 },
      { id: '10in', en: '10 inch', es: '10 pulgadas', price: 30 } ] },
    { id: 'layer', cat: 'cakes', cake: true, en: 'Layer cake', es: 'Pastel de capas', note: 'size', opts: [
      { id: 'std', en: 'Smallest size', es: 'Tamaño más chico', price: 35, from: true } ] },
    { id: 'picture', cat: 'cakes', cake: true, en: 'Picture cake', es: 'Pastel con foto', opts: [{ id: 'std', en: '', es: '', price: 85 }] },
    { id: 'number', cat: 'cakes', cake: true, photo: 'cortes-number-cake.jpg', en: 'Number cake', es: 'Pastel de número', opts: [{ id: 'std', en: '', es: '', price: 100 }] },
    { id: 'theme', cat: 'cakes', cake: true, en: 'Theme cake', es: 'Pastel temático', opts: [{ id: 'std', en: '', es: '', price: 85 }] },
    { id: 'character', cat: 'cakes', cake: true, en: 'Character cake', es: 'Pastel de personaje', opts: [{ id: 'std', en: '', es: '', price: 120 }] },
    { id: 'cheesecake', cat: 'cakes', en: 'Cheesecake', es: 'Pay de queso', opts: [
      { id: 'small', en: 'Single', es: 'Individual', price: 7 },
      { id: 'whole', en: 'Whole', es: 'Entero', price: 45, from: true } ] },
    { id: 'cupcakes', cat: 'cupcakes', photo: 'cortes-cupcakes.jpg', en: 'Cupcakes', es: 'Cupcakes', opts: [
      { id: '6', en: '6 count', es: '6 piezas', price: 15 },
      { id: '12', en: '12 count', es: '12 piezas', price: 30 } ] },
    { id: 'cookies', cat: 'cupcakes', en: 'Cookies', es: 'Galletas', opts: [
      { id: '6', en: '6 count', es: '6 piezas', price: 15 },
      { id: '12', en: '12 count', es: '12 piezas', price: 30 } ] },
    { id: 'b-cake', cat: 'bundles', cake: true, en: 'Cake and cupcakes', es: 'Pastel y cupcakes', opts: [{ id: 'std', en: '', es: '', price: 130 }] },
    { id: 'b-number', cat: 'bundles', cake: true, en: 'Number cake and cupcakes', es: 'Pastel de número y cupcakes', opts: [{ id: 'std', en: '', es: '', price: 160 }] },
    { id: 'b-character', cat: 'bundles', cake: true, en: 'Character cake and cupcakes', es: 'Pastel de personaje y cupcakes', opts: [{ id: 'std', en: '', es: '', price: 150 }] },
    { id: 'muffins', cat: 'extras', en: 'Muffins', es: 'Panquecitos', opts: [
      { id: '6', en: '6 count', es: '6 piezas', price: 15 },
      { id: '12', en: '12 count', es: '12 piezas', price: 30 } ] },
    { id: 'pie', cat: 'extras', photo: 'cortes-pie.jpg', en: 'Pie', es: 'Pay', opts: [{ id: 'std', en: '', es: '', price: 10 }] },
    { id: 'bread', cat: 'extras', en: 'Bread', es: 'Pan', opts: [{ id: 'std', en: 'Smallest size', es: 'Tamaño más chico', price: 7, from: true }] },
    { id: 'rolls', cat: 'extras', en: 'Cinnamon rolls', es: 'Rollos de canela', opts: [
      { id: 'm', en: 'Medium', es: 'Mediano', price: 7 },
      { id: 'l', en: 'Large', es: 'Grande', price: 20 } ] },
    { id: 'pudding', cat: 'extras', en: 'Banana pudding', es: 'Pudín de plátano', opts: [
      { id: 's', en: 'Small', es: 'Chico', price: 4 },
      { id: 'm', en: 'Medium', es: 'Mediano', price: 7 },
      { id: 'l', en: 'Large', es: 'Grande', price: 15 } ] },
    { id: 'f-choc', cat: 'fountains', fountain: true, en: 'Chocolate fountain', es: 'Fuente de chocolate', opts: [{ id: 'std', en: '', es: '', price: 300 }] },
    { id: 'f-chamoy', cat: 'fountains', fountain: true, en: 'Chamoy fountain', es: 'Fuente de chamoy', opts: [{ id: 'std', en: '', es: '', price: 250 }] }
  ];

  const STATUSES = ['new', 'confirmed', 'deposit', 'baking', 'ready', 'done', 'cancelled'];

  const DEFAULT_SETTINGS = {
    ordersPerDay: 4,
    fountainsPerDay: 1,
    leadDays: 3,
    depositPercent: 50,
    closedWeekdays: [],
    blockedDates: [],
    payInstructions: 'Zelle or Cash App. The bakery sends the details by text when your order is confirmed.',
    bakeryPhone: '+14694731065'
  };

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);

  /* ---------- seed ---------- */
  function seed() {
    const t = today();
    const people = [
      ['Maria Gonzalez', '(469) 555-0142', 'es'], ['Jessica Tran', '(214) 555-0187', 'en'],
      ['Daniel Ramirez', '(972) 555-0119', 'es'], ['Brianna Johnson', '(469) 555-0165', 'en'],
      ['Lupita Hernandez', '(817) 555-0123', 'es'], ['Carlos Mendoza', '(214) 555-0108', 'es'],
      ['Ashley Nguyen', '(972) 555-0176', 'en'], ['Sofia Delgado', '(469) 555-0131', 'es'],
      ['Marcus Williams', '(817) 555-0154', 'en'], ['Valeria Ortiz', '(214) 555-0199', 'es'],
      ['Kayla Brooks', '(469) 555-0112', 'en'], ['Ana Martinez', '(972) 555-0138', 'es']
    ];
    const mk = (n, p, day, items, status, extra) => {
      const [name, phone, lang] = people[p];
      const o = Object.assign({
        id: 'FC-' + String(n).padStart(4, '0'), name, phone, email: '', lang,
        date: addDays(t, day), window: 'afternoon', fulfillment: 'pickup', address: '',
        items, details: {}, notes: '', status, paid: 0, demo: true,
        created: addDays(t, Math.min(day, 0) - 6) + 'T10:00:00'
      }, extra || {});
      o.total = totalOf(o.items);
      o.deposit = Math.round(o.total * DEFAULT_SETTINGS.depositPercent / 100);
      if (['deposit', 'baking', 'ready'].includes(status)) o.paid = o.deposit;
      if (status === 'done') o.paid = o.total;
      return o;
    };
    const orders = [
      /* a year ago, for celebration reminders */
      mk(101, 7, -365 + 12, [{ id: 'b-number', opt: 'std', qty: 1 }], 'done', { details: { occasion: 'Mia turns 7', flavor: 'Strawberry', colors: 'Pink and gold, butterflies' } }),
      mk(104, 3, -365 + 26, [{ id: 'character', opt: 'std', qty: 1 }, { id: 'cupcakes', opt: '12', qty: 1 }], 'done', { details: { occasion: 'Jayden turns 5', flavor: 'Chocolate', colors: 'Spider-hero theme, red and blue' } }),
      mk(108, 9, -365 + 40, [{ id: 'f-chamoy', opt: 'std', qty: 1 }], 'done', { fulfillment: 'delivery', address: 'Grand Prairie', details: { occasion: 'Quinceañera' } }),
      /* last few weeks, finished */
      mk(131, 0, -24, [{ id: 'theme', opt: 'std', qty: 1 }], 'done', { details: { occasion: 'Baby shower', flavor: 'Tres leches', colors: 'Sage green' } }),
      mk(133, 1, -19, [{ id: 'cupcakes', opt: '12', qty: 2 }], 'done'),
      mk(135, 4, -15, [{ id: 'f-choc', opt: 'std', qty: 1 }, { id: 'cookies', opt: '12', qty: 1 }], 'done', { fulfillment: 'delivery', address: 'Irving' }),
      mk(136, 6, -11, [{ id: 'pie', opt: 'std', qty: 3 }, { id: 'rolls', opt: 'l', qty: 1 }], 'done'),
      mk(137, 0, -6, [{ id: 'number', opt: 'std', qty: 1 }], 'done', { details: { occasion: 'Abuela turns 80', flavor: 'Vanilla', colors: 'White roses' } }),
      mk(138, 10, -3, [{ id: 'pudding', opt: 'l', qty: 2 }], 'done'),
      /* current pipeline */
      mk(140, 2, 0, [{ id: 'b-cake', opt: 'std', qty: 1 }], 'ready', { details: { occasion: 'Office party', flavor: 'Cookies and cream', colors: 'Chocolate drip' } }),
      mk(141, 5, 0, [{ id: 'cupcakes', opt: '12', qty: 1 }, { id: 'muffins', opt: '6', qty: 1 }], 'baking', { window: 'morning' }),
      mk(142, 8, 1, [{ id: 'character', opt: 'std', qty: 1 }], 'deposit', { details: { occasion: 'Liam turns 4', flavor: 'Funfetti', colors: 'Dinosaurs, green' } }),
      mk(143, 11, 2, [{ id: 'number', opt: 'std', qty: 2 }], 'deposit', { details: { occasion: 'Anniversary, 25', flavor: 'Strawberry', colors: 'Red roses, gold' } }),
      mk(144, 1, 4, [{ id: 'f-choc', opt: 'std', qty: 1 }], 'confirmed', { fulfillment: 'delivery', address: 'Arlington', notes: 'Backyard party, about 60 guests' }),
      mk(145, 3, 5, [{ id: 'layer', opt: 'std', qty: 1 }, { id: 'cookies', opt: '6', qty: 1 }], 'confirmed', { details: { occasion: 'Graduation', flavor: 'Lemon', colors: 'Navy and white' } }),
      mk(146, 9, 6, [{ id: 'b-number', opt: 'std', qty: 1 }], 'new', { details: { occasion: 'Camila turns 15', flavor: 'Tres leches', colors: 'Lilac and silver' } }),
      mk(147, 6, 8, [{ id: 'cheesecake', opt: 'whole', qty: 1 }, { id: 'pie', opt: 'std', qty: 2 }], 'new'),
      mk(148, 10, 9, [{ id: 'f-chamoy', opt: 'std', qty: 1 }, { id: 'cupcakes', opt: '12', qty: 2 }], 'new', { fulfillment: 'delivery', address: 'Mesquite', notes: 'Can you add extra mango?' })
    ];
    orders.forEach(o => { if (o.status !== 'new') o.history = [{ s: 'new', at: o.created }]; });
    const s = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    s.blockedDates = [addDays(t, 13)];
    return { v: 2, settings: s, menu: {}, orders, nextId: 149 };
  }

  /* ---------- storage ---------- */
  let cache = null;
  let seeding = false;
  function load() {
    if (cache) return cache;
    try { cache = JSON.parse(localStorage.getItem(KEY)); } catch (e) { cache = null; }
    if (!cache || cache.v !== 2) { seeding = true; cache = seed(); seeding = false; save(); }
    return cache;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { /* storage full or blocked: keep in memory */ } }
  function reset() { seeding = true; cache = seed(); seeding = false; save(); return cache; }
  window.addEventListener('storage', e => { if (e.key === KEY) { cache = null; document.dispatchEvent(new CustomEvent('fc:changed')); } });

  /* ---------- menu (owner edits live in data.menu as overrides) ---------- */
  function menu() {
    const over = seeding ? {} : (load().menu || {});
    return MENU.map(item => {
      const o = over[item.id] || {};
      return Object.assign({}, item, { hidden: !!o.hidden, soldOut: !!o.soldOut,
        opts: item.opts.map(op => Object.assign({}, op, o.prices && o.prices[op.id] != null ? { price: o.prices[op.id] } : {})) });
    });
  }
  function item(id) { return menu().find(m => m.id === id); }
  function lineOf(l) { const it = item(l.id); const op = it && (it.opts.find(o => o.id === l.opt) || it.opts[0]); return { it, op }; }
  function totalOf(items) { return items.reduce((s, l) => { const { op } = lineOf(l); return s + (op ? op.price * l.qty : 0); }, 0); }
  function lineLabel(l, lang) {
    const { it, op } = lineOf(l); if (!it) return l.id;
    const k = lang === 'es' ? 'es' : 'en';
    return it[k] + (op && op[k] ? ', ' + op[k].toLowerCase() : '');
  }
  function hasFrom(items) { return items.some(l => { const { op } = lineOf(l); return op && op.from; }); }

  /* ---------- capacity ---------- */
  function dayInfo(dateStr, ignoreId) {
    const d = load(); const s = d.settings;
    const active = d.orders.filter(o => o.date === dateStr && o.status !== 'cancelled' && o.id !== ignoreId);
    const used = active.filter(o => o.items.some(l => !(item(l.id) || {}).fountain)).length;
    const fountains = active.filter(o => o.items.some(l => (item(l.id) || {}).fountain)).length;
    const lead = daysBetween(today(), dateStr);
    const closed = s.closedWeekdays.includes(parse(dateStr).getDay()) || s.blockedDates.includes(dateStr);
    return { used, cap: s.ordersPerDay, left: Math.max(0, s.ordersPerDay - used), fountains,
      fountainLeft: Math.max(0, s.fountainsPerDay - fountains), closed, tooSoon: lead < s.leadDays, past: lead < 0 };
  }
  function canBook(dateStr, items) {
    const i = dayInfo(dateStr);
    if (i.closed || i.tooSoon) return false;
    const needsSlot = items.some(l => !(item(l.id) || {}).fountain);
    const needsFountain = items.some(l => (item(l.id) || {}).fountain);
    if (needsSlot && i.left < 1) return false;
    if (needsFountain && i.fountainLeft < 1) return false;
    return true;
  }
  function nextOpen(items) {
    const start = addDays(today(), load().settings.leadDays);
    for (let n = 0; n < 90; n++) { const ds = addDays(start, n); if (canBook(ds, items || [{ id: 'layer' }])) return ds; }
    return null;
  }

  /* ---------- orders ---------- */
  function placeOrder(o) {
    const d = load();
    o.id = 'FC-' + String(d.nextId++).padStart(4, '0');
    o.total = totalOf(o.items);
    o.deposit = Math.round(o.total * d.settings.depositPercent / 100);
    o.status = 'new'; o.paid = 0; o.created = new Date().toISOString(); o.history = [];
    d.orders.push(o); save();
    return o;
  }
  function find(id) { return load().orders.find(o => o.id.toUpperCase() === String(id || '').trim().toUpperCase()); }
  function update(id, patch) {
    const o = find(id); if (!o) return null;
    if (patch.status && patch.status !== o.status) { o.history = o.history || []; o.history.push({ s: o.status, at: new Date().toISOString() }); }
    Object.assign(o, patch); save(); return o;
  }

  const money = n => '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const fmtDate = (s, lang, opts) => parse(s).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', opts || { weekday: 'short', month: 'short', day: 'numeric' });

  window.FC = { load, save, reset, menu, item, lineOf, lineLabel, totalOf, hasFrom, dayInfo, canBook, nextOpen,
    placeOrder, find, update, money, fmtDate, iso, parse, addDays, today, daysBetween, STATUSES, MENU };
})();

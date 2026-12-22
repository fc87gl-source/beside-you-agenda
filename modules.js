// Agenda Beside You – prototype data layer and module screens.
// Data lives in this browser only (prototype). Money is kept in pence/bani (integers).
(function () {
  const KEY = 'beside-proto-v1';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shift = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return today(d); };
  const monthOf = d => d.slice(0, 7);
  const prevMonth = m => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 2, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const cur = id => (window.BYCur && window.BYCur(id)) || (['scentrique', 'beside', 'taxi', 'nomad', 'car', 'car2', 'fuel'].includes(id) ? 'GBP' : 'RON');
  const money = (v, c = 'GBP') => new Intl.NumberFormat('ro-RO', { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 2 }).format((v || 0) / 100);
  const pct = v => v == null || !isFinite(v) ? '—' : new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(v) + '%';
  const toMinor = v => Math.round(parseFloat(String(v).replace(',', '.')) * 100);
  const dLabel = d => new Date(d + 'T12:00').toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' });

  function seed() {
    const t = today(), m = monthOf(t), pm = prevMonth(m);
    return {
      v: 1,
      ag: {},
      // SCENTRIQUE example from the specification (demo data)
      inv: {
        scentrique: {
          products: { lattafa: { name: 'Lattafa', qty: 0, cost: 0 }, afnan: { name: 'Afnan', qty: 0, cost: 0 }, armaf: { name: 'Armaf', qty: 0, cost: 0 } },
          moves: [], clients: [{ id: uid(), name: 'Client exemplu' }],
          suppliers: [{ id: uid(), name: 'Furnizor Lattafa' }, { id: uid(), name: 'Furnizor Afnan' }, { id: uid(), name: 'Furnizor Armaf' }],
          history: { [pm]: { sales: 420000, costs: 280000 } },
        },
      },
      _seedPurchases: [['lattafa', 20, 30000], ['afnan', 10, 22000], ['armaf', 10, 25000]],
      _seedTransport: 4000, _seedSale: ['lattafa', 3, 3000], _m: m,
    };
  }
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { db = null; }
  // fiecare salvare păstrează starea dinainte, ca „Anulează ultima” să meargă indiferent de unde vine modificarea
  const HIST = window.BYHist = { list: [], push(k, before, load) { this.list.push({ k, before, load }); if (this.list.length > 20) this.list.shift(); }, undo() { const h = this.list.pop(); if (!h) return false; h.load(JSON.parse(h.before)); return true; } };
  let lastJson = db ? JSON.stringify(db) : null;
  const save = (quiet) => { const j = JSON.stringify(db); if (j === lastJson) return true; if (!quiet && lastJson) HIST.push(KEY, lastJson, load); lastJson = j; try { localStorage.setItem(KEY, j); window.dispatchEvent(new CustomEvent('by-data')); return true; } catch { window.dispatchEvent(new CustomEvent('by-full')); return false; } };
  function load(o) { db = o; lastJson = JSON.stringify(db); try { localStorage.setItem(KEY, lastJson); } catch { } window.dispatchEvent(new CustomEvent('by-data')); }
  if (!db || db.v !== 1) {
    db = seed();
    const inv = db.inv.scentrique;
    purchase(inv, db._seedPurchases.map(([sku, q, c]) => ({ sku, qty: q, total: c })), db._seedTransport, 'Furnizori diverși', today());
    sale(inv, db._seedSale[0], db._seedSale[1], db._seedSale[2], 'Client exemplu', today());
    delete db._seedPurchases; delete db._seedTransport; delete db._seedSale; delete db._m;
    save();
  }

  // ---------- agenda data
  function A(id) {
    if (!db.ag[id] && db.nodemo) { db.ag[id] = { tasks: [], events: [], notes: [], journal: [], lists: [], goals: [], tx: [], hours: [] }; save(true); }
    if (!db.ag[id]) {
      db.ag[id] = {
        tasks: [{ id: uid(), t: 'Revizuiește agenda', time: '09:00', d: today(), done: false }, { id: uid(), t: 'Memento important', time: '12:00', d: today(), done: false }],
        events: [{ id: uid(), d: today(), time: '15:00', t: 'Întâlnire' }, { id: uid(), d: shift(1), time: '10:00', t: 'Programare' }],
        notes: [{ id: uid(), d: today(), t: 'Prima notiță din această agendă.' }],
        journal: [], lists: [{ id: uid(), name: 'Cumpărături', items: [{ id: uid(), t: 'Lapte', done: false }, { id: uid(), t: 'Ouă', done: true }] }],
        goals: [{ id: uid(), t: 'Economii', target: 100000, have: 40000 }],
        tx: [], hours: [], demo: true,
      };
      save(true);
    }
    return db.ag[id];
  }

  // ---------- inventory (weighted average cost, per spec)
  function purchase(inv, lines, transport, supplier, d) {
    const units = lines.reduce((s, l) => s + l.qty, 0);
    const perUnit = units ? transport / units : 0;
    for (const l of lines) {
      const p = inv.products[l.sku]; const add = l.total + perUnit * l.qty;
      const totalCost = p.cost * p.qty + add; p.qty += l.qty; p.cost = p.qty ? totalCost / p.qty : 0;
      inv.moves.push({ id: uid(), type: 'buy', sku: l.sku, qty: l.qty, amount: Math.round(add), d, who: supplier });
    }
  }
  function sale(inv, sku, qty, price, client, d) {
    const p = inv.products[sku];
    if (!p || qty <= 0) throw Error('Alege produsul și cantitatea.');
    if (qty > p.qty) throw Error(`Stoc insuficient: ${p.name} are ${p.qty} buc.`);
    const cogs = Math.round(p.cost * qty); p.qty -= qty;
    inv.moves.push({ id: uid(), type: 'sale', sku, qty, amount: price * qty, cogs, d, who: client });
  }
  function giveBack(inv, sku, qty, price, client, d) { // retur de la client: marfa revine la costul vânzării
    const p = inv.products[sku]; if (!p || !(qty > 0)) throw Error('Alege produsul și cantitatea.');
    const sold = inv.moves.reduce((s, m) => m.sku !== sku ? s : m.type === 'sale' ? s + m.qty : m.type === 'return' ? s - m.qty : s, 0);
    if (qty > sold) throw Error(`Ai vândut doar ${sold} buc. din ${p.name}.`);
    const last = inv.moves.filter(m => m.type === 'sale' && m.sku === sku).pop(), unit = last.cogs / last.qty, cogs = Math.round(unit * qty);
    p.cost = (p.cost * p.qty + cogs) / (p.qty + qty); p.qty += qty; inv.moves.push({ id: uid(), type: 'return', sku, qty, amount: Math.round((price ?? last.amount / last.qty) * qty), cogs, d, who: client || last.who });
  }
  function replay(inv) { // recalculează stocul din mișcări, după o corectare sau o ștergere
    for (const p of Object.values(inv.products)) { p.qty = p.open || 0; p.cost = p.openCost || 0; }
    for (const m of inv.moves) { const p = inv.products[m.sku]; if (!p) continue; if (m.type === 'buy') { const c = p.cost * p.qty + m.amount; p.qty += m.qty; p.cost = p.qty ? c / p.qty : 0; } else if (m.type === 'sale') { if (m.qty > p.qty) throw Error(`Stoc insuficient: ${p.name} are ${p.qty} buc.`); m.cogs = Math.round(p.cost * m.qty); p.qty -= m.qty; } else { p.cost = (p.cost * p.qty + m.cogs) / (p.qty + m.qty); p.qty += m.qty; } }
  }
  const inP = (d, m) => typeof m === 'string' ? monthOf(d) === m : d >= m.from && d <= m.to;
  function kpi(inv, month) {
    const neg = m => m.type === 'return' ? { ...m, qty: -m.qty, amount: -m.amount, cogs: -m.cogs } : m;
    const s = inv.moves.filter(m => (m.type === 'sale' || m.type === 'return') && inP(m.d, month)).map(neg);
    const sales = s.reduce((a, m) => a + m.amount, 0), cogs = s.reduce((a, m) => a + m.cogs, 0);
    const buys = inv.moves.filter(m => m.type === 'buy' && inP(m.d, month)).reduce((a, m) => a + m.amount, 0);
    const profit = sales - cogs;
    const stockValue = Object.values(inv.products).reduce((a, p) => a + p.qty * p.cost, 0);
    return { sales, cogs, profit, margin: sales ? profit / sales * 100 : null, markup: cogs ? profit / cogs * 100 : null, buys, stockValue, units: Object.values(inv.products).reduce((a, p) => a + p.qty, 0), sold: s.reduce((a, m) => a + m.qty, 0) };
  }

  // ---------- safe calculator (no eval)
  function calc(expr) {
    const src = expr.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
    const pctOf = src.match(/^(\d+(?:\.\d+)?)%(?:din|of)(\d+(?:\.\d+)?)$/i);
    if (pctOf) return +pctOf[1] * +pctOf[2] / 100;
    let i = 0;
    const peek = () => src[i], eat = c => { if (src[i] === c) { i++; return true } return false };
    function num() { const m = src.slice(i).match(/^\d+(?:\.\d+)?/); if (!m) throw Error('Expresie invalidă'); i += m[0].length; let v = +m[0]; if (eat('%')) v /= 100; return v; }
    function atom() { if (eat('-')) return -atom(); if (src.slice(i, i + 4) === 'sqrt') { i += 4; const v = atom(); if (v < 0) throw Error('Radical din număr negativ'); return Math.sqrt(v); } if (eat('(')) { const v = add(); if (!eat(')')) throw Error('Lipsește )'); return v; } return num(); }
    function pow() { let v = atom(); while (eat('^')) v = Math.pow(v, atom()); return v; }
    function mul() { let v = pow(); for (;;) { if (eat('*')) v *= pow(); else if (eat('/')) { const d = pow(); if (d === 0) throw Error('Împărțire la zero'); v /= d; } else return v; } }
    function add() { let v = mul(); for (;;) { if (eat('+')) v += mul(); else if (eat('-')) v -= mul(); else return v; } }
    const v = add(); if (i < src.length) throw Error('Expresie invalidă'); return v;
  }

  // ---------- UI helpers
  const form = (id, fields, btn) => `<form class="mform" data-form="${id}">${fields}<button type="submit" class="mbtn">${esc(btn)}</button></form>`;
  const inp = (n, ph, type = 'text', extra = '') => `<input name="${n}" type="${type}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" ${extra}>`;
  const sel = (n, opts, label) => `<select name="${n}" aria-label="${esc(label)}">${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`;
  const table = (head, rows) => `<table><tr>${head.map((h, i) => `<th class="${i ? 'n' : ''}">${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i ? 'n' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const empty = t => `<p class="note">${esc(t)}</p>`;
  const checkRow = (kind, it, extra = '') => `<li class="chk ${it.done ? 'done' : ''}"><label><input type="checkbox" data-toggle="${kind}:${it.id}" ${it.done ? 'checked' : ''}><span>${esc(it.t)}</span></label>${extra}<button type="button" class="x" data-del="${kind}:${it.id}" aria-label="Șterge">×</button></li>`;

  // ---------- screens
  const screens = {
    'Sarcini'(g) { const a = A(g.id); return `<ul class="mlist">${a.tasks.map(t => checkRow('tasks', t, `<small>${esc(t.time || '')}</small>`)).join('') || ''}</ul>${a.tasks.length ? '' : empty('Nicio sarcină.')}${form('task', inp('t', 'Sarcină nouă') + inp('time', 'Ora', 'time'), '+ Adaugă sarcina')}`; },
    'Calendar'(g) {
      const a = A(g.id); const ev = [...a.events].sort((x, y) => (x.d + x.time).localeCompare(y.d + y.time));
      return `<ul class="mlist">${ev.map(e => `<li><b>${esc(dLabel(e.d))}</b><span>${esc(e.t)}</span><small>${esc(e.time)}</small><button type="button" class="x" data-del="events:${e.id}" aria-label="Șterge">×</button></li>`).join('')}</ul>${ev.length ? '' : empty('Niciun eveniment.')}
        ${form('event', inp('t', 'Eveniment') + inp('d', 'Data', 'date', `value="${today()}"`) + inp('time', 'Ora', 'time', 'value="10:00"'), '+ Adaugă eveniment')}`;
    },
    'Liste'(g) {
      const a = A(g.id);
      return a.lists.map(l => `<h4>${esc(l.name)}</h4><ul class="mlist">${l.items.map(it => checkRow('item:' + l.id, it)).join('')}</ul>${form('item:' + l.id, inp('t', 'Element nou'), '+')}`).join('') + form('list', inp('name', 'Listă nouă'), '+ Creează listă');
    },
    'Notițe'(g) { const a = A(g.id); return `<ul class="mlist">${a.notes.map(n => `<li><span>${esc(n.t)}</span><small>${esc(dLabel(n.d))}</small><button type="button" class="x" data-del="notes:${n.id}" aria-label="Șterge">×</button></li>`).join('')}</ul>${form('note', '<textarea name="t" rows="2" placeholder="Notiță nouă" aria-label="Notiță nouă"></textarea>', '+ Salvează notița')}`; },
    'Jurnal'(g) { const a = A(g.id); return `${form('journal', '<textarea name="t" rows="3" placeholder="Scrie în jurnal…" aria-label="Text jurnal"></textarea>', 'Salvează intrarea')}<ul class="mlist">${a.journal.map(j => `<li class="col"><small>${esc(dLabel(j.d))}</small><span>${esc(j.t)}</span></li>`).join('')}</ul>${a.journal.length ? '' : empty('Jurnalul e gol. Textul se salvează exact cum îl scrii.')}`; },
    'Memorie'(g) { return `${form('search', inp('q', 'Caută în note, jurnal, sarcini (și fără diacritice)'), 'Caută')}<div data-results></div>`; },
    'Obiective'(g) {
      const a = A(g.id), c = cur(g.id);
      return `<ul class="mlist">${a.goals.map(o => { const p = o.target ? Math.min(100, o.have / o.target * 100) : 0; return `<li class="col"><span><b>${esc(o.t)}</b> · ${money(o.have, c)} din ${money(o.target, c)}</span><div class="prog"><i style="width:${p}%"></i></div><small>${pct(p)}</small>${form('contrib:' + o.id, inp('v', 'Contribuție', 'number', 'step="0.01"'), '+')}</li>`; }).join('')}</ul>${form('goal', inp('t', 'Obiectiv nou') + inp('target', 'Țintă', 'number', 'step="0.01"'), '+ Adaugă obiectiv')}`;
    },
    'Planul zilei'(g) {
      const a = A(g.id), t = today();
      const ev = a.events.filter(e => e.d === t), ts = a.tasks.filter(x => !x.done);
      return `<h4>Azi, ${esc(dLabel(t))}</h4><ul class="mlist">${ev.map(e => `<li><span>${esc(e.t)}</span><small>${esc(e.time)}</small></li>`).join('')}${ts.map(x => checkRow('tasks', x, `<small>${esc(x.time || '')}</small>`)).join('')}</ul>${ev.length + ts.length ? '' : empty('Nimic programat azi.')}`;
    },
    'Favorite'(g) { const a = A(g.id); return `<p><b>${esc(g.name)}</b></p><ul class="mlist"><li><span>Sarcini deschise</span><small>${a.tasks.filter(t => !t.done).length}</small></li><li><span>Evenimente</span><small>${a.events.length}</small></li><li><span>Notițe</span><small>${a.notes.length}</small></li><li><span>Liste</span><small>${a.lists.length}</small></li></ul>`; },
    'Calculator'() { return `${form('calc', inp('e', 'ex.: 15% din 280 sau (16+2)*3', 'text', 'inputmode="decimal" autocomplete="off"'), '=')}<div data-calc class="big"></div><ul class="mlist" data-hist></ul>`; },
    'Toate modulele'(g) { const extra = db.inv[g.id] ? ['Stocuri', 'Achiziții', 'Vânzări', 'Clienți', 'Furnizori', 'Profit și marjă', 'Statistici'] : g.id === 'taxi' ? ['Ore lucrate', 'Profit', 'Statistici'] : []; return `<div class="chips">${[...extra, 'Calendar', 'Sarcini', 'Liste', 'Notițe', 'Jurnal', 'Memorie', 'Obiective', 'Planul zilei', 'Calculator', 'Venituri', 'Cheltuieli', 'Comparații', 'Rapoarte PDF'].map(n => `<button type="button" data-open="${esc(n)}">${esc(n)}</button>`).join('')}</div>`; },
    'Venituri'(g) { return txScreen(g, 'in'); }, 'Cheltuieli'(g) { return txScreen(g, 'out'); },
    'Program'(g) { return screens.Calendar(g); },
    'Ore lucrate'(g) { const a = A(g.id); const tot = a.hours.reduce((s, h) => s + h.h, 0); return `<p>Total: <b>${tot} ore</b></p><ul class="mlist">${a.hours.map(h => `<li><span>${esc(dLabel(h.d))}</span><small>${h.h} ore</small></li>`).join('')}</ul>${form('hours', inp('h', 'Ore', 'number', 'step="0.25"') + inp('d', 'Data', 'date', `value="${today()}"`), '+ Adaugă ore')}`; },
    'Profit'(g) { return txProfit(g); },
    // ---- business (SCENTRIQUE inventory)
    'Stocuri'(g) { const inv = db.inv[g.id]; if (!inv) return noInv(g); return table(['Produs', 'Buc.', 'Cost mediu'], Object.values(inv.products).map(p => [esc(p.name), p.qty, money(p.cost)])) + `<p>Valoare stoc: <b>${money(kpi(inv, monthOf(today())).stockValue)}</b></p>`; },
    'Achiziții'(g) {
      const inv = db.inv[g.id]; if (!inv) return noInv(g);
      const rows = inv.moves.filter(m => m.type === 'buy').slice(-6).reverse().map(m => [esc(inv.products[m.sku].name), m.qty, money(m.amount)]);
      return table(['Produs', 'Buc.', 'Cost cu transport'], rows) + form('buy', sel('sku', Object.entries(inv.products).map(([k, p]) => [k, p.name]), 'Produs') + inp('qty', 'Cantitate', 'number', 'min="1"') + inp('total', 'Cost total £', 'number', 'step="0.01"') + inp('transport', 'Transport £', 'number', 'step="0.01" value="0"'), '+ Înregistrează achiziția');
    },
    'Vânzări'(g) {
      const inv = db.inv[g.id]; if (!inv) return txScreen(g, 'in');
      const rows = inv.moves.filter(m => m.type === 'sale').slice(-6).reverse().map(m => [esc(inv.products[m.sku].name), m.qty, money(m.amount)]);
      return table(['Produs', 'Buc.', 'Total'], rows) + form('sell', sel('sku', Object.entries(inv.products).map(([k, p]) => [k, `${p.name} (${p.qty} buc.)`]), 'Produs') + inp('qty', 'Cantitate', 'number', 'min="1"') + inp('price', 'Preț/buc. £', 'number', 'step="0.01"'), '+ Înregistrează vânzarea');
    },
    'Clienți'(g) { return people(g, 'clients', 'Client nou'); },
    'Furnizori'(g) { return people(g, 'suppliers', 'Furnizor nou'); },
    'Profit și marjă'(g) {
      const inv = db.inv[g.id]; if (!inv) return txProfit(g); const k = kpi(inv, monthOf(today()));
      return table(['Indicator (luna curentă)', 'Valoare'], [['Vânzări', money(k.sales)], ['Cost marfă vândută', money(k.cogs)], ['Profit brut', `<b>${money(k.profit)}</b>`], ['Marjă brută', pct(k.margin)], ['Adaos comercial', pct(k.markup)], ['Valoare stoc', money(k.stockValue)]]) + empty('Profitul brut nu este soldul de numerar.');
    },
    'Comparații'(g) {
      const m = monthOf(today()), pm = prevMonth(m), inv = db.inv[g.id];
      let a, b;
      if (inv) { const k = kpi(inv, m), h = inv.history[pm] || kpi(inv, pm); a = { s: h.sales, c: h.costs ?? h.cogs }; b = { s: k.sales, c: k.cogs }; }
      else { const t = A(g.id).tx; const sum = (mm, ty) => t.filter(x => monthOf(x.d) === mm && x.type === ty).reduce((s, x) => s + x.amt, 0); a = { s: sum(pm, 'in'), c: sum(pm, 'out') }; b = { s: sum(m, 'in'), c: sum(m, 'out') }; }
      const c = cur(g.id), ra = a.s - a.c, rb = b.s - b.c;
      const ch = (x, y) => x > 0 ? pct((y - x) / x * 100) : '—';
      return table(['Indicator', pm, m, 'Dif.'], [['Venituri', money(a.s, c), money(b.s, c), money(b.s - a.s, c)], ['Costuri', money(a.c, c), money(b.c, c), money(b.c - a.c, c)], ['Rezultat', money(ra, c), money(rb, c), ch(ra, rb)]]) + empty(`Luna ${m} este în curs; comparația include doar zilele trecute.`);
    },
    'Rapoarte PDF'(g) { return `<p>Raport pentru <b>${esc(g.name)}</b>, luna ${monthOf(today())}.</p><div data-report>${screens['Profit și marjă'](g)}</div><div class="chips"><button type="button" data-copyreport>Copiază raportul</button></div>${empty('În aplicația instalată, butonul salvează PDF-ul.')}`; },
    'Note'(g) { return screens['Notițe'](g); },
    'Statistici'(g) {
      const inv = db.inv[g.id];
      const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - 5 + i); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; });
      const vals = months.map(mm => inv ? (inv.history[mm]?.sales ?? kpi(inv, mm).sales) : A(g.id).tx.filter(x => monthOf(x.d) === mm && x.type === 'in').reduce((s, x) => s + x.amt, 0));
      const mx = Math.max(1, ...vals);
      return `<div class="bars">${months.map((mm, i) => `<div><img src="img/bar-${i === 5 ? 'gold' : 'violet'}.png" alt="" style="height:${Math.max(4, vals[i] / mx * 85)}%"><i>${mm.slice(5)}</i></div>`).join('')}</div>${table(['Luna', 'Vânzări'], months.map((mm, i) => [mm, money(vals[i], cur(g.id))]))}`;
    },
  };
  function noInv(g) { return empty(`Agenda ${g.name} nu are inventar. Folosește Venituri și Cheltuieli.`) + txScreen(g, 'in'); }
  function people(g, kind, ph) {
    const inv = db.inv[g.id]; const list = inv ? inv[kind] : (A(g.id)[kind] ||= []);
    return `<ul class="mlist">${list.map(p => `<li><span>${esc(p.name)}</span><button type="button" class="x" data-del="${kind}:${p.id}" aria-label="Șterge">×</button></li>`).join('')}</ul>${form('person:' + kind, inp('name', ph), '+ Adaugă')}`;
  }
  function txScreen(g, type) {
    const a = A(g.id), c = cur(g.id), rows = a.tx.filter(t => t.type === type).slice(-8).reverse();
    const tot = a.tx.filter(t => t.type === type && monthOf(t.d) === monthOf(today())).reduce((s, t) => s + t.amt, 0);
    return `<p>Luna aceasta: <b>${money(tot, c)}</b></p><ul class="mlist">${rows.map(t => `<li><span>${esc(t.cat)}</span><small>${esc(dLabel(t.d))}</small><b>${money(t.amt, c)}</b><button type="button" class="x" data-del="tx:${t.id}" aria-label="Șterge">×</button></li>`).join('')}</ul>${form('tx:' + type, inp('amt', `Sumă ${c}`, 'number', 'step="0.01"') + inp('cat', type === 'in' ? 'Sursă (ex.: curse)' : 'Categorie (ex.: motorină)'), type === 'in' ? '+ Adaugă venit' : '+ Adaugă cheltuială')}`;
  }
  function txProfit(g) { const a = A(g.id), c = cur(g.id), m = monthOf(today()); const i = a.tx.filter(t => t.type === 'in' && monthOf(t.d) === m).reduce((s, t) => s + t.amt, 0), o = a.tx.filter(t => t.type === 'out' && monthOf(t.d) === m).reduce((s, t) => s + t.amt, 0); return table(['Luna curentă', 'Valoare'], [['Venituri', money(i, c)], ['Cheltuieli', money(o, c)], ['Rezultat', `<b>${money(i - o, c)}</b>`]]); }

  // ---------- events inside a window
  function handleSubmit(f, g, rerender, toast) {
    const k = f.dataset.form, v = Object.fromEntries(new FormData(f)); const a = A(g.id); const inv = db.inv[g.id];
    try {
      if (k === 'task') { if (!v.t.trim()) throw Error('Scrie sarcina.'); a.tasks.push({ id: uid(), t: v.t.trim(), time: v.time, d: today(), done: false }); }
      else if (k === 'event') { if (!v.t.trim()) throw Error('Scrie evenimentul.'); a.events.push({ id: uid(), t: v.t.trim(), d: v.d || today(), time: v.time || '' }); }
      else if (k === 'note') { if (!v.t.trim()) throw Error('Scrie notița.'); a.notes.unshift({ id: uid(), t: v.t.trim(), d: today() }); }
      else if (k === 'journal') { if (!v.t.trim()) throw Error('Scrie ceva în jurnal.'); a.journal.unshift({ id: uid(), t: v.t, d: today() }); }
      else if (k === 'list') { if (!v.name.trim()) throw Error('Numele listei.'); a.lists.push({ id: uid(), name: v.name.trim(), items: [] }); }
      else if (k.startsWith('item:')) { const l = a.lists.find(x => x.id === k.slice(5)); if (!v.t.trim()) throw Error('Scrie elementul.'); l.items.push({ id: uid(), t: v.t.trim(), done: false }); }
      else if (k === 'goal') { if (!v.t.trim() || !(+v.target > 0)) throw Error('Nume și țintă.'); a.goals.push({ id: uid(), t: v.t.trim(), target: toMinor(v.target), have: 0 }); }
      else if (k.startsWith('contrib:')) { const o = a.goals.find(x => x.id === k.slice(8)); if (!(+v.v)) throw Error('Suma contribuției.'); o.have += toMinor(v.v); }
      else if (k.startsWith('tx:')) { if (!(+v.amt > 0)) throw Error('Suma trebuie să fie pozitivă.'); a.tx.push({ id: uid(), type: k.slice(3), amt: toMinor(v.amt), cat: v.cat.trim() || 'Necategorizat', d: today() }); }
      else if (k === 'hours') { if (!(+v.h > 0)) throw Error('Numărul de ore.'); a.hours.push({ id: uid(), h: +v.h, d: v.d || today() }); }
      else if (k.startsWith('person:')) { const kind = k.slice(7); if (!v.name.trim()) throw Error('Scrie numele.'); (inv ? inv[kind] : (a[kind] ||= [])).push({ id: uid(), name: v.name.trim() }); }
      else if (k === 'buy') { if (!(+v.qty > 0) || !(+v.total > 0)) throw Error('Cantitatea și costul.'); purchase(inv, [{ sku: v.sku, qty: +v.qty, total: toMinor(v.total) }], toMinor(v.transport || 0), '', today()); toast('Achiziție salvată, stocul s-a actualizat.'); }
      else if (k === 'sell') { if (!(+v.qty > 0) || !(+v.price > 0)) throw Error('Cantitatea și prețul.'); sale(inv, v.sku, +v.qty, toMinor(v.price), '', today()); toast('Vânzare salvată.'); }
      else if (k === 'calc') {
        const r = calc(v.e); const box = f.parentElement.querySelector('[data-calc]'); box.textContent = '= ' + new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 6 }).format(r);
        const h = f.parentElement.querySelector('[data-hist]'); h.insertAdjacentHTML('afterbegin', `<li><span>${esc(v.e)}</span><b>${esc(box.textContent)}</b></li>`); return;
      }
      else if (k === 'search') {
        const n = s => String(s).toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, ''); const q = n(v.q.trim()); const out = f.parentElement.querySelector('[data-results]');
        if (!q) { out.innerHTML = ''; return; }
        const hits = [...a.notes.map(x => ['Notiță', x.t]), ...a.journal.map(x => ['Jurnal', x.t]), ...a.tasks.map(x => ['Sarcină', x.t]), ...a.events.map(x => ['Eveniment', x.t])].filter(([, t]) => n(t).includes(q));
        out.innerHTML = hits.length ? `<ul class="mlist">${hits.map(([w, t]) => `<li><small>${esc(w)}</small><span>${esc(t)}</span></li>`).join('')}</ul>` : empty('Nimic găsit. Încearcă alt cuvânt.'); return;
      }
      save(); rerender();
    } catch (e) { toast(e.message); }
  }
  function handleClick(t, g, rerender) {
    const a = A(g.id), inv = db.inv[g.id];
    if (t.dataset.toggle) { const [kind, id] = splitKey(t.dataset.toggle); const it = findIn(kind, id, a); if (it) it.done = t.checked; save(); setTimeout(rerender, 120); return true; }
    if (t.dataset.del) { const [kind, id] = splitKey(t.dataset.del); removeIn(kind, id, a, inv); save(); rerender(); return true; }
    if (t.dataset.copyreport != null) { const txt = t.closest('.body').querySelector('[data-report]').innerText; navigator.clipboard?.writeText(txt).catch(() => { }); return 'copied'; }
    return false;
  }
  const splitKey = s => { const i = s.lastIndexOf(':'); return [s.slice(0, i), s.slice(i + 1)]; };
  function findIn(kind, id, a) { if (kind === 'tasks') return a.tasks.find(x => x.id === id); if (kind.startsWith('item:')) return a.lists.find(l => l.id === kind.slice(5))?.items.find(x => x.id === id); }
  function removeIn(kind, id, a, inv) {
    if (kind.startsWith('item:')) { const l = a.lists.find(l => l.id === kind.slice(5)); l.items = l.items.filter(x => x.id !== id); return; }
    const host = (kind === 'clients' || kind === 'suppliers') && inv ? inv : a; host[kind] = (host[kind] || []).filter(x => x.id !== id);
  }

  window.BY = {
    has: name => !!screens[name], screen: (name, g) => screens[name](g),
    submit: handleSubmit, click: handleClick, kpi: id => db.inv[id] ? kpi(db.inv[id], monthOf(today())) : null,
    searchAll(q) {
      const n = x => String(x).toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, ''); q = n(q); const out = [];
      for (const [id, a] of Object.entries(db.ag)) for (const [w, arr] of [['Notiță', a.notes], ['Jurnal', a.journal], ['Sarcină', a.tasks], ['Eveniment', a.events]]) for (const x of arr || []) if (n(x.t).includes(q)) out.push([id, w, x.t]);
      for (const [id, inv] of Object.entries(db.inv)) for (const p of Object.values(inv.products)) if (n(p.name).includes(q)) out.push([id, 'Produs', `${p.name}: ${p.qty} buc.`]);
      return out;
    },
    today(id) { const a = db.ag[id]; if (!a) return null; const d = today(); return { tasks: a.tasks.filter(t => !t.done && (!t.d || t.d <= d)), events: a.events.filter(e => e.d === d) }; },
    lowStock(id, lim = 12) { const inv = db.inv[id]; return inv ? Object.values(inv.products).filter(p => p.qty <= lim) : []; },
    save: () => save(), db: () => db, load, screens, cur, purchase, sale, giveBack, replay, kpiOf: (inv, per) => kpi(inv, per), calc, uid, toMinor, today0: today, KEY,
    inv: id => db.inv[id], A, money, pct, reset() { try { localStorage.removeItem(KEY) } catch { } location.reload(); },
  };
})();

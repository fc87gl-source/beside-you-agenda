// Agenda Beside You – calendarul comun (BYCal): evenimente, sarcini, scadențe și aniversări din toate agendele.
// Vederi: zi, săptămână, lună, listă. Datele și regulile de repetare sunt în date.js (BD.day, BD.put, BD.shiftOcc, BD.cut).
(() => {
  'use strict';
  const BY = window.BY, D = window.BD, BP = window.BP, S = BY.screens, { esc, lab, sel, empty, REP, AL, PRIO } = BP.ui;
  const T = s => window.t ? window.t(s) : s, f = (s, v = {}) => T(s).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  const { today, shift, diff, label } = D, app = () => window.BYApp, fly = document.getElementById('fly');
  const KEY = 'beside-cal', TYPES = [['ev', 'Evenimente'], ['tk', 'Sarcini'], ['due', 'Scadențe'], ['done', 'Terminate']];
  const C = { v: 'luna', d: today(), of: '', hide: [], page: null, ask: null, n: 30, filt: false };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { C.v = ['zi', 'sapt', 'luna', 'lista'].includes(o.v) ? o.v : 'luna'; C.of = String(o.of || ''); C.hide = Array.isArray(o.hide) ? o.hide : []; } } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: C.v, of: C.of, hide: C.hide })); } catch { } };
  const COL = { business: '#ffc94d', personal: '#4db8ff', wellbeing: '#4be3a4', auto: '#ff8a5c', finance: '#b6e34b', projects: '#b58bff', goals: '#ff6fae', travel: '#35dce8', journal: '#e6a8ff', lists: '#9fb8d0', documents: '#f4e08a', family: '#ff7f7f' };
  const catOf = id => D.where(id)?.[0] || 'personal', col = id => COL[catOf(id)] || '#4db8ff', name = id => D.agById(id)?.name || '';
  const day = d => new Date(d + 'T12:00'), fmt = (d, o) => day(d).toLocaleDateString(D.loc(), o), monday = d => shift(d, -((day(d).getDay() + 6) % 7));
  const mins = t => +t.slice(0, 2) * 60 + +t.slice(3), hm = n => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const b = (a, t, c = '', x = '') => `<button type="button" class="pb ${c}" data-c="${esc(a)}" ${x}>${esc(t)}</button>`, bar = (...x) => `<div class="pbar">${x.join('')}</div>`;

  // ---------- ce se vede într-o zi
  const inView = ag => !C.of || (C.of.startsWith('cat:') ? catOf(ag) === C.of.slice(4) : ag === C.of);
  function items(d) {
    const x = D.day(d), out = [], on = k => !C.hide.includes(k), add = o => { if (inView(o.ag)) out.push(o); };
    if (on('ev')) for (const e of x.ev) { const last = e.x.end ? shift(e.occ, diff(e.x.d, e.x.end)) : e.occ, a = d === e.occ, z = d === last; add({ k: 'events', ag: e.ag, id: e.x.id, occ: e.occ, t: e.x.t, x: e.x, all: !e.x.time || (!a && !z), from: e.x.time && a ? e.x.time : '00:00', to: !e.x.time ? '' : z && e.x.te ? e.x.te : z ? '' : '24:00', cont: !a }); }
    if (on('tk')) for (const e of x.tk) add({ k: 'tasks', ag: e.ag, id: e.x.id, occ: e.occ, t: e.x.t, x: e.x, late: e.late, all: !e.x.time || e.late, from: e.x.time, to: '' });
    if (on('done')) for (const g of D.all()) for (const e of BY.db().ag[g.id]?.tasks || []) if (e.done ? (e.d || e.doneAt) === d : (e.log || []).includes(d)) add({ k: 'tasks', ag: g.id, id: e.id, occ: d, t: e.t, x: e, done: true, all: !e.time, from: e.time, to: '' });
    if (on('due')) for (const e of x.due) add({ k: 'due', ag: e.ag, t: e.t, m: e.m, all: !e.time, from: e.time, to: '' });
    return out.sort((p, q) => (q.all ? 1 : 0) - (p.all ? 1 : 0) || (p.done ? 1 : 0) - (q.done ? 1 : 0) || String(p.from).localeCompare(String(q.from)));
  }
  const key = i => i.k === 'due' ? `go|${i.ag}|${i.m}` : `det|${i.k}|${i.ag}|${i.id}|${i.occ}`;
  const hours = i => i.all ? '' : i.k === 'events' ? [i.cont ? '…' : i.from, i.cont && i.to === '24:00' ? '…' : i.x.te].filter(Boolean).join('–') : i.from;
  const mark = i => i.done ? '✓ ' : i.k === 'tasks' ? '☐ ' : i.k === 'due' ? '⏳ ' : '';
  const line = i => `<button type="button" class="ci ${i.done ? 'done' : ''}" style="--c:${col(i.ag)}" data-c="${esc(key(i))}"><b data-noi18n>${mark(i)}${esc(i.t)}</b><small>${[hours(i), i.late && `<em>${esc(T('Întârziată'))}</em>`, i.k === 'due' && esc(T(i.m)), esc(T(name(i.ag))), i.x?.rep && '↻', i.x?.loc && `<span data-noi18n>${esc(i.x.loc)}</span>`].filter(Boolean).join(' · ')}</small></button>`;
  const cap = s => s && s[0].toUpperCase() + s.slice(1);

  // ---------- vederile
  const V = {
    luna() {
      const first = C.d.slice(0, 8) + '01', a = monday(first), n = Math.ceil((diff(a, first) + new Date(+C.d.slice(0, 4), +C.d.slice(5, 7), 0).getDate()) / 7) * 7; let h = '';
      for (let i = 0; i < 7; i++) h += `<i>${esc(fmt(shift(a, i), { weekday: 'short' }).replace('.', ''))}</i>`;
      for (let i = 0; i < n; i++) { const d = shift(a, i), L = items(d).filter(x => !x.done); h += `<button type="button" data-c="day|${d}" class="${d === today() ? 'now ' : ''}${d === C.d ? 'on ' : ''}${d.slice(0, 7) !== C.d.slice(0, 7) ? 'out ' : ''}${i % 7 > 4 ? 'we' : ''}" ${d === C.d ? 'aria-current="date"' : ''} aria-label="${esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}, ${L.length}"><b>${+d.slice(8)}</b><span>${L.slice(0, L.length > 3 ? 2 : 3).map(x => `<em style="--c:${col(x.ag)}"></em>`).join('')}${L.length > 3 ? `<u>+${L.length - 2}</u>` : ''}</span></button>`; }
      return `<div class="cmon" data-noi18n>${h}</div>${dayList(C.d)}`;
    },
    sapt() { const a = monday(C.d); let h = ''; for (let i = 0; i < 7; i++) { const d = shift(a, i), L = items(d); h += `<div class="cwk ${d === today() ? 'now' : ''}"><button type="button" class="cd" data-c="open|${d}" aria-label="${esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}" data-noi18n><small>${esc(fmt(d, { weekday: 'short' }).replace('.', ''))}</small><b>${+d.slice(8)}</b></button><div>${L.map(line).join('') || `<button type="button" class="cadd" data-c="new|events|${d}" aria-label="Adaugă eveniment">+</button>`}</div></div>`; } return h; },
    lista() { let h = '', n = 0; for (let i = 0; i < C.n; i++) { const d = shift(C.d, i), L = items(d); if (!L.length) continue; n++; h += `<h4 data-noi18n>${esc(head(d))}</h4><div class="cl">${L.map(line).join('')}</div>`; } return (h || empty('Nimic programat.')) + bar(b('more', 'Arată mai departe')); },
    zi() {
      const L = items(C.d), all = L.filter(i => i.all), tm = L.filter(i => !i.all).map(i => { const a = mins(i.from), z = i.to ? mins(i.to) : i.k === 'events' ? a + 60 : a + 30; return { ...i, a, z: Math.min(1440, Math.max(z, a + 30)) }; }).sort((x, y) => x.a - y.a || y.z - x.z);
      const h0 = Math.min(7, ...tm.map(i => Math.floor(i.a / 60))), h1 = Math.max(22, ...tm.map(i => Math.ceil(i.z / 60)));
      // cele care se suprapun stau pe coloane alăturate
      let grp = [], end = -1; const close = () => { const w = Math.max(1, ...grp.map(i => i.c + 1)); grp.forEach(i => i.w = w); grp = []; };
      for (const i of tm) { if (i.a >= end) { close(); end = -1; } const used = grp.filter(x => x.z > i.a).map(x => x.c); i.c = 0; while (used.includes(i.c)) i.c++; grp.push(i); end = Math.max(end, i.z); } close();
      const now = new Date(), nm = now.getHours() * 60 + now.getMinutes(); let rows = ''; for (let h = h0; h < h1; h++) rows += `<button type="button" data-c="new|events|${C.d}|${hm(h * 60)}" aria-label="${esc(f('Adaugă la ora {h}', { h: hm(h * 60) }))}"><span>${hm(h * 60)}</span></button>`;
      return (all.length ? `<div class="cl">${all.map(line).join('')}</div>` : '') + `<div class="cday" style="--n:${h1 - h0}" data-noi18n>${rows}<div class="cev">${tm.map(i => `<button type="button" class="${i.done ? 'done ' : ''}${i.z - i.a < 50 ? 'sm' : ''}" data-c="${esc(key(i))}" style="--c:${col(i.ag)};top:${(i.a - h0 * 60) / (h1 - h0) / .6}%;height:${(i.z - i.a) / (h1 - h0) / .6}%;left:${i.c / i.w * 100}%;width:${100 / i.w}%"><b>${mark(i)}${esc(i.t)}</b><small>${esc([hours(i), T(name(i.ag)), i.x?.loc].filter(Boolean).join(' · '))}</small></button>`).join('')}${C.d === today() && nm >= h0 * 60 && nm < h1 * 60 ? `<hr style="top:${(nm - h0 * 60) / (h1 - h0) / .6}%">` : ''}</div></div>`;
    }
  };
  const head = d => cap(Math.abs(diff(today(), d)) < 2 ? `${label(d)}, ${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}` : fmt(d, { weekday: 'long', day: 'numeric', month: 'long', ...(d.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}) }));
  const dayList = d => { const L = items(d); return `<div class="chd"><h4 data-noi18n>${esc(head(d))}</h4>${b('open|' + d, 'Vezi ziua')}</div>` + (L.length ? `<div class="cl">${L.map(line).join('')}</div>` : empty('Nimic programat.')); };
  const title = () => C.v === 'luna' ? fmt(C.d, { month: 'long', year: 'numeric' }) : C.v === 'zi' ? fmt(C.d, { weekday: 'long', day: 'numeric', month: 'long' }) : C.v === 'sapt' ? (([a, z]) => `${fmt(a, a.slice(0, 7) === z.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'short' })} – ${fmt(z, { day: 'numeric', month: 'short', year: 'numeric' })}`)([monday(C.d), shift(monday(C.d), 6)]) : `${T('De la')} ${fmt(C.d, { day: 'numeric', month: 'short' })}`;
  function filters() {
    const A = app(), o = (v, t) => `<option value="${esc(v)}" ${C.of === v ? 'selected' : ''}>${esc(t)}</option>`;
    return `<div class="cfil"><label class="lb"><span>Ce agende arăt</span><select data-cf>${o('', 'Toate agendele')}${A.cats.map(([id, n]) => `<optgroup label="${esc(T(n))}">${o('cat:' + id, `${T(n)}: ${T('toate')}`)}${A.agendas[id].map(g => o(g.id, g.name)).join('')}</optgroup>`).join('')}</select></label><div class="pseg" role="group">${TYPES.map(([k, t]) => `<button type="button" data-c="type|${k}" aria-pressed="${!C.hide.includes(k)}">${esc(t)}</button>`).join('')}</div></div>`;
  }

  // ---------- o înregistrare: detalii, formular, întrebarea pentru cele care se repetă
  const find = p => (BY.db().ag[p.ag]?.[p.k] || []).find(x => x.id === p.id), nm = (L, v) => L.find(x => x[0] === String(v ?? ''))?.[1];
  const whenTxt = (x, occ) => { const last = x.end ? shift(occ, diff(x.d, x.end)) : ''; const F = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return cap(last ? `${F(occ)}${x.time ? ', ' + x.time : ''} – ${F(last)}${x.te ? ', ' + x.te : ''}` : F(occ) + (x.time ? `, ${x.time}${x.te ? '–' + x.te : ''}` : '')); };
  function detail(p) {
    const x = find(p); if (!x) { C.page = null; return main(); } const ev = p.k === 'events', done = x.done, cl = ev && p.occ ? D.clashes({ ...x, d: p.occ, end: x.end ? shift(p.occ, diff(x.d, x.end)) : '' }, x.id) : [], r = (l, v, u) => v ? `<dt>${esc(l)}</dt><dd ${u ? 'data-noi18n' : ''}>${esc(v)}</dd>` : '';
    return bar(b('back', '‹ Calendar')) + `<div class="cdet" style="--c:${col(p.ag)}"><h3 data-noi18n>${esc(x.t)}</h3><p data-noi18n>${esc(p.occ ? whenTxt(x, p.occ) : T('Fără termen'))}</p><dl>${r('Fel', ev ? 'Eveniment' : done ? 'Sarcină terminată' : 'Sarcină')}${r('Agenda', name(p.ag))}${r('Loc', x.loc, 1)}${x.rep ? r('Repetare', T(nm(REP, x.rep)) + (x.until ? `, ${T('până la')} ${fmt(x.until, { day: 'numeric', month: 'long', year: 'numeric' })}` : ''), 1) : ''}${r('Memento', nm(AL, x.al))}${+x.prio ? r('Prioritate', nm(PRIO, x.prio)) : ''}${r('Notă', x.note, 1)}</dl></div>`
      + (cl.length ? `<p class="pwarn" data-noi18n>⚠ ${esc(f('Se suprapune cu: {l}.', { l: cl.map(e => `${e.x.t} (${e.x.time})`).join(', ') }))}</p>` : '')
      + bar(!ev ? b('done', done ? 'Redeschide' : '✓ Gata', done ? '' : 'go') : '', b('edit', 'Modifică', ev ? 'go' : ''), b('dup', 'Fă o copie'), b('del', 'Șterge', 'bad'))
      + (done ? '' : `<h4>Mută</h4>` + bar(b('mv|1', '+1 zi'), b('mv|7', '+1 săptămână'), `<label class="pb pfile"><span>Alege data</span><input type="date" data-cmv value="${p.occ || today()}" aria-label="Alege data"></label>`));
  }
  function formHtml(p) {
    const ev = p.k === 'events', x = p.id ? find(p) : p.copy || {}, occ = p.occ || C.d, isNew = !p.id; if (!x) { C.page = null; return main(); }
    const end = x.end ? shift(occ, diff(x.d, x.end)) : '', time = x.time ?? p.time ?? '', te = x.te ?? (p.time ? hm(Math.min(mins(p.time) + 60, 1439)) : ''), all = ev && !!(p.id || p.copy) && !x.time, A = app(), d = ev || x.d || isNew ? occ : '';
    const ags = `<label class="lb wide"><span>Agenda</span><select name="ag">${A.cats.map(([id, n]) => `<optgroup label="${esc(T(n))}">${A.agendas[id].map(g => `<option value="${esc(g.id)}" ${g.id === p.ag ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    return bar(b('back', '‹ Înapoi')) + (isNew ? `<div class="pseg" role="group"><button type="button" data-c="kind|events" aria-pressed="${ev}">Eveniment</button><button type="button" data-c="kind|tasks" aria-pressed="${!ev}">Sarcină</button></div>` : '')
      + `<form class="mform cform ${all ? 'allday' : ''} ${x.rep ? 'rep' : ''}" data-form="cal" novalidate><input name="t" class="wide" placeholder="${ev ? 'Ce eveniment?' : 'Ce ai de făcut?'}" aria-label="${ev ? 'Ce eveniment?' : 'Ce ai de făcut?'}" value="${esc(x.t || p.t || '')}" maxlength="200">${ags}`
      + (ev ? `<label class="wide ck"><input type="checkbox" name="all" ${all ? 'checked' : ''}><span>Toată ziua</span></label>` + lab('Începe', 'd', 'date', `value="${occ}"`) + lab('Ora', 'time', 'time', `value="${time}"`).replace('class="lb"', 'class="lb tm"') + lab('Se termină', 'end', 'date', `value="${end || occ}"`) + lab('Ora', 'te', 'time', `value="${te}"`).replace('class="lb"', 'class="lb tm"') : lab('Termen', 'd', 'date', `value="${d}"`) + lab('Ora', 'time', 'time', `value="${time}"`) + sel('prio', PRIO, 'Prioritate', x.prio || 0))
      + sel('al', AL, 'Memento', x.al ?? (ev ? '10' : '')).replace('class="lb"', 'class="lb wide"') + sel('rep', REP, 'Repetare', x.rep).replace('class="lb"', 'class="lb wide"') + lab('Se repetă până la (opțional)', 'until', 'date', `value="${x.until || ''}"`).replace('class="lb"', 'class="lb un"')
      + (ev ? `<input name="loc" class="wide" placeholder="Loc (opțional)" aria-label="Loc (opțional)" value="${esc(x.loc || '')}">` : '') + `<textarea name="note" rows="2" placeholder="Notă (opțional)" aria-label="Notă (opțional)">${esc(x.note || '')}</textarea><button type="submit" class="mbtn">${isNew ? 'Salvează' : 'Salvează modificarea'}</button></form>` + empty('Fără oră, mementoul sună la 9 dimineața.');
  }
  const askHtml = () => `<div class="cask"><h3>Se repetă. Ce schimb?</h3>${b('sc|one', 'Doar data aceasta', 'go')}${b('sc|next', 'Aceasta și cele care urmează')}${b('sc|all', 'Toată seria')}${b('sc|', 'Renunță')}</div>`;
  const main = () => `<div class="pseg" role="group">${[['zi', 'Zi'], ['sapt', 'Săptămână'], ['luna', 'Lună'], ['lista', 'Listă']].map(([k, t]) => `<button type="button" data-c="v|${k}" aria-pressed="${k === C.v}">${t}</button>`).join('')}</div>`
    + `<div class="pbar cnav">${b('go1|-1', '‹', '', 'aria-label="Înapoi"')}<b class="ptt" data-noi18n>${esc(title())}</b>${b('today', 'Azi')}${b('go1|1', '›', '', 'aria-label="Înainte"')}</div>`
    + bar(b('new|events', '+ Eveniment', 'go'), b('new|tasks', '+ Sarcină', 'go'), b('filt', C.of || C.hide.length ? 'Filtre •' : 'Filtre', C.filt ? 'on' : '', `aria-expanded="${C.filt}"`)) + (C.filt ? filters() : '') + `<div class="cview" data-swipe>${V[C.v]()}</div>`;
  S.Calendar = S.Program = () => C.ask ? askHtml() : C.page ? (C.page.form ? formHtml(C.page) : detail(C.page)) : main();

  // ---------- acțiuni
  const R = top => { if (!/^(?:Calendar|Program)$/.test(app().mod() || '')) return; app().rerender(); if (top) fly.querySelector('.body').scrollTop = 0; };
  const toast = (m, undo) => app().toast(m, undo ? BP.undo : undefined);
  // agenda în care intră ceva nou: cea filtrată, altfel cea deschisă dacă are calendar, altfel cea personală
  const target = k => { if (C.of && !C.of.startsWith('cat:') && D.agById(C.of)) return C.of; if (C.of) return app().agendas[C.of.slice(4)]?.[0]?.id; const g = app().current(), m = k === 'tasks' ? ['Sarcini'] : ['Calendar', 'Program']; return !g.mods || g.mods.some(x => m.includes(x)) || !D.agById('pers') ? g.id : 'pers'; };
  // la cele care se repetă întrebăm întâi ce schimbăm
  function scoped(p, run) { const x = find(p); if (!x?.rep) return run('all'); C.ask = run; R(true); }
  const moved = (p, d) => scoped(p, sc => { D.shiftOcc(p.k, p.ag, p.id, p.occ, d, sc); C.page = null; C.d = d; R(true); toast(f('Mutat: {d}', { d: label(d) }), true); });
  const PC = {
    v: ([v]) => { C.v = v; C.n = 30; keep(); R(true); }, today: () => { C.d = today(); R(true); }, day: ([d]) => { C.d = d; R(); }, open: ([d]) => { C.d = d; C.v = 'zi'; keep(); R(true); },
    go1: ([n]) => step(+n), more: () => { C.n = Math.min(C.n + 60, 730); R(); }, filt: () => { C.filt = !C.filt; R(); }, type: ([k]) => { C.hide = C.hide.includes(k) ? C.hide.filter(x => x !== k) : [...C.hide, k]; keep(); R(); },
    new: ([k, d, time]) => { if (d) C.d = d; C.page = { form: 1, k, occ: d || C.d, time, ag: target(k) }; R(true); if (matchMedia('(pointer:fine)').matches) fly.querySelector('.cform [name=t]')?.focus(); },
    kind: ([k]) => { const F = fly.querySelector('.cform'); Object.assign(C.page, { k, t: F.t.value, occ: F.d.value || C.page.occ, time: F.time.value, ag: F.ag.value }); R(); }, det: ([k, ag, id, occ]) => { C.page = { k, ag, id, occ }; R(true); },
    back: () => { const p = C.page; C.page = p?.form && p.id ? { ...p, form: 0 } : null; R(true); }, edit: () => { C.page.form = 1; R(true); }, dup: () => { const x = find(C.page); C.page = { form: 1, k: C.page.k, ag: C.page.ag, occ: C.page.occ, copy: { ...x, rep: '', until: '' } }; R(true); },
    done: () => { const p = C.page, x = find(p); D.setDone({ kind: 'tasks', ag: p.ag, id: p.id }, !x.done); C.page = null; R(true); toast(T(x.done ? 'Bifat' : 'Salvat'), true); },
    mv: ([n]) => moved(C.page, shift(C.page.occ || today(), +n)), del: () => { const p = C.page; scoped(p, sc => { D.cut(p.k, p.ag, p.id, p.occ, sc); C.page = null; R(true); toast(T('Șters'), true); }); },
    sc: ([s]) => { const run = C.ask; C.ask = null; if (s) run(s); else R(true); }, go: async ([ag, m]) => { const keep = app().carryTrail(); await app().closeWindow(); await app().goTo(ag); keep(); app().openModule(m); },
  };
  function step(n) { if (C.v === 'luna') { const x = new Date(+C.d.slice(0, 4), +C.d.slice(5, 7) - 1 + n, 1, 12), d = D.iso(x); C.d = d.slice(0, 7) === today().slice(0, 7) ? today() : d; } else C.d = shift(C.d, n * { zi: 1, sapt: 7, lista: 30 }[C.v]); R(); }
  const act = fn => { try { fn(); } catch (e) { if (C.ask) C.ask = null; toast(e.message); } };
  fly.addEventListener('click', e => { const t = e.target.closest('[data-c]'); if (!t || swiped) return; const [n, ...a] = t.dataset.c.split('|'); act(() => PC[n]?.(a)); });
  fly.addEventListener('change', e => {
    const t = e.target; if (t.matches('[data-cf]')) { C.of = t.value; keep(); return R(); } if (t.matches('[data-cmv]')) { if (t.value) act(() => moved(C.page, t.value)); return; }
    const F = t.closest('.cform'); if (!F) return; if (t.name === 'all') { F.classList.toggle('allday', t.checked); if (!F.al.dataset.set) F.al.value = t.checked ? '' : '10'; } if (t.name === 'al') t.dataset.set = 1; if (t.name === 'rep') F.classList.toggle('rep', !!t.value);
    // ora și ziua de sfârșit merg după cele de început
    if (t.name === 'time' && F.te && t.value && (!F.te.value || F.te.value <= t.value && F.end.value === F.d.value)) { const n = mins(t.value) + 60; if (n < 1440) F.te.value = hm(n); } if (t.name === 'd' && F.end && t.value) { const o = F.dataset.d || F.d.defaultValue; F.end.value = F.end.value && o ? shift(F.end.value, diff(o, t.value)) : t.value; F.dataset.d = t.value; }
  });
  fly.addEventListener('submit', e => {
    const F = e.target.closest('form[data-form=cal]'); if (!F) return; e.preventDefault(); e.stopImmediatePropagation(); const v = Object.fromEntries(new FormData(F)), p = C.page; if (v.all) v.time = v.te = ''; if (p.k === 'events' && !v.all && !v.time) { if (v.te) return toast(T('Alege și ora de început.')); }
    act(() => { if (!v.t.trim()) throw Error(T(p.k === 'events' ? 'Scrie evenimentul.' : 'Scrie sarcina.')); const save = sc => { const x = D.put(p.k, p.ag, p.id, p.occ, v, sc); C.page = null; if (v.d) C.d = v.d; R(true); const cl = p.k === 'events' ? D.clashes({ ...x, d: v.d, end: x.end ? shift(v.d, diff(x.d, x.end)) : '' }, x.id) : []; toast(cl.length ? f('Salvat. Se suprapune cu {l}.', { l: cl.map(q => `„${q.x.t}”`).join(', ') }) : T('Salvat'), true); if (x.al !== '' && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => { }); }; p.id ? scoped(p, save) : save('all'); });
  }, true);
  // glisezi stânga sau dreapta ca să treci mai departe
  let sw = null, swiped = false; fly.addEventListener('touchstart', e => { swiped = false; const o = e.touches[0]; sw = e.target.closest('[data-swipe]') && C.v !== 'lista' ? [o.clientX, o.clientY] : null; }, { passive: true });
  fly.addEventListener('touchend', e => { if (!sw) return; const o = e.changedTouches[0], dx = o.clientX - sw[0], dy = o.clientY - sw[1]; sw = null; if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * .6) return; swiped = true; setTimeout(() => swiped = false, 350); step(dx < 0 ? 1 : -1); }, { passive: true });
  // la redeschidere începe de la calendar, nu de la o pagină rămasă deschisă
  new MutationObserver(() => { if (!fly.classList.contains('on')) { C.page = C.ask = null; C.filt = false; } }).observe(fly, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('langchange', () => R());

  window.BYCal = { state: C, items, inner: () => !!(C.page || C.ask), back: () => { if (C.ask) { C.ask = null; R(true); } else PC.back(); }, open: async (o = {}) => { Object.assign(C, { page: null, ask: null }, o); await app().openModule('Calendar'); } };

  const css = document.createElement('style'); css.textContent = `
#fly{--cb:#06183acc;--cl:#1e5a96;--ct:#eaf6ff}.sk-gears #fly{--cb:#070b14e6;--cl:#a8712a}.sk-desk #fly{--cb:#fffaf0;--cl:#8a5a2b88;--ct:#2a1608}
#fly .cnav .ptt{font-size:4.2cqw}#fly .cnav .ptt::first-letter{text-transform:uppercase}#fly .cnav .ptt{text-transform:none}
#fly .cview{display:flex;flex-direction:column;gap:2cqw;touch-action:pan-y}
#fly .cmon{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.7cqw}#fly .cmon i{font-style:normal;text-align:center;font-size:2.9cqw;opacity:.8}
#fly .cmon button{display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:12.6cqw;padding:1.2cqw .6cqw;border-radius:1.6cqw;border:1px solid var(--cl);background:var(--cb);color:var(--ct);font:inherit;cursor:pointer}
#fly .cmon b{font-size:4cqw;line-height:1.1}#fly .cmon .out{opacity:.45}#fly .cmon .now{border:.5cqw solid #6fe3ff}#fly .cmon .on{background:#5a400c;border-color:#ffcf6e;color:#fff6dc}
#fly .cmon span{display:flex;gap:.6cqw;align-items:center;height:2.6cqw}#fly .cmon em{width:2cqw;height:2cqw;border-radius:50%;background:var(--c);box-shadow:0 0 0 .25cqw #0006}#fly .cmon u{font-size:2.5cqw;text-decoration:none;line-height:1}
#fly .chd{display:flex;align-items:center;justify-content:space-between;gap:2cqw}#fly .chd h4{margin:0}
#fly .cl{display:flex;flex-direction:column;gap:1.2cqw}
#fly .ci{display:block;width:100%;min-height:44px;padding:1.4cqw 2.4cqw;text-align:left;border-radius:1.8cqw;border:1px solid var(--cl);border-left:1.4cqw solid var(--c);background:var(--cb);color:var(--ct);font:inherit;cursor:pointer;overflow-wrap:anywhere}
#fly .ci b{display:block;font-weight:700}#fly .ci small{opacity:.85;font-size:3.1cqw}#fly .ci em{color:#ff9d8a;font-style:normal;font-weight:700}#fly .cview .done{opacity:.6}#fly .cview .done b{text-decoration:line-through}
#fly .cwk{display:grid;grid-template-columns:13cqw minmax(0,1fr);gap:2cqw;padding-bottom:1.6cqw;border-bottom:1px solid var(--cl)}#fly .cwk>div{display:flex;flex-direction:column;gap:1cqw}
#fly .cd{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:13cqw;max-height:15cqw;border-radius:1.8cqw;border:1px solid var(--cl);background:var(--cb);color:var(--ct);font:inherit;cursor:pointer}#fly .cd b{font-size:5cqw;line-height:1}#fly .cd small{font-size:3cqw}#fly .now>.cd{border:.5cqw solid #ffcf6e}
#fly .cadd{flex:1;min-height:44px;border:1px dashed var(--cl);border-radius:1.8cqw;background:none;color:inherit;opacity:.6;font-size:5cqw;cursor:pointer}
#fly .cday{position:relative}#fly .cday>button{display:block;width:100%;height:13cqw;padding:0;border:0;border-top:1px solid var(--cl);background:none;color:inherit;text-align:left;font:inherit;cursor:pointer}#fly .cday>button span{display:block;font-size:3cqw;opacity:.85;line-height:1.5}
#fly .cev{position:absolute;left:13cqw;right:0;top:0;bottom:0;pointer-events:none}#fly .cev button{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;position:absolute;pointer-events:auto;overflow:hidden;padding:.7cqw 1.4cqw;text-align:left;border:1px solid var(--c);border-left:1.2cqw solid var(--c);border-radius:1.4cqw;background:color-mix(in srgb,var(--c) 26%,#04122c);color:#fff;font:inherit;line-height:1.15;cursor:pointer}
#fly .cev b{display:block;font-size:3.5cqw}#fly .cev small{font-size:2.9cqw}#fly .cev .sm{flex-direction:row;justify-content:flex-start;align-items:center;gap:1.4cqw;padding-top:0;padding-bottom:0;white-space:nowrap}#fly .cev .sm b,#fly .cev .sm small{min-width:0;overflow:hidden;text-overflow:ellipsis}#fly .cev .sm small{flex:1 1000 0}#fly .cev hr{position:absolute;left:-2cqw;right:0;margin:0;border:0;border-top:.5cqw solid #ff4f6d;z-index:2}
.sk-desk #fly .ci em{color:#a01c1c}.sk-desk #fly .cmon .on{background:#f3d9a0;border:.5cqw solid #8a5a2b;color:#2a1608}.sk-desk #fly .cmon .now b,.sk-desk #fly .now>.cd b{color:#a32c10}.sk-desk #fly .cmon .now,.sk-desk #fly .now>.cd{border-color:#a32c10}.sk-desk #fly .cev button{background:color-mix(in srgb,var(--c) 38%,#fff);color:#23180f}
#fly .cfil{display:flex;flex-direction:column;gap:1.6cqw}#fly .cfil select{min-height:44px;width:100%;padding:0 3cqw;border-radius:2cqw;border:1px solid var(--cl);background:var(--cb);color:var(--ct);font-size:16px}#fly .cfil .lb,#fly .cform>.lb{flex-direction:column;align-items:stretch;gap:.6cqw}
#fly .cfil option,#fly .cfil optgroup{background:#06183a;color:#eaf6ff}.sk-desk #fly .cfil option,.sk-desk #fly .cfil optgroup{background:#fffaf0;color:#2a1608}
#fly .cdet{padding:3cqw;border-radius:2.4cqw;border:1px solid var(--cl);border-left:1.8cqw solid var(--c);background:var(--cb);color:var(--ct)}#fly .cdet h3{margin:0;font-size:5.4cqw;line-height:1.15;overflow-wrap:anywhere}#fly .cdet p{margin:1.4cqw 0}#fly .cdet dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:1cqw 3cqw;margin:0}#fly .cdet dt{opacity:.8}#fly .cdet dd{margin:0;font-weight:700;white-space:pre-wrap;overflow-wrap:anywhere}
#fly .cform .wide{flex:1 1 100%!important}#fly .cform>.lb{flex:1 1 30cqw}#fly .cform .lb input{padding-left:1.4cqw;padding-right:.8cqw}#fly .cform ::-webkit-calendar-picker-indicator{margin-left:0;padding:0}#fly .cform .ck{min-height:36px}#fly .cform .ck input{flex:none;width:22px;height:22px;min-height:0;accent-color:#ffb93c}#fly .cform.allday .tm,#fly .cform:not(.rep) .un{display:none}
#fly .cask{display:flex;flex-direction:column;gap:2.4cqw}#fly .cask h3{margin:0}#fly .cask .pb{min-height:50px;font-size:3.8cqw}
#fly .cview button:focus-visible,#fly .cmon button:focus-visible{outline:.5cqw solid #ffcf6e;outline-offset:.3cqw}`; document.head.append(css);
})();

// Agenda Beside You – fețele aplicației (Cyber, Matrix, Rotițe, Birou), sunetele lor și bila de voce.
// Plăcile sunt pozele lui Catalin cu textele scoase; textele active se pun în perspectivă peste ele.
(function () {
  const core = window.BYCore; if (!core) return;
  const phone = document.getElementById('phone'), fly = document.getElementById('fly');
  const KEY = 'beside-skin', DIR = 'img/skins/', U = n => (window.BYPack && BYPack[n]) || DIR + n; // pachetul skins-pack.js, altfel fișierul
  // Numele fețelor se schimbă doar aici.
  const SKINS = [{ id: 'cyber', name: 'Cyber' }, { id: 'matrix', name: 'Matrix' }, { id: 'gears', name: 'Rotițe' }, { id: 'desk', name: 'Birou' }];
  const TXT = { // ro: en, de, fr, it, es, pt
    'Tema aplicației': ['App theme', 'Design der App', "Thème de l'app", "Tema dell'app", 'Tema de la app', 'Tema da app'],
    'Ești pe prima pagină': ['You are on the first page', 'Du bist auf der ersten Seite', 'Tu es sur la première page', 'Sei nella prima pagina', 'Estás en la primera página', 'Estás na primeira página'],
    'Rotițe': ['Gears', 'Zahnräder', 'Engrenages', 'Ingranaggi', 'Engranajes', 'Engrenagens'],
    'Birou': ['Desk', 'Schreibtisch', 'Bureau', 'Scrivania', 'Escritorio', 'Secretária'],
    'Alte agende': ['Other agendas', 'Andere Agenden', 'Autres agendas', 'Altre agende', 'Otras agendas', 'Outras agendas'],
    'Agenda activă': ['Active agenda', 'Aktive Agenda', 'Agenda actif', 'Agenda attiva', 'Agenda activa', 'Agenda ativa'],
    'Top produse': ['Top products', 'Top-Produkte', 'Top produits', 'Top prodotti', 'Top productos', 'Top produtos'],
    'Comparație': ['Comparison', 'Vergleich', 'Comparaison', 'Confronto', 'Comparación', 'Comparação'],
    'vs. luna trecută': ['vs. last month', 'ggü. Vormonat', 'vs mois dernier', 'vs mese scorso', 'vs. mes pasado', 'vs. mês passado'],
    'Evoluție vânzări': ['Sales trend', 'Verkaufstrend', 'Évolution ventes', 'Andamento vendite', 'Evolución ventas', 'Evolução vendas'],
    'Stocuri pe branduri': ['Stock by brand', 'Bestand je Marke', 'Stock par marque', 'Scorte per marca', 'Stock por marca', 'Stock por marca'],
    'Marjă profit': ['Profit margin', 'Gewinnmarge', 'Marge', 'Margine', 'Margen', 'Margem'],
    'Costuri': ['Costs', 'Kosten', 'Coûts', 'Costi', 'Costes', 'Custos'],
    'Meniu': ['Menu', 'Menü', 'Menu', 'Menu', 'Menú', 'Menu'], 'Vorbește cu Andrei': ['Talk to Andrei', 'Mit Andrei sprechen', 'Parler à Andrei', 'Parla con Andrei', 'Hablar con Andrei', 'Falar com Andrei'],
  };
  const LG = ['en', 'de', 'fr', 'it', 'es', 'pt'];
  const L = s => { const l = window.getLang ? getLang() : 'ro'; const r = TXT[s]; return l === 'ro' ? s : r ? r[LG.indexOf(l)] || s : window.t ? window.t(s) : s; };
  const ro = () => !window.getLang || getLang() === 'ro', short = m => m === 'Profit și marjă' && ro() ? 'Profit & Marjă' : m;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mod = (a, n) => ((a % n) + n) % n;

  // ---------- geometrie, în pixelii pozelor trimise
  const GEO = {"matrix":{"w":591,"h":1280,"cats":[[[22,142],[166,184],[166,232],[22,202]],[[22,216],[165,245],[165,285],[22,265]],[[22,279],[165,298],[165,339],[22,331]],[[22,344],[165,350],[165,392],[22,395]],[[22,406],[165,402],[165,446],[22,461]],[[22,659],[164,693],[164,729],[22,706]],[[22,718],[165,740],[165,777],[22,766]],[[22,777],[167,785],[167,822],[22,824]],[[22,835],[170,831],[170,869],[22,880]],[[22,892],[175,879],[175,917],[22,939]],[[22,951],[180,927],[180,970],[22,1010]]],"mods":[[205,208,388,254],[205,268,392,316],[205,328,392,373],[205,388,392,430],[205,445,390,496],[205,624,392,668],[205,680,392,722],[207,738,390,780],[212,798,388,842],[222,858,380,902]],"cards":[[82,536,176,608],[200,543,392,574],[418,536,512,608]],"pans":[[[420,196],[583,163],[583,282],[420,305]],[[426,318],[582,299],[582,386],[426,396]],[[429,406],[582,400],[582,521],[429,510]],[[426,678],[583,647],[583,778],[426,786]],[[423,796],[583,789],[583,892],[423,877]],[[420,888],[581,901],[581,1018],[420,978]]]},"gears":{"w":590,"h":1280,"cats":[[[30,163],[162,200],[162,238],[30,207]],[[30,229],[162,253],[162,293],[30,274]],[[30,293],[162,308],[162,347],[30,338]],[[30,354],[164,358],[164,398],[30,398]],[[30,415],[164,408],[164,452],[30,461]],[[35,690],[162,705],[162,742],[35,733]],[[35,745],[164,751],[164,786],[35,784]],[[35,801],[164,797],[164,833],[35,838]],[[35,857],[164,845],[164,881],[35,895]],[[35,913],[166,890],[166,929],[35,950]],[[35,964],[166,935],[166,976],[35,1008]]],"mods":[[215,188,380,234],[215,247,380,292],[215,306,380,350],[215,364,382,408],[212,434,384,488],[215,692,378,736],[215,752,378,796],[215,812,378,854],[215,872,378,914],[215,930,378,976]],"cards":[[84,556,166,622],[212,576,380,612],[426,556,508,622]],"pans":[[[436,190],[570,163],[570,278],[436,298]],[[437,314],[572,302],[572,370],[437,382]],[[437,396],[572,387],[572,482],[437,482]],[[426,712],[570,690],[570,795],[426,800]],[[427,817],[570,817],[570,890],[427,892]],[[427,912],[566,920],[566,1022],[427,1012]]]},"desk":{"w":576,"h":1280,"title":[[66,262],[245,243],[250,298],[72,318]],"rows":[[[72,325],[250,304],[258,343],[78,366]],[[82,372],[262,350],[268,390],[88,415]],[[90,421],[272,398],[280,436],[98,463]],[[98,471],[284,444],[292,484],[104,515]],[[106,522],[294,493],[302,538],[112,568]]],"tiles":[[[300,250],[390,240],[400,305],[314,316]],[[400,238],[484,230],[498,293],[412,304]],[[318,324],[406,313],[417,378],[328,390]],[[418,312],[502,303],[518,364],[430,378]],[[335,397],[424,387],[436,450],[345,463]],[[436,386],[524,375],[538,437],[448,450]],[[352,470],[442,458],[454,522],[362,536]],[[454,458],[542,446],[560,508],[468,522]]],"drawer":[[[230,743],[418,768],[412,796],[222,772]],[[200,781],[400,805],[394,832],[192,806]],[[184,809],[388,835],[380,864],[170,840]],[[162,842],[370,870],[362,901],[150,872]],[[145,875],[359,903],[352,934],[133,903]],[[128,907],[352,936],[344,965],[117,939]],[[111,940],[337,969],[330,999],[100,970]],[[94,975],[324,1004],[317,1036],[82,1006]],[[76,1011],[312,1041],[304,1076],[64,1044]],[[60,1048],[295,1077],[288,1114],[47,1082]]],"brass":[[82,1152],[192,1168],[188,1203],[80,1187]]}};
  const box = b => Array.isArray(b[0]) ? b : [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  function homography(w, h, q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / den, i = (dx1 * dy3 - dx3 * dy1) / den;
    return `matrix3d(${(x1 - x0 + g * x1) / w},${(y1 - y0 + g * y1) / w},0,${g / w},${(x3 - x0 + i * x3) / h},${(y3 - y0 + i * y3) / h},0,${i / h},0,0,1,0,${x0},${y0},0,1)`;
  }
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let kx = 1, ky = 1; // pixeli de ecran pentru un pixel din poză
  // așază un element de lățime/înălțime proprie pe patrulaterul din poză
  function place(el, q, o = [0, 0]) {
    q = box(q).map(([x, y]) => [(x - o[0]) * kx, (y - o[1]) * ky]);
    const w = Math.max(len(q[0], q[1]), len(q[3], q[2])), h = (len(q[0], q[3]) + len(q[1], q[2])) / 2;
    el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.transform = homography(w, h, q); el._q = q;
  }
  const mixQ = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);

  // ---------- sunete (WebAudio, fără fișiere)
  function hit(freq, q, dur, vol, at = 0, type = 'bandpass') {
    if (!core.soundOn()) return; const c = core.ac(); if (!c) return; const t = c.currentTime + at, n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  function ping(f0, f1, dur, vol, at = 0, type = 'sine') {
    if (!core.soundOn()) return; const c = core.ac(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  const snd = {
    cog(v = 1) { const r = .92 + Math.random() * .16; hit(2600 * r, 5, .035, .5 * v); hit(5200 * r, 8, .02, .25 * v); ping(190 * r, 90, .05, .12 * v, 0, 'triangle'); },
    clunk() { hit(700, 2, .12, .7); ping(120, 48, .22, .3, 0, 'triangle'); ping(1900, 1750, .35, .025); },
    paper(at = 0, v = 1) { hit(3200, .6, .16, .28 * v, at); hit(5200, .7, .12, .18 * v, at + .05); },
    flap() { hit(420, .8, .13, .8); snd.paper(.02, .7); }, slide() { hit(900, .5, .38, .3); hit(300, .7, .3, .35); },
    thud() { ping(105, 42, .2, .45, 0, 'sine'); hit(260, 1, .12, .6); }, beam() { ping(900, 1500, .07, .035, 0, 'triangle'); hit(6200, 3, .05, .06); },
  };

  // ---------- date
  const ORDER = ['business', 'personal', 'wellbeing', 'auto', 'finance', 'projects', 'goals', 'travel', 'journal', 'lists', 'documents', 'family'];
  const DESK_ORDER = ['business', 'personal', 'wellbeing', 'finance', 'projects', 'goals', 'auto', 'travel', 'journal', 'lists', 'documents', 'family'];
  const PHOTO = ['Statistici', 'Rapoarte PDF', 'Comparații', 'Profit și marjă', 'Vânzări', 'Achiziții', 'Stocuri', 'Clienți', 'Furnizori', 'Note'];
  const DESK_PHOTO = ['Vânzări', 'Achiziții', 'Stocuri', 'Profit și marjă', 'Comparații', 'Rapoarte PDF', 'Clienți', 'Furnizori', 'Note', 'Statistici'];
  // pictogramele decupate din pozele fețelor; restul modulelor folosesc pictogramele lui Catalin din aplicație
  const IC = { 'Statistici': 'stats', 'Rapoarte PDF': 'reports', 'Comparații': 'compare', 'Profit și marjă': 'profit', 'Profit': 'profit', 'Vânzări': 'sale', 'Venituri': 'finance', 'Achiziții': 'purchase', 'Cheltuieli': 'purchase', 'Stocuri': 'inventory', 'Clienți': 'clients', 'Furnizori': 'suppliers', 'Note': 'notes', 'Notițe': 'notes', 'Calendar': 'personal', 'Program': 'personal', 'Jurnal': 'journal', 'Studii': 'journal', 'Liste': 'lists', 'Sarcini': 'lists', 'Planul zilei': 'lists', 'Obiective': 'goals', 'Sănătate': 'wellbeing' };
  const DESK_IC = { 'Calendar': 'lists', 'Program': 'lists', 'Notițe': 'lists', 'Note': 'lists', 'Statistici': 'sale' };
  const catName = id => (core.cats.find(c => c[0] === id) || [])[1] || id;
  const cid = () => core.cats[core.sel][0], list = () => core.agendas[cid()], ai = () => core.act[cid()], ag = () => list()[ai()];
  const photoMods = () => { const n = [...document.querySelectorAll('#mods .m3')].map(b => b.dataset.mod); if (ag().id !== 'scentrique') return n; const P = skin === 'desk' ? DESK_PHOTO : PHOTO; return [...P.filter(m => n.includes(m)), ...n.filter(m => !P.includes(m))]; };
  function modIcon(m) {
    const k = (skin === 'desk' && DESK_IC[m]) || IC[m]; if (k) return `<img src="${U(`ic/${skin}-${k}.webp`)}" alt="" draggable="false">`;
    const src = document.querySelector(`#mods .m3[data-mod="${CSS.escape(m)}"] img`)?.getAttribute('src'); return src ? `<img class="own" src="${src}" alt="" draggable="false">` : '';
  }
  const catIcon = id => `<img src="${U(`ic/${skin}-${id === 'family' ? 'clients' : id === 'documents' && skin === 'desk' ? 'reports' : id}.webp`)}" alt="" draggable="false">`;
  function agIcon(g) {
    const m = { beside: 'beside', taxi: 'taxi' }; if (skin === 'desk') m.scentrique = 'bottle', m.nomad = 'star', m.beside = 'gem', m.taxi = 'auto';
    if (m[g.id]) return `<img src="${U(`ic/${skin}-${m[g.id]}.webp`)}" alt="" draggable="false">`; if (skin === 'desk') return catIcon(cid());
    return `<span class="own">${window.BX ? BX.iconHtml(g) : ''}</span>`;
  }

  // ---------- starea feței
  let skin = 'cyber', root = null, busy = false, front = 0, mods = [], catOff = 0, page = 0;
  const el = (cls, html = '', tag = 'button') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; e.innerHTML = html; return e; };
  const fit = (e, s) => { const t = e.querySelector('span:not(.own)') || e; t.style.fontSize = ''; const max = e.clientWidth * s; let f = parseFloat(getComputedStyle(t).fontSize), w = t.scrollWidth; if (w > max && w) t.style.fontSize = f * max / w + 'px'; };
  function measure() { const g = GEO[skin]; if (!g) return; kx = phone.clientWidth / g.w; ky = phone.clientHeight / g.h; root.style.setProperty('--u', kx + 'px'); }

  function build() {
    root.innerHTML = ''; root.className = 'sk-' + skin; const g = GEO[skin]; if (!g) return;
    measure();
    if (skin === 'desk') buildDesk(g); else buildColumn(g);
    refresh(true);
  }
  function refresh(fresh) {
    if (skin === 'cyber') return; if (skin === 'desk') return drawDesk();
    drawCats(); drawCards(); setMods(fresh); drawPans();
  }

  // ================= Matrix și Rotițe: coloană de module, categorii în stânga, panouri în dreapta
  let R = {};
  function hotspot(b, name, fn) { const e = el('sh'); e.setAttribute('aria-label', name); e.style.cssText = `left:${b[0] * kx}px;top:${b[1] * ky}px;width:${(b[2] - b[0]) * kx}px;height:${(b[3] - b[1]) * ky}px`; e._b = b; e.onclick = () => fn(e); root.append(e); return e; }
  const HOT = {
    matrix: [[[120, 10, 470, 122], 'Meniu'], [[398, 126, 434, 172], 'Căutare'], [[436, 122, 472, 168], 'Notificări'], [[477, 104, 584, 164], 'Setări']],
    gears: [[[190, 8, 400, 122], 'Meniu'], [[432, 20, 472, 66], 'Căutare'], [[482, 20, 524, 66], 'Notificări'], [[534, 20, 576, 66], 'Meniu'], [[440, 78, 582, 124], 'Setări']],
  };
  const ARROWS = { matrix: [[20, 545, 70, 600], [526, 545, 576, 600]], gears: [[20, 560, 72, 628], [520, 560, 572, 628]] };
  const UPDOWN = { matrix: [[268, 118, 322, 158], [262, 985, 326, 1022]], gears: [[262, 122, 328, 168], [240, 1000, 350, 1030]] };
  function buildColumn(g) {
    R = { cats: [], cards: [], pans: [] };
    if (skin === 'gears') { const c = document.createElement('canvas'); c.id = 'cogs'; root.append(c); R.cogs = c; Cogs.init(c); }
    else root.append(R.ring = el('mring', '<i></i><i></i><i></i>', 'div'));
    g.cats.forEach((q, i) => {
      const s = el('csel', '', 'i'), xs = q.map(p => p[0]), ys = q.map(p => p[1]), p = 14, x0 = Math.max(0, Math.min(...xs) - p), y0 = Math.min(...ys) - p;
      s.style.cssText = `left:${x0 / g.w * 100}%;top:${y0 / g.h * 100}%;width:${(Math.max(...xs) + p - x0) / g.w * 100}%;height:${(Math.max(...ys) + p - y0) / g.h * 100}%;background-image:url(${U(`${skin}-sel${i}.webp`)})`; root.append(s);
      const b = el('sc'); place(b, q); b._sel = s; b.onclick = () => pickCat(b.dataset.id); root.append(b); R.cats.push(b);
    });
    roller(R.cats, [70, 1016, 130, 1040], drawCats, ORDER);
    R.col = el('col', '', 'div'); root.append(R.col);
    g.cards.forEach((q, i) => { const b = el('scard' + (i === 1 ? ' act' : '')); place(b, q); b.onclick = () => i === 1 ? openAgenda(b) : stepAg(i ? 1 : -1); root.append(b); R.cards.push(b); });
    ARROWS[skin].forEach((b, i) => hotspot(b, i ? 'Subagenda următoare' : 'Subagenda anterioară', () => stepAg(i ? 1 : -1)));
    UPDOWN[skin].forEach((b, i) => hotspot(b, i ? 'Mai jos' : 'Mai sus', () => turn(i ? 1 : -1)));
    g.pans.forEach((q, i) => { const b = el('sp', '', 'section'); b.tabIndex = 0; b.setAttribute('role', 'button'); place(b, q); b.onclick = () => openPan(b, i); b.onkeydown = e => { if (e.key === 'Enter') b.click(); }; root.append(b); R.pans.push(b); });
    HOT[skin].forEach(([b, n]) => hotspot(b, n, e => { choose(); core.openHeader(n, e); }));
    dragColumn(R.col);
    if (skin === 'matrix') { const c = document.createElement('canvas'); c.id = 'rain'; root.append(c); Rain.init(c); requestAnimationFrame(() => Rain.draw()); }
  }
  // sunt 12 categorii și mai puține locuri în poză: lista se trage cu degetul, cu rotița mouse-ului sau din săgeată
  function roller(btns, b, draw, order) {
    const max = order.length - btns.length, ar = hotspot(b, 'Mai multe categorii', () => roll(catOff >= max ? -max : max)); ar.classList.add('more');
    const sync = () => ar.textContent = catOff >= max ? '▴' : '▾';
    const roll = d => { const o = Math.max(0, Math.min(max, catOff + d)); if (o === catOff) return; catOff = o; if (skin === 'gears') Cogs.spin(d * 25); else if (skin === 'desk') snd.paper(0, .6); else snd.beam(); draw(true); sync(); };
    sync(); btns.forEach(e => { grabOn(e, 36, d => roll(-d)); e.addEventListener('wheel', v => { v.preventDefault(); roll(Math.sign(v.deltaY)); }, { passive: false }); });
    roller.sync = sync;
  }
  function drawCats(free) {
    const n = R.cats.length, i = ORDER.indexOf(cid()); if (!free) { if (i < catOff) catOff = i; if (i >= catOff + n) catOff = i - n + 1; } roller.sync && roller.sync();
    R.cats.forEach((b, k) => { const id = ORDER[k + catOff]; b.dataset.id = id; const on = id === cid(); b.classList.toggle('on', on); b._sel.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = `${catIcon(id)}<span>${esc(catName(id))}</span>`; requestAnimationFrame(() => fit(b, .52)); });
  }
  function drawCards() {
    const l = list(), n = l.length, a = ai(); const at = [n > 2 ? l[mod(a - 1, n)] : null, l[a], n > 1 ? l[mod(a + 1, n)] : null];
    R.cards.forEach((b, i) => { const g = at[i]; b.hidden = !g; if (!g) return; b.innerHTML = i === 1 ? `<span class="${g.name.length > 14 ? 'long' : ''}">${esc(g.name)}</span>` : `${agIcon(g)}<span>${esc(g.name)}</span>`; b.setAttribute('aria-label', g.name); requestAnimationFrame(() => fit(b, skin === 'gears' && i !== 1 ? .84 : .94)); });
  }
  // modulele stau pe inelele coloanei; inelul auriu (al cincilea) e cel ales
  const GOLD = 4;
  function setMods(fresh) {
    const m = photoMods(); if (!fresh && m.join() === mods.join()) return; mods = m; front = Math.max(0, mods.length > 4 ? Math.min(GOLD, mods.length - 1) : 0); if (ag().id === 'scentrique') front = Math.max(0, mods.indexOf('Vânzări'));
    R.col.innerHTML = ''; mods.forEach((name, k) => { const b = el('sm', `<i>${modIcon(name)}</i><span>${esc(short(name))}</span>`); b.dataset.k = k; b.dataset.mod = name; b.setAttribute('aria-label', name); b.onclick = () => pickMod(k); R.col.append(b); });
    drawMods(true);
  }
  const slotOf = k => { const n = mods.length; let d = mod(k - front, n); if (d > (n - 1) / 2 && !(n >= 10 && d <= 5)) d -= n; return GOLD + d; };
  function drawMods(jump) {
    const S = GEO[skin].mods;
    [...R.col.children].forEach((b, k) => {
      const s = slotOf(k), was = b._s, vis = s >= 0 && s < S.length, r = S[Math.max(0, Math.min(S.length - 1, s))], y = vis ? 0 : s < 0 ? -30 : 30;
      if (jump || was === undefined || Math.abs(was - s) > 2) { b.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => b.style.transition = '')); }
      b._s = s; b.classList.toggle('on', s === GOLD); b.classList.toggle('off', !vis); b.tabIndex = vis ? 0 : -1;
      b.style.cssText += `;left:${r[0] * kx}px;top:${(r[1] + y) * ky}px;width:${(r[2] - r[0]) * kx}px;height:${(r[3] - r[1]) * ky}px`;
      if (jump) requestAnimationFrame(() => fit(b, .54));
    });
  }
  async function turn(d) { if (mods.length < 2) return; front = mod(front + d, mods.length); drawMods(); if (skin === 'gears') Cogs.spin(d * 26); else { snd.beam(); pulse(); } await wait(calm() ? 0 : 150); }
  async function pickMod(k) {
    if (busy) return; busy = true;
    try { let d = slotOf(k) - GOLD; if (skin === 'gears') Cogs.spin((d || 1) * 30); while (d) { const s = Math.sign(d); await turn(s); d -= s; } if (skin === 'gears') { await Cogs.settle(700); snd.clunk(); } else await wait(170); const b = R.col.children[k]; flash(b); await openMod(b, mods[k]); }
    finally { busy = false; }
  }
  function choose() { if (skin === 'gears') Cogs.spin(70); else if (skin === 'matrix') { snd.beam(); pulse(); } else snd.paper(); }
  function pulse() { if (!R.ring || calm()) return; R.ring.classList.remove('go'); void R.ring.offsetWidth; R.ring.classList.add('go'); }
  function flash(b) { b.classList.remove('hitx'); void b.offsetWidth; b.classList.add('hitx'); }
  async function pickCat(id, a) {
    const ci = core.cats.findIndex(c => c[0] === id); if (ci < 0) return; if (skin === 'desk') return deskCat(id, a);
    const before = ORDER.indexOf(cid()), after = ORDER.indexOf(id); if (skin === 'gears') Cogs.spin((after - before || 1) * 40); else choose();
    root.classList.add('swap'); await wait(calm() ? 0 : 190); core.set(ci, a); refresh(true); root.classList.remove('swap'); R.cats.forEach(b => b.dataset.id === id && flash(b)); if (skin === 'gears') { await Cogs.settle(900); snd.clunk(); }
  }
  async function stepAg(d) { const n = list().length; if (n < 2) return; if (skin === 'gears') Cogs.spin(d * 60); else choose(); root.classList.add('swap'); await wait(calm() ? 0 : 170); core.set(core.sel, mod(ai() + d, n)); refresh(true); root.classList.remove('swap'); }
  function openAgenda(b) { choose(); core.openAgenda(b); }
  const openMod = (b, name) => skin === 'desk' && !calm() && !core.flyOpen ? pullSheet(name) : core.openModule(b, name);
  // coloana urmărește degetul
  let grab = null; // {y, step, fn, moved}: tragerea începută pe coloană, pe categorii sau pe etichetele din sertar
  const grabOn = (e, step, fn) => e.addEventListener('pointerdown', v => { grab = { y: v.clientY, step, fn, moved: false }; });
  // ploaia de cifre a feței Matrix: cade peste tot ecranul, în față; peste texte e mai stinsă, ca să se citească
  const Rain = {
    init(c) { this.c = c; this.x = c.getContext('2d'); this.size(); },
    size() {
      const c = this.c, d = Math.min(2, devicePixelRatio || 1), W = phone.clientWidth, H = phone.clientHeight; this.d = d; c.width = W * d; c.height = H * d; this.f = Math.max(9, kx * 16); this.n = Math.ceil(W / (this.f * 1.05)); this.rows = Math.ceil(H / this.f);
      this.cols = Array.from({ length: this.n }, (_, i) => this.drop(i, true)); this.dim = null;
    },
    drop(i, any) { const len = 14 + Math.random() * 22 | 0; return { x: (i + .5) * this.f * 1.05, y: any ? Math.random() * (this.rows + len) : -Math.random() * 8, v: .28 + Math.random() * .5, len, seed: Math.random() * 1e4 | 0 }; },
    // harta de lumină: 1 pe fundal, puțin peste butoane, panouri și siglă
    map() { const pr = phone.getBoundingClientRect(), m = new Float32Array(this.n * this.rows).fill(1), put = (l, t, w, h, a) => { for (let i = 0; i < this.n; i++) { const x = (i + .5) * this.f * 1.05; if (x < l - 4 || x > l + w + 4) continue; for (let r = Math.max(0, t / this.f | 0); r <= Math.min(this.rows - 1, (t + h) / this.f | 0); r++) m[r * this.n + i] = a; } };
      for (const e of root.querySelectorAll('.sc,.scard,.sp')) { const b = e.getBoundingClientRect(); if (b.width) put(b.left - pr.left, b.top - pr.top, b.width, b.height, .42); }
      for (const q of GEO.matrix.mods) put(q[0] * kx, q[1] * ky, (q[2] - q[0]) * kx, (q[3] - q[1]) * ky, .4); put(150 * kx, 12 * ky, 290 * kx, 110 * ky, .22); this.dim = m; },
    draw(step) {
      const { x, d, f } = this; if (!this.dim) this.map(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, phone.clientWidth, phone.clientHeight); x.font = `700 ${f}px "Courier New",monospace`; x.textAlign = 'center';
      this.cols.forEach((c, i) => {
        if (step) { c.y += c.v; if (c.y - c.len > this.rows) this.cols[i] = c = this.drop(i); } const top = Math.floor(c.y);
        for (let k = 0; k < c.len; k++) { const r = top - k; if (r < 0 || r >= this.rows) continue; const a = (1 - k / c.len) * this.dim[r * this.n + i]; x.fillStyle = k ? `rgba(54,176,255,${(a * .95).toFixed(2)})` : `rgba(226,250,255,${Math.min(1, a * 1.15).toFixed(2)})`; x.fillText((c.seed * (r + 7) + (k < 2 ? top : 0)) % 7 % 2 ? '1' : '0', c.x, (r + 1) * f); }
      });
    },
  };
  setInterval(() => { if (skin === 'matrix' && Rain.c && !core.flyOpen && !document.hidden && !calm()) Rain.draw(true); }, 1000 / 18);
  function dragColumn(c) {
    grabOn(c, 46, d => turn(-d));
    let acc = 0; c.addEventListener('wheel', e => { e.preventDefault(); acc += e.deltaY; if (Math.abs(acc) > 40) { turn(Math.sign(acc)); acc = 0; } }, { passive: false });
  }

  // ---------- panourile din dreapta
  const HIST = [['Iul', 40], ['Aug', 55], ['Sep', 52], ['Oct', 70], ['Nov', 74], ['Dec', 90]]; // serie demonstrativă, aceeași ca pe fața Cyber
  const ALIAS = ['Vânzări', 'Comparații', 'Vânzări', 'Statistici', 'Stocuri', 'Profit și marjă'];
  const sbars = rows => { const m = Math.max(...rows.map(r => r[1]), 1); return `<div class="sb">${rows.map(([n, v], i) => `<div><i class="${i >= rows.length / 2 ? 'm' : ''}" style="height:${Math.max(6, v / m * 100)}%"></i><small>${esc(n)}</small></div>`).join('')}</div>`; };
  function scentPans() {
    const k = BY.kpi('scentrique'), inv = BY.inv('scentrique'); if (!k || !inv) return null; const prev = Object.values(inv.history || {}).pop();
    const df = (a, b) => b ? (a - b) / b * 100 : null, sg = v => v == null ? '<b>—</b>' : `<b class="${v < 0 ? 'dn' : 'up'}">${v < 0 ? '▼' : '▲'} ${BY.pct(Math.abs(Math.round(v * 10) / 10))}</b>`;
    const q = {}; (inv.moves || []).filter(m => m.type === 'sale').forEach(m => q[m.sku] = (q[m.sku] || 0) + m.qty); const tot = Object.values(q).reduce((a, b) => a + b, 0) || 1;
    const top = Object.entries(inv.products).map(([s, p]) => [p.name, (q[s] || 0) / tot * 100]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const pts = HIST.map(([, v], i) => [8 + i * 17, 62 - v * .58]), mg = Math.max(0, Math.min(100, k.margin || 0));
    return [`<h3>${esc(L('Vânzări'))} – SCENTRIQUE</h3><p class="big"><b class="gd">${BY.money(k.sales)}</b>${prev ? sg(df(k.sales, prev.sales)) : ''}</p>${sbars(HIST.map(([, v]) => ['', v]))}`,
      `<h3>${L('Comparație')}</h3><small>${L('vs. luna trecută')}</small><p class="r"><span>${L('Vânzări')}</span>${sg(prev ? df(k.sales, prev.sales) : null)}</p><p class="r"><span>${L('Costuri')}</span>${sg(prev ? df(k.cogs, prev.costs) : null)}</p>`,
      `<h3>${L('Top produse')}</h3>${top.map(([n, v], i) => `<p class="r"><span><u class="d${i}"></u>${esc(n)}</span><b>${Math.round(v)}%</b></p>`).join('')}`,
      `<h3>${L('Evoluție vânzări')}</h3><svg viewBox="0 0 100 74" preserveAspectRatio="none">${pts.map(([x, y]) => `<rect x="${x - 5}" y="${y}" width="10" height="${66 - y}"/>`).join('')}<polyline points="${pts.join(' ')}"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</svg><div class="ax">${HIST.map(h => `<small>${h[0]}</small>`).join('')}</div>`,
      `<h3>${L('Stocuri pe branduri')}</h3>${sbars(Object.values(inv.products).slice(0, 5).map(p => [`${p.name} ${p.qty}`, p.qty]))}`,
      `<h3>${L('Marjă profit')}</h3><div class="donut" style="--p:${mg}"><b>${BY.pct(k.margin)}</b></div>`];
  }
  function drawPans() {
    const own = ag().id === 'scentrique' ? scentPans() : null, src = document.querySelectorAll('#pans .pan');
    R.pans.forEach((b, i) => { b.innerHTML = own ? own[i] : (src[i]?.innerHTML || '').replace(/ style="display: ?none;?"/g, ''); const h = b.querySelector('h3'); if (h) { h.style.fontSize = ''; if (h.scrollWidth > h.clientWidth) h.style.fontSize = Math.max(7, parseFloat(getComputedStyle(h).fontSize) * h.clientWidth / h.scrollWidth - .3) + 'px'; } let g = 12; if (!own) while (b.scrollHeight > b.clientHeight + 2 && g--) { const li = [...b.querySelectorAll('li,p')].filter(x => !x.hidden); if (li.length < 2) break; li.pop().hidden = true; } });
  }
  function openPan(b, i) { choose(); if (ag().id === 'scentrique') return openMod(b, ALIAS[i]); core.openWindow(core.quadOf(b), b.querySelector('h3')?.textContent || '', null, `<div class="pan-copy">${document.querySelectorAll('#pans .pan')[i].innerHTML.replace(/ style="display: ?none;?"/g, '')}</div>${BYApp.calBtn(document.querySelectorAll('#pans .pan')[i])}`); }

  // ================= rotițele: decupate din poză, se învârt pe loc
  const Cogs = (() => {
    // [imagine, centru x,y, rază, turtire pe orizontală, raport de viteză, zona vizibilă]
    const oval = (p, x, y, rx, ry) => p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    const poly = (p, a) => { a.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); };
    const CENTER = p => { poly(p, [[203, 509], [387, 509], [387, 561], [312, 561], [306, 549], [284, 549], [278, 561], [203, 561]]); poly(p, [[205, 627], [282, 627], [284, 642], [306, 642], [308, 627], [385, 627], [385, 670], [205, 670]]); };
    const D = [
      ['o', 295, 592, 111, 1.04, -.55, CENTER], ['e', 295, 592, 80, 1.065, .8, CENTER],
      ['f', 119, 583, 117, 1, .5, p => poly(p, [[0, 474], [150, 474], [158, 482], [174, 498], [166, 505], [140, 500], [40, 560], [40, 574], [0, 574]])],
      ['f', 468, 583, 117, 1, -.5, p => poly(p, [[522, 501], [590, 501], [590, 572], [548, 572], [545, 560]])],
      ['m', 122, 597, 83, 1, -.9, p => poly(p, [[72, 634], [80, 630], [100, 650], [150, 650], [160, 658], [166, 666], [150, 676], [122, 683], [90, 676], [66, 660]])],
      ['m', 466, 597, 83, 1, .9, p => { poly(p, [[492, 652], [512, 630], [534, 640], [520, 664], [492, 680]]); poly(p, [[418, 658], [440, 652], [470, 655], [470, 683], [430, 676]]); }],
      ['a', 122.5, 90, 50, 1, 1, p => poly(p, [[60, 30], [148, 30], [160, 66], [156, 78], [156, 98], [166, 108], [176, 145], [60, 145]])],
      ['b', 179, 38, 29, 1, -1.7, p => poly(p, [[140, 0], [215, 0], [206, 30], [196, 40], [184, 60], [178, 72], [140, 72]])],
      ['h', 362, 1143, 37, 1, 1.35, p => oval(p, 362, 1143, 37, 37)], ['d', 295, 143, 24, 1, 2.1, p => oval(p, 295, 143, 25, 25)]];
    let cv, cx, img = {}, ang = 0, vel = 0, left = 0, raf = 0, last = 0, tick = 0, done = [];
    function draw() {
      if (!cv || !cv.isConnected) return; const s = cv.width / 590, sy = cv.height / 1280; cx.setTransform(s, 0, 0, sy, 0, 0); cx.clearRect(0, 0, 590, 1280);
      for (const [n, x, y, r, ax, k, vis] of D) { const im = img[n]; if (!im || !im.complete || !im.naturalWidth) continue; cx.save(); const p = new Path2D(); vis(p); cx.clip(p); cx.translate(x, y); cx.scale(ax, 1); cx.rotate(ang * k * Math.PI / 180); cx.drawImage(im, -r, -r, 2 * r, 2 * r); cx.restore(); }
    }
    function step(t) {
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      // pornește repede, apoi încetinește ca un mecanism cu clichet
      const want = Math.sign(left) * Math.min(420, 60 + Math.abs(left) * 4.2); vel += (want - vel) * Math.min(1, dt * 14); let d = vel * dt; if (Math.abs(d) >= Math.abs(left) || Math.sign(d) !== Math.sign(left)) d = left;
      ang += d; left -= d; tick += Math.abs(d); if (tick >= 13) { tick %= 13; snd.cog(.55 + Math.min(.45, Math.abs(vel) / 700)); }
      draw(); if (Math.abs(left) > .05) raf = requestAnimationFrame(step); else { raf = 0; vel = 0; left = 0; done.splice(0).forEach(f => f()); }
    }
    return {
      init(c) { cv = c; cx = c.getContext('2d'); this.size(); for (const [n] of D) if (!img[n]) { const i = img[n] = new Image(); i.onload = draw; i.src = `${U(`g-${n}.webp`)}`; } draw(); },
      size() { if (!cv) return; const d = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(phone.clientWidth * d); cv.height = Math.round(phone.clientHeight * d); draw(); },
      spin(deg) { if (calm()) { ang += deg; draw(); return; } left = Math.max(-420, Math.min(420, left + deg)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } },
      settle(max) { return !raf ? Promise.resolve() : Promise.race([new Promise(r => done.push(r)), wait(max)]); },
      nudge() { if (!raf && !document.hidden && !calm()) { ang += 1.2; draw(); } }, get angle() { return ang; },
    };
  })();
  setInterval(() => { if (skin === 'gears' && !core.flyOpen) Cogs.nudge(); }, 1000 / 12);

  // ================= Biroul cu dosare
  const SPINE = [[241, 232], [321, 590]], RIGHT = [[238, 233], [498, 203], [596, 548], [319, 594]];
  const COLORS = ['#c0722a', '#24508f', '#8f2a3c', '#d19a35', '#c89238', '#1f4c90', '#7c1f38', '#c58f2f', '#84235a', '#c07f24', '#24508f', '#8f2a3c'];
  // locul gol din sertar cât e dosarul pe masă: [x, y, lățime, înălțime], făcute cu scripts/goluri-sertar.py
  const GAPS = [[150.8, 739.4, 349.0, 125.0], [120.0, 773.5, 359.0, 124.0], [97.9, 805.4, 370.0, 118.0], [79.9, 838.0, 375.5, 112.5], [65.6, 869.9, 380.0, 114.5], [49.1, 895.4, 388.0, 120.5], [29.6, 929.1, 397.0, 120.5], [7.9, 965.1, 404.0, 122.0], [0.0, 1001.5, 398.0, 123.0], [0.0, 1042.4, 383.0, 90.5]];
  let N = {}, past = [], seen = null, going = false; // past: agendele prin care ai trecut pe Birou, pentru „Înapoi”
  function buildDesk(g) {
    N = { rows: [], tiles: [], tabs: [] };
    N.air = el('air', '', 'div'); N.book = el('book', '', 'div'); N.L = el('half l', `<img src="${DIR}book-l.webp" alt="" draggable="false">`, 'div'); N.R = el('half r', `<img src="${DIR}book-r.webp" alt="" draggable="false">`, 'div');
    N.book.append(N.R, N.L); root.append(N.book);
    N.title = el('dt', '', 'div'); place(N.title, g.title); N.L.append(N.title);
    N.gold = el('gold', '', 'i'); N.L.append(N.gold);
    g.rows.forEach((q, i) => { const b = el('dr'); place(b, q); N.L.append(b); N.rows.push(b); });
    g.tiles.forEach((q, i) => { const b = el('dm'); place(b, q); N.R.append(b); N.tiles.push(b); });
    N.next = el('sh tab', '›'); N.next.setAttribute('aria-label', 'Pagina următoare'); N.next.style.cssText = `left:${540 * kx}px;top:${386 * ky}px;width:${36 * kx}px;height:${66 * ky}px`; N.next.onclick = () => flip(1); N.R.append(N.next);
    N.prev = el('sh tab', '‹'); N.prev.setAttribute('aria-label', 'Pagina anterioară'); N.prev.style.cssText = `left:${38 * kx}px;top:${350 * ky}px;width:${36 * kx}px;height:${74 * ky}px`; N.prev.onclick = () => flip(-1); N.L.append(N.prev);
    N.gaps = GAPS.map(([x, y, w, h], i) => { const e = el('gap', '', 'i'); e.style.cssText = `left:${x * kx}px;top:${y * ky}px;width:${w * kx}px;height:${h * ky}px;background-image:url(${DIR}desk-gap${i}.webp)`; root.append(e); return e; });
    g.drawer.forEach((q, i) => { const b = el('df'); place(b, q); b.onclick = () => pickCat(b.dataset.id); root.append(b); N.tabs.push(b); });
    N.folder = el('folder', '<div><i></i><b></b></div>', 'div'); N.folder.hidden = true; N.sheet = el('sheet', '', 'div'); N.sheet.hidden = true; N.air.append(N.folder, N.sheet); root.append(N.air);
    N.brass = el('brass'); place(N.brass, g.brass); N.brass.innerHTML = `<span>${L('Meniu')}</span>`; N.brass.onclick = () => { snd.thud(); core.openHeader('Meniu', N.brass); }; root.append(N.brass);
    // a doua plăcuță de alamă, decupată din aceeași poză și mutată pe lățimea sertarului: Setări, de unde se schimbă fața
    const dx = 155, dy = 23.5, [x0, y0, x1, y1] = [60, 1138, 211, 1216], p2 = el('plate2', '', 'i');
    p2.style.cssText = `left:${(x0 + dx) * kx}px;top:${(y0 + dy) * ky}px;width:${(x1 - x0) * kx}px;height:${(y1 - y0) * ky}px;background-size:${g.w * kx}px ${g.h * ky}px;background-position:${-x0 * kx}px ${-y0 * ky}px;clip-path:polygon(${[[63, 1149], [73, 1141], [197, 1160], [209, 1168], [207, 1211], [196, 1215], [74, 1195], [63, 1186]].map(([x, y]) => `${(x - x0) * kx}px ${(y - y0) * ky}px`)})`; root.append(p2);
    N.set = el('brass'); place(N.set, g.brass.map(([x, y]) => [x + dx, y + dy])); N.set.innerHTML = `<span>${L('Setări')}</span>`; N.set.onclick = () => { snd.thud(); core.openHeader('Setări', N.set); }; root.append(N.set); requestAnimationFrame(() => [N.brass, N.set].forEach(b => fit(b, .94)));
    hotspot([48, 1204, 230, 1272], 'Meniu', e => { snd.thud(); core.openHeader('Meniu', e); });
    // zona de sus: plăcuțele decupate din poza lui Catalin (scripts/butoane-birou.py). În română textul e cel din poză, în celelalte limbi se scrie peste plăcuța goală
    const bar = el('dbar', '', 'div'), top = (c, pic, name, live) => { const b = el('dtop ' + c, live ? `<span>${esc(L(name))}</span>` : ''); b.style.backgroundImage = `url(${DIR}desk-btn-${pic}.webp)`; b.setAttribute('aria-label', L(name)); if (name !== 'Înapoi') b.onclick = () => { snd.thud(); core.openHeader(name, b); }; bar.append(b); if (live) requestAnimationFrame(() => { const t = b.firstChild; t.style.transform = ''; const k = t.clientWidth / t.scrollWidth; if (k < 1) { t.style.fontSize = Math.max(.62, k) * 100 + '%'; const q = t.clientWidth / t.scrollWidth; if (q < 1) { t.style.width = t.scrollWidth + 'px'; t.style.transform = `scaleX(${q})`; } } }); return b; };
    const own = ro(), g0 = own ? '' : '-gol', bk = top('l', 'inapoi' + g0, 'Înapoi', !own); top('m', 'meniu', 'Meniu', true); top('n', 'clopot', 'Notificări'); top('r', 'setari' + g0, 'Setări', !own); root.append(bar);
    bk.onclick = async () => { snd.paper(); if (busy || stepBack()) return; const h = cid() === 'business' && ag().id === 'scentrique'; if (h) core.toast(L('Ești pe prima pagină')); else { going = true; try { await BF.goTo('business', 'scentrique'); } finally { going = false; } } };
    roller(N.tabs, [306, 1086, 366, 1122], drawTabs, DESK_ORDER);
  }
  // un pas înapoi pe Birou: agenda deschisă înainte; false dacă nu mai e niciuna
  function stepBack() {
    if (skin !== 'desk' || core.flyOpen) return false; if (busy) return true;
    let p; while ((p = past.pop()) && !core.agendas[p[0]]?.some(a => a.id === p[1])); if (!p) return false;
    going = true; deskCat(p[0], core.agendas[p[0]].findIndex(a => a.id === p[1])).finally(() => { going = false; }); return true;
  }
  const takeOut = id => { N.out = id; drawTabs(); };
  function drawTabs() { N.tabs.forEach((b, k) => { const id = DESK_ORDER[k + catOff], out = id === N.out; b.classList.toggle('gone', out); N.gaps[k].classList.toggle('on', out); b.dataset.id = id; b.classList.toggle('on', id === cid()); b.setAttribute('aria-pressed', id === cid()); b.innerHTML = `${catIcon(id)}<span>${esc(catName(id))}</span>`; }); }
  function drawDesk() {
    const at = [cid(), ag().id]; if (seen && seen.join() !== at.join() && !going) { past.push(seen); if (past.length > 40) past.shift(); } seen = at; if (!busy) N.out = cid();
    const n = N.tabs.length, i = DESK_ORDER.indexOf(cid()); if (i < catOff) catOff = i; if (i >= catOff + n) catOff = i - n + 1; drawTabs(); roller.sync && roller.sync();
    N.title.innerHTML = `${catIcon(cid())}<span>${esc(catName(cid()))}</span>`; requestAnimationFrame(() => fit(N.title, .59));
    const l = list(), a = ai(), many = l.length > 5, st = many ? Math.max(0, Math.min(l.length - 4, a - 3)) : 0;
    N.rows.forEach((b, k) => {
      const last = k === 4 && (many || l.length < 5), g = last ? null : l[st + k]; b.hidden = !g && !last && k > 0 && !l[k]; b.onclick = null; b.classList.remove('on');
      if (last) { b.hidden = false; b.innerHTML = `<img src="${U(`ic/desk-other.webp`)}" alt="" draggable="false"><span>${L('Alte agende')}</span>`; b.onclick = () => { snd.paper(); core.openHeader('Agendele mele', b); }; }
      else if (g) { b.innerHTML = `${agIcon(g)}<span>${esc(g.name)}</span>`; const on = st + k === a; b.classList.toggle('on', on); if (on) { place(N.gold, GEO.desk.rows[k]); } b.onclick = async () => { if (on) return openAgenda(b); snd.paper(); await turnPage(() => { core.set(core.sel, st + k); page = 0; drawDesk(); }); }; }
      requestAnimationFrame(() => fit(b, .66));
    });
    mods = photoMods(); const pages = Math.ceil(mods.length / 8); page = Math.min(page, pages - 1);
    N.tiles.forEach((b, k) => { const m = mods[page * 8 + k]; b.hidden = !m; if (!m) return; b.dataset.mod = m; b.innerHTML = `${modIcon(m)}<span>${esc(m === 'Rapoarte PDF' && ro() ? 'Rapoarte' : short(m))}</span>`; b.setAttribute('aria-label', m); b.onclick = () => { snd.paper(); flash(b); openMod(b, m); }; requestAnimationFrame(() => fit(b, .9)); });
    N.next.hidden = page >= pages - 1; N.prev.hidden = page <= 0;
  }
  async function turnPage(change) { if (calm()) return change(); N.R.classList.add('turning'); await wait(190); change(); snd.paper(0, .7); N.R.classList.remove('turning'); }
  const flip = d => { snd.paper(); return turnPage(() => { page += d; drawDesk(); }); };
  const anim = (ms, f) => new Promise(res => { if (calm()) { f(1); return res(); } const t0 = performance.now(), s = t => { const p = Math.min(1, (t - t0) / ms); f(p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); p < 1 ? requestAnimationFrame(s) : res(); }; requestAnimationFrame(s); });
  const px = q => q.map(([x, y]) => [x * kx, y * ky]);
  const setFolder = q => { const w = 300 * kx, h = 400 * kx; N.folder.style.width = w + 'px'; N.folder.style.height = h + 'px'; N.folder.style.transform = homography(w, h, q); };
  function dress(id) { N.folder.style.setProperty('--fc', COLORS[DESK_ORDER.indexOf(id)]); N.folder.querySelector('i').innerHTML = catIcon(id); N.folder.querySelector('b').textContent = window.t ? t(catName(id)) : catName(id); }
  // locul dosarului în sertar: în spatele etichetei lui, ținut de pereții sertarului
  function slot(id) { const k = Math.max(0, Math.min(N.tabs.length - 1, DESK_ORDER.indexOf(id) - catOff)), [A, B, C, D] = GEO.desk.drawer[k], m = (B[1] - A[1]) / (B[0] - A[0]), q = [[A[0] - 58, A[1] - 58 * m], [B[0] + 72, B[1] + 72 * m], [C[0] + 72, C[1] + 72 * m], [D[0] - 58, D[1] - 58 * m]], H = 190; /* cât tot dosarul, nu doar eticheta */ return { q, up: px([[q[0][0], q[0][1] - H], [q[1][0], q[1][1] - H], [q[1][0], q[1][1]], [q[0][0], q[0][1]]]), down: px([q[0], q[1], [q[1][0], q[1][1] + H], [q[0][0], q[0][1] + H]]) }; }
  const clipAt = s => { const [, , b, a] = s.q, W = GEO.desk.w, m = (b[1] - a[1]) / (b[0] - a[0]), y = x => (a[1] + (x - a[0]) * m) * ky; N.air.style.clipPath = `polygon(0 0,100% 0,100% ${y(W)}px,0 ${y(0)}px)`; };
  const hinge = (e, deg) => { const [[x0, y0], [x1, y1]] = px(SPINE), n = Math.hypot(x1 - x0, y1 - y0); e.style.transformOrigin = `${x0}px ${y0}px`; e.style.transform = `perspective(${phone.clientWidth * 3}px) rotate3d(${(x1 - x0) / n},${(y1 - y0) / n},0,${deg}deg)`; };
  async function closeBook(id) {
    dress(id); snd.flap(); await anim(260, t => hinge(N.L, 90 * t)); N.L.style.visibility = 'hidden';
    const q = px(RIGHT), edge = px([SPINE[0], [SPINE[0][0] + 1, SPINE[0][1]], [SPINE[1][0] + 1, SPINE[1][1]], SPINE[1]]); N.air.style.clipPath = ''; N.folder.hidden = false;
    await anim(240, t => setFolder(mixQ(edge, q, Math.max(.02, t)))); N.R.style.visibility = 'hidden'; snd.thud();
  }
  // pe drum dosarul e ridicat spre tine: mai mare, drept, apoi se așază pe birou
  const lifted = (cx, cy, w) => px([[cx - w / 2, cy - w * .64], [cx + w / 2, cy - w * .66], [cx + w / 2, cy + w * .62], [cx - w / 2, cy + w * .64]]);
  const path = (a, m, b, t) => mixQ(mixQ(a, m, t), mixQ(m, b, t), t);
  async function storeFolder(id) { const s = slot(id), q = px(RIGHT); snd.slide(); N.folder.classList.add('up'); await anim(560, t => setFolder(path(q, lifted(330, 420, 330), s.up, t))); clipAt(s); N.folder.classList.remove('up'); await anim(380, t => setFolder(mixQ(s.up, s.down, t))); takeOut(null); N.folder.hidden = true; snd.thud(); drawer(); }
  async function pullFolder(id) {
    const s = slot(id), q = px(RIGHT), tab = N.tabs.find(b => b.dataset.id === id); dress(id); tab && tab.classList.add('lift'); await wait(calm() ? 0 : 120);
    clipAt(s); setFolder(s.down); N.folder.hidden = false; takeOut(id); snd.slide(); await anim(620, t => setFolder(mixQ(s.down, s.up, t))); N.air.style.clipPath = ''; N.folder.classList.add('up'); tab && tab.classList.remove('lift');
    await anim(760, t => setFolder(path(s.up, lifted(330, 470, 400), q, t))); N.folder.classList.remove('up'); snd.thud(); await wait(calm() ? 0 : 160);
  }
  // o pagină: foaia iese din dosar, în spatele paginii din dreapta, apoi vine spre tine; la închidere intră la loc
  const topEdge = () => { const [a, b] = RIGHT, m = (b[1] - a[1]) / (b[0] - a[0]), y = x => (a[1] + (x - a[0]) * m + 6) * ky; N.air.style.clipPath = `polygon(0 0,100% 0,100% ${y(GEO.desk.w)}px,0 ${y(0)}px)`; };
  const setSheet = q => { const w = 300 * kx, h = 430 * kx; N.sheet.style.width = w + 'px'; N.sheet.style.height = h + 'px'; N.sheet.style.transform = homography(w, h, q); };
  const sheetIn = () => px([[268, 246], [488, 220], [540, 470], [320, 505]]), sheetOut = () => px([[262, 26], [492, 26], [492, 356], [262, 356]]);
  let sheetBack = false, sheetNo = 0;
  async function pullSheet(name) {
    if (!N.sheet) return core.openModule(N.tiles[0], name); N.sheet.dataset.paper = PAPER[name] || 'note'; N.sheet.innerHTML = `<b>${esc(short(name))}</b>`;
    sheetNo++; topEdge(); setSheet(sheetIn()); N.sheet.hidden = false; snd.slide(); await anim(520, t => setSheet(mixQ(sheetIn(), sheetOut(), t))); snd.paper();
    const o = sheetOut(), r = phone.getBoundingClientRect(), box = { getBoundingClientRect: () => ({ left: r.left + o[0][0], top: r.top + o[0][1], width: o[1][0] - o[0][0], height: o[2][1] - o[0][1] }) };
    N.air.style.clipPath = ''; const p = core.openModule(box, name); sheetBack = true; requestAnimationFrame(() => requestAnimationFrame(() => N.sheet.hidden = true)); return p;
  }
  new MutationObserver(async () => { if (!sheetBack || fly.classList.contains('on')) return; sheetBack = false; if (skin !== 'desk' || busy || !N.sheet) return; const no = ++sheetNo; topEdge(); setSheet(sheetOut()); N.sheet.hidden = false; snd.slide(); await anim(340, t => no === sheetNo && setSheet(mixQ(sheetOut(), sheetIn(), t))); if (no === sheetNo) { N.sheet.hidden = true; N.air.style.clipPath = ''; } }).observe(fly, { attributes: true, attributeFilter: ['class'] });
  async function openBook() {
    const q = px(RIGHT), edge = px([SPINE[0], [SPINE[0][0] + 1, SPINE[0][1]], [SPINE[1][0] + 1, SPINE[1][1]], SPINE[1]]); N.R.style.visibility = ''; snd.flap(); await anim(240, t => setFolder(mixQ(q, edge, Math.min(.98, t)))); N.folder.hidden = true;
    N.L.style.visibility = ''; hinge(N.L, 90); await anim(280, t => hinge(N.L, 90 - 90 * t)); N.L.style.transform = ''; snd.paper();
  }
  function drawer() { if (calm()) return; root.classList.remove('knock'); void root.offsetWidth; root.classList.add('knock'); }
  async function deskCat(id, a) {
    const ci = core.cats.findIndex(c => c[0] === id); if (busy) return; if (id === cid()) { if (a != null && a !== ai()) { await turnPage(() => { core.set(ci, a); page = 0; drawDesk(); }); } else drawer(), snd.thud(); return; }
    busy = true; sheetNo++; N.sheet.hidden = true; root.classList.add('moving');
    try {
      const old = cid(); await closeBook(old); await storeFolder(old);
      core.set(ci, a); page = 0; drawDesk(); await wait(calm() ? 0 : 40); await pullFolder(id); await openBook();
    } finally { N.air.style.clipPath = ''; N.folder.hidden = true; N.L.style.visibility = N.R.style.visibility = ''; N.L.style.transform = ''; root.classList.remove('moving'); busy = false; takeOut(cid()); }
  }

  // ================= bila de voce: microfon auriu când asculți, undă violet când vorbește agenda
  const orb = el('', `<i class="halo"></i><span class="o3"><img class="mic" src="${DIR}orb-mic.webp" alt="" draggable="false"><img class="wav" src="${DIR}orb-wave.webp" alt="" draggable="false"></span>`); orb.id = 'orb';
  phone.insertBefore(orb, document.getElementById('hand'));
  const voice = () => window.BYVoice || window.BV;
  orb.addEventListener('click', e => { e.stopPropagation(); const v = voice(); if (skin === 'gears') Cogs.spin(50); v && v.toggle ? v.toggle() : core.talk(); });
  let vs = 'idle'; function vstate(s) { vs = s || 'idle'; orb.dataset.s = vs; orb.style.setProperty('--lv', 0); }
  const onState = e => vstate(e.detail && e.detail.state), onLevel = e => orb.style.setProperty('--lv', Math.max(0, Math.min(1, +(e.detail && e.detail.level) || 0)).toFixed(2));
  // cât e deschis panoul asistentului (#bvp, din voice.js), bila urcă pe marginea lui, ca să se vadă când ascultă și când vorbește
  let dock = null; const onDock = () => { if (dock) return; const b = document.getElementById('bvp'); if (!b) return; dock = new ResizeObserver(() => { const h = b.offsetHeight; phone.classList.toggle('orbup', h > 0); if (h) orb.style.setProperty('--dock', b.offsetTop + 'px'); }); dock.observe(b); };
  addEventListener('bv:state', onDock); addEventListener('by-voice', onDock);
  addEventListener('bv:state', onState); addEventListener('by-voice', e => { onState(e); if (e.detail && e.detail.level != null) onLevel(e); }); addEventListener('bv:level', onLevel);
  { // vocea veche nu trimite evenimente: starea se citește din undele ei
    const a = document.getElementById('waveL'), b = document.getElementById('waveR'); let was = 'idle'; new MutationObserver(() => { if (voice()) return; const s = (b.classList.contains('on') ? 'speaking' : a.classList.contains('on') ? 'listening' : 'idle'); if (s !== was) vstate(was = s); }).observe(phone, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  const label = () => orb.setAttribute('aria-label', L('Vorbește cu Andrei')); label(); vstate('idle');

  // ================= paginile interioare: rama feței, iar pe birou o hârtie potrivită modulului
  const PAPER = { 'Calculator': 'grid', 'Statistici': 'grid', 'Comparații': 'grid', 'Obiective': 'grid', 'Profit': 'grid', 'Profit și marjă': 'grid', 'Stocuri': 'grid', 'Vânzări': 'file', 'Achiziții': 'file', 'Rapoarte PDF': 'file', 'Clienți': 'file', 'Furnizori': 'file', 'Seif': 'file', 'Casă': 'file', 'Venituri': 'bill', 'Cheltuieli': 'bill', 'Abonamente': 'bill', 'Ore lucrate': 'bill', 'Calendar': 'cal', 'Program': 'cal', 'Planul zilei': 'cal', 'Evenimente': 'cal', 'Aniversări': 'cal', 'Rezumatul săptămânii': 'cal' };
  function paper() { const m = core.curMod; fly.dataset.paper = PAPER[m] || 'note'; const k = (skin === 'desk' && DESK_IC[m]) || IC[m], i = fly.querySelector('h2 img'); if (skin !== 'cyber' && k && i) i.src = `${U(`ic/${skin}-${k}.webp`)}`; fly.classList.toggle('skic', skin !== 'cyber' && !!k); }
  new MutationObserver(paper).observe(fly.querySelector('.body'), { childList: true });
  fly.addEventListener('click', e => { if (skin === 'cyber') return; const t = e.target.closest('button'); if (!t) return; if (skin === 'gears') Cogs.spin(24); else if (skin === 'desk') snd.paper(0, .6); }, true);

  // ================= alegerea feței
  function set(id, quiet) {
    if (!SKINS.some(s => s.id === id)) return false; skin = id; try { localStorage.setItem(KEY, id); } catch { }
    for (const s of SKINS) phone.classList.toggle('sk-' + s.id, s.id === id); phone.classList.toggle('sk', id !== 'cyber'); catOff = 0; page = 0; build(); label();
    fly.querySelectorAll('[data-skin]').forEach(b => b.setAttribute('aria-pressed', b.dataset.skin === id)); if (!quiet) { if (id === 'gears') { Cogs.spin(160); } else if (id === 'desk') { snd.flap(); } else { snd.beam(); pulse(); } }
    return true;
  }
  const picker = () => `<p class="lb" data-noi18n>${L('Tema aplicației')}</p><div class="skpick" data-noi18n>${SKINS.map(s => `<button type="button" data-skin="${s.id}" aria-pressed="${s.id === skin}"><img src="${DIR}${s.id}-thumb.webp" alt=""><b>${esc(L(s.name))}</b></button>`).join('')}</div>`;
  fly.addEventListener('click', e => { const b = e.target.closest('[data-skin]'); if (b) set(b.dataset.skin); });

  root = document.createElement('div'); root.id = 'skin'; phone.insertBefore(root, document.getElementById('hand'));
  addEventListener('pointermove', v => { if (!grab) return; const d = v.clientY - grab.y; if (Math.abs(d) > grab.step * ky) { grab.moved = true; grab.y = v.clientY; grab.fn(Math.sign(d)); } }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { const g = grab; if (g) setTimeout(() => { if (grab === g) grab = null; }, 40); if (g) g.step = 1e9; }, true);
  root.addEventListener('click', e => { if (grab && grab.moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  for (const ev of ['click', 'pointerdown', 'pointermove']) root.addEventListener(ev, e => e.stopPropagation());
  phone.addEventListener('keydown', e => { if (skin === 'cyber' || core.flyOpen || e.target.closest('input,textarea,select')) return; const k = { ArrowUp: () => skin === 'desk' ? near(-1) : turn(-1), ArrowDown: () => skin === 'desk' ? near(1) : turn(1), ArrowLeft: () => stepAny(-1), ArrowRight: () => stepAny(1) }[e.key]; if (k) { e.preventDefault(); e.stopImmediatePropagation(); k(); } }, true);
  const near = d => { const i = DESK_ORDER.indexOf(cid()) + d; if (DESK_ORDER[i]) deskCat(DESK_ORDER[i]); };
  const stepAny = d => skin === 'desk' ? deskCat(cid(), mod(ai() + d, list().length)) : stepAg(d);
  let rt = 0; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (skin !== 'cyber' && !busy) { build(); } }, 60); }).observe(phone);
  document.addEventListener('langchange', () => { label(); if (skin !== 'cyber') build(); const p = fly.querySelector('.skpick'); if (p) { p.previousElementSibling.remove(); p.outerHTML = picker(); } });
  // datele se schimbă în ferestre; la închidere panourile Cyber se redesenează, iar noi le preluăm
  new MutationObserver(() => { if (skin === 'matrix' || skin === 'gears') { if (!root.classList.contains('swap')) { drawPans(); setMods(false); } } }).observe(document.getElementById('pans'), { childList: true });
  document.fonts && document.fonts.ready.then(() => { if (skin !== 'cyber') build(); });

  window.BYSkin = window.BF = {
    list: () => SKINS.map(s => ({ ...s })), get: () => skin, set, picker, active: () => skin !== 'cyber', back: () => stepBack(),
    async goTo(catId, agId) { const i = core.agendas[catId].findIndex(a => a.id === agId); if (cid() !== catId) await pickCat(catId, Math.max(0, i)); else if (i >= 0 && i !== ai()) { if (skin === 'desk') await deskCat(catId, i); else { choose(); core.set(core.sel, i); refresh(true); } } core.toast(/^agenda/i.test(ag().name) ? ag().name : 'Agenda ' + ag().name); },
    async openModule(name) { if (skin === 'cyber') return false; const k = mods.indexOf(name); if (k < 0) return false; if (skin === 'desk') { if (Math.floor(k / 8) !== page) { page = Math.floor(k / 8); drawDesk(); } const b = N.tiles[k % 8]; snd.paper(); flash(b); await openMod(b, name); } else await pickMod(k); return true; },
    spin: d => Cogs.spin(d), _cogs: Cogs,
  };
  let saved = 'cyber'; try { saved = localStorage.getItem(KEY) || 'cyber'; } catch { } const h = location.hash.match(/skin=(\w+)/); set(h ? h[1] : saved, true) || set('cyber', true);
})();

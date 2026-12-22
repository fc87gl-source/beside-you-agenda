// Agenda Beside You – module noi, rubrici proprii, pictograme pentru agende noi, seif criptat.
// Date demonstrative în localStorage (cheia beside-proto-x). Codex le mută în data-api.js.
(() => {
  'use strict';
  const KEY = 'beside-proto-x';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = x => String(x).toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');
  const uid = () => Math.random().toString(36).slice(2, 10);
  const today = () => new Date().toLocaleDateString('sv');
  const shift = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv'); };
  const days = d => Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 864e5);
  let db; try { db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { db = {}; }
  db.rec ||= {}; db.vault ||= {};
  let lastJson = JSON.stringify(db);
  const load = o => { db = o; db.rec ||= {}; db.vault ||= {}; lastJson = JSON.stringify(db); try { localStorage.setItem(KEY, lastJson); } catch { } window.dispatchEvent(new CustomEvent('by-data')); };
  const save = quiet => { const j = JSON.stringify(db); if (j === lastJson) return; if (!quiet && window.BYHist) window.BYHist.push(KEY, lastJson, o => load({ ...o, vault: db.vault })); lastJson = j; try { localStorage.setItem(KEY, j); window.dispatchEvent(new CustomEvent('by-data')); } catch { window.dispatchEvent(new CustomEvent('by-full')); } };
  const T = s => (window.t ? window.t(s) : s);

  // ---------- biblioteca de pictograme (img/v2)
  const LIB = [["v3/emblema-agenda", "emblema agenda jurnal planner carnet coperta piele"],["v3/sanatate", "sanatate a heart with a medical cross"],["v3/casa", "casa a modern house"],["v3/abonamente", "abonamente a calendar page with a circular repeat arrow"],["v3/animale", "animale a dog and cat head side by side"],["v3/studii", "studii a graduation cap on a book"],["v3/evenimente", "evenimente a party popper with confetti"],["v3/retete", "retete a chef hat over an open recipe book"],["v3/aniversari", "aniversari a birthday cake with three candles"],["v3/seif", "seif a steel safe vault door with a round dial"],["v3/rezumatul-saptamanii", "rezumatul saptamanii a weekly calendar with a glowing checkmark"],["v3/rubricile-mele", "rubricile mele a form with three input fields and a plus sign"],["v3/agenda-noua", "agenda noua an open planner with a large plus sign"],["v3/medicament", "medicament a pill capsule and a round tablet"],["v3/programare-medic", "programare medic a stethoscope"],["v3/analize", "analize a blood test tube"],["v3/memento-medicament", "memento medicament a pill with a small alarm clock"],["v3/vaccin", "vaccin a syringe"],["v3/dinti", "dinti a tooth"],["v3/factura", "factura a paper invoice with a coin"],["v3/garantie", "garantie a shield with a ribbon seal"],["v3/revizie-centrala", "revizie centrala a wall boiler with a wrench"],["v3/scadenta", "scadenta an hourglass next to a calendar"],["v3/chirie", "chirie a house key on a coin"],["v3/utilitati", "utilitati a light bulb and a water drop"],["v3/streaming", "streaming a play button on a TV screen"],["v3/muzica", "muzica headphones with a music note"],["v3/sala-sport", "sala sport a dumbbell"],["v3/telefon", "telefon a smartphone"],["v3/internet", "internet a wifi router"],["v3/alerta-reinnoire", "alerta reinnoire a bell with a circular arrow"],["v3/caine", "caine a dog head"],["v3/pisica", "pisica a cat head"],["v3/veterinar", "veterinar a paw print with a medical cross"],["v3/hrana-animale", "hrana animale a pet food bowl"],["v3/deparazitare", "deparazitare a paw print with a shield"],["v3/termen", "termen an alarm clock on a book"],["v3/examen", "examen an exam paper with a pencil"],["v3/nota", "nota a medal with a star"],["v3/material", "material a stack of books"],["v3/curs-online", "curs online a laptop with a play button"],["v3/nunta", "nunta two wedding rings"],["v3/petrecere", "petrecere party balloons"],["v3/invitati", "invitati a group of three people"],["v3/buget-eveniment", "buget eveniment a wallet with confetti"],["v3/locatie", "locatie a map pin"],["v3/ingrediente", "ingrediente a basket with vegetables"],["v3/la-cumparaturi", "la cumparaturi a shopping cart with a plus sign"],["v3/portii", "portii a plate with fork and knife"],["v3/timp-gatit", "timp gatit a cooking pot with a timer"],["v3/cadou", "cadou a gift box with a bow"],["v3/mesaj-felicitare", "mesaj felicitare a greeting card with a heart"],["v3/persoana", "persoana a person silhouette with a star"],["v3/parola", "parola a key with a lock"],["v3/cod-pin", "cod pin a numeric keypad"],["v3/face-id", "face id a face scan frame"],["v3/amprenta", "amprenta a fingerprint"],["v3/seif-blocat", "seif blocat a closed padlock"],["v3/seif-deschis", "seif deschis an open padlock"],["v3/camp-text", "camp text a text cursor in an input box"],["v3/camp-suma", "camp suma a coin with a plus sign"],["v3/camp-data", "camp data a calendar day page"],["v3/camp-bifa", "camp bifa a checkbox with a checkmark"],["v3/camp-poza", "camp poza a camera with a photo"],["v3/camp-numar", "camp numar a number counter with up and down arrows"],["v3/adauga-rubrica", "adauga rubrica a plus sign inside a rounded square"],["v3/biblioteca-pictograme", "biblioteca pictograme a grid of nine small rounded tiles"],["v3/sugestii", "sugestii a light bulb with three small sparkles"],["v3/genereaza", "genereaza a magic wand with sparkles"],["v3/initiale", "initiale a rounded badge with an empty center and a glowing ring"],["acasa","a glowing golden infinity symbol"],["microfon","a sleek studio microphone with sound waves"],["cautare","a magnifying glass"],["creeaza","a glowing plus sign inside a hexagon"],["inapoi","a curved arrow pointing left"],["rezumatul-zilei","a sunrise over a checklist"],["card-financiar","a credit card with a small rising chart"],["anuleaza-undo","a counter-clockwise circular arrow"],["notificari","a bell with a small glowing dot"],["setari","a gear wheel"],["meniu","three stacked horizontal glowing bars"],["agendele-mele","a stack of three planners"],["profil","a person silhouette bust"],["ecran-intreg","four arrows pointing to the corners"],["partajare","three connected nodes share symbol"],["export-pdf","a document with a downward arrow"],["backup","a cloud with an upward arrow and a shield"],["sincronizare","two circular arrows"],["limba","a wireframe globe"],["tema","a circle half sun half crescent moon"],["asistent-andrei","a human head profile with sound waves in front of the mouth"],["favorite","a star"],["vorbeste","an audio waveform"],["asculta","headphones with sound waves"],["dictare","a microphone next to a notepad"],["notita-audio","a voice memo note with a waveform"],["scanare-document","a smartphone scanning a paper sheet with a light beam"],["ocr","a paper document with highlighted lines and a scanning beam"],["camera","a camera"],["incarca-fisier","a cloud with an upward arrow"],["galerie","a stack of photo frames"],["cod-qr","a QR code square pattern"],["cod-bare","a barcode scanner"],["comanda","a shopping cart"],["livrare","a delivery van"],["factura-emisa","an invoice paper with a stamp"],["angajati","a group of three people"],["ture","a clock with segmented shifts"],["cursa-taxi","a taxi car on a route line"],["site-web","a browser window"],["marketing","a megaphone"],["produs-parfum","an elegant perfume bottle"],["retururi","a parcel box with a return arrow"],["preturi","a price tag"],["distributie","a pie chart"],["top-produse","a winner podium with a trophy"],["alerta-stoc","a warning triangle over stacked boxes"],["depozit","a warehouse building"],["taxe","a calculator with a document"],["banca","a classical bank building"],["clienti-fideli","a heart inside a handshake"],["obiective-vanzari","a target with a rising arrow"],["panou-alerte","a warning triangle with a radar ring"],["panou-evolutie-vanzari","a rising line chart"],["panou-planul-zilei","a clipboard with a clock"],["panou-kpi","a dashboard gauge"],["panou-stocuri-branduri","a bar chart made of perfume bottles"],["panou-top-vanzari","a trophy"],["panou-distributie","a donut chart"],["panou-achizitii","a truck loaded with boxes"],["panou-comparatii","a balance scale with two bars"],["panou-saptamana","a weekly calendar strip"],["panou-agenda-activa","a glowing open planner"],["buget","a jar filled with coins"],["economii","a piggy bank"],["datorii","a coin wrapped in a chain"],["abonamente","a calendar with a repeating arrow and a coin"],["card-bancar","a bank card"],["curs-valutar","two coins with exchange arrows"],["facturi-utilitati","a bill with a lightning bolt and a water drop"],["salariu","a wallet with an incoming arrow"],["chirie","a house with a key and a coin"],["investitii","a growing plant made of coins"],["portofel","a wallet"],["itp-mot","a car with a checkmark shield"],["asigurare-auto","a shield with a car"],["service","a wrench crossing a car silhouette"],["alimentare","a fuel pump"],["incarcare-electrica","an electric car charger plug"],["kilometraj","a car odometer dial"],["schimb-ulei","an oil can with a drop"],["anvelope","a car tire"],["parcare","a parking sign"],["amenzi","a ticket under a windscreen wiper"],["taxa-drum","a road toll barrier"],["spalatorie","a car with water drops and bubbles"],["revizie-programata","a calendar with a wrench"],["bilet-avion","a boarding pass ticket"],["avion","a passenger airplane"],["hotel","a hotel building"],["cazare","a hotel key card"],["bagaj","a rolling suitcase"],["pasaport","a passport"],["viza","an official stamp over a page"],["harta","a folded map with a location pin"],["tren","a modern high speed train"],["autobuz","a coach bus"],["inchiriere-masina","a car with a key"],["itinerar","a map with a dotted route and pins"],["vreme","a sun behind a cloud"],["restaurant","a fork and knife crossed over a plate"],["atractii","a famous landmark tower silhouette"],["asigurare-calatorie","a shield with an airplane"],["check-in","a ticket with a checkmark"],["vacanta","a palm tree on an island"],["document","a paper document"],["factura","an invoice with lines and a total box"],["contract","a document with a signature pen"],["bon-chitanta","a long paper receipt"],["act-identitate","an ID card with a photo silhouette"],["garantie","a certificate with a ribbon seal"],["dosar","a folder"],["arhiva","an archive box"],["semnatura","a fountain pen drawing a signature line"],["expirare","an hourglass in front of a document"],["jurnal","a leather journal"],["intrare-noua","a feather quill pen"],["dispozitie","a smiling mood face"],["recunostinta","a heart with sparkles"],["vise","a crescent moon with stars"],["amintiri","a polaroid photo"],["idei","a light bulb"],["citat","a speech bubble"],["etichete","a label tag"],["notite","a sticky note pad with a pen"],["lista","a checklist"],["cumparaturi","a shopping bag"],["carti","a stack of books"],["filme","a film clapperboard"],["cadouri","a gift box with a bow"],["de-facut","a checkbox with a checkmark"],["retete","a chef hat with a recipe card"],["bagaj-de-facut","an open suitcase with a checklist"],["wishlist","a heart with a list"],["medicamente","a pill capsule"],["programare-medic","a stethoscope with a calendar"],["sport","a dumbbell"],["alergare","a running shoe"],["meditatie","a lotus flower"],["somn","a crescent moon over a pillow"],["apa","a glass of water with a drop"],["nutritie","an apple"],["greutate","a bathroom scale"],["puls","a heart with a heartbeat line"],["pasi","footprints"],["obiceiuri","a flame with a streak chain"],["stare-de-bine","a person in a calm pose with a glowing aura"],["familie","a family of four silhouettes"],["copii","a child with a balloon"],["scoala","a school backpack"],["animale","a paw print"],["veterinar","a paw print with a medical cross"],["casa","a house"],["utilitati","a light bulb, a water drop and a flame together"],["curatenie","a spray bottle with sparkles"],["reparatii","a toolbox"],["gradina","a plant sprout in a pot"],["aniversari","a birthday cake with candles"],["iesiri","a picnic basket"],["obiectiv","a target with an arrow in the center"],["etapa","a flag on a hill"],["progres","a progress ring"],["proiect","a blueprint cube"],["echipa","three connected people"],["termen-limita","an alarm clock"],["prioritate","a lightning bolt"],["kanban","a board with three columns of cards"],["rasarit","a sunrise over the horizon"],["apus","a sunset over the sea"],["alarma","an alarm clock with rays"],["rutina-dimineata","a steaming coffee cup"],["rutina-seara","a moon with a candle"],["conectare","a power plug"],["sincronizare-integrare","two arrows around a cloud"],["permisiuni","a padlock with a key"],["istoric","a clock with a backward arrow"],["deconectare","an unplugged cable"],["email","an envelope"],["calendar-extern","a calendar with a chain link"],["cloud","a cloud"],["api","connected network nodes"],["alerta","a warning triangle"],["succes","a circle with a checkmark"],["eroare","a circle with an X"],["se-incarca","a spinning ring"],["gol","an empty open box"],["salvat","a cloud with a checkmark"],["offline","a cloud with a slash"],["sub-beside-you","a taxi car with a heart"],["sub-scentrique","a luxury perfume bottle"],["sub-taximetrie","a taxi car"],["sub-nomad-web","a laptop with a globe"],["sub-agenda-personala","a personal planner"],["sub-sanatate","a heart with a medical cross"],["sub-casa","a house"],["sub-obiceiuri","a calendar with a flame"],["sub-jurnal-emotii","a journal with a heart"],["sub-masina-mea","a sports car"],["sub-alimentari","a fuel pump"],["sub-bugete","a jar of coins"],["sub-proiectele-mele","a blueprint cube"],["sub-echipa","three connected people"],["sub-acte-de-drum","a passport with a boarding pass"],["sub-vacanta-de-vara","a palm tree with a sun"],["sub-carti","a stack of books"],["sub-facturi","an invoice"],["sub-contracte","a document with a pen"],["sub-copiii","a child with a balloon"]]
;
  const ROKW = { masina: 'car auto', casa: 'house home', sanatate: 'health heart pill medic', bani: 'coin money wallet', pian: 'headphones asculta', muzica: 'headphones asculta', chitara: 'headphones',
    caine: 'paw pet animale', pisica: 'paw pet animale', scoala: 'school backpack studii', curs: 'school book', carte: 'books', sport: 'dumbbell running', calatorie: 'plane avion',
    vacanta: 'palm vacanta', nunta: 'aniversari cake', petrecere: 'aniversari cake', mancare: 'retete restaurant', gradina: 'plant gradina', bebe: 'child copii', copil: 'child copii' };
  function libSearch(q, n = 24) {
    q = norm(q).trim(); if (!q) return LIB.slice(0, n).map(x => x[0]);
    const words = q.split(/\s+/).flatMap(w => [w, ...(ROKW[w] || '').split(' ')]).filter(Boolean);
    return LIB.map(([nm, ob]) => { const h = norm(nm.replace(/-/g, ' ') + ' ' + ob); return [nm, words.reduce((s, w) => s + (h.includes(w) ? (w.length > 3 ? 2 : 1) : 0), 0)]; })
      .filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
  }
  const initials = name => String(name).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
  const iconHtml = (g, cls = '') => g.img ? `<img class="${cls}" src="${esc(g.img)}" alt="">` : g.ini ? `<span class="ini ${cls}">${esc(g.ini)}</span>` : `<img class="${cls}" src="img/${esc(g.art)}.png" alt="">`;

  function iconPicker() {
    return `<fieldset class="icpick"><legend>${T('Pictograma')}</legend>
      <input type="hidden" name="icon" value="">
      <div class="icprev" data-icprev><span class="ini">?</span></div>
      <input class="minput" data-icq placeholder="${T('Caută o pictogramă (ex.: câine, mașină, pian)')}" aria-label="${T('Caută o pictogramă')}">
      <p class="note" data-icsug></p>
      <div class="icgrid" data-icgrid>${libSearch('').map(n => icBtn(n)).join('')}</div>
      <div class="chips"><button type="button" data-icgen>✨ ${T('Generează una nouă')}</button><button type="button" data-icini>${T('Folosește inițialele')}</button></div>
      <p class="note" data-icnote></p></fieldset>`;
  }
  const icSrc = n => n.startsWith('v3/') ? `img/${n}.webp` : `img/v2/${n}.webp`;
  const icBtn = n => `<button type="button" class="icb" data-icpick="${n}" title="${n.replace('v3/','')}"><img src="${icSrc(n)}" alt="${n}" loading="lazy"></button>`;
  function pickerEvent(e, form) {
    const t = e.target;
    if (t.matches('[data-icq]')) { form.querySelector('[data-icgrid]').innerHTML = libSearch(t.value).map(icBtn).join('') || `<p class="note">${T('Nimic găsit. Generează una nouă sau folosește inițialele.')}</p>`; return true; }
    if (t.matches('[name=name]')) { const s = libSearch(t.value, 3); form.querySelector('[data-icsug]').innerHTML = s.length ? T('Sugestii:') + ' ' + s.map(n => `<button type="button" class="icb sm" data-icpick="${n}"><img src="${icSrc(n)}" alt="${n}"></button>`).join('') : ''; if (!form.icon.value || form.icon.value.startsWith('ini:')) setIni(form); return false; }
    return false;
  }
  function setIni(form) { const i = initials(form.name.value); form.icon.value = 'ini:' + i; form.querySelector('[data-icprev]').innerHTML = `<span class="ini">${esc(i)}</span>`; }
  function pickerClick(t, form) {
    if (t.dataset.icpick) { form.icon.value = 'v2:' + t.dataset.icpick; form.querySelector('[data-icprev]').innerHTML = `<img src="${icSrc(t.dataset.icpick)}" alt="">`; form.querySelectorAll('.icb.on').forEach(b => b.classList.remove('on')); t.classList.add('on'); return true; }
    if (t.dataset.icini != null) { setIni(form); return true; }
    if (t.dataset.icgen != null) { const q = form.querySelector('[data-icq]').value || form.name.value; form.querySelector('[data-icnote]').textContent = q ? T('În aplicația finală, „{q}” se trimite la generatorul de imagini și primești 4 variante în stilul nostru (sub 1 cent). Până atunci am pus inițialele.').replace('{q}', q) : T('Scrie mai întâi ce pictogramă vrei.'); setIni(form); return true; }
    return false;
  }

  // ---------- rubrici proprii
  const FTYPES = [['text', 'Text'], ['suma', 'Sumă'], ['data', 'Dată'], ['bifa', 'Bifă'], ['poza', 'Poză'], ['numar', 'Număr']];
  const fieldRow = () => `<div class="frow"><input name="fname" placeholder="${T('Numele rubricii')}" aria-label="${T('Numele rubricii')}" maxlength="30"><select name="ftype" aria-label="${T('Tipul rubricii')}">${FTYPES.map(([v, l]) => `<option value="${v}">${T(l)}</option>`).join('')}</select><button type="button" data-frm aria-label="${T('Șterge rubrica')}">✕</button></div>`;
  const fieldsBlock = () => `<fieldset class="fpick"><legend>${T('Rubrici proprii')}</legend><p class="note">${T('Ai nevoie de ceva ce nu e în listă? Adaugă rubrica ta.')}</p><div data-frows></div><button type="button" data-fadd>+ ${T('Altă rubrică')}</button></fieldset>`;
  function readFields(form) {
    const n = [...form.querySelectorAll('[name=fname]')], t = [...form.querySelectorAll('[name=ftype]')];
    return n.map((x, i) => ({ id: uid(), name: x.value.trim(), type: t[i].value })).filter(f => f.name);
  }

  // ---------- module (definiții)
  const D = (n, t, o) => ({ n, t, o });
  const MOD = {
    'Sănătate': { ic: 'puls', f: [D('Ce', 'text'), D('Tip', 'sel', ['Medicament', 'Programare la medic', 'Analize']), D('Data', 'data'), D('Ora', 'ora')], seed: [{ Ce: 'Vitamina D', Tip: 'Medicament', Data: today(), Ora: '08:00' }, { Ce: 'Control stomatolog', Tip: 'Programare la medic', Data: shift(6), Ora: '11:30' }] },
    'Casă': { ic: 'casa', f: [D('Ce', 'text'), D('Tip', 'sel', ['Factură', 'Garanție', 'Revizie']), D('Scadență', 'data'), D('Sumă', 'suma')], seed: [{ Ce: 'Factură energie', Tip: 'Factură', 'Scadență': shift(4), 'Sumă': '86' }, { Ce: 'Revizie centrală', Tip: 'Revizie', 'Scadență': shift(40) }] },
    'Abonamente': { ic: 'abonamente', f: [D('Serviciu', 'text'), D('Cost lunar', 'suma'), D('Reînnoire', 'data')], seed: [{ Serviciu: 'Netflix', 'Cost lunar': '10.99', 'Reînnoire': shift(3) }, { Serviciu: 'Spotify', 'Cost lunar': '11.99', 'Reînnoire': shift(18) }] },
    'Animale': { ic: 'animale', f: [D('Animal', 'text'), D('Ce', 'sel', ['Vaccin', 'Veterinar', 'Hrană', 'Deparazitare']), D('Data', 'data')], seed: [{ Animal: 'Rex', Ce: 'Vaccin', Data: shift(12) }] },
    'Studii': { ic: 'scoala', f: [D('Materie / curs', 'text'), D('Ce', 'sel', ['Termen', 'Examen', 'Notă', 'Material']), D('Data', 'data'), D('Notă', 'numar')], seed: [{ 'Materie / curs': 'Engleză', Ce: 'Examen', Data: shift(9) }] },
    'Evenimente': { ic: 'iesiri', f: [D('Eveniment', 'text'), D('Data', 'data'), D('Invitați', 'numar'), D('Buget', 'suma')], seed: [{ Eveniment: 'Ziua lui Andrei', Data: shift(21), 'Invitați': '25', Buget: '600' }] },
    'Rețete': { ic: 'retete', f: [D('Rețetă', 'text'), D('Ingrediente (separate prin virgulă)', 'text'), D('Porții', 'numar')], seed: [{ 'Rețetă': 'Clătite', 'Ingrediente (separate prin virgulă)': 'făină, lapte, ouă, zahăr', 'Porții': '4' }] },
    'Aniversări': { ic: 'aniversari', f: [D('Persoană', 'text'), D('Data', 'data'), D('Relație', 'sel', ['Familie', 'Prieten', 'Coleg', 'Client'])], seed: [{ 'Persoană': 'Mama', Data: shift(10), 'Relație': 'Familie' }] },
    'Seif': { ic: 'permisiuni' },
    'Rezumatul săptămânii': { ic: 'rezumatul-zilei' },
    'Rubricile mele': { ic: 'etichete' },
  };
  const NAMES = Object.keys(MOD);
  const SEEDAG = { 'Sănătate': 'health', 'Casă': 'home', 'Abonamente': 'pers', 'Animale': 'pets', 'Studii': 'study', 'Evenimente': 'fam', 'Rețete': 'shop', 'Aniversări': 'fam' };
  const recs = (ag, m) => { const k = ag + '|' + m; if (!db.rec[k]) { db.rec[k] = (SEEDAG[m] === ag && !window.BY.db().nodemo ? MOD[m]?.seed || [] : []).map(r => ({ id: uid(), demo: 1, ...r })); save(true); } return db.rec[k]; };
  const input = (f, i) => {
    const nm = `f${i}`, ph = T(f.n);
    if (f.t === 'sel') return `<select name="${nm}" aria-label="${esc(ph)}">${f.o.map(o => `<option>${esc(T(o))}</option>`).join('')}</select>`;
    if (f.t === 'data') return `<label class="lb">${esc(ph)}<input type="date" name="${nm}" value="${today()}"></label>`;
    if (f.t === 'ora') return `<label class="lb">${esc(ph)}<input type="time" name="${nm}"></label>`;
    if (f.t === 'suma' || f.t === 'numar') return `<input type="number" step="${f.t === 'suma' ? '0.01' : '1'}" min="0" name="${nm}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">`;
    if (f.t === 'bifa') return `<label class="lb"><input type="checkbox" name="${nm}" value="✓"> ${esc(ph)}</label>`;
    if (f.t === 'poza') return `<label class="lb">${esc(ph)}<input type="file" accept="image/*" name="${nm}"></label>`;
    return `<input name="${nm}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">`;
  };
  const dateOf = (m, r) => { const f = (MOD[m]?.f || []).find(x => x.t === 'data'); return f ? r[f.n] : null; };
  const when = d => { if (!d) return ''; const n = days(d); return n === 0 ? T('azi') : n === 1 ? T('mâine') : n > 0 ? T('peste {n} zile').replace('{n}', n) : T('acum {n} zile').replace('{n}', -n); };
  const money = v => v === '' || v == null ? '' : new Intl.NumberFormat(document.documentElement.lang || 'ro', { style: 'currency', currency: 'GBP', currencyDisplay: 'narrowSymbol' }).format(+v);
  function list(ag, m, fields) {
    const rs = recs(ag, m).slice().sort((a, b) => String(dateOf(m, a) || '9').localeCompare(String(dateOf(m, b) || '9')));
    if (!rs.length) return `<p class="note">${T('Nimic încă. Adaugă prima intrare mai sus.')}</p>`;
    return `<ul class="mlist">${rs.map(r => {
      const d = dateOf(m, r), soon = d && days(d) >= 0 && days(d) <= 7;
      const parts = fields.slice(1).map(f => { const v = r[f.n]; if (v == null || v === '') return ''; if (f.t === 'suma') return money(v); if (f.t === 'data') return `<span class="${soon ? 'soon' : ''}">${esc(when(v))}</span>`; if (f.t === 'poza') return v ? `<img class="thumb" src="${esc(v)}" alt="">` : ''; return esc(T(v)); }).filter(Boolean).join(' · ');
      let extra = '';
      if (m === 'Rețete') extra = `<button type="button" data-xshop="${r.id}">🛒 ${T('La cumpărături')}</button>`;
      if (m === 'Aniversări') extra = `<button type="button" data-xwish="${r.id}">💬 ${T('Mesaj de la Andrei')}</button>`;
      return `<li><span><b>${esc(r[fields[0].n])}</b><small>${parts}</small>${extra}</span><button type="button" class="x" data-xdel="${m}|${r.id}" aria-label="${T('Șterge')}">✕</button></li>`;
    }).join('')}</ul>`;
  }
  function moduleScreen(m, g) {
    const fields = m === 'Rubricile mele' ? (g.fields || []).map(f => D(f.name, f.type === 'suma' ? 'suma' : f.type)) : MOD[m].f;
    if (m === 'Rubricile mele' && !fields.length) return `<p class="note">${T('Agenda aceasta nu are rubrici proprii. Le adaugi când creezi o agendă nouă, cu „+ Altă rubrică”.')}</p>`;
    let head = '';
    if (m === 'Abonamente') { const t = recs(g.id, m).reduce((s, r) => s + (+r['Cost lunar'] || 0), 0); head = `<p>${T('Total pe lună')}: <b>${money(t)}</b> · ${T('pe an')}: <b>${money(t * 12)}</b></p>`; }
    return `${head}<form class="mform" data-form="x:${esc(m)}">${fields.map(input).join('')}<button type="submit" class="mbtn">${T('Adaugă')}</button></form><div data-xwish-out></div>${list(g.id, m, fields)}`;
  }
  async function submit(f, g, rerender, toast) {
    const m = f.dataset.form.slice(2);
    const fields = m === 'Rubricile mele' ? (g.fields || []).map(x => D(x.name, x.type)) : MOD[m].f;
    const r = { id: uid(), ts: Date.now() };
    for (let i = 0; i < fields.length; i++) {
      const el = f.elements['f' + i]; if (!el) continue;
      if (el.type === 'file') { const file = el.files[0]; r[fields[i].n] = file ? await shrink(file) : ''; }
      else if (el.type === 'checkbox') r[fields[i].n] = el.checked ? '✓' : '';
      else r[fields[i].n] = el.value.trim();
    }
    if (!r[fields[0].n]) { toast(T('Completează „{n}”').replace('{n}', T(fields[0].n))); return; }
    recs(g.id, m).push(r); save(); toast(T('Salvat')); rerender();
  }
  const shrink = file => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), s = Math.min(1, 320 / Math.max(im.width, im.height)); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .7)); URL.revokeObjectURL(im.src); }; im.onerror = () => res(''); im.src = URL.createObjectURL(file); });
  function click(t, g, rerender, toast) {
    if (t.dataset.xdel) { const [m, id] = t.dataset.xdel.split('|'); const k = g.id + '|' + m; const old = db.rec[k]; db.rec[k] = old.filter(r => r.id !== id); save(); rerender(); toast(T('Șters'), () => { db.rec[k] = old; save(); rerender(); }); return true; }
    if (t.dataset.xshop) { const r = recs(g.id, 'Rețete').find(x => x.id === t.dataset.xshop); const ing = String(r['Ingrediente (separate prin virgulă)'] || '').split(',').map(s => s.trim()).filter(Boolean); const a = window.BY.A(g.id); let l = a.lists.find(l => /cump/i.test(l.name)); if (!l) a.lists.push(l = { id: uid(), name: 'Cumpărături', items: [] }); ing.forEach(x => l.items.push({ id: uid(), t: x, done: false })); window.BY.save(); toast(T('{n} ingrediente adăugate la Cumpărături').replace('{n}', ing.length)); return true; }
    if (t.dataset.xwish) { const r = recs(g.id, 'Aniversări').find(x => x.id === t.dataset.xwish); const p = r['Persoană']; const box = t.closest('.body').querySelector('[data-xwish-out]'); box.innerHTML = `<p class="wish">„${esc(T('La mulți ani, {p}! Îți doresc sănătate, liniște și multe bucurii. Te îmbrățișez cu drag!').replace('{p}', p))}”</p><button type="button" data-copywish>${T('Copiază mesajul')}</button>`; return true; }
    if (t.dataset.copywish != null) { navigator.clipboard?.writeText(t.previousElementSibling.textContent).catch(() => { }); toast(T('Mesaj copiat')); return true; }
    return false;
  }

  // ---------- rezumatul săptămânii (toate agendele)
  function weekSummary(agendas) {
    for (const a of agendas) for (const m of a.mods || []) if (MOD[m]?.f) recs(a.id, m);
    const items = [];
    for (const k of Object.keys(db.rec)) { const [ag, m] = k.split('|'); for (const r of db.rec[k]) { const d = dateOf(m, r); if (d && days(d) >= 0 && days(d) <= 7) items.push([d, m, r[MOD[m]?.f?.[0]?.n] || '', ag]); } }
    items.sort((a, b) => a[0].localeCompare(b[0]));
    const name = id => (agendas.find(a => a.id === id) || {}).name || '';
    return `<p>${T('Andrei: iată ce urmează în următoarele 7 zile.')}</p>` + (items.length ? `<ul class="list">${items.map(([d, m, t, ag]) => `<li class="${days(d) <= 1 ? 'g' : ''}">${esc(T(m))}: ${esc(t)} <small>${esc(when(d))}${name(ag) ? ' · ' + esc(name(ag)) : ''}</small></li>`).join('')}</ul>` : `<p class="note">${T('Săptămână liniștită: nimic programat.')}</p>`);
  }

  // ---------- seif (AES-GCM, cheie din PIN cu PBKDF2; nimic necriptat în localStorage)
  let vkey = null, vfor = null;
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function deriveKey(pin, salt) { const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 210000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  async function enc(obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, vkey, new TextEncoder().encode(JSON.stringify(obj))); return b64(iv) + '.' + b64(c); }
  async function dec(s) { const [iv, c] = s.split('.'); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(iv) }, vkey, ub64(c)))); }
  async function vaultScreen(g) {
    const v = db.vault[g.id];
    if (!crypto?.subtle) return `<p class="note">${T('Seiful are nevoie de o conexiune sigură (https).')}</p>`;
    if (!v) return `<p>${T('Alege un PIN de minimum 6 cifre. Datele din seif se criptează pe telefon și nu pot fi citite fără el.')}</p><form class="mform" data-form="vault:new"><input type="password" inputmode="numeric" name="pin" minlength="6" placeholder="PIN" aria-label="PIN" autocomplete="new-password"><input type="password" inputmode="numeric" name="pin2" placeholder="${T('Repetă PIN-ul')}" aria-label="${T('Repetă PIN-ul')}" autocomplete="new-password"><button type="submit" class="mbtn">${T('Creează seiful')}</button></form><p class="note">${T('În aplicația finală se deschide cu Face ID / amprentă.')}</p>`;
    if (vfor !== g.id) return `<p>🔒 ${T('Seiful e blocat.')}</p><form class="mform" data-form="vault:open"><input type="password" inputmode="numeric" name="pin" placeholder="PIN" aria-label="PIN" autocomplete="current-password"><button type="submit" class="mbtn">${T('Deschide')}</button></form>`;
    const items = await dec(v.data);
    return `<p>🔓 ${T('Seif deschis')} <button type="button" data-vlock>${T('Blochează')}</button></p><form class="mform" data-form="vault:add"><input name="what" placeholder="${T('Ce este (ex.: Wi-Fi acasă)')}" aria-label="${T('Ce este')}"><input name="user" placeholder="${T('Utilizator (opțional)')}" aria-label="${T('Utilizator')}" autocomplete="off"><input type="password" name="secret" placeholder="${T('Parolă sau cod')}" aria-label="${T('Parolă sau cod')}" autocomplete="off"><button type="submit" class="mbtn">${T('Pune în seif')}</button></form><ul class="mlist">${items.map((x, i) => `<li><span><b>${esc(x.what)}</b><small>${esc(x.user || '')} · <span class="secret" data-s="${i}">••••••</span></small></span><button type="button" data-vshow="${i}">${T('Arată')}</button><button type="button" class="x" data-vdel="${i}" aria-label="${T('Șterge')}">✕</button></li>`).join('') || `<li class="note">${T('Seiful e gol.')}</li>`}</ul>`;
  }
  async function vaultSubmit(f, g, rerender, toast) {
    const k = f.dataset.form.slice(6), v = Object.fromEntries(new FormData(f));
    try {
      if (k === 'new') { if (!/^\d{6,}$/.test(v.pin)) throw Error(T('PIN-ul trebuie să aibă minimum 6 cifre.')); if (v.pin !== v.pin2) throw Error(T('PIN-urile nu se potrivesc.')); const salt = crypto.getRandomValues(new Uint8Array(16)); vkey = await deriveKey(v.pin, salt); vfor = g.id; db.vault[g.id] = { salt: b64(salt), data: await enc([]) }; save(); toast(T('Seif creat')); }
      else if (k === 'open') { const s = db.vault[g.id]; vkey = await deriveKey(v.pin, ub64(s.salt)); try { await dec(s.data); vfor = g.id; } catch { vkey = null; throw Error(T('PIN greșit.')); } }
      else if (k === 'add') { if (!v.what.trim() || !v.secret) throw Error(T('Completează ce este și parola.')); const items = await dec(db.vault[g.id].data); items.push({ what: v.what.trim(), user: v.user.trim(), secret: v.secret }); db.vault[g.id].data = await enc(items); save(); toast(T('Pus în seif')); }
      rerender();
    } catch (e) { toast(e.message); }
  }
  async function vaultClick(t, g, rerender) {
    if (t.dataset.vlock != null) { vkey = null; vfor = null; rerender(); return true; }
    if (t.dataset.vshow != null) { const items = await dec(db.vault[g.id].data); const s = t.closest('li').querySelector('.secret'); s.textContent = s.textContent.startsWith('•') ? items[+t.dataset.vshow].secret : '••••••'; return true; }
    if (t.dataset.vdel != null) { const items = await dec(db.vault[g.id].data); items.splice(+t.dataset.vdel, 1); db.vault[g.id].data = await enc(items); save(); rerender(); return true; }
    return false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { vkey = null; vfor = null; } });

  window.BX = {
    db: () => db, load, recs, dateOf, save, KEY,
    NAMES, MOD, has: n => !!MOD[n], libSearch, icSrc, iconHtml, initials, iconPicker, pickerEvent, pickerClick, fieldsBlock, fieldRow, readFields, weekSummary,
    async screen(n, g, agendas) { if (n === 'Seif') return vaultScreen(g); if (n === 'Rezumatul săptămânii') return weekSummary(agendas); return moduleScreen(n, g); },
    async submit(f, g, rerender, toast) { if (f.dataset.form.startsWith('vault:')) return vaultSubmit(f, g, rerender, toast); return submit(f, g, rerender, toast); },
    async click(t, g, rerender, toast) { return (await vaultClick(t, g, rerender)) || click(t, g, rerender, toast); },
  };
})();

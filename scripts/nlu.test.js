const assert = require('node:assert'), N = require(process.argv[2] || './nlu.js');
const now = new Date(2026, 11, 22, 10, 0); // marți
const AG = [['scentrique', 'SCENTRIQUE', 'business', ['sentrik', 'scentric', 'centric']], ['taxi', 'Taximetrie', 'business'], ['beside', 'Beside You', 'business'], ['jour', 'Jurnalul meu', 'journal'], ['pers', 'Agenda personală', 'personal'], ['shop', 'Cumpărături', 'personal'], ['shop2', 'Cumpărături', 'lists'], ['car', 'Mașina mea', 'auto'], ['health', 'Sănătate', 'personal']].map(([id, name, cat, al = []]) => ({ id, names: [name, ...al], cat, mods: id === 'scentrique' ? ['Stocuri', 'Vânzări', 'Profit și marjă'] : [] }));
const MODS = ['Calendar', 'Sarcini', 'Liste', 'Notițe', 'Jurnal', 'Stocuri', 'Vânzări', 'Achiziții', 'Cheltuieli', 'Venituri', 'Comparații', 'Rapoarte PDF', 'Calculator', 'Obiective', 'Profit și marjă', 'Documente'];
const TR = { en: { 'Vânzări': 'Sales', 'Stocuri': 'Stock', 'Cheltuieli': 'Expenses', 'Calendar': 'Calendar' }, de: { 'Vânzări': 'Verkäufe', 'Calendar': 'Kalender' }, fr: { 'Vânzări': 'Ventes' }, it: { 'Vânzări': 'Vendite' }, es: { 'Vânzări': 'Ventas' }, pt: { 'Vânzări': 'Vendas' } };
const ctx = lang => ({ lang, now, name: 'Andrei', agendaId: 'scentrique', hasInv: true, agendas: AG, cats: [['business', 'Business'], ['personal', 'Personal'], ['auto', 'Mașină'], ['finance', 'Finanțe']].map(([id, n]) => ({ id, names: [n] })), mods: MODS.map(m => ({ id: m, names: [m, TR[lang]?.[m]] })), products: [{ id: 'lattafa', names: ['Lattafa'] }, { id: 'afnan', names: ['Afnan'] }, { id: 'armaf', names: ['Armaf'] }, { id: 'khamrah', names: ['Khamrah'] }], lists: [{ id: 'l1', names: ['Cumpărături'] }] });
let ok = 0, bad = 0;
function t(lang, text, intent, slots = {}, missing) {
  let r; try { r = N.parse(text, ctx(lang)); assert.equal(r.intent, intent); for (const [k, v] of Object.entries(slots)) { const g = k.split('.').reduce((o, p) => o?.[p], r.slots); assert.deepEqual(g ?? null, v, k); } if (missing) assert.deepEqual(r.missing, missing); ok++; } catch (e) { bad++; console.log(`✗ [${lang}] ${text}\n   ${e.message.split('\n')[0]}\n   ${JSON.stringify(r)}`); }
}
// PDF pag. 14, 32, 34, 39, 43
t('ro', 'Am câștigat azi 280 de lire', 'income', { 'lines.0.amt': 280, 'lines.0.cur': 'GBP', d: '2026-12-22' });
t('ro', 'Am dat 45 pe motorină', 'expense', { 'lines.0.amt': 45, 'lines.0.cat': 'motorină' });
t('ro', '20 Lattafa cu £300, transport £40', 'purchase', { sku: 'lattafa', qty: 20, price: 300, transport: 40, mode: 'total' }, []);
t('ro', 'Am vândut 3 Khamrah la £30 bucata', 'sale', { sku: 'khamrah', qty: 3, price: 30, mode: 'each' }, []);
t('ro', 'Compară decembrie față de noiembrie', 'compare', { 'a.mo': 11, 'b.mo': 10, ind: null });
t('ro', '15% din 280', 'calc', { e: '(15*280/100)' });
t('ro', 'Mâine la 10, dentist', 'event', { t: 'dentist', d: '2026-12-23', time: '10:00' }, []);
t('ro', 'Adaugă lapte și ouă', 'list', { 'items.0.t': 'lapte', 'items.1.t': 'ouă' });
t('ro', 'Scrie în jurnal am cheltuit 50 de lire', 'journal', { t: 'am cheltuit 50 de lire' });
t('ro', 'Andrei, scrie în jurnal', 'journal', { t: '' }, ['literal']);
t('ro', 'Când expiră MOT-ul?', 'qwhen', { q: 'MOT-ul' });
t('ro', 'Am cumpărat 10 Afnan cu 220', 'purchase', { sku: 'afnan', qty: 10, price: 220 }, ['mode']);
t('ro', 'Andrei, deschide SCENTRIQUE', 'nav', { agenda: 'scentrique' });
t('ro', 'Arată stocurile', 'nav', { mod: 'Stocuri' });
t('ro', 'Andrei, bagă-mi în finanțe cheltuielile de azi: 300 lei combustibil, 150 lei mâncare, 700 lei service', 'expense', { 'lines.0.amt': 300, 'lines.0.cur': 'RON', 'lines.0.cat': 'combustibil', 'lines.1.cat': 'mâncare', 'lines.2.amt': 700, 'lines.2.cat': 'service' });
t('ro', 'Corectează ultima: service 650 lei', 'fix', { amt: 650, cur: 'RON', cat: 'service' });
t('ro', 'Andrei, compară-mi februarie cu decembrie', 'compare', { 'a.mo': 1, 'b.mo': 11, 'a.guess': 2026 });
t('ro', 'Andrei, compară profitul din februarie cu decembrie în SCENTRIQUE', 'compare', { ind: 'profit', agenda: 'scentrique' });
t('ro', 'Adaugă cafea pe lista de cumpărături', 'list', { 'items.0.t': 'cafea', 'list.id': 'l1' });
t('ro', 'Adaugă lapte, ouă și detergent pe lista de cumpărături.', 'list', { 'items.2.t': 'detergent' });
t('ro', 'Amintește-mi mâine să sun furnizorul', 'remind', { t: 'sun furnizorul', d: '2026-12-23' }, ['time']);
t('ro', 'Amintește-mi mâine la 9 să sun furnizorul', 'remind', { t: 'sun furnizorul', d: '2026-12-23', time: '09:00' }, []);
t('ro', 'Andrei, creează o agendă pentru parfumuri numită Arome', 'newagenda', { name: 'Arome', forw: 'parfumuri' });
t('ro', 'Memorează că furnizorul meu de parfumuri este Nabeel', 'memory', { t: 'furnizorul meu de parfumuri este Nabeel' });
t('ro', 'Caută nota cu furnizorul din Italia', 'search', { q: 'furnizorul din Italia' });
t('ro', 'Când am schimbat anvelopele?', 'qwhen', { q: 'anvelopele' });
for (const [x, i] of [['Gata', 'stop'], ['Nu mai asculta', 'stop'], ['Răsfoiește', 'browse'], ['Acasă', 'home'], ['Înapoi', 'back'], ['Andrei', 'called'], ['Bună, Andrei', 'hi'], ['Ce știi să faci?', 'help'], ['Anulează ultima înregistrare', 'undo'], ['Cum te cheamă?', 'who'], ['Mulțumesc', 'thx'], ['Modul de condus', 'drive'], ['Repetă', 'repeat']]) t('ro', x, i);
t('es', 'He vendido 2 Lattafa a 30 cada uno', 'sale', { qty: 2, price: 30, mode: 'each' }, []); // cada uno, preț
t('pt', 'Vendi 2 Lattafa a 30 cada um', 'sale', { qty: 2, price: 30, mode: 'each' }, []);
t('de', 'Ich habe 2 Lattafa zu je 30 verkauft', 'sale', { qty: 2, price: 30, mode: 'each' }, []);
t('de', 'Mach mir den Monatsbericht', 'report'); t('it', 'Fammi il rapporto mensile', 'report'); t('es', 'Hazme el informe mensual', 'report');
t('de', 'Letzten Eintrag rückgängig machen', 'undo'); t('pt', 'Anula o último registo', 'undo'); t('pt', 'Muda dentista para sexta', 'move', { q: 'dentista', d: '2026-12-25' });
// alte formulări
t('ro', 'caută în dosare Lattafa', 'search', { q: 'Lattafa', agenda: null });
t('ro', 'caută Lattafa în toate dosarele', 'search', { q: 'Lattafa' });
t('ro', 'pune un memento peste 20 de minute să scot mâncarea din cuptor', 'remind', { t: 'scot mâncarea din cuptor', time: '10:20', d: '2026-12-22' });
t('ro', 'amintește-mi în fiecare luni la 8 și jumătate să duc gunoiul', 'remind', { t: 'duc gunoiul', time: '08:30', rep: 'w', d: '2026-12-28' });
t('ro', 'programează o întâlnire cu Mihai vineri la 3 după-amiaza', 'event', { t: 'Întâlnire cu Mihai', d: '2026-12-25', time: '15:00' }, []);
t('ro', 'adaugă sarcina sună la bancă mâine în agenda personală', 'task', { t: 'sună la bancă', d: '2026-12-23', agenda: 'pers' });
t('ro', 'notează ideea reclamă cu parfumuri', 'note', { t: 'reclamă cu parfumuri' });
t('ro', 'notează că trebuie schimbat uleiul', 'note', { t: 'trebuie schimbat uleiul' });
t('ro', 'fă o listă nouă de vacanță', 'newlist', { name: 'vacanță' });
t('ro', 'fă-mi o listă cu cărți', 'newlist');
t('ro', 'am încasat o sută douăzeci de lire din curse la Taximetrie', 'income', { 'lines.0.amt': 120, 'lines.0.cat': 'curse', agenda: 'taxi' });
t('ro', 'am cheltuit două mii trei sute cincizeci de lei pe chirie', 'expense', { 'lines.0.amt': 2350, 'lines.0.cat': 'chirie' });
t('ro', 'am dat 12,50 lire pe prânz ieri', 'expense', { 'lines.0.amt': 12.5, 'lines.0.cat': 'prânz', d: '2026-12-21' });
t('ro', 'am lucrat 8 ore și jumătate ieri la Taximetrie', 'hours', { h: 8.5, d: '2026-12-21' });
t('ro', 'cât am cheltuit luna asta?', 'qspent', { 'per.k': 'mth' });
t('ro', 'cât am dat pe motorină luna trecută', 'qspent', { 'per.k': 'lmth', cat: 'motorină' });
t('ro', 'câte bucăți Lattafa am în stoc?', 'qstock', { sku: 'lattafa' });
t('ro', 'cât am vândut luna asta', 'qsales', { 'per.k': 'mth' });
t('ro', 'cât profit am luna asta', 'qprofit', { 'per.k': 'mth' });
t('ro', 'ce am azi?', 'qday', { 'per.k': 'today' }); t('ro', 'ce am mâine', 'qday', { 'per.k': 'tom' }); t('ro', 'ce am de făcut vineri', 'qday', { 'per.from': '2026-12-25' }); t('ro', 'ce am săptămâna asta', 'qweek');
t('ro', 'ce e pe lista de cumpărături', 'qlist'); t('ro', 'cât e ceasul', 'qtime'); t('ro', 'rezumatul zilei', 'qsum');
t('ro', 'bifează lapte', 'done', { q: 'lapte' }); t('ro', 'șterge sarcina sună la bancă', 'delete', { q: 'sună la bancă', kind: 'task' });
t('ro', 'mută dentistul pe joi la 11', 'move', { q: 'dentistul', d: '2026-12-24', time: '11:00' });
t('ro', 'transferă 100 de lire din cash în bancă', 'transfer', { amt: 100, from: 'cash', to: 'bancă' });
t('ro', 'pune 200 la obiectivul economii', 'contrib', { amt: 200, goal: 'economii' });
t('ro', 'adaugă obiectiv vacanță 3000 de lire', 'goal', { t: 'vacanță', target: 3000 });
t('ro', 'adaugă client nou Maria Popescu', 'person', { kind: 'clients', name: 'Maria Popescu' }); t('ro', 'adaugă furnizorul Nabeel', 'person', { kind: 'suppliers', name: 'Nabeel' });
t('ro', 'deschide vânzările în SCENTRIQUE', 'nav', { mod: 'Vânzări', agenda: 'scentrique' }); t('ro', 'arată categoria mașină', 'cat', { cat: 'auto' }); t('ro', 'du-mă la calendar', 'nav', { mod: 'Calendar' }); t('ro', 'deschide jurnalul meu', 'nav', { agenda: 'jour' });
t('ro', 'deschide sentrik', 'nav', { agenda: 'scentrique' }); t('ro', 'calculează 12 ori 4 plus 3', 'calc', { e: '12*4+3' }); t('ro', 'cât face 20 la sută din 150', 'calc', { e: '(20*150/100)' }); t('ro', 'cât face radical din 144', 'calc', { e: 'sqrt(144)' });
t('ro', 'te cheamă Maria', 'rename', { name: 'Maria' }); t('ro', 'schimbă interfața pe rotițe', 'skin', { q: 'rotițe' }); t('ro', 'schimbă limba în engleză', 'lang', { lang: 'en' });
t('ro', 'am returnat 1 Lattafa', 'return', { sku: 'lattafa', qty: 1 }); t('ro', 'trebuie să cumpăr pâine și brânză', 'list', { 'items.0.t': 'pâine', 'items.1.t': 'brânză' }); t('ro', 'adaugă o cheltuială', 'expense', {}, ['amt']); t('ro', 'adaugă o sarcină', 'task', {}, ['t']);
t('ro', 'adaugă eveniment control medical pe 5 ianuarie la ora 14:30', 'event', { t: 'Control medical', d: '2027-01-05', time: '14:30' }); t('ro', 'ce stoc am', 'qstock'); t('ro', 'blablabla ceva fără sens aici', 'unknown');
// engleză
t('en', 'Andrei, open SCENTRIQUE', 'nav', { agenda: 'scentrique' }); t('en', 'show me the sales', 'nav', { mod: 'Vânzări' }); t('en', 'remind me tomorrow at 9 to call the supplier', 'remind', { t: 'call the supplier', d: '2026-12-23', time: '09:00' }); t('en', 'I spent 45 pounds on fuel', 'expense', { 'lines.0.amt': 45, 'lines.0.cat': 'fuel' }); t('en', 'I sold 3 Lattafa for £30 each', 'sale', { qty: 3, price: 30, mode: 'each' }, []); t('en', 'add milk and eggs to my shopping list', 'list', { 'items.0.t': 'milk', 'items.1.t': 'eggs' }); t('en', 'what do I have today?', 'qday', { 'per.k': 'today' }); t('en', 'how much did I spend this month', 'qspent', { 'per.k': 'mth' }); t('en', 'schedule a meeting with John on Friday at 3 pm', 'event', { t: 'Meeting with John', d: '2026-12-25', time: '15:00' }); t('en', 'search for the invoice', 'search', { q: 'invoice' }); t('en', 'write in my journal today was good', 'journal', { t: 'today was good' }); t('en', 'I earned one hundred and twenty pounds', 'income', { 'lines.0.amt': 120 }); t('en', 'what is 15% of 280', 'calc', { e: '(15*280/100)' }); t('en', 'undo', 'undo'); t('en', 'stop listening', 'stop'); t('en', 'delete the task call the bank', 'delete', { kind: 'task', q: 'call the bank' });
// germană
t('de', 'Andrei, öffne SCENTRIQUE', 'nav', { agenda: 'scentrique' }); t('de', 'Erinnere mich morgen um 9 Uhr an den Zahnarzt', 'remind', { d: '2026-12-23', time: '09:00', t: 'den Zahnarzt' }); t('de', 'Ich habe 45 Euro für Benzin ausgegeben', 'expense', { 'lines.0.amt': 45, 'lines.0.cur': 'EUR' }); t('de', 'setze Milch und Eier auf die Einkaufsliste', 'list', { 'items.0.t': 'Milch', 'items.1.t': 'Eier' }); t('de', 'Was habe ich heute?', 'qday', { 'per.k': 'today' }); t('de', 'Suche Rechnung', 'search', { q: 'Rechnung' }); t('de', 'erstelle eine Aufgabe Bank anrufen', 'task', { t: 'Bank anrufen' }); t('de', 'Wie viel habe ich diesen Monat ausgegeben', 'qspent'); t('de', 'schreibe ins Tagebuch heute war schön', 'journal', { t: 'heute war schön' }); t('de', 'fünfunddreißig plus sieben', 'calc', { e: '35+7' }); t('de', 'Ich habe 3 Lattafa für 30 Pfund das Stück verkauft', 'sale', { qty: 3, price: 30 });
// franceză
t('fr', 'Andrei, ouvre SCENTRIQUE', 'nav', { agenda: 'scentrique' }); t('fr', "Rappelle-moi demain à 9 heures d'appeler le fournisseur", 'remind', { t: 'appeler le fournisseur', d: '2026-12-23', time: '09:00' }); t('fr', "J'ai dépensé 45 euros en essence", 'expense', { 'lines.0.amt': 45, 'lines.0.cat': 'essence' }); t('fr', 'ajoute du lait et des œufs à ma liste de courses', 'list', { 'items.0.t': 'lait' }); t('fr', "qu'est-ce que j'ai aujourd'hui ?", 'qday', { 'per.k': 'today' }); t('fr', 'cherche la facture', 'search'); t('fr', "écris dans mon journal aujourd'hui tout va bien", 'journal', { t: "aujourd'hui tout va bien" }); t('fr', "combien ai-je dépensé ce mois-ci", 'qspent', { 'per.k': 'mth' }); t('fr', 'ajoute une tâche appeler la banque', 'task', { t: 'appeler la banque' }); t('fr', "j'ai gagné quatre-vingt-dix euros", 'income', { 'lines.0.amt': 90 });
// italiană
t('it', 'Andrei, apri SCENTRIQUE', 'nav', { agenda: 'scentrique' }); t('it', 'ricordami domani alle 9 di chiamare il fornitore', 'remind', { t: 'chiamare il fornitore', d: '2026-12-23', time: '09:00' }); t('it', 'ho speso 45 euro per benzina', 'expense', { 'lines.0.amt': 45, 'lines.0.cat': 'benzina' }); t('it', 'aggiungi latte e uova alla lista della spesa', 'list', { 'items.0.t': 'latte', 'items.1.t': 'uova' }); t('it', 'cosa ho oggi', 'qday', { 'per.k': 'today' }); t('it', 'cerca la fattura', 'search'); t('it', 'quanto ho speso questo mese', 'qspent', { 'per.k': 'mth' }); t('it', 'crea un appuntamento dal dentista venerdì alle 15', 'event', { d: '2026-12-25', time: '15:00' }); t('it', 'scrivi nel diario oggi è andata bene', 'journal', { t: 'oggi è andata bene' });
// spaniolă
t('es', 'Andrei, abre SCENTRIQUE', 'nav', { agenda: 'scentrique' }); t('es', 'recuérdame mañana a las 9 llamar al proveedor', 'remind', { t: 'llamar al proveedor', d: '2026-12-23', time: '09:00' }); t('es', 'he gastado 45 euros en gasolina', 'expense', { 'lines.0.amt': 45, 'lines.0.cat': 'gasolina' }); t('es', 'añade leche y huevos a la lista de la compra', 'list', { 'items.0.t': 'leche', 'items.1.t': 'huevos' }); t('es', '¿qué tengo hoy?', 'qday', { 'per.k': 'today' }); t('es', 'busca la factura', 'search'); t('es', 'cuánto he gastado este mes', 'qspent', { 'per.k': 'mth' }); t('es', 'crea una tarea llamar al banco', 'task', { t: 'llamar al banco' }); t('es', 'escribe en mi diario hoy fue un buen día', 'journal', { t: 'hoy fue un buen día' });
// portugheză
t('pt', 'Andrei, abre SCENTRIQUE', 'nav', { agenda: 'scentrique' }); t('pt', 'lembra-me amanhã às 9 de ligar ao fornecedor', 'remind', { t: 'ligar ao fornecedor', d: '2026-12-23', time: '09:00' }); t('pt', 'gastei 45 euros em gasolina', 'expense', { 'lines.0.amt': 45, 'lines.0.cat': 'gasolina' }); t('pt', 'adiciona leite e ovos à lista de compras', 'list', { 'items.0.t': 'leite', 'items.1.t': 'ovos' }); t('pt', 'o que tenho hoje', 'qday', { 'per.k': 'today' }); t('pt', 'procura a fatura', 'search'); t('pt', 'quanto gastei este mês', 'qspent', { 'per.k': 'mth' }); t('pt', 'cria uma tarefa ligar ao banco', 'task', { t: 'ligar ao banco' }); t('pt', 'escreve no diário hoje foi bom', 'journal', { t: 'hoje foi bom' });
// termenele mașinii
const M = 'MOT / ITP';
t('ro', 'MOT-ul expiră pe 12 ianuarie', 'maint', { kind: M, d: '2027-01-12' }); t('ro', 'pune MOT-ul pe 12 ianuarie', 'maint', { kind: M, d: '2027-01-12' }); t('ro', 'mi s-a terminat MOT-ul la mașină', 'maint', { kind: M, past: true }); t('ro', 'a expirat MOT-ul ieri', 'maint', { kind: M, d: '2026-12-21', past: true }); t('ro', 'am făcut MOT-ul azi', 'maint', { kind: M, renew: true }); t('ro', 'asigurarea mașinii expiră pe 3 martie', 'maint', { kind: 'Asigurare', d: '2027-03-03' }); t('ro', 'expiră MOT-ul', 'qwhen', { q: 'MOT' });
t('en', 'my MOT expires on 12 January', 'maint', { kind: M, d: '2027-01-12' }); t('en', 'when does my MOT expire?', 'qwhen'); t('en', 'the MOT has expired', 'maint', { past: true }); t('de', 'der TÜV läuft am 12. Januar ab', 'maint', { kind: M, d: '2027-01-12' }); t('fr', 'le contrôle technique expire le 12 janvier', 'maint', { kind: M, d: '2027-01-12' }); t('it', 'la revisione scade il 12 gennaio', 'maint', { kind: M, d: '2027-01-12' }); t('es', 'la ITV caduca el 12 de enero', 'maint', { kind: M, d: '2027-01-12' }); t('pt', 'a inspeção expira a 12 de janeiro', 'maint', { kind: M, d: '2027-01-12' });
// calendar: intervale, zile multe, repetare, liber, calendarul pe o dată
t('ro', 'Mâine de la 10 la 12 ședință', 'event', { t: 'ședință', time: '10:00', te: '12:00', d: '2026-12-23' }, []);
t('ro', 'Programare la dentist vineri de la 9 până la 10 și jumătate', 'event', { t: 'Programare la dentist', time: '09:00', te: '10:30' }, []);
t('ro', 'Ședință mâine de la 2 la 4 după-amiaza', 'event', { time: '14:00', te: '16:00' }, []);
t('ro', 'Concediu din 27 decembrie până pe 3 ianuarie', 'event', { t: 'Concediu', d: '2026-12-27', end: '2027-01-03' }, []);
t('ro', 'Întâlnire în fiecare seară la 8', 'event', { t: 'Întâlnire', time: '20:00', rep: 'd' }, []);
t('ro', 'Ședință în fiecare luni la 9', 'event', { t: 'Ședință', time: '09:00', rep: 'w', d: '2026-12-28' }, []);
t('ro', 'Pune în calendar ședință mâine la 9', 'event', { t: 'ședință', time: '09:00' }, []);
t('ro', 'Am dat de la 10 la 20 lei pe pâine', 'expense');
t('ro', 'Sunt liber mâine la 10?', 'qfree', { d: '2026-12-23', time: '10:00' });
t('ro', 'Arată calendarul pe ianuarie', 'nav', { mod: 'Calendar', 'per.from': '2027-01-01', 'per.to': '2027-01-31' });
t('ro', 'Deschide calendarul', 'nav', { mod: 'Calendar', per: null });
t('en', 'Meeting tomorrow from 2 to 4 pm', 'event', { t: 'Meeting', time: '14:00', te: '16:00' }, []);
t('en', 'Holiday from 27 December to 3 January', 'event', { t: 'Holiday', d: '2026-12-27', end: '2027-01-03' }, []);
t('en', 'Am I free tomorrow at 10?', 'qfree', { d: '2026-12-23', time: '10:00' });
t('de', 'Besprechung morgen von 10 bis 12 Uhr', 'event', { t: 'Besprechung', time: '10:00', te: '12:00' }, []);
t('fr', 'Réunion demain de 10h à 12h', 'event', { t: 'Réunion', time: '10:00', te: '12:00' }, []);
t('it', 'Riunione domani dalle 10 alle 12', 'event', { t: 'Riunione', time: '10:00', te: '12:00' }, []);
t('es', 'Reunión mañana de 10 a 12', 'event', { t: 'Reunión', time: '10:00', te: '12:00' }, []);
t('pt', 'Reunião amanhã das 10 às 12', 'event', { t: 'Reunião', time: '10:00', te: '12:00' }, []);
t('de', 'Bin ich morgen um 10 frei?', 'qfree', { d: '2026-12-23', time: '10:00' });
t('fr', 'Suis-je libre demain à 10 heures ?', 'qfree', { d: '2026-12-23', time: '10:00' });
t('it', 'Sono libero domani alle 10?', 'qfree', { d: '2026-12-23', time: '10:00' });
t('es', '¿Estoy libre mañana a las 10?', 'qfree', { d: '2026-12-23', time: '10:00' });
t('pt', 'Estou livre amanhã às 10?', 'qfree', { d: '2026-12-23', time: '10:00' });
console.log(`${ok} trecute, ${bad} picate`); process.exitCode = bad ? 1 : 0;

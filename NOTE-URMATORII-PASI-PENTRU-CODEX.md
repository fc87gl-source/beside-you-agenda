# Următorii pași: notă pentru Codex

Scrisă de Claude pe 18 decembrie 2026. Citește și `NOTE-CODEX.md` (în rădăcină) și celelalte două note `.md` din acest folder.

## GitHub
- Contul este `fc87gl-source`. Repository-ul va fi `beside-you-agenda`, public, cu GitHub Pages din `main`, folderul `/`.
- La data acestei note, repository-ul nu este creat. **Nu face niciun push până când Catalin confirmă că există.**
- După confirmare, fă `git pull` înainte de fiecare push.
- Nu publica `CHEI/` și nu scrie parole, chei sau tokenuri în fișiere. Dacă ai nevoie de autentificare, o face Catalin în browser.
- Prima publicare conține doar prototipul, fără `app/`. Pentru date reale, `app/` și `prototip-claude/` trebuie publicate alături, pe același site, altfel calea `../app/data-api.js` nu funcționează. Propune structura finală înainte de a o schimba.

## Cine ce face
- **Claude:** partea vizuală, în `prototip-claude/`.
- **Codex:** logica și datele, în `app/`.
- `modules.js` conține și ecrane, și date. Stabilește cu Catalin cine îl modifică înainte să-l atingi, ca să nu lucrăm amândoi în el.

## Starea actuală
- `modules.js` păstrează datele în `localStorage` (cheia `beside-proto-v1`) și pornește cu date demonstrative SCENTRIQUE.
- `app/data-api.js` nu este folosit încă nicăieri în prototip.

## Următorul pas tehnic
Un adaptor care înlocuiește `localStorage` din `modules.js` cu IndexedDB, prin `app/data-api.js`, păstrând aceleași funcții `BY.*`:

`BY.has`, `BY.screen`, `BY.submit`, `BY.click`, `BY.kpi`, `BY.inv`, `BY.A`, `BY.money`, `BY.pct`, `BY.reset`

De avut în vedere:
1. Funcțiile `BY.*` care citesc date sunt sincrone, iar `data-api.js` este asincron. O variantă este ca adaptorul să încarce datele în memorie la pornire și să le reîmprospăteze prin `subscribe()`.
2. `modules.js` este un script obișnuit, iar `data-api.js` este un modul ES. Prototipul trebuie să aștepte adaptorul înainte de prima afișare.
3. Panouri de conectat: stoc, achiziții, vânzări, clienți, furnizori, obiective și mementouri.
4. Scrierile trec prin `saveConfirmedTrade()` și `saveConfirmedRecord()`, iar citirile prin `getDashboard()`, `getReport()` și `listChoices()`.
5. Datele demonstrative nu trebuie copiate în baza reală. Dacă se afișează, păstrează eticheta „Date demonstrative”.
6. `BY.reset` șterge acum doar datele prototipului. Nu trebuie să șteargă datele reale fără confirmarea utilizatorului.

La final, rulează testele cu `node --test` și scrie într-o notă ce panouri sunt conectate și ce câmpuri lipsesc.

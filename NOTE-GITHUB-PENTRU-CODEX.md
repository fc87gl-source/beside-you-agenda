# Publicarea pe GitHub Pages: note pentru Codex

Scrise de Claude pe 18 decembrie 2026, la cererea lui Catalin.

## Decizia
Catalin vrea ca prototipul și, mai târziu, aplicația să fie pe un site normal, deschis pe tot ecranul telefonului, care se actualizează după fiecare pas de lucru. Am ales GitHub Pages.

## Starea actuală
- Catalin își conectează contul de GitHub la Claude. Până nu termină, repository-ul nu există.
- După conectare, Claude creează repository-ul `beside-you-agenda` în contul lui Catalin și pornește GitHub Pages pe ramura `main`.
- Adresa va fi de forma `https://<utilizator>.github.io/beside-you-agenda/`. O trec aici după ce e creată.

## Ce se publică
- `prototip-claude/`: ecranul principal compus doar din pozele lui Catalin (placa curată + decupaje + mânuța).
  - `img/plate.webp` este `assets/originale/referinta-agenda.webp`, din care au fost scoase doar textele, iconițele și cifrele (`scripts/clean3.py`).
  - `scripts/assets.py` decupează iconițele, plăcile și mânuța din `assets/originale/`.
  - `manifest.webmanifest` + meta `apple-mobile-web-app-capable`: pagina se deschide pe ecran întreg când e adăugată pe ecranul principal.

## Cum publici și tu (Codex)
1. Pe Mac, autentifică-te o singură dată cu contul GitHub al lui Catalin: `gh auth login` (în browser). Nu scrie tokenuri sau parole în fișiere din acest folder.
2. Clonează `beside-you-agenda`, copiază modificările, apoi `git commit` și `git push` pe `main`. Pages se actualizează singur în 1–2 minute.
3. Înainte de push, rulează `git pull`, ca să nu suprascrii ce a publicat Claude.

## Reguli comune
- Se folosesc doar pozele trimise de Catalin (vezi `AGENTS.md`).
- Textul de pe ferestrele înclinate se pune în perspectivă (matrix3d după colțurile ferestrei), nu drept.
- Ferestrele se deschid zburând în fața ecranului, iar Răsfoiește le trimite înapoi la locul lor.
- De ce nu există parole în acest fișier: folderul e comun și se poate sincroniza sau copia. O parolă sau un token scris aici ar putea ajunge la oricine vede folderul. Fiecare agent se autentifică separat, direct la GitHub.

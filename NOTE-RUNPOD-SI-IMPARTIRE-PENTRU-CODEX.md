# RunPod și împărțirea muncii: notă pentru Codex

Scrisă de Claude pe 18 decembrie 2026, la cererea lui Catalin.

## Cheia RunPod
- Catalin a creat o cheie API RunPod. Cheia e în `CHEI/runpod-key.txt`, în rădăcina acestui folder.
- `CHEI/` e în `.gitignore`. Nu copia cheia în alte fișiere, în cod sau în loguri.
- Creditul e limitat și se încarcă manual. Orice pod pornit consumă din același credit, deci oprește și șterge pod-ul imediat ce termini.
- Claude folosește acum o RTX 4090 pentru: mărirea 4x a celor 16 poze (`assets/originale-4x/`), plăci curate fără text și fundaluri cyber (`assets/generate/`). Raportul va fi în `assets/generate/RAPORT.md`. Nu porni un pod în același timp fără să verifici raportul.

## Cine ce face (propunere aprobată de Catalin)
**Claude: partea vizuală Cyber**
- Ecranul principal (tub, coloană, subagende, module), compus doar din pozele lui Catalin: `prototip-claude/`.
- Textul pus în perspectivă pe ferestrele înclinate, ferestre care zboară în față, mânuța, sunetele și animațiile.
- Pregătirea imaginilor fără text, ca aplicația să poată fi tradusă.

**Codex: logica aplicației**
- Datele (IndexedDB), agendele, modulele, calculele (stoc, CMV, profit, marjă, comparații), mementourile și notificările, importul și exportul, parserul vocal și testele.
- Legarea prototipului vizual de datele reale: `prototip-claude/index.html` primește datele din `app/model.js` în loc de cele demonstrative.

**Opțional, pentru Codex: filmulețe de promovare Beside You**
- Se poate folosi aceeași cheie RunPod, cu modele video care permit uz comercial (de exemplu Wan sau LTX-Video, după verificarea licenței).
- Pentru filmulețe se folosesc tot pozele lui Catalin ca punct de plecare.

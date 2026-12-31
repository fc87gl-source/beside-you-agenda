// Agenda Beside You – prima deschidere (numele tău, numele asistentului, parola) și blocarea aplicației.
// Se încarcă înaintea lui voice.js. Cât e blocată, window.BYLocked oprește și asistentul vocal.
// Parola nu se ține nicăieri: în localStorage stă doar amprenta ei calculată (PBKDF2). Blocarea ascunde aplicația, nu criptează datele.
(() => {
  'use strict';
  const D = window.BD, BP = window.BP, NA = window.BYNative, KEY = 'beside-lock', DONE = 'beside-setup', TRY = 'beside-lock-try', AWAY = 60000;
  const T = s => window.t ? window.t(s) : s, esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const root = document.documentElement, phone = document.getElementById('phone');
  const finger = () => !!NA?.authOk?.();
  addI18n({
    'Bine ai venit!': 'Welcome!|Willkommen!|Bienvenue !|Benvenuto!|¡Te damos la bienvenida!|Boas-vindas!',
    'Pune datele tale o singură dată. Le poți schimba oricând din Setări.': 'Enter your details once. You can change them any time in Settings.|Gib deine Daten einmal ein. Du kannst sie jederzeit in den Einstellungen ändern.|Indique tes informations une seule fois. Tu peux les changer dans Réglages.|Inserisci i tuoi dati una sola volta. Puoi cambiarli dalle Impostazioni.|Pon tus datos una sola vez. Puedes cambiarlos en Ajustes.|Introduz os teus dados uma só vez. Podes mudá-los nas Definições.',
    'Cum te cheamă?': 'What is your name?|Wie heißt du?|Comment t\'appelles-tu ?|Come ti chiami?|¿Cómo te llamas?|Como te chamas?',
    'Cum îl cheamă pe asistent?': 'What is the assistant called?|Wie heißt der Assistent?|Comment s\'appelle l\'assistant ?|Come si chiama l\'assistente?|¿Cómo se llama el asistente?|Como se chama o assistente?',
    'Răspunde când îl strig pe nume': 'Answer when I call the name|Antworten, wenn ich den Namen rufe|Répondre quand je l\'appelle|Rispondi quando lo chiamo per nome|Responder cuando lo llamo por su nombre|Responder quando o chamo pelo nome',
    'Cât aplicația e deschisă, microfonul ascultă mereu și consumă baterie. În română, după ce descarci vocea, sunetul rămâne pe telefon; până atunci merge la serviciul de recunoaștere vocală al telefonului.': 'While the app is open the microphone keeps listening and the sound goes to the phone\'s speech recognition service. It uses battery.|Solange die App offen ist, hört das Mikrofon ständig zu, und der Ton geht an die Spracherkennung des Telefons. Das verbraucht Akku.|Tant que l\'application est ouverte, le micro écoute en continu et le son va au service de reconnaissance vocale du téléphone. Cela consomme de la batterie.|Finché l\'app è aperta il microfono ascolta sempre e l\'audio va al servizio di riconoscimento vocale del telefono. Consuma batteria.|Mientras la aplicación está abierta, el micrófono escucha siempre y el sonido va al servicio de reconocimiento de voz del teléfono. Gasta batería.|Enquanto a aplicação está aberta, o microfone ouve sempre e o som vai para o serviço de reconhecimento de voz do telefone. Gasta bateria.',
    'Blochează aplicația cu parolă': 'Lock the app with a password|App mit Passwort sperren|Verrouiller l\'application par mot de passe|Blocca l\'app con una password|Bloquear la aplicación con contraseña|Bloquear a aplicação com palavra-passe',
    'Parola (minimum 4 caractere)': 'Password (at least 4 characters)|Passwort (mindestens 4 Zeichen)|Mot de passe (4 caractères minimum)|Password (minimo 4 caratteri)|Contraseña (mínimo 4 caracteres)|Palavra-passe (mínimo 4 caracteres)',
    'Încă o dată parola': 'Password again|Passwort wiederholen|Mot de passe à nouveau|Ripeti la password|Repite la contraseña|Repete a palavra-passe',
    'Deschide și cu amprenta': 'Also open with fingerprint|Auch mit Fingerabdruck öffnen|Ouvrir aussi avec l\'empreinte|Apri anche con l\'impronta|Abrir también con la huella|Abrir também com a impressão digital',
    'Dacă uiți parola, aici nu o putem recupera.': 'If you forget the password, it cannot be recovered here.|Wenn du das Passwort vergisst, kann es hier nicht wiederhergestellt werden.|Si tu oublies le mot de passe, il ne peut pas être récupéré ici.|Se dimentichi la password, qui non si può recuperare.|Si olvidas la contraseña, aquí no se puede recuperar.|Se esqueceres a palavra-passe, aqui não é possível recuperá-la.',
    'Dacă uiți parola, deschizi cu amprenta sau cu codul de ecran al telefonului.': 'If you forget the password, open with your fingerprint or the phone\'s screen lock.|Wenn du das Passwort vergisst, öffne mit Fingerabdruck oder Displaysperre.|Si tu oublies le mot de passe, ouvre avec l\'empreinte ou le code de l\'écran.|Se dimentichi la password, apri con l\'impronta o il codice dello schermo.|Si olvidas la contraseña, abre con la huella o el código de pantalla.|Se esqueceres a palavra-passe, abre com a impressão digital ou o código do ecrã.',
    'Începe': 'Start|Los geht\'s|Commencer|Inizia|Empezar|Começar',
    'Scrie cum te cheamă.': 'Enter your name.|Gib deinen Namen ein.|Indique ton nom.|Scrivi il tuo nome.|Escribe tu nombre.|Escreve o teu nome.',
    'Parola trebuie să aibă minimum 4 caractere.': 'The password needs at least 4 characters.|Das Passwort braucht mindestens 4 Zeichen.|Le mot de passe doit avoir au moins 4 caractères.|La password deve avere almeno 4 caratteri.|La contraseña debe tener al menos 4 caracteres.|A palavra-passe precisa de pelo menos 4 caracteres.',
    'Parolele nu sunt la fel.': 'The passwords do not match.|Die Passwörter stimmen nicht überein.|Les mots de passe sont différents.|Le password non coincidono.|Las contraseñas no coinciden.|As palavras-passe não coincidem.',
    'Aplicația e blocată': 'The app is locked|Die App ist gesperrt|L\'application est verrouillée|L\'app è bloccata|La aplicación está bloqueada|A aplicação está bloqueada',
    'Parola': 'Password|Passwort|Mot de passe|Password|Contraseña|Palavra-passe',
    'Deschide': 'Open|Öffnen|Ouvrir|Apri|Abrir|Abrir',
    'Deschide cu amprenta': 'Open with fingerprint|Mit Fingerabdruck öffnen|Ouvrir avec l\'empreinte|Apri con l\'impronta|Abrir con la huella|Abrir com a impressão digital',
    'Am uitat parola': 'I forgot the password|Passwort vergessen|Mot de passe oublié|Password dimenticata|Olvidé la contraseña|Esqueci a palavra-passe',
    'Parola nu e bună.': 'Wrong password.|Falsches Passwort.|Mot de passe incorrect.|Password errata.|Contraseña incorrecta.|Palavra-passe errada.',
    'Prea multe încercări. Așteaptă {n} secunde.': 'Too many attempts. Wait {n} seconds.|Zu viele Versuche. Warte {n} Sekunden.|Trop d\'essais. Attends {n} secondes.|Troppi tentativi. Aspetta {n} secondi.|Demasiados intentos. Espera {n} segundos.|Demasiadas tentativas. Espera {n} segundos.',
    'Parolă nouă': 'New password|Neues Passwort|Nouveau mot de passe|Nuova password|Nueva contraseña|Nova palavra-passe',
    'Blocarea aplicației': 'App lock|App-Sperre|Verrouillage de l\'application|Blocco dell\'app|Bloqueo de la aplicación|Bloqueio da aplicação',
    'Aplicația se deschide cu parolă.': 'The app opens with a password.|Die App öffnet sich mit Passwort.|L\'application s\'ouvre avec un mot de passe.|L\'app si apre con la password.|La aplicación se abre con contraseña.|A aplicação abre com palavra-passe.',
    'Se deschide cu parolă sau cu amprentă.': 'It opens with a password or fingerprint.|Sie öffnet sich mit Passwort oder Fingerabdruck.|Elle s\'ouvre avec mot de passe ou empreinte.|Si apre con password o impronta.|Se abre con contraseña o huella.|Abre com palavra-passe ou impressão digital.',
    'Aplicația nu are parolă.': 'The app has no password.|Die App hat kein Passwort.|L\'application n\'a pas de mot de passe.|L\'app non ha una password.|La aplicación no tiene contraseña.|A aplicação não tem palavra-passe.',
    'Pune parolă': 'Set a password|Passwort festlegen|Définir un mot de passe|Imposta una password|Poner contraseña|Definir palavra-passe',
    'Schimbă parola': 'Change the password|Passwort ändern|Changer le mot de passe|Cambia la password|Cambiar la contraseña|Mudar a palavra-passe',
    'Scoate parola': 'Remove the password|Passwort entfernen|Supprimer le mot de passe|Rimuovi la password|Quitar la contraseña|Remover a palavra-passe',
    'Renunță': 'Cancel|Abbrechen|Annuler|Annulla|Cancelar|Cancelar',
    'Salvează': 'Save|Speichern|Enregistrer|Salva|Guardar|Guardar',
    'Parola e pusă.': 'The password is set.|Das Passwort ist gesetzt.|Le mot de passe est défini.|La password è impostata.|La contraseña está puesta.|A palavra-passe está definida.',
    'Parola a fost scoasă.': 'The password was removed.|Das Passwort wurde entfernt.|Le mot de passe a été supprimé.|La password è stata rimossa.|La contraseña se ha quitado.|A palavra-passe foi removida.',
      'Am înțeles „{t}”, dar nu știu ce să fac cu asta. Încearcă, de exemplu: ce am azi, adaugă lapte pe lista de cumpărături sau am dat 45 pe motorină.': 'I understood “{t}”, but I do not know what to do with it. Try, for example: what do I have today, or add milk to the shopping list.|Ich habe „{t}“ verstanden, weiß aber nicht, was ich tun soll. Versuche zum Beispiel: was habe ich heute oder füge Milch zur Einkaufsliste hinzu.|J\'ai compris « {t} », mais je ne sais pas quoi en faire. Essaie par exemple : qu\'est-ce que j\'ai aujourd\'hui ou ajoute du lait à la liste de courses.|Ho capito “{t}”, ma non so cosa farne. Prova per esempio: cosa ho oggi o aggiungi latte alla lista della spesa.|He entendido «{t}», pero no sé qué hacer con eso. Prueba, por ejemplo: qué tengo hoy o añade leche a la lista de la compra.|Percebi “{t}”, mas não sei o que fazer com isso. Experimenta, por exemplo: o que tenho hoje ou adiciona leite à lista de compras.',
    'Da, merge, te-am înțeles. Spune-mi ce să fac, de exemplu: ce am azi sau adaugă lapte pe lista de cumpărături.': 'Yes, it works, I understood you. Tell me what to do, for example: what do I have today, or add milk to the shopping list.|Ja, es funktioniert, ich habe dich verstanden. Sag mir, was ich tun soll, zum Beispiel: was habe ich heute.|Oui, ça marche, je t\'ai compris. Dis-moi quoi faire, par exemple : qu\'est-ce que j\'ai aujourd\'hui.|Sì, funziona, ti ho capito. Dimmi cosa fare, per esempio: cosa ho oggi.|Sí, funciona, te he entendido. Dime qué hacer, por ejemplo: qué tengo hoy.|Sim, funciona, percebi-te. Diz-me o que fazer, por exemplo: o que tenho hoje.',
    'Te aud, vorbește…': 'I can hear you…|Ich höre dich…|Je t\'entends…|Ti sento…|Te oigo…|Estou a ouvir-te…',
    'Te-am auzit, dar telefonul nu a scris nimic. Mai încearcă o dată sau scrie comanda mai jos.': 'I heard you, but the phone wrote nothing. Try again or type the command below.|Ich habe dich gehört, aber das Telefon hat nichts geschrieben. Versuch es noch einmal oder tippe den Befehl unten.|Je t\'ai entendu, mais le téléphone n\'a rien écrit. Réessaie ou écris la commande ci-dessous.|Ti ho sentito, ma il telefono non ha scritto nulla. Riprova o scrivi il comando qui sotto.|Te he oído, pero el teléfono no ha escrito nada. Inténtalo de nuevo o escribe el comando abajo.|Ouvi-te, mas o telefone não escreveu nada. Tenta de novo ou escreve o comando abaixo.'
  });
  const css = document.createElement('style');
  css.textContent = `.bylock #phone>*:not(#bystart){opacity:0!important;pointer-events:none!important}
#bystart{position:absolute;inset:0;z-index:60;overflow:auto;display:flex;background:#020a1a;color:#eaf6ff;font:500 4cqw/1.4 "Open Sans",sans-serif;padding:6cqw 5cqw}
#bystart form{margin:auto;width:100%;display:flex;flex-direction:column;gap:3.4cqw}
#bystart h2{margin:0;font-size:6.4cqw;color:#ffdb8a}#bystart p{margin:0}#bystart .n{font-size:3.3cqw;color:#a9c4dc}
#bystart label{display:flex;flex-direction:column;gap:1.4cqw}#bystart label.c{flex-direction:row;align-items:center;gap:3cqw;min-height:44px}
#bystart input:not([type=checkbox]){width:100%;box-sizing:border-box;min-height:48px;padding:0 4cqw;border-radius:3cqw;border:.3cqw solid #2f8fd8;background:#071a38;color:#fff;font:inherit;font-size:max(16px,4.2cqw)}
#bystart input[type=checkbox]{width:6.4cqw;height:6.4cqw;flex:none;accent-color:#ffcf6e}
#bystart button{min-height:50px;border-radius:6cqw;border:.3cqw solid #2f8fd8;background:#071a38;color:#eaf6ff;font:inherit;font-weight:600}
#bystart button[type=submit]{border-color:#ffcf6e;background:#3a2a08;color:#fff1cf}#bystart .e{color:#ffb4a8;min-height:1.4em}#bystart [hidden]{display:none!important}`;
  document.head.append(css);

  // ---------- parola
  const digest = async (p, salt) => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveBits']); return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 210000, salt: new TextEncoder().encode(salt) }, k, 256)))); };
  const save = async (p, bio) => { const s = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem(KEY, JSON.stringify({ s, h: await digest(p, s), bio: !!bio })); localStorage.removeItem(TRY); };
  let authCb = null; // răspunsul telefonului la amprentă
  const byPhone = () => new Promise(ok => { authCb?.(false); authCb = ok; NA.auth(T('Aplicația e blocată')); });

  // ---------- ecranul
  let box = null, waiting = [];
  const busy = () => !!box;
  function screen(html, submit) {
    box?.remove(); box = document.createElement('div'); box.id = 'bystart'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.dataset.noi18n = '';
    box.innerHTML = `<form novalidate>${html}<p class="e" role="alert"></p></form>`; phone.append(box);
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'wheel', 'click', 'keydown', 'input', 'change']) box.addEventListener(ev, e => e.stopPropagation());
    const f = box.querySelector('form'), err = box.querySelector('.e'); let on = false;
    f.addEventListener('submit', async e => { e.preventDefault(); if (on) return; on = true; err.textContent = ''; try { await submit(f.elements); } catch (x) { err.textContent = x.message; } on = false; });
    return { f, err };
  }
  function close() { box?.remove(); box = null; root.classList.remove('bylock'); window.BYLocked = false; const w = waiting; waiting = []; w.forEach(x => x()); dispatchEvent(new Event('by-started')); }
  const passFields = () => `<label><span>${T('Parola (minimum 4 caractere)')}</span><input name="p1" type="password" autocomplete="new-password"></label><label><span>${T('Încă o dată parola')}</span><input name="p2" type="password" autocomplete="new-password"></label>${finger() ? `<label class="c"><input type="checkbox" name="bio" checked><span>${T('Deschide și cu amprenta')}</span></label>` : ''}<p class="n">${T(finger() ? 'Dacă uiți parola, deschizi cu amprenta sau cu codul de ecran al telefonului.' : 'Dacă uiți parola, aici nu o putem recupera.')}</p>`;
  const passCheck = el => { if (el.p1.value.length < 4) throw Error(T('Parola trebuie să aibă minimum 4 caractere.')); if (el.p1.value !== el.p2.value) throw Error(T('Parolele nu sunt la fel.')); };

  // ---------- prima deschidere
  function setup() {
    window.BYLocked = true; const V = read('beside-voice') || {}, mic = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    const { f } = screen(`<h2>${T('Bine ai venit!')}</h2><p class="n">${T('Pune datele tale o singură dată. Le poți schimba oricând din Setări.')}</p>
<label><span>${T('Cum te cheamă?')}</span><input name="me" maxlength="40" autocomplete="given-name" value="${esc(D.user.get().name || '')}"></label>
<label><span>${T('Cum îl cheamă pe asistent?')}</span><input name="as" maxlength="24" autocomplete="off" value="${esc(V.name || 'Andrei')}"></label>
${mic ? `<label class="c"><input type="checkbox" name="wake" checked><span>${T('Răspunde când îl strig pe nume')}</span></label><p class="n">${T('Cât aplicația e deschisă, microfonul ascultă mereu și consumă baterie. În română, după ce descarci vocea, sunetul rămâne pe telefon; până atunci merge la serviciul de recunoaștere vocală al telefonului.')}</p>` : ''}
<label class="c"><input type="checkbox" name="lock" checked><span>${T('Blochează aplicația cu parolă')}</span></label><div class="p" style="display:flex;flex-direction:column;gap:3.4cqw">${passFields()}</div><button type="submit">${T('Începe')}</button>`, async el => {
      const n = el.me.value.trim(); if (!n) throw Error(T('Scrie cum te cheamă.'));
      if (el.lock.checked) { passCheck(el); await save(el.p1.value, el.bio?.checked); } else localStorage.removeItem(KEY);
      D.user.set({ name: n }); localStorage.setItem(DONE, '1'); close();
      window.BYVoice?.setName(el.as.value); if (mic) window.BYVoice?.wake(el.wake.checked); window.BYApp?.refresh(true);
    });
    f.elements.lock.addEventListener('change', e => { f.querySelector('.p').hidden = !e.target.checked; });
  }

  // ---------- blocată
  function lock(after) {
    window.BYLocked = true; root.classList.add('bylock'); window.BYVoice?.stop();
    const L = read(KEY), open = () => { localStorage.removeItem(TRY); after ? after() : close(); };
    const { f, err } = screen(`<h2>🔒 ${T('Aplicația e blocată')}</h2><label><span>${T('Parola')}</span><input name="p" type="password" autocomplete="current-password"></label><button type="submit">${T('Deschide')}</button>${L.bio && finger() ? `<button type="button" data-k="bio">${T('Deschide cu amprenta')}</button>` : ''}${finger() ? `<button type="button" data-k="lost">${T('Am uitat parola')}</button>` : ''}${after ? `<button type="button" data-k="no">${T('Renunță')}</button>` : ''}`, async el => {
      const t = read(TRY) || { n: 0, at: 0 }, left = Math.ceil((t.at + 30000 - Date.now()) / 1000);
      if (t.n >= 5 && left > 0) throw Error(T('Prea multe încercări. Așteaptă {n} secunde.').replace('{n}', left));
      if (await digest(el.p.value, L.s) === L.h) return open();
      localStorage.setItem(TRY, JSON.stringify({ n: t.n >= 5 ? 1 : t.n + 1, at: Date.now() })); el.p.value = ''; throw Error(T('Parola nu e bună.'));
    });
    const me = box, phoneOpen = async next => { if (await byPhone() && box === me) next(); };
    f.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'bio') phoneOpen(open); if (k === 'lost') phoneOpen(() => newPass()); if (k === 'no') close(); });
    if (L.bio && finger()) phoneOpen(open);
  }
  function newPass() {
    window.BYLocked = true; window.BYVoice?.stop();
    const { f } = screen(`<h2>${T('Parolă nouă')}</h2>${passFields()}<button type="submit">${T('Salvează')}</button><button type="button" data-k="no">${T('Renunță')}</button>`, async el => { passCheck(el); await save(el.p1.value, el.bio?.checked); close(); redraw(); window.BYApp?.toast(T('Parola e pusă.')); });
    f.addEventListener('click', e => { if (e.target.closest('[data-k=no]')) close(); });
  }

  // ---------- din Setări
  const redraw = () => { const x = document.querySelector('[data-byslock]'); if (x) x.innerHTML = inner(); };
  const inner = () => { const L = read(KEY), b = (k, s) => `<button type="button" class="pb" data-bys="${k}">${s}</button>`; return `<p class="note">${!L ? 'Aplicația nu are parolă.' : L.bio ? 'Se deschide cu parolă sau cu amprentă.' : 'Aplicația se deschide cu parolă.'}</p>${L ? b('set', 'Schimbă parola') + b('off', 'Scoate parola') : b('set', 'Pune parolă')}`; };
  const old = BP.settingsHtml; BP.settingsHtml = () => old() + `<details class="pdet"><summary>Blocarea aplicației</summary><div data-byslock>${inner()}</div></details>`;
  document.addEventListener('click', e => {
    const k = e.target.closest?.('[data-bys]')?.dataset.bys; if (!k) return; e.stopPropagation();
    const go = k === 'off' ? () => { localStorage.removeItem(KEY); close(); redraw(); window.BYApp?.toast(T('Parola a fost scoasă.')); } : newPass;
    read(KEY) ? lock(go) : go();
  }, true);

  // ---------- când pleci din aplicație o acoperim; după un minut cere din nou parola
  let gone = 0;
  document.addEventListener('visibilitychange', () => {
    if (!read(KEY) || busy() || window.BYHold) return;
    if (document.hidden) { gone = Date.now(); root.classList.add('bylock'); return; }
    if (gone && Date.now() - gone > AWAY) lock(); else root.classList.remove('bylock'); gone = 0;
  });

  window.BYStart = { busy, ready: () => busy() ? new Promise(ok => waiting.push(ok)) : Promise.resolve(), auth: ok => { const c = authCb; authCb = null; c?.(ok); } };
  if (read(KEY)) lock(); else if (!localStorage.getItem(DONE)) setup();
})();

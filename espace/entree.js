/* L'espace privé. Le site ne contient que des fichiers chiffrés ; tout s'ouvre sur l'appareil.
   - une clé maîtresse, tirée au hasard, enfermée par l'identifiant et le mot de passe, et par une clé de secours ;
   - elle ouvre la clé qui lit la mallette (ECDH P-256, puis AES-256-GCM), et fabrique celle des dossiers ;
   - ni l'identifiant, ni le mot de passe, ni les dossiers ne quittent l'appareil. */
'use strict';
(() => {
  const TOURS = 1000000, S = crypto.subtle, T = new TextEncoder(), D = new TextDecoder(), z = document.getElementById('entree');
  const b64 = (u) => { let s = ''; u = new Uint8Array(u); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const de = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), hasard = (n) => crypto.getRandomValues(new Uint8Array(n));

  /* --- clés --- */
  const secret = (id, mdp) => id.normalize('NFKC').trim().toLowerCase() + '\n' + mdp.normalize('NFKC');
  const etire = async (texte, sel, tours) => S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, await S.importKey('raw', T.encode(texte), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const fille = async (brut, sel, usage) => S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: sel, info: T.encode(usage) }, await S.importKey('raw', brut, 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const ferme = async (cle, x) => { const i = hasard(12); return { i: b64(i), x: b64(await S.encrypt({ name: 'AES-GCM', iv: i }, cle, x)) }; };
  const ouvre = async (cle, o) => new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: de(o.i) }, cle, de(o.x)));
  const RIEN = new Uint8Array(0), P256 = { name: 'ECDH', namedCurve: 'P-256' };
  const netCle = (s) => s.toUpperCase().replace(/[^A-Z2-9]/g, '');

  /* Le texte à transmettre pour la mise en ligne : des clés enfermées, jamais le mot de passe. */
  const emballe = async (a) => { const t = b64(T.encode(JSON.stringify(a))), c = b64(await S.digest('SHA-256', T.encode(t))).slice(0, 8); return `ESPACE1:${t}:${c}`; };
  const enferme = async (mk, id, mdp, secours) => {
    const s1 = hasard(32), s2 = hasard(32);
    return { tours: TOURS, sel: b64(s1), porte: await ferme(await etire(secret(id, mdp), s1, TOURS), mk), ...(secours ? { sel2: b64(s2), secours: await ferme(await etire(secours, s2, TOURS), mk) } : {}) };
  };
  const cree = async (id, mdp) => {
    const mk = hasard(32), secours = Array.from(hasard(24), (x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join(''), paire = await S.generateKey(P256, true, ['deriveBits']);
    const a = { v: 1, ...(await enferme(mk, id, mdp, secours)), pub: b64(await S.exportKey('raw', paire.publicKey)), lecture: await ferme(await fille(mk, RIEN, 'lecture'), await S.exportKey('pkcs8', paire.privateKey)) };
    return { texte: await emballe(a), secours: secours.replace(/(.{4})(?=.)/g, '$1-') };
  };
  const maitresse = async (a, id, mdp) => {
    const n = netCle(mdp);
    if (n.length === 24 && a.secours) { try { return await ouvre(await etire(n, de(a.sel2), a.tours), a.secours); } catch (e) { /* ce n'était pas la clé de secours */ } }
    return ouvre(await etire(secret(id, mdp), de(a.sel), a.tours), a.porte);
  };

  /* --- la mallette --- */
  const lit = async (n, quoi) => { const r = await fetch(n, { cache: 'no-cache' }); if (r.status === 404) return null; if (!r.ok) throw new Error('reseau'); return r[quoi](); };
  const mallette = async (a, mk) => {
    const buf = await lit('mallette.bin', 'arrayBuffer'); if (!buf) throw new Error('vide');
    const u = new Uint8Array(buf), ephemere = u.slice(0, 65), iv = u.slice(65, 77);
    const prive = await S.importKey('pkcs8', await ouvre(await fille(mk, RIEN, 'lecture'), a.lecture), P256, false, ['deriveBits']);
    const commun = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', ephemere, P256, false, []) }, prive, 256));
    const clair = await S.decrypt({ name: 'AES-GCM', iv }, await fille(commun, ephemere, 'mallette'), u.slice(77));
    return JSON.parse(await new Response(new Blob([clair]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  };
  const entre = async (a, id, mdp) => {
    let mk; try { mk = await maitresse(a, id, mdp); } catch (e) { throw new Error('refus'); }
    const m = await mallette(a, mk);
    window.ESPACE = { dossiers: await fille(mk, RIEN, 'dossiers') }; mk.fill(0);
    document.querySelectorAll('link[rel=stylesheet]').forEach((l) => l.remove());
    const css = document.createElement('style'); css.textContent = m.css; document.head.append(css);
    document.title = m.titre; document.body.innerHTML = m.corps;
    const s = document.createElement('script'), u = URL.createObjectURL(new Blob([m.js], { type: 'text/javascript' }));
    s.onload = () => URL.revokeObjectURL(u); s.src = u; document.body.append(s);
  };

  /* --- les écrans --- */
  const e = (nom, props, ...x) => { const n = document.createElement(nom); for (const [k, v] of Object.entries(props || {})) { if (v === undefined || v === false || v === null) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'checked') n.checked = true; else n.setAttribute(k, v === true ? '' : v); } n.append(...x.flat().filter((y) => y || y === 0)); return n; };
  const logo = () => { const n = e('div', { 'aria-hidden': 'true' }); n.innerHTML = '<svg viewBox="0 0 96 96" width="52" height="52"><g fill="none" stroke-width="7" stroke-linecap="round"><path d="M48 14A34 34 0 0 1 82 48" stroke="#22b3b2"/><path d="M82 48A34 34 0 0 1 48 82" stroke="#e1a31c"/><path d="M48 82A34 34 0 0 1 14 48" stroke="#d8432e"/><path d="M14 48A34 34 0 0 1 48 14" stroke="#b5367a"/></g><path d="M48 27v42M27 48h42" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/><circle cx="48" cy="48" r="9" fill="#fff"/></svg>'; return n; };
  const pose = (...x) => { z.replaceChildren(logo(), ...x.flat().filter(Boolean)); scrollTo(0, 0); };
  const champ = (nom, props) => { const i = e('input', { autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', required: true, ...props }); return { i, l: e('label', {}, nom, i) }; };
  const formulaire = (champs, bouton, fait) => {
    const err = e('p', { class: 'erreur', role: 'alert' }), b = e('button', { type: 'submit' }, bouton);
    const f = e('form', { novalidate: true, onsubmit: async (ev) => {
      ev.preventDefault(); if (b.disabled) return; err.textContent = ''; b.disabled = true; b.textContent = 'Un instant…';
      await new Promise((r) => setTimeout(r, 30));
      try { await fait(); } catch (x) { err.textContent = { refus: 'L’identifiant ou le mot de passe ne correspond pas.', reseau: 'Pas de réseau. Réessayez dans un instant.', vide: 'Votre accès est bon, mais la mallette n’est pas encore là.' }[x.message] || x.dit || 'Pas de réseau, ou navigateur trop ancien.'; b.disabled = false; b.textContent = bouton; }
    } }, champs, err, b);
    return f;
  };
  const dit = (t) => Object.assign(new Error('dit'), { dit: t });
  const solide = (id, a, b) => {
    if (id.trim().length < 3) throw dit('Choisissez un identifiant d’au moins trois caractères.');
    if (a !== b) throw dit('Les deux mots de passe sont différents.');
    if (a.length < 16 || new Set(a).size < 8) throw dit('Il faut au moins seize caractères variés : le mot de passe proposé par le téléphone, ou cinq mots sans lien entre eux.');
    const t = a.toLowerCase(); if ([id.trim().toLowerCase(), 'matthieu', 'integral', 'intégral', 'mallette', 'password', 'motdepasse', '123456', 'azerty', 'qwerty'].some((m) => t.includes(m))) throw dit('Ce mot de passe se devine trop facilement. Évitez votre nom, l’identifiant et les suites connues.');
  };
  const pomme = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installee = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  const connexion = (a) => {
    const id = champ('Identifiant', { type: 'text', name: 'username', autocomplete: 'username' }), mdp = champ('Mot de passe', { type: 'password', name: 'password', autocomplete: 'current-password' });
    pose(e('h1', {}, 'Espace privé'), pomme && !installee && e('div', { class: 'boite' }, e('p', {}, e('b', {}, 'D’abord, ajoutez cette page à l’écran d’accueil.'), ' Touchez Partager, puis « Sur l’écran d’accueil », et ouvrez-la toujours par son icône. Sinon, l’iPhone peut effacer les dossiers.')),
      formulaire([id.l, mdp.l], 'Entrer', () => entre(a, id.i.value, mdp.i.value)),
      e('button', { type: 'button', class: 'nu', onclick: () => oubli(a) }, 'Mot de passe oublié, ou à changer'));
  };
  const nouveaux = (n) => { const id = champ(n ? 'Nouvel identifiant, ou le même' : 'Identifiant', { type: 'text', name: 'username', autocomplete: 'username' }), a = champ(n ? 'Nouveau mot de passe' : 'Mot de passe', { type: 'password', name: 'password', autocomplete: 'new-password', passwordrules: 'minlength: 20; required: lower; required: upper; required: digit; allowed: [-];' }), b = champ('Le même, encore une fois', { type: 'password', name: 'password2', autocomplete: 'new-password' }); return { id, a, b, v: () => solide(id.i.value, a.i.value, b.i.value) }; };
  const transmettre = (texte) => { const t = e('textarea', { readonly: true, 'aria-label': 'Texte à transmettre', onfocus: (ev) => ev.target.select() }); t.value = texte; const b = e('button', { type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(texte); b.textContent = 'Copié'; } catch (x) { t.focus(); t.select(); b.textContent = document.execCommand('copy') ? 'Copié' : 'Sélectionné : faites « Copier »'; } } }, 'Copier le texte'); return [e('p', {}, 'Envoyez ce texte à la personne qui met le site à jour. Il ne contient ni l’identifiant, ni le mot de passe : seulement une serrure fermée.'), t, b]; };
  const creation = () => {
    const n = nouveaux();
    pose(e('h1', {}, 'Créer l’accès'), e('p', {}, 'Le plus simple et le plus sûr : accepter le mot de passe proposé par le téléphone. Il le retient, et le remplit avec Face ID.'),
      formulaire([n.id.l, n.a.l, n.b.l], 'Créer l’accès', async () => {
        n.v(); const r = await cree(n.id.i.value, n.a.i.value), suite = e('button', { type: 'button', disabled: true, onclick: () => pose(e('h1', {}, 'Dernière étape'), ...transmettre(r.texte)) }, 'Continuer');
        pose(e('h1', {}, 'La clé de secours'), e('p', {}, 'Elle ouvre l’espace si le mot de passe est perdu. Elle ne s’affichera plus, et personne ne peut la retrouver. Recopiez-la sur papier.'), e('div', { class: 'boite' }, e('div', { class: 'cle' }, r.secours)),
          e('label', { class: 'coche' }, e('input', { type: 'checkbox', onchange: (ev) => { suite.disabled = !ev.target.checked; } }), 'Je l’ai recopiée'), suite);
      }));
  };
  const oubli = (a) => {
    const id = champ('Identifiant actuel (inutile avec la clé de secours)', { type: 'text', autocomplete: 'off', required: false }), vieux = champ('Mot de passe actuel, ou clé de secours', { type: 'password', autocomplete: 'off' }), n = nouveaux(true);
    pose(e('h1', {}, 'Changer le mot de passe'), e('p', {}, 'Mot de passe oublié ? La clé de secours suffit. Les dossiers ne bougent pas.'),
      formulaire([id.l, vieux.l, n.id.l, n.a.l, n.b.l], 'Changer', async () => {
        n.v(); let mk; try { mk = await maitresse(a, id.i.value, vieux.i.value); } catch (x) { throw new Error('refus'); }
        const neuf = { ...a, ...(await enferme(mk, n.id.i.value, n.a.i.value)) }; mk.fill(0);
        const texte = await emballe(neuf); pose(e('h1', {}, 'Dernière étape'), ...transmettre(texte), e('p', {}, 'Le nouveau mot de passe marchera une fois ce texte mis en ligne. La clé de secours reste la même.'));
      }), e('button', { type: 'button', class: 'nu', onclick: () => connexion(a) }, 'Retour'));
  };

  (async () => {
    if (window.top !== window.self) return pose(e('h1', {}, 'Espace privé'), e('p', {}, 'Cette page s’ouvre seule, jamais à l’intérieur d’une autre.'));
    if (!S || !window.DecompressionStream || !window.indexedDB) return pose(e('h1', {}, 'Espace privé'), e('p', {}, 'Ce navigateur est trop ancien pour ouvrir cet espace.'));
    let a; try { a = await lit('acces.json', 'json'); } catch (x) { return pose(e('h1', {}, 'Espace privé'), e('p', {}, 'Pas de réseau.'), e('button', { type: 'button', onclick: () => location.reload() }, 'Réessayer')); }
    if (a) return connexion(a);
    if (location.hash === '#creer') return creation();
    pose(e('h1', {}, 'Espace privé'), e('p', {}, 'Cet espace n’est pas encore ouvert.')); addEventListener('hashchange', () => location.reload(), { once: true });
  })();
})();

/* Bilan intégral : les écrans. Tout reste dans le navigateur, sauf si la personne demande l'envoi. */
'use strict';
(function () {
  /* ------------------------------------------------------------------ À configurer */
  const CONFIG = {
    rdv: "rendez-vous.html?type=decouverte", plus: "accompagnement.html", accueil: "index.html", politique: "politique.html#bilan-integral", mentions: "mentions-legales.html", apps: "index.html#",
    photo: "assets/matthieu.jpg", logo: "assets/favicon.svg", pdf: ["assets/vendor/jspdf.umd.min.js", "assets/bilan/pdf.js"],
    adresse: "https://integralsoftware.fr/bilan-integral.html",
    siteReel: /(^|\.)integralsoftware\.fr$/,        /* ailleurs (aperçu, essais), rien n'est jamais envoyé */
  };
  const CLE = "bilan-integral-v1", PAUSE = 20;

  const Q = BILAN.q, R = BILAN.r, M = BILAN.moteur, I = BILAN.icones, C = BILAN.carte, mettre = M.mettre;
  /* Espaces insécables avant ? ! ; : » et après « */
  const typo = s => s.replace(/ ([?!;:»€])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
  (function passe(o) { for (const k in o) { if (typeof o[k] === "string") o[k] = typo(o[k]); else if (o[k] && typeof o[k] === "object") passe(o[k]); } })({ q: Q, r: R });

  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const h = s => typo(String(s == null ? "" : s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const DANS_APP = new URLSearchParams(location.search).get("src") === "app"; if (DANS_APP) document.documentElement.classList.add("dans-app");
  const PARTIES = ["cotes", "lignes", "voir", "ombre", "eveil"], COULEUR = { depart: "#eceefb", cotes: "#9ea6ff", lignes: "#f3c65a", voir: "#ffa27a", ombre: "#eb9fcb", eveil: "#6fe0dc", envie: "#eceefb" };

  /* ------------------------------------------------------------------ Mémoire */
  const neuf = () => ({ rep: { v: 1, graine: Math.floor(Math.random() * 1e9), debut: new Date().toISOString() }, ici: null, fini: null });
  let etat = (() => { try { const x = JSON.parse(localStorage.getItem(CLE)); return x && x.rep && x.rep.v === 1 ? x : neuf(); } catch (e) { return neuf(); } })();
  let lecture = false;   /* vrai quand on ouvre la carte reçue de quelqu'un : rien n'est gardé ni modifié */
  const garder = () => { if (lecture) return; try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* navigation privée : le bilan marche quand même */ } };
  const rep = () => etat.rep;

  /* ------------------------------------------------------------------ Cadre commun */
  const app = $("#bilan");
  const DUREE = { intro: 7, cote: 15, geste: 6, ligne: 12, mots: 15, deux: 15, "un-stade": 8, gens: 15, "suite-al": 9, tient: 11, "suite-at": 9, reflexe: 12, nuage: 9, choix: 7, respirer: 24, fois: 6, texte: 10, "pause-dur": 10 };
  function haut(E, n) {
    if (n == null) return `<header class="haut"><a class="marque" href="${CONFIG.accueil}"><img src="${CONFIG.logo}" alt="" width="30" height="30">Intégral Software</a></header>`;
    const fait = p => { const L = E.filter(e => e.partie === p), i = E.findIndex(e => e.partie === p); return L.length ? Math.max(0, Math.min(1, (n - i) / L.length)) : 0; };
    const s = E.slice(n).reduce((a, e) => a + (DUREE[e.type] || 8), 0), m = Math.max(1, Math.round(s / 60));
    return `<header class="haut"><button class="ret" data-ret aria-label="${Q.ui.retour}">${I.svg("retour")}</button><div class="avance" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(100 * n / E.length)}" aria-label="Avancement">${PARTIES.map(p => `<i><b style="width:${100 * fait(p)}%;background:${COULEUR[p]}"></b></i>`).join("")}</div><div class="temps">${s < 50 ? Q.ui.resteFin : mettre(Q.ui.reste, { m })}</div></header>`;
  }
  let deja = false;
  function montrer(partie, html, opt) {
    opt = opt || {}; document.body.dataset.p = partie; document.body.classList.toggle("res", !!opt.res); document.body.classList.toggle("sans-decor", /intro|pause|accueil|dur|geste/.test(opt.classe || "") || !!opt.res);
    app.innerHTML = (opt.haut || "") + `<main><div class="ecran ${opt.classe || ""}">${html}</div></main>` + (opt.pied || "");
    window.scrollTo(0, 0); const t = $("h1,h2", app); if (t && deja) { t.tabIndex = -1; t.focus({ preventScroll: true }); } deja = true;   /* au premier affichage, la page garde le focus normal du navigateur */
    const b = $("[data-ret]", app); if (b) b.onclick = retour;
  }
  /* Effacer demande deux touches : la première prévient, la seconde efface. */
  const enDeux = (b, sur, faire) => { b.onclick = () => { if (b.dataset.sur) return faire(); b.dataset.sur = 1; b.textContent = typo(sur); b.style.color = "#ffb3a8"; }; };
  const pied = () => `<footer class="pied"><span>© ${new Date().getFullYear()} Intégral Software, Matthieu Carrot</span><a href="${CONFIG.politique}">Confidentialité</a><a href="${CONFIG.mentions}">Mentions légales</a></footer>`;

  /* ------------------------------------------------------------------ Accueil */
  /* Une personne inventée, pour montrer à quoi ressemble la carte */
  const EXEMPLE = { graine: 3, sujet: "tra", energie: 2, cotes: [{ p: "ca", d: "je" }, { p: "ca", d: "nous" }, { p: "je", d: "cadre" }, { p: "cadre", d: "je" }], gestes: { je: 1, ca: 3, nous: 2, cadre: 2 },
    lignes: { rel: 2, cor: 3, cog: 3, bes: 1, est: 1, emo: 1, ide: 2, mor: 2, val: 2, psy: 1, spi: 2 }, merci: ["cog", "cor", "val"], souhait: ["bes", "emo"], vie: ["orange", "jaune"], trancher: ["orange", "vert"], avant: "ambre",
    herisse: ["turquoise"], al: { turquoise: { t: 1, v: 2 } }, tient: ["orange"], at: { orange: { m: 1, p: 2 } }, reflexe: ["act"], emotion: "peur", reproche: "paresse", eblouit: "calme", apres: "pas", vu: "pen", fois: { gro: 1, sub: 2, fri: 2, tem: 1, sil: 1, uni: 1 }, journees: 2, rdv: 1, envie: "cal" };
  function accueil() {
    const a = Q.accueil, enCours = etat.ici && !etat.fini;
    montrer("depart", `<div class="tete"><p class="sur">${h(a.sur)}</p><h1>${h(a.titre)}</h1><p class="texte">${h(a.texte)}</p>
      <button class="btn plein" data-go>${h(etat.fini ? a.revoir : enCours ? a.reprendre : a.bouton)}</button>
      ${etat.fini || enCours ? `<button class="lien" data-neuf>${h(etat.fini ? R.ui.refaire : a.recommencer)}</button>` : ""}
      <p class="note">${h(a.note)}</p></div>
      <div class="exemple"><h2>${h(a.exemple)}</h2><p>${h(a.exempleNote)}</p>${C.svg(M.analyser(EXEMPLE), { id: "ex", ombre: true, titre: a.exempleNote })}</div>
      <ol class="cinq" aria-label="${h(a.etapes)}">${PARTIES.map(p => `<li><div class="mini">${I.illus[p]()}</div><div><b>${h(Q.parties[p].nom)}</b><span>${h(Q.parties[p].court)}</span></div></li>`).join("")}</ol>`,
      { haut: haut(), classe: "accueil", pied: pied() });
    $("[data-go]").onclick = () => { if (etat.fini) return resultats(); if (!enCours) { etat.ici = "sujet"; garder(); } rendre(); };
    const n = $("[data-neuf]"); if (n) enDeux(n, etat.fini ? R.ui.refaireSur : a.recommencerSur, () => { etat = neuf(); etat.ici = "sujet"; garder(); rendre(); });
  }

  /* ------------------------------------------------------------------ Navigation */
  let verrou = false;
  function bouger(d) {
    const E = M.etapes(rep()), i = E.findIndex(e => e.id === etat.ici), n = i + d;
    if (n < 0) { etat.ici = null; return accueil(); }
    if (n >= E.length) return finir();
    etat.ici = E[n].id; garder(); rendre();
  }
  const suite = ms => { if (verrou) return; verrou = true; setTimeout(() => { const e = $(".ecran", app); if (e) e.classList.add("sort"); setTimeout(() => { verrou = false; bouger(1); }, 150); }, ms == null ? 240 : ms); };
  const retour = () => { if (!verrou) bouger(-1); };
  function finir() { etat.fini = new Date().toISOString(); etat.ici = null; garder(); resultats(true); }

  /* ------------------------------------------------------------------ Un écran */
  const r1 = (v, t, on, x) => `<button class="r${on ? " on" : ""}" data-v="${h(v)}" aria-pressed="${!!on}"${x || ""}>${t}</button>`;
  const pt = `<span class="pt"></span>`;
  function rendre() {
    const E = M.etapes(rep()); let n = E.findIndex(e => e.id === etat.ici); if (n < 0) { etat.ici = "sujet"; n = 0; }
    const e = E[n], f = ECRANS[e.type], opt = { haut: haut(E, n) };
    f(e, opt);
  }
  /* Une seule réponse : on touche, on passe. */
  function unique(zone, faire) { $$(".r", zone).forEach(b => b.onclick = () => { if (verrou) return; zone.classList.add("plein-choix"); $$(".r", zone).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); faire(b.dataset.v); garder(); suite(); }); }
  /* Plusieurs réponses, jusqu'à max. Si « juste », on passe dès que le compte y est. */
  function plusieurs(zone, max, liste, faire, juste) {
    const bouton = $("[data-ok]"), dire = () => { if (bouton) bouton.disabled = !liste.length; };
    $$(".r", zone).forEach(b => b.onclick = () => {
      if (verrou) return; const v = b.dataset.v, i = liste.indexOf(v);
      if (i >= 0) liste.splice(i, 1); else { if (liste.length >= max) { const x = liste.shift(), o = $$(".r", zone).find(y => y.dataset.v === x); if (o) { o.classList.remove("on"); o.setAttribute("aria-pressed", "false"); } } liste.push(v); }
      b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", i < 0); faire(liste.slice()); garder(); dire();
      if (juste && liste.length === max) { zone.classList.add("plein-choix"); suite(420); }
    });
    if (bouton) bouton.onclick = () => suite(0); dire();
  }
  const tete = (p, q, aide, sur) => `${sur ? `<p class="q-sur">${h(sur)}</p>` : ""}<h2 class="q">${h(q)}</h2>${aide ? `<p class="aide">${h(aide)}</p>` : ""}`;
  const stem = (q, sur) => `${sur ? `<p class="q-sur">${h(sur)}</p>` : ""}<p class="amorce">${h(q)}</p>`;
  const CHOIX = { sujet: ["depart", Q.depart.sujet, "sujet"], energie: ["depart", Q.depart.energie, "energie"], apres: ["ombre", Q.ombre.apres, "apres"], vu: ["eveil", Q.eveil.vu, "vu"], journees: ["eveil", Q.eveil.journees, "journees"], rdv: ["eveil", Q.eveil.rdv, "rdv"], envie: ["envie", Q.envie, "envie"] };
  const ordre = (L, sel) => M.melange(L.length, rep().graine + sel).map(i => L[i]);

  const ECRANS = {
    intro(e, o) {
      const p = Q.parties[e.partie];
      montrer(e.partie, `${I.illus[e.partie]()}<p class="num">${h(mettre(Q.ui.etape, { n: p.n }))}</p><h2>${h(p.nom)}</h2><p class="terme">${h(p.terme)}</p><p class="t">${h(p.intro)}</p><p class="c">${h(p.consigne)}</p><button class="btn plein" data-ok>${h(Q.ui.continuer)}</button>`, Object.assign(o, { classe: "intro" }));
      $("[data-ok]").onclick = () => suite(0);
    },
    choix(e, o) {
      const [p, q, cle] = CHOIX[e.id], num = typeof q.o[0] === "string" || q.o[0].v != null, v = rep()[cle];
      montrer(p, `${tete(p, q.q, q.aide || (e.id === "sujet" ? Q.depart.reponse : ""), e.partie === "envie" ? Q.parties.envie.nom : "")}<div class="rep">${q.o.map((x, i) => { const id = typeof x === "string" ? i : x.v != null ? x.v : x.id; return r1(id, pt + `<span>${h(typeof x === "string" ? x : x.t)}</span>`, String(v) === String(id)); }).join("")}</div>`, o);
      unique($(".rep"), x => { rep()[cle] = num ? +x : x; });
    },
    texte(e, o) {
      const q = Q.depart.question, v = rep().question || "";
      montrer("depart", `${tete("depart", q.q, q.aide)}<textarea class="champ" rows="3" maxlength="220" placeholder="${h(q.ex)}" aria-label="${h(q.q)}">${h(v)}</textarea><div class="bas-ecran"><button class="btn plein" data-ok>${h(Q.ui.continuer)}</button><button class="lien" data-non>${h(q.passer)}</button></div>`, o);
      const t = $(".champ"), b = $("[data-ok]"), voir = () => { b.disabled = !t.value.trim(); $("[data-non]").style.visibility = t.value.trim() ? "hidden" : ""; }; t.oninput = () => { rep().question = t.value.trim(); garder(); voir(); }; voir();
      b.onclick = () => suite(0); $("[data-non]").onclick = () => { rep().question = ""; garder(); suite(0); };
    },
    "pause-dur"(e, o) {
      const d = Q.depart.dur; montrer("depart", `<h2>${h(d.titre)}</h2>${d.texte.map(x => `<p>${h(x)}</p>`).join("")}<div class="btns"><button class="btn plein" data-ok>${h(d.oui)}</button><button class="btn creux" data-plus>${h(d.non)}</button></div>`, Object.assign(o, { classe: "dur" }));
      $("[data-ok]").onclick = () => suite(0); $("[data-plus]").onclick = () => { garder(); montrer("depart", `<h2>${h(d.garde)}</h2>`, { haut: haut(), classe: "dur" }); };
    },
    cote(e, o) {
      const s = Q.cotes.scenes[e.i], K = M.COTES.map((_, j) => M.COTES[(j + e.i) % 4]); rep().cotes = rep().cotes || []; let x = Object.assign({}, rep().cotes[e.i]);
      montrer("cotes", `${tete("cotes", s.q, "", "")}<p class="aide" data-dire aria-live="polite"></p><div class="rep grille choix2">${K.map(k => `<button class="r" data-v="${k}"><span>${h(s.o[k])}</span><span class="rang"></span></button>`).join("")}</div>`, o);
      const zone = $(".rep"), dire = $("[data-dire]");
      const peindre = () => { dire.textContent = x.p ? Q.ui.enDernier : Q.ui.enPremier; $$(".r", zone).forEach(b => { const k = b.dataset.v; b.classList.toggle("on", k === x.p || k === x.d); b.classList.toggle("der", k === x.d); $(".rang", b).textContent = k === x.p ? Q.ui.premier : k === x.d ? Q.ui.dernier : ""; b.setAttribute("aria-pressed", k === x.p || k === x.d); }); };
      if (x.p && x.d) x = { p: x.p, d: x.d }; peindre();
      $$(".r", zone).forEach(b => b.onclick = () => { if (verrou) return; const k = b.dataset.v; if (x.p && x.d) x = {}; if (!x.p) x = { p: k }; else if (x.p === k) x = {}; else x.d = k; peindre(); if (x.p && x.d) { rep().cotes[e.i] = x; garder(); suite(420); } });
    },
    geste(e, o) {
      const g = Q.cotes.gestes, [t, aide] = g.o[e.k], K = M.COTES; rep().gestes = rep().gestes || {};
      const roue = () => `<svg class="roue4" viewBox="-100 -100 200 200" aria-hidden="true">${K.map(k => { const [c, a, b] = C.COTES[k], v = rep().gestes[k], r = v == null ? 30 : v < 0 ? 30 : 42 + v * 15, ici = k === e.k; const [x, y] = I.pol(56, (a + b) / 2); return `<path d="${I.secteur(26, 90, a + 3, b - 3)}" fill="${c}" opacity="${ici ? .34 : .14}"/>${v != null && v >= 0 ? `<path class="plein4" d="${I.secteur(26, r, a + 3, b - 3)}" fill="${c}"/>` : ""}<g transform="translate(${x - 12} ${y - 12})" style="color:#fff" opacity="${ici ? 1 : .55}">${I.svg(k)}</g>`; }).join("")}<circle r="13" fill="#e8e9f7"/></svg>`;
      montrer("cotes", `${roue()}${stem(g.q, e.k === "je" ? g.titre : "")}<h2 class="q">${h(t)}</h2>${aide ? `<p class="aide">${h(aide)}</p>` : ""}<div class="rep">${g.echelle.map((x, i) => r1(i, pt + `<span>${h(x)}</span>`, rep().gestes[e.k] === i)).join("")}</div><button class="lien" data-non>${h(Q.ui.impossible)}</button>`, Object.assign(o, { classe: "geste" }));
      const fixer = v => { rep().gestes[e.k] = v; const z = $(".roue4"); z.outerHTML = roue(); };
      unique($(".rep"), v => fixer(+v)); $("[data-non]").onclick = () => { if (verrou) return; fixer(-1); garder(); suite(0); };
    },
    ligne(e, o) {
      const s = Q.lignes.scenes[e.k], L = M.melange(4, rep().graine + 31 * e.i); rep().lignes = rep().lignes || {};
      montrer("lignes", `<div class="onze" aria-hidden="true">${Q.lignes.ordre.map((k, i) => `<i style="${i < e.i ? "background:" + Q.lignes.noms[k].c : i === e.i ? "background:rgba(255,255,255,.45)" : ""}"></i>`).join("")}</div>${tete("lignes", s.q)}<div class="rep" style="--k:${Q.lignes.noms[e.k].c}">${L.map(i => r1(i, pt + `<span>${h(s.o[i])}</span>`, rep().lignes[e.k] === i)).join("")}</div><button class="lien" data-non>${h(Q.ui.nonConcerne)}</button>`, o);
      unique($(".rep"), v => { rep().lignes[e.k] = +v; }); $("[data-non]").onclick = () => { if (verrou) return; rep().lignes[e.k] = -1; garder(); suite(0); };
    },
    mots(e, o) {
      const q = Q.lignes[e.id], L = (rep()[e.id] || []).slice();
      montrer("lignes", `${tete("lignes", q.q, Q.ui.choixTroisMax, q.titre)}<div class="nuage">${ordre(Object.keys(q.o), e.id === "merci" ? 501 : 502).map(k => r1(k, h(q.o[k]), L.includes(k), ` style="--k:${Q.lignes.noms[k].c}"`)).join("")}</div><div class="bas-ecran colle"><button class="btn plein" data-ok>${h(Q.ui.valider)}</button><button class="lien" data-non>${h(Q.ui.aucun)}</button></div>`, o);
      plusieurs($(".nuage"), 3, L, x => { rep()[e.id] = x; }); $("[data-non]").onclick = () => { rep()[e.id] = []; garder(); suite(0); };
    },
    deux(e, o) {
      const q = Q.stades[e.id], L = (rep()[e.id] || []).slice();
      montrer("voir", `${tete("voir", q.q, Q.ui.choixDeux)}<div class="rep">${ordre(M.STADES, e.id === "vie" ? 601 : 602).map(k => r1(k, pt + `<span>${h(q.o[k])}</span>`, L.includes(k), ` style="--k:${Q.stades.noms[k].c}"`)).join("")}</div>`, o);
      plusieurs($(".rep"), 2, L, x => { rep()[e.id] = x; }, true);
    },
    "un-stade"(e, o) {
      montrer("voir", `${tete("voir", Q.stades.avant.q, Q.ui.choixUn)}<div class="rep">${ordre(M.STADES, 601).map(k => r1(k, pt + `<span>${h(Q.stades.vie.o[k])}</span>`, rep().avant === k, ` style="--k:${Q.stades.noms[k].c}"`)).join("")}</div>`, o);
      unique($(".rep"), v => { rep().avant = v; });
    },
    gens(e, o) {
      const q = Q.stades.herisse, L = (rep().herisse || []).slice();
      montrer("voir", `${tete("voir", q.q, q.debut + " " + Q.ui.choixTroisMax, q.titre)}<div class="rep grille">${ordre(M.STADES, 603).map(k => r1(k, I.svg(k) + `<span>${h(q.o[k])}</span>`, L.includes(k), ` style="--k:${Q.stades.noms[k].c}"`)).join("")}</div><div class="bas-ecran colle"><button class="btn plein" data-ok>${h(Q.ui.valider)}</button><button class="lien" data-non>${h(q.aucun)}</button></div>`, o);
      plusieurs($(".rep"), 3, L, x => { rep().herisse = x; }); $("[data-non]").onclick = () => { rep().herisse = []; garder(); suite(0); };
    },
    tient(e, o) {
      const q = Q.stades.tient, L = (rep().tient || []).slice();
      montrer("voir", `${tete("voir", q.q, Q.ui.choixDeuxMax, q.titre)}<div class="nuage">${ordre(M.STADES, 604).map(k => r1(k, h(q.o[k]), L.includes(k), ` style="--k:${Q.stades.noms[k].c}"`)).join("")}</div><div class="bas-ecran colle"><button class="btn plein" data-ok>${h(Q.ui.valider)}</button><button class="lien" data-non>${h(q.aucun)}</button></div>`, o);
      plusieurs($(".nuage"), 2, L, x => { rep().tient = x; }); $("[data-non]").onclick = () => { rep().tient = []; garder(); suite(0); };
    },
    "suite-al"(e, o) { const q = Q.stades.herisse; duo(e, o, "al", M.maj(M.gens(e.k)), [["t", q.reste.q, "", q.reste.o], ["v", q.vous.q + " " + q.vous.o[e.k], "", q.vous.e]], e.k); },
    "suite-at"(e, o) { const q = Q.stades.tient; duo(e, o, "at", M.maj(q.o[e.k]), [["m", q.manque.q, "", q.manque.o], ["p", q.prix.q, q.prix.aide, q.prix.o]], e.k, true); },
    reflexe(e, o) {
      const q = Q.ombre.geste, L = (rep().reflexe || []).slice();
      montrer("ombre", `${tete("ombre", q.q, Q.ui.choixDeuxMax)}<div class="rep grille">${q.o.map(x => r1(x.id, I.svg(x.id) + `<span>${h(x.t)}</span>`, L.includes(x.id))).join("")}</div><div class="bas-ecran colle"><button class="btn plein" data-ok>${h(Q.ui.valider)}</button></div>`, o);
      plusieurs($(".rep"), 2, L, x => { rep().reflexe = x; });
    },
    nuage(e, o) {
      const q = Q.ombre[e.id]; montrer("ombre", `${tete("ombre", q.q, q.aide)}<div class="nuage">${q.o.map(x => r1(x.id, h(x.t), rep()[e.id] === x.id)).join("")}</div>`, o);
      unique($(".nuage"), v => { rep()[e.id] = v; });
    },
    respirer(e, o) {
      const p = Q.eveil.pause; montrer("eveil", `<h2>${h(p.titre)}</h2><p class="texte">${h(p.texte)}</p><div class="cercle"><svg viewBox="0 0 106 106" aria-hidden="true"><circle cx="53" cy="53" r="50"/></svg><span class="sph"></span></div><button class="btn plein" data-ok>${h(p.bouton)}</button><button class="lien" data-non>${h(p.passer)}</button>`, Object.assign(o, { classe: "pause" }));
      let fin = null; $("[data-ok]").onclick = () => { $(".cercle").classList.add("va"); $(".pause").classList.add("calme"); if (rep().vu === "saut") delete rep().vu; fin = setTimeout(() => { if (etat.ici === "pause") { const l = $("[data-non]"); if (l) l.textContent = p.fin; suite(500); } }, PAUSE * 1000); };
      $("[data-non]").onclick = () => { clearTimeout(fin); rep().vu = "saut"; garder(); suite(0); };
    },
    fois(e, o) {
      const q = Q.eveil.fois, x = q.o[e.i], v = (rep().fois || {})[e.k]; rep().fois = rep().fois || {};
      montrer("eveil", `${stem(q.q)}<h2 class="q">${h(x.t)}</h2><div class="rep deux2">${[3, 2, 1, 0].map(i => r1(i, h(q.echelle[i]), v === i)).join("")}</div>`, o);
      unique($(".rep"), y => { rep().fois[e.k] = +y; });
    },
  };
  /* Deux petites questions sur un même écran (allergie ou attachement) */
  function duo(e, o, cle, titre, Qs, k, besoin) {
    rep()[cle] = rep()[cle] || {}; const x = rep()[cle][k] = Object.assign({}, rep()[cle][k]), c = Q.stades.noms[k].c;
    montrer("voir", `<h2 class="perso" style="--k:${c};font-size:inherit;letter-spacing:0">${I.svg(k)}<p>${h(titre)}</p></h2>${Qs.map(([id, q, aide, L]) => `<div class="duo" data-q="${id}"><h3>${h(q)}</h3>${aide ? `<p class="aide">${h(aide)}</p>` : ""}<div class="trois" style="--k:${c}">${L.map((t, i) => r1(i, h(t), x[id] === i)).join("")}</div></div>`).join("")}`, o);
    $$(".duo").forEach(z => $$(".r", z).forEach(b => b.onclick = () => { if (verrou) return; $$(".r", z).forEach(y => { y.classList.toggle("on", y === b); y.setAttribute("aria-pressed", y === b); }); x[z.dataset.q] = +b.dataset.v; garder(); if (Qs.every(([id]) => x[id] != null)) suite(380); }));
  }

  /* ================================================================== La page de résultats */
  const LEGENDE = [
    [`<svg viewBox="-12 -12 24 24"><circle r="10" fill="none" stroke="#9ea6ff" stroke-width="2"/><circle r="4.500" fill="#fff"/></svg>`, "Au centre : votre présence"],
    [`<svg viewBox="-12 -12 24 24"><path d="M-1.500 -1.500V-10A10 10 0 0 0 -10 -1.500z" fill="#b5367a"/><path d="M1.500 -1.500V-10A10 10 0 0 1 10 -1.500z" fill="#22b3b2"/><path d="M-1.500 1.500V10A10 10 0 0 1 -10 1.500z" fill="#d8432e"/><path d="M1.500 1.500V10A10 10 0 0 0 10 1.500z" fill="#e1a31c"/></svg>`, "Autour : vos quatre côtés"],
    [`<svg viewBox="0 0 24 24"><path d="M9 21 5 4a20 20 0 0 1 14 0l-4 17z" fill="#f3c65a"/></svg>`, "Les pétales : vos onze capacités"],
    [`<svg viewBox="0 0 24 24"><path d="M2 15A14 14 0 0 1 22 15" fill="none" stroke="#45a957" stroke-width="6"/></svg>`, "Le bord : vos façons de voir"],
    [`<svg viewBox="0 0 24 24"><path d="M2 8h20v8H2zM5 16l4-8M10 16l4-8M15 16l4-8" fill="none" stroke="#d8432e" stroke-width="1.800"/></svg>`, "Rayé : une allergie"],
    [`<svg viewBox="-12 -12 24 24"><circle r="9" fill="#141735" stroke="#fff" stroke-width="2"/><circle r="4.500" fill="#ee7a24"/></svg>`, "Un nœud : un attachement"],
  ];
  const POINT = { cotes: "#9ea6ff", lignes: "#f3c65a", voir: "#ffa27a", ombre: "#eb9fcb", eveil: "#6fe0dc", envie: "#eceefb" };
  const pas = t => `<div class="pas">${I.svg("coche")}<span><strong>${h(R.ui.pas)}.</strong> ${h(t)}</span></div>`;
  const cite = L => (L || []).filter(Boolean).map(t => `<p class="cite">${h(t)}</p>`).join("");
  const nets = L => L.filter(y => y.type === "nette" || y.type === "possible");

  /* Ce que dit chaque zone de la carte quand on la touche */
  function zone(x, id) {
    const [g, k] = id.split(":"), r = rep();
    if (g === "l") { const o = x.lignes.o[k], n = Q.lignes.noms[k]; return [`${n.nom} : ${o.niveau == null ? R.lignes.sansReponse.toLowerCase() : R.lignes.niveaux[o.niveau]}`, o.s != null ? M.citeLigne(k, o.s) : ""]; }
    if (g === "c") { const o = x.cotes.o[k], n = Q.cotes.noms[k]; return [n.nom, [x.cotes.premier === k ? "C’est le côté qui vous vient en premier." : x.cotes.dernier === k ? "C’est le côté qui vous vient en dernier." : "", o.geste < 0 ? "Impossible en ce moment, dans vos journées." : "Dans vos journées, ces quatre semaines : " + M.min(Q.cotes.gestes.echelle[o.geste]) + "."].filter(Boolean).join(" ")]; }
    if (g === "s") { const n = Q.stades.noms[k], f = R.stades.familier[k], a = nets(x.stades.al).find(y => y.k === k), b = nets(x.stades.at).find(y => y.k === k); return [`${n.nom} (${n.terme})`, [f[0], x.stades.compte[k] ? "Cette façon de voir vous ressemble." : "", a ? M.titreAl(a) + "." : "", b ? M.titreAt(b) + "." : ""].filter(Boolean).join(" ")]; }
    if (g === "o") return ["L’ombre", R.ombre.apres[r.apres]];
    return ["Votre présence", R.eveil.cas[x.eveil.cas][0]];
  }

  function parties(x) {
    const r = rep(), N = Q.cotes.noms, LN = Q.lignes.noms, SN = Q.stades.noms, out = [], dur = x.dur, P = t => dur ? "" : pas(t);
    const bloc = (p, resume, corps) => out.push(`<details class="p" data-partie="${p}"><summary>${I.illus[p]()}<div><b>${h(Q.parties[p].nom)}</b><span>${h(resume)}</span></div>${I.svg("bas")}</summary><div class="corps">${corps}</div></details>`);
    /* 1 */
    { const c = x.cotes, a = k => N[k].a, res = c.premier && c.dernier ? mettre(R.cotes.phrase, { p: a(c.premier), d: a(c.dernier) }) : c.premier ? mettre(R.cotes.phraseUn, { p: a(c.premier) }) : c.dernier ? mettre(R.cotes.phraseDer, { d: a(c.dernier) }) : R.cotes.equilibre;
      const rang = k => c.o[k].regard >= 2 ? "vient vite" : c.o[k].regard <= -2 ? "vient tard" : "entre les deux";
      let t = `<div class="barres">${M.COTES.map(k => `<div class="barre" style="--k:${C.COTES[k][0]};grid-template-columns:128px 1fr auto"><span>${h(N[k].nom)}</span><span class="v"><i style="width:${Math.round(100 * Math.max(.06, c.o[k].niveau))}%"></i></span><small>${rang(k)}</small></div>`).join("")}</div>`;
      if (c.premier) t += `<h4 class="app">${h(R.ui.appui)} : ${h(M.min(N[c.premier].nom))}</h4><p>${h(R.cotes[c.premier].premier)} ${h(c.o[c.premier].geste >= 2 ? R.cotes.nourri : c.o[c.premier].geste >= 0 && c.o[c.premier].geste <= 1 ? R.cotes.rare : "")}</p>`;
      if (c.dernier) t += `<h4 class="nou">${h(R.ui.nourrir)} : ${h(M.min(N[c.dernier].nom))}</h4><p>${h(R.cotes[c.dernier].dernier)} ${h(c.o[c.dernier].geste < 0 ? R.cotes.impossible : "")}</p>${P(R.cotes[c.dernier].pas)}`;
      if (!c.premier && !c.dernier) t += `<h4 class="app">${h(R.ui.appui)}</h4><p>${h(R.cotes.equilibre)}</p>`;
      bloc("cotes", res, t); }
    /* 2 */
    { const l = x.lignes, L = M.LIGNES.slice().sort((a, b) => (l.o[b].v == null ? -1 : l.o[b].v) - (l.o[a].v == null ? -1 : l.o[a].v)), nom = k => LN[k].nom;
      const res = [l.hautes.length ? "Ce qui porte : " + l.hautes.map(nom).join(", ").toLowerCase() + "." : "", l.basses.length ? "Ce qui attend : " + l.basses.map(nom).join(", ").toLowerCase() + "." : ""].filter(Boolean).join(" ");
      let t = `<div class="barres">${L.map(k => `<div class="barre" style="--k:${LN[k].c}"><span>${h(nom(k))}</span><span class="v"><i style="width:${l.o[k].v == null ? 0 : Math.round(100 * Math.max(.08, (l.o[k].v + .5) / 4))}%"></i></span><small>${h(l.o[k].niveau == null ? "sans réponse" : R.lignes.niveaux[l.o[k].niveau])}</small></div>`).join("")}</div>`;
      if (l.hautes.length) t += `<h4 class="app">${h(R.ui.appui)}</h4>` + l.hautes.map(k => `<div class="item" style="--k:${LN[k].c}"><b><i></i>${h(nom(k))}</b><p>${h(R.lignes.haut[k])}</p>${cite([M.citeLigne(k, l.o[k].s), l.o[k].m ? mettre(R.indices.m, { x: Q.lignes.merci.o[k] }) : ""])}</div>`).join("");
      t += `<h4 class="nou">${h(R.ui.nourrir)}</h4>` + (l.basses.length ? (l.nBasses > 5 ? `<p>${h(R.lignes.beaucoup)}</p>` : "") + l.basses.map(k => `<div class="item" style="--k:${LN[k].c}"><b><i></i>${h(nom(k))}</b><p>${h(R.lignes.bas[k][0])} ${h(mettre(R.lignes.quand, { x: R.lignes.bas[k][1] }))}</p>${cite([M.citeLigne(k, l.o[k].s), l.o[k].w ? mettre(R.indices.s, { x: Q.lignes.souhait.o[k] }) : ""])}${P(R.lignes.geste[k])}</div>`).join("") : `<p>${h(R.lignes.aucuneBasse)}</p>`);
      bloc("lignes", res || R.lignes.aucuneBasse, t); }
    /* 3 */
    { const s = x.stades, al = nets(s.al), at = nets(s.at), res = [s.familiers.slice(0, 2).map(k => "« " + SN[k].nom + " »").join(" et "), al.length ? M.min(M.titreAl(al[0])) : "", at.length ? M.min(M.titreAt(at[0])) : ""].filter(Boolean).map(M.maj).join(". ") + ".";
      let t = `<h4 class="app">Ce qui vous ressemble</h4><div class="puces">${s.tous.map(k => `<span style="--k:${SN[k].c}">${h(SN[k].nom)}</span>`).join("")}</div>` + s.familiers.slice(0, 2).map(k => `<div class="item" style="--k:${SN[k].c}"><b><i></i>${h(SN[k].nom)} (${h(SN[k].terme)})</b><p>${h(R.stades.familier[k][0])} ${h(mettre(R.stades.sert, { x: R.stades.familier[k][1], y: R.stades.familier[k][2] }))}</p></div>`).join("");
      if (s.avant) t += `<p>${h(s.bouge ? mettre(R.stades.mouvement, { a: Q.stades.vie.o[s.avant], b: Q.stades.vie.o[r.vie[0]] }) : mettre(R.stades.stable, { a: Q.stades.vie.o[s.avant] }))}</p>`;
      t += `<p class="def">${h(R.stades.pasUnNiveau)}</p><h4 class="nou">Ce qui vous hérisse</h4><p class="def" style="margin-top:0">${h(R.stades.allergie)}</p>` + (s.al.length ? s.al.map(y => `<div class="item" style="--k:${SN[y.k].c}"><b><i></i>${h(M.titreAl(y) || "« " + SN[y.k].nom + " » : rien de particulier")}</b><p>${h(M.phraseAl(y))}</p>${y.type === "nette" || y.type === "possible" ? `<p>${h(mettre(R.stades.alReprendre, { x: R.stades.al[y.k][1] }))}</p>` + P(R.stades.al[y.k][2]) : ""}</div>`).join("") : `<p>${h(R.stades.aucuneAl)}</p>`);
      t += `<h4 class="nou">Ce qui vous tient</h4><p class="def" style="margin-top:0">${h(R.stades.attache)}</p>` + (s.at.length ? s.at.map(y => `<div class="item" style="--k:${SN[y.k].c}"><b><i></i>${h(M.titreAt(y) || "« " + SN[y.k].nom + " » : un goût, sans plus")}</b><p>${h(M.phraseAt(y))}</p>${y.type === "nette" || y.type === "possible" ? P(R.stades.at[y.k][1]) : ""}</div>`).join("") : `<p>${h(R.stades.aucunAt)}</p>`);
      bloc("voir", M.maj(res), t); }
    /* 4 */
    { const O = R.ombre, e = r.emotion, g = (r.reflexe || []).map(k => `<p>${h(k === "res" ? mettre(O.gesteRes, { A: O.geste[k][0], b: O.geste[k][1] }) : mettre(O.gestePhrase, { A: O.geste[k][0], b: O.geste[k][1], c: O.geste[k][2] }))}</p>`).join("");
      let t = `<h4>Votre premier mouvement</h4>${g}<h4>L’émotion que vous montrez le moins</h4><p>${h(O.emotion[e])}</p>`;
      if (r.reproche) t += `<h4>Le reproche qui pique</h4><p>${h(mettre(O.reprochePhrase, { a: O.reproche[r.reproche][0], b: O.reproche[r.reproche][1] }))}</p>`;
      if (r.eblouit && r.eblouit !== "aucun") t += `<h4>Ce qui vous éblouit</h4><p>${h(mettre(O.eblouitPhrase, { a: O.eblouit[r.eblouit] }))}</p>`;
      t += `<h4 class="${r.apres === "rev" ? "app" : "nou"}">${h(O.investi[r.apres])}</h4><p>${h(O.apres[r.apres])}</p>${P(O.pas[r.apres])}`;
      bloc("ombre", O.investi[r.apres] + (e !== "aucune" ? " ; émotion la moins montrée : " + M.min(M.texte(Q.ombre.emotion.o, e)) : ""), t); }
    /* 5 */
    { const E = R.eveil, v = x.eveil, c = { gro: "#b9db6b", sub: "#9ea6ff", tem: "#eceefb", uni: "#6fe0dc" };
      bloc("eveil", E.cas[v.cas][0].split(". ")[0].replace(/\.?$/, "."), `<div class="barres">${Object.keys(E.portes).map(k => `<div class="barre" style="--k:${c[k]};grid-template-columns:minmax(118px,1.200fr) 1fr auto"><span>${h(E.portes[k].nom)}</span><span class="v"><i style="width:${[6, 36, 68, 100][v[k]]}%"></i></span><small>${h(E.niveaux[v[k]])}</small></div>`).join("")}</div><p style="margin-top:16px">${h(E.cas[v.cas][0])}</p>${v.vu ? cite([E.pause[v.vu]]) : ""}${P(E.cas[v.cas][1])}<p class="def">${h(E.passager)}</p>`); }
    return out.join("");
  }

  function leFil(x) {
    if (!x.fil) return `<div class="fil"><h3 class="s">${h(R.ui.filAucunTitre)}</h3><p class="gros">${h(R.ui.filAucun)}</p></div>`;
    const f = R.fils[x.fil.id], n = x.fil.total;
    return `<div class="fil"><h3 class="s">${h(f.titre)}</h3><p class="gros">${h(f.texte)}</p><p class="force">${h(mettre(n > x.fil.indices.length ? "{n} indices, dans {p} parties du bilan. Voici les plus parlants." : "{n} indices, dans {p} parties du bilan.", { n, p: x.fil.parties }))} ${x.fil.net ? "" : h(R.ui.filPrudence)}</p>
      <h4>${h(R.ui.filMontre)}</h4><ul class="preuves">${x.fil.indices.map(i => `<li style="--k:${POINT[i.partie]}"><i></i><span>${h(i.t)}</span></li>`).join("")}</ul>
      ${x.fil.contre.length ? `<h4>${h(R.ui.filContre)}</h4><ul class="preuves non">${x.fil.contre.map(i => `<li><i></i><span>${h(i.t)}</span></li>`).join("")}</ul>` : ""}
      <div class="face"><div><h4>${h(R.ui.filRaison)}</h4><p>${h(f.raison)}</p></div><div><h4>${h(R.ui.filPrix)}</h4><p>${h(f.prix)}</p></div></div>
      <div class="parle"><p class="q">${h(R.ui.filParle)}</p><div class="trois">${[["oui", R.ui.filOui], ["moitie", R.ui.filMoitie], ["non", R.ui.filNon]].map(([v, t]) => r1(v, h(t), rep().fil === v)).join("")}</div><p class="merci" aria-live="polite">${rep().fil ? h(R.ui.filMerci[rep().fil]) : ""}</p></div></div>
      ${x.second ? `<div class="autre"><small>${h(R.ui.filAutre)}</small><b>${h(R.fils[x.second.id].titre)}</b><p>${h(R.fils[x.second.id].texte)}</p></div>` : ""}`;
  }

  function resultats(neuve) {
    const r = rep(), x = M.analyser(r), u = R.ui, d = leJour(etat.fini);
    const elem = L => L.map(a => `<li><b>${h(a.titre)}</b><p>${h(a.t)}</p></li>`).join("");
    const a = x.app && R.apps[x.app];
    montrer("envie", `
      ${lecture ? `<p class="recue">${h(u.recue)}</p>` : ""}<h1>${h(lecture ? u.titreRecue : u.titre)}</h1><p class="date">${h(mettre(u.date, { d }))}</p>
      ${C.svg(x, { anime: !!neuve, zones: true, ombre: true, titre: "Votre carte : vos quatre côtés, vos onze capacités, vos façons de voir, votre présence" })}
      <div class="lire" aria-live="polite">${h(u.lecture)}</div>
      <div class="legende">${LEGENDE.map(([s, t]) => `<span>${s}${h(t)}</span>`).join("")}</div>

      <section class="b"><h2>${h(u.bref)}</h2><div class="bref"><div class="bloc porte"><h3>${h(u.porte)}</h3><ul>${elem(x.appuis)}</ul></div><div class="bloc attend"><h3>${h(u.attend)}</h3><ul>${x.attend.length ? elem(x.attend) : `<li><p>${h(R.lignes.aucuneBasse)}</p></li>`}</ul></div></div></section>

      <section class="b"><h2>${h(u.fil)}</h2>${leFil(x)}</section>

      <div class="emporter">${r.question ? `<p class="vous">${h(u.votreQuestion)}<b>${h(r.question)}</b></p>` : ""}<small>${h(u.questionTitre)}</small><p class="g">${h(x.question)}</p></div>

      <section class="b"><h2>${h(u.parties)}</h2>${parties(x)}</section>

      ${x.tensions.length ? `<section class="b"><h2>${h(u.tensions)}</h2><p class="sous">${h(u.tensionsTexte)}</p>${x.tensions.map(t => `<p class="frotte">${h(t.t)}</p>`).join("")}</section>` : ""}

      <section class="b"><h2>${h(u.pistes)}</h2><p class="sous">${h(u.pistesTexte)}</p>
        ${x.pistes.map((p, i) => { const o = R.outils[p.outil]; return `<article class="piste"><span class="n">${i + 1}</span><h3 class="s">${h(o.nom)}</h3><p class="po">${h(p.pourquoi)}</p><p class="co">${h(o.x)}</p><p class="em"><b>${h(u.emporter)} :</b> ${h(o.pars)}.</p>${o.note ? `<p class="no">${h(o.note)}</p>` : ""}</article>`; }).join("")}
        ${lecture ? "" : rdv(x)}</section>

      <section class="b"><h2>${h(u.semaine)}</h2><div class="bloc" style="margin-top:18px"><p style="font-size:17.5px">${h(x.pas)}</p></div>
        ${a ? `<div class="apps">${I.svg("fleche")}<p>${h(u.app)} : <a href="${CONFIG.apps + a.ancre}">${h(a.nom)}</a>. ${h(a.x)}</p></div>` : ""}</section>

      <section class="b garder"><h2>${h(R.garder.titre)}</h2><p class="sous">${h(R.garder.texte)}</p><button class="btn plein" data-pdf>${I.svg("pdf")}<span>${h(R.garder.bouton)}</span></button><p class="erreur" data-pdf-dire aria-live="polite"></p>
        ${lecture ? "" : `<div class="bloc"><h3 class="s" style="font-size:22px">${h(R.garder.envoyer)}</h3><p style="color:var(--doux);margin-top:4px">${h(x.dur ? R.garder.envoyerDur : R.garder.envoyerTexte)}</p><div data-envoi><button class="btn creux" data-ouvrir style="margin-top:16px">${I.svg("envoi")}<span>${h(R.garder.envoyer)}</span></button></div></div>`}</section>

      <section class="b sait"><details class="p" style="margin-top:0"><summary><div><b>${h(R.limites.titre)}</b></div>${I.svg("bas")}</summary><div class="corps">${R.limites.texte.map(t => `<p>${h(t)}</p>`).join("")}</div></details>
        ${lecture ? "" : `<button class="lien" data-neuf style="margin-top:26px">${h(u.refaire)}</button><p class="note" style="margin-top:0">${h(u.refaireTexte)}</p>`}</section>`,
      { haut: haut(), res: true, pied: pied() });

    $$("[data-zone]").forEach(z => z.addEventListener("click", () => { $$(".zone.on").forEach(y => y.classList.remove("on")); z.classList.add("on"); const [t, s] = zone(x, z.dataset.zone); $(".lire").innerHTML = `<b>${h(t)}</b>${h(s)}`; }));
    const pa = $(".parle"); if (pa && !lecture) $$(".r", pa).forEach(b => b.onclick = () => { r.fil = b.dataset.v; garder(); $$(".r", pa).forEach(y => { y.classList.toggle("on", y === b); y.setAttribute("aria-pressed", y === b); }); $(".merci", pa).textContent = R.ui.filMerci[r.fil]; });
    $("[data-pdf]").onclick = telecharger; if (lecture) return;
    enDeux($("[data-neuf]"), u.refaireSur, () => { etat = neuf(); garder(); accueil(); }); $("[data-ouvrir]").onclick = () => formulaire(x);
    const av = $("[data-avant]"); if (av) av.onclick = () => { const o = $("[data-ouvrir]"); if (o) formulaire(x); $("[data-envoi]").closest(".bloc").scrollIntoView({ block: "start" }); };
  }

  const leJour = t => new Date(t || Date.now()).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 /, "1er ");

  function rdv(x) {
    const v = R.rdv; if (x.dur) return `<div class="rdv calme"><p style="margin-top:0">${h(v.dur)}</p></div>`;
    return `<div class="rdv"><h2>${h(v.titre)}</h2><p>${h(v.texte)}</p><a class="btn" href="${CONFIG.rdv}">${h(v.bouton)}</a><p class="fin">${h(v.fin)}</p><button class="lien" data-avant>${h(v.avant)}</button>
      <div class="lui"><img src="${CONFIG.photo}" alt="" width="62" height="62"><div><b>${h(v.qui)}</b><span>${h(v.role)}</span></div></div><blockquote>${h(v.citation)}<cite>${h(v.source)}</cite></blockquote><a class="pl" href="${CONFIG.plus}">${h(v.plus)}</a></div>`;
  }

  /* ------------------------------------------------------------------ PDF */
  const charger = src => new Promise((ok, non) => { if ($(`script[src="${src}"]`)) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); non(new Error(src)); }; document.head.appendChild(s); });
  async function telecharger() {
    const b = $("[data-pdf]"), t = $("span", b), dire = $("[data-pdf-dire]"), avant = t.textContent; b.disabled = true; t.textContent = R.garder.attente; dire.textContent = "";
    try { for (const s of CONFIG.pdf) await charger(s); await BILAN.pdf.faire(rep(), M.analyser(rep()), etat.fini); dire.textContent = R.garder.pret; dire.style.color = "#8fe3b0"; }
    catch (e) { dire.textContent = R.garder.rate; dire.style.color = ""; if (window.console) console.error(e); }
    b.disabled = false; t.textContent = avant;
  }

  /* ------------------------------------------------------------------ Envoi à Matthieu, seulement si la personne le demande */
  function contenu(x) {
    const r = rep(), N = Q.cotes.noms, LN = Q.lignes.noms, SN = Q.stades.noms, o = {}, t = M.texte, liste = L => { const k = L.filter(Boolean); return k.length > 1 ? k.map(x => "• " + x).join("\n") : k.join(""); };   /* les puces restent lisibles même si la messagerie enlève les retours à la ligne */
    o["Ce qui l’amène"] = liste([t(Q.depart.sujet.o, r.sujet), r.question && "« " + r.question + " »"]);
    o["En ce moment"] = (Q.depart.energie.o.find(y => y.v === r.energie) || {}).t;
    o["Ce qui lui ferait le plus de bien"] = t(Q.envie.o, r.envie);
    o["Fil rouge"] = x.fil ? liste([R.fils[x.fil.id].titre + (x.fil.net ? "" : " (peu d’indices)"), "Son avis : " + ({ oui: "oui, vraiment", moitie: "en partie", non: "pas du tout" }[r.fil] || "pas donné"), ...x.fil.indices.map(i => i.t), ...x.fil.contre.map(i => "À l’inverse : " + i.t), x.second && "Autre fil possible : " + R.fils[x.second.id].titre]) : "Aucun fil net";
    o["Quatre côtés"] = liste([x.cotes.premier && "En premier : " + N[x.cotes.premier].nom, x.cotes.dernier && "En dernier : " + N[x.cotes.dernier].nom, ...M.COTES.map(k => `${N[k].nom} : ${x.cotes.o[k].geste < 0 ? "impossible en ce moment" : M.min(Q.cotes.gestes.echelle[x.cotes.o[k].geste])}`)]);
    o["Onze capacités"] = liste(M.LIGNES.slice().sort((a, b) => (x.lignes.o[b].v || 0) - (x.lignes.o[a].v || 0)).map(k => { const l = x.lignes.o[k]; return `${k === "psy" ? "Envies" : LN[k].nom} : ${l.niveau == null ? "sans réponse" : R.lignes.niveaux[l.niveau]}${l.s != null ? " (« " + Q.lignes.scenes[k].o[l.s] + " »)" : ""}${l.m ? " ; on l’en remercie" : ""}${l.w ? " ; on aimerait plus" : ""}`; }));
    o["Façons de voir"] = liste(["Une bonne vie : " + (r.vie || []).map(k => `${SN[k].nom} (${SN[k].terme})`).join(", "), "Pour trancher : " + (r.trancher || []).map(k => `${SN[k].nom} (${SN[k].terme})`).join(", "), "Il y a quelques années : " + (r.avant ? `${SN[r.avant].nom} (${SN[r.avant].terme})` : ""), ...x.stades.al.map(y => `Hérisse : ${SN[y.k].terme}, ${{ nette: "allergie", possible: "allergie possible", facile: "agacement sans manque apparent", non: "simple désaccord" }[y.type]} (reste ${Q.stades.herisse.reste.o[y.t]} ; de son côté : ${M.min(Q.stades.herisse.vous.e[y.v])})`), ...x.stades.at.map(y => `Tient : ${SN[y.k].terme}, ${{ nette: "attachement", possible: "attachement possible", non: "simple goût" }[y.type]} (sans cela : ${Q.stades.tient.manque.o[y.m]} ; a déjà coûté : ${M.min(Q.stades.tient.prix.o[y.p])})`)]);
    o["Ombre"] = liste(["Premier mouvement : " + (r.reflexe || []).map(k => t(Q.ombre.geste.o, k)).join(" ; "), "Émotion la moins montrée : " + t(Q.ombre.emotion.o, r.emotion), r.reproche && "Reproche qui pique : " + t(Q.ombre.reproche.o, r.reproche), r.eblouit && "Ce qui éblouit : " + t(Q.ombre.eblouit.o, r.eblouit), "Le lendemain d’une réaction : " + t(Q.ombre.apres.o, r.apres)]);
    o["Éveil"] = liste([...Object.keys(R.eveil.portes).map(k => `${R.eveil.portes[k].nom} : ${R.eveil.niveaux[x.eveil[k]]}`), x.eveil.vu ? "Pendant la pause : " + M.min(t(Q.eveil.vu.o, x.eveil.vu)) : "Pause passée", "Journées sans un arrêt : " + M.min(Q.eveil.journees.o[x.eveil.journees]), "Rendez-vous avec le calme : " + M.min(Q.eveil.rdv.o[x.eveil.rdv])]);
    if (x.tensions.length) o["À regarder ensemble"] = liste(x.tensions.map(y => y.t));
    o["Pistes proposées"] = liste(x.pistes.map(p => `${R.outils[p.outil].nom} : ${M.min(p.pourquoi)}`));
    o["Question à emporter"] = x.question;
    o["Rouvrir sa carte"] = CONFIG.adresse + "#c=" + M.coder(r, etat.fini);
    return o;
  }
  function formulaire(x) {
    const g = R.garder, z = $("[data-envoi]"), c = contenu(x);
    z.innerHTML = `<form class="envoi" novalidate><input class="champ" name="prenom" maxlength="60" autocomplete="given-name" placeholder="${h(g.prenom)}" aria-label="${h(g.prenom)}"><input class="champ" type="email" name="email" maxlength="160" autocomplete="email" inputmode="email" placeholder="${h(g.email)}" aria-label="${h(g.email)}"><textarea class="champ" name="message" rows="2" maxlength="1000" placeholder="${h(g.message)}" aria-label="${h(g.message)}"></textarea><input class="miel" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="case"><input type="checkbox" name="accord"><span>${h(g.accord)}</span></label><label class="case"><input type="checkbox" name="nouvelles"><span>${h(g.nouvelles)}</span></label>
      <details class="voir"><summary>${h(g.voir)}</summary><dl>${Object.keys(c).map(k => `<dt>${h(k)}</dt><dd>${h(c[k])}</dd>`).join("")}</dl></details>
      <p class="erreur" aria-live="polite"></p><button class="btn plein" type="submit">${h(g.envoi)}</button><p class="petit">${h(g.fin)} <a href="${CONFIG.politique}">${h(g.confidentialite)}</a></p></form>`;
    const f = $("form", z), er = $(".erreur", f), b = $("button[type=submit]", f); f.prenom.focus();
    f.onsubmit = async ev => {
      ev.preventDefault(); er.textContent = ""; if (f._honey.value) return; const email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { er.textContent = g.errEmail; f.email.focus(); return; }
      if (!f.accord.checked) { er.textContent = g.errAccord; f.accord.focus(); return; }
      b.disabled = true; b.textContent = g.enCours; const le = new Date().toLocaleString("fr-FR"), prenom = f.prenom.value.trim();
      const corps = Object.assign({ objet: "Bilan intégral : " + (prenom || email), email }, prenom ? { "Prénom": prenom } : {}, f.message.value.trim() ? { "Message": f.message.value.trim() } : {}, { "Date du bilan": new Date(etat.fini).toLocaleDateString("fr-FR"), "Accord pour l’envoi": "Oui, case cochée le " + le, "Conseils et nouvelles": f.nouvelles.checked ? "Oui, case cochée le " + le : "Non" }, contenu(M.analyser(rep())));
      const ok = await envoyer(corps) || (await new Promise(y => setTimeout(y, 4000)), await envoyer(corps));
      if (ok) z.innerHTML = `<p class="pas">${I.svg("coche")}<span>${h(ok === "apercu" ? "Aperçu : rien n’a été envoyé. Sur le site, votre carte partirait maintenant." : g.fait)}</span></p>`; else { er.textContent = g.echec; b.disabled = false; b.textContent = g.envoi; }
    };
  }
  async function envoyer(corps) {
    if (!CONFIG.siteReel.test(location.hostname)) return "apercu";
    return window.envoyerMessage(corps);   /* assets/envoi.js : le même envoi que les autres formulaires du site */
  }

  /* ------------------------------------------------------------------ Départ */
  $(".lumiere").innerHTML = PARTIES.map(p => `<div class="decor" data-d="${p}">${I.illus[p]()}</div>`).join("");
  BILAN.ecrans = { contenu, resultats, rendre, accueil, get etat() { return etat; }, set etat(x) { etat = x; } };
  const ouvrir = code => { const x = M.decoder(code); if (!x) return false; lecture = true; etat = x; resultats(); return true; };
  BILAN.ecrans.ouvrir = ouvrir;
  const recue = /^#c=([0-9a-z.]{20,140})$/.exec(location.hash); if (!recue || !ouvrir(recue[1])) accueil();
})();

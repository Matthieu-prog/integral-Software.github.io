/* Bilan intégral : le calcul. Aucune dépendance, aucun affichage.
   BILAN.moteur.etapes(rep)   -> la suite des écrans, selon les réponses déjà données
   BILAN.moteur.analyser(rep) -> tout ce que montrent la page de résultats, le PDF et l'envoi
   Principe : une réponse seule est un indice. Un « fil rouge » n'est montré que si des indices venus d'au moins trois parties vont dans le même sens. */
'use strict';
BILAN.moteur = (function () {
  const Q = BILAN.q, R = BILAN.r, MOTS = BILAN.t;
  const COTES = ["je", "ca", "nous", "cadre"], LIGNES = Q.lignes.ordre, STADES = Q.stades.ordre;
  const mettre = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] == null ? "" : v[k]);
  const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
  const min = s => /^I[ ’]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);   /* en anglais, « I » garde sa majuscule */
  const texte = (L, id) => { const o = L.find(x => x.id === id); return o ? o.t : ""; };
  const a = (L, x) => Array.isArray(L) && L.includes(x);

  /* Ordre des réponses : il change d'une personne à l'autre, pas en cours de route. */
  function melange(n, graine) {
    let s = graine | 0;
    const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const L = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    return L;
  }

  /* ------------------------------------------------------------------ Les écrans */
  function etapes(rep) {
    const E = [], p = (partie, id, type, x) => E.push(Object.assign({ id, partie, type }, x));
    const doux = rep.energie === 0;
    p("depart", "sujet", "choix"); p("depart", "question", "texte"); p("depart", "energie", "choix");
    if (doux) p("depart", "dur", "pause-dur");
    p("cotes", "i-cotes", "intro"); for (let i = 0; i < 4; i++) p("cotes", "cote-" + i, "cote", { i });
    COTES.forEach(k => p("cotes", "geste-" + k, "geste", { k }));
    p("lignes", "i-lignes", "intro"); LIGNES.forEach((k, i) => p("lignes", "ligne-" + k, "ligne", { k, i }));
    p("lignes", "merci", "mots"); p("lignes", "souhait", "mots");
    p("voir", "i-voir", "intro"); p("voir", "vie", "deux"); p("voir", "trancher", "deux"); p("voir", "avant", "un-stade");
    p("voir", "herisse", "gens"); (rep.herisse || []).forEach(k => p("voir", "al-" + k, "suite-al", { k }));
    p("voir", "tient", "tient"); (rep.tient || []).forEach(k => p("voir", "at-" + k, "suite-at", { k }));
    p("ombre", "i-ombre", "intro"); p("ombre", "reflexe", "reflexe"); p("ombre", "emotion", "nuage");
    if (!doux) { p("ombre", "reproche", "nuage"); p("ombre", "eblouit", "nuage"); }
    p("ombre", "apres", "choix");
    p("eveil", "i-eveil", "intro"); p("eveil", "pause", "respirer"); if (rep.vu !== "saut") p("eveil", "vu", "choix");
    Q.eveil.fois.o.forEach((o, i) => p("eveil", "fois-" + o.id, "fois", { k: o.id, i }));
    p("eveil", "journees", "choix"); p("eveil", "rdv", "choix");
    p("envie", "envie", "choix");
    return E;
  }

  /* ------------------------------------------------------------------ 1. Quadrants */
  function cotes(rep) {
    const o = {};
    COTES.forEach(k => { o[k] = { regard: 0, geste: rep.gestes && rep.gestes[k] != null ? rep.gestes[k] : -1 }; });
    (rep.cotes || []).forEach(c => { if (c && c.p) o[c.p].regard++; if (c && c.d) o[c.d].regard--; });
    COTES.forEach(k => { const x = o[k], r = (x.regard + 4) / 8; x.niveau = x.geste < 0 ? r : .5 * r + .5 * x.geste / 3; });
    const haut = COTES.slice().sort((x, y) => o[y].regard - o[x].regard || o[y].geste - o[x].geste);
    const bas = COTES.slice().sort((x, y) => o[x].regard - o[y].regard || o[x].niveau - o[y].niveau);
    const premier = o[haut[0]].regard >= 2 && o[haut[0]].regard > o[haut[1]].regard ? haut[0] : null;
    let dernier = o[bas[0]].regard <= -2 && o[bas[0]].regard < o[bas[1]].regard ? bas[0] : null;
    if (!dernier) { /* égalité du regard : les journées départagent, si elles le font nettement */
      const ex = bas.filter(k => o[k].regard <= -2 && o[k].regard === o[bas[0]].regard).sort((x, y) => o[x].niveau - o[y].niveau);
      if (ex.length > 1 && o[ex[0]].geste >= 0 && o[ex[1]].niveau - o[ex[0]].niveau > .15) dernier = ex[0];
    }
    return { o, premier, dernier };
  }

  /* ------------------------------------------------------------------ 2. Lignes */
  function lignes(rep) {
    const o = {};
    LIGNES.forEach(k => {
      const s = rep.lignes && rep.lignes[k] != null && rep.lignes[k] >= 0 ? rep.lignes[k] : null, m = a(rep.merci, k), w = a(rep.souhait, k);
      const v = s == null ? (m || w ? 1.5 + (m ? .7 : 0) - (w ? .7 : 0) : null) : s + (m ? .5 : 0) - (w ? .5 : 0);
      o[k] = { s, m, w, v, niveau: v == null ? null : v < .75 ? 0 : v < 1.75 ? 1 : v < 2.75 ? 2 : 3, indices: (s != null) + m + w };
    });
    const hautes = LIGNES.filter(k => o[k].s != null && o[k].s >= 2 && o[k].v >= 2.5).sort((x, y) => o[y].v - o[x].v || o[y].m - o[x].m);
    const basses = LIGNES.filter(k => o[k].s != null && o[k].s <= 1).sort((x, y) => o[x].v - o[y].v || o[y].w - o[x].w);
    return { o, hautes: hautes.slice(0, 3), basses: basses.slice(0, 3), nBasses: basses.length };
  }

  /* ------------------------------------------------------------------ 3. Stades */
  function stades(rep) {
    const compte = {}; STADES.forEach(k => { compte[k] = a(rep.vie, k) + a(rep.trancher, k); });
    const choisis = [].concat(rep.vie || [], rep.trancher || []).filter((k, i, L) => L.indexOf(k) === i);
    const familiers = choisis.sort((x, y) => compte[y] - compte[x]);
    const doubles = familiers.filter(k => compte[k] === 2);
    const al = (rep.herisse || []).map(k => {
      const x = (rep.al || {})[k] || {}, t = x.t || 0, v = x.v || 0, n = t + v;
      return { k, t, v, n, type: v === 0 ? (t === 0 ? "non" : "facile") : n >= 3 ? "nette" : n === 2 ? "possible" : "non" };
    }).sort((x, y) => y.n - x.n || y.v - x.v);
    const at = (rep.tient || []).map(k => {
      const x = (rep.at || {})[k] || {}, m = x.m || 0, p = x.p || 0, n = m + p;
      return { k, m, p, n, type: m === 0 && p < 2 ? "non" : n >= 3 ? "nette" : n === 2 ? "possible" : "non" };
    }).sort((x, y) => y.n - x.n);
    return { compte, familiers: doubles.length ? doubles : familiers.slice(0, 3), tous: familiers, avant: rep.avant || null, bouge: !!(rep.avant && rep.vie && rep.vie.length && !a(rep.vie, rep.avant)), al, at };
  }

  /* ------------------------------------------------------------------ 5. États */
  function eveil(rep) {
    const f = rep.fois || {}, n = k => f[k] == null ? 0 : f[k];
    const e = { gro: n("gro"), sub: Math.max(n("sub"), n("fri")), tem: Math.max(n("tem"), n("sil")), uni: n("uni"), vu: rep.vu === "saut" ? null : rep.vu || null, journees: rep.journees || 0, rdv: rep.rdv || 0 };
    if (e.vu === "cor") e.gro = 3;                              /* la pause compte : c'est une observation, pas un souvenir */
    if (e.vu === "ima" || e.vu === "sil") e.tem = 3;
    const h = Math.max(e.tem, e.uni);
    e.cas = e.journees >= 2 && h <= 1 ? "faire" : e.rdv >= 2 && e.tem >= 2 ? "habite" : e.uni >= 2 && e.gro <= 1 ? "haut" : e.sub >= 2 && h <= 1 ? "subtil" : e.rdv <= 1 && h >= 2 ? "goute" : Math.max(e.gro, e.sub, h) <= 1 ? "peu" : e.rdv <= 1 && h === 1 ? "goute" : "mixte";
    return e;
  }

  /* ------------------------------------------------------------------ Les indices, en phrases */
  const I = R.indices, H = Q.stades.herisse, T = Q.stades.tient;
  const gens = k => MOTS.gens + H.o[k], resteT = t => H.reste.o[t];
  const citeLigne = (k, s) => mettre(I.l, { c: Q.lignes.scenes[k].court, r: Q.lignes.scenes[k].o[s] });

  /* ------------------------------------------------------------------ Les fils rouges
     Chaque règle : [poids, partie, condition vraie ?, phrase]. Les poids viennent de la théorie (attachement, allergie, protections, lignes), pas de données. */
  function regles(rep, C, L, S, E) {
    const cd = k => C.dernier === k, c1 = k => C.premier === k, al = k => S.al.find(x => x.k === k), at = k => S.at.find(x => x.k === k);
    const rcd = (k, p) => [p, "cotes", cd(k), I.cd[k]], rc1 = (k, p) => [p, "cotes", c1(k), I.c1[k]], rgs = (k, p) => [p, "cotes", C.o[k].geste === 0 || C.o[k].geste === 1, I.gs[k]];
    const rl = (k, p) => { const s = L.o[k].s; return [s === 0 ? p : p * .75, "lignes", s === 0 || s === 1, s != null ? citeLigne(k, s) : ""]; };
    const rl0 = (k, p) => [p, "lignes", L.o[k].s === 0, citeLigne(k, 0)];
    const rlh = (k, p) => [p, "lignes", L.o[k].s === 3, citeLigne(k, 3)];
    const rm = (k, p) => [p, "lignes", L.o[k].m, mettre(I.m, { x: Q.lignes.merci.o[k] })], rw = (k, p) => [p, "lignes", L.o[k].w, mettre(I.s, { x: Q.lignes.souhait.o[k] })];
    const ral = (k, p) => { const x = al(k); return [!x ? 0 : x.type === "nette" ? p : x.type === "possible" ? p * .75 : p * .35, "voir", !!x && x.type !== "non", x ? mettre(I.al, { P: maj(gens(k)), t: resteT(x.t) }) : ""]; };
    const rat = (k, p) => { const x = at(k); return [!x ? 0 : x.type === "nette" ? p : x.type === "possible" ? p * .8 : p * .45, "voir", !!x, mettre(I.at, { x: T.o[k] })]; };
    const rst = (k, p) => [p, "voir", a(rep.vie, k), mettre(I.st, { x: Q.stades.vie.o[k] })];
    const rg = (k, p) => [p, "ombre", a(rep.reflexe, k), mettre(I.g, { x: texte(Q.ombre.geste.o, k) })];
    const re = (k, p) => [p, "ombre", rep.emotion === k, mettre(I.e, { x: min(texte(Q.ombre.emotion.o, k)) })];
    const rr = (k, p) => [p, "ombre", rep.reproche === k, mettre(I.r, { x: R.ombre.reproche[k][0] })];
    const rb = (k, p) => [p, "ombre", rep.eblouit === k, mettre(I.b, { x: R.ombre.eblouit[k] })];
    const ra = (k, p) => [p, "ombre", rep.apres === k, mettre(I.a, { x: texte(Q.ombre.apres.o, k) })];
    const rj = p => [E.journees === 3 ? p : p * .8, "eveil", E.journees >= 2, I.j[E.journees]];
    const rvu = (k, p) => [p, "eveil", E.vu === k, R.eveil.pause[k]];
    const rv = (k, p) => [p, "envie", rep.envie === k, mettre(I.v, { x: texte(Q.envie.o, k) })];
    const rq = (k, p) => [p, "envie", rep.sujet === k, mettre(I.q, { x: texte(Q.depart.sujet.o, k) })];
    /* Ce qui dit le contraire compte aussi, en négatif, et la personne le voit. */
    const nl = (k, p) => [-p, "lignes", L.o[k].s === 3, citeLigne(k, 3)], ng = (k, p) => [-p, "cotes", C.o[k].geste === 3, I.gh[k]], nj = p => [-p, "eveil", rep.journees === 0, I.j0], nr = p => [-p, "eveil", E.rdv === 3, I.rdv];
    const ren = p => [p, "envie", rep.energie === 1, mettre(I.en, { x: Q.depart.energie.o[2].t })];
    return {
      autres: [rcd("je", .8), rc1("nous", .6), rl("bes", 1), rm("rel", .6), rw("bes", .9), rw("psy", .5), rl("psy", .5), rat("vert", 1.2), ral("rouge", .7), rg("aid", 1.2), re("colere", .5), rr("egoisme", 1.1), rr("mechancete", .5), rb("liberte", .4), rv("non", .8), nl("bes", .7), ng("je", .4)],
      faire: [rc1("ca", .3), rcd("je", .5), rl("cor", .8), rw("cor", .6), rw("est", .7), rl("est", .5), rw("bes", .4), rat("orange", 1.2), ral("beige", .6), rg("act", 1.2), rr("paresse", 1.1), rr("incompetence", .3), rj(1.1), rvu("att", .5), ren(.6), rv("cal", 1), rb("calme", .5), nj(.7), nr(.4)],
      tete: [rm("cog", .6), rl("emo", .7), rw("emo", .4), rl("cor", .4), rat("jaune", 1.3), rst("jaune", .3), ral("vert", .7), rg("exp", 1.3), rvu("pen", .5), rv("res", .7), rv("agi", .3), rw("cog", .2), nl("emo", .6), nl("cor", .3)],
      main: [rc1("cadre", .4), rcd("nous", .5), rl("cog", .7), rw("rel", .9), rw("cog", .9), rat("rouge", 1.2), rat("ambre", 1), ral("vert", .5), rg("att", 1), rr("faiblesse", .8), rr("lachete", .4), re("peur", .5), ra("ret", .4), rl("rel", .3), nl("cog", .5), nl("rel", .4)],
      place: [rl("mor", .7), rl0("rel", .6), rl("ide", .4), rw("mor", .9), rw("ide", .6), ral("rouge", 1.1), ral("orange", .3), rg("tai", 1.2), rr("pretention", 1.1), rr("detrop", 1.1), re("fierte", .8), re("colere", .5), rb("assurance", .9), rv("non", .9), rv("con", .3), nl("mor", .7), nl("rel", .5), nl("bes", .4)],
      juge: [rl("ide", 1), rw("ide", .9), rat("orange", .6), rat("ambre", .3), rg("cul", 1.3), rr("incompetence", 1.1), rr("paresse", .3), rr("detrop", .3), ra("bou", .8), re("honte", .7), re("fierte", .5), rb("talent", .6), rb("reussite", .6), rv("con", 1), rq("con", .6), nl("ide", .8)],
      haut: [rcd("ca", .7), rcd("cadre", .5), rm("spi", .6), rlh("spi", .4), rl("cor", .5), rat("turquoise", 1.3), rat("jaune", .3), rst("turquoise", .4), ral("orange", .4), ral("beige", .3), rg("min", .6), [.7, "eveil", E.uni >= 2, I.uni], [.4, "eveil", E.tem >= 3, I.tem], [.3, "eveil", E.rdv >= 2, I.rdv], nl("cor", .4), ng("cadre", .5)],
      sens: [rl("val", 1), rw("val", 1.1), rl("spi", .7), rl("ide", .3), rq("sen", .9), rq("cho", .5), rv("dir", 1.2), rb("liberte", .4), rb("profondeur", .5), ral("orange", .3), [.5, "voir", S.bouge, I.x], rcd("je", .3), nl("val", .9), nl("spi", .3)],
      cadre: [rcd("cadre", .9), rgs("cadre", .5), ral("ambre", 1.2), ral("orange", .6), rat("rouge", .4), rm("psy", .6), rv("agi", 1.1), rb("reussite", .4), rst("rouge", .4), rw("val", .3), rl("val", .4), ng("cadre", .7), nl("val", .4)],
      coeur: [rcd("je", .5), rl("emo", 1), rw("emo", 1.2), rl0("rel", .6), ral("vert", .9), rg("rir", .8), rg("min", 1), rg("tai", .5), re("tristesse", .8), re("peur", .5), re("tendresse", .8), rr("faiblesse", .7), ra("pas", .4), ra("ret", .5), rv("res", .7), rb("douceur", .5), [.3, "eveil", rep.fois && rep.fois.fri != null && rep.fois.fri <= 1, I.fri0], nl("emo", .8), nl("rel", .5)],
    };
  }
  /* Moyenne et écart de chaque fil quand on répond au hasard (20 000 tirages, essais/hasard.cjs) : un fil qui sort facilement doit en faire plus pour être montré. */
  const HASARD = { autres: [1.75, 1.17], faire: [2.07, 1.23], tete: [1.3, 0.95], main: [1.46, 1], place: [1.47, 1.14], juge: [1.58, 1.13], haut: [1.35, 0.83], sens: [1.66, 1.06], cadre: [1, 0.86], coeur: [1.85, 1.17] };
  /* Net : environ un tiers des gens qui répondent au hasard verraient un fil, contre 76 à 91 % de ceux qui vivent vraiment le motif (essais/seuils.cjs).
     Possible : plus souple, montré comme une piste à prendre avec prudence. */
  const SEUILS = { net: [3, 3, 1.8], possible: [3, 2.6, 1.3] };

  function fils(rep, C, L, S, E) {
    const G = regles(rep, C, L, S, E);
    return Object.keys(G).map(id => {
      const vrais = G[id].filter(x => x[2] && x[0] > 0).map(x => ({ poids: x[0], partie: x[1], t: x[3] }));
      const contre = G[id].filter(x => x[2] && x[0] < 0).map(x => ({ poids: -x[0], partie: x[1], t: x[3] })).sort((x, y) => y.poids - x.poids);
      const somme = vrais.reduce((s, x) => s + x.poids, 0) - contre.reduce((s, x) => s + x.poids, 0), parties = new Set(vrais.map(x => x.partie)).size;
      const z = (somme - HASARD[id][0]) / HASARD[id][1];
      /* cinq indices au plus, deux au plus par partie, les plus lourds d'abord */
      const n = {}, indices = vrais.slice().sort((x, y) => y.poids - x.poids).filter(x => (n[x.partie] = (n[x.partie] || 0) + 1) <= 2).slice(0, 5);
      const passe = c => parties >= c[0] && somme >= c[1] && z >= c[2];
      return { id, somme, parties, z, indices, contre: contre.slice(0, 2), total: vrais.length, net: passe(SEUILS.net), possible: passe(SEUILS.possible) };
    }).sort((x, y) => y.z - x.z);
  }

  /* ------------------------------------------------------------------ Ce qui ne colle pas */
  function tensions(rep, C, L, S, E) {
    const X = R.tensions, t = [], p = (id, s) => t.push({ id, t: s });
    if (rep.energie === 0) return t;
    const sc3 = LIGNES.filter(k => L.o[k].s != null), moy = sc3.reduce((x, k) => x + L.o[k].s, 0) / (sc3.length || 1);
    if (moy >= 2.6 && !S.al.some(x => x.type !== "non") && !S.at.some(x => x.type !== "non")) p("toutHaut", X.toutHaut);
    const her = k => S.al.find(x => x.k === k), n = k => Q.cotes.noms[k].a;
    const paire = { assurance: "rouge", liberte: "rouge", reussite: "orange", talent: "orange", calme: "turquoise", profondeur: "turquoise", douceur: "vert" }[rep.eblouit];
    if (paire && her(paire)) p("eblouitHerisse", mettre(X.eblouitHerisse, { b: R.ombre.eblouit[rep.eblouit], p: gens(paire) }));
    if (S.bouge && her(S.avant)) p("avantHerisse", mettre(X.avantHerisse, { a: Q.stades.vie.o[S.avant], P: maj(gens(S.avant)) }));
    const sc = X.sujetCote[rep.sujet]; if (sc && C.dernier === sc[0]) p("sujetCote", sc[1]);
    const mm = LIGNES.filter(k => L.o[k].m && L.o[k].s != null && L.o[k].s <= 1).sort((x, y) => L.o[x].s - L.o[y].s)[0]; if (mm) p("merci", X.merci[mm]);
    const ww = LIGNES.filter(k => L.o[k].w && L.o[k].s >= 2).sort((x, y) => L.o[y].s - L.o[x].s)[0]; if (ww) p("souhait", X.souhait[ww]);
    const ta = S.at.find(x => her(x.k)); if (ta) p("tientHerisse", mettre(X.tientHerisse, { x: T.o[ta.k], P: maj(gens(ta.k)) }));
    if (E.rdv >= 2 && E.journees >= 2) p("pratiqueCourse", X.pratiqueCourse);
    if (E.uni >= 2 && L.o.cor.s != null && L.o.cor.s <= 1) p("hautSol", X.hautSol);
    if (rep.energie === 1 && rep.envie === "agi") p("agirFatigue", X.agirFatigue);
    if (rep.emotion === "aucune" && a(rep.reflexe, "tai")) p("aucuneTait", X.aucuneTait);
    if (C.premier && (C.o[C.premier].geste === 0 || C.o[C.premier].geste === 1)) p("regardGeste", mettre(X.regardGeste, { a: n(C.premier) }));
    const fa = (rep.vie || []).find(k => her(k)); if (fa) p("familierHerisse", mettre(X.familierHerisse, { x: maj(Q.stades.vie.o[fa]), P: maj(gens(fa)) }));
    if (C.dernier && C.o[C.dernier].geste === 3) p("dernierGeste", mettre(X.dernierGeste, { A: maj(n(C.dernier)) }));
    return t.slice(0, 2);
  }

  /* ------------------------------------------------------------------ Ce qui porte, ce qui attend */
  function appuis(rep, C, L, S, E) {
    const c = [], p = (partie, note, titre, t, preuve) => c.push({ partie, note, titre, t, preuve });
    L.hautes.forEach(k => p("lignes", L.o[k].v + (L.o[k].m ? .3 : 0), Q.lignes.noms[k].nom, R.lignes.haut[k], [citeLigne(k, L.o[k].s), L.o[k].m ? mettre(I.m, { x: Q.lignes.merci.o[k] }) : ""].filter(Boolean)));
    if (rep.apres === "rev") p("ombre", 3.3, MOTS.appui.rev, R.ombre.apres.rev, [mettre(I.a, { x: texte(Q.ombre.apres.o, "rev") })]);
    else if (a(rep.reflexe, "res")) p("ombre", 2.9, MOTS.appui.res, mettre(R.ombre.gesteRes, { A: R.ombre.geste.res[0], b: R.ombre.geste.res[1] }), [mettre(I.g, { x: texte(Q.ombre.geste.o, "res") })]);
    if (E.cas === "habite") p("eveil", 3.1, MOTS.appui.calme, R.eveil.cas.habite[0], [I.rdv]);
    if (C.premier) p("cotes", 2.6 + (C.o[C.premier].geste >= 2 ? .3 : 0), Q.cotes.noms[C.premier].nom, R.cotes[C.premier].premier, [I.c1[C.premier]]);
    else if (!C.dernier) p("cotes", 2.3, MOTS.appui.cotes, R.cotes.equilibre, []);
    if (S.bouge && rep.energie !== 0 && rep.vie[0] !== "beige") p("voir", 2.45, MOTS.appui.chemin, mettre(R.stades.mouvement, { a: Q.stades.vie.o[S.avant], b: Q.stades.vie.o[rep.vie[0]] }), []);
    S.familiers.slice(0, 1).forEach(k => p("voir", 2, mettre(MOTS.appui.regard, { n: Q.stades.noms[k].nom }), mettre(R.stades.force, { d: R.stades.familier[k][0], x: R.stades.familier[k][1] }), []));
    c.sort((x, y) => y.note - x.note);
    return varier(c, 3, 2);
  }
  /* Trois éléments, d'abord un par partie, puis le reste */
  function varier(c, n, maxParPartie) {
    const r = [], compte = {};
    for (let tour = 1; tour <= maxParPartie && r.length < n; tour++) c.forEach(x => { if (r.length < n && !r.includes(x) && (compte[x.partie] || 0) < tour) { r.push(x); compte[x.partie] = (compte[x.partie] || 0) + 1; } });
    return r.sort((x, y) => y.note - x.note);
  }
  function attend(rep, C, L, S, E) {
    const c = [], p = (partie, note, titre, t, pas) => c.push({ partie, note, titre, t, pas });
    const utile = LIGNES_SUJET[rep.sujet] || [];   /* à égalité, d'abord ce qui touche à ce qui amène la personne */
    L.basses.forEach(k => p("lignes", 2.9 - L.o[k].v * .6 + (utile.includes(k) ? .35 : 0), Q.lignes.noms[k].nom, R.lignes.bas[k][0], R.lignes.geste[k]));
    if (C.dernier) p("cotes", 2.4 + (C.o[C.dernier].geste === 0 || C.o[C.dernier].geste === 1 ? .4 : 0), Q.cotes.noms[C.dernier].nom, R.cotes[C.dernier].dernier, R.cotes[C.dernier].pas);
    const x = S.al.find(y => y.type === "nette" || y.type === "possible"), z = S.at.find(y => y.type === "nette" || y.type === "possible");
    if (rep.energie === 0) { c.sort((m, n) => n.note - m.note); return varier(c, 2, 2); }   /* on soutient, on n'ouvre rien */
    if (x && (!z || x.n >= z.n)) p("voir", 2 + x.n * .25, titreAl(x), phraseAl(x), R.stades.al[x.k][2]);
    else if (z) p("voir", 2 + z.n * .25, titreAt(z), phraseAt(z), R.stades.at[z.k][1]);
    if (rep.apres && rep.apres !== "rev") p("ombre", rep.apres === "par" ? 1.7 : 2.2, MOTS.ombre, R.ombre.apres[rep.apres], R.ombre.pas[rep.apres]);
    if (E.cas !== "habite" && E.cas !== "mixte") p("eveil", E.cas === "faire" ? 2.6 : E.cas === "peu" ? 2 : 1.8, MOTS.eveil, R.eveil.cas[E.cas][0], R.eveil.cas[E.cas][1]);
    c.sort((m, n) => n.note - m.note);
    return varier(c, 3, 2);
  }
  const LIGNES_SUJET = { rel: ["rel", "emo", "bes"], tra: ["bes", "val", "ide", "cor"], emo: ["emo", "cor", "bes"], cho: ["val", "ide", "cog"], con: ["ide", "psy", "mor"], sen: ["val", "spi", "psy"] };
  const titreAl = x => mettre(R.stades.alTitre[x.type] || "", { n: Q.stades.noms[x.k].nom }), titreAt = x => mettre(R.stades.atTitre[x.type] || "", { n: Q.stades.noms[x.k].nom });
  const phraseAl = x => mettre(x.type === "non" ? R.stades.alNon : x.type === "facile" ? R.stades.alFacile : R.stades.alNette, { P: maj(gens(x.k)), t: resteT(x.t), x: R.stades.al[x.k][0], y: R.stades.alY[x.v] });
  const phraseAt = x => mettre(x.type === "non" ? R.stades.atNon : R.stades.atNette, { x: T.o[x.k], m: R.stades.atM[x.m], p: R.stades.atP[x.p] });

  /* ------------------------------------------------------------------ Les pistes */
  function pistes(rep, C, L, S, E, fil) {
    const P = [], W = R.pourquoi, p = (o, t, src) => { if (P.length < 3 && !P.some(x => x.outil === o)) P.push({ outil: o, pourquoi: t, src }); };
    if (rep.energie === 0) { Object.keys(W.dur).forEach(o => p(o, W.dur[o], "dur")); return P; }
    if (rep.energie === 1) p("roue", W.corde, "energie");
    if (fil) { const K = Object.keys(W.fil[fil.id]), o = K.find(k => !P.some(x => x.outil === k)); p(o, W.fil[fil.id][o], "fil"); }
    const x = S.al.find(y => y.type === "nette" || y.type === "possible"), z = S.at.find(y => y.type === "nette" || y.type === "possible");
    if (x && (!z || x.n >= z.n)) p("p321", mettre(W.allergie, { p: gens(x.k) }), "allergie");
    else if (z) p(R.outilsAttache[z.k], W.attache[z.k], "attachement");
    else if (rep.apres === "bou") p("p321", W.boucle, "ombre");
    else if (rep.eblouit && rep.eblouit !== "aucun") p("p321", mettre(W.eblouit, { b: R.ombre.eblouit[rep.eblouit] }), "ombre");
    const avant = P.length;
    (R.outilsEnvie[rep.envie] || []).forEach(o => { if (P.length === avant) p(o, mettre(W.envie, { x: min(texte(Q.envie.o, rep.envie)) }), "envie"); });
    if (rep.sujet === "moi") p("bilan", W.connaitre, "sujet");
    L.basses.forEach(k => p(W.ligne[k][0], W.ligne[k][1], "ligne"));
    if (C.dernier) p("quadrants", mettre(W.cote, { d: Q.cotes.noms[C.dernier].a }), "cote");
    p("bilan", W.connaitre.split(". ").slice(-1)[0], "defaut"); p("valeurs", W.ligne.val[1], "defaut"); p("qualites", W.ligne.ide[1], "defaut");
    return P;
  }

  /* ------------------------------------------------------------------ Tout */
  function analyser(rep) {
    const C = cotes(rep), L = lignes(rep), S = stades(rep), E = eveil(rep), F = fils(rep, C, L, S, E);
    const nets = F.filter(x => x.net || x.possible), fil = nets[0] || null, second = nets[1] || null;
    const P = pistes(rep, C, L, S, E, fil), sujet = rep.sujet || "moi";
    const attente = attend(rep, C, L, S, E), dur = rep.energie === 0;
    const question = dur ? R.dur.question : fil ? R.fils[fil.id].q[sujet] : R.questionsSansFil[sujet];
    const pas = dur ? R.dur.pas : fil ? R.fils[fil.id].pas : attente.length ? attente[0].pas : R.eveil.cas[E.cas][1];
    const app = dur ? null : R.appSeule ? R.appSeule : P.some(x => x.outil === "p321") ? "autotherapie" : ["faire", "goute", "peu", "subtil"].includes(E.cas) ? "meditation" : "evolignes";
    return { dur, sujet, cotes: C, lignes: L, stades: S, eveil: E, fils: F, fil, second, tensions: tensions(rep, C, L, S, E), appuis: appuis(rep, C, L, S, E), attend: attente, pistes: P, question, pas, app,
      ombre: { reflexe: rep.reflexe || [], emotion: rep.emotion, reproche: rep.reproche, eblouit: rep.eblouit, apres: rep.apres } };
  }

  /* ------------------------------------------------------------------ La carte en une ligne
     Les réponses tiennent dans un code court, sans nom ni question. Il sert au lien que Matthieu reçoit quand une personne lui envoie sa carte. */
  const LISTES = () => ({ sujet: Q.depart.sujet.o, reflexe: Q.ombre.geste.o, emotion: Q.ombre.emotion.o, reproche: Q.ombre.reproche.o, eblouit: Q.ombre.eblouit.o, apres: Q.ombre.apres.o, vu: Q.eveil.vu.o, envie: Q.envie.o, fil: [{ id: "oui" }, { id: "moitie" }, { id: "non" }] });
  function coder(rep, fini) {
    const X = LISTES(), c = i => i == null || i < 0 ? "z" : (+i).toString(36), d = (n, v) => c(X[n].findIndex(o => o.id === v)), l = k => c(LIGNES.indexOf(k)), s = k => c(STADES.indexOf(k)), q = k => c(COTES.indexOf(k));
    return ["1", d("sujet", rep.sujet) + c(rep.energie), (rep.cotes || []).map(x => q(x.p) + q(x.d)).join(""), COTES.map(k => c((rep.gestes || {})[k])).join(""), LIGNES.map(k => c((rep.lignes || {})[k])).join(""),
      (rep.merci || []).map(l).join(""), (rep.souhait || []).map(l).join(""), (rep.vie || []).concat(rep.trancher || [], rep.avant).map(s).join(""),
      (rep.herisse || []).map(k => s(k) + c((rep.al[k] || {}).t) + c((rep.al[k] || {}).v)).join(""), (rep.tient || []).map(k => s(k) + c((rep.at[k] || {}).m) + c((rep.at[k] || {}).p)).join(""),
      (rep.reflexe || []).map(k => d("reflexe", k)).join(""), ["emotion", "reproche", "eblouit", "apres", "vu"].map(n => d(n, rep[n])).join(""), Q.eveil.fois.o.map(o => c((rep.fois || {})[o.id])).join(""),
      c(rep.journees) + c(rep.rdv) + d("envie", rep.envie) + d("fil", rep.fil), Math.floor(new Date(fini || Date.now()).getTime() / 864e5).toString(36)].join(".");
  }
  function decoder(code) {
    const F = ["1", "..", ".{8}", ".{4}", ".{11}", ".{0,3}", ".{0,3}", ".{5}", "(...){0,3}", "(...){0,2}", ".{1,2}", ".{5}", ".{6}", ".{4}", ".{3,5}"], C = String(code || "").split(".");
    if (C.length !== F.length || C.some((x, i) => !new RegExp("^" + F[i] + "$").test(x) || /[^0-9a-z]/.test(x))) return null;
    const X = LISTES(), n = (x, max) => { const v = parseInt(x, 36); if (x !== "z" && v > max) throw 0; return x === "z" ? -1 : v; }, de = (L, x) => { const i = n(x, L.length - 1); return i < 0 ? undefined : L[i].id || L[i]; }, tous = (L, t) => t.split("").map(x => de(L, x)), trois = t => t.match(/.../g) || [];
    try {
      const S = tous(STADES, C[7]), rep = { v: 1, graine: 1, sujet: de(X.sujet, C[1][0]), energie: n(C[1][1], 3), cotes: [0, 1, 2, 3].map(i => ({ p: de(COTES, C[2][2 * i]), d: de(COTES, C[2][2 * i + 1]) })), gestes: {}, lignes: {}, merci: tous(LIGNES, C[5]), souhait: tous(LIGNES, C[6]), vie: S.slice(0, 2), trancher: S.slice(2, 4), avant: S[4], herisse: [], al: {}, tient: [], at: {}, reflexe: tous(X.reflexe, C[10]), fois: {} };
      COTES.forEach((k, i) => rep.gestes[k] = n(C[3][i], 3)); LIGNES.forEach((k, i) => rep.lignes[k] = n(C[4][i], 3));
      trois(C[8]).forEach(t => { const k = de(STADES, t[0]); rep.herisse.push(k); rep.al[k] = { t: n(t[1], 2), v: n(t[2], 2) }; }); trois(C[9]).forEach(t => { const k = de(STADES, t[0]); rep.tient.push(k); rep.at[k] = { m: n(t[1], 2), p: n(t[2], 2) }; });
      ["emotion", "reproche", "eblouit", "apres", "vu"].forEach((k, i) => { const v = de(X[k], C[11][i]); if (v) rep[k] = v; }); if (!rep.vu) rep.vu = "saut";
      Q.eveil.fois.o.forEach((o, i) => rep.fois[o.id] = n(C[12][i], 3)); rep.journees = n(C[13][0], 3); rep.rdv = n(C[13][1], 3); rep.envie = de(X.envie, C[13][2]); const f = de(X.fil, C[13][3]); if (f) rep.fil = f;
      if ([rep.sujet, rep.avant, rep.emotion, rep.apres, rep.envie].concat(S, rep.merci, rep.souhait, rep.reflexe, rep.herisse, rep.tient).some(x => !x) || rep.energie < 0) return null;
      return { rep, fini: new Date(parseInt(C[14], 36) * 864e5 + 432e5).toISOString() };
    } catch (e) { return null; }
  }

  return { etapes, analyser, coder, decoder, melange, mettre, maj, min, texte, gens, phraseAl, phraseAt, titreAl, titreAt, citeLigne, COTES, LIGNES, STADES, _regles: regles, _parts: { cotes, lignes, stades, eveil }, HASARD, SEUILS };
})();
if (typeof module !== "undefined") module.exports = BILAN.moteur;

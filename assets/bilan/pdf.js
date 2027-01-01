/* Bilan intégral : le PDF, fabriqué dans le navigateur (jsPDF). Rien ne part sur internet. Chargé seulement quand la personne le demande. */
'use strict';
BILAN.pdf = (function () {
  const Q = BILAN.q, R = BILAN.r, M = BILAN.moteur, I = BILAN.icones, C = BILAN.carte, mettre = M.mettre;
  const DOSSIER = new URL("../fonts/pdf/", document.currentScript ? document.currentScript.src : location.href).href;
  const POLICES = [["Lato-Regular.ttf", "Fig", "normal"], ["Lato-Bold.ttf", "Fig", "bold"], ["Lato-Bold.ttf", "Lit", "normal"], ["Lato-Italic.ttf", "Lit", "italic"]];
  const NUIT = "#141735", ENCRE = "#1f2346", DOUX = "#4a4f72", SOURD = "#70759a", TRAIT = "#dfe2f2", VERT = "#2f8f5b", AMBRE = "#b36b12", L = 18, W = 174, HAUT = 20, BAS = 276;

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, "0")).join(""); };
  const fonce = c => mix(c, "#000000", .72);
  const base64 = b => { let s = ""; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  let polices = null;
  const chargerPolices = async () => polices || (polices = await Promise.all(POLICES.map(async ([f, n, g]) => { const r = await fetch(DOSSIER + f); if (!r.ok) throw new Error("police " + f); return [f, n, g, base64(await r.arrayBuffer())]; })));
  /* Ce que les polices savent dessiner ; le reste (emoji…) est retiré */
  const net = s => String(s == null ? "" : s).replace(/\u202f/g, "\u00a0").replace(/ ([?!;:»€])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/[^\u0020-\u007e\u00a0-\u017f\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u2022\u20ac]/g, "").trim();

  async function faire(rep, x, fini) {
    const P = await chargerPolices(), doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true });
    P.forEach(([f, n, g, b]) => { doc.addFileToVFS(f, b); doc.addFont(f, n, g); });
    const u = R.ui, T = R.pdf, N = Q.cotes.noms, LN = Q.lignes.noms, SN = Q.stades.noms, d = new Date(fini || Date.now()).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 /, "1er ");
    doc.setProperties({ title: T.nom, author: "Intégral Software", subject: mettre(T.sous, { d }) });
    let y = HAUT;
    const fond = c => doc.setFillColor(...rgb(c)), trait = (c, e) => { doc.setDrawColor(...rgb(c)); doc.setLineWidth(e); }, encre = c => doc.setTextColor(...rgb(c));
    const page = () => { doc.addPage(); y = HAUT; }, place = h => { if (y + h > BAS) page(); };
    const poly = (pts, s) => { const q = []; for (let i = 1; i < pts.length; i++) q.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]); doc.lines(q, pts[0][0], pts[0][1], [1, 1], s || "F", true); };
    const secteur = (cx, cy, k, r0, r1, a, b) => { const p = [], n = Math.max(2, Math.ceil((b - a) / 3)), z = (r, t) => { const [m, o] = I.pol(r, t); return [cx + m * k, cy + o * k]; }; for (let i = 0; i <= n; i++) p.push(z(r1, a + (b - a) * i / n)); for (let i = n; i >= 0; i--) p.push(z(r0, a + (b - a) * i / n)); return p; };

    /* Texte : runs = [[texte, "normal" | "bold" | "italic", couleur]] ; police Fig ou Lit ; renvoie { h, dessiner(y) } */
    function para(runs, o) {
      o = Object.assign({ x: L, w: W, s: 10.5, c: DOUX, lh: 1.42, f: "Fig", a: "left" }, o); if (typeof runs === "string") runs = [[runs]];
      const pas = o.s * .3528 * o.lh, lignes = [[]]; let l = 0; doc.setFontSize(o.s);
      runs.forEach(([t, g, c]) => net(t).split(" ").filter(Boolean).forEach(m => { doc.setFont(o.f, g || "normal"); const e = doc.getTextWidth(" "), v = doc.getTextWidth(m); if (l && l + e + v > o.w) { lignes.push([]); l = 0; } const q = lignes[lignes.length - 1]; q.push({ m, g: g || "normal", c: c || o.c, x: l ? l + e : 0, v }); l = (l ? l + e : 0) + v; }));
      return { h: lignes.length * pas, n: lignes.length, dessiner(y0) { doc.setFontSize(o.s); lignes.forEach((q, i) => { const long = q.length ? q[q.length - 1].x + q[q.length - 1].v : 0, dx = o.a === "center" ? (o.w - long) / 2 : 0; let j = 0; while (j < q.length) { let k = j, t = q[j].m; while (k + 1 < q.length && q[k + 1].g === q[j].g && q[k + 1].c === q[j].c) t += " " + q[++k].m; doc.setFont(o.f, q[j].g); encre(q[j].c); doc.text(t, o.x + dx + q[j].x, y0 + pas * i + pas * .74); j = k + 1; } }); } };
    }
    const poser = (runs, o, apres) => { const p = para(runs, o); place(p.h); p.dessiner(y); y += p.h + (apres == null ? 2 : apres); };
    const titre = (t, reserve) => { place(18 + (reserve || 24)); if (y > HAUT + 1) y += 7; poser(t, { f: "Lit", s: 19, c: ENCRE, lh: 1.2 }, 3.5); };
    /* Une carte : bord de couleur à gauche, blocs de texte empilés */
    function carte(blocs, o) {
      o = Object.assign({ x: L, w: W, c: "#9ea6ff", fond: "#f4f6fd", m: 5.5, apres: 3.5 }, o); const B = blocs.filter(Boolean).map(b => ({ p: para(b[0], Object.assign({}, b[1], { x: o.x + o.m + 1.5 + ((b[1] || {}).dx || 0), w: o.w - 2 * o.m - 1.5 - ((b[1] || {}).dx || 0) })), a: b[2] == null ? 1.2 : b[2], puce: (b[1] || {}).puce })), h = B.reduce((s, b) => s + b.p.h + b.a, 0) + 2 * o.m - 1.6, H = Math.max(h, o.h || 0);
      const peindre = y0 => { fond(o.fond); doc.roundedRect(o.x, y0, o.w, H, 2.6, 2.6, "F"); fond(o.c); doc.roundedRect(o.x, y0, 2.6, H, 1.3, 1.3, "F"); doc.rect(o.x + 1.3, y0, 1.3, H, "F"); let z = y0 + o.m - .6; B.forEach(b => { if (b.puce) { fond(b.puce); if (b.puce === SOURD) { trait(SOURD, .4); doc.circle(o.x + o.m + 2.6, z + 2.6, .95, "S"); } else doc.circle(o.x + o.m + 2.6, z + 2.6, 1.1, "F"); } b.p.dessiner(z); z += b.p.h + b.a; }); };
      if (o.libre) return { h: H, peindre }; place(H); peindre(y); y += H + o.apres;
    }
    const t3 = (t, c) => [t, { f: "Lit", s: 13, c: c || ENCRE, lh: 1.25 }, 1], sur = (t, c) => [[[t, "bold", c || SOURD]], { s: 9.5 }, .8], corps = t => [t, { s: 10.2 }], petit = t => [t, { s: 9.2, c: SOURD }], pas = t => t && !x.dur ? [[[u.pas + ". ", "bold", VERT], [t]], { s: 10.2 }] : null;
    const barre = (bx, by, w, v, c) => { fond("#e6e9f5"); doc.roundedRect(bx, by, w, 2.2, 1.1, 1.1, "F"); fond(c); doc.roundedRect(bx, by, Math.max(2.2, w * v), 2.2, 1.1, 1.1, "F"); };

    /* ---------------------------------------------------------- 1. La carte */
    fond(NUIT); doc.rect(0, 0, 210, 214, "F");
    I.LOGO.forEach(([c, a, b]) => { fond(c); poly(secteur(183, 27, .12, 62, 84, a, b)); }); boule(183, 27, 2.6, 1);
    const ti = para(u.titre, { f: "Lit", s: 33, c: "#ffffff", lh: 1.1, w: 130 }); ti.dessiner(17); para(mettre(T.sous, { d }), { s: 11, c: "#c3c8ea", w: 130 }).dessiner(32.5);
    if (rep.question) { const q = para([["« " + net(rep.question) + " »", "italic"]], { f: "Lit", s: 13, c: "#eceefb", w: 128, lh: 1.3 }); if (q.n <= 3) q.dessiner(41); }
    dessin(C.formes(x), 105, 127.5, .212);
    Q.stades.ordre.forEach((k, i) => { fond(SN[k].c); doc.rect(i * 26.25, 214, 26.3, 2.6, "F"); });
    y = 223; const LEG = [["Au centre : votre présence", "#9ea6ff", 1], ["Autour : vos quatre côtés", "#d8432e"], ["Les pétales : vos onze capacités", "#f3c65a"], ["Le bord : vos façons de voir", "#45a957"], ["Rayé : une allergie", "#d8432e", 2], ["Un nœud : un attachement", "#ee7a24", 3]];
    LEG.forEach(([t, c, g], i) => { const lx = L + (i % 3) * 59, ly = y + Math.floor(i / 3) * 7.4; if (g === 1 || g === 3) { trait(g === 1 ? c : NUIT, .7); fond(c); doc.circle(lx + 2, ly + 2, 1.9, "S"); doc.circle(lx + 2, ly + 2, .9, "F"); } else if (g === 2) { trait(c, .35); doc.rect(lx, ly + .6, 4, 2.8, "S"); [0, 1, 2].forEach(j => doc.line(lx + .3 + j * 1.3, ly + 3.4, lx + 1.2 + j * 1.3, ly + .6)); } else { fond(c); doc.roundedRect(lx, ly + .5, 4, 3, .8, .8, "F"); } para(t, { x: lx + 6.4, w: 54, s: 9.6 }).dessiner(ly - .2); });
    y += 18.5; poser([[T.lire + ". ", "bold", ENCRE], [T.lireTexte]], { s: 10.2 });
    page();

    function boule(cx, cy, r, o) { for (let i = 0; i < 14; i++) { fond(mix(mix("#ffffff", "#aeb1d8", i / 13), NUIT, o)); doc.circle(cx - .2 * r * i / 14, cy - .28 * r * i / 14, r * (1 - i / 15), "F"); } }
    function dessin(F, cx, cy, k) {
      const z = (r, a) => { const [m, o] = I.pol(r, a); return [cx + m * k, cy + o * k]; };
      F.forEach(f => {
        if (f.t === "sec") { fond(mix(f.c, NUIT, f.o)); poly(secteur(cx, cy, k, f.r0, f.r1, f.a, f.b)); }
        else if (f.t === "hach") { fond(NUIT); trait(f.c, .45); poly(secteur(cx, cy, k, f.r0, f.r1, f.a, f.b), "FD"); for (let a = f.a + 1.5; a < f.b - 2; a += 3.6) { const p = z(f.r0, a), q = z(f.r1, a + 2.4); doc.line(p[0], p[1], q[0], q[1]); } }
        else if (f.t === "noeud") { const p = z(f.r, f.a); fond(NUIT); trait("#ffffff", .7); doc.circle(p[0], p[1], 19 * k, "FD"); fond(f.c); doc.circle(p[0], p[1], 10 * k, "F"); }
        else if (f.t === "rond") { trait(mix(f.c, NUIT, [.3, .5, .8, 1][f.n]), [1.5, 2.5, 4, 5.5][f.n] * k); if (!f.n) doc.setLineDashPattern([.5, 1.4], 0); doc.circle(cx, cy, f.r * k, "S"); doc.setLineDashPattern([], 0); }
        else if (f.t === "coeur") { if (f.n >= 2) { fond(mix("#ffffff", NUIT, .16)); doc.circle(cx, cy, (f.r + 8) * k, "F"); } boule(cx, cy, f.r * k, [.45, .7, .9, 1][f.n]); }
        else if (f.t === "txt") { const p = z(f.r + 3, f.a), mil = f.a < 10 || f.a > 350 || Math.abs(f.a - 180) < 10; doc.setFont("Fig", "bold"); doc.setFontSize(10); encre("#cfd2ec"); doc.text(f.s, p[0], p[1] + 1.5 - Math.cos(f.a * Math.PI / 180) * 1.2, { align: mil ? "center" : f.a < 180 ? "left" : "right" }); }
      });
      const ox = cx + 312 * k, oy = cy + 306 * k, e = []; fond("#070819"); doc.circle(ox, oy, 52 * k, "F");
      for (let i = 0; i <= 40; i++) { const t = (225 - 180 * i / 40) * Math.PI / 180; e.push([ox + 52 * k * Math.cos(t), oy + 52 * k * Math.sin(t)]); }      /* bord extérieur, par la gauche et le bas */
      const r2 = 62, h2 = Math.sqrt(r2 * r2 - 52 * 52), mx = h2 * Math.SQRT1_2, t0 = Math.atan2(52 * Math.SQRT1_2 + mx, 52 * Math.SQRT1_2 - mx), t1 = Math.atan2(-52 * Math.SQRT1_2 + mx, -52 * Math.SQRT1_2 - mx);
      const fin = t1 < t0 ? t1 + 2 * Math.PI : t1; for (let i = 0; i <= 40; i++) { const t = t0 + (fin - t0) * i / 40; e.push([ox + (mx + r2 * Math.cos(t)) * k, oy + (-mx + r2 * Math.sin(t)) * k]); } fond("#e58fc0"); poly(e);
      doc.setFont("Fig", "bold"); doc.setFontSize(10); encre("#cfd2ec"); doc.text("L’ombre", ox, oy + 52 * k + 5.5, { align: "center" });
    }

    /* ---------------------------------------------------------- 2. En bref et fil rouge */
    titre(u.bref); { const col = (t, c, li, tc) => ({ c, blocs: [sur(t, tc)].concat(...li.map(a => [[a.titre, { f: "Lit", s: 12, c: ENCRE, lh: 1.25 }, .4], [a.t, { s: 9.8 }, 2.6]])) }), a = col(u.porte, "#5cc98a", x.appuis, VERT), b = col(u.attend, "#f0a640", x.attend.length ? x.attend : [{ titre: "", t: R.lignes.aucuneBasse }], AMBRE), l = (W - 5) / 2;
      const ha = carte(a.blocs, { libre: 1, w: l, c: a.c }), hb = carte(b.blocs, { libre: 1, w: l, c: b.c }), H = Math.max(ha.h, hb.h); place(H); carte(a.blocs, { libre: 1, w: l, c: a.c, h: H }).peindre(y); carte(b.blocs, { libre: 1, x: L + l + 5, w: l, c: b.c, h: H }).peindre(y); y += H + 3; }
    titre(u.fil, 60);
    if (!x.fil) carte([t3(u.filAucunTitre), corps(u.filAucun)], { c: "#a06bd8" });
    else { const f = R.fils[x.fil.id], n = x.fil.total, PC = { cotes: "#6a73e6", lignes: "#dba62c", voir: "#ee7a4d", ombre: "#cf5fa4", eveil: "#22b3b2", envie: NUIT }, avis = { oui: u.filOui, moitie: u.filMoitie, non: u.filNon }[rep.fil];
      carte([[f.titre, { f: "Lit", s: 17, c: ENCRE, lh: 1.2 }, 1.6], [f.texte, { s: 11, c: ENCRE }, 1.6], petit(mettre("{n} indices, dans {p} parties du bilan.", { n, p: x.fil.parties }) + (x.fil.net ? "" : " " + u.filPrudence)), sur(u.filMontre), ...x.fil.indices.map(i => [i.t, { s: 10.2, dx: 5, puce: PC[i.partie] }, .7]), x.fil.contre.length ? sur(u.filContre) : null, ...x.fil.contre.map(i => [i.t, { s: 10.2, dx: 5, puce: SOURD }, .7]),
        [[[u.filRaison + ". ", "bold", ENCRE], [f.raison]], { s: 10.2 }, 1.2], [[[u.filPrix + ". ", "bold", ENCRE], [f.prix]], { s: 10.2 }, 1.2], avis ? [[[T.avis + " ", "normal", SOURD], ["« " + avis + " »", "bold", ENCRE]], { s: 10.2 }] : null], { c: "#a06bd8", fond: "#f6f2fd" });
      if (x.second) carte([petit(u.filAutre), t3(R.fils[x.second.id].titre), corps(R.fils[x.second.id].texte)], { c: "#cbb6ea" }); }
    { const q = para(x.question, { f: "Lit", s: 17, c: "#ffffff", w: W - 30, x: L + 15, a: "center", lh: 1.32 }), h = q.h + 21; place(h + 3); y += 3; fond(NUIT); doc.roundedRect(L, y, W, h, 3.5, 3.5, "F"); para([[u.questionTitre, "bold"]], { s: 9.8, c: "#9ea6ff", a: "center" }).dessiner(y + 6); q.dessiner(y + 13.5); y += h + 4; }

    /* ---------------------------------------------------------- 3. Partie par partie */
    titre(u.parties, 60);
    const entete = (p, c, reserve) => { place(reserve || 40); if (y > HAUT + 1) y += 3; fond(c); doc.circle(L + 1.8, y + 3, 1.8, "F"); poser(Q.parties[p].nom, { f: "Lit", s: 14.5, c: ENCRE, x: L + 6.5, w: W - 7, lh: 1.25 }, .6); poser(Q.parties[p].terme, { s: 9.2, c: SOURD, x: L + 6.5 }, 2.4); };
    entete("cotes", "#6a73e6"); M.COTES.forEach(k => { const o = x.cotes.o[k]; place(6.4); para(N[k].nom, { s: 10.2, c: ENCRE, w: 40 }).dessiner(y); barre(L + 42, y + 1.7, 74, Math.max(.06, o.niveau), C.COTES[k][0]); para(o.regard >= 2 ? T.cotesRang[0] : o.regard <= -2 ? T.cotesRang[2] : T.cotesRang[1], { x: L + 121, w: 50, s: 9.2, c: SOURD }).dessiner(y + .1); y += 6.4; }); y += 2;
    { const c = x.cotes; if (c.premier) carte([sur(u.appui + " : " + M.min(N[c.premier].nom), VERT), corps(R.cotes[c.premier].premier)], { c: C.COTES[c.premier][0] }); if (c.dernier) carte([sur(u.nourrir + " : " + M.min(N[c.dernier].nom), AMBRE), corps(R.cotes[c.dernier].dernier + (c.o[c.dernier].geste < 0 ? " " + R.cotes.impossible : "")), pas(R.cotes[c.dernier].pas)], { c: C.COTES[c.dernier][0] }); if (!c.premier && !c.dernier) carte([corps(R.cotes.equilibre)], {}); }
    entete("lignes", "#dba62c"); { const LL = M.LIGNES.slice().sort((a, b) => (x.lignes.o[b].v == null ? -1 : x.lignes.o[b].v) - (x.lignes.o[a].v == null ? -1 : x.lignes.o[a].v)), y0 = y; place(38); const yy = y; LL.forEach((k, i) => { const o = x.lignes.o[k], bx = L + (i > 5 ? 90 : 0), by = yy + (i % 6) * 6; para(LN[k].nom, { x: bx, s: 10.2, c: ENCRE, w: 24 }).dessiner(by); barre(bx + 23, by + 1.7, 34, o.v == null ? 0 : Math.max(.08, (o.v + .5) / 4), mix(LN[k].c, "#000000", .9)); para(o.niveau == null ? "sans réponse" : R.lignes.niveaux[o.niveau], { x: bx + 60, w: 26, s: 9, c: SOURD }).dessiner(by + .2); }); y = yy + 38; }
    x.lignes.hautes.forEach(k => carte([sur(u.appui + " : " + LN[k].nom, VERT), corps(R.lignes.haut[k]), petit(M.citeLigne(k, x.lignes.o[k].s))], { c: LN[k].c }));
    if (x.lignes.basses.length) x.lignes.basses.forEach(k => carte([sur(u.nourrir + " : " + LN[k].nom, AMBRE), corps(R.lignes.bas[k][0] + " " + mettre(R.lignes.quand, { x: R.lignes.bas[k][1] })), petit(M.citeLigne(k, x.lignes.o[k].s)), pas(R.lignes.geste[k])], { c: LN[k].c })); else carte([corps(R.lignes.aucuneBasse)], {});
    entete("voir", "#ee7a4d"); { const s = x.stades, ok = z => z.type === "nette" || z.type === "possible"; s.familiers.slice(0, 2).forEach(k => carte([sur("Vous ressemble : " + SN[k].nom + " (" + SN[k].terme + ")", fonce(SN[k].c)), corps(R.stades.familier[k][0] + " " + mettre(R.stades.sert, { x: R.stades.familier[k][1], y: R.stades.familier[k][2] }))], { c: SN[k].c }));
      if (s.avant) poser(s.bouge ? mettre(R.stades.mouvement, { a: Q.stades.vie.o[s.avant], b: Q.stades.vie.o[rep.vie[0]] }) : mettre(R.stades.stable, { a: Q.stades.vie.o[s.avant] }), { s: 10.2 }, 1.5); poser(R.stades.pasUnNiveau, { s: 9.2, c: SOURD }, 3.5);
      s.al.filter(ok).forEach(z => carte([sur(M.titreAl(z), fonce(SN[z.k].c)), corps(M.phraseAl(z)), corps(mettre(R.stades.alReprendre, { x: R.stades.al[z.k][1] })), pas(R.stades.al[z.k][2])], { c: SN[z.k].c })); if (!s.al.filter(ok).length) poser(R.stades.aucuneAl, { s: 10.2 }, 1.5);
      s.at.filter(ok).forEach(z => carte([sur(M.titreAt(z), fonce(SN[z.k].c)), corps(M.phraseAt(z)), pas(R.stades.at[z.k][1])], { c: SN[z.k].c })); if (!s.at.filter(ok).length) poser(R.stades.aucunAt, { s: 10.2 }, 2.5); }
    { const O = R.ombre, g = (rep.reflexe || []).map(k => k === "res" ? mettre(O.gesteRes, { A: O.geste[k][0], b: O.geste[k][1] }) : mettre(O.gestePhrase, { A: O.geste[k][0], b: O.geste[k][1], c: O.geste[k][2] })); const b1 = [sur("Votre premier mouvement"), ...g.map(corps), sur("L’émotion que vous montrez le moins"), corps(O.emotion[rep.emotion]), rep.reproche ? corps(mettre(O.reprochePhrase, { a: O.reproche[rep.reproche][0], b: O.reproche[rep.reproche][1] })) : null, rep.eblouit && rep.eblouit !== "aucun" ? corps(mettre(O.eblouitPhrase, { a: O.eblouit[rep.eblouit] })) : null]; entete("ombre", "#cf5fa4", 18 + carte(b1, { libre: 1 }).h); carte(b1, { c: "#cf5fa4" }); carte([sur(O.investi[rep.apres], rep.apres === "rev" ? VERT : AMBRE), corps(O.apres[rep.apres]), pas(O.pas[rep.apres])], { c: "#cf5fa4" }); }
    entete("eveil", "#22b3b2"); { const E = R.eveil, v = x.eveil, c = { gro: "#a3c64f", sub: "#8089ee", tem: "#7f86b5", uni: "#22b3b2" }; Object.keys(E.portes).forEach(k => { place(6.4); para(E.portes[k].nom, { s: 10.2, c: ENCRE, w: 48 }).dessiner(y); barre(L + 50, y + 1.7, 66, [.05, .36, .68, 1][v[k]], c[k]); para(E.niveaux[v[k]], { x: L + 121, w: 50, s: 9.2, c: SOURD }).dessiner(y + .1); y += 6.4; }); y += 2; carte([corps(E.cas[v.cas][0]), v.vu && E.pause[v.vu] ? petit(E.pause[v.vu]) : null, pas(E.cas[v.cas][1])], { c: "#22b3b2" }); poser(E.passager, { s: 9.2, c: SOURD }, 3); }

    /* ---------------------------------------------------------- 4. Tensions, pistes, petit pas */
    if (x.tensions.length) { titre(u.tensions, 30); poser(u.tensionsTexte, { s: 10.2, c: SOURD }, 3); x.tensions.forEach(t => carte([corps(t.t)], { c: "#e1a31c" })); }
    titre(u.pistes, 50); x.pistes.forEach((p, i) => { const o = R.outils[p.outil]; carte([t3((i + 1) + ". " + o.nom), [[[p.pourquoi, "normal", ENCRE]], { s: 10.4 }, 1.4], corps(o.x), [[[u.emporter + " : ", "bold", ENCRE], [o.pars + "."]], { s: 10.2 }], o.note ? petit(o.note) : null], { c: "#3a43c4" }); });
    carte([sur(u.semaine, VERT), [x.pas, { s: 11.5, c: ENCRE }]], { c: "#5cc98a", fond: "#eefaf3" });

    /* ---------------------------------------------------------- 5. La page à remplir */
    page(); titre(T.suite); poser(T.suiteTexte, { s: 10.5, c: SOURD }, 5); T.cases.forEach(t => { poser([[t, "bold", ENCRE]], { s: 11.5 }, 1); trait(TRAIT, .35); for (let i = 1; i <= 4; i++) doc.line(L, y + i * 9.2, L + W, y + i * 9.2); y += 4 * 9.2 + 9; });
    if (!x.dur) { const p = para(T.rdv, { s: 10.5, c: ENCRE, x: L + 7, w: W - 14 }); fond("#eceefb"); doc.roundedRect(L, y, W, p.h + 9, 3, 3, "F"); p.dessiner(y + 4.2); doc.link(L, y, W, p.h + 9, { url: T.rdvLien }); y += p.h + 15; }
    poser([[R.limites.titre + ". ", "bold", DOUX], [R.limites.texte.join(" ")]], { s: 9, c: SOURD, lh: 1.45 });

    const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont("Fig", "normal"); doc.setFontSize(8.5); encre(SOURD); doc.text(T.signature, L, 289); doc.text(mettre(T.page, { n: i, t: n }), 210 - L, 289, { align: "right" }); }
    return doc;
  }
  async function telecharger(rep, x, fini) { const d = await faire(rep, x, fini); d.save(R.pdf.fichier); }
  return { faire: telecharger, creer: faire };
})();

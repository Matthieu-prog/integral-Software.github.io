/* Bilan intégral : la carte. Le logo d'Intégral Software, agrandi, devient la carte de la personne.
   Au centre la présence (états) ; autour, les quatre côtés ; puis les onze capacités ; sur le bord, les huit façons de voir ; à côté, l'ombre.
   formes(x) -> une liste de formes simples, dessinées en SVG à l'écran (svg) et en vectoriel dans le PDF (pdf.js). */
'use strict';
BILAN.carte = (function () {
  const Q = BILAN.q, I = BILAN.icones, T = BILAN.t, CX = 410, CY = 400;
  const COTES = { je: ["#b5367a", 270, 360], ca: ["#22b3b2", 0, 90], nous: ["#d8432e", 180, 270], cadre: ["#e1a31c", 90, 180] };
  const R = { uni: 21, tem: 34, sub: 46, gro: 58, q0: 70, q1: 130, p0: 142, p1: 240, s0: 254, s1: 277, nom: 297 };

  function formes(x) {
    const F = [], L = Q.lignes.ordre, S = Q.stades.ordre, pas = 360 / L.length;
    /* huit façons de voir */
    S.forEach((k, i) => {
      const a = i * 45 + 1.6, b = (i + 1) * 45 - 1.6, n = x.stades.compte[k], al = x.stades.al.find(y => y.k === k && (y.type === "nette" || y.type === "possible")), at = x.stades.at.find(y => y.k === k && (y.type === "nette" || y.type === "possible"));
      F.push({ t: "sec", g: "stades", k, r0: R.s0, r1: R.s1, a, b, c: Q.stades.noms[k].c, o: n === 2 ? 1 : n === 1 ? .72 : .2, i });
      if (al) F.push({ t: "hach", g: "stades", k, r0: R.s0, r1: R.s1, a, b, c: Q.stades.noms[k].c, i });
      if (at) F.push({ t: "noeud", g: "stades", k, r: (R.s0 + R.s1) / 2, a: (a + b) / 2, c: Q.stades.noms[k].c, i });
    });
    /* onze capacités */
    L.forEach((k, i) => {
      const a = i * pas + 1.7, b = (i + 1) * pas - 1.7, v = x.lignes.o[k].v, p = v == null ? null : Math.max(.1, Math.min(1, (v + .5) / 4)), c = Q.lignes.noms[k].c;
      F.push({ t: "sec", g: "fond", k, r0: R.p0, r1: R.p1, a, b, c, o: .1, i });
      if (p != null) F.push({ t: "sec", g: "lignes", k, r0: R.p0, r1: R.p0 + (R.p1 - R.p0) * p, a, b, c, o: .95, i });
      F.push({ t: "txt", g: "noms", k, r: R.nom, a: (a + b) / 2, s: Q.lignes.noms[k].nom, i });
    });
    /* quatre côtés */
    Object.keys(COTES).forEach((k, i) => {
      const [c, a, b] = COTES[k], n = x.cotes.o[k].niveau;
      F.push({ t: "sec", g: "fond", k, r0: R.q0, r1: R.q1, a: a + 2.5, b: b - 2.5, c, o: .16, i });
      F.push({ t: "sec", g: "cotes", k, r0: R.q0, r1: R.q0 + (R.q1 - R.q0) * Math.max(.08, n), a: a + 2.5, b: b - 2.5, c, o: .95, i });
    });
    /* présence */
    [["gro", "#b9db6b"], ["sub", "#9ea6ff"], ["tem", "#eceefb"]].forEach(([k, c], i) => F.push({ t: "rond", g: "eveil", k, r: R[k], c, n: x.eveil[k], i }));
    F.push({ t: "coeur", g: "eveil", k: "uni", r: R.uni, n: x.eveil.uni, i: 3 });
    return F;
  }

  const pos = (r, a) => { const [x, y] = I.pol(r, a); return [x + CX, y + CY]; };
  function svg(x, opt) {
    opt = opt || {}; const F = formes(x), u = opt.id || "c", esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const tr = `transform="translate(${CX} ${CY})"`, d = (f, pasS, base) => opt.anime ? ` style="animation-delay:${(base + f.i * pasS).toFixed(2)}s"` : "";
    let defs = I.SPHERE(u + "-sph"), corps = "", noms = "", zones = "";
    F.forEach(f => {
      if (f.t === "sec") corps += `<path class="${f.g}" data-k="${f.g === "fond" ? "" : f.k}" d="${I.secteur(f.r0, f.r1, f.a, f.b)}" fill="${f.c}" opacity="${f.o}"${d(f, f.g === "lignes" ? .07 : .09, f.g === "lignes" ? .9 : f.g === "cotes" ? .5 : 1.7)}/>`;
      else if (f.t === "hach") {
        let h = ""; for (let a = f.a + 1.5; a < f.b - 1; a += 3.6) { const [p, q] = I.pol(f.r0 - 4, a), [s, t] = I.pol(f.r1 + 4, a + 2.6); h += `M${p} ${q}L${s} ${t}`; }
        corps += `<g class="stades al"${d(f, .09, 1.9)}><path d="${I.secteur(f.r0, f.r1, f.a, f.b)}" fill="#141735"/><path d="${I.secteur(f.r0 + 1, f.r1 - 1, f.a, f.b)}" fill="none" stroke="${f.c}" stroke-width="2"/><path d="${h}" stroke="${f.c}" stroke-width="2.6" fill="none"/></g>`;
      } else if (f.t === "noeud") { const [p, q] = I.pol(f.r, f.a); corps += `<g class="stades at"${d(f, .09, 2)}><circle cx="${p}" cy="${q}" r="19" fill="#141735" stroke="#fff" stroke-width="3"/><circle cx="${p}" cy="${q}" r="10" fill="${f.c}"/></g>`; }
      else if (f.t === "rond") corps += `<circle class="eveil" r="${f.r}" fill="none" stroke="${f.c}" stroke-width="${[1.5, 2.5, 4, 5.5][f.n]}" stroke-dasharray="${f.n ? "none" : "2 7"}" opacity="${[.3, .5, .8, 1][f.n]}"${d(f, .15, .1)}/>`;
      else if (f.t === "coeur") corps += `${f.n >= 2 ? `<circle class="eveil" r="${f.r + 8}" fill="#fff" opacity=".16"/>` : ""}<circle class="eveil" r="${f.r}" fill="url(#${u}-sph)" opacity="${[.45, .7, .9, 1][f.n]}"/>`;
      else if (f.t === "txt") { const [p, q] = I.pol(f.r, f.a), an = f.a < 10 || f.a > 350 || Math.abs(f.a - 180) < 10 ? "middle" : f.a < 180 ? "start" : "end"; noms += `<text class="nom" x="${p.toFixed(1)}" y="${(q + 9 + (Math.cos((f.a) * Math.PI / 180) * -6)).toFixed(1)}" text-anchor="${an}"${d(f, .07, 1.1)}>${esc(f.s)}</text>`; }
    });
    /* zones à toucher, plus larges que les dessins */
    if (opt.zones) {
      const z = (r0, r1, a, b, k) => `<path class="zone" data-zone="${k}" d="${I.secteur(r0, r1, a, b)}"/>`;
      Q.stades.ordre.forEach((k, i) => zones += z(R.s0 - 6, R.s1 + 8, i * 45, (i + 1) * 45, "s:" + k));
      const pas = 360 / 11; Q.lignes.ordre.forEach((k, i) => zones += z(R.q1 + 6, R.s0 - 6, i * pas, (i + 1) * pas, "l:" + k));
      Object.keys(COTES).forEach(k => zones += z(R.gro + 6, R.q1 + 6, COTES[k][1], COTES[k][2], "c:" + k));
      zones += `<circle class="zone" data-zone="e" r="${R.gro + 6}"/>`;
    }
    const om = opt.ombre ? `<g class="lune" data-zone="o" transform="translate(${CX + 312} ${CY + 306})"><circle r="52" fill="#070819"/><path d="M-37 -37A52 52 0 1 0 37 37A62 62 0 0 1 -37 -37z" fill="#e58fc0" opacity=".9"/><text class="nom" y="88" text-anchor="middle">${esc(T.ombre)}</text></g>` : "";
    return `<svg class="carte${opt.anime ? " anime" : ""}" viewBox="0 0 820 ${opt.ombre ? 810 : 800}" role="img" aria-label="${esc(opt.titre || T.carte)}"><defs>${defs}</defs><g ${tr}>${corps}<g class="noms">${noms}</g>${zones}</g>${om}</svg>`;
  }
  return { formes, svg, pos, R, COTES, CX, CY };
})();

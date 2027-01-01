/* Bilan intégral : petites icônes au trait (24 × 24) et illustrations des cinq étapes. Dessins originaux. */
'use strict';
BILAN.icones = (function () {
  const P = {
    /* quatre côtés */
    je: "M12 20s-7.2-4.5-7.2-10A4 4 0 0 1 12 7.600 4 4 0 0 1 19.200 10c0 5.500-7.200 10-7.200 10z",
    ca: "M14.500 5.700a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400zM7.500 10.500l4-2.500 3 2.300 1.600 2.200h3.400M11.500 8l-1.800 5.700 3.800 2.800-.7 5M9.700 13.700 8 17.500H4.500",
    nous: "M9 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM15 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
    cadre: "M4 20V9.500L12 4l8 5.500V20M3 20h18M9.500 20v-6h5v6",
    /* onze lignes */
    cog: "M9.500 18h5M10.500 21h3M12 3a6 6 0 0 0-3.700 10.700c.7.6 1.100 1.400 1.200 2.300h5c.1-.9.5-1.700 1.200-2.300A6 6 0 0 0 12 3z",
    bes: "M12 21v-9M12 12c0-4 3-6.500 7.500-6.500C19.500 9.500 16.500 12 12 12zM12 16c0-3.200-2.600-5.200-6.500-5.200C5.500 14 8 16 12 16z",
    ide: "M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-3.800 3.500-6 7.500-6s6.900 2.200 7.500 6",
    val: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.700 8.300l-2.200 5.200-5.200 2.200 2.200-5.200z",
    emo: "M3 12.500h4l2.200-6 4 11.500 2.300-5.500H21",
    est: "M11 3.500l1.700 5 5 1.700-5 1.700-1.700 5-1.700-5-5-1.700 5-1.700zM18 15l.9 2.300 2.300.9-2.300.9L18 21.400l-.9-2.300-2.300-.9 2.300-.9z",
    mor: "M12 4v16M8 20h8M5 7h14M5 7l-2.500 6a2.700 2.700 0 0 0 5 0zM19 7l-2.500 6a2.700 2.700 0 0 0 5 0z",
    rel: "M4 5h11.500v8H9l-3 3v-3H4zM18.500 9H20v8h-2v3l-3-3h-4v-1.300",
    cor: "M12 6.700a2.100 2.100 0 1 0 0-4.200 2.100 2.100 0 0 0 0 4.200zM5 9.700h14M12 9.700v5.800M12 15.500l-3.300 6M12 15.500l3.300 6",
    spi: "M3 19l6-10 4 6 2-3 6 7zM17 7.700a2.100 2.100 0 1 0 0-4.200 2.100 2.100 0 0 0 0 4.200z",
    psy: "M12 21c-4 0-6.500-2.600-6.500-6.200C5.500 10 10 8.500 10 3c4 2 8.500 6 8.500 11.500C18.500 18.400 16 21 12 21zM12 21c-1.700 0-2.800-1.200-2.800-2.800 0-2 2.800-3 2.800-5 1.800 1.100 2.800 2.900 2.800 4.900 0 1.700-1.100 2.900-2.800 2.900z",
    /* huit personnages */
    beige: "M3 18.500v-11M3 14.500h18v4M21 14.500v-1a3 3 0 0 0-3-3h-7v4M7 12a1.600 1.600 0 1 0 0-3.200A1.600 1.600 0 0 0 7 12z",
    magenta: "M12 11.500C9.700 9.200 8 8.700 8 6.700A2.200 2.200 0 0 1 12 5.500a2.200 2.200 0 0 1 4 1.200c0 2-1.700 2.500-4 4.800zM12 11.500c-2.300 2.300-2.800 4-4.800 4A2.200 2.200 0 0 1 6 11.500a2.200 2.200 0 0 1 1.200-4M12 11.500c2.300 2.300 2.800 4 4.800 4a2.200 2.200 0 0 0 1.200-4 2.200 2.200 0 0 0-1.200-4M12 11.500c.3 3.500.8 6.500 3 9",
    rouge: "M4 10v4h3l8 4V6l-8 4zM18 9a4.200 4.200 0 0 1 0 6M7 14l1.400 5.500H11L9.700 15.300",
    ambre: "M5.500 4h10a3 3 0 0 1 3 3v13h-10a3 3 0 0 1-3-3zM5.500 17a3 3 0 0 1 3-3h10M9.500 8h5",
    orange: "M4 20h16M6.500 17v-3.500M11.500 17v-7M16.500 17V6M14 8l2.500-2.700L19 8",
    vert: "M8 10.500a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200zM16 10.500a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200zM3.500 19c.3-3.400 2-5.300 4.500-5.300s4 1.700 4 1.700 1.500-1.700 4-1.700 4.200 1.900 4.500 5.300",
    jaune: "M3 13.500a3.900 3.900 0 1 0 7.800 0 3.900 3.900 0 0 0-7.800 0zM13.200 13.500a3.900 3.900 0 1 0 7.800 0 3.900 3.900 0 0 0-7.800 0zM10.800 13c.7-.7 1.700-.7 2.400 0M3.300 12 5 6M20.700 12 19 6",
    turquoise: "M7 18.500h10a4 4 0 0 0 .7-7.950A6 6 0 0 0 6.200 11.600 3.500 3.500 0 0 0 7 18.500z",
    /* premiers mouvements */
    exp: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300 20.500 20.500M8 10.500h5",
    aid: "M12 11.500S8 9 8 6.200A2.200 2.200 0 0 1 12 5a2.200 2.200 0 0 1 4 1.200C16 9 12 11.500 12 11.500zM3.500 15.500 7 14l5 1.500h3a1.500 1.500 0 0 1 0 3h-4M3.500 20 7 18.800l5 1.700 8.500-4.700",
    rir: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM7.800 14c1 1.800 2.500 2.700 4.200 2.700s3.200-.9 4.200-2.700M9 9.500v.1M15 9.500v.1",
    act: "M9.500 6H20M9.500 12H20M9.500 18H20M4 6l1.200 1.200L7.500 5M4 12l1.200 1.200L7.500 11M4 18l1.200 1.200L7.500 17",
    tai: "M4 5h16v11h-7.500L8 20v-4H4zM8.500 10.500h7",
    att: "M13 3 5.500 13.500H11L10 21l8.500-11H13z",
    min: "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 5l3.500 3.500M8.500 5.500v3h-3M19 19l-3.500-3.500M15.500 18.500v-3h3",
    cul: "M9 5h5.500a5 5 0 0 1 0 10H6M9.500 11.500 6 15l3.500 3.500",
    res: "M12 3.500c3.500 4 6 6.800 6 10.300a6 6 0 0 1-12 0C6 10.300 8.500 7.500 12 3.500z",
    /* interface */
    retour: "M15 5l-7 7 7 7", coche: "M5 12.500l4.500 4.500L19 7.500", fleche: "M5 12h14M13 6l6 6-6 6", bas: "M6 9l6 6 6-6",
    pdf: "M6 3h8l5 5v13H6zM14 3v5h5M12 11v6M9.500 14.700 12 17.200l2.500-2.500", envoi: "M4 5h16v14H4zM4 6l8 7 8-7", cle: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.500M12 7.700v.1",
  };
  const svg = (id, x) => `<svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${x || ""}><path d="${P[id] || ""}"/></svg>`;

  const pol = (r, a) => [+(r * Math.cos((a - 90) * Math.PI / 180)).toFixed(2), +(r * Math.sin((a - 90) * Math.PI / 180)).toFixed(2)];
  const arc = (r, a, b) => { const [x, y] = pol(r, a), [u, v] = pol(r, b); return `M${x} ${y}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${u} ${v}`; };
  const secteur = (r0, r1, a, b) => { const [x, y] = pol(r0, a), [u, v] = pol(r1, a), [w, z] = pol(r1, b), [s, t] = pol(r0, b), g = b - a > 180 ? 1 : 0; return `M${x} ${y}L${u} ${v}A${r1} ${r1} 0 ${g} 1 ${w} ${z}L${s} ${t}A${r0} ${r0} 0 ${g} 0 ${x} ${y}Z`; };
  const SPHERE = id => `<radialGradient id="${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#e2e3f5"/><stop offset="1" stop-color="#aeb1d8"/></radialGradient>`;
  const cadre = (x, d) => `<svg class="illu" viewBox="-130 -100 260 200" aria-hidden="true"><defs>${SPHERE("sph-" + x)}</defs>${d}</svg>`;

  const LOGO = [["#b5367a", 273, 357], ["#22b3b2", 3, 87], ["#d8432e", 183, 267], ["#e1a31c", 93, 177]]; /* je, ça, nous, cadre : les couleurs du logo */
  const illus = {
    cotes: () => cadre("cotes", LOGO.map(([c, a, b], i) => `<g class="q q${i}"><path d="${secteur(26, 74, a + 2, b - 2)}" fill="${c}" opacity=".2"/><path d="${arc(84, a, b)}" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/></g>`).join("")
      + ["je", "ca", "nous", "cadre"].map((k, i) => { const [x, y] = pol(50, [315, 45, 225, 135][i]); return `<g transform="translate(${x - 12} ${y - 12})" color="#fff" opacity=".92"><path d="${P[k]}" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></g>`; }).join("") + `<circle r="14" fill="url(#sph-cotes)"/>`),
    lignes: () => { const L = BILAN.q.lignes.ordre, n = BILAN.q.lignes.noms, h = [62, 84, 52, 74, 92, 58, 80, 48, 88, 66, 76]; return cadre("lignes", L.map((k, i) => { const a = i * 360 / 11; return `<path class="pet" style="animation-delay:${.05 * i}s" d="${secteur(26, h[i], a + 2.500, a + 360 / 11 - 2.500)}" fill="${n[k].c}" opacity=".92"/>`; }).join("") + `<circle r="17" fill="url(#sph-lignes)"/>`); },
    voir: () => { const S = BILAN.q.stades.ordre, n = BILAN.q.stades.noms; return cadre("voir", `<g transform="translate(0 74)">` + S.slice().reverse().map((k, i) => { const r = 148 - i * 17; return `<path class="pou" style="animation-delay:${.07 * (7 - i)}s" d="M${-r * .8} 0a${r * .8} ${r} 0 0 1 ${r * 1.6} 0z" fill="${n[k].c}"/>`; }).join("") + `<circle cy="-13" r="8" fill="#fff"/></g>`); },
    ombre: () => cadre("ombre", `<defs><linearGradient id="om" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05061a" stop-opacity=".95"/><stop offset="1" stop-color="#05061a" stop-opacity="0"/></linearGradient><radialGradient id="om2" cx=".3" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#d9b6d6"/><stop offset="1" stop-color="#4b2a5e"/></radialGradient></defs>
      <path d="M-62 64 C-20 46 60 40 128 52 C100 82 10 96 -62 64z" fill="url(#om)"/><path class="coeur-ombre" d="M58 66s-9-5.500-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.500-9 12-9 12z" fill="#e58fc0" opacity=".85"/><circle cx="-48" cy="8" r="52" fill="url(#om2)"/>`),
    eveil: () => cadre("eveil", [92, 70, 48].map((r, i) => `<circle class="halo h${i}" r="${r}" fill="none" stroke="#6fe0dc" stroke-width="1.500" opacity="${.25 + i * .2}"/>`).join("") + `<circle class="halo" r="92" fill="#22b3b2" opacity=".07"/><circle r="20" fill="url(#sph-eveil)"/>`),
  };
  return { svg, illus, P, pol, arc, secteur, SPHERE, LOGO };
})();

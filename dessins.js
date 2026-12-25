// Dessins au trait de l'application (style de la maquette). Clé : indicateur_option.
// Une image images/<clé>.png prend le dessus si elle existe ; sinon dessin ci-dessous ; sinon pictogramme Tabler.
const DESSINS = (() => {
  const tete = (x, y) => "M" + (x - 3.5) + " " + y + "a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0";
  const batt = "M11 15h25a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3H11a3 3 0 0 1 -3 -3V18a3 3 0 0 1 3 -3zM43 21v6";
  const lune = "M28 10a13 13 0 1 0 10 21a10 10 0 0 1 -10 -21z";
  const bouteille = "M20 5h8v6c0 3 6 4 6 10v19a3 3 0 0 1 -3 3H17a3 3 0 0 1 -3 -3V21c0 -6 6 -7 6 -10z";
  const d = {
    batterie_vide: batt,
    batterie_faible: batt + "M13 20v8",
    batterie_correcte: batt + "M13 20v8M18 20v8M23 20v8",
    batterie_pleine: batt + "M13 20v8M18 20v8M23 20v8M28 20v8M33 20v8",
    sommeil_agite: lune + "M8 42c3 -3 5 3 8 0s5 3 8 0s5 3 8 0",
    sommeil_moyen: lune + "M10 42h22",
    sommeil_paisible: lune + "M33 7h6l-6 7h6M40 16h4l-4 5h4",
    sieste_oui: "M8 28v10h32V28M8 28a3 3 0 0 1 6 0v4h20v-4a3 3 0 0 1 6 0M12 38v4M36 38v4M17 15h6l-6 8h6M28 7h7l-7 9h7",
    stress_calme: "M12 36c0 -14 10 -24 24 -24c0 14 -10 24 -24 24zM12 36l14 -14",
    stress_tendu: "M6 24c4 -8 8 8 12 0s8 8 12 0s8 8 12 0",
    stress_tempete: "M14 30a7 7 0 0 1 1 -14a10 10 0 0 1 19 2a6 6 0 0 1 0 12M25 27l-4 8h6l-4 8",
    sport_repos: tete(24, 13) + "M24 17v9M8 26v10h32V26M8 26a3 3 0 0 1 6 0v4h20v-4a3 3 0 0 1 6 0M12 36v4M36 36v4",
    sport_marche: tete(26, 9) + "M25 14l-3 10l5 5v11M22 24l-4 15M24 16l6 5M24 16l-6 5",
    sport_doux: tete(24, 10) + "M24 14v14M24 18l-8 -7M24 18l8 -7M24 28l-6 12M24 28l6 12",
    sport_intense: tete(31, 9) + "M29 14l-6 10l6 5l-3 11M23 24l-8 3M28 16l8 4M29 29l8 3M6 20h6M4 26h6",
    eau_moins_1l: bouteille + "M19 38h10",
    eau_1l_1l5: bouteille + "M19 38h10M19 33h10",
    eau_1l5_2l: bouteille + "M19 38h10M19 33h10M19 28h10",
    eau_plus_2l: bouteille + "M19 38h10M19 33h10M19 28h10M19 23h10",
    kine_fait: tete(9, 31) + "M14 34h14l10 -16M28 34l6 -5l5 5M6 41h36",
    alcool_aucun: "M17 8h14l-1 13a6 6 0 0 1 -12 0zM24 27v12M17 39h14M9 9l30 30",
    alcool_un_deux: "M17 8h14l-1 13a6 6 0 0 1 -12 0zM24 27v12M17 39h14M18.5 17h11",
    alcool_plus: "M9 10h12l-1 11a5 5 0 0 1 -10 0zM15 26v10M10 36h10M27 10h12l-1 11a5 5 0 0 1 -10 0zM33 26v10M28 36h10M10.5 16h9M28.5 16h9",
  };
  const svg = {};
  for (const [k, p] of Object.entries(d)) {
    svg[k] = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>';
  }
  return svg;
})();

// ---------- Corps : silhouettes de dos et de face, vignettes assorties ----------
const CORPS = (() => {
  // Moitié droite (décalages depuis l'axe), l'autre moitié est son miroir.
  const X = 80, demi = [
    ["M", 8, 40], ["C", 8, 48, 8, 52, 11, 55], ["C", 17, 60, 30, 61, 38, 65], ["C", 47, 69, 50, 78, 50, 89],
    ["C", 51, 104, 53, 118, 55, 132], ["C", 58, 147, 60, 160, 61, 176], ["C", 66, 186, 66, 196, 62, 205], ["C", 59, 209, 55, 205, 54, 198],
    ["C", 53, 190, 52, 184, 52, 177], ["C", 49, 163, 46, 151, 43, 137], ["C", 40, 124, 38, 112, 36, 98],
    ["C", 36, 112, 30, 122, 30, 136], ["C", 30, 150, 37, 158, 38, 174], ["C", 40, 200, 36, 226, 32, 256], ["L", 7, 256], ["C", 7, 232, 5, 208, 0, 190]];
  const trace = s => "M" + X + " 40" + demi.map(([c, ...p]) => (c === "M" ? "L" : c) + p.map((v, k) => k % 2 ? v : X + s * v).join(" ")).join("") + "Z";
  const forme = '<ellipse cx="80" cy="24" rx="14.5" ry="18.5"/><path d="' + trace(1) + '"/><path d="' + trace(-1) + '"/>';
  const vertebres = Array.from({ length: 15 }, (_, k) => '<rect x="' + (78 - k * .06) + '" y="' + (50 + k * 7.7).toFixed(1) + '" width="' + (4 + k * .12).toFixed(1) + '" height="4.4" rx="1.8"/>').join("");
  const zones = { cervicales: ["dos", 80, 54, 15, 14], dos: ["dos", 80, 145, 25, 18], ventre: ["face", 80, 138, 23, 25] };
  const details = {
    dos: '<g class="vert">' + vertebres + '</g><path d="M66 78c-9 3 -13 12 -9 24c5 1 9 -3 11 -9M94 78c9 3 13 12 9 24c-5 1 -9 -3 -11 -9M80 172v18M60 193c6 5 14 4 19 -2M100 193c-6 5 -14 4 -19 -2"/>',
    face: '<path d="M76 66c-9 -4 -20 -3 -29 1M84 66c9 -4 20 -3 29 1M54 96c7 8 19 8 25 1M106 96c-7 8 -19 8 -25 1M80 97v32M80 144v3M55 164c7 6 14 14 21 22M105 164c-7 6 -14 14 -21 22"/>',
  };
  const vue = (nom, titre, visibles, couleur, active) => {
    const z = visibles.filter(id => zones[id][0] === nom);
    const e = (id, plus) => { const [, x, y, a, b] = zones[id]; return 'cx="' + x + '" cy="' + y + '" rx="' + (a + plus) + '" ry="' + (b + plus) + '"'; };
    return '<svg viewBox="8 0 144 246" aria-hidden="true"><defs>' +
      '<linearGradient id="cg_' + nom + '" gradientUnits="userSpaceOnUse" x1="30" y1="10" x2="130" y2="220"><stop offset="0" stop-color="var(--corps1)"/><stop offset="1" stop-color="var(--corps2)"/></linearGradient>' +
      '<linearGradient id="cf_' + nom + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<mask id="cm_' + nom + '" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="260"><rect width="160" height="246" fill="url(#cf_' + nom + ')"/></mask>' +
      '<clipPath id="cc_' + nom + '">' + forme + '</clipPath>' +
      z.map(id => '<radialGradient id="ch_' + id + '"><stop offset=".35" stop-color="' + (couleur(id) || "transparent") + '"/><stop offset="1" stop-color="' + (couleur(id) || "transparent") + '" stop-opacity="0"/></radialGradient>').join("") +
      '</defs><g mask="url(#cm_' + nom + ')"><g fill="url(#cg_' + nom + ')">' + forme + '</g><g class="det">' + details[nom] + '</g></g>' +
      z.map(id => (couleur(id) ? '<ellipse class="halo" clip-path="url(#cc_' + nom + ')" ' + e(id, 9) + ' fill="url(#ch_' + id + ')"/>' : "") +
        '<ellipse class="repz' + (id === active ? " active" : "") + '" ' + e(id, 0) + '/>' +
        (id === active ? '<ellipse class="onde" ' + e(id, 0) + '/>' : "") +
        '<ellipse class="touche" data-zone="' + id + '" ' + e(id, 13) + '/>').join("") + '</svg><small>' + titre + '</small>';
  };
  return { vue, zones };
})();
// Vignettes : la partie du corps en retrait, l'état au premier plan.
(() => {
  const base = {
    cervicales: "M24 2.5a7 8 0 0 1 7 8c0 4 -1.6 6.500 -3 8.500v3.500c0 4 11 3.500 15 9.500M24 2.500a7 8 0 0 0 -7 8c0 4 1.600 6.500 3 8.500v3.500c0 4 -11 3.500 -15 9.500",
    dos: "M9 3c1 9 5 13 4 21c-.6 6 -5 11 -5 21M39 3c-1 9 -5 13 -4 21c.6 6 5 11 5 21M24 3v3M24 10v3",
  };
  const y = { cervicales: 35, dos: 27 };
  const etats = {
    libre: v => '<circle cx="24" cy="' + v + '" r="5"/>',
    gene: v => '<path d="M14 ' + v + 'c3.300 -5 6.700 -5 10 0s6.700 5 10 0"/>',
    tension: v => '<path d="M15.500 ' + v + "h5M17.500 " + (v - 3) + "l3 3l-3 3M32.500 " + v + "h-5M30.500 " + (v - 3) + "l-3 3l3 3M24 " + (v - 6) + "v12" + '"/>',
    douleur: v => '<circle cx="24" cy="' + v + '" r="2.600" fill="currentColor"/><path d="' + [0, 60, 120, 180, 240, 300].map(a => { const c = Math.cos((a + 30) * Math.PI / 180), s = Math.sin((a + 30) * Math.PI / 180); return "M" + (24 + 6 * c).toFixed(1) + " " + (v + 6 * s).toFixed(1) + "L" + (24 + 9 * c).toFixed(1) + " " + (v + 9 * s).toFixed(1); }).join("") + '"/>',
  };
  const svg = c => '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + c + "</svg>";
  for (const z of ["cervicales", "dos"]) for (const e in etats) if (e !== "gene" || z === "cervicales") DESSINS[z + "_" + e] = svg('<path class="fondz" d="' + base[z] + '"/>' + etats[e](y[z]));
  // Ventre : buste de profil, seule la ligne avant change.
  const profil = { gonfle: "M29 4c3 6 1 9 3 13c10 5 10 20 -2 25v3", neutre: "M29 4c3 6 2 10 2 14c4 6 4 17 -1 24v3", plat: "M29 4c3 6 1 10 1 14c0 8 0 17 0 24v3" };
  for (const k in profil) DESSINS["ventre_" + k] = svg('<path class="fondz" d="M15 4c-4 7 -3 13 0 20c2 6 -2 11 -2 21"/><path d="' + profil[k] + '"/>');
  for (const k in DESSINS) DESSINS[k] = DESSINS[k].replace(/<path /g, '<path pathLength="1" ');
})();

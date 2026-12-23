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

// Silhouette de face (carte « Corps ») : contour + zones colorables.
const SILHOUETTE = {
  contour: "M60 8a15 15 0 1 0 0.01 0zM52 40h16v8c14 2 24 8 26 18l6 52M28 118l6 -52c2 -10 12 -16 26 -18M40 74v58l-4 60M80 74v58l4 60M60 140v52",
  zones: {
    cervicales: "M50 38h20v12l8 4h-36l8 -4z",
    ventre: "M46 92h28v22h-28z",
    dos: "M38 118h10v16h-10zM72 118h10v16h-10z",
  },
};

"use strict";
// Données stockées uniquement sur l'appareil (localStorage).
// Format : { "AAAA-MM-JJ": { batterie: "pleine", ..., off, note, etiquettes: [...], sport_type, sport_duree, meteo } }
const CLE = "suivi_quotidien_v1";
const CLE_PREFS = "suivi_quotidien_prefs";
const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MOIS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const MOIS_COURTS = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const VUES = ["checkin", "calendrier", "remarques", "reglages"];

const params = new URLSearchParams(location.search);
const etat = {
  vue: VUES.includes(params.get("vue")) ? params.get("vue") : "checkin",
  date: cleDate(new Date()), mois: debutMois(new Date()), indCal: "mosaique", modeCal: "mois",
  zone: ZONES_CORPS[0], anim: null,
};

// ---------- Dates ----------
function cleDate(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function versDate(cle) { const [a, m, j] = cle.split("-").map(Number); return new Date(a, m - 1, j); }
function debutMois(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function ajouterJours(cle, n) { const d = versDate(cle); d.setDate(d.getDate() + n); return cleDate(d); }
function aujourdhui() { return cleDate(new Date()); }
function libelleDate(cle) {
  const auj = aujourdhui();
  if (cle === auj) return "Aujourd'hui";
  if (cle === ajouterJours(auj, -1)) return "Hier";
  const t = versDate(cle).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function joursEntre(a, b) { return Math.round((versDate(b) - versDate(a)) / 86400000); }

// ---------- Stockage ----------
function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
function ecrire(d) { localStorage.setItem(CLE, JSON.stringify(d)); }
function entree(cle) { return lire()[cle] || {}; }
function estVide(e) {
  return !e.off && !(e.note || "").trim() && !(e.etiquettes || []).length && !e.sport_type && !e.sport_duree &&
    !INDICATEURS.some(i => e[i.id]);
}
function majEntree(cle, maj) {
  const d = lire();
  const e = Object.assign({}, d[cle], maj);
  for (const k of Object.keys(e)) if (e[k] == null) delete e[k];
  if (e.sport === "repos" || !e.sport) { delete e.sport_type; delete e.sport_duree; }
  for (const i of INDICATEURS) if (i.si && e[i.dans] !== i.si) delete e[i.id];
  // Une journée sans aucune info est supprimée (jour neutre, pas « raté »). La météo seule ne compte pas.
  if (estVide(e)) delete d[cle]; else d[cle] = e;
  ecrire(d);
  if (d[cle]) completerMeteo(cle);
}

function lirePrefs() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(CLE_PREFS)) || {}; } catch (e) {}
  const ids = INDICATEURS.filter(i => !i.dans).map(i => i.id);
  const ordre = (p.ordre || []).filter(id => ids.includes(id));
  // Un indicateur ajouté dans config.js se place après celui qui le précède, sans toucher à l'ordre choisi.
  ids.forEach((id, k) => { if (!ordre.includes(id)) ordre.splice(k ? ordre.indexOf(ids[k - 1]) + 1 : 0, 0, id); });
  return { affichage: "tableau", accent: ACCENTS[0][0], theme: "auto", masques: [], dernierExport: null, meteo: null, ...p, ordre };
}
function majPrefs(maj) { localStorage.setItem(CLE_PREFS, JSON.stringify({ ...lirePrefs(), ...maj })); }

// ---------- Utilitaires d'affichage ----------
const imagesPerso = {};
function pictogramme(indId, opt) {
  const span = document.createElement("span");
  span.className = "pic";
  const cle = indId + "_" + opt[0];
  span.innerHTML = DESSINS[cle] || ICONES[opt[2]] || "";
  const placer = () => { const img = new Image(); img.alt = ""; img.src = imagesPerso[cle]; span.replaceChildren(img); };
  if (imagesPerso[cle]) placer();
  else if (imagesPerso[cle] !== false && location.protocol.startsWith("http")) {
    const test = new Image();
    test.onload = () => { imagesPerso[cle] = test.src; placer(); };
    test.onerror = () => { imagesPerso[cle] = false; };
    test.src = "images/" + cle + ".png";
  }
  return span;
}
function el(tag, attrs, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "style" && v && typeof v === "object") { for (const [p, val] of Object.entries(v)) if (val != null) { if (p.startsWith("--")) e.style.setProperty(p, val); else e.style[p] = val; } }
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of enfants) if (c != null && c !== false) e.append(c);
  return e;
}
function svgEl(html) { const s = el("span", { class: "svg" }); s.innerHTML = html; return s; }
function icone(nom) { return svgEl(ICONES[nom] || ""); }
function indicateur(id) { return INDICATEURS.find(i => i.id === id); }
function libelleOption(ind, optId) { const o = ind.options.find(o => o[0] === optId); return o ? o[1] : ""; }
function couleurOption(ind, optId) {
  const k = ind.options.findIndex(o => o[0] === optId);
  return k < 0 ? null : couleurRang(ind, k);
}
// Paysage : pastels par position. Tableau de bord : nuances de l'accent.
function couleurRang(ind, k) {
  const o = ind.options;
  if (enTableau()) return nuance(o.length < 2 ? 1 : .24 + .76 * k / (o.length - 1));
  return o[k][3] || COULEURS[o.slice(0, k).filter(x => !x[3]).length % COULEURS.length];
}
function enTableau() { return document.documentElement.dataset.affichage === "tableau"; }
function nuance(t) {
  const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), a = h(lirePrefs().accent), f = h("#1a2759");
  return "rgb(" + a.map((x, i) => Math.round(f[i] + (x - f[i]) * t)).join(",") + ")";
}

function tuileOption(ind, opt, k, sel, onclick) {
  const cle = ind.id + "_" + opt[0];
  return el("button", {
    class: "opt" + (sel ? " sel" : "") + (sel && etat.anim === cle ? " anim" : ""),
    style: sel ? { "--c": couleurRang(ind, k) } : null,
    "aria-pressed": sel ? "true" : "false", onclick,
  }, pictogramme(ind.id, opt), el("span", { class: "lib" }, opt[1]));
}
function choisir(cle, indId, optId, actuel) {
  etat.anim = actuel === optId ? null : indId + "_" + optId;
  majEntree(cle, { [indId]: actuel === optId ? null : optId });
  rendre();
}
function puce(libelle, sel, onclick) {
  return el("button", { class: "puce" + (sel ? " sel" : ""), "aria-pressed": sel ? "true" : "false", onclick }, libelle);
}

// ---------- Vue : check-in ----------
function carteIndicateur(ind, e) {
  const choix = el("div", { class: "choix" });
  ind.options.forEach((opt, k) => choix.append(tuileOption(ind, opt, k, e[ind.id] === opt[0], () => choisir(etat.date, ind.id, opt[0], e[ind.id]))));
  const carte = el("section", { class: "carte ind" }, el("h2", {}, ind.nom), choix);
  if (ind.repere) carte.append(el("p", { class: "petit repere" }, ind.repere));
  for (const p of INDICATEURS.filter(i => i.dans === ind.id && (!i.si || e[ind.id] === i.si))) {
    const puces = el("div", { class: "puces" });
    for (const [id, lib] of p.options) puces.append(puce(lib, e[p.id] === id, () => choisir(etat.date, p.id, id, e[p.id])));
    carte.append(el("div", { class: "precision" }, el("span", { class: "petit" }, p.question), puces));
  }
  if (ind.id === "sport" && e.sport && e.sport !== "repos") {
    const types = el("div", { class: "puces" }), durees = el("div", { class: "puces" });
    for (const [id, lib] of SPORT_TYPES) types.append(puce(lib, e.sport_type === id, () => { majEntree(etat.date, { sport_type: e.sport_type === id ? null : id }); rendre(); }));
    for (const [id, lib] of SPORT_DUREES) durees.append(puce(lib, e.sport_duree === id, () => { majEntree(etat.date, { sport_duree: e.sport_duree === id ? null : id }); rendre(); }));
    carte.append(el("div", { class: "precision" }, el("span", { class: "petit" }, "Quoi ?"), types, el("span", { class: "petit" }, "Combien de temps ?"), durees));
  }
  return carte;
}

function carteCorps(zones, e) {
  if (!zones.includes(etat.zone)) etat.zone = zones[0];
  const vues = el("div", { class: "corps-vues" + (etat.anim && zones.some(z => etat.anim.startsWith(z + "_")) ? " vient" : "") });
  for (const [nom, titre] of [["dos", "De dos"], ["face", "De face"]]) {
    if (!zones.some(z => CORPS.zones[z][0] === nom)) continue;
    const f = el("div", { class: "figure" });
    f.innerHTML = CORPS.vue(nom, titre, zones, z => couleurOption(indicateur(z), e[z]), etat.zone);
    vues.append(f);
  }
  vues.addEventListener("click", ev => { const z = ev.target.dataset && ev.target.dataset.zone; if (z) { etat.zone = z; rendre(); } });
  const boutons = el("div", { class: "zones3" });
  for (const z of zones) {
    const ind = indicateur(z);
    boutons.append(el("button", { class: "zone-btn" + (z === etat.zone ? " active" : ""), "aria-pressed": z === etat.zone ? "true" : "false", onclick: () => { etat.zone = z; rendre(); } },
      el("b", {}, ind.nom), el("small", {}, el("i", { style: { background: couleurOption(ind, e[z]) || "transparent" } }), e[z] ? libelleOption(ind, e[z]) : "Pas noté")));
  }
  const ind = indicateur(etat.zone);
  const choix = el("div", { class: "choix" });
  ind.options.forEach((opt, k) => choix.append(tuileOption(ind, opt, k, e[ind.id] === opt[0], () => choisir(etat.date, ind.id, opt[0], e[ind.id]))));
  return el("section", { class: "carte ind corps" }, el("h2", {}, "Corps"),
    vues, boutons, choix);
}

function bandeaux(v) {
  const d = lire(), p = lirePrefs(), auj = aujourdhui();
  const nb = Object.keys(d).length;
  if (nb >= 7 && (!p.dernierExport || joursEntre(p.dernierExport, auj) > 30)) {
    v.append(el("div", { class: "bandeau" },
      el("span", {}, p.dernierExport ? "Ta dernière sauvegarde date de plus d'un mois." : "Tu n'as encore jamais sauvegardé tes données."),
      el("button", { class: "lien", onclick: () => { exporterJSON(); rendre(); } }, "Sauvegarder")));
  }
  const hier = ajouterJours(auj, -1);
  if (etat.date === auj && !d[hier] && new Date().getHours() < 14) {
    v.append(el("div", { class: "bandeau" }, el("span", {}, "Tu veux compléter hier ?"),
      el("button", { class: "lien", onclick: () => { etat.date = hier; rendre(); } }, "Compléter hier")));
  }
}

function vueCheckin() {
  const auj = aujourdhui();
  const d = lire();
  const e = d[etat.date] || {};
  const prefs = lirePrefs();
  const visibles = prefs.ordre.filter(id => !prefs.masques.includes(id));
  const nb = INDICATEURS.filter(i => e[i.id] && visibles.includes(i.dans || i.id)).length;
  const v = el("div", { class: e.off ? "off" : "" });
  const accueil = etat.date === auj
    ? ACCUEILS[Math.floor(versDate(auj) / 86400000) % ACCUEILS.length]
    : "Tu complètes une journée passée. Rien ne presse.";

  const mois = etat.date.slice(0, 7);
  const nbMois = Object.keys(d).filter(k => k.startsWith(mois) && !d[k].off).length;
  const tableau = enTableau();
  if (tableau) v.append(enteteTableau(auj), resumeTableau(d, visibles, nb, nbMois, e.off ? "Journée off" : accueil));
  else v.append(hero("Mon quotidien", e.off ? "Journée off" : accueil,
    nbMois + (nbMois > 1 ? " jours notés ce mois-ci." : " jour noté ce mois-ci.")));
  if (!tableau) v.append(el("div", { class: "entete navjour" },
    el("button", { class: "btn-ic", "aria-label": "Jour précédent", onclick: () => { etat.date = ajouterJours(etat.date, -1); rendre(); } }, icone("chevron-left")),
    el("div", { class: "titre" }, el("h1", {}, libelleDate(etat.date))),
    el("button", { class: "btn-ic", "aria-label": "Jour suivant", disabled: etat.date >= auj ? "" : false,
      onclick: () => { if (etat.date < auj) { etat.date = ajouterJours(etat.date, 1); rendre(); } } }, icone("chevron-right"))));

  bandeaux(v);

  const veille = d[ajouterJours(etat.date, -1)] || {};
  const actions = el("div", { class: "actions" });
  if (!e.off && nb === 0 && INDICATEURS.some(i => veille[i.id])) {
    actions.append(el("button", { class: "bouton", onclick: () => {
      const copie = {};
      for (const i of INDICATEURS) if (veille[i.id]) copie[i.id] = veille[i.id];
      for (const k of ["sport_type", "sport_duree"]) if (veille[k]) copie[k] = veille[k];
      majEntree(etat.date, copie); rendre();
    } }, "Comme hier"));
  }
  actions.append(el("button", { class: "bouton pointille" + (e.off ? " actif" : ""), onclick: () => { majEntree(etat.date, { off: !e.off }); rendre(); } },
    e.off ? "Journée off : touche pour reprendre" : "Journée off"));
  v.append(actions);

  const zonesVisibles = visibles.filter(id => ZONES_CORPS.includes(id));
  let corpsPlace = false;
  if (tableau) v.append(grilleTableau(visibles, zonesVisibles, e));
  else for (const id of visibles) {
    if (ZONES_CORPS.includes(id)) {
      if (!corpsPlace) { v.append(carteCorps(zonesVisibles, e)); corpsPlace = true; }
      continue;
    }
    v.append(carteIndicateur(indicateur(id), e));
  }

  const etiq = el("div", { class: "puces" });
  const sel = e.etiquettes || [];
  for (const [id, lib] of ETIQUETTES) etiq.append(puce(lib, sel.includes(id), () => {
    majEntree(etat.date, { etiquettes: sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id] }); rendre();
  }));
  v.append(el("section", { class: "carte" }, el("h2", {}, "Contexte"), etiq));

  const note = el("textarea", { placeholder: "Un mot sur ta journée ? (facultatif)", "aria-label": "Note du jour" });
  note.value = e.note || "";
  note.addEventListener("change", () => majEntree(etat.date, { note: note.value }));
  v.append(el("section", { class: "carte" }, el("h2", {}, "Note"), note));

  const nbRep = Object.keys(e).filter(k => INDICATEURS.some(i => i.id === k)).length;
  v.append(el("p", { class: "merci" }, e.off ? "Repose-toi bien." :
    nbRep ? nbRep + " réponse" + (nbRep > 1 ? "s" : "") + " enregistrée" + (nbRep > 1 ? "s" : "") + " automatiquement"
      : "Rien de saisi pour l'instant, et c'est très bien aussi."));
  etat.anim = null;
  return v;
}

// ---------- Affichage « Tableau de bord » (accueil) ----------
// Mêmes réponses et mêmes enregistrements que l'affichage Paysage : seule la présentation change.
function anneau(n, allumes, taille, r, trait) {
  const c = taille / 2, pas = 2 * Math.PI / n, jeu = Math.min(pas * .3, (trait / 2 + 2) / r);
  const pt = a => (c + r * Math.sin(a)).toFixed(2) + " " + (c - r * Math.cos(a)).toFixed(2);
  let s = "";
  for (let k = 0; k < n; k++) s += '<path class="' + (k < allumes ? "plein" : "") + '" d="M' + pt(k * pas + jeu) + "A" + r + " " + r + " 0 " + (pas - 2 * jeu > Math.PI ? 1 : 0) + " 1 " + pt((k + 1) * pas - jeu) + '"/>';
  return '<svg class="arcs" viewBox="0 0 ' + taille + " " + taille + '" stroke-width="' + trait + '" aria-hidden="true">' + s + "</svg>";
}
function enteteTableau(auj) {
  const aller = n => { etat.date = ajouterJours(etat.date, n); rendre(); };
  const relatif = etat.date >= ajouterJours(auj, -1), jour = versDate(etat.date);
  const long = jour.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return el("header", { class: "tete" },
    el("div", {}, el("p", { class: "lab" }, relatif ? long : String(jour.getFullYear())), el("h1", { class: relatif ? "" : "long" }, libelleDate(etat.date))),
    el("button", { class: "btn-ic", "aria-label": "Jour précédent", onclick: () => aller(-1) }, icone("chevron-left")),
    el("button", { class: "btn-ic", "aria-label": "Jour suivant", disabled: etat.date >= auj ? "" : false, onclick: () => { if (etat.date < auj) aller(1); } }, icone("chevron-right")));
}
function resumeTableau(d, visibles, nb, nbMois, phrase) {
  const rond = el("div", { class: "rond" });
  rond.innerHTML = anneau(INDICATEURS.filter(i => visibles.includes(i.dans || i.id)).length || 1, nb, 138, 62, 9);
  rond.append(el("div", {}, el("b", {}, String(nb)), el("span", { class: "lab" }, nb > 1 ? "réponses" : "réponse")));
  const g = el("div", { class: "tuiles resume" }, el("section", { class: "carte haute" }, rond, el("p", {}, phrase)),
    el("section", { class: "carte" + (visibles.includes("batterie") ? "" : " haute") }, el("h2", {}, "Ce mois-ci"),
      el("p", { class: "nombre" }, el("b", {}, String(nbMois)), nbMois > 1 ? " jours notés" : " jour noté")));
  if (visibles.includes("batterie")) {
    const ind = indicateur("batterie"), barres = el("div", { class: "barres7" });
    for (let j = 6; j >= 0; j--) {
      const cle = ajouterJours(etat.date, -j), e = d[cle] || {}, k = e.off ? -1 : ind.options.findIndex(o => o[0] === e.batterie);
      barres.append(el("div", { class: j ? "" : "jourj" }, el("i", { class: k < 0 ? "rien" : "", style: { height: k < 0 ? "5px" : (k + 1) * 11 + "px" } }), JOURS[(versDate(cle).getDay() + 6) % 7].charAt(0)));
    }
    g.append(el("section", { class: "carte" }, el("h2", {}, "Batterie, 7 jours"), barres));
  }
  return g;
}
function valeurTableau(ind, e) {
  const t = e[ind.id] ? libelleOption(ind, e[ind.id]) : "Pas noté";
  return el("p", { class: "valeur" + (e[ind.id] ? "" : " rien") + (t.length > 9 ? " long" : "") }, t);
}
function choixTableau(ind, e) {
  const c = el("div", { class: "choix" });
  ind.options.forEach((o, k) => c.append(tuileOption(ind, o, k, e[ind.id] === o[0], () => choisir(etat.date, ind.id, o[0], e[ind.id]))));
  return c;
}
function carteTableau(ind, e, taille) {
  // Carte habituelle (réponses et précisions inchangées), avec la réponse en grand et un repère visuel.
  const c = carteIndicateur(ind, e);
  c.classList.add("t-" + ind.id);
  if (taille) c.classList.add(taille);
  c.querySelector("h2").after(valeurTableau(ind, e));
  if (ind.id === "batterie") {
    const a = el("div", { class: "arc-bat" });
    a.innerHTML = anneau(ind.options.length, ind.options.findIndex(o => o[0] === e.batterie) + 1, 76, 33, 8) + '<svg class="eclair" viewBox="0 0 76 76" aria-hidden="true"><path d="M41 24l-11 16h8l-3 12l11 -16h-8z"/></svg>';
    c.prepend(a);
  }
  if (ind.id === "sommeil" && taille === "haute") {
    const g = el("div", { class: "grand-pic" + (e.sommeil ? "" : " rien") });
    g.innerHTML = DESSINS["sommeil_" + (e.sommeil || "paisible")];
    c.querySelector(".valeur").after(g);
  }
  if (ind.id === "eau") {
    const n = ind.options.findIndex(o => o[0] === e.eau);
    c.querySelectorAll(".opt").forEach((o, k) => { if (k < n) o.classList.add("atteint"); });
  }
  return c;
}
function corpsTableau(zones, e) {
  const figures = el("div", { class: "figures" }), lignes = el("div", { class: "lignes" });
  for (const [nom, titre] of [["dos", "De dos"], ["face", "De face"]]) {
    if (!zones.some(z => CORPS.zones[z][0] === nom)) continue;
    const f = el("div", { class: "figure" });
    f.innerHTML = CORPS.vue(nom, titre, zones, z => couleurOption(indicateur(z), e[z]), null);
    figures.append(f);
  }
  for (const z of ["cervicales", "dos", "ventre"].filter(z => zones.includes(z))) {
    const ind = indicateur(z);
    lignes.append(el("div", {}, el("div", { class: "ligne-zone" }, el("h3", {}, ind.nom), valeurTableau(ind, e)), choixTableau(ind, e)));
  }
  return el("section", { class: "carte ind large t-corps" }, el("h2", {}, "Corps"), el("div", { class: "corps2" }, figures, lignes));
}
function grilleTableau(visibles, zones, e) {
  const g = el("div", { class: "tuiles" }), taille = {};
  const ids = visibles.filter(id => !ZONES_CORPS.includes(id));
  for (const id of ids) taille[id] = TAILLES[id] || "";
  // Pas de trou dans la grille, quels que soient l'ordre et les indicateurs masqués.
  const simples = ids.filter(id => !taille[id]);
  if (simples.length % 2) taille[simples[simples.length - 1]] = "large";
  // La carte haute n'est gardée que si les autres viennent se ranger à côté (placement simulé, comme le navigateur).
  const suite = visibles.filter((id, k) => !ZONES_CORPS.includes(id) || k === visibles.findIndex(x => ZONES_CORPS.includes(x)));
  const pris = [[], []];
  for (const id of suite) {
    const t = ZONES_CORPS.includes(id) ? "large" : taille[id];
    for (let r = 0, pose = false; !pose; r++) for (let c = 0; c < 2 && !pose; c++) {
      const cases = t === "large" ? [[0, r], [1, r]] : t === "haute" ? [[c, r], [c, r + 1]] : [[c, r]];
      if (cases.some(([a, b]) => pris[a][b])) continue;
      for (const [a, b] of cases) pris[a][b] = true;
      pose = true;
    }
  }
  const lignes = Math.max(pris[0].length, pris[1].length);
  for (let r = 0; r < lignes; r++) if (!pris[0][r] || !pris[1][r]) for (const id of ids) if (taille[id] === "haute") taille[id] = "large";
  let corps = false;
  for (const id of visibles) {
    if (!ZONES_CORPS.includes(id)) g.append(carteTableau(indicateur(id), e, taille[id]));
    else if (!corps) { g.append(corpsTableau(zones, e)); corps = true; }
  }
  return g;
}

// ---------- Style Paysage : en-tête, jour choisi, frise ----------
function hero(haut, titre, suite) {
  const sombre = themeSombre();
  return el("header", { class: "hero" },
    el("div", { class: "hero-haut" }, haut, enTableau() ? null : el("button", { class: "ambiance", onclick: () => { majPrefs({ theme: sombre ? "clair" : "sombre" }); appliquerTheme(); rendre(); } }, sombre ? "Voir en clair" : "Voir en sombre")),
    el("h1", { class: "grand" }, titre), suite ? el("p", { class: "suite" }, suite) : null);
}
function carteJour(cle, e) {
  const c = el("section", { class: "carte" }, el("div", { class: "jour-tete" }, el("h2", {}, libelleDate(cle)),
    el("button", { class: "lien", onclick: () => changerVue("checkin") }, e ? "Modifier" : "Noter")));
  if (!e || e.off) { c.append(el("p", { class: "petit" }, e ? "Journée off." : "Rien de noté ce jour-là.")); return c; }
  const r = el("div", { class: "reponses" });
  for (const i of INDICATEURS) if (e[i.id] && !i.dans) {
    const o = i.options.find(o => o[0] === e[i.id]);
    r.append(el("div", { class: "rep" }, pictogramme(i.id, o), el("div", {}, el("b", {}, o[1]), el("small", {}, i.nom))));
  }
  c.append(r);
  return c;
}
function carteFrise(d, ind) {
  const auj = aujourdhui(), f = el("div", { class: "frise" });
  const lundi = ajouterJours(auj, -((versDate(auj).getDay() + 6) % 7));
  let vu = "";
  for (let s = 11; s >= 0; s--) {
    const deb = ajouterJours(lundi, -7 * s), mois = MOIS_COURTS[versDate(deb).getMonth()];
    const b = el("button", { class: "sem", "aria-label": "Semaine du " + versDate(deb).toLocaleDateString("fr-FR"), onclick: () => { etat.date = deb; etat.mois = debutMois(versDate(deb)); rendre(); } });
    for (let j = 0; j < 7; j++) { const c = ajouterJours(deb, j), e = d[c] || {}; b.append(el("i", { class: c > auj ? "fut" : "", style: { background: e.off ? null : couleurOption(ind, e[ind.id]) } })); }
    b.append(el("span", {}, mois === vu ? "" : mois)); vu = mois; f.append(b);
  }
  return el("section", { class: "carte" }, el("h2", {}, "12 dernières semaines : " + ind.nom.toLowerCase()), f);
}

// ---------- Vue : calendrier ----------
function caseMosaique(e) {
  const m = el("span", { class: "mosaique" });
  for (const id of MOSAIQUE) m.append(el("span", { style: { background: couleurOption(indicateur(id), e[id]) || "transparent" } }));
  return m;
}
function barreRepartition(ind, jours) {
  const comptes = ind.options.map(o => jours.filter(e => e[ind.id] === o[0]).length);
  const total = comptes.reduce((a, b) => a + b, 0);
  const barre = el("div", { class: "barre" });
  const leg = el("div", { class: "legende" });
  ind.options.forEach((o, k) => {
    if (comptes[k]) barre.append(el("span", { style: { background: couleurRang(ind, k), flexGrow: comptes[k] } }));
    leg.append(el("span", {}, el("i", { style: { background: couleurRang(ind, k) } }), o[1] + " " + comptes[k]));
  });
  if (!total) barre.append(el("span", { class: "rien" }, "Pas encore de réponse"));
  return el("div", { class: "bilan-ligne" }, el("div", { class: "bilan-titre" }, el("b", {}, ind.nom), el("small", {}, total + " jour" + (total > 1 ? "s" : ""))), barre, leg);
}

function vueCalendrier() {
  const d = lire();
  const auj = aujourdhui();
  const v = el("div");
  const annee = etat.modeCal === "annee";
  if (annee && etat.indCal === "mosaique") etat.indCal = INDICATEURS[0].id;
  const m = etat.mois, an = m.getFullYear(), mo = m.getMonth();
  const ceMois = debutMois(new Date());

  // En-tête
  const prec = annee ? () => { etat.mois = new Date(an - 1, mo, 1); rendre(); } : () => { etat.mois = new Date(an, mo - 1, 1); rendre(); };
  const suivDispo = annee ? an < ceMois.getFullYear() : m < ceMois;
  const suiv = () => { if (suivDispo) { etat.mois = annee ? new Date(an + 1, mo, 1) : new Date(an, mo + 1, 1); rendre(); } };
  const cles = Object.keys(d).filter(k => annee ? k.startsWith(an + "-") : k.startsWith(an + "-" + String(mo + 1).padStart(2, "0")));
  const nbCheck = cles.filter(k => !d[k].off).length;
  v.append(hero("Calendrier", nbCheck + (nbCheck > 1 ? " jours notés " : " jour noté ") + (annee ? "en " + an : (m.getTime() === ceMois.getTime() ? "ce mois-ci" : "en " + MOIS[mo])) + ".", "Touche un jour pour le revoir."));
  v.append(el("div", { class: "entete navjour" },
    el("button", { class: "btn-ic", "aria-label": annee ? "Année précédente" : "Mois précédent", onclick: prec }, icone("chevron-left")),
    el("div", { class: "titre" }, el("h1", {}, annee ? String(an) : MOIS[mo].charAt(0).toUpperCase() + MOIS[mo].slice(1) + " " + an)),
    el("button", { class: "btn-ic", "aria-label": annee ? "Année suivante" : "Mois suivant", disabled: suivDispo ? false : "", onclick: suiv }, icone("chevron-right"))));

  v.append(el("div", { class: "segment" },
    el("button", { class: !annee ? "sel" : "", onclick: () => { etat.modeCal = "mois"; rendre(); } }, "Mois"),
    el("button", { class: annee ? "sel" : "", onclick: () => { etat.modeCal = "annee"; rendre(); } }, "Année")));

  const puces = el("div", { class: "puces defile" });
  if (!annee) puces.append(puce("Mosaïque", etat.indCal === "mosaique", () => { etat.indCal = "mosaique"; rendre(); }));
  for (const i of INDICATEURS) puces.append(puce(i.nom, etat.indCal === i.id, () => { etat.indCal = i.id; rendre(); }));

  if (annee) {
    const ind = indicateur(etat.indCal);
    const grille = el("div", { class: "annee" });
    for (let k = 0; k < 12; k++) {
      const mini = el("div", { class: "mini" });
      const dec = (new Date(an, k, 1).getDay() + 6) % 7;
      for (let x = 0; x < dec; x++) mini.append(el("span", { class: "rien" }));
      const n = new Date(an, k + 1, 0).getDate();
      for (let j = 1; j <= n; j++) {
        const cle = cleDate(new Date(an, k, j)), e = d[cle] || {};
        mini.append(el("span", { class: e.off ? "joff" : (cle > auj ? "futur" : ""), title: cle,
          style: { background: e.off ? null : (couleurOption(ind, e[ind.id]) || null) } }));
      }
      grille.append(el("button", { class: "mois-mini", "aria-label": MOIS[k] + " " + an,
        onclick: () => { etat.mois = new Date(an, k, 1); etat.modeCal = "mois"; rendre(); } },
        el("span", { class: "petit" }, MOIS_COURTS[k]), mini));
    }
    v.append(el("section", { class: "carte" }, grille), puces);
    v.append(el("section", { class: "carte" }, el("h2", {}, "Bilan " + an), barreRepartition(ind, cles.map(k => d[k]))));
    return v;
  }

  const g = el("div", { class: "grille" });
  JOURS.forEach(j => g.append(el("div", { class: "jsem" }, j.charAt(0))));
  const decalage = (new Date(an, mo, 1).getDay() + 6) % 7;
  for (let k = 0; k < decalage; k++) g.append(el("div", { class: "jour cache" }));
  const nbJours = new Date(an, mo + 1, 0).getDate();
  const ind = etat.indCal === "mosaique" ? null : indicateur(etat.indCal);
  for (let j = 1; j <= nbJours; j++) {
    const cle = cleDate(new Date(an, mo, j));
    const e = d[cle];
    const futur = cle > auj;
    let carre;
    if (e && e.off) carre = el("span", { class: "carre joff" });
    else if (e && ind) carre = el("span", { class: "carre", style: { background: couleurOption(ind, e[ind.id]) || "var(--carte)" } });
    else if (e) carre = el("span", { class: "carre" }, caseMosaique(e));
    else carre = el("span", { class: "carre vide" + (futur ? " futur" : "") });
    if (cle === etat.date) carre.classList.add("choisi");
    if (cle === auj) carre.classList.add("auj");
    g.append(el("button", { class: "jour" + (futur ? " futur" : ""), "aria-label": libelleDate(cle), disabled: futur ? "" : false,
      onclick: () => { etat.date = cle; rendre(); } },
      carre, el("span", { class: "num" + (cle === auj ? " gras" : "") }, e && e.off ? "off" : String(j))));
  }
  v.append(puces, el("section", { class: "carte" }, g));
  if (etat.date.slice(0, 7) === cleDate(m).slice(0, 7)) v.append(carteJour(etat.date, d[etat.date]));
  v.append(carteFrise(d, ind || indicateur("batterie")));
  const jours = cles.map(k => d[k]);
  const bilan = el("section", { class: "carte" }, el("h2", {}, "Bilan du mois"));
  for (const id of (ind ? [ind.id] : MOSAIQUE)) bilan.append(barreRepartition(indicateur(id), jours));
  v.append(bilan);
  return v;
}

// ---------- Vue : ce que je remarque ----------
// Calcul déterministe : pour chaque situation (facteur) et chaque résultat, on compare la fréquence
// du résultat les jours avec et sans la situation. Écart >= 25 points et >= 4 jours de chaque côté.
const BOUGE = ["marche", "doux", "intense"];
const EAU_REPERE_ATTEINT = ["1l5_2l", "plus_2l"];
function facteurs() {
  const f = [
    { id: "bouge", ind: "sport", texte: "les jours où tu bouges", test: (e) => e.sport ? BOUGE.includes(e.sport) : null },
    { id: "bouge_veille", texte: "le lendemain d'un jour où tu as bougé", veille: true, test: (e) => e.sport ? BOUGE.includes(e.sport) : null },
    { id: "intense_veille", texte: "le lendemain d'une séance intense", veille: true, test: (e) => e.sport ? e.sport === "intense" : null },
    { id: "course", ind: "sport", texte: "les jours de course", test: (e) => e.sport ? e.sport_type === "course" : null },
    { id: "kine", ind: "kine", texte: "les jours avec exercices de kiné", test: (e) => e.kine ? e.kine === "fait" : null },
    { id: "kine_veille", texte: "le lendemain des exercices de kiné", veille: true, test: (e) => e.kine ? e.kine === "fait" : null },
    { id: "anti", ind: "anti_inflammatoire", texte: "les jours avec anti-inflammatoire", test: (e) => e.anti_inflammatoire ? e.anti_inflammatoire === "pris" : null },
    { id: "plaisir_veille", texte: "le lendemain d'un repas plaisir ou festif", veille: true, test: (e) => e.nourriture ? ["plaisir", "festif"].includes(e.nourriture) : null },
    { id: "stress", ind: "stress", texte: "les jours tendus ou de tempête", test: (e) => e.stress ? e.stress !== "calme" : null },
    { id: "sommeil_agite", ind: "sommeil", texte: "après une nuit agitée", test: (e) => e.sommeil ? e.sommeil === "agite" : null },
    { id: "nuit_8h", ind: "sommeil_duree", texte: "après une nuit de 8 h ou plus", test: (e) => e.sommeil_duree ? e.sommeil_duree === "8h_ou_plus" : null },
    { id: "sieste", ind: "sieste", texte: "les jours avec sieste", test: (e) => e.sieste ? e.sieste === "oui" : null },
    { id: "sieste_veille", texte: "le lendemain d'un jour avec sieste", veille: true, test: (e) => e.sieste ? e.sieste === "oui" : null },
    { id: "sieste_longue_veille", texte: "le lendemain d'une sieste de 30 min ou plus", veille: true,
      test: (e) => e.sieste === "non" ? false : (e.sieste_duree ? e.sieste_duree === "30_ou_plus" : null) },
    { id: "eau", ind: "eau", texte: "les jours où tu bois au moins 1,5 L d'eau", test: (e) => e.eau ? EAU_REPERE_ATTEINT.includes(e.eau) : null },
    { id: "eau_veille", texte: "le lendemain d'un jour à 1,5 L d'eau ou plus", veille: true, test: (e) => e.eau ? EAU_REPERE_ATTEINT.includes(e.eau) : null },
    { id: "alcool", ind: "alcool", texte: "les jours avec alcool", test: (e) => e.alcool ? e.alcool !== "aucun" : null },
    { id: "alcool_veille", texte: "le lendemain d'un jour avec alcool", veille: true, test: (e) => e.alcool ? e.alcool !== "aucun" : null },
    { id: "weekend", texte: "le week-end", test: (e, cle) => [0, 6].includes(versDate(cle).getDay()) },
    { id: "pluie", texte: "les jours de pluie", test: (e) => e.meteo ? e.meteo === "pluie" : null },
  ];
  for (const [id, lib] of ETIQUETTES) {
    f.push({ id: "etq_" + id, texte: "les jours « " + lib + " »", test: (e) => (e.etiquettes || []).includes(id) });
    f.push({ id: "etq_v_" + id, texte: "le lendemain d'un jour « " + lib + " »", veille: true, test: (e) => (e.etiquettes || []).includes(id) });
  }
  return f;
}
function calculerRemarques(d) {
  const cles = Object.keys(d).filter(k => !d[k].off).sort();
  const res = [];
  for (const fa of facteurs()) {
    for (const r of RESULTATS) {
      if (fa.ind === r.ind) continue;
      let a = 0, na = 0, b = 0, nb = 0;
      for (const cle of cles) {
        const e = d[cle];
        if (!e[r.ind]) continue;
        const src = fa.veille ? d[ajouterJours(cle, -1)] : e;
        if (!src || src.off) continue;
        const t = fa.test(src, fa.veille ? ajouterJours(cle, -1) : cle);
        if (t == null) continue;
        const ok = r.options.includes(e[r.ind]);
        if (t) { na++; if (ok) a++; } else { nb++; if (ok) b++; }
      }
      if (na < 4 || nb < 4) continue;
      const ecart = a / na - b / nb;
      if (Math.abs(ecart) < 0.25) continue;
      res.push({ fa, r, a, na, b, nb, ecart });
    }
  }
  res.sort((x, y) => Math.abs(y.ecart) - Math.abs(x.ecart));
  // Une seule remarque par couple facteur / indicateur de résultat, 8 au maximum
  const vus = new Set();
  return res.filter(x => { const k = x.fa.id + x.r.ind; if (vus.has(k)) return false; vus.add(k); return true; }).slice(0, 8);
}
function vueRemarques() {
  const d = lire();
  const nbJours = Object.keys(d).filter(k => !d[k].off).length;
  const v = el("div");
  v.append(hero("Remarques", "Ce que je remarque", "Calculé sur " + nbJours + " jour" + (nbJours > 1 ? "s" : "") + " renseigné" + (nbJours > 1 ? "s" : "") + "."));
  if (nbJours < 14) {
    v.append(el("section", { class: "carte" }, el("p", {}, "Les remarques apparaissent après environ deux semaines de check-ins."),
      el("p", { class: "petit" }, "Encore " + (14 - nbJours) + " jour" + (14 - nbJours > 1 ? "s" : "") + " environ. Pas besoin de tout remplir chaque jour.")));
    return v;
  }
  const rem = calculerRemarques(d);
  if (!rem.length) v.append(el("section", { class: "carte" }, el("p", {}, "Rien de marquant pour l'instant. Les liens apparaîtront avec plus de jours.")));
  for (const x of rem) {
    const phrase = x.fa.texte.charAt(0).toUpperCase() + x.fa.texte.slice(1) + ", " + x.r.texte + " " + (x.ecart > 0 ? "plus" : "moins") + " souvent.";
    v.append(el("section", { class: "carte remarque" },
      el("p", { class: "phrase" }, phrase),
      el("div", { class: "compare" },
        el("span", {}, el("b", {}, x.a + " / " + x.na), " " + x.fa.texte),
        el("span", {}, el("b", {}, x.b + " / " + x.nb), " les autres jours"))));
  }
  v.append(el("p", { class: "petit centre" }, "Ce sont des coïncidences observées, pas des certitudes. Plus il y a de jours, plus c'est fiable."));
  return v;
}

// ---------- Météo (facultative, réglages) ----------
const METEO_EN_COURS = new Set();
function codeMeteo(c) {
  if (c <= 1) return "soleil";
  if (c <= 48) return "nuageux";
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) return "pluie";
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "neige";
  return "nuageux";
}
function completerMeteo(cle) {
  const p = lirePrefs();
  if (!p.meteo || !navigator.onLine || METEO_EN_COURS.has(cle)) return;
  const e = lire()[cle];
  if (!e || e.meteo || joursEntre(cle, aujourdhui()) > 60 || cle > aujourdhui()) return;
  METEO_EN_COURS.add(cle);
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + p.meteo.lat + "&longitude=" + p.meteo.lon +
    "&daily=weather_code&timezone=auto&past_days=60&forecast_days=1";
  fetch(url).then(r => r.json()).then(j => {
    const k = j.daily.time.indexOf(cle);
    if (k >= 0) {
      const d = lire();
      if (d[cle]) { d[cle].meteo = codeMeteo(j.daily.weather_code[k]); ecrire(d); if (etat.vue === "checkin" && etat.date === cle) rendre(); }
    }
  }).catch(() => {}).finally(() => METEO_EN_COURS.delete(cle));
}

// ---------- Vue : réglages ----------
function telecharger(nom, contenu, type) {
  const a = el("a", { href: URL.createObjectURL(new Blob([contenu], { type })), download: nom });
  document.body.append(a); a.click(); a.remove();
}
function exporterJSON() {
  telecharger("suivi_quotidien_" + aujourdhui() + ".json",
    JSON.stringify({ application: "suivi_quotidien", version: 2, entrees: lire(), preferences: lirePrefs() }, null, 1), "application/json");
  majPrefs({ dernierExport: aujourdhui() });
}
function csvCellule(v) { v = v == null ? "" : String(v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function exporterCSV() {
  const d = lire();
  const tetes = ["date", "journee_off", ...INDICATEURS.map(i => i.id), "sport_type", "sport_duree", "etiquettes", "meteo", "note"];
  const lignes = [tetes.join(";")];
  for (const cle of Object.keys(d).sort()) {
    const e = d[cle];
    lignes.push([cle, e.off ? "oui" : "non", ...INDICATEURS.map(i => e[i.id] || ""), e.sport_type || "", e.sport_duree || "",
      (e.etiquettes || []).join(", "), e.meteo || "", e.note || ""].map(csvCellule).join(";"));
  }
  telecharger("suivi_quotidien_" + aujourdhui() + ".csv", "\ufeff" + lignes.join("\r\n"), "text/csv");
}
function importerJSON(texte) {
  let obj;
  try { obj = JSON.parse(texte); } catch (e) { alert("Fichier illisible : ce n'est pas un JSON valide."); return; }
  const src = obj && obj.entrees;
  if (!src || typeof src !== "object") { alert("Ce fichier ne vient pas de l'application."); return; }
  const valides = Object.keys(src).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k));
  const d = lire();
  const conflits = valides.filter(k => d[k]).length;
  if (!confirm(valides.length + " jour(s) à importer, dont " + conflits + " déjà présent(s) qui seront remplacés. Continuer ?")) return;
  for (const k of valides) d[k] = src[k];
  ecrire(d);
  alert(valides.length + " jour(s) importé(s).");
  rendre();
}
function activerMeteo() {
  if (!navigator.geolocation) { alert("La localisation n'est pas disponible sur cet appareil."); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    // Position arrondie (~1 km), utilisée seulement pour demander la météo du jour.
    majPrefs({ meteo: { lat: pos.coords.latitude.toFixed(2), lon: pos.coords.longitude.toFixed(2) } });
    rendre();
  }, () => alert("Localisation refusée : la météo reste désactivée."), { timeout: 15000 });
}
function vueReglages() {
  const d = lire(), p = lirePrefs();
  const nb = Object.keys(d).length;
  const version = el("p", { class: "petit centre" }, "Version : hors ligne / PC");
  if (window.caches) caches.keys().then(k => { const v = k.find(n => /^sq-v\d+$/.test(n)); if (v) version.textContent = "Version : " + v.replace("sq-v", ""); }).catch(() => {});

  const theme = el("div", { class: "segment" });
  for (const [id, lib] of [["auto", "Auto"], ["clair", "Clair"], ["sombre", "Sombre"]])
    theme.append(el("button", { class: p.theme === id ? "sel" : "", onclick: () => { majPrefs({ theme: id }); appliquerTheme(); rendre(); } }, lib));

  const affichage = el("div", { class: "segment" });
  for (const [id, lib] of [["tableau", "Tableau de bord"], ["paysage", "Paysage"]])
    affichage.append(el("button", { class: p.affichage === id ? "sel" : "", "aria-pressed": p.affichage === id ? "true" : "false", onclick: () => { majPrefs({ affichage: id }); appliquerTheme(); rendre(); } }, lib));
  const accents = el("div", { class: "accents" });
  for (const [hex, nom] of ACCENTS)
    accents.append(el("button", { class: p.accent === hex ? "sel" : "", "aria-label": nom, "aria-pressed": p.accent === hex ? "true" : "false", style: { "--p": hex }, onclick: () => { majPrefs({ accent: hex }); appliquerTheme(); rendre(); } }));

  const liste = el("div", { class: "liste-ind" });
  p.ordre.forEach((id, k) => {
    const masque = p.masques.includes(id);
    const deplacer = (s) => { const o = [...p.ordre]; [o[k], o[k + s]] = [o[k + s], o[k]]; majPrefs({ ordre: o }); rendre(); };
    liste.append(el("div", { class: "ligne-ind" + (masque ? " masque" : "") },
      el("span", { class: "nom" }, indicateur(id).nom),
      el("button", { class: "btn-ic petit-ic", "aria-label": "Monter " + indicateur(id).nom, disabled: k === 0 ? "" : false, onclick: () => deplacer(-1) }, icone("chevron-left")),
      el("button", { class: "btn-ic petit-ic", "aria-label": "Descendre " + indicateur(id).nom, disabled: k === p.ordre.length - 1 ? "" : false, onclick: () => deplacer(1) }, icone("chevron-right")),
      el("button", { class: "puce" + (masque ? "" : " sel"), "aria-pressed": masque ? "false" : "true",
        onclick: () => { majPrefs({ masques: masque ? p.masques.filter(x => x !== id) : [...p.masques, id] }); rendre(); } }, masque ? "Masqué" : "Affiché")));
  });

  return el("div", {},
    el("div", { class: "entete" }, el("div", { class: "titre" }, el("h1", {}, "Réglages"),
      el("p", { class: "sous" }, nb + " jour" + (nb > 1 ? "s" : "") + " enregistré" + (nb > 1 ? "s" : "") + " sur cet appareil"))),
    el("section", { class: "carte" }, el("h2", {}, "Apparence"), affichage,
      el("p", { class: "petit apres" }, p.affichage === "tableau" ? "Couleur du tableau de bord" : "Thème du paysage"), p.affichage === "tableau" ? accents : theme),
    el("section", { class: "carte" }, el("h2", {}, "Indicateurs"),
      el("p", { class: "petit" }, "Ordre d'affichage et indicateurs visibles. Un indicateur masqué garde son historique. Cervicales, bas du dos et ventre sont regroupés dans la carte Corps."),
      liste),
    el("section", { class: "carte" }, el("h2", {}, "Sauvegarde"),
      el("button", { class: "bouton", onclick: () => { exporterJSON(); rendre(); } }, "Exporter une sauvegarde (JSON)"),
      el("button", { class: "bouton", onclick: () => document.getElementById("fichier-import").click() }, "Importer une sauvegarde (JSON)"),
      el("button", { class: "bouton", onclick: exporterCSV }, "Exporter pour Excel (CSV)"),
      el("p", { class: "petit" }, "Dernière sauvegarde : " + (p.dernierExport ? versDate(p.dernierExport).toLocaleDateString("fr-FR") : "jamais") +
        ". Les données restent uniquement sur cet appareil : un rappel apparaît si la dernière sauvegarde a plus d'un mois.")),
    el("section", { class: "carte" }, el("h2", {}, "Météo"),
      el("p", { class: "petit" }, p.meteo ? "Activée : la météo du jour est ajoutée à chaque check-in (service gratuit Open-Meteo, position arrondie à 1 km)."
        : "Désactivée. Si tu l'actives, la météo du jour est ajoutée au check-in, pour voir son lien avec ton état."),
      el("button", { class: "bouton", onclick: () => { if (p.meteo) { majPrefs({ meteo: null }); rendre(); } else activerMeteo(); } },
        p.meteo ? "Désactiver la météo" : "Activer la météo")),
    el("section", { class: "carte" }, el("h2", {}, "Rappel du soir"),
      el("p", { class: "petit" }, "Une application web ne peut pas programmer de notification fiable. Le plus simple : un rappel quotidien dans l'appli Horloge ou Agenda du téléphone, par exemple à 21 h, avec le texte « Mon quotidien, 30 secondes pour toi ».")),
    el("section", { class: "carte" }, el("h2", {}, "Tes images"),
      el("p", { class: "petit" }, "Dépose tes images dans le dossier images/ sous la forme indicateur_option.png (ex. sport_repos.png). La liste complète est dans LISEZMOI.md.")),
    version);
}

// ---------- Fenêtre « Quoi de neuf » ----------
function montrerNouveautes() {
  if (!NOUVEAUTES.length) return;
  const vue = lirePrefs().nouveauteVue, dernier = NOUVEAUTES[0].id;
  if (vue === dernier) return;
  // Première installation (aucune donnée) : rien à annoncer.
  if (!vue && !Object.keys(lire()).length) { majPrefs({ nouveauteVue: dernier }); return; }
  // Plusieurs mises à jour manquées : toutes sont listées. Repère inconnu : seulement la dernière.
  const k = NOUVEAUTES.findIndex(n => n.id === vue);
  const liste = NOUVEAUTES.slice(0, k < 0 ? 1 : k);
  const f = el("dialog", { class: "nouveautes", "aria-labelledby": "titre-nouveautes" }, el("h2", { id: "titre-nouveautes" }, "Quoi de neuf"));
  for (const n of liste) f.append(el("p", { class: "petit" }, "Mise à jour du " + n.date), el("ul", {}, ...n.points.map(t => el("li", {}, t))));
  f.append(el("button", { class: "bouton", onclick: () => f.close() }, "C'est noté"));
  // Mémorisée à la fermeture seulement (bouton ou touche retour).
  f.addEventListener("close", () => { majPrefs({ nouveauteVue: dernier }); f.remove(); });
  document.body.append(f);
  f.showModal();
}

// ---------- Navigation ----------
function themeSombre() {
  const t = lirePrefs().theme;
  if (enTableau()) return true;
  return t === "sombre" || (t === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}
function appliquerTheme() {
  const t = lirePrefs().theme;
  if (t === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", t);
  const p = lirePrefs(), racine = document.documentElement;
  racine.dataset.affichage = p.affichage === "paysage" ? "paysage" : "tableau";
  if (enTableau()) racine.style.setProperty("--a", p.accent); else racine.style.removeProperty("--a");
  const sombre = themeSombre();
  document.querySelector('meta[name="theme-color"]').setAttribute("content", enTableau() ? "#080e21" : sombre ? "#101c50" : "#8fb4e8");
}
function changerVue(v) { etat.vue = v; rendre(); entrer(); window.scrollTo(0, 0); }
// Animation d'entrée : seulement au changement d'écran, jamais à chaque réponse.
function entrer() {
  const v = document.getElementById("vue").firstElementChild;
  [...v.children].forEach((c, k) => c.style.setProperty("--k", Math.min(k, 8)));
  v.querySelectorAll(".tuiles>*").forEach((c, k) => c.style.setProperty("--k", Math.min(k, 8)));
  v.querySelectorAll(".jour:not(.cache)").forEach((c, k) => c.style.setProperty("--k", k));
  v.querySelectorAll(".sem").forEach((c, k) => c.style.setProperty("--k", k));
  v.classList.add("entree");
}
function rendre() {
  const vues = { checkin: vueCheckin, calendrier: vueCalendrier, remarques: vueRemarques, reglages: vueReglages };
  const y = window.scrollY;
  document.getElementById("vue").replaceChildren(vues[etat.vue]());
  window.scrollTo(0, y);
  document.querySelector(".onglets").style.setProperty("--i", VUES.indexOf(etat.vue));
  document.querySelectorAll(".onglets button").forEach(b => {
    b.classList.toggle("actif", b.dataset.vue === etat.vue);
    b.setAttribute("aria-current", b.dataset.vue === etat.vue ? "page" : "false");
  });
}
document.querySelectorAll("[data-ic]").forEach(s => { s.innerHTML = ICONES[s.dataset.ic] || DESSINS[s.dataset.ic] || ""; });
document.querySelectorAll(".onglets button").forEach(b => b.addEventListener("click", () => {
  if (b.dataset.vue === "checkin") etat.date = aujourdhui();
  if (b.dataset.vue === "calendrier") etat.mois = debutMois(versDate(etat.date));
  changerVue(b.dataset.vue);
}));
document.getElementById("fichier-import").addEventListener("change", ev => {
  const f = ev.target.files[0]; if (!f) return;
  f.text().then(importerJSON); ev.target.value = "";
});
// Revenir sur « aujourd'hui » si l'app reste ouverte après minuit
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && etat.vue === "checkin" && etat.date < aujourdhui() && !lire()[etat.date]) { etat.date = aujourdhui(); rendre(); }
});
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { appliquerTheme(); rendre(); });

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  // Nouvelle version publiée : rechargement automatique (sauf au tout premier lancement)
  const avaitVersion = !!navigator.serviceWorker.controller;
  let recharge = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (avaitVersion && !recharge) { recharge = true; location.reload(); }
  });
  navigator.serviceWorker.register("sw.js").then(reg => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
appliquerTheme();
rendre();
entrer();
montrerNouveautes();

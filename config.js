// Configuration des indicateurs.
// Pour remplacer un pictogramme par ton image : dépose  images/<indicateur>_<option>.png
// (ex. images/sport_repos.png). Si le fichier n'existe pas, le pictogramme par défaut est utilisé.
// Les options sont listées dans l'ordre d'affichage ; aucune n'est « bonne » ou « mauvaise ».

const INDICATEURS = [
  { id: "batterie", nom: "Batterie", options: [
    ["vide", "Vide", "battery-1"], ["faible", "Faible", "battery-2"],
    ["correcte", "Correcte", "battery-3"], ["pleine", "Pleine", "battery-4"] ] },
  { id: "sommeil", nom: "Sommeil", options: [
    ["agite", "Agité", "tornado"], ["moyen", "Moyen", "bed"], ["paisible", "Paisible", "zzz"] ] },
  { id: "stress", nom: "Stress", options: [
    ["calme", "Calme", "feather"], ["tendu", "Tendu", "wave-sine"], ["tempete", "Tempête", "cloud-storm"] ] },
  { id: "sport", nom: "Sport", options: [
    ["repos", "Repos", "sofa"], ["marche", "Marche", "walk"],
    ["doux", "Doux", "stretching"], ["intense", "Intense", "run"] ] },
  { id: "nourriture", nom: "Nourriture", options: [
    ["leger", "Léger", "salad"], ["equilibre", "Équilibré", "tools-kitchen-2"],
    ["plaisir", "Plaisir", "pizza"], ["festif", "Festif", "cake"] ] },
  { id: "ventre", nom: "Ventre", options: [
    ["gonfle", "Gonflé", "balloon"], ["neutre", "Neutre", "minus"], ["plat", "Plat", "feather"] ] },
  { id: "cervicales", nom: "Cervicales", options: [
    ["libre", "Libre", "mood-smile"], ["tension", "Tension", "mood-empty"], ["douleur", "Douleur", "bolt"] ] },
  { id: "dos", nom: "Bas du dos", options: [
    ["libre", "Libre", "mood-smile"], ["tension", "Tension", "mood-empty"], ["douleur", "Douleur", "bolt"] ] },
  { id: "kine", nom: "Exercices kiné", options: [
    ["non", "Pas aujourd'hui", "circle"], ["fait", "Fait", "stretching"] ] },
  { id: "anti_inflammatoire", nom: "Anti-inflammatoire", options: [
    ["aucun", "Aucun", "circle"], ["pris", "Pris", "pill"] ] },
  { id: "alcool", nom: "Alcool", options: [
    ["aucun", "Aucun", "circle"], ["un_deux", "1 ou 2 verres", "glass"], ["plus", "Plus", "glass-full"] ] },
  { id: "sante", nom: "Santé", options: [
    ["forme", "En forme", "heart"], ["mou", "Coup de mou", "cloud"], ["malade", "Malade", "thermometer"] ] },
];

// Couleurs douces, sans hiérarchie (pas de rouge / vert « bien-mal »), par position d'option.
const COULEURS = ["#cfd8f0", "#c3e3d6", "#f2dfb8", "#e5cdea"];

// Indicateurs regroupés dans la carte « Corps » (silhouette).
const ZONES_CORPS = ["cervicales", "dos", "ventre"];

// Les 4 indicateurs de la mosaïque du calendrier (haut gauche, haut droite, bas gauche, bas droite).
const MOSAIQUE = ["batterie", "sommeil", "stress", "sport"];

// Précisions sport (affichées quand le sport n'est pas « Repos »). Identifiants à ne pas renommer.
const SPORT_TYPES = [["course", "Course"], ["renfo", "Renfo"], ["velo", "Vélo"], ["autre", "Autre"]];
const SPORT_DUREES = [["court", "< 30 min"], ["moyen", "30 à 60 min"], ["long", "> 1 h"]];

// Étiquettes de contexte (plusieurs possibles par jour). Ajouter une ligne pour en créer une.
const ETIQUETTES = [
  ["deplacement", "Déplacement"], ["soiree", "Soirée"], ["chargee", "Journée chargée"],
  ["famille", "Repas de famille"], ["vacances", "Vacances"], ["teletravail", "Télétravail"],
];

// Écran « Ce que je remarque » : situations observées (résultat considéré, formulé sans jugement).
const RESULTATS = [
  { ind: "batterie", options: ["correcte", "pleine"], texte: "ta batterie est correcte ou pleine" },
  { ind: "sommeil", options: ["paisible"], texte: "ton sommeil est paisible" },
  { ind: "stress", options: ["calme"], texte: "tu te sens calme" },
  { ind: "ventre", options: ["neutre", "plat"], texte: "ton ventre n'est pas gonflé" },
  { ind: "cervicales", options: ["libre"], texte: "tes cervicales sont libres" },
  { ind: "dos", options: ["libre"], texte: "ton bas du dos est libre" },
  { ind: "sante", options: ["forme"], texte: "tu es en forme" },
];

// Phrases d'accueil (une par jour, en rotation).
const ACCUEILS = [
  "Un petit point sur ta journée. Touche une image, c'est tout.",
  "Pas besoin de tout remplir : ce que tu notes suffit.",
  "Trente secondes pour toi.",
  "Comment s'est passée ta journée ?",
  "Rien n'est obligatoire ici.",
  "Une journée de plus, notée en douceur.",
  "Juste un regard sur ta journée, sans pression.",
];

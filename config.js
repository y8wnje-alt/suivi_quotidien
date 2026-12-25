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
  // « dans » : indicateur affiché en précision dans la carte d'un autre (suit son ordre et son masquage).
  { id: "sommeil_duree", nom: "Durée du sommeil", dans: "sommeil", question: "Combien de temps ?", options: [
    ["moins_8h", "Moins de 8 h"], ["8h_ou_plus", "8 h ou plus"] ] },
  { id: "sieste", nom: "Sieste", options: [
    ["non", "Pas aujourd'hui", "circle"], ["oui", "Oui", "zzz"] ] },
  // « si » : la précision n'apparaît (et n'est conservée) que si l'indicateur parent a cette réponse.
  { id: "sieste_duree", nom: "Durée de la sieste", dans: "sieste", si: "oui", question: "Combien de temps ?", options: [
    ["moins_30", "Moins de 30 min"], ["30_ou_plus", "30 min ou plus"] ] },
  { id: "stress", nom: "Stress", options: [
    ["calme", "Calme", "feather"], ["tendu", "Tendu", "wave-sine"], ["tempete", "Tempête", "cloud-storm"] ] },
  { id: "sport", nom: "Sport", options: [
    ["repos", "Repos", "sofa"], ["marche", "Marche", "walk"],
    ["doux", "Doux", "stretching"], ["intense", "Intense", "run"] ] },
  { id: "nourriture", nom: "Nourriture", options: [
    ["leger", "Léger", "salad"], ["equilibre", "Équilibré", "tools-kitchen-2"],
    ["plaisir", "Plaisir", "pizza"], ["festif", "Festif", "cake"] ] },
  // Repère : minimum conseillé par l'Anses, 1,5 à 2 L d'eau par jour pour un adulte (borne basse retenue).
  { id: "eau", nom: "Eau", repere: "Repère : au moins 1,5 L par jour", options: [
    ["moins_1l", "< 1 L", "glass"], ["1l_1l5", "1 à 1,5 L", "glass"],
    ["1l5_2l", "1,5 à 2 L", "glass"], ["plus_2l", "> 2 L", "glass"] ] },
  { id: "ventre", nom: "Ventre", options: [
    ["gonfle", "Gonflé", "balloon"], ["neutre", "Neutre", "minus"], ["plat", "Plat", "feather"] ] },
  // 4e valeur (facultative) : couleur propre à l'option, pour en intercaler une sans décaler celles des autres.
  { id: "cervicales", nom: "Cervicales", options: [
    ["libre", "Libre", "mood-smile"], ["gene", "Gêne", "wave-sine", "#e5cdea"], ["tension", "Tension", "mood-empty"], ["douleur", "Douleur", "bolt"] ] },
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

// Affichage « Tableau de bord » : couleurs d'accent proposées dans les réglages (la première est celle par défaut).
const ACCENTS = [["#74e4d4", "Turquoise"], ["#ffbe8f", "Abricot"], ["#b9b4ff", "Lilas"], ["#d5ec7a", "Citron vert"]];
// Taille des cartes : « large » = toute la largeur, « haute » = une colonne sur deux rangées, sinon une colonne.
const TAILLES = { batterie: "large", sommeil: "haute", sport: "large" };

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
  { ind: "sommeil_duree", options: ["8h_ou_plus"], texte: "ta nuit atteint 8 h" },
  { ind: "stress", options: ["calme"], texte: "tu te sens calme" },
  { ind: "ventre", options: ["neutre", "plat"], texte: "ton ventre n'est pas gonflé" },
  { ind: "cervicales", options: ["libre"], texte: "tes cervicales sont libres" },
  { ind: "dos", options: ["libre"], texte: "ton bas du dos est libre" },
  { ind: "sante", options: ["forme"], texte: "tu es en forme" },
];

// Fenêtre « Quoi de neuf », affichée une fois après une mise à jour. Ajouter une entrée EN TÊTE à chaque
// mise à jour notable (id unique, jamais réutilisé). Sans nouvelle entrée, aucune fenêtre n'apparaît.
const NOUVEAUTES = [
  { id: "2026-12-25-tableau", date: "25 décembre 2026", points: [
    "Nouvel affichage « Tableau de bord » : fond bleu nuit, cartes, anneaux et barres.",
    "Tu préfères le paysage ? Choisis-le dans Réglages, rubrique Apparence. La couleur du tableau de bord se choisit au même endroit.",
    "Cervicales : nouvelle réponse « Gêne », entre « Libre » et « Tension ».",
  ] },
  { id: "2026-12-24-paysage", date: "24 décembre 2026", points: [
    "Nouveau visuel : un paysage animé, en version claire ou sombre.",
    "Carte « Corps » redessinée, de dos et de face, avec de nouvelles vignettes.",
    "Calendrier : touche un jour pour voir son résumé, et retrouve tes 12 dernières semaines en un coup d'œil.",
  ] },
  { id: "2026-12-24", date: "24 décembre 2026", points: [
    "Nouvelle carte « Sieste », juste après « Sommeil » : pas aujourd'hui ou oui.",
    "Si oui, tu peux préciser la durée : moins de 30 min, ou 30 min ou plus.",
    "La sieste apparaît aussi dans le calendrier et dans « Ce que je remarque ».",
  ] },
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

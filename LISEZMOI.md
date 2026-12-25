# Mon quotidien : application de suivi quotidien (V2)

À lire en premier pour reprendre le projet.

## Objectif
Check-in quotidien en ~30 s par images, non culpabilisant, pour mieux comprendre son état physique et mental. Usage personnel.

## Décisions prises
- PWA (HTML/CSS/JS sans dépendance), installable sur Android, utilisable sur PC ; hébergée sur GitHub Pages.
- Données **uniquement sur l'appareil** (localStorage), export/import JSON + export CSV (Excel, séparateur ;).
- 16 indicateurs : batterie, sommeil, durée du sommeil (moins de 8 h / 8 h ou plus, dans la carte Sommeil, ajoutée le 23/12), sieste (pas aujourd'hui / oui) et durée de la sieste (moins de 30 min / 30 min ou plus, visible seulement si oui ; ajoutées le 24/12), stress, sport, nourriture, eau (ajoutée le 23/12, repère 1,5 L : borne basse du minimum de 1,5 à 2 L par jour conseillé par l'Anses), ventre, cervicales, bas du dos, anti-inflammatoire, alcool (ajouté le 17/12), exercices kiné (fait / pas aujourd'hui, ajouté le 21/12), santé. Pas de carte « moral ».
- V2 (17/12/2026) : « Comme hier », carte Corps (silhouette : cervicales, bas du dos, ventre), précisions sport (type + durée), étiquettes de contexte, note libre, bandeau « compléter hier » (avant 14 h), écran « Ce que je remarque » (calcul déterministe, dès 14 jours), bilan du mois/de l'année, vue Année, ordre et masquage des indicateurs, thème clair/sombre/auto, rappel de sauvegarde (> 1 mois), raccourcis Android (appui long sur l'icône), météo facultative (Open-Meteo), nouveau visuel (dessins au trait, pastels).
- V3 (19/12/2026) : style repris de l'appli « Mon cycle » : accent indigo (#4c5bd4), en-tête en dégradé avec anneau « N check-ins ce mois-ci », cartes bordées, pictogrammes au trait dans la couleur d'accent, option choisie remplie (icône blanche), puces et onglet actif sur fond teinté, police système. Thème clair et sombre. Pour changer d'accent : variables `--acc`, `--accfond`, `--soft`, `--deep`, `--degrade` en tête de `style.css`. Les images Gemini ne sont plus nécessaires.
- V4 (24/12/2026) : style « Paysage » : montagne et lac dessinés en code (`index.html`), cartes translucides, barre d'onglets flottante, animations (coupées si le téléphone demande moins d'animations), bouton clair/sombre en haut. Calendrier : toucher un jour affiche son résumé (« Modifier » ouvre le check-in), frise des 12 dernières semaines. Carte Corps : silhouettes de dos et de face. Couleurs : variables du bloc « Style « Paysage » » dans `style.css`. Remplace l'en-tête à anneau de la V3.
- Anti-culpabilité : pas de rouge, pas de score, pas de série cassée (« N check-ins ce mois-ci »), bouton « Journée off », jour vide = neutre.
- V5 (25/12/2026) : deux affichages au choix dans Réglages > Apparence. « Tableau de bord » (par défaut) : fond bleu nuit, un seul accent (turquoise, abricot, lilas ou citron vert), cartes de tailles variées, anneaux et barres, animations de 200 ms, polices Barlow. « Paysage » : V4 inchangée, claire ou sombre. Mêmes données et mêmes calculs. Cervicales : réponse « Gêne » (`gene`) ajoutée entre Libre et Tension.

## Fichiers
- `polices/` : Barlow et Barlow Condensed (licence libre OFL, `OFL.txt`), incluses pour le mode hors connexion.
- `config.js` : indicateurs et options, couleurs, zones du corps, mosaïque, précisions sport, étiquettes, résultats analysés par « Ce que je remarque », phrases d'accueil.
- `dessins.js` : dessins au trait, silhouettes de la carte Corps (`CORPS`) et vignettes cervicales / bas du dos / ventre.
- `app.js` : logique (check-in, calendrier, remarques, réglages/export).
- `style.css`, `index.html`, `icons.js` (pictogrammes Tabler Icons, licence MIT).
- `sw.js` (hors connexion), `manifest.webmanifest`, `icon-192.png`, `icon-512.png`.
- `installer_github.bat` (une fois) et `publier.bat` (à chaque mise à jour) : publication GitHub Pages.
- `lancer_pc.bat` : lance l'appli sur le PC (Python requis) sur http://localhost:8765.
- `images/` : tes images personnelles (facultatif).

## Remplacer les pictogrammes par tes images
Dépose dans `images/` des PNG carrés (fond transparent ou uni, ~256 px) nommés exactement :

- **Batterie** : `batterie_vide.png` (Vide), `batterie_faible.png` (Faible), `batterie_correcte.png` (Correcte), `batterie_pleine.png` (Pleine)
- **Sommeil** : `sommeil_agite.png` (Agité), `sommeil_moyen.png` (Moyen), `sommeil_paisible.png` (Paisible)
- **Sieste** : `sieste_non.png` (Pas aujourd'hui), `sieste_oui.png` (Oui)
- **Stress** : `stress_calme.png` (Calme), `stress_tendu.png` (Tendu), `stress_tempete.png` (Tempête)
- **Sport** : `sport_repos.png` (Repos), `sport_marche.png` (Marche), `sport_doux.png` (Doux), `sport_intense.png` (Intense)
- **Nourriture** : `nourriture_leger.png` (Léger), `nourriture_equilibre.png` (Équilibré), `nourriture_plaisir.png` (Plaisir), `nourriture_festif.png` (Festif)
- **Eau** : `eau_moins_1l.png` (< 1 L), `eau_1l_1l5.png` (1 à 1,5 L), `eau_1l5_2l.png` (1,5 à 2 L), `eau_plus_2l.png` (> 2 L)
- **Ventre** : `ventre_gonfle.png` (Gonflé), `ventre_neutre.png` (Neutre), `ventre_plat.png` (Plat)
- **Cervicales** : `cervicales_libre.png` (Libre), `cervicales_gene.png` (Gêne), `cervicales_tension.png` (Tension), `cervicales_douleur.png` (Douleur)
- **Bas du dos** : `dos_libre.png` (Libre), `dos_tension.png` (Tension), `dos_douleur.png` (Douleur)
- **Exercices kiné** : `kine_non.png` (Pas aujourd'hui), `kine_fait.png` (Fait)
- **Anti-inflammatoire** : `anti_inflammatoire_aucun.png` (Aucun), `anti_inflammatoire_pris.png` (Pris)
- **Alcool** : `alcool_aucun.png` (Aucun), `alcool_un_deux.png` (1 ou 2 verres), `alcool_plus.png` (Plus)
- **Santé** : `sante_forme.png` (En forme), `sante_mou.png` (Coup de mou), `sante_malade.png` (Malade)

Une image absente = pictogramme par défaut. Après ajout d'images, lancer `publier.bat`.

## Publication sur GitHub Pages (une seule fois)
1. Installer **Git pour Windows** : https://git-scm.com/download/win (options par défaut).
2. Créer un compte sur **github.com**, puis un dépôt : bouton « New », nom `suivi_quotidien`, visibilité **Public** (GitHub Pages gratuit exige un dépôt public). Ne rien cocher d'autre.
   Le code sera visible, **tes données non** : elles ne quittent jamais le téléphone. Tes images personnelles dans `images/` seront, elles, visibles.
3. Double-cliquer `installer_github.bat`, coller l'adresse du dépôt (`https://github.com/<pseudo>/suivi_quotidien.git`). À la première connexion, une fenêtre GitHub demande d'autoriser Git : accepter.
4. Sur GitHub : dépôt > Settings > Pages > Source « Deploy from a branch », branche `main`, dossier `/ (root)`, Save.
   Après 1 à 2 minutes, l'adresse est : `https://<pseudo>.github.io/suivi_quotidien/`
5. Sur le téléphone : ouvrir cette adresse dans Chrome > menu ⋮ > « Installer l'application ».

## Mises à jour
- Mise à jour notable : ajouter d'abord une entrée en tête de `NOUVEAUTES` (`config.js`) ; la fenêtre « Quoi de neuf » s'affiche une fois à l'ouverture suivante (pas lors d'une première installation).
- Après chaque modification : double-cliquer **`publier.bat`**. Il augmente la version dans `sw.js`, puis envoie tout sur GitHub.
- Le téléphone détecte la nouvelle version à l'ouverture de l'appli et se recharge tout seul. Réglages affiche le numéro de version.
- Données conservées lors des mises à jour, à condition de garder la **même adresse** et de ne **jamais renommer les identifiants** de `config.js` (`sport`, `repos`…). Ajouter un indicateur ou changer un libellé affiché est sans risque.
- Les données du PC et du téléphone sont séparées : Exporter (JSON) puis Importer pour les transférer.

## État actuel (17/12/2026)
V2 testée dans Chrome sans écran, sur 40 jours fictifs : Comme hier, sélection/désélection, précisions sport (effacées si le sport est retiré), étiquettes, carte Corps, calendrier mois/année, bilans, remarques, ordre/masquage, thème sombre, export JSON/CSV, raccourci ?vue=, fonctionnement hors connexion.
Non testé : installation réelle sur Android, rendu sur ton téléphone, météo (réseau inaccessible depuis l'environnement de test).
Publié sur GitHub Pages et installé sur le téléphone (décembre 2026).
21/12/2026 : exercices kiné ajoutés (check-in, calendrier, CSV, remarques jour même et lendemain) ; un nouvel indicateur se place désormais à sa position de `config.js`, sans toucher à l'ordre choisi.
23/12/2026 : eau et durée du sommeil ajoutées (check-in, « Comme hier », calendrier, bilans, CSV, remarques). Dans `config.js`, `dans: "<id>"` affiche un indicateur en précision dans la carte d'un autre ; `repere` ajoute une ligne de repère sous les options. Testé dans Chrome sans écran avec des données fictives ; à publier avec `publier.bat`.
24/12/2026 : sieste et durée de la sieste ajoutées (check-in, « Comme hier », calendrier, bilans, CSV, remarques jour même et lendemain). Dans `config.js`, `si: "<option>"` limite une précision à une réponse du parent ; elle est effacée si cette réponse change. Testé dans Chrome sans écran avec des données fictives ; à publier avec `publier.bat`.
24/12/2026 : fenêtre « Quoi de neuf » ajoutée (repère `nouveauteVue` dans les préférences). Testée dans Chrome sans écran ; à publier avec la sieste.

## Rappel du soir
Une appli web ne peut pas programmer de notification fiable : créer un rappel quotidien dans l'appli Horloge ou Agenda du téléphone.

## Points ouverts / prochaines étapes
- Idée séparée : application Android native de blocage du téléphone (hors de cette appli web).
24/12/2026 (V4) : style « Paysage » intégré. Testé dans Chrome sans écran (données et préférences existantes conservées à l'identique, thèmes, hors connexion, export) ; fluidité sur le téléphone non testée. À publier avec `publier.bat`.

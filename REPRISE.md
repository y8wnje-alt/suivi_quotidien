# Reprise : Mon quotidien (suivi_quotidien)
Mise à jour : 30/12/2026

## Objectif
Application web installable (PWA) de check-in quotidien en 30 s environ, par images, non culpabilisante. Usage personnel, sur téléphone Android.

## Décisions prises
- V5 (25/12/2026) : affichage au choix dans Réglages > Apparence, « Tableau de bord » (par défaut, sombre, un seul accent réglable) ou « Paysage » (V4 conservée). Préférences `affichage` et `accent`.
- Cervicales : réponse « Gêne » (`gene`) entre Libre et Tension. Dans « Ce que je remarque », seule « Libre » compte comme cervicales libres.
- Style « Paysage » (V4) validé et intégré le 24/12/2026 : montagne et lac dessinés en code, cartes translucides, barre d'onglets flottante, versions claire et sombre. Remplace l'en-tête à anneau de la V3.
- Carte « Corps » : silhouettes de dos (cervicales, bas du dos) et de face (ventre). Vignettes : cercle = Libre, flèches qui serrent = Tension, point qui rayonne = Douleur.
- Animations demandées par l'utilisateur : décor, entrée des cartes au changement d'écran seulement, pictogramme choisi qui se dessine. Coupées si le téléphone demande moins d'animations.
- Pas d'athletedata ni de lien Garmin dans l'application.
- Pas de carte « moral ».
- Hébergement sur GitHub Pages, dépôt public. Données uniquement sur l'appareil.

## Contraintes
- Ton non culpabilisant : pas de rouge, de score, de pourcentage ni de série cassée. Un jour vide reste neutre. Pas de constat négatif en gros titre.
- Ne jamais renommer les identifiants de `config.js` ni les clés `suivi_quotidien_v1` et `suivi_quotidien_prefs` : l'historique serait perdu.
- `publier.bat` envoie tout le dossier sur un dépôt public, ce fichier compris : n'y mettre ni données de santé, ni sauvegarde JSON ou CSV.
- Mise à jour notable : ajouter une entrée en tête de `NOUVEAUTES` (`config.js`), avec un id jamais utilisé.

## État actuel
- 30/12/2026 : `sw.js` ne supprime plus que ses propres caches (`sq-v…`). Avant, chaque mise à jour effaçait la copie hors connexion des autres applications de y8wnje-alt.github.io. Vérifié par simulation. À publier avec `publier.bat`.
- V5 : `sw.js` est passé en `sq-v6` le 25/12/2026, donc `publier.bat` a été lancé. Mise en ligne non vérifiée.
- V5 : faite et testée le 25/12/2026 (Chrome sans écran, données fictives) : mise à jour depuis la V4 avec données et réglages conservés, paysage identique hors « Gêne », remarques identiques, saisie, bascule, hors connexion, export CSV. À publier avec `publier.bat`. Non vérifié : rendu et fluidité sur le téléphone.
- Les points ci-dessous concernent la V4.
- Fait et vérifié (Chrome sans écran, 393 x 851, 51 jours fictifs) : mise à jour depuis la version précédente avec données identiques et réglages conservés, « Quoi de neuf », saisie, « Comme hier », résumé d'un jour, bascule clair/sombre, exports JSON et CSV, mode hors connexion. Aucune erreur.
- Fait et vérifié : 6 fichiers écrits dans le dossier le 24/12/2026.
- Publication : `sw.js` est passé en `sq-v5` à 13 h 25 le 24/12/2026, donc `publier.bat` a été lancé. Envoi vers GitHub et mise en ligne non vérifiés.
- Fait, non vérifié : rendu, fluidité et effet sur la batterie sur le téléphone ; import d'une sauvegarde et météo dans la V4.
- En cours : aucun.
- Pas commencé : aucun.

## Fichiers concernés
Dossier : `C:\Applications\suivi_quotidien`
- `LISEZMOI.md` : notice complète (indicateurs, historique, publication), à jour.
- `polices/` : polices du tableau de bord, à jour.
- `suivi_quotidien_avant_tableau.zip` : fichiers de la V4, fourni dans la conversation du 25/12/2026, pas dans le dossier.
- V5 dans le code : `app.js` (`enTableau`, `couleurRang`, `grilleTableau`, `carteTableau`, `corpsTableau`), `config.js` (`ACCENTS`, `TAILLES`), fin de `style.css` (règles limitées à `[data-affichage=tableau]`).
- `index.html` : page et paysage (ciel, nuages, montagnes, lac), à jour.
- `style.css` : styles ; le bloc « Style « Paysage » » en fin de fichier l'emporte sur l'ancien. À jour.
- `app.js` : logique ; ajouts V4 : `hero`, `carteJour`, `carteFrise`, `entrer`, `themeSombre`. À jour.
- `dessins.js` : pictogrammes, silhouettes (`CORPS`) et vignettes du corps, à jour.
- `config.js` : indicateurs, étiquettes, `NOUVEAUTES`, à jour.
- `icons.js`, `manifest.webmanifest`, icônes : inchangés.
- `sw.js` : mode hors connexion ; version augmentée par `publier.bat`.
- `suivi_quotidien_avant_paysage.zip` : 6 fichiers d'avant la V4, fourni dans la conversation du 24/12/2026, pas dans le dossier.

## Commandes
- Essai sur PC : `lancer_pc.bat` (Python requis), puis http://localhost:8765
- Publication : `publier.bat`
- Retour arrière : remettre les fichiers du zip dans le dossier, puis `publier.bat`

## Points ouverts
- Fluidité sur le téléphone : si ça saccade, alléger d'abord le décor animé (`.nuage`, `.lueurs`, `.etoiles` dans `style.css`).
- La carte « Corps » suit l'ordre choisi dans Réglages : le ventre peut s'afficher avant les cervicales.

## Prochaine étape
Lancer `publier.bat` (correction du 30/12/2026), puis vérifier les deux affichages sur le téléphone. Ensuite, vérifications restées ouvertes de la V4 :
Ouvrir l'application sur le téléphone, vérifier que « Quoi de neuf » annonce le nouveau visuel et que l'historique est présent, puis noter si le défilement est fluide.

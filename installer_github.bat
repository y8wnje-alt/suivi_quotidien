@echo off
REM A lancer UNE SEULE FOIS : relie ce dossier a ton depot GitHub et publie la premiere version.
cd /d "%~dp0"
where git >nul 2>&1 || (echo Git n'est pas installe : https://git-scm.com/download/win & pause & exit /b 1)
if exist ".git" (echo Deja relie a GitHub. Utilise publier.bat. & pause & exit /b 0)
set /p URL=Colle l'adresse du depot (ex. https://github.com/pseudo/suivi_quotidien.git) : 
git init
git branch -M main
REM Identite des commits (locale a ce dossier), necessaire si Git n'a jamais ete configure
git config user.name >nul 2>&1 || git config user.name "suivi_quotidien"
git config user.email >nul 2>&1 || git config user.email "suivi_quotidien@users.noreply.github.com"
git add -A
git commit -m "Version initiale"
if errorlevel 1 (echo Echec de la preparation des fichiers. & pause & exit /b 1)
git remote add origin %URL%
git push -u origin main
if errorlevel 1 (echo Echec de l'envoi. Verifie l'adresse et ta connexion GitHub. & pause & exit /b 1)
echo.
echo Envoye. Active maintenant GitHub Pages (voir LISEZMOI.md, etape 4).
pause

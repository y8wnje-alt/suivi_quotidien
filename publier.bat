@echo off
REM Publie la mise a jour sur GitHub Pages : incremente la version, puis commit + push.
cd /d "%~dp0"
where git >nul 2>&1 || (echo Git n'est pas installe. Voir LISEZMOI.md. & pause & exit /b 1)
if not exist ".git" (echo Depot non initialise : lancer d'abord installer_github.bat & pause & exit /b 1)
powershell -NoProfile -Command "$p=(Resolve-Path 'sw.js').Path; $c=[IO.File]::ReadAllText($p); if($c -match 'sq-v(\d+)'){ $n=[int]$Matches[1]+1; $c=$c -replace 'sq-v\d+',('sq-v'+$n); [IO.File]::WriteAllText($p,$c); Write-Host ('Nouvelle version : '+$n) } else { Write-Host 'Version introuvable dans sw.js'; exit 1 }"
if errorlevel 1 (pause & exit /b 1)
git add -A
git commit -m "Mise a jour %date% %time:~0,5%"
git push -u origin main
if errorlevel 1 (echo Echec de l'envoi vers GitHub. & pause & exit /b 1)
echo.
echo Publie. Le site se met a jour en 1 a 2 minutes, puis le telephone au prochain lancement.
pause

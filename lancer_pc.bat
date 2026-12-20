@echo off
REM Lance l application sur le PC (necessite Python) puis ouvre le navigateur.
cd /d "%~dp0"
start "" http://localhost:8765/index.html
python -m http.server 8765

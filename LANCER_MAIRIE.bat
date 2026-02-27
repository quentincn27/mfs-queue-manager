@echo off
title GESTION FILE D'ATTENTE - LES ANDELYS
color 0B

echo ==========================================================
echo    LANCEMENT DE L'APPLICATION FILE D'ATTENTE
echo ==========================================================
echo.

:: Se deplacer dans le bon dossier
cd "C:\Users\qcoinon\Documents\Livrables de conception Les Andelys\Gestion file d'attente\filedattente---queue-manager"

:: Lancer le serveur de donnees (le cerveau) en arriere-plan
echo [1/2] Demarrage du serveur de donnees (Port 3001)...
start /min cmd /c "node server.js"

:: Attendre 2 secondes que le serveur soit prêt
timeout /t 2 /nobreak > nul

:: Lancer l'interface visuelle pour le reseau
echo [2/2] Demarrage de l'interface reseau (Port 5173)...
echo.
echo ----------------------------------------------------------
echo ADRESSE POUR LES COLLEGUES : http://10.3.0.94:5173
echo ----------------------------------------------------------
echo.
echo Ne fermez pas cette fenetre tant que vous utilisez l'appli.

:: Lancer Vite
npm run dev -- --host 0.0.0.0

pause
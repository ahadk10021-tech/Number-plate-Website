@echo off
title UK 3D Plates by Usman Khan - Local Server & Database
start "" "http://localhost:8080/"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
pause

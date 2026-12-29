@echo off
title Riftspike
powershell -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0cle.ps1" -SiBesoin
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serveur.ps1"
if errorlevel 1 pause

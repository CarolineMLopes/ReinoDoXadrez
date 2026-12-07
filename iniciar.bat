@echo off
title Reino do Xadrez
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor.ps1" -OpenBrowser
pause

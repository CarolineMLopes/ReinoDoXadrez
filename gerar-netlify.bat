@echo off
chcp 65001 >nul
rem Prepara a publicação: atualiza a pasta xadrez-netlify a partir do site e gera o zip.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0gerar-netlify.ps1"
echo.
pause

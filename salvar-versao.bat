@echo off
chcp 65001 >nul
rem Salva uma versão do site no histórico (Git). Dê dois cliques e escreva o que mudou.
cd /d "%~dp0"
set "GIT=git"
where git >nul 2>nul || set "GIT=C:\Program Files\Git\cmd\git.exe"
echo.
echo  Versões recentes:
"%GIT%" log --oneline -5 --date=format:"%%d/%%m %%H:%%M" --format="   %%ad  %%s"
echo.
"%GIT%" status --short | findstr /r "." >nul || (echo  Nada mudou desde a última versão. & echo. & pause & exit /b)
set /p "MSG= O que mudou nesta versão? "
if "%MSG%"=="" set "MSG=Versão de %date% %time:~0,5%"
"%GIT%" add -A
"%GIT%" commit -q -m "%MSG%" && echo. && echo  Versão salva: %MSG%
echo.
pause

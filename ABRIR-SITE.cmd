@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Instale o Node.js para iniciar este site. Veja README.md.
 pause
 exit /b 1
)
echo Casa Limiar - abra http://127.0.0.1:4173 no navegador.
echo Mantenha esta janela aberta enquanto usa o site.
node server.mjs

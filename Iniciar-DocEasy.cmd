@echo off
setlocal
cd /d "%~dp0"
set "DOCEASY_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%DOCEASY_NODE%" set "DOCEASY_NODE=node"
echo DocEasy - demonstracao com dados ficticios
echo Abra http://127.0.0.1:3001 no navegador.
echo Senha: doceasy-demo
echo Mantenha esta janela aberta. Ctrl+C encerra o servidor.
"%DOCEASY_NODE%" --import tsx apps/api/src/index.ts
pause
@echo off
setlocal
set "DOCEASY_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%DOCEASY_NODE%" set "DOCEASY_NODE=node"
"%DOCEASY_NODE%" -e "if(parseInt(process.versions.node)<24)process.exit(1)"
if errorlevel 1 goto runtime_error
cd /d "%~dp0apps\ios"
set "EXPO_NO_TELEMETRY=1"
echo DocEasy: interface e simulacao no Expo Go. Use dados ficticios.
echo Computador e aparelho devem estar na mesma rede Wi-Fi.
echo O modo nativo de fala exige compilacao propria. Encerre com Ctrl+C.
"%DOCEASY_NODE%" node_modules\expo\bin\cli start --go --lan --port 8081 --max-workers 1
goto finish
:runtime_error
echo Use Node 24 ou superior. O iniciador nao modifica o sistema.
:finish
pause
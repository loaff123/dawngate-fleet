@echo off
setlocal
pushd "%~dp0"
set "NODE=node.exe"
if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
"%NODE%" "serve.cjs"
if errorlevel 1 pause
popd
endlocal

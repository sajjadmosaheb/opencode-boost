@echo off
REM opencode-boost — install.bat
REM Windows (cmd) launcher — runs patcher directly with Node.js >= 18 or Bun
REM
REM Usage:
REM   install.bat              Apply patcher
REM   install.bat --dry-run    Preview without changes
REM   install.bat --help       Full help
REM   install.bat --status     Show patcher status
REM

setlocal

set "SCRIPT_DIR=%~dp0"
if "%SCRIPT_DIR:~-1%"=="\" set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"
set "PATCHER=%SCRIPT_DIR%\patcher\patcher.mjs"

if not exist "%PATCHER%" (
  echo   [ERROR] Patcher not found at "%PATCHER%"
  echo           Make sure you are running install.bat from the project root.
  exit /b 1
)

set "RUNNER="

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  for /f "usebackq delims=" %%v in (`node -e "console.log(process.version.slice(1).split('.')[0])" 2^>nul`) do (
    if %%v GEQ 18 set "RUNNER=node"
  )
)

if "%RUNNER%"=="" (
  where bun >nul 2>nul
  if %ERRORLEVEL% EQU 0 set "RUNNER=bun"
)

if "%RUNNER%"=="" (
  echo   [ERROR] No compatible runtime found.
  echo           Install Node.js ^>= 18 ^(https://nodejs.org^) or Bun ^(https://bun.sh^)
  exit /b 1
)

"%RUNNER%" "%PATCHER%" %*
exit /b %ERRORLEVEL%

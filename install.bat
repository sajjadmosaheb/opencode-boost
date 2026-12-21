@echo off
REM opencode-boost — install.bat
REM Windows (cmd) launcher — delegates to PowerShell
REM
REM Usage:
REM   install.bat              Apply patcher
REM   install.bat --dry-run    Preview without changes
REM   install.bat --help       Full help
REM   install.bat --status     Show patcher status
REM

setlocal enabledelayedexpansion

REM Find PowerShell (Windows 7+ has it)
where powershell >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo   ❌ PowerShell not found. This installer requires PowerShell.
  pause
  exit /b 1
)

REM Find the script directory
set "SCRIPT_DIR=%~dp0"
REM Remove trailing backslash
if "%SCRIPT_DIR:~-1%"=="\" set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"

REM Build arguments string
set "ARGS="
:parse
if "%~1"=="" goto :execute
set "ARGS=%ARGS% %1"
shift
goto :parse

:execute
powershell -ExecutionPolicy Bypass -File "%SCRIPT_DIR%\install.ps1"%ARGS%
exit /b %ERRORLEVEL%

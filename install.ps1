<#
.SYNOPSIS
  opencode-boost — Windows PowerShell installer
.DESCRIPTION
  Supercharge OpenCode with curated skills, plugins, themes, and configs.
  Requires Node.js >= 18 or Bun.
.PARAMETER Help
  Show help
.PARAMETER DryRun
  Preview without changes
.PARAMETER Yes
  Skip confirmation prompts
.PARAMETER ConfigDir
  Custom config directory
.PARAMETER NoTheme
  Skip theme installation
.PARAMETER NoPlugins
  Skip plugin configuration
.PARAMETER Rollback
  Restore from a backup (optional timestamp)
.PARAMETER Status
  Show patcher status
.PARAMETER Version
  Show version
.EXAMPLE
  .\install.ps1
  .\install.ps1 -DryRun
  .\install.ps1 -Status
#>

param(
  [switch]$Help,
  [switch]$DryRun,
  [switch]$Yes,
  [string]$ConfigDir = "",
  [string]$Pack = "",
  [string]$OnlyPack = "",
  [switch]$All,
  [switch]$ListPacks,
  [switch]$Prune,
  [switch]$WithWebsearch,
  [switch]$WithBrowser,
  [switch]$InstallBrowser,
  [string]$BrowserBin = "",
  [switch]$NoTheme,
  [switch]$NoPlugins,
  [switch]$Rollback,
  [string]$RollbackArg = "",
  [switch]$Status,
  [switch]$Version
)

# Detect script directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Patcher = Join-Path (Join-Path $ScriptDir "patcher") "patcher.mjs"

# Find Node.js or Bun
function Find-Runner {
  if (Get-Command node -ErrorAction SilentlyContinue) {
    try {
      $nodeVer = & node -e "console.log(process.version.slice(1).split('.')[0])" 2>$null
      if ($LASTEXITCODE -eq 0 -and $nodeVer -match '^\d+$' -and [int]$nodeVer -ge 18) {
        return "node"
      }
    } catch {}
  }

  if (Get-Command bun -ErrorAction SilentlyContinue) {
    try {
      $bunVer = & bun --version 2>$null
      if ($LASTEXITCODE -eq 0 -and $bunVer) {
        return "bun"
      }
    } catch {}
  }

  return ""
}

$Runner = Find-Runner
if (-not $Runner) {
  Write-Host "  ❌ No compatible runtime found."
  Write-Host "     Install Node.js >= 18 (https://nodejs.org) or Bun (https://bun.sh)"
  exit 1
}

if (-not (Test-Path $Patcher)) {
  Write-Host "  ❌ Patcher not found at $Patcher"
  Write-Host "     Make sure you're running install.ps1 from the project root."
  exit 1
}

# Build argument list
$ArgsList = @()
if ($Help) { $ArgsList += "--help" }
if ($DryRun) { $ArgsList += "--dry-run" }
if ($Yes) { $ArgsList += "--yes" }
if ($NoTheme) { $ArgsList += "--no-theme" }
if ($NoPlugins) { $ArgsList += "--no-plugins" }
if ($Rollback) {
  $ArgsList += "--rollback"
  if ($RollbackArg) { $ArgsList += $RollbackArg }
}
if ($Status) { $ArgsList += "--status" }
if ($Version) { $ArgsList += "--version" }
if ($All) { $ArgsList += "--all" }
if ($ListPacks) { $ArgsList += "--list-packs" }
if ($Prune) { $ArgsList += "--prune" }
if ($WithWebsearch) { $ArgsList += "--with-websearch" }
if ($WithBrowser) { $ArgsList += "--with-browser" }
if ($InstallBrowser) { $ArgsList += "--install-browser" }
if ($BrowserBin) { $ArgsList += "--browser-bin"; $ArgsList += $BrowserBin }
if ($Pack) { $ArgsList += "--pack"; $ArgsList += $Pack }
if ($OnlyPack) { $ArgsList += "--only-pack"; $ArgsList += $OnlyPack }
if ($ConfigDir) { $ArgsList += "--config-dir"; $ArgsList += $ConfigDir }

# Execute
& $Runner $Patcher @ArgsList
exit $LASTEXITCODE

param(
    [string]$Aapt2,
    [string]$Java,
    [string]$ApkSignerJar,
    [switch]$Check
)
$ErrorActionPreference = 'Stop'
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) { throw 'Node.js 20+ is required. Install Node.js or run this from the Codex terminal where node is available.' }
$releaseArguments = @((Join-Path $PSScriptRoot 'tools/sync-releases.mjs'))
if ($Aapt2) { $releaseArguments += @('--aapt2', $Aapt2) }
if ($Java) { $releaseArguments += @('--java', $Java) }
if ($ApkSignerJar) { $releaseArguments += @('--apksigner', $ApkSignerJar) }
if ($Check) { $releaseArguments += '--check' }
& $nodeCommand.Source @releaseArguments
if ($LASTEXITCODE -ne 0) { throw 'Release synchronization failed. Read the error above; do not publish until it passes.' }

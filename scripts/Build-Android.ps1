[CmdletBinding()]
param([string]$Sdk = $env:ANDROID_HOME, [switch]$Offline)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (!$Sdk) { $Sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
if (!(Test-Path (Join-Path $Sdk 'platforms\android-35\android.jar'))) {
    throw 'Install Android SDK Platform 35 or supply -Sdk.'
}
$env:ANDROID_HOME = (Resolve-Path $Sdk).Path
$root = Split-Path -Parent $PSScriptRoot
function Invoke-JgiBuildStep([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Failed $Program ($LASTEXITCODE)" }
}
Push-Location $root
try {
    Get-Command java.exe,node.exe,npm.cmd | Out-Null
    if ([int](& node.exe -p 'process.versions.node.split(".")[0]') -lt 24) { throw 'Node 24 required.' }
    $install = @('ci','--no-audit','--no-fund')
    if ($Offline) { $install += '--offline' }
    Invoke-JgiBuildStep 'npm.cmd' $install
    Invoke-JgiBuildStep 'npm.cmd' @('test')
    Invoke-JgiBuildStep 'npm.cmd' @('run','build')
    Invoke-JgiBuildStep '.\node_modules\.bin\cap.cmd' @('sync','android')
    Set-Location 'android'
    $tasks = @('--no-daemon','assembleDebug','bundleRelease')
    if ($Offline) { $tasks += '--offline' }
    Invoke-JgiBuildStep '.\gradlew.bat' $tasks
    Get-ChildItem 'app\build\outputs' -Recurse -File -Include '*.apk','*.aab' |
        Get-FileHash -Algorithm SHA256
} finally {
    Pop-Location
}

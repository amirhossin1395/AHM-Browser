$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir "../..")).Path
$Revision = (Get-Content (Join-Path $ScriptDir "CHROMIUM_REVISION") -Raw).Trim()
if ($Revision -notmatch '^[0-9a-f]{40}$') {
    throw "CHROMIUM_REVISION must contain one full 40-character commit SHA."
}

$WorkDir = if ($env:AHM_CHROMIUM_WORKDIR) {
    $env:AHM_CHROMIUM_WORKDIR
} else {
    Join-Path $env:LOCALAPPDATA "AHM\chromium"
}
$DepotTools = Join-Path $WorkDir "depot_tools"
$SourceDir = Join-Path $WorkDir "src"

New-Item -ItemType Directory -Force -Path $WorkDir | Out-Null
if (-not (Test-Path (Join-Path $DepotTools ".git"))) {
    git clone https://chromium.googlesource.com/chromium/tools/depot_tools.git $DepotTools
    if ($LASTEXITCODE -ne 0) { throw "Could not clone depot_tools." }
}
$env:PATH = "$DepotTools;$env:PATH"
$env:DEPOT_TOOLS_UPDATE = "0"

if (-not (Test-Path (Join-Path $SourceDir ".git"))) {
    Push-Location $WorkDir
    try {
        fetch --nohooks chromium
        if ($LASTEXITCODE -ne 0) { throw "Chromium checkout failed." }
    } finally {
        Pop-Location
    }
}

Push-Location $SourceDir
try {
    git fetch origin $Revision
    if ($LASTEXITCODE -ne 0) { throw "Could not fetch pinned Chromium revision." }
    gclient sync "--revision=src@$Revision" --with_branch_heads --with_tags --nohooks
    if ($LASTEXITCODE -ne 0) { throw "gclient sync failed." }
    gclient runhooks
    if ($LASTEXITCODE -ne 0) { throw "Chromium hooks failed." }

    $Actual = (git rev-parse HEAD).Trim()
    if ($Actual -ne $Revision) {
        throw "Chromium revision mismatch: expected $Revision, got $Actual"
    }

    $OverlaySource = Join-Path $RepoRoot "engine\ahm_embedder\chromium"
    $OverlayTarget = Join-Path $SourceDir "ahm_embedder"
    if (-not (Test-Path (Join-Path $OverlaySource "BUILD.gn")) -or
        -not (Test-Path (Join-Path $OverlaySource "main.cc"))) {
        throw "AHM Chromium GN overlay is incomplete."
    }
    if (Test-Path $OverlayTarget) { Remove-Item -Recurse -Force $OverlayTarget }
    Copy-Item -Recurse $OverlaySource $OverlayTarget

    $GnArgs = 'is_debug=false is_component_build=false symbol_level=1 content_shell_product_name="AHM Browser Engine" content_shell_version="0.1.0.0"'
    gn gen out/AHM-Windows "--args=$GnArgs"
    if ($LASTEXITCODE -ne 0) { throw "GN generation failed." }
    autoninja -C out/AHM-Windows ahm_embedder:ahm_chromium_bootstrap
    if ($LASTEXITCODE -ne 0) { throw "AHM Chromium bootstrap build failed." }

    $Exe = Join-Path $SourceDir "out\AHM-Windows\ahm_chromium_bootstrap.exe"
    if (-not (Test-Path $Exe)) { throw "Expected output missing: $Exe" }
    Write-Host "Built AHM Chromium bootstrap: $Exe"
} finally {
    Pop-Location
}

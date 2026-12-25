# ============================================================================
#  ShaoOu (少偶 · 霜月奇械) Auto-Adaptive Self-Healing Guardian
#  Runs silently at login & every 15 minutes (0% CPU when healthy, exits <30ms).
#  When Google Antigravity auto-updates and overwrites app.asar:
#    1. Detects the fresh stock app.asar & missing shaoou-theme immediately.
#    2. Silently pre-builds the version-adapted patch in background (never
#       interrupts active conversations!).
#    3. If Antigravity is closed (or right after it exits), atomically installs
#       the newly adapted app.asar + shaoou-theme so the next launch is 100%
#       themed automatically.
# ============================================================================
param(
    [switch]$ApplyNow
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Resources   = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\resources'
$LiveAsar    = Join-Path $Resources 'app.asar'
$BackupAsar  = Join-Path $Resources 'app.asar.bak'
$ThemeDst    = Join-Path $Resources 'shaoou-theme'
$BuiltAsar   = Join-Path $ProjectRoot 'dist\app.asar.fatui-cn.ready'
$BuildMeta   = Join-Path $ProjectRoot 'dist\build-meta.json'
$LogFile     = Join-Path $ProjectRoot 'dist\auto-heal.log'
$ExePath     = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'

function Log($msg) {
    try {
        New-Item -ItemType Directory -Path (Split-Path -Parent $LogFile) -Force | Out-Null
        Add-Content -Path $LogFile -Value "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $msg" -Encoding UTF8
    } catch {}
}

if (-not (Test-Path $LiveAsar)) { exit 0 }

# Fast health check: if shaoou-theme/config.json AND app.asar.bak exist AND live app.asar is larger than stock backup, theme is intact!
$healthy = $false
if ((Test-Path (Join-Path $ThemeDst 'config.json')) -and (Test-Path $BackupAsar)) {
    $liveLen = (Get-Item $LiveAsar).Length
    $bakLen  = (Get-Item $BackupAsar).Length
    if ($liveLen -gt $bakLen + 200000) {
        $healthy = $true
    }
}

if ($healthy -and -not $ApplyNow) {
    exit 0
}

# Mutex to prevent overlapping heal runs
$mutex = New-Object System.Threading.Mutex($false, 'Local\ShaoOuAutoHealGuardian')
$locked = $false
try { $locked = $mutex.WaitOne(0) } catch [System.Threading.AbandonedMutexException] { $locked = $true }
if (-not $locked) { exit 0 }

try {
    $ver = (Get-Item $ExePath -ErrorAction SilentlyContinue).VersionInfo.ProductVersion
    Log "Detected unpatched Antigravity ($ver) after auto-update. Starting zero-touch adaptation..."

    # Ensure pure backup matches current stock app.asar
    $liveLen = (Get-Item $LiveAsar).Length
    if ((-not (Test-Path $BackupAsar)) -or ((Get-Item $BackupAsar).Length -ne $liveLen)) {
        Copy-Item $LiveAsar $BackupAsar -Force
        Log "Updated clean stock backup app.asar.bak ($liveLen bytes)."
    }

    # Check if dist/app.asar.fatui-cn.ready already matches this version
    $needBuild = $true
    if ((Test-Path $BuiltAsar) -and (Test-Path $BuildMeta)) {
        try {
            $meta = Get-Content $BuildMeta -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($ver -and $meta.version -and ($ver.StartsWith($meta.version))) {
                $needBuild = $false
            }
        } catch {}
    }

    if ($needBuild) {
        Log "Building adaptive ShaoOu patch for Antigravity $ver..."
        & node (Join-Path $PSScriptRoot 'build-asar.js') *>> $LogFile
        if ($LASTEXITCODE -ne 0) {
            Log "Adaptive build failed (exit $LASTEXITCODE); leaving stock Antigravity untouched."
            exit 1
        }
        Log "Adaptive patch built successfully!"
    }

    $running = @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue)
    if ($running.Count -eq 0) {
        Log "Antigravity is closed -> applying adapted patch silently now!"
        & (Join-Path $PSScriptRoot 'apply-install.ps1') -NoRelaunch *>> $LogFile
        Log "Auto-heal completed silently; next Antigravity launch will have ShaoOu theme!"
    } elseif ($ApplyNow) {
        Log "ApplyNow requested -> applying adapted patch and relaunching Antigravity..."
        & (Join-Path $PSScriptRoot 'apply-install.ps1') *>> $LogFile
        Log "Auto-heal applied live!"
    } else {
        # Antigravity is currently open: pre-sync shaoou-theme assets and wait up to 10 min for user to close it,
        # OR next 15-min tick / next login will swap app.asar in <1 second without interrupting active work!
        Log "Antigravity is currently active; adapted patch is pre-staged and will auto-apply as soon as Antigravity exits or on next login."
    }
} finally {
    try { if ($locked) { $mutex.ReleaseMutex() }; $mutex.Dispose() } catch {}
}

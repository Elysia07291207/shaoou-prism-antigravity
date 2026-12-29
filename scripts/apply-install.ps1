param(
    [switch]$RestoreOriginal,
    [switch]$NoRelaunch,
    [switch]$ForceRebuild
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AppDir      = Join-Path $env:LOCALAPPDATA 'Programs\antigravity'
$Resources   = Join-Path $AppDir 'resources'
$ExePath     = Join-Path $AppDir 'Antigravity.exe'
$LiveAsar    = Join-Path $Resources 'app.asar'
$BackupAsar  = Join-Path $Resources 'app.asar.bak'
$BuiltAsar   = Join-Path $ProjectRoot 'dist\app.asar.fatui-cn.ready'
$BuildMeta   = Join-Path $ProjectRoot 'dist\build-meta.json'
$ThemeSrc    = Join-Path $ProjectRoot 'shaoou-theme'
$ThemeDst    = Join-Path $Resources 'shaoou-theme'
$OldThemeDst = Join-Path $Resources 'fatui-theme'
$LogFile     = Join-Path $ProjectRoot 'dist\last-install.log'

function Say($msg, $color = 'Cyan') {
    $line = "[$(Get-Date -Format 'HH:mm:ss')] [ShaoOuV3.1] $msg"
    Write-Host $line -ForegroundColor $color
    try { Add-Content -Path $LogFile -Value $line -Encoding UTF8 } catch {}
}

function Get-AsarInfo([string]$AsarPath) {
    if (-not (Test-Path $AsarPath)) { return $null }
    try {
        $js = @"
const fs = require('node:fs');
const p = process.argv[1];
const fd = fs.openSync(p, 'r');
const hdr = Buffer.alloc(16); fs.readSync(fd, hdr, 0, 16, 0);
const jsonLen = hdr.readUInt32LE(12);
const jBuf = Buffer.alloc(jsonLen); fs.readSync(fd, jBuf, 0, jsonLen, 16);
const tree = JSON.parse(jBuf.toString('utf8'));
const pkg = tree.files && tree.files['package.json'];
let version = '';
if (pkg && pkg.offset !== undefined) {
  const ds = 16 + Math.ceil(jsonLen / 4) * 4;
  const pb = Buffer.alloc(pkg.size); fs.readSync(fd, pb, 0, pkg.size, ds + Number(pkg.offset));
  version = JSON.parse(pb.toString('utf8')).version || '';
}
fs.closeSync(fd);
const raw = fs.readFileSync(p);
const patched = raw.includes(Buffer.from('__shaoOuV3Loaded'));
console.log(JSON.stringify({ version, localized: patched }));
"@
        $raw = node -e $js $AsarPath
        return ($raw | ConvertFrom-Json)
    } catch {
        return $null
    }
}

function Stop-AntigravityAndWait {
    Say "正在关闭 Antigravity 以解除 app.asar 文件锁..." Yellow
    for ($i = 0; $i -lt 15; $i++) {
        $procs = @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue)
        if ($procs.Count -eq 0) {
            Start-Sleep -Milliseconds 800
            return
        }
        $procs | Stop-Process -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 1
    }
    $remaining = @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue)
    if ($remaining.Count -gt 0) {
        throw "无法完全退出 Antigravity 进程，请手动退出后重试。"
    }
}

function Replace-AsarAtomically([string]$SourcePath) {
    $stage = Join-Path $Resources ("app.asar.stage-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
    Copy-Item $SourcePath $stage -Force
    $replaced = $false
    for ($attempt = 1; $attempt -le 6; $attempt++) {
        try {
            Move-Item $stage $LiveAsar -Force
            $replaced = $true
            break
        } catch {
            Say "第 $attempt 次替换等待文件锁释放..." Yellow
            Start-Sleep -Seconds 1
        }
    }
    if (-not $replaced) {
        try { if (Test-Path $stage) { Remove-Item $stage -Force } } catch {}
        throw "替换 app.asar 失败（文件仍被占用），原版文件保持完好。"
    }
}

New-Item -ItemType Directory -Path (Split-Path -Parent $LogFile) -Force | Out-Null
try { Set-Content -Path $LogFile -Value "=== ShaoOu v3.1 Installer Log ($(Get-Date -Format o)) ===" -Encoding UTF8 } catch {}

if (-not (Test-Path $LiveAsar)) { throw "未找到 Antigravity 安装包: $LiveAsar" }

if ($RestoreOriginal) {
    if (-not (Test-Path $BackupAsar)) { throw "未找到原版备份文件: $BackupAsar" }
    Stop-AntigravityAndWait
    Say "正在还原官方原版 app.asar..." Cyan
    Replace-AsarAtomically $BackupAsar
    $unpackedIco = Join-Path $Resources 'app.asar.unpacked\icon.ico'
    $unpackedBak = Join-Path $Resources 'app.asar.unpacked\icon.ico.bak'
    if (Test-Path $unpackedBak) { Copy-Item $unpackedBak $unpackedIco -Force }
    Say "已还原官方原版！" Green
    if (-not $NoRelaunch -and (Test-Path $ExePath)) { Start-Process $ExePath }
    exit 0
}

# === 自动更新自愈检测 ===
$liveInfo   = Get-AsarInfo $LiveAsar
$backupInfo = Get-AsarInfo $BackupAsar
$builtMetaObj = if (Test-Path $BuildMeta) { try { Get-Content $BuildMeta -Raw -Encoding UTF8 | ConvertFrom-Json } catch { $null } } else { $null }
$needRebuild = $ForceRebuild.IsPresent -or (-not (Test-Path $BuiltAsar))

if ($liveInfo -and $liveInfo.version) {
    Say "检测到本机 Antigravity 版本: v$($liveInfo.version) (已汉化=$($liveInfo.localized))" Cyan
    if (-not $liveInfo.localized) {
        if (-not $backupInfo -or $backupInfo.version -ne $liveInfo.version) {
            Say "检测到官方新版本 v$($liveInfo.version)，正在自动更新纯净备份 app.asar.bak..." Yellow
            Copy-Item $LiveAsar $BackupAsar -Force
            $needRebuild = $true
        }
    }
    if ($builtMetaObj -and $builtMetaObj.version -ne $liveInfo.version) {
        Say "预编译补丁版本 (v$($builtMetaObj.version)) 与本机版本 (v$($liveInfo.version)) 不一致，将自动重新编译..." Yellow
        $needRebuild = $true
    }
}

if ($needRebuild) {
    Say "正在针对当前本机版本自动构建汉化 + 少偶 v3.1 补丁..." Yellow
    node (Join-Path $PSScriptRoot 'build-asar.js')
    if ($LASTEXITCODE -ne 0) { throw "自动构建失败！" }
}

if (Test-Path $OldThemeDst) {
    Say "正在清理旧版多主题目录 $OldThemeDst ..." DarkGray
    Remove-Item $OldThemeDst -Recurse -Force -ErrorAction SilentlyContinue
}

Say "正在同步「少偶 · 霜月奇械」v3.1 专属资产到 $ThemeDst（保留自定义 CSS 与用户画卷）..." Cyan
$savedUserCss = $null
$savedExtraSlides = @()
$tempExtraDir = Join-Path ([System.IO.Path]::GetTempPath()) ("shaoou-extra-slides-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$tempWbDir = Join-Path ([System.IO.Path]::GetTempPath()) ("shaoou-wb-backup-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$savedWorkbench = $false

if (Test-Path $ThemeDst) {
    $userCssPath = Join-Path $ThemeDst 'user-override.css'
    if (Test-Path $userCssPath) { $savedUserCss = Get-Content $userCssPath -Raw -Encoding UTF8 }

    # Preserve legacy workbench folder (belt-and-suspenders alongside permanent ~/.gemini/antigravity/shaoou-memory/)
    $dstWb = Join-Path $ThemeDst 'workbench'
    if (Test-Path $dstWb) {
        Copy-Item $dstWb $tempWbDir -Recurse -Force
        $savedWorkbench = $true
        Say "已暂存本地工作台与记忆配置。" DarkCyan
    }

    # Preserve any user-dropped extra images in hero-slides
    $dstSlides = Join-Path $ThemeDst 'assets\hero-slides'
    $srcSlides = Join-Path $ThemeSrc 'assets\hero-slides'
    if (Test-Path $dstSlides) {
        $srcNames = @()
        if (Test-Path $srcSlides) { $srcNames = @(Get-ChildItem $srcSlides -File | Select-Object -ExpandProperty Name) }
        $extras = @(Get-ChildItem $dstSlides -File | Where-Object { $srcNames -notcontains $_.Name })
        if ($extras.Count -gt 0) {
            New-Item -ItemType Directory -Path $tempExtraDir -Force | Out-Null
            foreach ($ex in $extras) {
                Copy-Item $ex.FullName (Join-Path $tempExtraDir $ex.Name) -Force
                $savedExtraSlides += $ex.Name
            }
            Say "已暂存用户自添加画卷 $($extras.Count) 张。" DarkCyan
        }
    }

    Remove-Item $ThemeDst -Recurse -Force
}

Copy-Item $ThemeSrc $ThemeDst -Recurse -Force
# Bundle daily-wallpaper-refresh.py inside shaoou-theme/scripts/ for 100% standalone portability!
$dstScripts = Join-Path $ThemeDst 'scripts'
New-Item -ItemType Directory -Path $dstScripts -Force | Out-Null
$dailyPy = Join-Path $PSScriptRoot 'daily-wallpaper-refresh.py'
if (Test-Path $dailyPy) { Copy-Item $dailyPy (Join-Path $dstScripts 'daily-wallpaper-refresh.py') -Force }
$memLcJs = Join-Path $ProjectRoot 'patch\fatuiMemoryLifecycle.js'
if (Test-Path $memLcJs) { Copy-Item $memLcJs (Join-Path $dstScripts 'memory-lifecycle.js') -Force }
if ($savedUserCss) {
    [System.IO.File]::WriteAllText((Join-Path $ThemeDst 'user-override.css'), $savedUserCss, (New-Object System.Text.UTF8Encoding($false)))
}
if ($savedExtraSlides.Count -gt 0 -and (Test-Path $tempExtraDir)) {
    $dstSlides = Join-Path $ThemeDst 'assets\hero-slides'
    New-Item -ItemType Directory -Path $dstSlides -Force | Out-Null
    foreach ($name in $savedExtraSlides) {
        Copy-Item (Join-Path $tempExtraDir $name) (Join-Path $dstSlides $name) -Force
    }
    Remove-Item $tempExtraDir -Recurse -Force -ErrorAction SilentlyContinue
}
if ($savedWorkbench -and (Test-Path $tempWbDir)) {
    Copy-Item $tempWbDir (Join-Path $ThemeDst 'workbench') -Recurse -Force
    Remove-Item $tempWbDir -Recurse -Force -ErrorAction SilentlyContinue
}

Stop-AntigravityAndWait

if (-not (Test-Path $BackupAsar)) {
    Say "正在创建纯净官方原版备份: $BackupAsar" Green
    Copy-Item $LiveAsar $BackupAsar -Force
}

$verLabel = if ($liveInfo -and $liveInfo.version) { "v$($liveInfo.version)" } else { "当前版本" }
Say "正在部署 $verLabel 深度中文汉化 +「少偶 · 霜月奇械」v3.1 全界面重构..." Cyan
Replace-AsarAtomically $BuiltAsar

# Apply custom ShaoOu Antigravity icon to app.asar.unpacked & Start Menu shortcut (with clean backup)
$customIco = Join-Path $ThemeDst 'assets\app-icon.ico'
if (Test-Path $customIco) {
    $unpackedIco = Join-Path $Resources 'app.asar.unpacked\icon.ico'
    $unpackedBak = Join-Path $Resources 'app.asar.unpacked\icon.ico.bak'
    try {
        if ((Test-Path $unpackedIco) -and (-not (Test-Path $unpackedBak))) { Copy-Item $unpackedIco $unpackedBak -Force }
        if (Test-Path (Split-Path -Parent $unpackedIco)) { Copy-Item $customIco $unpackedIco -Force }
        $startLnk = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Antigravity.lnk'
        if (Test-Path $startLnk) {
            $ws = New-Object -ComObject WScript.Shell
            $sc = $ws.CreateShortcut($startLnk)
            $sc.IconLocation = "$customIco,0"
            $sc.Save()
        }
    } catch {}
}

Say "安装成功！即将重新启动 Antigravity..." Green
if (-not $NoRelaunch -and (Test-Path $ExePath)) {
    Start-Sleep -Milliseconds 800
    Start-Process $ExePath
}

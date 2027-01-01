'use strict';
/**
 * ShaoOu Prism (少偶 · 霜月奇械) v9.0 — Portable Adaptive ASAR Builder
 * Zero hardcoded user paths. Supports:
 *   - Optional Chinese Localization (auto-detected via env ANTIGRAVITY_CN_REPO
 *     or sibling _repos/Antigravity-Chinese-Localization; pass --no-cn to skip)
 *   - Version-adaptive graceful fallback (never fails theme build if CN hooks drift)
 *   - Strict pre-pack JS syntax verification (`node --check`) across all patched files
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const noCn = process.argv.includes('--no-cn');

function resolveCnRepo() {
  if (noCn) return '';
  const candidates = [
    process.env.ANTIGRAVITY_CN_REPO,
    path.resolve(projectRoot, '..', '_repos', 'Antigravity-Chinese-Localization'),
    path.resolve(projectRoot, '..', 'Antigravity-Chinese-Localization'),
  ];
  return candidates.find((p) => p && fs.existsSync(path.join(p, 'localize.js'))) || '';
}

function readAsarPackageVersionNative(asarPath) {
  const fd = fs.openSync(asarPath, 'r');
  try {
    const hdr = Buffer.alloc(16);
    fs.readSync(fd, hdr, 0, 16, 0);
    const jsonLen = hdr.readUInt32LE(12);
    const jsonBuf = Buffer.alloc(jsonLen);
    fs.readSync(fd, jsonBuf, 0, jsonLen, 16);
    const tree = JSON.parse(jsonBuf.toString('utf8'));
    const pkgNode = tree && tree.files && tree.files['package.json'];
    if (!pkgNode || pkgNode.offset === undefined) return '';
    const dataStart = 16 + Math.ceil(jsonLen / 4) * 4;
    const pkgBuf = Buffer.alloc(pkgNode.size);
    fs.readSync(fd, pkgBuf, 0, pkgNode.size, dataStart + Number(pkgNode.offset));
    return JSON.parse(pkgBuf.toString('utf8')).version || '';
  } catch {
    return '';
  } finally {
    fs.closeSync(fd);
  }
}

function isPatchedAsarNative(asarPath) {
  try {
    const buf = fs.readFileSync(asarPath);
    return buf.includes(Buffer.from('__shaoOuV3Loaded')) || buf.includes(Buffer.from('Antigravity-Chinese-Localization'));
  } catch {
    return false;
  }
}

function findAsarCli() {
  const localCli = path.join(projectRoot, 'node_modules', '@electron', 'asar', 'bin', 'asar.js');
  if (fs.existsSync(localCli)) return localCli;
  const npmCacheNpx = path.join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  if (fs.existsSync(npmCacheNpx)) {
    for (const dir of fs.readdirSync(npmCacheNpx)) {
      const candidate = path.join(npmCacheNpx, dir, 'node_modules', '@electron', 'asar', 'bin', 'asar.js');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  // Auto-bootstrap @electron/asar via npx cache if missing
  console.log('[ShaoOuBuild] Bootstrapping @electron/asar CLI via npx...');
  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', '@electron/asar@3.2.18', '--version'], { stdio: 'inherit', shell: process.platform === 'win32' });
  if (fs.existsSync(npmCacheNpx)) {
    for (const dir of fs.readdirSync(npmCacheNpx)) {
      const candidate = path.join(npmCacheNpx, dir, 'node_modules', '@electron', 'asar', 'bin', 'asar.js');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  throw new Error('Unable to locate @electron/asar CLI. Install with: npm i -D @electron/asar');
}

const asarCli = findAsarCli();
const cnRepoRoot = resolveCnRepo();
let cnTools = null;
if (cnRepoRoot) {
  try {
    cnTools = {
      applyTranslations: require(path.join(cnRepoRoot, 'localize.js')).applyTranslations,
      packAsar: require(path.join(cnRepoRoot, 'localize.js')).packAsar,
      readAsarPackageVersion: require(path.join(cnRepoRoot, 'asar-version.js')).readAsarPackageVersion,
      isLocalizedAsar: require(path.join(cnRepoRoot, 'src', 'backup-utils.js')).isLocalizedAsar,
    };
  } catch (err) {
    console.warn(`[ShaoOuBuild] Optional CN repo failed to load (${err.message}); continuing in pure theme mode.`);
  }
}

const readVer = (p) => (cnTools ? cnTools.readAsarPackageVersion(p) : readAsarPackageVersionNative(p)) || readAsarPackageVersionNative(p);
const isStock = (p) => (cnTools ? !cnTools.isLocalizedAsar(p) : !isPatchedAsarNative(p)) && !isPatchedAsarNative(p);

const resourcesDir = process.env.ANTIGRAVITY_RESOURCES_DIR
  || path.join(process.env.LOCALAPPDATA || '', 'Programs', 'antigravity', 'resources');
const liveAsar = path.join(resourcesDir, 'app.asar');
const backupAsar = path.join(resourcesDir, 'app.asar.bak');
const srcAsar = (fs.existsSync(backupAsar) && isStock(backupAsar)) ? backupAsar : liveAsar;

if (!fs.existsSync(srcAsar)) {
  throw new Error(`Antigravity app.asar not found at ${srcAsar}`);
}

const clientVer = readVer(srcAsar);
if (!clientVer) {
  throw new Error(`Could not detect Antigravity version from ${srcAsar}`);
}
console.log(`[ShaoOuBuild v9.0] Source: ${srcAsar} (v${clientVer})`);

const workTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shaoou-build-v9-'));
const extractDir = path.join(workTmp, 'extracted');
const outDir = path.join(projectRoot, 'dist');
const outAsar = path.join(outDir, 'app.asar.fatui-cn.ready');
fs.mkdirSync(outDir, { recursive: true });

try {
  console.log('[ShaoOuBuild v9.0] Staging stock app.asar + app.asar.unpacked...');
  let extractInput = srcAsar;
  if (path.basename(srcAsar) !== 'app.asar') {
    const stagedAsar = path.join(workTmp, 'app.asar');
    const srcUnpacked = path.join(resourcesDir, 'app.asar.unpacked');
    const stagedUnpacked = path.join(workTmp, 'app.asar.unpacked');
    fs.copyFileSync(srcAsar, stagedAsar);
    if (fs.existsSync(srcUnpacked)) {
      fs.cpSync(srcUnpacked, stagedUnpacked, { recursive: true });
    }
    extractInput = stagedAsar;
  }
  console.log('[ShaoOuBuild v9.0] Extracting stock app.asar...');
  execFileSync(process.execPath, [asarCli, 'extract', extractInput, extractDir], { stdio: 'inherit' });

  // 1. Optional Chinese Localization (graceful fallback if unavailable or version drifted)
  let cnApplied = false;
  if (cnTools) {
    try {
      console.log('[ShaoOuBuild v9.0] Applying optional Antigravity Chinese Localization...');
      cnTools.applyTranslations(extractDir);
      cnApplied = true;
    } catch (cnErr) {
      console.warn(`[ShaoOuBuild v9.0] Chinese Localization skipped on v${clientVer} (${cnErr.message}); falling back cleanly to pure ShaoOu theme.`);
    }
  } else {
    console.log('[ShaoOuBuild v9.0] Pure ShaoOu Flagship mode (no external CN repo detected or --no-cn set).');
  }

  // 2. Wire chromeColors + IPC hub into dist/utils.js
  const utilsPath = path.join(extractDir, 'dist', 'utils.js');
  if (fs.existsSync(utilsPath)) {
    let utilsSrc = fs.readFileSync(utilsPath, 'utf8');
    const anchorImport = 'const loadingOverlay_1 = require("./loadingOverlay");';
    const anchorBg = "const backgroundColor = isLight ? '#FAFAFA' : '#131313';";
    const anchorFg = "const foregroundColor = isLight ? '#383A42' : '#FAFAFA';";
    const anchorLoad = 'void loadHubWindowUrl(win, url, { skipBootstrapMint });';

    if (utilsSrc.includes(anchorImport) && utilsSrc.includes(anchorBg) && utilsSrc.includes(anchorFg) && utilsSrc.includes(anchorLoad) && !utilsSrc.includes('fatuiTheme_1')) {
      utilsSrc = utilsSrc
        .replace(anchorImport, `${anchorImport}\nconst fatuiTheme_1 = require("./fatuiTheme");`)
        .replace(anchorBg, `const __fatuiChrome = (0, fatuiTheme_1.chromeColors)(isLight);\n    const backgroundColor = __fatuiChrome ? __fatuiChrome.background : (isLight ? '#FAFAFA' : '#131313');`)
        .replace(anchorFg, `const foregroundColor = __fatuiChrome ? __fatuiChrome.foreground : (isLight ? '#383A42' : '#FAFAFA');`)
        .replace(anchorLoad, `(0, fatuiTheme_1.registerFatuiWindow)(hubContents);\n    ${anchorLoad}`);
      fs.writeFileSync(utilsPath, utilsSrc, 'utf8');
    }
  }

  const chromeHelperDst = path.join(extractDir, 'dist', 'fatuiTheme.js');
  const wbMainDst = path.join(extractDir, 'dist', 'fatuiWorkbenchMain.js');
  const memLcDst = path.join(extractDir, 'dist', 'fatuiMemoryLifecycle.js');
  const splashDst = path.join(extractDir, 'dist', 'fatuiSplash.js');
  fs.copyFileSync(path.join(projectRoot, 'patch', 'fatuiTheme.js'), chromeHelperDst);
  fs.copyFileSync(path.join(projectRoot, 'patch', 'fatuiWorkbenchMain.js'), wbMainDst);
  fs.copyFileSync(path.join(projectRoot, 'patch', 'fatuiMemoryLifecycle.js'), memLcDst);
  fs.copyFileSync(path.join(projectRoot, 'patch', 'fatuiSplash.js'), splashDst);

  // 2b. Upgrade native startup loading splash in dist/loadingOverlay.js to ShaoOu Prism Frost-Moon Astrolabe
  const loadingOverlayPath = path.join(extractDir, 'dist', 'loadingOverlay.js');
  if (fs.existsSync(loadingOverlayPath)) {
    let overlaySrc = fs.readFileSync(loadingOverlayPath, 'utf8');
    const ovImportAnchor = 'const utils_1 = require("./utils");';
    const ovControlsEnd = ": { style: '', markup: '' };";
    if (overlaySrc.includes(ovImportAnchor) && overlaySrc.includes(ovControlsEnd) && !overlaySrc.includes('fatuiSplash_1')) {
      overlaySrc = overlaySrc
        .replace(ovImportAnchor, `${ovImportAnchor}\nconst fatuiSplash_1 = require("./fatuiSplash");`)
        .replace(
          ovControlsEnd,
          `${ovControlsEnd}\n    const __shaoOuSplashHtml = (0, fatuiSplash_1.buildShaoOuLoadingHtml)(foregroundColor, backgroundColor, controls);\n    if (__shaoOuSplashHtml) { return __shaoOuSplashHtml; }`
        );
      fs.writeFileSync(loadingOverlayPath, overlaySrc, 'utf8');
      console.log('[ShaoOuBuild v9.5] Patched native startup splash in dist/loadingOverlay.js -> ShaoOu Prism Astrolabe!');
    }
  }

  // 3. Inject ShaoOu Prism v9.6 Visual Engine + Genshin Event Splash + Workbench Suite into dist/preload.js
  const preloadPath = path.join(extractDir, 'dist', 'preload.js');
  const preloadInjection = fs.readFileSync(path.join(projectRoot, 'patch', 'fatuiPreload.js'), 'utf8');
  const cinemaSplashInjection = fs.readFileSync(path.join(projectRoot, 'patch', 'fatuiCinemaSplash.js'), 'utf8');
  const wbInjection = fs.readFileSync(path.join(projectRoot, 'patch', 'fatuiWorkbench.js'), 'utf8');
  let preloadSrc = fs.readFileSync(preloadPath, 'utf8');
  if (!preloadSrc.includes('__shaoOuCinemaSplashLoaded')) {
    preloadSrc += '\n\n// === SHAOOU PRISM GENSHIN EVENT 2.5D SPLASH v9.6 ===\n' + cinemaSplashInjection + '\n';
  }
  if (!preloadSrc.includes('__shaoOuV3Loaded')) {
    preloadSrc += '\n\n// === SHAOOU PRISM (少偶 · 霜月奇械) UI OVERHAUL v9.6 ===\n' + preloadInjection + '\n';
  }
  if (!preloadSrc.includes('__shaoOuWbV5Loaded')) {
    preloadSrc += '\n\n// === SHAOOU WORKBENCH SUITE v9.6 ===\n' + wbInjection + '\n';
  }
  fs.writeFileSync(preloadPath, preloadSrc, 'utf8');

  // 4. Pre-pack strict JS syntax verification (prevents white-screen crashes!)
  console.log('[ShaoOuBuild v9.8] Verifying JS syntax of all patched modules...');
  for (const target of [utilsPath, loadingOverlayPath, splashDst, chromeHelperDst, wbMainDst, memLcDst, preloadPath]) {
    if (fs.existsSync(target)) execFileSync(process.execPath, ['--check', target], { stdio: 'inherit' });
  }

  console.log('[ShaoOuBuild v9.0] Repacking app.asar...');
  const tmpOut = path.join(workTmp, 'app.asar.ready');
  if (cnTools && cnTools.packAsar) {
    cnTools.packAsar(extractDir, tmpOut);
  } else {
    execFileSync(process.execPath, [asarCli, 'pack', extractDir, tmpOut], { stdio: 'inherit' });
  }

  const builtVer = readVer(tmpOut);
  if (builtVer !== clientVer) {
    throw new Error(`Verification failed: builtVer=${builtVer}, expected=${clientVer}`);
  }

  fs.copyFileSync(tmpOut, outAsar);
  fs.writeFileSync(
    path.join(outDir, 'build-meta.json'),
    JSON.stringify({
      version: builtVer,
      engine: 'shaoou-v9.10.0-prism-flagship',
      localized: cnApplied,
      sizeBytes: fs.statSync(outAsar).size,
      builtAt: new Date().toISOString(),
    }, null, 2) + '\n',
    'utf8'
  );
  console.log(`[ShaoOuBuild v9.0] SUCCESS! Built v${builtVer} adaptive patch (cn=${cnApplied}, ${fs.statSync(outAsar).size} bytes): ${outAsar}`);
} finally {
  fs.rmSync(workTmp, { recursive: true, force: true });
}

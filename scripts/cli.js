#!/usr/bin/env node
'use strict';
/**
 * ShaoOu Prism (少偶 · 霜月奇械) v9.0 — Official CLI & Doctor Diagnostics
 * Inspired by Spicetify, Obsidian Prism, and CCDawn/Codex-Dynamic-Skin.
 *
 * Commands:
 *   node scripts/cli.js doctor     — Full environment, patch, 2K art & medallion health audit
 *   node scripts/cli.js build      — Build adaptive ASAR patch (--no-cn for pure theme)
 *   node scripts/cli.js install    — Build & deploy to Antigravity Desktop
 *   node scripts/cli.js restore    — Restore clean stock Antigravity
 *   node scripts/cli.js refresh    — Fetch 5 fresh 2K strict-purity ShaoOu artworks
 *   node scripts/cli.js auto-heal  — Run silent self-healing guardian check
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const RESOURCES = process.env.ANTIGRAVITY_RESOURCES_DIR
  || path.join(process.env.LOCALAPPDATA || '', 'Programs', 'antigravity', 'resources');
const LIVE_ASAR = path.join(RESOURCES, 'app.asar');
const BAK_ASAR = path.join(RESOURCES, 'app.asar.bak');
const LIVE_THEME = path.join(RESOURCES, 'shaoou-theme');
const STATUS_JSON = path.join(LIVE_THEME, 'runtime-status.json');

function readAsarVer(p) {
  if (!fs.existsSync(p)) return '';
  const fd = fs.openSync(p, 'r');
  try {
    const hdr = Buffer.alloc(16);
    fs.readSync(fd, hdr, 0, 16, 0);
    const jsonLen = hdr.readUInt32LE(12);
    const jBuf = Buffer.alloc(jsonLen);
    fs.readSync(fd, jBuf, 0, jsonLen, 16);
    const tree = JSON.parse(jBuf.toString('utf8'));
    const pkg = tree.files && tree.files['package.json'];
    if (!pkg || pkg.offset === undefined) return '';
    const ds = 16 + Math.ceil(jsonLen / 4) * 4;
    const pb = Buffer.alloc(pkg.size);
    fs.readSync(fd, pb, 0, pkg.size, ds + Number(pkg.offset));
    return JSON.parse(pb.toString('utf8')).version || '';
  } catch {
    return '';
  } finally {
    fs.closeSync(fd);
  }
}

function runDoctor() {
  const rows = [];
  const add = (name, ok, detail) => rows.push({ name, status: ok ? 'PASS' : 'WARN', detail });

  // 1. Node & Python
  add('Node.js runtime', Number(process.versions.node.split('.')[0]) >= 20, `v${process.versions.node}`);
  const pyRes = spawnSync('python', ['-c', 'import PIL; print(PIL.__version__)'], { encoding: 'utf8' });
  add('Python + Pillow (2K fetcher)', pyRes.status === 0, pyRes.status === 0 ? `Pillow ${pyRes.stdout.trim()}` : 'Not installed (daily refresh optional)');

  // 2. Patch module syntax
  const modules = ['patch/fatuiTheme.js', 'patch/fatuiPreload.js', 'patch/fatuiWorkbench.js', 'patch/fatuiWorkbenchMain.js', 'scripts/build-asar.js'];
  let syntaxOk = true;
  for (const m of modules) {
    const r = spawnSync(process.execPath, ['--check', path.join(ROOT, m)]);
    if (r.status !== 0) syntaxOk = false;
  }
  add('Patch JS syntax check', syntaxOk, `${modules.length} core modules verified`);

  // 3. 4-State Real-Artist Animated Medallions
  const animDir = path.join(ROOT, 'shaoou-theme', 'assets', 'island-anim');
  const animStates = ['idle.webp', 'work.webp', 'think.webp', 'done.webp'];
  const animOk = animStates.every((f) => {
    const p = path.join(animDir, f);
    if (!fs.existsSync(p)) return false;
    const h = fs.readFileSync(p).subarray(0, 12).toString('ascii');
    return h.startsWith('RIFF') && h.includes('WEBP');
  });
  add('Muse 4-state real-artist WebPs', animOk, animOk ? 'idle/work/think/done valid RIFF/WEBP' : 'Missing or invalid WebP');

  // 4. 2K Wallpaper slides & Theme Pack manifest
  const slidesDir = path.join(ROOT, 'shaoou-theme', 'assets', 'hero-slides');
  const slideFiles = fs.existsSync(slidesDir) ? fs.readdirSync(slidesDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f)) : [];
  add('2K ShaoOu wallpaper pool', slideFiles.length >= 3, `${slideFiles.length} curated slides ready`);
  const packManifestPath = path.join(ROOT, 'shaoou-theme', 'theme-pack.json');
  let packOk = false, packName = 'missing';
  try {
    const pm = JSON.parse(fs.readFileSync(packManifestPath, 'utf8'));
    packOk = pm && pm.schema === 'shaoou-prism-pack/1';
    packName = pm.name || pm.id || 'valid';
  } catch {}
  add('Theme Pack protocol manifest', packOk, packOk ? `${packName} (shaoou-prism-pack/1)` : 'Invalid or missing');

  // 4b. Permanent Memory Vault & 4-State Lifecycle CLI
  const memVaultPath = path.join(os.homedir(), '.gemini', 'antigravity', 'shaoou-memory', 'state.json');
  const memLcSrc = path.join(ROOT, 'patch', 'fatuiMemoryLifecycle.js');
  const hasVault = fs.existsSync(memVaultPath);
  add('Permanent Memory Vault & CLI', fs.existsSync(memLcSrc), hasVault ? '~/.gemini/antigravity/shaoou-memory active' : 'Ready (creates on first launch)');

  // 5. Antigravity installation & live status
  const liveVer = readAsarVer(LIVE_ASAR);
  const bakVer = readAsarVer(BAK_ASAR);
  const livePatched = fs.existsSync(LIVE_ASAR) && fs.readFileSync(LIVE_ASAR).includes(Buffer.from('__shaoOuV3Loaded'));
  add('Antigravity Desktop detected', Boolean(liveVer), liveVer ? `v${liveVer} (patched=${livePatched})` : 'Not found in default LocalAppData');
  add('Clean stock backup (app.asar.bak)', Boolean(bakVer), bakVer ? `v${bakVer}` : 'Will be created on first install');

  let rtEngine = 'not yet reported';
  if (fs.existsSync(STATUS_JSON)) {
    try { rtEngine = JSON.parse(fs.readFileSync(STATUS_JSON, 'utf8')).engine || rtEngine; } catch {}
  }
  add('Live runtime status', rtEngine.startsWith('shaoou-'), rtEngine);

  // 6. Auto-Heal task (Windows)
  if (process.platform === 'win32') {
    const tq = spawnSync('schtasks.exe', ['/Query', '/TN', 'ShaoOuAutoHeal'], { encoding: 'utf8' });
    add('ShaoOuAutoHeal guardian task', tq.status === 0, tq.status === 0 ? 'Active (15-min silent self-heal)' : 'Not registered');
  }

  console.log('\n╔══════════════════════════════════════════════════════════════════╗');
  console.log('║        ✦ ShaoOu Prism v9.8 · Environment & Theme Doctor         ║');
  console.log('╚══════════════════════════════════════════════════════════════════╝');
  for (const r of rows) {
    const icon = r.status === 'PASS' ? '✓' : '!';
    console.log(`  [${icon}] ${r.name.padEnd(34)} ${r.detail}`);
  }
  console.log('');
  const fails = rows.filter((r) => r.status !== 'PASS').length;
  process.exit(fails > 0 ? 1 : 0);
}

const cmd = (process.argv[2] || 'doctor').toLowerCase();
const extra = process.argv.slice(3);

if (cmd === 'doctor') {
  runDoctor();
} else if (cmd === 'build') {
  execFileSync(process.execPath, [path.join(__dirname, 'build-asar.js'), ...extra], { stdio: 'inherit' });
} else if (cmd === 'install') {
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'apply-install.ps1'), ...extra], { stdio: 'inherit' });
} else if (cmd === 'restore') {
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'apply-install.ps1'), '-RestoreOriginal'], { stdio: 'inherit' });
} else if (cmd === 'refresh') {
  execFileSync('python', [path.join(__dirname, 'daily-wallpaper-refresh.py')], { stdio: 'inherit' });
} else if (cmd === 'auto-heal') {
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'auto-heal-watcher.ps1'), ...extra], { stdio: 'inherit' });
} else if (cmd === 'pack-export') {
  const outDir = path.resolve(extra[0] || path.join(ROOT, 'dist', 'shaoou-prism-pack'));
  fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'shaoou-theme', 'assets'), path.join(outDir, 'assets'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'shaoou-theme', 'theme-pack.json'), path.join(outDir, 'theme-pack.json'));
  console.log(`[ShaoOuCLI] Exported shareable Theme Pack -> ${outDir}`);
} else if (cmd === 'pack-import') {
  const srcDir = path.resolve(extra[0] || '');
  const mPath = path.join(srcDir, 'theme-pack.json');
  if (!srcDir || !fs.existsSync(mPath)) {
    console.error('Usage: node scripts/cli.js pack-import <folder-containing-theme-pack.json>');
    process.exit(1);
  }
  const m = JSON.parse(fs.readFileSync(mPath, 'utf8'));
  if (!m || m.schema !== 'shaoou-prism-pack/1') {
    console.error('Invalid theme-pack.json schema (expected shaoou-prism-pack/1)');
    process.exit(1);
  }
  const srcAssets = path.join(srcDir, 'assets');
  if (fs.existsSync(srcAssets)) {
    fs.cpSync(srcAssets, path.join(ROOT, 'shaoou-theme', 'assets'), { recursive: true });
    if (fs.existsSync(LIVE_THEME)) fs.cpSync(srcAssets, path.join(LIVE_THEME, 'assets'), { recursive: true });
  }
  fs.copyFileSync(mPath, path.join(ROOT, 'shaoou-theme', 'theme-pack.json'));
  console.log(`[ShaoOuCLI] Imported Theme Pack "${m.name || m.id}" successfully!`);
} else {
  console.log('Usage: node scripts/cli.js <doctor|build|install|restore|refresh|auto-heal|pack-export|pack-import>');
  process.exit(1);
}

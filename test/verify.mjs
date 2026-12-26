#!/usr/bin/env node
/**
 * ShaoOu Prism v9.0 — Automated Open-Source Release Verification Suite (`npm test`)
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
let passed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}\n    ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\n✦ Running ShaoOu Prism v9.6 Release Verification Suite...\n');

test('All JS patch & script files pass strict Node syntax check', () => {
  const files = [
    'patch/fatuiSplash.js',
    'patch/fatuiCinemaSplash.js',
    'patch/fatuiTheme.js',
    'patch/fatuiPreload.js',
    'patch/fatuiWorkbench.js',
    'patch/fatuiWorkbenchMain.js',
    'scripts/build-asar.js',
    'scripts/cli.js',
  ];
  for (const rel of files) {
    const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${rel} syntax error: ${r.stderr}`);
  }
});

test('Zero hardcoded personal username leaks (ELYSIA) in source code & scripts', () => {
  const files = [
    'patch/fatuiSplash.js',
    'patch/fatuiCinemaSplash.js',
    'patch/fatuiTheme.js',
    'patch/fatuiPreload.js',
    'patch/fatuiWorkbench.js',
    'patch/fatuiWorkbenchMain.js',
    'scripts/build-asar.js',
    'scripts/cli.js',
    'scripts/apply-install.ps1',
    'scripts/deferred-install.ps1',
    'scripts/auto-heal-watcher.ps1',
    'scripts/daily-wallpaper-refresh.py',
  ];
  for (const rel of files) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/Users[\\/]+ELYSIA/i.test(txt), `Hardcoded personal path found in ${rel}`);
  }
});

test('All 4 real-artist Muse circular animated WebPs exist & have valid RIFF/WEBP headers', () => {
  const dir = path.join(ROOT, 'shaoou-theme', 'assets', 'island-anim');
  for (const f of ['idle.webp', 'work.webp', 'think.webp', 'done.webp']) {
    const p = path.join(dir, f);
    assert.ok(fs.existsSync(p), `Missing ${f}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 3000, `${f} unexpectedly tiny (${buf.length}B)`);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${f} invalid RIFF header`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${f} invalid WEBP header`);
  }
});

test('Manifest (plugin.json) & default config.json are valid JSON with v9.7 metadata', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin', 'plugin.json'), 'utf8'));
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'shaoou-theme', 'config.json'), 'utf8'));
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'shaoou-theme', 'theme-pack.json'), 'utf8'));
  assert.equal(pkg.version, '9.7.0');
  assert.equal(plugin.version, '9.7.0');
  assert.equal(pack.schema, 'shaoou-prism-pack/1');
  assert.ok(cfg.wallpaperOpacity >= 0.8 && cfg.wallpaperOpacity <= 1.0);
  assert.equal(cfg.enableDesktopNotifications, true);
  assert.equal(cfg.enableAcousticFx, true);
  assert.equal(cfg.enableCodeFold, true);
  assert.equal(cfg.enableStartupSplash, true);
});

await test('Genshin-event ShaoOu Boot Splash (fatuiSplash.js & fatuiCinemaSplash.js) has zero Λ icon and preserves controls/CSP', async () => {
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { buildShaoOuLoadingHtml } = req(path.join(ROOT, 'patch', 'fatuiSplash.js'));
  const html = buildShaoOuLoadingHtml('#EEF3FF', '#0D1224', {
    style: '.win-ctrl { opacity: 1; }',
    markup: '<div class="win-ctrl">X</div>',
  });
  assert.ok(html.includes('霜月奇械'), 'Splash title missing');
  assert.ok(!html.includes('M144.248 149.062C151.748 154.688'), 'Antigravity Λ logo must NOT appear in Genshin-event splash');
  assert.ok(html.includes("default-src 'none'; style-src 'unsafe-inline'; img-src data:"), 'Strict CSP missing');
  assert.ok(html.includes('.win-ctrl { opacity: 1; }') && html.includes('<div class="win-ctrl">X</div>'), 'Window controls not preserved');
  assert.ok(!/<script/i.test(html), 'Cold-boot splash HTML must remain strictly zero-JS');
  const cinemaSrc = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiCinemaSplash.js'), 'utf8');
  assert.ok(cinemaSrc.includes('spotlightColumbina') && cinemaSrc.includes('spotlightSandrone'), 'Real official character standees missing from cinema splash');
});

test('Promo simulation (promo-video/sim-app.html) contains zero real personal project names', () => {
  const sim = fs.readFileSync(path.join(ROOT, 'promo-video', 'sim-app.html'), 'utf8');
  for (const forbidden of ['MCM Contest', 'Currency Wars', 'Reconciliation Dashboard', '平安夜同人', '云上五骁', 'ELYSIA']) {
    assert.ok(!sim.includes(forbidden), `Personal project leak "${forbidden}" found in promo-video/sim-app.html!`);
  }
});

test('Pointing acrylic standee cutouts (Columbina right-point & Sandrone left-point) exist as valid PNGs', () => {
  const dir = path.join(ROOT, 'shaoou-theme', 'assets');
  for (const f of ['spotlight-columbina.png', 'spotlight-sandrone.png']) {
    const p = path.join(dir, f);
    assert.ok(fs.existsSync(p), `Missing ${f}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 20000, `${f} unexpectedly small (${buf.length}B)`);
    assert.equal(buf.subarray(0, 4).toString('hex'), '89504e47', `${f} invalid PNG header`);
  }
});

test('Windows Native System Notification Center & Action Center hooks are wired cleanly', () => {
  const main = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiTheme.js'), 'utf8');
  const wb = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8');
  assert.ok(main.includes('shaoou:notify-system') && main.includes('new Notification('), 'Main process Notification IPC missing');
  assert.ok(wb.includes('wbNotifPanel') && wb.includes('pushShaoOuNotification'), 'In-app Notification Center missing');
});

test('v9.4 Acoustic FX, Multi-Line Code Folding, Standee Code Spotlight & Theme Pack IPC are intact', () => {
  const main = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiTheme.js'), 'utf8');
  const pre = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiPreload.js'), 'utf8');
  const wb = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8');
  assert.ok(pre.includes('playAcousticFx') && pre.includes('enhanceLongCodeBlocks'), 'Acoustic FX or Code Folding missing');
  assert.ok(pre.includes('openCodeSpotlight') && pre.includes('so-spot-standee') && pre.includes('spotlightColumbina'), 'Standee Floating Code Spotlight missing');
  assert.ok(main.includes('spotlightColumbina') && main.includes('spotlightSandrone'), 'Standee asset bundle loader missing');
  assert.ok(main.includes('shaoou:export-theme-pack') && main.includes('shaoou:import-theme-pack'), 'Theme Pack IPC missing');
  assert.ok(wb.includes('aiThinkStartedAt') && wb.includes('__shaoOuPlayFx'), 'Think timer or workbench acoustic hook missing');
});

await test('fatuiWorkbench.js runtime dry-run mounts Dynamic Island & Notification Center with zero exceptions', async () => {
  const errs = [];
  const mkEl = (tag) => {
    const el = {
      tagName: (tag || 'DIV').toUpperCase(),
      id: '', className: '', style: { cssText: '', setProperty() {}, removeProperty() {} },
      dataset: {}, children: [], innerHTML: '', textContent: '', innerText: '',
      classList: { _s: new Set(), add(...a) { a.forEach((x) => this._s.add(x)); }, remove(...a) { a.forEach((x) => this._s.delete(x)); }, toggle(x, v) { v ? this._s.add(x) : this._s.delete(x); }, contains(x) { return this._s.has(x); } },
      setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
      appendChild(c) { this.children.push(c); return c; },
      remove() {}, addEventListener() {}, removeEventListener() {},
      querySelector() { return null; }, querySelectorAll() { return []; },
      closest() { return null; }, getBoundingClientRect() { return { left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 }; },
      getElementById(id) { return el._byId[id] || (el._byId[id] = mkEl('DIV')); },
      _byId: {},
      attachShadow() { return el; },
    };
    return el;
  };
  const body = mkEl('BODY');
  const doc = {
    readyState: 'complete', title: 'Antigravity', hidden: false, hasFocus: () => true,
    documentElement: mkEl('HTML'), body, head: mkEl('HEAD'), createElement: mkEl,
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {},
  };
  const win = {
    self: null, top: null, innerWidth: 1920, innerHeight: 1080,
    addEventListener() {}, dispatchEvent() {}, localStorage: { getItem: () => null, setItem() {} }, document: doc,
    __shaoOuIslandAnim: { idle: 'data:image/webp;base64,AA', work: 'data:image/webp;base64,BB', think: 'data:image/webp;base64,CC', done: 'data:image/webp;base64,DD' },
  };
  win.self = win; win.top = win;
  const sandbox = {
    window: win, document: doc, localStorage: win.localStorage,
    MutationObserver: class { observe() {} disconnect() {} },
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } },
    requestAnimationFrame: () => 1, setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    console: { log() {}, warn(...a) { errs.push(a.join(' ')); }, error(...a) { errs.push(a.join(' ')); } },
    electron_1: { ipcRenderer: { invoke: async () => ({}), on() {} } },
    Date, Math, Array, Object, Set, Map, JSON, String, Number, Boolean, RegExp, Promise, Error,
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8'), sandbox, { filename: 'fatuiWorkbench.js' });
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(errs.length, 0, `Workbench boot threw runtime warning/error: ${errs.join('; ')}`);
  const wbHost = body.children.find((c) => c.id === 'shaoou-wb-root');
  assert.ok(wbHost && wbHost.innerHTML.includes('wbHud') && wbHost.innerHTML.includes('wbNotifPanel'), 'Dynamic Island or Notification Center did not mount!');
});

test('No legacy ugly procedural canvas cat code remains in fatuiWorkbench.js', () => {
  const wb = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8');
  assert.ok(!wb.includes('drawColumbinaCat'), 'Legacy procedural canvas cat still present!');
  assert.ok(wb.includes('wbMuseImg'), 'Real-artist Muse WebP image tag missing!');
  assert.ok(wb.includes('triggerNativeCompact') && wb.includes('shaoou:wb-context-metrics'), 'Real context telemetry or native /compact trigger missing!');
});

await test('Real transcript context telemetry parses exact token usage & post-compaction CHECKPOINT cleanly', async () => {
  const os = await import('node:os');
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { parseTranscriptTail } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));
  const tmpFile = path.join(os.tmpdir(), `shaoou-ctx-test-${Date.now()}.jsonl`);
  try {
    // Case 1: High-context active conversation (~350K / 512K = 68%)
    fs.writeFileSync(tmpFile, [
      JSON.stringify({ step_index: 12, source: 'MODEL', type: 'PLANNER_RESPONSE', created_at: '2026-12-26T13:05:00Z', input_tokens: 4200, cache_read_tokens: 345800, output_tokens: 600 }),
    ].join('\n') + '\n', 'utf8');
    const r1 = parseTranscriptTail(tmpFile);
    assert.equal(r1.estTokensK, 350);
    assert.equal(r1.pct, 68);
    assert.equal(r1.cacheHitPct, 99);
    assert.equal(r1.justCompacted, false);

    // Case 2: Immediately after a CHECKPOINT compaction -> resets cleanly to post-summary size (~6K, ~1%)
    fs.appendFileSync(tmpFile, JSON.stringify({
      step_index: 13, source: 'SYSTEM', type: 'CHECKPOINT', created_at: '2026-12-26T13:06:00Z',
      input_tokens: 14000, cache_read_tokens: 503000, content: '# Resuming from a compaction\nSummary text...',
    }) + '\n', 'utf8');
    const r2 = parseTranscriptTail(tmpFile);
    assert.equal(r2.justCompacted, true);
    assert.ok(r2.estTokensK <= 15 && r2.pct <= 5, `Post-compaction estimate too high: ${JSON.stringify(r2)}`);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch {}
  }
});

await test('Permanent Memory Vault survives updates, creates rolling backup, and auto-digests real conversations cleanly', async () => {
  const os = await import('node:os');
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const {
    digestRecentConversations,
    loadWorkbenchState,
    saveWorkbenchState,
    parseMemoriesFromRulesMd,
  } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));

  const tmpRoot = path.join(os.tmpdir(), `shaoou-mem-test-${Date.now()}`);
  const vaultDir = path.join(tmpRoot, 'vault');
  const rulesDir = path.join(tmpRoot, 'rules');
  const agyDir = path.join(tmpRoot, 'agy');
  const realConvId = '11111111-2222-3333-4444-555555555555';
  const subConvId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  try {
    // 1. Save manual pinned memory + verify rolling backup & native rules sync
    saveWorkbenchState(null, {
      memories: [{ id: 'm_manual', text: '永不丢失的用户核心偏好', tag: '偏好', pinned: true, createdAt: '2026-12-26T00:00:00Z' }],
    }, { overrideDir: vaultDir, rulesDirOverride: rulesDir });
    saveWorkbenchState(null, {
      memories: [
        { id: 'm_manual', text: '永不丢失的用户核心偏好', tag: '偏好', pinned: true, createdAt: '2026-12-26T00:00:00Z' },
        { id: 'm_proj', text: 'ShaoOu Prism 项目规范', tag: '项目', pinned: false, createdAt: '2026-12-26T01:00:00Z' },
      ],
    }, { overrideDir: vaultDir, rulesDirOverride: rulesDir });
    assert.ok(fs.existsSync(path.join(vaultDir, 'state.json')), 'state.json missing in permanent vault');
    assert.ok(fs.existsSync(path.join(vaultDir, 'state.bak.json')), 'rolling state.bak.json missing');
    const recovered = parseMemoriesFromRulesMd(path.join(rulesDir, 'shaoou-workbench.md'));
    assert.ok(recovered.some((m) => m.text.includes('永不丢失的用户核心偏好') && m.pinned), 'rules recovery failed');

    // 2. Create 1 real user conversation + 1 internal subagent conversation (zero USER_INPUT)
    const realLog = path.join(agyDir, 'brain', realConvId, '.system_generated', 'logs', 'transcript.jsonl');
    const subLog = path.join(agyDir, 'brain', subConvId, '.system_generated', 'logs', 'transcript.jsonl');
    fs.mkdirSync(path.dirname(realLog), { recursive: true });
    fs.mkdirSync(path.dirname(subLog), { recursive: true });
    fs.writeFileSync(realLog, [
      JSON.stringify({ type: 'USER_INPUT', created_at: '2026-12-26T10:00:00Z', content: '<USER_REQUEST>\n帮我把记忆存储改成永久目录，并每天自动总结会话\n</USER_REQUEST>' }),
      JSON.stringify({ type: 'PLANNER_RESPONSE', created_at: '2026-12-26T10:02:00Z', content: '已完成永久记忆库迁移并上线自动汇总引擎，测试全部通过。' }),
    ].join('\n') + '\n', 'utf8');
    fs.writeFileSync(subLog, [
      JSON.stringify({ type: 'PLANNER_RESPONSE', created_at: '2026-12-26T10:01:00Z', content: 'Internal subagent trace only, no user messages.' }),
    ].join('\n') + '\n', 'utf8');

    const cur = loadWorkbenchState(null, vaultDir);
    const d1 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: cur.memories, days: 7 });
    assert.equal(d1.added, 1, `Expected exactly 1 real conversation digested (skipping subagent), got ${d1.added}`);
    assert.ok(d1.memories.some((m) => m.id === 'm_manual'), 'Manual pinned memory was lost!');
    assert.ok(d1.memories.some((m) => m.sourceConvId === realConvId && m.tag === '会话摘要'), 'Digested conversation missing!');

    // 3. Re-running with unchanged mtime skips duplicate work
    const d2 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: d1.memories, days: 7 });
    assert.equal(d2.added, 0);
    assert.equal(d2.updated, 0);
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }
});

console.log(`\nDone: ${passed} tests passed.\n`);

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

console.log('\n✦ Running ShaoOu Prism v10.0 Release Verification Suite...\n');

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

test('Manifest (plugin.json) & default config.json are valid JSON with v10.0 metadata', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const plugin = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugin', 'plugin.json'), 'utf8'));
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'shaoou-theme', 'config.json'), 'utf8'));
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'shaoou-theme', 'theme-pack.json'), 'utf8'));
  assert.equal(pkg.version, '10.0.0');
  assert.equal(plugin.version, '10.0.0');
  assert.equal(pack.schema, 'shaoou-prism-pack/1');
  assert.ok(cfg.wallpaperOpacity >= 0.8 && cfg.wallpaperOpacity <= 1.0);
  assert.equal(cfg.enableDesktopNotifications, true);
  assert.equal(cfg.enableAcousticFx, true);
  assert.equal(cfg.enableCodeFold, true);
  assert.equal(cfg.enableStartupSplash, true);
  assert.equal(cfg.enable3dDepth, true);
  assert.equal(cfg.enableBuiltInMemory, false);
  assert.equal(cfg.enableBuiltInPersonas, false);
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
  assert.ok(wbHost && wbHost.innerHTML.includes('wbHud') && wbHost.innerHTML.includes('wbNotifPanel') && wbHost.innerHTML.includes('wbTracePop'), 'Dynamic Island, Notification Center, or Live Trace panel did not mount!');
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
    // 1. Save manual pinned memory + verify rolling backup & native rules sync (when built-in memory is explicitly enabled)
    saveWorkbenchState(null, {
      enableBuiltInMemory: true,
      memories: [{ id: 'm_manual', text: '永不丢失的用户核心偏好', tag: '偏好', pinned: true, createdAt: '2026-12-26T00:00:00Z' }],
    }, { overrideDir: vaultDir, rulesDirOverride: rulesDir });
    saveWorkbenchState(null, {
      enableBuiltInMemory: true,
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
    const day0Ms = Date.parse('2026-12-26T12:00:00Z');
    const d0 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: cur.memories, days: 45, nowMs: day0Ms });
    assert.equal(d0.added, 1, `Expected 1 real conversation digested (skipping subagent), got ${d0.added}`);
    const rec0 = d0.memories.find((m) => m.sourceConvId === realConvId);
    assert.ok(rec0 && rec0.lifecycle === 'active', `Day 0 active state expected, got ${rec0 && rec0.lifecycle}`);
    assert.ok(d0.memories.some((m) => m.id === 'm_manual'), 'Manual pinned memory was lost!');

    // 3. Day 1..2 with NO new USER_INPUT -> idle (0 updates, mere view/mtime never triggers re-summary!)
    const day2Ms = day0Ms + 2 * 86400000;
    const d2 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: d0.memories, days: 45, nowMs: day2Ms });
    assert.equal(d2.pendingAi.length, 0);
    assert.equal(d2.memories.find((m) => m.sourceConvId === realConvId).lifecycle, 'idle');

    // 4. Day 3.2 with NO new USER_INPUT -> queued for 1x AI deep compression (pending_ai_compress)
    const day3Ms = day0Ms + 3.2 * 86400000;
    const d3 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: d2.memories, days: 45, nowMs: day3Ms });
    assert.equal(d3.pendingAi.length, 1, 'Expected Day-3 silent session queued for AI deep compression');
    assert.equal(d3.memories.find((m) => m.sourceConvId === realConvId).lifecycle, 'pending_ai_compress');

    // 5. Apply AI deep compression result -> transitions to compressed (tagged AI沉淀)
    const { applyAiCompressionResults } = req(path.join(ROOT, 'patch', 'fatuiMemoryLifecycle.js'));
    const aiApplied = applyAiCompressionResults(d3.memories, [{ convId: realConvId, summary: '已完成永久记忆库迁移并建立4态生命周期引擎。' }], { nowMs: day3Ms });
    assert.equal(aiApplied.applied, 1);
    const recComp = aiApplied.memories.find((m) => m.sourceConvId === realConvId);
    assert.equal(recComp.lifecycle, 'compressed');
    assert.equal(recComp.compressedMethod, 'ai');

    // 6. Day 5 (2 days after compression) -> still compressed, NOT re-queued for AI!
    const day5Ms = day3Ms + 2 * 86400000;
    const d5 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: aiApplied.memories, days: 45, nowMs: day5Ms });
    assert.equal(d5.pendingAi.length, 0, 'Already-compressed session must NOT re-queue for AI');
    assert.equal(d5.memories.find((m) => m.sourceConvId === realConvId).lifecycle, 'compressed');

    // 7. Day 6.5 (+3.3 days after compression, still no user msg) -> permanently FROZEN!
    const day6Ms = day3Ms + 3.3 * 86400000;
    const d6 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: d5.memories, days: 45, nowMs: day6Ms });
    assert.equal(d6.frozenNow, 1);
    assert.equal(d6.memories.find((m) => m.sourceConvId === realConvId).lifecycle, 'frozen');

    // 8. Day 12 -> still FROZEN, 0 pendingAi, never touched again!
    const day12Ms = day6Ms + 6 * 86400000;
    const d12 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: d6.memories, days: 45, nowMs: day12Ms });
    assert.equal(d12.pendingAi.length, 0);
    assert.equal(d12.memories.find((m) => m.sourceConvId === realConvId).lifecycle, 'frozen');

    // 9. Re-awakening: user sends a genuine new USER_INPUT on Day 15 -> revives immediately to active!
    const day15Iso = new Date(day12Ms + 3 * 86400000).toISOString();
    fs.appendFileSync(realLog, JSON.stringify({ type: 'USER_INPUT', created_at: day15Iso, content: '<USER_REQUEST>\n我回来继续扩展这个记忆功能了\n</USER_REQUEST>' }) + '\n', 'utf8');
    const d15 = digestRecentConversations({ antigravityDir: agyDir, existingMemories: d12.memories, days: 45, nowMs: Date.parse(day15Iso) + 60000 });
    assert.equal(d15.memories.find((m) => m.sourceConvId === realConvId).lifecycle, 'active', 'Frozen session must revive when user sends a genuine new message');

    // 10. Tombstone guard: explicitly deleted session is never resurrected on re-scan + PowerShell-safe --stdin prompt
    const { buildAiDistillPrompt } = req(path.join(ROOT, 'patch', 'fatuiMemoryLifecycle.js'));
    const dDismissed = digestRecentConversations({
      antigravityDir: agyDir,
      existingMemories: d15.memories.filter((m) => m.sourceConvId !== realConvId),
      dismissedConvIds: [realConvId],
      days: 45,
      nowMs: Date.parse(day15Iso) + 120000,
    });
    assert.ok(!dDismissed.memories.some((m) => m.sourceConvId === realConvId), 'Deleted session tombstone was ignored!');
    const promptTxt = buildAiDistillPrompt(d3.pendingAi, 'C:\\test\\memory-lifecycle.js');
    assert.ok(promptTxt.includes('--stdin'), 'AI distill prompt must use PowerShell-safe --stdin pipe');
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }
});

await test('Live turn workflow trace (parseLiveTurnTrace) preserves cumulative steps, focus & action durations without overwriting', async () => {
  const os = await import('node:os');
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { parseLiveTurnTrace } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));
  const tmpFile = path.join(os.tmpdir(), `shaoou-trace-test-${Date.now()}.jsonl`);
  try {
    const t0 = Date.parse('2026-12-26T15:30:00Z');
    fs.writeFileSync(tmpFile, [
      JSON.stringify({ step_index: 1, source: 'USER_EXPLICIT', type: 'USER_INPUT', created_at: '2026-12-26T15:30:00Z', content: '<USER_REQUEST>\n帮我加上实时步骤时间轴\n</USER_REQUEST>' }),
      JSON.stringify({
        step_index: 2, source: 'MODEL', type: 'PLANNER_RESPONSE', created_at: '2026-12-26T15:30:01Z',
        tool_calls: [
          { name: 'update_steps', arguments: { steps: JSON.stringify([{ title: '读取代码', status: 'in_progress' }, { title: '实现时间轴', status: 'pending' }]) } },
          { name: 'update_focus', arguments: { focus: JSON.stringify('Reading workbench source') } },
          { name: 'read_file', arguments: { Path: JSON.stringify('C:\\proj\\fatuiWorkbench.js'), StartLine: '1', EndLine: '80' } },
        ],
      }),
      JSON.stringify({ step_index: 3, source: 'MODEL', type: 'GENERIC', created_at: '2026-12-26T15:30:02Z', content: 'ok' }),
      JSON.stringify({
        step_index: 4, source: 'MODEL', type: 'PLANNER_RESPONSE', created_at: '2026-12-26T15:30:03Z',
        tool_calls: [
          { name: 'update_steps', arguments: { steps: JSON.stringify([{ title: '读取代码', status: 'done' }, { title: '实现时间轴', status: 'in_progress' }]) } },
          { name: 'run_command', arguments: { toolSummary: JSON.stringify('Run unit tests'), CommandLine: JSON.stringify('npm test') } },
        ],
      }),
    ].join('\n') + '\n', 'utf8');

    const tr = parseLiveTurnTrace(tmpFile, t0 + 7000);
    assert.ok(tr && tr.isRunning === true, 'Active running turn should report isRunning=true');
    assert.equal(tr.totalSteps, 2);
    assert.equal(tr.doneSteps, 1);
    assert.equal(tr.progressPct, 50);
    assert.equal(tr.focus, 'Reading workbench source');
    assert.equal(tr.actions.length, 2, 'Both earlier read_file AND current run_command must remain in cumulative timeline');
    assert.equal(tr.actions[0].status, 'done');
    assert.ok(tr.actions[0].label.includes('fatuiWorkbench.js'));
    assert.equal(tr.actions[1].status, 'running');
    assert.ok(tr.actions[1].durationSec >= 3.5);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch {}
  }
});

await test('External plugin compatibility (agy-soul): disabled built-in memory & personas emit zero conflicting rules', async () => {
  const os = await import('node:os');
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { saveWorkbenchState } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));
  const tmpRoot = path.join(os.tmpdir(), `shaoou-compat-test-${Date.now()}`);
  const vaultDir = path.join(tmpRoot, 'vault');
  const rulesDir = path.join(tmpRoot, 'rules');
  try {
    // 1. Disabled (default for agy-soul compatibility): ZERO persona prompt & ZERO memory section in shaoou-workbench.md
    saveWorkbenchState(null, {
      enableBuiltInMemory: false,
      enableBuiltInPersonas: false,
      activePersona: 'shaoou',
      memories: [{ id: 'm_test', text: '不应该在关闭时注入的记忆', tag: '偏好', pinned: true }],
    }, { overrideDir: vaultDir, rulesDirOverride: rulesDir });
    const mdOff = fs.readFileSync(path.join(rulesDir, 'shaoou-workbench.md'), 'utf8');
    assert.ok(!mdOff.includes('## Active Mode'), 'Active Mode leaked when enableBuiltInPersonas=false');
    assert.ok(!mdOff.includes('Persistent Long-Term Memory'), 'Memory leaked when enableBuiltInMemory=false');
    assert.ok(!mdOff.includes('不应该在关闭时注入的记忆'), 'Memory text leaked when enableBuiltInMemory=false');
    assert.ok(mdOff.includes('## User Rules'), 'Independent Qoder engineering User Rules should stay intact');

    // 2. Re-enabled: both persona & memory sections appear cleanly
    saveWorkbenchState(null, {
      enableBuiltInMemory: true,
      enableBuiltInPersonas: true,
    }, { overrideDir: vaultDir, rulesDirOverride: rulesDir });
    const mdOn = fs.readFileSync(path.join(rulesDir, 'shaoou-workbench.md'), 'utf8');
    assert.ok(mdOn.includes('## Active Mode'), 'Active Mode missing when enableBuiltInPersonas=true');
    assert.ok(mdOn.includes('Persistent Long-Term Memory'), 'Memory missing when enableBuiltInMemory=true');
    assert.ok(mdOn.includes('不应该在关闭时注入的记忆'), 'Memory entry missing when re-enabled');
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }
});

await test('v9.11 Original 5-Layer 3D Horology Studio, Brushed-Brass Escapement Dial, Silk Plumes & Mechanical Studs are wired cleanly', () => {
  const pre = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiPreload.js'), 'utf8');
  const wb = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8');
  assert.ok(pre.includes('so-deck-3d') && pre.includes('so-dial-rail') && pre.includes('so-p-wings') && pre.includes('so-grain'), '5-layer 3D spatial deck, brass dial, silk plumes, or mineral grain missing');
  assert.ok(pre.includes('so-tgl-cap') && pre.includes('so-tgl-knob') && pre.includes('enable3dDepth'), 'Mechanical brass toggles or 3D depth toggle missing in Studio');
  assert.ok(pre.includes('soDeckUnfurl') && pre.includes('soDeckCollapse') && pre.includes('stopStudio3d'), 'Pocket-watch orb 3D collapse/unfurl or RAF cleanup missing');
  assert.ok(wb.includes('wb-horology-crest') && wb.includes('appearance: none'), 'Workbench horology crest or satin-brass toggle CSS missing');
});

await test('v10.0 Topbar Twilight-Purple Veil, 9-Layer Paper-Cut Composer (Zero Ripples), Fluid-Wing Dynamic Island & Voice Sensing', async () => {
  const pre = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiPreload.js'), 'utf8');
  const wb = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8');
  const wbm = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'), 'utf8');
  // Topbar & right-side artifact tab bar twilight-purple veil
  assert.ok(pre.includes('.so-topbar-veil') && pre.includes('[data-side-panel-strip]') && pre.includes('rgba(112, 82, 182, 0.78)'), 'Topbar/tab-strip twilight-purple contrast veil missing');
  // 1:1 Collector's 9-Sheet Paper-Cut Pop-Up Book composer + dual live clockwork canvases + zero click ripples
  assert.ok(pre.includes('so-diorama-back') && pre.includes('so-diorama-front') && pre.includes('soPbGrandOperaClip') && pre.includes('so-pb-deep-clock') && pre.includes('drawPrimaryRoseClock') && pre.includes('so-pb-lantern'), '1:1 9-sheet Collector Paper-Cut Pop-Up Book composer or live clockwork canvases missing');
  assert.ok(!pre.includes("className = 'so-opt-ripple'"), 'Click ripple spawner should be removed in v10.0');
  // Fluid-wing Dynamic Island outer shell preserving original animations + voice waveform + live SMTC music bars
  assert.ok(wb.includes('wb-hud-wings') && wb.includes('wb-voice-wave') && wb.includes('wb-music-bars') && wb.includes('wbMuseImg'), 'Fluid-wing Dynamic Island shell, voice wave, music bars, or original Muse WebP missing');
  assert.ok(wbm.includes('checkWindowsMicActiveAsync') && wbm.includes('shaoou:wb-mic-status') && wbm.includes('shaoou:wb-media-status'), 'Windows microphone or SMTC media IPC missing');
  assert.ok(!wb.includes('[data-testid="agent-thinking"], .animate-spin'), 'False-positive .animate-spin must be removed from AI busy timer');
  // Unit-check Windows mic registry parser (active WeType vs stopped Sogou)
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { parseWindowsMicRegOutput } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));
  const sampleStopped = [
    'HKEY_CURRENT_USER\\...\\NonPackaged\\C:#Program Files#SogouInput#sogou_voice_assistant.exe',
    '    LastUsedTimeStart    REG_QWORD    0x1dd06b7d74843a8',
    '    LastUsedTimeStop    REG_QWORD    0x1dd06b7da42dde4',
  ].join('\r\n');
  assert.equal(parseWindowsMicRegOutput(sampleStopped).active, false);
  const sampleActive = [
    'HKEY_CURRENT_USER\\...\\NonPackaged\\C:#Program Files#Tencent#WeType#2.1.2.12#wetype_voice.exe',
    '    LastUsedTimeStart    REG_QWORD    0x1dd570b82afdadb',
    '    LastUsedTimeStop    REG_QWORD    0x0',
  ].join('\r\n');
  const actMic = parseWindowsMicRegOutput(sampleActive);
  assert.equal(actMic.active, true);
  assert.equal(actMic.label, '微信输入法');
  // Modular sidebar: enlarged glowing crystal triangle, max-5 glowing diamonds, (N) overflow, vault tab
  assert.ok(pre.includes('so-wb-tuck-tri') && pre.includes('so-wb-gem-dot') && pre.includes('so-wb-overflow-num'), 'Sidebar glowing triangle or 5-diamond overflow CSS missing');
  assert.ok(wb.includes("activeTab === 'vault'") && wb.includes('so-wb-overflow-num') && !wb.includes('收纳小三角'), 'Sidebar vault tab or clean zero-text triangle shelf missing');
});

await test('v10.0 Real Antigravity Plugin Provenance Scanner classifies Official Market, Builtin, and Community accurately', async () => {
  const os = await import('node:os');
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { scanInstalledPlugins } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));
  const tmpHome = path.join(os.tmpdir(), `shaoou-plugin-scan-${Date.now()}`);
  try {
    const cfgDir = path.join(tmpHome, '.gemini', 'config');
    const pluginsDir = path.join(cfgDir, 'plugins');
    const builtinDir = path.join(tmpHome, '.gemini', 'antigravity', 'builtin', 'plugins');
    const skillsDir = path.join(tmpHome, '.agents', 'skills');
    fs.mkdirSync(path.join(pluginsDir, 'github'), { recursive: true });
    fs.mkdirSync(path.join(pluginsDir, 'context7'), { recursive: true });
    fs.mkdirSync(path.join(pluginsDir, 'agy-soul'), { recursive: true });
    fs.mkdirSync(path.join(builtinDir, 'swarm'), { recursive: true });
    fs.mkdirSync(path.join(skillsDir, 'bili-cli'), { recursive: true });

    fs.writeFileSync(path.join(cfgDir, 'config.json'), JSON.stringify({
      plugins: {
        github: { enabled: true, installedFrom: { marketplace: 'antigravity-plugins-official', plugin: 'github' } },
        context7: { enabled: true, installedFrom: { marketplace: 'antigravity-plugins-partners', plugin: 'context7' } },
        'agy-soul': { enabled: true },
      },
    }), 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'github', 'plugin.json'), JSON.stringify({ name: 'github', displayName: 'GitHub', version: '1.0.0' }), 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'context7', 'plugin.json'), JSON.stringify({ name: 'context7', displayName: 'Context7', version: '2.0.0' }), 'utf8');
    fs.writeFileSync(path.join(pluginsDir, 'agy-soul', 'plugin.json'), JSON.stringify({ name: 'agy-soul', displayName: 'Agy Soul', version: '0.5.0' }), 'utf8');
    fs.writeFileSync(path.join(builtinDir, 'swarm', 'plugin.json'), JSON.stringify({ name: 'swarm', displayName: 'Swarm' }), 'utf8');
    fs.writeFileSync(path.join(skillsDir, 'bili-cli', 'SKILL.md'), '---\nname: bili-cli\ndescription: Bilibili CLI\n---\n', 'utf8');

    const res = scanInstalledPlugins({ homeDir: tmpHome });
    const byId = new Map(res.plugins.map((p) => [p.id, p]));
    assert.equal(byId.get('ext:github')?.cat, 'market', 'antigravity-plugins-official should classify as market');
    assert.equal(byId.get('ext:github')?.tag, '官方市场');
    assert.equal(byId.get('ext:context7')?.cat, 'market', 'antigravity-plugins-partners should classify as market');
    assert.equal(byId.get('builtin:swarm')?.cat, 'builtin', 'builtin/plugins should classify as builtin');
    assert.equal(byId.get('ext:agy-soul')?.cat, 'community', 'Unlisted local plugin should classify as community');
    assert.equal(byId.get('skill:bili-cli')?.cat, 'community', 'User ~/.agents/skills entry should classify as community');
  } finally {
    try { fs.rmSync(tmpHome, { recursive: true, force: true }); } catch {}
  }
});

await test('v10.0 Rolling 5h/7d Quota Monitor & Built-In Sidebar Detach (tab:brain) persist cleanly', async () => {
  const os = await import('node:os');
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  const { readLocalRollingQuotaStats, saveWorkbenchState, loadWorkbenchState } = req(path.join(ROOT, 'patch', 'fatuiWorkbenchMain.js'));
  const wb = fs.readFileSync(path.join(ROOT, 'patch', 'fatuiWorkbench.js'), 'utf8');
  assert.ok(wb.includes('wbQuotaSec') && wb.includes('soQuotaPillTxt') && wb.includes('bDetachBrainNow') && wb.includes('stateSaveSeq'), 'Quota monitor HUD, brain detach button, or optimistic save guard missing');

  const tmpRoot = path.join(os.tmpdir(), `shaoou-quota-test-${Date.now()}`);
  const agyDir = path.join(tmpRoot, 'agy');
  const vaultDir = path.join(tmpRoot, 'vault');
  const rulesDir = path.join(tmpRoot, 'rules');
  try {
    const nowMs = Date.parse('2027-01-02T12:00:00Z');
    const tp = path.join(agyDir, 'brain', '11111111-2222-3333-4444-555555555555', '.system_generated', 'logs', 'transcript.jsonl');
    fs.mkdirSync(path.dirname(tp), { recursive: true });
    fs.writeFileSync(tp, [
      // 2 hours ago (inside BOTH 5h and 7d)
      JSON.stringify({ type: 'USER_INPUT', created_at: '2027-01-02T10:00:00Z', content: 'test 5h' }),
      JSON.stringify({ type: 'PLANNER_RESPONSE', created_at: '2027-01-02T10:00:10Z', input_tokens: 4000, cache_read_tokens: 60000, output_tokens: 1000 }),
      // 2 days ago (inside 7d ONLY, outside 5h)
      JSON.stringify({ type: 'USER_INPUT', created_at: '2026-12-31T10:00:00Z', content: 'test 7d' }),
      JSON.stringify({ type: 'PLANNER_RESPONSE', created_at: '2026-12-31T10:00:10Z', input_tokens: 2000, cache_read_tokens: 40000, output_tokens: 500 }),
    ].join('\n') + '\n', 'utf8');
    const stats = readLocalRollingQuotaStats({ antigravityDir: agyDir, nowMs });
    assert.equal(stats.win5h.turns, 1, 'Expected 1 turn inside 5h window');
    assert.equal(stats.win7d.turns, 2, 'Expected 2 turns inside 7d window');
    assert.equal(stats.win5h.cacheReadK, 60);
    assert.equal(stats.win7d.cacheReadK, 100);
    assert.equal(stats.win5h.nextSlotFreeAt, Date.parse('2027-01-02T15:00:00Z'));

    // Verify tab:brain detaches cleanly and quotaSnapshot persists
    saveWorkbenchState(null, {
      sidebarDetached: ['tab:brain'],
      quotaSnapshot: { fiveHourPct: 82, fiveHourResetAt: nowMs + 3600000, weeklyPct: 68 },
    }, { overrideDir: vaultDir, rulesDirOverride: rulesDir });
    const loaded = loadWorkbenchState(null, vaultDir);
    assert.ok(loaded.sidebarDetached.includes('tab:brain'), 'tab:brain did not persist in sidebarDetached');
    assert.equal(loaded.quotaSnapshot?.fiveHourPct, 82);
  } finally {
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }
});

console.log(`\nDone: ${passed} tests passed.\n`);

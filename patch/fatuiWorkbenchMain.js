'use strict';
// ============================================================================
// SHAOOU WORKBENCH v5.0 — MAIN-PROCESS CAPABILITY ENGINE
// Provides real, local-first IPC backends for:
//   1. Workspace File Explorer (list, search, preview, create, open, pick dir)
//   2. Codex-style Git Review & Worktree (status, diff, revert, commit, worktree)
//   3. HanaAgent + Qoder Persona / Long-Term Memory / Visual Rules (synced to native rules/)
//   4. Qoder Quest & Repo Wiki Scanner + HanaAgent Task Board
//   5. Embedded Quick Terminal Runner & Custom Prompt Snippets
//   6. Conversation Markdown Exporter
// ============================================================================
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, exec } = require('node:child_process');
let _electron = {};
try { _electron = require('electron'); } catch {}
const { ipcMain, dialog, BrowserWindow, shell } = _electron;
const memoryLifecycle = require('./fatuiMemoryLifecycle');

const DEFAULT_WORKSPACE = (() => {
  const candidates = [
    process.env.SHAOOU_WORKSPACE,
    path.join(os.homedir(), 'Desktop', '工作区'),
    path.join(os.homedir(), 'Desktop'),
    os.homedir(),
  ];
  return candidates.find((p) => p && fs.existsSync(p)) || os.homedir();
})();
const HANAKO_HOME = path.join(os.homedir(), '.hanako');
const ANTIGRAVITY_HOME = path.join(os.homedir(), '.gemini', 'antigravity');
const PERMANENT_MEMORY_DIR = process.env.SHAOOU_MEMORY_DIR || path.join(ANTIGRAVITY_HOME, 'shaoou-memory');
const PLUGIN_RULES_DIR = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'fatui-theme', 'rules');
const IGNORE_DIRS = new Set(['node_modules', '.git', '.venv', 'venv', '__pycache__', 'dist', 'build', '.next', '.cache', 'target', '.idea']);

const DEFAULT_PERSONAS = [
  { id: 'default', icon: '✦', name: '少偶默认', desc: '均衡高效，清晰直接', prompt: '' },
  { id: 'quest', icon: '🏛', name: '架构师 Quest', desc: 'Qoder 规格驱动：先拆解架构、边界与验收，再端到端闭环验证', prompt: '以 Qoder Quest 架构师模式工作：先给出清晰方案、影响面与验收清单，再端到端落地并自行运行验证，最后给出精炼验收报告。' },
  { id: 'review', icon: '🔍', name: '严审代码', desc: 'Codex 审查官：深挖 Bug、边界漏洞、安全与性能隐患', prompt: '以资深代码审查官视角工作：优先指出逻辑缺陷、边界条件、并发/空值风险与性能瓶颈，按严重程度分级并给出可直接落地的修复方案。' },
  { id: 'fast', icon: '⚡', name: '极速直出', desc: '言简意赅，直接给结论与可运行代码，零废话', prompt: '保持极致精炼：跳过寒暄与冗长铺垫，直接给出核心结论、关键命令或完整可运行修改。' },
  { id: 'writer', icon: '📝', name: '文书润色', desc: '条理清晰、文风考究，适合文档、汇报与翻译', prompt: '以专业技术写作与编辑视角工作：注重结构层次、表达精准自然、排版美观易读。' },
  { id: 'shaoou', icon: '🎀', name: '少偶陪伴', desc: '哥伦比娅×桑多涅微角色感口吻，兼顾高专业准确度', prompt: '在保证所有技术事实、代码与指令 100% 精准可靠的前提下，适度融入哥伦比娅（温柔轻盈）与桑多涅（认真傲娇）的轻松陪伴感措辞，不要影响专业可读性。' },
];

const DEFAULT_RULES = [
  { id: 'r_cn', enabled: true, title: '默认使用中文回复', detail: '所有解释、步骤说明与总结均使用简洁清晰的简体中文。' },
  { id: 'r_verify', enabled: true, title: '改完代码必须验证', detail: '修改代码或配置后，尽量运行语法检查、测试或状态校验后再汇报完成。' },
  { id: 'r_minimal', enabled: true, title: '最小化精准改动', detail: '不随意破坏无关代码或删掉原有有用注释，保持改动干净可控。' },
  { id: 'r_ask', enabled: false, title: '大改动前先确认方案', detail: '涉及跨多模块重构或不可逆操作前，先给 2-3 个选项确认再动手。' },
];

const DEFAULT_SNIPPETS = [
  { id: 's1', title: '🔍 深度排查 Bug', text: '请帮我系统排查当前问题的根本原因：先定位相关代码与日志，列出最可能的 2-3 个原因，验证后再给出最小修复。' },
  { id: 's2', title: '⚡ 性能优化审计', text: '请审查当前模块的性能瓶颈（渲染、内存、I/O、重复计算），给出量化收益最高的优化方案并实施。' },
  { id: 's3', title: '🧪 补齐单元测试', text: '请为刚才修改的核心逻辑编写覆盖正常路径与关键边界条件的自动化测试并运行通过。' },
  { id: 's4', title: '📚 梳理项目架构', text: '请快速梳理当前工作区核心目录结构、主要模块职责、数据流与关键入口，输出清晰概览。' },
  { id: 's5', title: '✨ 精简总结进展', text: '请用要点清单简要总结我们刚才完成的改动、验证结果以及接下来最值得做的 3 件事。' },
];

let registered = false;
let vaultMigrated = false;

function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getPermanentMemoryDir(overrideDir) {
  const dir = overrideDir || process.env.SHAOOU_MEMORY_DIR || PERMANENT_MEMORY_DIR;
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  return dir;
}

function parseMemoriesFromRulesMd(mdPath) {
  const out = [];
  try {
    if (!mdPath || !fs.existsSync(mdPath)) return out;
    const txt = fs.readFileSync(mdPath, 'utf8');
    const secMatch = txt.match(/##\s+Persistent Long-Term Memory([\s\S]*?)(?:\n##\s+|$)/);
    if (!secMatch) return out;
    for (const rawLine of secMatch[1].split(/\r?\n/)) {
      const m = rawLine.match(/^\s*-\s+(📌\s*)?(?:\[([^\]]+)\]\s*)?(.+)$/);
      if (!m) continue;
      const text = m[3].trim();
      if (!text || text.length < 3) continue;
      out.push({
        id: 'm_rec_' + out.length + '_' + Date.now(),
        text,
        tag: (m[2] || '恢复').trim(),
        pinned: !!m[1],
        createdAt: new Date().toISOString(),
      });
    }
  } catch {}
  return out;
}

function ensurePermanentVaultMigrated(getThemeRoot, targetDir) {
  if (vaultMigrated && !targetDir) return;
  const dir = getPermanentMemoryDir(targetDir);
  const statePath = path.join(dir, 'state.json');
  const boardPath = path.join(dir, 'chalkboard.md');

  // Legacy locations (resources/shaoou-theme/workbench was wiped on theme/app updates!)
  const legacyDirs = [];
  const root = typeof getThemeRoot === 'function' ? getThemeRoot() : '';
  if (root) legacyDirs.push(path.join(root, 'workbench'));
  legacyDirs.push(path.join(os.homedir(), '.shaoou-workbench'));

  if (!fs.existsSync(statePath)) {
    let migrated = null;
    for (const ldir of legacyDirs) {
      const lp = path.join(ldir, 'state.json');
      if (fs.existsSync(lp)) {
        const parsed = readJsonSafe(lp, null);
        if (parsed && typeof parsed === 'object') {
          migrated = parsed;
          break;
        }
      }
    }
    // Last-resort recovery from synced native rules file if state.json was lost
    const rulesMems = parseMemoriesFromRulesMd(path.join(PLUGIN_RULES_DIR, 'shaoou-workbench.md'));
    if (migrated) {
      const existing = Array.isArray(migrated.memories) ? migrated.memories : [];
      for (const rm of rulesMems) {
        if (!existing.some((m) => m.text === rm.text)) existing.push(rm);
      }
      migrated.memories = existing;
      writeJsonSafe(statePath, migrated);
    } else if (rulesMems.length > 0) {
      writeJsonSafe(statePath, { memories: rulesMems });
    }
  }

  if (!fs.existsSync(boardPath)) {
    for (const ldir of legacyDirs) {
      const lb = path.join(ldir, 'chalkboard.md');
      if (fs.existsSync(lb)) {
        try {
          const txt = fs.readFileSync(lb, 'utf8');
          if (txt) { fs.writeFileSync(boardPath, txt, 'utf8'); break; }
        } catch {}
      }
    }
  }
  if (!targetDir) vaultMigrated = true;
}

function getWorkbenchDir(getThemeRoot, overrideDir) {
  ensurePermanentVaultMigrated(getThemeRoot, overrideDir);
  return getPermanentMemoryDir(overrideDir);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {}
  return fallback;
}

function writeJsonSafe(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    // Keep a rolling backup before overwriting a non-empty state.json
    if (path.basename(filePath) === 'state.json' && fs.existsSync(filePath)) {
      try {
        const prev = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (prev && Array.isArray(prev.memories) && prev.memories.length > 0) {
          fs.copyFileSync(filePath, path.join(path.dirname(filePath), 'state.bak.json'));
        }
      } catch {}
    }
    const tmp = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, filePath);
    return true;
  } catch {
    try { fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8'); return true; } catch { return false; }
  }
}

function detectAgySoulPlugin() {
  try {
    return fs.existsSync(path.join(os.homedir(), '.gemini', 'config', 'plugins', 'agy-soul'));
  } catch {
    return false;
  }
}

function loadWorkbenchState(getThemeRoot, overrideDir) {
  const dir = getWorkbenchDir(getThemeRoot, overrideDir);
  const statePath = path.join(dir, 'state.json');
  const bakPath = path.join(dir, 'state.bak.json');
  let st = readJsonSafe(statePath, null);
  if (!st || typeof st !== 'object') {
    st = readJsonSafe(bakPath, {}) || {};
  }
  const agySoulDetected = detectAgySoulPlugin();
  return {
    storageDir: dir,
    agySoulDetected,
    enableBuiltInMemory: typeof st.enableBuiltInMemory === 'boolean' ? st.enableBuiltInMemory : false,
    enableBuiltInPersonas: typeof st.enableBuiltInPersonas === 'boolean' ? st.enableBuiltInPersonas : false,
    workspaceDir: (typeof st.workspaceDir === 'string' && st.workspaceDir && fs.existsSync(st.workspaceDir)) ? st.workspaceDir : DEFAULT_WORKSPACE,
    recentWorkspaces: Array.isArray(st.recentWorkspaces) && st.recentWorkspaces.length ? st.recentWorkspaces : [DEFAULT_WORKSPACE],
    activePersona: typeof st.activePersona === 'string' ? st.activePersona : 'default',
    personas: Array.isArray(st.personas) && st.personas.length ? st.personas : DEFAULT_PERSONAS,
    memoryEnabled: typeof st.memoryEnabled === 'boolean' ? st.memoryEnabled : true,
    memories: Array.isArray(st.memories) ? st.memories : [
      { id: 'm1', text: '偏好原生直觉、高颜值与实用并重的桌面交互体验。', tag: '偏好', pinned: true, createdAt: new Date().toISOString() },
    ],
    dismissedConvIds: Array.isArray(st.dismissedConvIds) ? st.dismissedConvIds.slice(0, 120) : [],
    autoDigestEnabled: typeof st.autoDigestEnabled === 'boolean' ? st.autoDigestEnabled : true,
    autoDigestMode: ['daily', 'new_session', 'manual'].includes(st.autoDigestMode) ? st.autoDigestMode : 'daily',
    autoDigestLastRun: typeof st.autoDigestLastRun === 'string' ? st.autoDigestLastRun : '',
    autoDigestLastDate: typeof st.autoDigestLastDate === 'string' ? st.autoDigestLastDate : '',
    autoDigestDays: (typeof st.autoDigestDays === 'number' && st.autoDigestDays >= 7 && st.autoDigestDays <= 180) ? st.autoDigestDays : 45,
    aiCompressProvider: ['gemini', 'openai'].includes(st.aiCompressProvider) ? st.aiCompressProvider : 'gemini',
    aiCompressEndpoint: typeof st.aiCompressEndpoint === 'string' ? st.aiCompressEndpoint : '',
    aiCompressModel: typeof st.aiCompressModel === 'string' ? st.aiCompressModel : 'gemini-2.5-flash',
    aiCompressApiKey: typeof st.aiCompressApiKey === 'string' ? st.aiCompressApiKey : '',
    lastAiCompressAt: typeof st.lastAiCompressAt === 'string' ? st.lastAiCompressAt : '',
    aiAutomationInstalled: fs.existsSync(path.join(os.homedir(), '.gemini', 'config', 'sidecars', 'shaoou-daily-memory-digest', 'sidecar.json')),
    rules: Array.isArray(st.rules) && st.rules.length ? st.rules : DEFAULT_RULES,
    tasks: Array.isArray(st.tasks) ? st.tasks : [],
    snippets: Array.isArray(st.snippets) && st.snippets.length ? st.snippets : DEFAULT_SNIPPETS,
    showTopHud: typeof st.showTopHud === 'boolean' ? st.showTopHud : true,
    dockPinned: typeof st.dockPinned === 'boolean' ? st.dockPinned : false,
    sidebarOrder: Array.isArray(st.sidebarOrder) ? st.sidebarOrder.slice(0, 120) : [],
    sidebarTucked: Array.isArray(st.sidebarTucked) ? st.sidebarTucked.slice(0, 120) : [],
    sidebarDetached: Array.isArray(st.sidebarDetached) ? st.sidebarDetached.slice(0, 120) : [],
    customPlugins: Array.isArray(st.customPlugins) ? st.customPlugins.slice(0, 60) : [],
    quotaSnapshot: (st.quotaSnapshot && typeof st.quotaSnapshot === 'object') ? st.quotaSnapshot : null,
  };
}

function syncNativeRulesFile(state, rulesDirOverride) {
  try {
    const rDir = rulesDirOverride || PLUGIN_RULES_DIR;
    fs.mkdirSync(rDir, { recursive: true });
    const personasOn = state.enableBuiltInPersonas === true;
    const memoryOn = state.enableBuiltInMemory === true && state.memoryEnabled !== false;
    const persona = personasOn ? ((state.personas || []).find((p) => p.id === state.activePersona) || DEFAULT_PERSONAS[0]) : null;
    const activeRules = (state.rules || []).filter((r) => r.enabled);
    const activeMems = memoryOn ? (state.memories || []) : [];

    const lines = [
      '# ShaoOu Workbench Rules',
      '',
      `> Managed live by ShaoOu Workbench v9.10 (builtInPersonas=${personasOn ? 'on' : 'off'}, builtInMemory=${memoryOn ? 'on' : 'off'}).`,
      '',
    ];
    if (persona && persona.prompt) {
      lines.push(`## Active Mode: ${persona.icon || ''} ${persona.name}`);
      lines.push(persona.prompt, '');
    }
    if (activeRules.length > 0) {
      lines.push('## User Rules');
      for (const r of activeRules) {
        lines.push(`- **${r.title}**: ${r.detail || r.title}`);
      }
      lines.push('');
    }
    if (activeMems.length > 0) {
      const manualMems = activeMems.filter((m) => !m.autoDigest || m.pinned)
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
      const activeOrIdle = activeMems.filter((m) => m.autoDigest && !m.pinned && (!m.lifecycle || m.lifecycle === 'active' || m.lifecycle === 'idle' || m.lifecycle === 'pending_ai_compress'))
        .sort((a, b) => (Number(b.lastUserInputMs || b.sourceMtimeMs) || 0) - (Number(a.lastUserInputMs || a.sourceMtimeMs) || 0))
        .slice(0, 8);
      const archivedMems = activeMems.filter((m) => m.autoDigest && !m.pinned && (m.lifecycle === 'compressed' || m.lifecycle === 'frozen'))
        .sort((a, b) => (Number(b.lastUserInputMs || b.sourceMtimeMs) || 0) - (Number(a.lastUserInputMs || a.sourceMtimeMs) || 0))
        .slice(0, 10);

      if (manualMems.length > 0) {
        lines.push('## Persistent Long-Term Memory');
        for (const m of manualMems) {
          const tag = m.tag ? `[${m.tag}] ` : '';
          lines.push(`- ${m.pinned ? '📌 ' : ''}${tag}${m.text}`);
        }
        lines.push('');
      }
      if (activeOrIdle.length > 0) {
        lines.push('## Active & Recent Sessions');
        for (const m of activeOrIdle) {
          lines.push(`- [会话摘要] ${m.text}`);
        }
        lines.push('');
      }
      if (archivedMems.length > 0) {
        lines.push('## Distilled & Frozen Archive (AI-Compressed)');
        for (const m of archivedMems) {
          lines.push(`- [${m.lifecycle === 'frozen' ? '冻结沉淀' : 'AI沉淀'}] ${m.text}`);
        }
        lines.push('');
      }
    }
    fs.writeFileSync(path.join(rDir, 'shaoou-workbench.md'), lines.join('\n'), 'utf8');
  } catch {}
}

function saveWorkbenchState(getThemeRoot, nextState, opts = {}) {
  const dir = getWorkbenchDir(getThemeRoot, opts.overrideDir);
  const cur = loadWorkbenchState(getThemeRoot, opts.overrideDir);
  const merged = Object.assign({}, cur, nextState || {}, { storageDir: dir });
  writeJsonSafe(path.join(dir, 'state.json'), merged);
  syncNativeRulesFile(merged, opts.rulesDirOverride);
  return merged;
}

function runGit(cwd, args, timeoutMs = 15000) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, windowsHide: true, timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) {
        resolve({ ok: false, stdout: String(stdout || ''), stderr: String(stderr || err.message || err) });
      } else {
        resolve({ ok: true, stdout: String(stdout || ''), stderr: String(stderr || '') });
      }
    });
  });
}

function listTree(rootDir, query, maxItems = 260) {
  const items = [];
  const q = String(query || '').trim().toLowerCase();

  function walk(curDir, relBase, depth) {
    if (items.length >= maxItems || depth > 4) return;
    let entries = [];
    try {
      entries = fs.readdirSync(curDir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name, 'zh-CN');
    });

    for (const ent of entries) {
      if (items.length >= maxItems) break;
      if (ent.name.startsWith('.') && ent.name !== '.agents' && ent.name !== '.env.example') continue;
      if (ent.isDirectory() && IGNORE_DIRS.has(ent.name)) continue;
      const full = path.join(curDir, ent.name);
      const rel = relBase ? `${relBase}/${ent.name}` : ent.name;
      const isDir = ent.isDirectory();

      if (!q) {
        // Direct listing up to depth 2 so tree feels snappy and structured
        if (depth <= 2) {
          let size = 0;
          if (!isDir) { try { size = fs.statSync(full).size; } catch {} }
          items.push({ name: ent.name, rel, full, isDir, depth, size });
        }
        if (isDir && depth < 2) walk(full, rel, depth + 1);
      } else {
        if (rel.toLowerCase().includes(q)) {
          let size = 0;
          if (!isDir) { try { size = fs.statSync(full).size; } catch {} }
          items.push({ name: ent.name, rel, full, isDir, depth, size });
        }
        if (isDir) walk(full, rel, depth + 1);
      }
    }
  }

  walk(rootDir, '', 0);
  return items;
}

function scanWorkspaceSummary(rootDir) {
  const top = [];
  const tech = new Set();
  let fileCount = 0;
  let dirCount = 0;

  try {
    const entries = fs.readdirSync(rootDir, { withFileTypes: true });
    for (const e of entries) {
      if (IGNORE_DIRS.has(e.name) || e.name.startsWith('.')) continue;
      if (e.isDirectory()) {
        dirCount++;
        top.push(`📁 ${e.name}/`);
      } else {
        fileCount++;
        top.push(`📄 ${e.name}`);
      }
      const n = e.name.toLowerCase();
      if (n === 'package.json') tech.add('Node.js / JavaScript');
      if (n === 'tsconfig.json') tech.add('TypeScript');
      if (n === 'pyproject.toml' || n === 'requirements.txt') tech.add('Python');
      if (n === 'cargo.toml') tech.add('Rust');
      if (n === 'go.mod') tech.add('Go');
      if (n.endsWith('.ps1') || n.endsWith('.bat')) tech.add('PowerShell / Windows Scripts');
    }
  } catch {}

  const md = [
    `# Repo Wiki · ${path.basename(rootDir)}`,
    '',
    `- **扫描路径**: \`${rootDir}\``,
    `- **生成时间**: ${new Date().toLocaleString('zh-CN')}`,
    `- **顶层统计**: ${dirCount} 个目录 / ${fileCount} 个文件`,
    `- **识别技术栈**: ${tech.size ? Array.from(tech).join('、') : '多项目混合工作区'}`,
    '',
    '## 顶层结构',
    ...top.slice(0, 40).map((t) => `- ${t}`),
    '',
  ].join('\n');
  return { summary: md, dirCount, fileCount, tech: Array.from(tech) };
}

function registerWorkbenchIpc(getThemeRoot) {
  if (registered || !ipcMain || typeof ipcMain.handle !== 'function') return;
  registered = true;

  // Ensure initial native rules file exists
  try { syncNativeRulesFile(loadWorkbenchState(getThemeRoot)); } catch {}

  ipcMain.handle('shaoou:wb-get-state', () => loadWorkbenchState(getThemeRoot));

  ipcMain.handle('shaoou:wb-save-state', (_e, patch) => saveWorkbenchState(getThemeRoot, patch));

  ipcMain.handle('shaoou:wb-pick-workspace', async (event) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender) || undefined;
      const res = await dialog.showOpenDialog(win, {
        title: '选择工作台目录',
        properties: ['openDirectory'],
      });
      if (res.canceled || !res.filePaths || !res.filePaths[0]) return { canceled: true };
      const chosen = res.filePaths[0];
      const cur = loadWorkbenchState(getThemeRoot);
      const recent = [chosen, ...(cur.recentWorkspaces || []).filter((p) => p !== chosen)].slice(0, 8);
      const state = saveWorkbenchState(getThemeRoot, { workspaceDir: chosen, recentWorkspaces: recent });
      return { canceled: false, state };
    } catch (err) {
      return { canceled: true, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('shaoou:wb-fs-list', (_e, payload) => {
    try {
      const st = loadWorkbenchState(getThemeRoot);
      const dir = (payload && payload.dir && fs.existsSync(payload.dir)) ? payload.dir : st.workspaceDir;
      const query = (payload && payload.query) ? payload.query : '';
      return { ok: true, dir, items: listTree(dir, query, 260) };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err), items: [] };
    }
  });

  // Direct single-level directory reader for true expandable/collapsible HanaAgent tree!
  ipcMain.handle('shaoou:wb-fs-children', (_e, dirPath) => {
    try {
      const st = loadWorkbenchState(getThemeRoot);
      const target = (dirPath && fs.existsSync(dirPath)) ? dirPath : st.workspaceDir;
      const entries = fs.readdirSync(target, { withFileTypes: true })
        .filter((e) => !IGNORE_DIRS.has(e.name) && (!e.name.startsWith('.') || e.name === '.agents' || e.name === '.env.example'))
        .sort((a, b) => (a.isDirectory() !== b.isDirectory()) ? (a.isDirectory() ? -1 : 1) : a.name.localeCompare(b.name, 'zh-CN'))
        .slice(0, 200)
        .map((e) => {
          const full = path.join(target, e.name);
          let size = 0;
          if (!e.isDirectory()) { try { size = fs.statSync(full).size; } catch {} }
          return { name: e.name, full, isDir: e.isDirectory(), size };
        });
      return { ok: true, dir: target, items: entries };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err), items: [] };
    }
  });

  // === HanaAgent Chalkboard (持久小黑板 / 便签草稿本) ===
  ipcMain.handle('shaoou:wb-chalkboard-get', () => {
    try {
      const p = path.join(getWorkbenchDir(getThemeRoot), 'chalkboard.md');
      return { ok: true, text: fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '' };
    } catch {
      return { ok: true, text: '' };
    }
  });

  ipcMain.handle('shaoou:wb-chalkboard-save', (_e, text) => {
    try {
      const p = path.join(getWorkbenchDir(getThemeRoot), 'chalkboard.md');
      fs.writeFileSync(p, String(text || ''), 'utf8');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // === Read-Only Safe Bridge to Local HanaAgent / 小花助手 (.hanako) ===
  ipcMain.handle('shaoou:wb-hana-list', () => {
    const skills = [];
    const agents = [];
    try {
      const skillsDir = path.join(HANAKO_HOME, 'skills');
      if (fs.existsSync(skillsDir)) {
        for (const ent of fs.readdirSync(skillsDir, { withFileTypes: true })) {
          if (!ent.isDirectory()) continue;
          const skillMd = path.join(skillsDir, ent.name, 'SKILL.md');
          if (!fs.existsSync(skillMd)) continue;
          let desc = '';
          try {
            const head = fs.readFileSync(skillMd, 'utf8').slice(0, 800);
            const m = head.match(/^description:\s*(.+)$/m);
            desc = m ? m[1].trim().replace(/^['"]|['"]$/g, '') : '';
          } catch {}
          skills.push({ id: ent.name, path: skillMd, desc: desc.slice(0, 120) });
        }
        skills.sort((a, b) => a.id.localeCompare(b.id, 'zh-CN'));
      }
      const agentsDir = path.join(HANAKO_HOME, 'agents');
      if (fs.existsSync(agentsDir)) {
        for (const ent of fs.readdirSync(agentsDir, { withFileTypes: true })) {
          if (!ent.isDirectory()) continue;
          const adir = path.join(agentsDir, ent.name);
          const hasId = fs.existsSync(path.join(adir, 'identity.md'));
          const hasPin = fs.existsSync(path.join(adir, 'pinned.md'));
          const hasDesc = fs.existsSync(path.join(adir, 'description.md'));
          if (!hasId && !hasPin && !hasDesc) continue;
          let title = ent.name;
          try {
            const idTxt = hasId ? fs.readFileSync(path.join(adir, 'identity.md'), 'utf8').slice(0, 300) : '';
            const m = idTxt.match(/^#\s+(.+)$/m) || idTxt.match(/(?:名字|名称|Name)[：:]\s*(.+)/i);
            if (m && m[1]) title = m[1].trim().slice(0, 24);
          } catch {}
          agents.push({ id: ent.name, title, dir: adir, hasId, hasPin });
        }
      }
    } catch {}
    return { ok: true, available: fs.existsSync(HANAKO_HOME), skills, agents };
  });

  ipcMain.handle('shaoou:wb-hana-read-skill', (_e, skillPath) => {
    try {
      const resolved = path.resolve(String(skillPath || ''));
      const base = path.resolve(HANAKO_HOME);
      if (!skillPath || !resolved.toLowerCase().startsWith(base.toLowerCase() + path.sep) || !fs.existsSync(resolved)) {
        return { ok: false, error: '技能文件不存在' };
      }
      const content = fs.readFileSync(resolved, 'utf8');
      return { ok: true, content: content.slice(0, 12000) };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('shaoou:wb-hana-import-agent', (_e, agentId) => {
    try {
      const adir = path.join(HANAKO_HOME, 'agents', path.basename(String(agentId || '')));
      if (!fs.existsSync(adir)) return { ok: false, error: '未找到该小花角色目录' };
      const idPath = path.join(adir, 'identity.md');
      const descPath = path.join(adir, 'description.md');
      const pinPath = path.join(adir, 'pinned.md');
      const idTxt = fs.existsSync(idPath) ? fs.readFileSync(idPath, 'utf8').trim() : '';
      const descTxt = fs.existsSync(descPath) ? fs.readFileSync(descPath, 'utf8').trim() : '';
      const pinTxt = fs.existsSync(pinPath) ? fs.readFileSync(pinPath, 'utf8').trim() : '';
      const snippet = (idTxt || descTxt).replace(/\r?\n+/g, ' ').slice(0, 320);
      if (!snippet && !pinTxt) return { ok: false, error: '该角色暂无可导入的设定内容' };

      const cur = loadWorkbenchState(getThemeRoot);
      const pid = `hana_${path.basename(adir)}`;
      const titleMatch = idTxt.match(/^#\s+(.+)$/m);
      const pName = titleMatch ? titleMatch[1].trim().slice(0, 14) : path.basename(adir);
      const nextPersonas = [
        ...(cur.personas || []).filter((p) => p.id !== pid),
        { id: pid, icon: '🌸', name: pName, desc: `来自本地小花角色 (${path.basename(adir)})`, prompt: snippet || `以 ${pName} 的风格协助用户。` },
      ];
      const nextMems = [...(cur.memories || [])];
      if (pinTxt) {
        const pinSummary = `[来自小花 ${pName}] ` + pinTxt.replace(/\r?\n+/g, ' ').slice(0, 260);
        if (!nextMems.some((m) => m.text === pinSummary)) {
          nextMems.unshift({ id: 'm_hana_' + Date.now(), text: pinSummary, tag: '小花导入', pinned: true, createdAt: new Date().toISOString() });
        }
      }
      const state = saveWorkbenchState(getThemeRoot, { personas: nextPersonas, activePersona: pid, memories: nextMems });
      return { ok: true, name: pName, state };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('shaoou:wb-fs-read', (_e, filePath) => {
    try {
      if (!filePath || !fs.existsSync(filePath)) return { ok: false, error: '文件不存在' };
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) return { ok: false, error: '目标为目录' };
      if (stat.size > 400 * 1024) {
        const fd = fs.openSync(filePath, 'r');
        const buf = Buffer.alloc(64 * 1024);
        const bytes = fs.readSync(fd, buf, 0, buf.length, 0);
        fs.closeSync(fd);
        return { ok: true, content: buf.subarray(0, bytes).toString('utf8') + '\n\n... (文件较大，已截断前 64KB 预览)', size: stat.size, truncated: true };
      }
      return { ok: true, content: fs.readFileSync(filePath, 'utf8'), size: stat.size, truncated: false };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('shaoou:wb-fs-create', (_e, payload) => {
    try {
      const st = loadWorkbenchState(getThemeRoot);
      const base = (payload && payload.dir && fs.existsSync(payload.dir)) ? payload.dir : st.workspaceDir;
      const rel = String((payload && payload.relPath) || '').trim().replace(/^[/\\]+/, '');
      if (!rel || rel.includes('..')) return { ok: false, error: '文件名不合法' };
      const target = path.join(base, rel);
      if (payload && payload.isDir) {
        fs.mkdirSync(target, { recursive: true });
      } else {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target)) fs.writeFileSync(target, '', 'utf8');
      }
      return { ok: true, path: target };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('shaoou:wb-fs-open', async (_e, targetPath) => {
    try {
      if (!targetPath || !fs.existsSync(targetPath)) return { ok: false };
      const err = await shell.openPath(targetPath);
      return { ok: !err, error: err || '' };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // === Codex-Style Git Engine ===
  ipcMain.handle('shaoou:wb-git-status', async (_e, dirOverride) => {
    const st = loadWorkbenchState(getThemeRoot);
    const cwd = (dirOverride && fs.existsSync(dirOverride)) ? dirOverride : st.workspaceDir;
    const topRes = await runGit(cwd, ['rev-parse', '--show-toplevel']);
    if (!topRes.ok) {
      return { ok: true, isRepo: false, cwd, branch: '', files: [], worktrees: [] };
    }
    const repoRoot = topRes.stdout.trim();
    const [brRes, stRes, wtRes] = await Promise.all([
      runGit(repoRoot, ['rev-parse', '--abbrev-ref', 'HEAD']),
      runGit(repoRoot, ['status', '--porcelain=v1', '-uall']),
      runGit(repoRoot, ['worktree', 'list', '--porcelain']),
    ]);
    const files = stRes.stdout.split(/\r?\n/).filter(Boolean).map((line) => ({
      code: line.slice(0, 2),
      file: line.slice(3).trim().replace(/^"|"$/g, ''),
    }));
    const worktrees = [];
    for (const blk of wtRes.stdout.split(/\r?\n\r?\n/)) {
      const mPath = blk.match(/^worktree\s+(.+)$/m);
      const mBr = blk.match(/^branch\s+refs\/heads\/(.+)$/m);
      if (mPath) worktrees.push({ path: mPath[1].trim(), branch: mBr ? mBr[1].trim() : '(detached)' });
    }
    return { ok: true, isRepo: true, repoRoot, branch: brRes.stdout.trim() || 'HEAD', files, worktrees };
  });

  ipcMain.handle('shaoou:wb-git-diff', async (_e, payload) => {
    const repoRoot = payload && payload.repoRoot;
    const file = payload && payload.file;
    if (!repoRoot || !fs.existsSync(repoRoot)) return { ok: false, diff: '' };
    const args = file ? ['diff', '--', file] : ['diff'];
    const res = await runGit(repoRoot, args);
    let diff = res.stdout;
    if (!diff && file) {
      const staged = await runGit(repoRoot, ['diff', '--cached', '--', file]);
      diff = staged.stdout;
    }
    if (!diff && file) {
      // Untracked file preview as added lines
      const full = path.join(repoRoot, file);
      if (fs.existsSync(full) && fs.statSync(full).size < 120 * 1024) {
        const raw = fs.readFileSync(full, 'utf8').split(/\r?\n/).slice(0, 200);
        diff = `--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${raw.length} @@\n` + raw.map((l) => '+' + l).join('\n');
      }
    }
    return { ok: true, diff: diff || '(无文本差异或为二进制文件)' };
  });

  ipcMain.handle('shaoou:wb-git-revert', async (_e, payload) => {
    const repoRoot = payload && payload.repoRoot;
    const file = payload && payload.file;
    if (!repoRoot || !file) return { ok: false, error: '缺少参数' };
    const res = await runGit(repoRoot, ['checkout', '--', file]);
    if (!res.ok) {
      // Try unstaging or cleaning untracked only if tracked checkout failed
      return { ok: false, error: res.stderr || '撤销失败（若是未跟踪新文件请手动删除）' };
    }
    return { ok: true };
  });

  ipcMain.handle('shaoou:wb-git-commit', async (_e, payload) => {
    const repoRoot = payload && payload.repoRoot;
    const message = String((payload && payload.message) || '').trim();
    if (!repoRoot || !message) return { ok: false, error: '请输入提交信息' };
    const addRes = await runGit(repoRoot, ['add', '-A']);
    if (!addRes.ok) return { ok: false, error: addRes.stderr };
    const comRes = await runGit(repoRoot, ['commit', '-m', message]);
    return { ok: comRes.ok, output: comRes.stdout || comRes.stderr };
  });

  ipcMain.handle('shaoou:wb-git-worktree', async (_e, payload) => {
    const repoRoot = payload && payload.repoRoot;
    const name = String((payload && payload.name) || '').trim().replace(/[^a-zA-Z0-9._-]+/g, '-');
    if (!repoRoot || !name) return { ok: false, error: '请输入合法的分支名（字母/数字/-）' };
    const targetDir = path.join(path.dirname(repoRoot), `${path.basename(repoRoot)}-wt-${name}`);
    const res = await runGit(repoRoot, ['worktree', 'add', '-b', `wt/${name}`, targetDir]);
    return { ok: res.ok, path: targetDir, output: res.stdout || res.stderr };
  });

  // === Qoder Repo Wiki Quick Scan ===
  ipcMain.handle('shaoou:wb-scan-wiki', (_e, dirOverride) => {
    try {
      const st = loadWorkbenchState(getThemeRoot);
      const dir = (dirOverride && fs.existsSync(dirOverride)) ? dirOverride : st.workspaceDir;
      const res = scanWorkspaceSummary(dir);
      const outPath = path.join(dir, 'REPO_WIKI.md');
      fs.writeFileSync(outPath, res.summary, 'utf8');
      return { ok: true, path: outPath, summary: res.summary };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // === Embedded Quick Terminal Runner ===
  ipcMain.handle('shaoou:wb-run-cmd', (_e, payload) => {
    return new Promise((resolve) => {
      const st = loadWorkbenchState(getThemeRoot);
      const cwd = (payload && payload.cwd && fs.existsSync(payload.cwd)) ? payload.cwd : st.workspaceDir;
      const cmd = String((payload && payload.cmd) || '').trim();
      if (!cmd) { resolve({ ok: false, output: '命令为空' }); return; }
      exec(cmd, { cwd, shell: 'powershell.exe', windowsHide: true, timeout: 30000, maxBuffer: 2 * 1024 * 1024 }, (err, stdout, stderr) => {
        const out = [stdout, stderr].filter(Boolean).join('\n').trim();
        resolve({ ok: !err, exitCode: err ? (err.code || 1) : 0, output: out || (err ? err.message : '(命令执行成功，无输出)') });
      });
    });
  });

  // === Real Per-Conversation Context Telemetry (Reads Antigravity's own transcript.jsonl + DB read-only) ===
  ipcMain.handle('shaoou:wb-context-metrics', (_e, payload) => {
    try {
      return readRealConversationContext(payload || {});
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // === Real-Time Current-Turn Workflow Trace (Plan A Dynamic Island Live Timeline, Read-Only <2ms) ===
  ipcMain.handle('shaoou:wb-live-trace', (_e, payload) => {
    try {
      return readLiveTurnTrace(payload || {});
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // === 4-State Lifecycle Memory Digest (Today Active -> 3d Silent AI Deep Compress -> +3d Permanent Freeze) ===
  const resolveLifecycleScriptPath = () => {
    const root = typeof getThemeRoot === 'function' ? getThemeRoot() : '';
    const candidates = [
      root ? path.join(root, 'scripts', 'memory-lifecycle.js') : '',
      path.join(__dirname, 'fatuiMemoryLifecycle.js'),
    ];
    return candidates.find((p) => p && fs.existsSync(p)) || '';
  };

  ipcMain.handle('shaoou:wb-memory-digest', async (_e, payload) => {
    try {
      const opts = payload || {};
      const cur = loadWorkbenchState(getThemeRoot);
      const today = localDateKey();
      const force = !!opts.force;
      if (!force) {
        if (cur.enableBuiltInMemory !== true) {
          return { ok: true, skipped: true, reason: 'built_in_memory_disabled', stats: memoryLifecycle.countLifecycleStats(cur.memories), state: cur };
        }
        if (!cur.autoDigestEnabled || cur.autoDigestMode === 'manual') {
          return { ok: true, skipped: true, reason: 'disabled', stats: memoryLifecycle.countLifecycleStats(cur.memories), state: cur };
        }
        if (cur.autoDigestMode === 'daily' && cur.autoDigestLastDate === today) {
          return { ok: true, skipped: true, reason: 'already_ran_today', stats: memoryLifecycle.countLifecycleStats(cur.memories), state: cur };
        }
      }
      const res = memoryLifecycle.evaluateLifecycleMemories({
        antigravityDir: opts.antigravityDir || ANTIGRAVITY_HOME,
        days: opts.days || cur.autoDigestDays || 45,
        maxSessions: opts.maxSessions || 24,
        existingMemories: cur.memories || [],
        dismissedConvIds: cur.dismissedConvIds || [],
        force,
      });

      let finalMemories = res.memories;
      let aiAutoCompressed = 0;
      let remainingPending = res.pendingAi || [];

      // If any >=3-day-silent sessions need 1x AI deep compression AND user configured direct API / local Ollama, run it automatically!
      if (remainingPending.length > 0 && opts.skipApi !== true) {
        const apiRes = await memoryLifecycle.compressPendingWithApi(remainingPending, {
          provider: cur.aiCompressProvider,
          endpoint: cur.aiCompressEndpoint,
          model: cur.aiCompressModel,
          apiKey: cur.aiCompressApiKey,
        });
        if (apiRes.ok && apiRes.results.length > 0) {
          const applied = memoryLifecycle.applyAiCompressionResults(finalMemories, apiRes.results, { method: 'ai' });
          finalMemories = applied.memories;
          aiAutoCompressed = applied.applied;
          const doneIds = new Set(apiRes.results.map((r) => String(r.convId).toLowerCase()));
          remainingPending = remainingPending.filter((p) => !doneIds.has(String(p.convId).toLowerCase()));
        }
      }

      const patchState = {
        memories: finalMemories,
        autoDigestLastRun: new Date().toISOString(),
        autoDigestLastDate: today,
      };
      if (aiAutoCompressed > 0) patchState.lastAiCompressAt = new Date().toISOString();
      const state = saveWorkbenchState(getThemeRoot, patchState);
      const scriptPath = resolveLifecycleScriptPath();
      return {
        ok: true,
        skipped: false,
        added: res.added,
        updated: res.updated,
        frozenNow: res.frozenNow,
        aiAutoCompressed,
        pendingAiCount: remainingPending.length,
        aiPrompt: remainingPending.length ? memoryLifecycle.buildAiDistillPrompt(remainingPending, scriptPath) : '',
        stats: memoryLifecycle.countLifecycleStats(finalMemories),
        totalScanned: res.totalScanned,
        state,
      };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // Trigger AI deep compression for >=3-day silent pending sessions (direct API if configured, else ready-to-run Antigravity composer prompt!)
  ipcMain.handle('shaoou:wb-memory-ai-compress', async (_e, payload) => {
    try {
      const opts = payload || {};
      const cur = loadWorkbenchState(getThemeRoot);
      const scan = memoryLifecycle.evaluateLifecycleMemories({
        antigravityDir: ANTIGRAVITY_HOME,
        days: cur.autoDigestDays || 45,
        maxSessions: 24,
        existingMemories: cur.memories || [],
        dismissedConvIds: cur.dismissedConvIds || [],
        force: false,
      });
      const pending = scan.pendingAi || [];
      if (!pending.length) {
        return { ok: true, mode: 'none', pendingCount: 0, state: cur };
      }

      // 1. Try direct API / local Ollama if configured & not forcing composer mode
      if (opts.mode !== 'composer') {
        const apiRes = await memoryLifecycle.compressPendingWithApi(pending, {
          provider: cur.aiCompressProvider,
          endpoint: cur.aiCompressEndpoint,
          model: cur.aiCompressModel,
          apiKey: cur.aiCompressApiKey,
        });
        if (apiRes.ok && apiRes.results.length > 0) {
          const applied = memoryLifecycle.applyAiCompressionResults(scan.memories, apiRes.results, { method: 'ai' });
          const state = saveWorkbenchState(getThemeRoot, {
            memories: applied.memories,
            lastAiCompressAt: new Date().toISOString(),
          });
          return { ok: true, mode: 'api', applied: applied.applied, stats: applied.stats, state };
        }
        if (opts.mode === 'api_only') {
          return { ok: false, mode: 'api', error: apiRes.reason === 'no_api_key' ? '未配置 API Key 或本地模型端点' : apiRes.reason };
        }
      }

      // 2. Zero-API-key native Antigravity Agent distillation prompt
      const state = saveWorkbenchState(getThemeRoot, { memories: scan.memories });
      const scriptPath = resolveLifecycleScriptPath();
      const prompt = memoryLifecycle.buildAiDistillPrompt(pending, scriptPath);
      return { ok: true, mode: 'composer', pendingCount: pending.length, prompt, scriptPath, state };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // Install Antigravity native daily Scheduled Automation sidecar (starts DISABLED per Antigravity policy)
  ipcMain.handle('shaoou:wb-memory-install-automation', (_e, payload) => {
    try {
      const hour = Math.max(0, Math.min(23, Number((payload && payload.hour) ?? 23)));
      const tz = String((payload && payload.timezone) || 'Asia/Shanghai').trim();
      const scriptPath = resolveLifecycleScriptPath();
      if (!scriptPath) return { ok: false, error: '未找到 memory-lifecycle.js 脚本' };
      const sidecarDir = path.join(os.homedir(), '.gemini', 'config', 'sidecars', 'shaoou-daily-memory-digest');
      fs.mkdirSync(sidecarDir, { recursive: true });
      const sidecarPath = path.join(sidecarDir, 'sidecar.json');
      const prompt = [
        `1. 运行命令 \`node "${scriptPath}" scan\` 扫描近期会话并按「今日交互→总结｜连续3天无交互→待AI深度提炼｜压缩后再3天无交互→永久冻结」更新生命周期状态。`,
        '2. 检查返回 JSON 中的 `pendingAi` 数组：如果为空，直接简要汇报统计并结束；如果非空，对其中每一段满 3 天未交互的会话做一次性高密度 AI 深度提炼（每段 1 句 40~110 字中文，保留核心主题、最终结论与可复用经验）。',
        `3. 将提炼结果 JSON 数组通过 stdin 管道写回永久记忆库（避免 PowerShell 引号转义问题）：\`@'\\n[{"convId":"...","summary":"..."}]\\n'@ | node "${scriptPath}" apply-ai --stdin\` 并同步原生 Rules。`,
      ].join(' ');
      const config = {
        builtin: 'schedule',
        args: [
          `CRON_TZ=${tz} 0 ${hour} * * *`,
          'agentapi',
          'new-conversation',
          '--model=flash',
          '--',
          prompt,
        ],
        restart_policy: 'always',
        display_name: '少偶 · 每日会话记忆 AI 深度提炼',
        description: `每天 ${String(hour).padStart(2, '0')}:00 (${tz}) 自动扫描会话生命周期，并对连续 3 天无交互的会话执行一次性 AI 深度提炼（再静默 3 天自动冻结不再重复压缩）。`,
        agent_permissions: {
          access_grants: [
            `command(node "${scriptPath}" scan)`,
            `command(node "${scriptPath}" apply-ai)`,
          ],
        },
      };
      fs.writeFileSync(sidecarPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
      const state = loadWorkbenchState(getThemeRoot);
      return { ok: true, sidecarId: 'shaoou-daily-memory-digest', path: sidecarPath, hour, tz, state };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('shaoou:wb-memory-open-dir', async () => {
    try {
      const dir = getWorkbenchDir(getThemeRoot);
      const err = await shell.openPath(dir);
      return { ok: !err, dir, error: err || '' };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  // === v10.0 Real Antigravity Plugin Provenance Scanner, Windows Mic, Live SMTC Media & Rolling Quota ===
  ipcMain.handle('shaoou:wb-plugins-list', () => scanInstalledPlugins());
  ipcMain.handle('shaoou:wb-mic-status', () => checkWindowsMicActiveAsync());
  ipcMain.handle('shaoou:wb-media-status', () => checkWindowsMediaPlayingAsync());
  ipcMain.handle('shaoou:wb-quota-stats', (_e, opts) => {
    const st = loadWorkbenchState(getThemeRoot);
    return { ok: true, rolling: readLocalRollingQuotaStats(opts || {}), snapshot: st.quotaSnapshot || null };
  });

  // === Export Conversation Markdown ===
  ipcMain.handle('shaoou:wb-export-md', (_e, payload) => {
    try {
      const content = String((payload && payload.content) || '').trim();
      if (!content) return { ok: false, error: '当前页面没有可导出的对话内容' };
      const st = loadWorkbenchState(getThemeRoot);
      const saveDir = path.join(st.workspaceDir || DEFAULT_WORKSPACE, '对话导出');
      fs.mkdirSync(saveDir, { recursive: true });
      const ts = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
      const filePath = path.join(saveDir, `少偶对话导出_${ts}.md`);
      fs.writeFileSync(filePath, content, 'utf8');
      return { ok: true, filePath };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });
}

// === Real Per-Conversation Context Telemetry Reader (Zero External Deps, Read-Only, <1ms) ===
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const GENERIC_TITLES = new Set(['', '当前对话', '新建对话', '新对话', 'antigravity', 'new conversation', 'home', '主页']);
const dbBufCache = new Map();

function readFileCached(filePath, ttlMs = 2500) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const st = fs.statSync(filePath);
    const now = Date.now();
    const prev = dbBufCache.get(filePath);
    if (prev && prev.mtimeMs === st.mtimeMs && prev.size === st.size && (now - prev.at) < ttlMs) {
      return prev.buf;
    }
    const buf = fs.readFileSync(filePath);
    dbBufCache.set(filePath, { buf, mtimeMs: st.mtimeMs, size: st.size, at: now });
    return buf;
  } catch {
    return null;
  }
}

function findConvIdInSummariesDb(antigravityDir, rawTitle) {
  const cleaned = String(rawTitle || '').replace(/[…\.]{2,}$/, '').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length < 2 || GENERIC_TITLES.has(cleaned.toLowerCase())) return '';
  const dbPath = path.join(antigravityDir, 'conversation_summaries.db');
  const needles = [cleaned];
  if (cleaned.length > 18) needles.push(cleaned.slice(0, 18));

  for (const needleStr of needles) {
    const needle = Buffer.from(needleStr, 'utf8');
    if (needle.length < 2) continue;
    for (const p of [`${dbPath}-wal`, dbPath]) {
      const buf = readFileCached(p, 2500);
      if (!buf || buf.length < needle.length + 36) continue;
      let pos = 0;
      let bestId = '';
      while ((pos = buf.indexOf(needle, pos)) >= 0) {
        const before = buf.subarray(Math.max(0, pos - 56), pos).toString('latin1');
        const m = before.match(UUID_RE);
        if (m) {
          bestId = m[0].toLowerCase();
          // In WAL, later occurrences are newer updates; in main DB, first exact match is fine
          if (p === dbPath) return bestId;
        }
        pos += needle.length;
      }
      if (bestId) return bestId;
    }
  }
  return '';
}

function findConvIdBySnippet(antigravityDir, rawSnippet) {
  const snippet = String(rawSnippet || '').replace(/\s+/g, ' ').trim().slice(0, 32);
  if (snippet.length < 12) return '';
  const brainDir = path.join(antigravityDir, 'brain');
  if (!fs.existsSync(brainDir)) return '';
  try {
    const candidates = fs.readdirSync(brainDir)
      .filter((d) => UUID_RE.test(d))
      .map((id) => {
        const tp = path.join(brainDir, id, '.system_generated', 'logs', 'transcript.jsonl');
        try {
          const st = fs.statSync(tp);
          return { id, tp, mtimeMs: st.mtimeMs, size: st.size };
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a, b) => b.mtimeMs - a.mtimeMs)
      .slice(0, 6);

    for (const c of candidates) {
      const fd = fs.openSync(c.tp, 'r');
      try {
        const len = Math.min(c.size, 65536);
        const buf = Buffer.alloc(len);
        fs.readSync(fd, buf, 0, len, Math.max(0, c.size - len));
        if (buf.toString('utf8').includes(snippet)) return c.id;
      } finally {
        fs.closeSync(fd);
      }
    }
  } catch {}
  return '';
}

function parseTranscriptTail(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return null;
  const fd = fs.openSync(transcriptPath, 'r');
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.size) return { totalTokens: 0, estTokensK: 0, limitK: 512, pct: 0, cacheReadK: 0, cacheHitPct: 0, lastTurnAt: 0, stepCount: 0, justCompacted: false };
    for (const chunkMax of [131072, 524288]) {
      const readLen = Math.min(stat.size, chunkMax);
      const startPos = Math.max(0, stat.size - readLen);
      const buf = Buffer.alloc(readLen);
      fs.readSync(fd, buf, 0, readLen, startPos);
      const text = buf.toString('utf8');
      const lines = text.split('\n');
      if (startPos > 0) lines.shift(); // drop partial first line

      let latestStep = 0;
      let latestAt = 0;
      let tokenRec = null;
      let sawCheckpointAfterPlanner = false;

      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (!line || line[0] !== '{') continue;
        let obj;
        try { obj = JSON.parse(line); } catch { continue; }
        if (!latestStep && typeof obj.step_index === 'number') latestStep = obj.step_index;
        if (!latestAt && obj.created_at) {
          const ts = Date.parse(obj.created_at);
          if (Number.isFinite(ts)) latestAt = ts;
        }
        if (obj.type === 'CHECKPOINT' && !tokenRec) {
          sawCheckpointAfterPlanner = true;
        }
        if (typeof obj.input_tokens === 'number' || typeof obj.cache_read_tokens === 'number') {
          tokenRec = obj;
          break;
        }
      }

      if (tokenRec) {
        const isCheckpoint = tokenRec.type === 'CHECKPOINT' || sawCheckpointAfterPlanner;
        const inputTok = Number(tokenRec.input_tokens) || 0;
        const cacheReadTok = Number(tokenRec.cache_read_tokens) || 0;
        const totalTokens = isCheckpoint
          ? Math.max(4000, Math.round(String(tokenRec.content || '').length * 0.45) + 3500)
          : (inputTok + cacheReadTok);
        const limitK = 512;
        const estTokensK = Math.max(1, Math.round(totalTokens / 1000));
        const pct = totalTokens > 0 ? Math.min(99, Math.max(1, Math.round((totalTokens / (limitK * 1000)) * 100))) : 0;
        const cacheReadK = isCheckpoint ? 0 : Math.round(cacheReadTok / 1000);
        const cacheHitPct = (!isCheckpoint && totalTokens > 0) ? Math.min(100, Math.round((cacheReadTok / totalTokens) * 100)) : 0;
        const recAt = tokenRec.created_at ? Date.parse(tokenRec.created_at) : 0;
        return {
          totalTokens,
          estTokensK,
          limitK,
          pct,
          cacheReadK,
          cacheHitPct,
          lastTurnAt: Number.isFinite(recAt) && recAt > 0 ? recAt : latestAt,
          stepCount: latestStep || Number(tokenRec.step_index) || 0,
          justCompacted: isCheckpoint,
        };
      }
      if (startPos === 0) break;
    }
    return null;
  } finally {
    fs.closeSync(fd);
  }
}

function readRealConversationContext(opts = {}) {
  const antigravityDir = opts.antigravityDir || path.join(os.homedir(), '.gemini', 'antigravity');
  let convId = '';
  const rawId = String(opts.convId || '').trim();
  const idMatch = rawId.match(UUID_RE);
  if (idMatch) convId = idMatch[0].toLowerCase();
  if (!convId && opts.convTitle) convId = findConvIdInSummariesDb(antigravityDir, opts.convTitle);
  if (!convId && opts.snippet) convId = findConvIdBySnippet(antigravityDir, opts.snippet);
  if (!convId) return { ok: false, reason: 'not_found' };

  const tp = path.join(antigravityDir, 'brain', convId, '.system_generated', 'logs', 'transcript.jsonl');
  const parsed = parseTranscriptTail(tp);
  if (!parsed) return { ok: false, convId, reason: 'no_transcript' };
  return Object.assign({ ok: true, source: 'transcript', convId }, parsed);
}

function unwrapTranscriptArg(v) {
  if (typeof v !== 'string') return v;
  const t = v.trim();
  if (!t) return '';
  if ((t[0] === '"' && t[t.length - 1] === '"') || (t[0] === '[' && t[t.length - 1] === ']') || (t[0] === '{' && t[t.length - 1] === '}')) {
    try { return JSON.parse(t); } catch {}
  }
  return v;
}

function formatTraceToolAction(tc) {
  const name = String((tc && tc.name) || '').trim();
  const rawArgs = (tc && (tc.arguments || tc.args)) || {};
  const arg = (k) => unwrapTranscriptArg(rawArgs[k]);
  const summary = String(arg('toolSummary') || '').trim();

  if (name === 'read_file') {
    const p = String(arg('Path') || '');
    const base = p ? path.basename(p) : '文件';
    const s = arg('StartLine');
    const e = arg('EndLine');
    const range = (s || e) ? ` (${s || 1}-${e || '末'}行)` : '';
    return { icon: '📄', verb: '读取文件', label: `${base}${range}` };
  }
  if (name === 'edit_file') {
    const p = String(arg('Path') || '');
    return { icon: '✏️', verb: '修改文件', label: p ? path.basename(p) : '源码' };
  }
  if (name === 'write_file') {
    const p = String(arg('Path') || '');
    return { icon: '📝', verb: '写入文件', label: p ? path.basename(p) : '新文件' };
  }
  if (name === 'run_command') {
    const cmd = String(arg('CommandLine') || '').replace(/\s+/g, ' ').trim();
    return { icon: '⚡', verb: '运行命令', label: summary || cmd.slice(0, 56) || 'Shell 指令' };
  }
  if (name === 'mcp_agy-fast_fast_apply_edits') {
    const edits = arg('edits');
    const count = Array.isArray(edits) ? edits.length : 0;
    const files = Array.isArray(edits) ? edits.slice(0, 2).map((x) => path.basename(String(x && x.path || ''))).filter(Boolean).join('、') : '';
    const detail = summary || (count ? `${files}${count > 2 ? ` 等 ${count} 个文件` : ''}` : '批量改动');
    return { icon: '✏️', verb: '批量编辑', label: detail };
  }
  if (name === 'mcp_agy-fast_fast_batch_search') {
    const qs = arg('queries');
    const count = Array.isArray(qs) ? qs.length : 0;
    return { icon: '🔍', verb: '并行检索', label: summary || (count ? `${count} 条并行代码搜索` : '代码库检索') };
  }
  if (name === 'mcp_agy-fast_fast_quick_outline' || name === 'mcp_agy-fast_fast_read_slices') {
    return { icon: '🧭', verb: '结构扫描', label: summary || '提取文件大纲/切片' };
  }
  if (name === 'mcp_agy-fast_fast_run_checks') {
    return { icon: '🧪', verb: '并行校验', label: summary || '测试与语法检查' };
  }
  if (name === 'search_web') {
    return { icon: '🌐', verb: '联网搜索', label: String(arg('query') || '').slice(0, 52) || '网络信息' };
  }
  if (name === 'invoke_subagent') {
    const role = String(arg('Role') || arg('TypeName') || '子代理');
    return { icon: '🤖', verb: '派发子代理', label: role };
  }
  if (name === 'manage_task') {
    return { icon: '⚙️', verb: '后台任务', label: `${arg('Action') || 'check'}` };
  }
  if (name === 'call_mcp_tool') {
    return { icon: '🔌', verb: '调用 MCP', label: `${arg('ServerName') || ''}/${arg('ToolName') || ''}`.replace(/^\/|\/$/g, '') };
  }
  return { icon: '🔧', verb: name || '执行操作', label: summary || '' };
}

function formatClockHms(tsMs) {
  if (!tsMs || !Number.isFinite(tsMs)) return '';
  const d = new Date(tsMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function parseLiveTurnTrace(transcriptPath, nowMs = Date.now()) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return null;
  const fd = fs.openSync(transcriptPath, 'r');
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.size) return null;
    const readLen = Math.min(stat.size, 393216);
    const startPos = Math.max(0, stat.size - readLen);
    const buf = Buffer.alloc(readLen);
    fs.readSync(fd, buf, 0, readLen, startPos);
    const lines = buf.toString('utf8').split('\n');
    if (startPos > 0) lines.shift();

    const recs = [];
    for (const line of lines) {
      const t = line.trim();
      if (!t || t[0] !== '{') continue;
      try { recs.push(JSON.parse(t)); } catch {}
    }
    if (!recs.length) return null;

    // Locate latest genuine USER_INPUT boundary (ignore synthetic system notices)
    let turnStartIdx = -1;
    for (let i = recs.length - 1; i >= 0; i--) {
      if (recs[i].type === 'USER_INPUT' && recs[i].source !== 'SYSTEM') {
        turnStartIdx = i;
        break;
      }
    }
    if (turnStartIdx < 0) return null;

    const turnRecs = recs.slice(turnStartIdx);
    const userRec = turnRecs[0];
    const turnStartedAt = userRec.created_at ? Date.parse(userRec.created_at) : 0;
    const rawUser = String(userRec.content || '');
    const reqM = rawUser.match(/<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/i);
    const userAskPreview = (reqM ? reqM[1] : rawUser).replace(/\s+/g, ' ').trim().slice(0, 46);

    let steps = [];
    let focus = '';
    let lastThinking = '';
    const actions = [];
    let finalReplyAt = 0;

    for (let i = 1; i < turnRecs.length; i++) {
      const r = turnRecs[i];
      const recTs = r.created_at ? Date.parse(r.created_at) : 0;
      if (r.type === 'PLANNER_RESPONSE') {
        if (r.thinking && typeof r.thinking === 'string') {
          const firstThought = r.thinking.replace(/\s+/g, ' ').trim().slice(0, 68);
          if (firstThought) lastThinking = firstThought;
        }
        const tcs = Array.isArray(r.tool_calls) ? r.tool_calls : [];
        if (tcs.length === 0 && r.content && String(r.content).trim().length > 0) {
          finalReplyAt = recTs || nowMs;
          continue;
        }
        // Find when this batch of tool calls finished (next record after its tool results)
        let batchEndTs = 0;
        let hasError = false;
        for (let j = i + 1; j < turnRecs.length; j++) {
          const nxt = turnRecs[j];
          if (nxt.type === 'GENERIC') {
            if (typeof nxt.exit_code === 'number' && nxt.exit_code !== 0) hasError = true;
            if (nxt.created_at) batchEndTs = Date.parse(nxt.created_at) || batchEndTs;
          } else if (nxt.type === 'PLANNER_RESPONSE' || nxt.type === 'SYSTEM_MESSAGE') {
            if (!batchEndTs && nxt.created_at) batchEndTs = Date.parse(nxt.created_at) || 0;
            break;
          }
        }
        const isLastBatch = !turnRecs.slice(i + 1).some((x) => x.type === 'PLANNER_RESPONSE');
        const stillRunning = isLastBatch && !batchEndTs && !finalReplyAt;

        for (const tc of tcs) {
          const nm = String((tc && tc.name) || '');
          if (nm === 'update_steps') {
            const rawSteps = unwrapTranscriptArg((tc.arguments || tc.args || {}).steps);
            if (Array.isArray(rawSteps)) {
              steps = rawSteps.map((s) => ({
                title: String((s && s.title) || '').trim(),
                status: String((s && s.status) || 'pending'),
              })).filter((s) => s.title);
            }
            continue;
          }
          if (nm === 'update_focus') {
            const f = String(unwrapTranscriptArg((tc.arguments || tc.args || {}).focus) || '').trim();
            if (f) focus = f;
            continue;
          }
          const fmt = formatTraceToolAction(tc);
          const durSec = recTs
            ? Math.max(0.1, ((stillRunning ? nowMs : (batchEndTs || recTs)) - recTs) / 1000)
            : 0;
          actions.push({
            id: `${r.step_index || i}_${actions.length}`,
            time: formatClockHms(recTs),
            atMs: recTs,
            icon: fmt.icon,
            verb: fmt.verb,
            label: fmt.label,
            status: stillRunning ? 'running' : (hasError ? 'warn' : 'done'),
            durationSec: Number(durSec.toFixed(1)),
          });
        }
      }
    }

    const lastRec = turnRecs[turnRecs.length - 1];
    const lastRecTs = (lastRec && lastRec.created_at) ? (Date.parse(lastRec.created_at) || 0) : 0;
    const staleIdle = !finalReplyAt && lastRecTs > 0 && (nowMs - lastRecTs > 45000) && lastRec.type !== 'USER_INPUT';
    const isRunning = !finalReplyAt && !staleIdle && (
      actions.some((a) => a.status === 'running')
      || (lastRec && lastRec.type === 'USER_INPUT')
      || (lastRec && lastRec.type === 'GENERIC')
    );

    const endMs = finalReplyAt || (isRunning ? nowMs : (lastRecTs || nowMs));
    const turnElapsedSec = turnStartedAt ? Math.max(0.1, Number(((endMs - turnStartedAt) / 1000).toFixed(1))) : 0;
    const doneSteps = steps.filter((s) => s.status === 'done').length;
    const progressPct = steps.length > 0
      ? Math.round((doneSteps / steps.length) * 100)
      : (isRunning ? Math.min(92, 18 + actions.length * 14) : 100);

    return {
      turnStartedAt,
      finalReplyAt,
      turnElapsedSec,
      isRunning,
      userAskPreview,
      focus,
      lastThinking,
      steps,
      doneSteps,
      totalSteps: steps.length,
      progressPct,
      actions: actions.slice(-24),
      totalActions: actions.length,
    };
  } finally {
    fs.closeSync(fd);
  }
}

function readLiveTurnTrace(opts = {}) {
  const antigravityDir = opts.antigravityDir || path.join(os.homedir(), '.gemini', 'antigravity');
  let convId = '';
  const rawId = String(opts.convId || '').trim();
  const idMatch = rawId.match(UUID_RE);
  if (idMatch) convId = idMatch[0].toLowerCase();
  if (!convId && opts.convTitle) convId = findConvIdInSummariesDb(antigravityDir, opts.convTitle);
  if (!convId && opts.snippet) convId = findConvIdBySnippet(antigravityDir, opts.snippet);
  if (!convId) return { ok: false, reason: 'not_found' };

  const tp = path.join(antigravityDir, 'brain', convId, '.system_generated', 'logs', 'transcript.jsonl');
  const trace = parseLiveTurnTrace(tp, opts.nowMs);
  if (!trace) return { ok: false, convId, reason: 'no_trace' };
  return Object.assign({ ok: true, convId }, trace);
}

function scanInstalledPlugins(opts = {}) {
  const home = opts.homeDir || os.homedir();
  const cfgPath = opts.configPath || path.join(home, '.gemini', 'config', 'config.json');
  const syncPath = opts.syncStatePath || path.join(home, '.gemini', 'config', 'remote_plugin_sync_state.json');
  const pluginsRoot = opts.pluginsDir || path.join(home, '.gemini', 'config', 'plugins');
  const builtinRoot = opts.builtinPluginsDir || path.join(home, '.gemini', 'antigravity', 'builtin', 'plugins');
  const userSkillsRoot = opts.userSkillsDir || path.join(home, '.agents', 'skills');

  const cfgData = readJsonSafe(cfgPath, {}) || {};
  const syncData = readJsonSafe(syncPath, {}) || {};
  const cfgPlugins = (cfgData && cfgData.plugins && typeof cfgData.plugins === 'object') ? cfgData.plugins : {};
  const syncPlugins = (syncData && syncData.plugins && typeof syncData.plugins === 'object') ? syncData.plugins : {};

  const out = [];
  const seen = new Set();

  const resolveMarketplace = (name) => {
    const c = cfgPlugins[name];
    const s = syncPlugins[name];
    const mk = (c && c.installedFrom && c.installedFrom.marketplace)
      || (s && s.marketplace)
      || '';
    const catalogId = (c && c.installedFrom && c.installedFrom.id)
      || (s && s.catalogId)
      || '';
    return { marketplace: String(mk || ''), catalogId: String(catalogId || '') };
  };

  // 1. Installed plugins under ~/.gemini/config/plugins
  try {
    if (fs.existsSync(pluginsRoot)) {
      for (const entry of fs.readdirSync(pluginsRoot)) {
        const dir = path.join(pluginsRoot, entry);
        try { if (!fs.statSync(dir).isDirectory()) continue; } catch { continue; }
        if (seen.has(entry)) continue;
        seen.add(entry);
        const manifest = readJsonSafe(path.join(dir, 'plugin.json'), {}) || {};
        const { marketplace, catalogId } = resolveMarketplace(entry);
        const isMarket = /antigravity-plugins-(official|partners)/i.test(marketplace)
          || /antigravity-plugins-(official|partners)/i.test(catalogId);
        const cat = isMarket ? 'market' : 'community';
        const tag = isMarket ? '官方市场' : '民间插件';
        out.push({
          id: `ext:${entry}`,
          rawName: entry,
          name: String(manifest.displayName || manifest.name || entry),
          cat,
          tag,
          marketplace,
          catalogId,
          dirPath: dir,
          description: String(manifest.description || (isMarket ? `官方市场来源：${marketplace}` : '本地 ~/.gemini/config/plugins 插件')).slice(0, 140),
        });
      }
    }
  } catch {}

  // 2. Built-in plugins under ~/.gemini/antigravity/builtin/plugins
  try {
    if (fs.existsSync(builtinRoot)) {
      for (const entry of fs.readdirSync(builtinRoot)) {
        const dir = path.join(builtinRoot, entry);
        try { if (!fs.statSync(dir).isDirectory()) continue; } catch { continue; }
        if (seen.has(`builtin:${entry}`)) continue;
        seen.add(`builtin:${entry}`);
        const manifest = readJsonSafe(path.join(dir, 'plugin.json'), {}) || {};
        out.push({
          id: `builtin:${entry}`,
          rawName: entry,
          name: String(manifest.displayName || manifest.name || entry),
          cat: 'builtin',
          tag: '内置',
          marketplace: 'builtin',
          catalogId: '',
          dirPath: dir,
          description: String(manifest.description || 'Antigravity 程序原生内置插件').slice(0, 140),
        });
      }
    }
  } catch {}

  // 3. User-installed skills under ~/.agents/skills
  try {
    if (fs.existsSync(userSkillsRoot)) {
      for (const entry of fs.readdirSync(userSkillsRoot)) {
        const dir = path.join(userSkillsRoot, entry);
        try { if (!fs.statSync(dir).isDirectory()) continue; } catch { continue; }
        if (seen.has(`skill:${entry}`)) continue;
        seen.add(`skill:${entry}`);
        out.push({
          id: `skill:${entry}`,
          rawName: entry,
          name: entry,
          cat: 'community',
          tag: '民间插件',
          marketplace: '',
          catalogId: '',
          dirPath: dir,
          description: '本地 ~/.agents/skills 用户扩展技能',
        });
      }
    }
  } catch {}

  return { ok: true, plugins: out };
}

function formatMicSourceLabel(rawKey) {
  const s = String(rawKey || '');
  if (!s) return '';
  if (/wetype/i.test(s)) return '微信输入法';
  if (/sogou/i.test(s)) return '搜狗语音输入';
  if (/doubao/i.test(s)) return '豆包语音';
  if (/ifly|xunfei/i.test(s)) return '讯飞语音输入';
  if (/baidu/i.test(s)) return '百度语音输入';
  if (/textinputhost|voicetyping|inputapp/i.test(s)) return '系统语音输入';
  if (/antigravity/i.test(s)) return '反重力录音';
  const exe = s.split('#').pop() || s;
  return exe.replace(/\.exe$/i, '').slice(0, 24);
}

function parseWindowsMicRegOutput(out) {
  let source = '';
  const blocks = String(out || '').split(/\r?\n\r?\n+/);
  for (const blk of blocks) {
    const mStart = blk.match(/LastUsedTimeStart\s+REG_QWORD\s+0x([0-9a-f]+)/i);
    if (!mStart || mStart[1] === '0') continue;
    const mStop = blk.match(/LastUsedTimeStop\s+REG_QWORD\s+0x([0-9a-f]+)/i);
    if (!mStop || mStop[1] === '0') {
      const keyLine = blk.split(/\r?\n/)[0] || '';
      source = keyLine.split('\\').pop() || 'microphone';
      break;
    }
  }
  return { active: Boolean(source), source, label: formatMicSourceLabel(source) };
}

let micCache = { ts: 0, active: false, source: '', label: '' };
let micInFlight = null;

function checkWindowsMicActive() {
  if (process.platform !== 'win32') return { active: false, source: '', label: '' };
  const now = Date.now();
  if (now - micCache.ts < 650) return { active: micCache.active, source: micCache.source, label: micCache.label };
  try {
    const res = spawnSync(
      'reg.exe',
      ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone', '/s'],
      { encoding: 'utf8', timeout: 700, windowsHide: true }
    );
    const parsed = parseWindowsMicRegOutput(res.stdout);
    micCache = Object.assign({ ts: now }, parsed);
    return parsed;
  } catch {
    micCache = { ts: now, active: false, source: '', label: '' };
    return { active: false, source: '', label: '' };
  }
}

function checkWindowsMicActiveAsync() {
  if (process.platform !== 'win32') return Promise.resolve({ active: false, source: '', label: '' });
  const now = Date.now();
  if (now - micCache.ts < 650) return Promise.resolve({ active: micCache.active, source: micCache.source, label: micCache.label });
  if (micInFlight) return micInFlight;
  micInFlight = new Promise((resolve) => {
    execFile(
      'reg.exe',
      ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone', '/s'],
      { encoding: 'utf8', timeout: 900, windowsHide: true, maxBuffer: 1024 * 1024 },
      (_err, stdout) => {
        const parsed = parseWindowsMicRegOutput(stdout);
        micCache = Object.assign({ ts: Date.now() }, parsed);
        micInFlight = null;
        resolve(parsed);
      }
    );
  });
  return micInFlight;
}

const SMTC_PS_SCRIPT = [
  '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8;',
  'Add-Type -AssemblyName System.Runtime.WindowsRuntime;',
  "$m = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0];",
  'function Aw($t,$ty){ $nt=$m.MakeGenericMethod($ty).Invoke($null,@($t)); $nt.Wait(900) | Out-Null; $nt.Result }',
  '[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime] | Out-Null;',
  '$mgr = Aw ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]);',
  '$hit = $null;',
  'if ($mgr) { foreach ($s in $mgr.GetSessions()) { $i=$s.GetPlaybackInfo(); if ($i -and $i.PlaybackStatus -eq "Playing") { $hit=$s; break } } }',
  'if ($hit) {',
  '  $p = Aw ($hit.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]);',
  '  $obj = @{ playing=$true; title=[string]$p.Title; artist=[string]$p.Artist; app=[string]$hit.SourceAppUserModelId };',
  '  Write-Output ($obj | ConvertTo-Json -Compress);',
  '} else { Write-Output \'{"playing":false}\' }',
].join(' ');

let mediaCache = { ts: 0, playing: false, title: '', artist: '', app: '' };
let mediaInFlight = null;

function checkWindowsMediaPlayingAsync() {
  if (process.platform !== 'win32') return Promise.resolve({ playing: false, title: '', artist: '', app: '' });
  const now = Date.now();
  if (now - mediaCache.ts < 2200) {
    return Promise.resolve({ playing: mediaCache.playing, title: mediaCache.title, artist: mediaCache.artist, app: mediaCache.app });
  }
  if (mediaInFlight) return mediaInFlight;
  mediaInFlight = new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', SMTC_PS_SCRIPT],
      { encoding: 'utf8', timeout: 2200, windowsHide: true, maxBuffer: 256 * 1024 },
      (_err, stdout) => {
        let out = { playing: false, title: '', artist: '', app: '' };
        try {
          const line = String(stdout || '').trim().split(/\r?\n/).pop() || '';
          if (line.startsWith('{')) {
            const j = JSON.parse(line);
            out = {
              playing: Boolean(j && j.playing),
              title: String((j && j.title) || '').trim().slice(0, 48),
              artist: String((j && j.artist) || '').trim().slice(0, 36),
              app: String((j && j.app) || '').trim(),
            };
          }
        } catch {}
        mediaCache = Object.assign({ ts: Date.now() }, out);
        mediaInFlight = null;
        resolve(out);
      }
    );
  });
  return mediaInFlight;
}

let rollingQuotaCache = { ts: 0, data: null };
function readLocalRollingQuotaStats(opts = {}) {
  const nowMs = typeof opts.nowMs === 'number' ? opts.nowMs : Date.now();
  const useCache = !opts.antigravityDir && !opts.force;
  if (useCache && rollingQuotaCache.data && (nowMs - rollingQuotaCache.ts) < 45000) {
    return rollingQuotaCache.data;
  }
  const agyDir = opts.antigravityDir || path.join(os.homedir(), '.gemini', 'antigravity');
  const brainDir = path.join(agyDir, 'brain');
  const FIVE_H = 5 * 3600 * 1000;
  const SEVEN_D = 7 * 24 * 3600 * 1000;
  const cut5h = nowMs - FIVE_H;
  const cut7d = nowMs - SEVEN_D;
  const todayStart = new Date(nowMs);
  todayStart.setHours(0, 0, 0, 0);
  const cutToday = todayStart.getTime();

  const win5h = { turns: 0, modelCalls: 0, activeTokensK: 0, cacheReadK: 0, oldestTurnAt: 0, nextSlotFreeAt: 0 };
  const win7d = { turns: 0, modelCalls: 0, activeTokensK: 0, cacheReadK: 0, oldestTurnAt: 0, nextSlotFreeAt: 0 };
  let todayTurns = 0;

  try {
    if (fs.existsSync(brainDir)) {
      for (const entry of fs.readdirSync(brainDir)) {
        const tp = path.join(brainDir, entry, '.system_generated', 'logs', 'transcript.jsonl');
        let st;
        try { st = fs.statSync(tp); } catch { continue; }
        if (!st.isFile() || st.mtimeMs < cut7d) continue;
        const readLen = Math.min(st.size, 524288);
        const startPos = Math.max(0, st.size - readLen);
        const fd = fs.openSync(tp, 'r');
        let txt = '';
        try {
          const buf = Buffer.alloc(readLen);
          fs.readSync(fd, buf, 0, readLen, startPos);
          txt = buf.toString('utf8');
        } finally {
          fs.closeSync(fd);
        }
        const lines = txt.split('\n');
        if (startPos > 0) lines.shift();
        for (const line of lines) {
          const t = line.trim();
          if (!t || t[0] !== '{') continue;
          let r;
          try { r = JSON.parse(t); } catch { continue; }
          const ts = r.created_at ? Date.parse(r.created_at) : 0;
          if (!ts || ts < cut7d || ts > nowMs + 60000) continue;
          const isUser = r.type === 'USER_INPUT' && r.source !== 'SYSTEM';
          const isModel = r.type === 'PLANNER_RESPONSE';
          if (!isUser && !isModel) continue;
          const inTok = Number(r.input_tokens || 0);
          const cacheTok = Number(r.cache_read_tokens || 0);
          const outTok = Number(r.output_tokens || 0);
          const actK = (inTok + outTok) / 1000;
          const cacheK = cacheTok / 1000;

          if (isUser) {
            win7d.turns++;
            if (!win7d.oldestTurnAt || ts < win7d.oldestTurnAt) win7d.oldestTurnAt = ts;
            if (ts >= cutToday) todayTurns++;
            if (ts >= cut5h) {
              win5h.turns++;
              if (!win5h.oldestTurnAt || ts < win5h.oldestTurnAt) win5h.oldestTurnAt = ts;
            }
          }
          if (isModel) {
            win7d.modelCalls++;
            win7d.activeTokensK += actK;
            win7d.cacheReadK += cacheK;
            if (ts >= cut5h) {
              win5h.modelCalls++;
              win5h.activeTokensK += actK;
              win5h.cacheReadK += cacheK;
            }
          }
        }
      }
    }
  } catch {}

  win5h.activeTokensK = Math.round(win5h.activeTokensK);
  win5h.cacheReadK = Math.round(win5h.cacheReadK);
  win5h.nextSlotFreeAt = win5h.oldestTurnAt ? (win5h.oldestTurnAt + FIVE_H) : 0;
  win7d.activeTokensK = Math.round(win7d.activeTokensK);
  win7d.cacheReadK = Math.round(win7d.cacheReadK);
  win7d.nextSlotFreeAt = win7d.oldestTurnAt ? (win7d.oldestTurnAt + SEVEN_D) : 0;

  const result = { win5h, win7d, todayTurns, updatedAt: nowMs };
  if (useCache) rollingQuotaCache = { ts: nowMs, data: result };
  return result;
}

function digestRecentConversations(opts = {}) {
  return memoryLifecycle.evaluateLifecycleMemories(opts);
}

module.exports = {
  registerWorkbenchIpc,
  readRealConversationContext,
  parseTranscriptTail,
  parseLiveTurnTrace,
  readLiveTurnTrace,
  digestRecentConversations,
  scanInstalledPlugins,
  checkWindowsMicActive,
  checkWindowsMicActiveAsync,
  parseWindowsMicRegOutput,
  checkWindowsMediaPlayingAsync,
  readLocalRollingQuotaStats,
  evaluateLifecycleMemories: memoryLifecycle.evaluateLifecycleMemories,
  applyAiCompressionResults: memoryLifecycle.applyAiCompressionResults,
  countLifecycleStats: memoryLifecycle.countLifecycleStats,
  getPermanentMemoryDir,
  loadWorkbenchState,
  saveWorkbenchState,
  syncNativeRulesFile,
  parseMemoriesFromRulesMd,
};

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

function getWorkbenchDir(getThemeRoot) {
  const root = typeof getThemeRoot === 'function' ? getThemeRoot() : '';
  const dir = root ? path.join(root, 'workbench') : path.join(os.homedir(), '.shaoou-workbench');
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  return dir;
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
    const tmp = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, filePath);
    return true;
  } catch {
    try { fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8'); return true; } catch { return false; }
  }
}

function loadWorkbenchState(getThemeRoot) {
  const dir = getWorkbenchDir(getThemeRoot);
  const st = readJsonSafe(path.join(dir, 'state.json'), {});
  return {
    workspaceDir: (typeof st.workspaceDir === 'string' && st.workspaceDir && fs.existsSync(st.workspaceDir)) ? st.workspaceDir : DEFAULT_WORKSPACE,
    recentWorkspaces: Array.isArray(st.recentWorkspaces) && st.recentWorkspaces.length ? st.recentWorkspaces : [DEFAULT_WORKSPACE],
    activePersona: typeof st.activePersona === 'string' ? st.activePersona : 'default',
    personas: Array.isArray(st.personas) && st.personas.length ? st.personas : DEFAULT_PERSONAS,
    memoryEnabled: typeof st.memoryEnabled === 'boolean' ? st.memoryEnabled : true,
    memories: Array.isArray(st.memories) ? st.memories : [
      { id: 'm1', text: '偏好原生直觉、高颜值与实用并重的桌面交互体验。', pinned: true, createdAt: new Date().toISOString() },
    ],
    rules: Array.isArray(st.rules) && st.rules.length ? st.rules : DEFAULT_RULES,
    tasks: Array.isArray(st.tasks) ? st.tasks : [],
    snippets: Array.isArray(st.snippets) && st.snippets.length ? st.snippets : DEFAULT_SNIPPETS,
    showTopHud: typeof st.showTopHud === 'boolean' ? st.showTopHud : true,
    dockPinned: typeof st.dockPinned === 'boolean' ? st.dockPinned : false,
  };
}

function syncNativeRulesFile(state) {
  try {
    fs.mkdirSync(PLUGIN_RULES_DIR, { recursive: true });
    const persona = (state.personas || []).find((p) => p.id === state.activePersona) || DEFAULT_PERSONAS[0];
    const activeRules = (state.rules || []).filter((r) => r.enabled);
    const activeMems = state.memoryEnabled ? (state.memories || []) : [];

    const lines = [
      '# ShaoOu Workbench Active Persona, Memory & Rules',
      '',
      '> Managed live by 少偶 · 霜月全能工作台 v5.0. Respect these user-configured preferences across sessions.',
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
      lines.push('## Persistent Long-Term Memory');
      const sorted = [...activeMems].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
      for (const m of sorted) {
        const tag = m.tag ? `[${m.tag}] ` : '';
        lines.push(`- ${m.pinned ? '📌 ' : ''}${tag}${m.text}`);
      }
      lines.push('');
    }
    fs.writeFileSync(path.join(PLUGIN_RULES_DIR, 'shaoou-workbench.md'), lines.join('\n'), 'utf8');
  } catch {}
}

function saveWorkbenchState(getThemeRoot, nextState) {
  const dir = getWorkbenchDir(getThemeRoot);
  const cur = loadWorkbenchState(getThemeRoot);
  const merged = Object.assign({}, cur, nextState || {});
  writeJsonSafe(path.join(dir, 'state.json'), merged);
  syncNativeRulesFile(merged);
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

  // === Export Conversation Markdown ===
  ipcMain.handle('shaoou:wb-export-md', (_e, payload) => {
    try {
      const content = String((payload && payload.content) || '').trim();
      if (!content) return { ok: false, error: '当前页面没有可导出的对话内容' };
      const st = loadState();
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

module.exports = { registerWorkbenchIpc, readRealConversationContext, parseTranscriptTail };

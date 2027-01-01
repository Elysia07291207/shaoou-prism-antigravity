'use strict';
// ============================================================================
// SHAOOU (少偶 · 霜月奇械) MAIN-PROCESS IPC HUB v4.0 (Final Architecture)
// Single flagship theme dedicated 100% to Columbina (少女) × Sandrone (木偶).
// Handles all filesystem I/O, live slides watcher, shell & dialog cleanly in
// Electron main process so sandboxed preload.js only invokes ipcRenderer.
// ============================================================================
Object.defineProperty(exports, '__esModule', { value: true });
exports.chromeColors = chromeColors;
exports.registerFatuiWindow = registerFatuiWindow;

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { ipcMain, dialog, BrowserWindow, shell, Notification, nativeImage } = require('electron');
let workbenchMain = null;
try { workbenchMain = require('./fatuiWorkbenchMain'); } catch {}

function resolveDailyScriptPath(root) {
  const candidates = [];
  if (root) candidates.push(path.join(root, 'scripts', 'daily-wallpaper-refresh.py'));
  if (process.env.SHAOOU_REPO_ROOT) {
    candidates.push(path.join(process.env.SHAOOU_REPO_ROOT, 'scripts', 'daily-wallpaper-refresh.py'));
  }
  candidates.push(path.join(os.homedir(), 'Desktop', '工作区', 'fatui-antigravity-theme', 'scripts', 'daily-wallpaper-refresh.py'));
  candidates.push(path.join(os.homedir(), 'fatui-antigravity-theme', 'scripts', 'daily-wallpaper-refresh.py'));
  return candidates.find((p) => p && fs.existsSync(p)) || '';
}

function findSteamDir(subPath) {
  const roots = [
    'C:\\Program Files (x86)\\Steam',
    'D:\\SteamLibrary',
    'E:\\SteamLibrary',
    'D:\\Steam',
    'E:\\Steam',
  ];
  for (const r of roots) {
    const full = path.join(r, subPath);
    if (fs.existsSync(full)) return full;
  }
  return path.join(roots[0], subPath);
}

const DEFAULT_WE_PROJECTS_DIR = findSteamDir('steamapps\\common\\wallpaper_engine\\projects\\myprojects');
const DEFAULT_WE_WORKSHOP_DIR = findSteamDir('steamapps\\workshop\\content\\431960');
const DEFAULT_EVERGARDEN_BAKES = path.join(os.homedir(), 'AppData', 'Local', 'Evergarden', 'bakes');

// === Evergarden-Style Zero-Copy Loopback Range Streamer (0 Base64 RAM bloat!) ===
const MEDIA_TOKEN = crypto.randomBytes(16).toString('hex');
const allowedMediaMap = new Map(); // id -> absPath
let mediaServer = null;
let mediaPort = 0;

function ensureMediaServer() {
  if (mediaServer) return;
  try {
    mediaServer = http.createServer((req, res) => {
      try {
        const u = new URL(req.url || '/', 'http://127.0.0.1');
        if (u.searchParams.get('t') !== MEDIA_TOKEN) { res.writeHead(403); res.end(); return; }
        const id = u.searchParams.get('id') || '';
        const fp = allowedMediaMap.get(id);
        if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end(); return; }
        const stat = fs.statSync(fp);
        const total = stat.size;
        const ext = path.extname(fp).toLowerCase();
        const mime = ext === '.webm' ? 'video/webm' : ext === '.mp4' ? 'video/mp4' : 'application/octet-stream';
        const range = req.headers.range;
        if (range) {
          const m = range.match(/bytes=(\d*)-(\d*)/);
          const start = m && m[1] ? parseInt(m[1], 10) : 0;
          const end = m && m[2] ? Math.min(parseInt(m[2], 10), total - 1) : Math.min(start + 2 * 1024 * 1024 - 1, total - 1);
          if (start >= total || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); res.end(); return; }
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': (end - start) + 1,
            'Content-Type': mime,
            'Cache-Control': 'no-store',
          });
          fs.createReadStream(fp, { start, end }).pipe(res);
        } else {
          res.writeHead(200, { 'Content-Length': total, 'Content-Type': mime, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
          fs.createReadStream(fp).pipe(res);
        }
      } catch {
        try { res.writeHead(500); res.end(); } catch {}
      }
    });
    mediaServer.listen(0, '127.0.0.1', () => {
      try { mediaPort = mediaServer.address().port; } catch {}
    });
    mediaServer.on('error', () => {});
  } catch {}
}

function registerMediaUrl(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return '';
  ensureMediaServer();
  if (!mediaPort) return '';
  const id = crypto.createHash('sha1').update(filePath).digest('hex').slice(0, 14);
  allowedMediaMap.set(id, filePath);
  return `http://127.0.0.1:${mediaPort}/stream?id=${id}&t=${MEDIA_TOKEN}`;
}

function scanLocalLiveVideos(root) {
  const found = [];
  const seen = new Set();
  const pushVid = (full, source) => {
    if (!full || seen.has(full) || !fs.existsSync(full)) return;
    seen.add(full);
    let sizeMb = 0;
    try { sizeMb = Math.round((fs.statSync(full).size / (1024 * 1024)) * 10) / 10; } catch {}
    found.push({ path: full, name: path.parse(full).name, ext: path.extname(full).toLowerCase(), source, sizeMb });
  };
  // 1. User-dropped videos inside shaoou-theme/assets/hero-slides
  try {
    const sd = root ? path.join(root, 'assets', 'hero-slides') : '';
    if (sd && fs.existsSync(sd)) {
      for (const f of fs.readdirSync(sd)) {
        if (/\.(mp4|webm)$/i.test(f)) pushVid(path.join(sd, f), '少偶画卷');
      }
    }
  } catch {}
  // 2. Steam Wallpaper Engine workshop & myprojects
  for (const [base, srcLabel] of [[DEFAULT_WE_PROJECTS_DIR, 'Wallpaper Engine 我的'], [DEFAULT_WE_WORKSHOP_DIR, 'Wallpaper Engine 创意工坊']]) {
    try {
      if (!fs.existsSync(base)) continue;
      for (const d of fs.readdirSync(base).slice(0, 120)) {
        const sub = path.join(base, d);
        try {
          if (!fs.statSync(sub).isDirectory()) continue;
          for (const f of fs.readdirSync(sub)) {
            if (/\.(mp4|webm)$/i.test(f)) pushVid(path.join(sub, f), srcLabel);
          }
        } catch {}
      }
    } catch {}
  }
  // 3. Evergarden bakes directory (if any mp4/webm bakes exist)
  try {
    if (fs.existsSync(DEFAULT_EVERGARDEN_BAKES)) {
      for (const f of fs.readdirSync(DEFAULT_EVERGARDEN_BAKES)) {
        if (/\.(mp4|webm)$/i.test(f)) pushVid(path.join(DEFAULT_EVERGARDEN_BAKES, f), 'Evergarden 缓存');
      }
    }
  } catch {}
  return found;
}

function getDefaultSaveDir() {
  try {
    return path.join(os.homedir(), 'Pictures', 'ShaoOu-Wallpapers');
  } catch {
    return '';
  }
}

const DEFAULT_CFG = {
  colorMode: 'auto',         // 'auto' | 'dark' | 'light'
  glassStyle: 'liquid',      // 'liquid' | 'frosted' | 'solid'
  wallpaperOpacity: 0.92,
  wallpaperScrim: 0.20,
  wallpaperBlur: 0,
  glassBlur: 12,
  showAvatars: true,         // 聊天双方角色头像徽章（AI=少女 / 用户=木偶）
  showHeroBanner: true,      // 首页双人茶会画卷卡片
  heroRotate: true,          // 首页画卷自动轮播
  heroIntervalSec: 12,       // 轮播间隔秒数（5–60）
  wallpaperSyncHero: true,   // 主背景壁纸随画卷联动切换（默认开启，对话界面也能看到画师美图）
  focusMode: false,          // 专注护眼模式（Ctrl+Shift+M 一键切换）
  showOrnamentFx: true,      // 月相命座环 & 联动发条钥匙
  showParticles: true,       // 羽瓣 / 冰晶 / 金尘微粒
  showComposerPets: true,    // 输入框右上角活体双人 Q 版桌宠 + ABC 建议选项卡
  petAutoSend: true,         // 点击桌宠建议选项卡时直接发送（关闭则仅填入输入框）
  showStudioButton: true,    // 右下角「✦ 少偶」微调按钮
  showQuotes: false,         // 是否启动时弹出茶会台词（默认安静不打扰）
  customWallpaper: '',
  customHero: '',
  wallpaperSaveDir: '',      // 收藏壁纸保存目录（留空则默认 图片\ShaoOu-Wallpapers）
  syncWallpaperEngine: true, // 收藏时同步导入本机 Wallpaper Engine 我的壁纸库
  livingMotion: false,       // 默认关闭放大微推镜以保持 2K/4K 极致锐利与 0 闪烁（可在控制中心按需开启）
  liveVideoEnabled: false,   // 启用 Evergarden 式零拷贝流式动态视频壁纸 (MP4/WebM)
  liveVideoPath: '',         // 当前选中的动态壁纸视频路径
  enableDesktopNotifications: true, // 窗口失焦/后台时弹出 Windows 系统级桌面通知栏
  notifyDnd: false,          // 通知免打扰模式 (DND)
  enableAcousticFx: true,    // 零体积 Web Audio 霜月奇械微交互音效（发条/风铃/八音盒）
  enableCodeFold: true,      // 超长代码块智能折叠与快捷复制条
  enableStartupSplash: true, // 原神大活动风实画开屏
  enable3dDepth: true,       // 5 层 3D 立体纵深视差引擎（霜羽 × 枫丹黄铜星仪）
  enableBuiltInMemory: false,   // 默认关闭主题内置记忆（兼容 agy-soul 等外部记忆插件，可在调音台按需开启）
  enableBuiltInPersonas: false, // 默认关闭主题内置角色/决策模式（兼容 agy-soul 角色卡，可在调音台按需开启）
  activePackName: '少偶 · 霜月奇械',
};

const CHROME_PALETTE = {
  darkBg: '#0D1224',
  darkFg: '#F2F4FA',
  warmBg: '#171519',
  warmFg: '#F3EFEA',
  lightBg: '#F7F4EE',
  lightFg: '#242838',
};

const dataUriCache = new Map();
const trackedContents = new Set();
let ipcRegistered = false;
let watcherStarted = false;
let writingSelf = false;

function getThemeRoot() {
  const candidates = [];
  try {
    if (process.resourcesPath) candidates.push(path.join(process.resourcesPath, 'shaoou-theme'));
    if (process.resourcesPath) candidates.push(path.join(process.resourcesPath, 'fatui-theme'));
  } catch {}
  try {
    if (process.env && process.env.LOCALAPPDATA) {
      candidates.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'resources', 'shaoou-theme'));
      candidates.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'resources', 'fatui-theme'));
    }
  } catch {}
  for (const c of candidates) {
    try { if (c && fs.existsSync(c)) return c; } catch {}
  }
  return candidates[0] || '';
}

function readConfig() {
  const cfg = Object.assign({}, DEFAULT_CFG);
  try {
    const root = getThemeRoot();
    if (!root) return cfg;
    const cfgPath = path.join(root, 'config.json');
    if (!fs.existsSync(cfgPath)) return cfg;
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (raw.colorMode === 'dark' || raw.colorMode === 'warm' || raw.colorMode === 'light' || raw.colorMode === 'auto') cfg.colorMode = raw.colorMode;
    if (raw.glassStyle === 'liquid' || raw.glassStyle === 'frosted' || raw.glassStyle === 'solid') cfg.glassStyle = raw.glassStyle;
    if (typeof raw.wallpaperOpacity === 'number') cfg.wallpaperOpacity = Math.min(1, Math.max(0, raw.wallpaperOpacity));
    if (typeof raw.wallpaperScrim === 'number') cfg.wallpaperScrim = Math.min(0.92, Math.max(0.05, raw.wallpaperScrim));
    if (typeof raw.wallpaperBlur === 'number') cfg.wallpaperBlur = Math.min(30, Math.max(0, raw.wallpaperBlur));
    if (typeof raw.glassBlur === 'number') cfg.glassBlur = Math.min(32, Math.max(0, raw.glassBlur));
    if (typeof raw.showAvatars === 'boolean') cfg.showAvatars = raw.showAvatars;
    if (typeof raw.showHeroBanner === 'boolean') cfg.showHeroBanner = raw.showHeroBanner;
    if (typeof raw.heroRotate === 'boolean') cfg.heroRotate = raw.heroRotate;
    if (typeof raw.heroIntervalSec === 'number') cfg.heroIntervalSec = Math.min(60, Math.max(5, Math.round(raw.heroIntervalSec)));
    if (typeof raw.wallpaperSyncHero === 'boolean') cfg.wallpaperSyncHero = raw.wallpaperSyncHero;
    if (typeof raw.focusMode === 'boolean') cfg.focusMode = raw.focusMode;
    if (typeof raw.showOrnamentFx === 'boolean') cfg.showOrnamentFx = raw.showOrnamentFx;
    if (typeof raw.showParticles === 'boolean') cfg.showParticles = raw.showParticles;
    if (typeof raw.showComposerPets === 'boolean') cfg.showComposerPets = raw.showComposerPets;
    if (typeof raw.petAutoSend === 'boolean') cfg.petAutoSend = raw.petAutoSend;
    if (typeof raw.showStudioButton === 'boolean') cfg.showStudioButton = raw.showStudioButton;
    if (typeof raw.showQuotes === 'boolean') cfg.showQuotes = raw.showQuotes;
    if (typeof raw.customWallpaper === 'string') cfg.customWallpaper = raw.customWallpaper.trim();
    if (typeof raw.customHero === 'string') cfg.customHero = raw.customHero.trim();
    if (typeof raw.wallpaperSaveDir === 'string') cfg.wallpaperSaveDir = raw.wallpaperSaveDir.trim();
    if (typeof raw.syncWallpaperEngine === 'boolean') cfg.syncWallpaperEngine = raw.syncWallpaperEngine;
    if (typeof raw.livingMotion === 'boolean') cfg.livingMotion = raw.livingMotion;
    if (typeof raw.liveVideoEnabled === 'boolean') cfg.liveVideoEnabled = raw.liveVideoEnabled;
    if (typeof raw.enableDesktopNotifications === 'boolean') cfg.enableDesktopNotifications = raw.enableDesktopNotifications;
    if (typeof raw.notifyDnd === 'boolean') cfg.notifyDnd = raw.notifyDnd;
    if (typeof raw.enableAcousticFx === 'boolean') cfg.enableAcousticFx = raw.enableAcousticFx;
    if (typeof raw.enableCodeFold === 'boolean') cfg.enableCodeFold = raw.enableCodeFold;
    if (typeof raw.enableStartupSplash === 'boolean') cfg.enableStartupSplash = raw.enableStartupSplash;
    if (typeof raw.enable3dDepth === 'boolean') cfg.enable3dDepth = raw.enable3dDepth;
    if (typeof raw.enableBuiltInMemory === 'boolean') cfg.enableBuiltInMemory = raw.enableBuiltInMemory;
    if (typeof raw.enableBuiltInPersonas === 'boolean') cfg.enableBuiltInPersonas = raw.enableBuiltInPersonas;
    if (typeof raw.activePackName === 'string' && raw.activePackName.trim()) cfg.activePackName = raw.activePackName.trim().slice(0, 48);
    if (typeof raw.liveVideoPath === 'string') cfg.liveVideoPath = raw.liveVideoPath.trim();
  } catch {}
  return cfg;
}

function saveConfig(nextCfg) {
  try {
    const root = getThemeRoot();
    if (!root) return false;
    fs.mkdirSync(root, { recursive: true });
    const cfgPath = path.join(root, 'config.json');
    const merged = Object.assign({}, readConfig(), nextCfg || {});
    writingSelf = true;
    fs.writeFileSync(cfgPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    setTimeout(() => { writingSelf = false; }, 350);
    return true;
  } catch {
    writingSelf = false;
    return false;
  }
}

function readFileDataUri(filePath) {
  if (!filePath) return '';
  try {
    if (!fs.existsSync(filePath)) return '';
    const st = fs.statSync(filePath);
    const hit = dataUriCache.get(filePath);
    if (hit && hit.mtime === st.mtimeMs && hit.size === st.size) return hit.uri;
    const ext = path.extname(filePath).toLowerCase();
    const mime = ext === '.png' ? 'image/png'
      : ext === '.webp' ? 'image/webp'
      : ext === '.svg' ? 'image/svg+xml'
      : ext === '.gif' ? 'image/gif'
      : 'image/jpeg';
    const uri = `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
    if (dataUriCache.size > 32) {
      const oldestKey = dataUriCache.keys().next().value;
      if (oldestKey) dataUriCache.delete(oldestKey);
    }
    dataUriCache.set(filePath, { mtime: st.mtimeMs, size: st.size, uri });
    return uri;
  } catch {
    return '';
  }
}

function resolveAsset(root, baseName) {
  if (!root) return '';
  const dir = path.join(root, 'assets');
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const p = path.join(dir, baseName + ext);
    if (fs.existsSync(p)) return readFileDataUri(p);
  }
  return '';
}

function buildBundle() {
  const root = getThemeRoot();
  const cfg = readConfig();
  let userCss = '';
  try {
    const up = root ? path.join(root, 'user-override.css') : '';
    if (up && fs.existsSync(up)) userCss = fs.readFileSync(up, 'utf8');
  } catch {}

  let customUri = '';
  if (cfg.customWallpaper) {
    const cp = path.isAbsolute(cfg.customWallpaper) ? cfg.customWallpaper : path.join(root, cfg.customWallpaper);
    customUri = readFileDataUri(cp);
  }
  let customHeroUri = '';
  if (cfg.customHero) {
    const hp = path.isAbsolute(cfg.customHero) ? cfg.customHero : path.join(root, cfg.customHero);
    customHeroUri = readFileDataUri(hp);
  }

  // Load curated rotating hero-slides gallery (plus any extra image user drops in!)
  const heroSlides = [];
  if (root) {
    const slidesDir = path.join(root, 'assets', 'hero-slides');
    if (fs.existsSync(slidesDir)) {
      let metaList = [];
      const metaPath = path.join(slidesDir, 'slides.json');
      if (fs.existsSync(metaPath)) {
        try { metaList = JSON.parse(fs.readFileSync(metaPath, 'utf8')); } catch {}
      }
      const metaByFile = new Map((Array.isArray(metaList) ? metaList : []).map((m) => [m.file, m]));
      const exts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
      const files = fs.readdirSync(slidesDir)
        .filter((f) => exts.has(path.extname(f).toLowerCase()))
        .sort();
      for (const f of files) {
        const uri = readFileDataUri(path.join(slidesDir, f));
        if (!uri) continue;
        const m = metaByFile.get(f) || {};
        heroSlides.push({
          id: f,
          uri,
          caption: typeof m.caption === 'string' && m.caption ? m.caption : `「${path.parse(f).name}」`,
          position: typeof m.position === 'string' && m.position ? m.position : 'center 22%',
          glow: typeof m.glow === 'string' && m.glow ? m.glow : 'rgba(236, 128, 168, 0.30)',
          border: typeof m.border === 'string' && m.border ? m.border : '#DFC289',
        });
      }
    }
  }
  const fallbackHero = resolveAsset(root, 'hero');
  if (heroSlides.length === 0 && fallbackHero) {
    heroSlides.push({ id: 'hero', uri: fallbackHero, caption: '「冬日列车与茶点」', position: 'center 18%', glow: 'rgba(223, 176, 128, 0.34)', border: '#DFC289' });
  }
  if (customHeroUri) {
    heroSlides.unshift({ id: 'custom', uri: customHeroUri, caption: '「自定义画卷」', position: 'center 22%', glow: 'rgba(236, 128, 168, 0.34)', border: '#DFC289' });
  }

  let liveVideoUrl = '';
  if (cfg.liveVideoEnabled && cfg.liveVideoPath && fs.existsSync(cfg.liveVideoPath)) {
    liveVideoUrl = registerMediaUrl(cfg.liveVideoPath);
  }

  return {
    cfg,
    userCss,
    assets: {
      wallpaper: customUri || resolveAsset(root, 'wallpaper'),
      hasCustomWallpaper: Boolean(customUri),
      liveVideoUrl,
      liveVideoName: cfg.liveVideoPath ? path.parse(cfg.liveVideoPath).name : '',
      hero: customHeroUri || (heroSlides[0] ? heroSlides[0].uri : fallbackHero),
      hasCustomHero: Boolean(customHeroUri),
      heroSlides,
      avatarColumbina: resolveAsset(root, 'avatar-columbina'),
      avatarSandrone: resolveAsset(root, 'avatar-sandrone'),
      islandAnim: {
        idle: root ? readFileDataUri(path.join(root, 'assets', 'island-anim', 'idle.webp')) : '',
        work: root ? readFileDataUri(path.join(root, 'assets', 'island-anim', 'work.webp')) : '',
        think: root ? readFileDataUri(path.join(root, 'assets', 'island-anim', 'think.webp')) : '',
        done: root ? readFileDataUri(path.join(root, 'assets', 'island-anim', 'done.webp')) : '',
      },
      petColWink: resolveAsset(root, 'pet-col-wink'),
      petColYummy: resolveAsset(root, 'pet-col-yummy'),
      petSanIdle: resolveAsset(root, 'pet-san-idle'),
      petSanFluster: resolveAsset(root, 'pet-san-fluster'),
      petSanPoked: resolveAsset(root, 'pet-san-poked'),
      petSanIdea: resolveAsset(root, 'pet-san-idea'),
      spotlightColumbina: resolveAsset(root, 'spotlight-columbina'),
      spotlightSandrone: resolveAsset(root, 'spotlight-sandrone'),
    },
  };
}

function broadcastBundle() {
  try {
    const bundle = buildBundle();
    for (const wc of Array.from(trackedContents)) {
      try {
        if (!wc || (wc.isDestroyed && wc.isDestroyed())) {
          trackedContents.delete(wc);
          continue;
        }
        wc.send('shaoou:bundle-updated', bundle);
      } catch {
        trackedContents.delete(wc);
      }
    }
  } catch {}
}

function ensureIpcAndWatcher() {
  ensureMediaServer();
  if (!ipcRegistered && ipcMain && typeof ipcMain.handle === 'function') {
    ipcRegistered = true;
    try {
      if (workbenchMain && typeof workbenchMain.registerWorkbenchIpc === 'function') {
        workbenchMain.registerWorkbenchIpc(getThemeRoot);
      }
      ipcMain.handle('shaoou:get-bundle', () => buildBundle());
      ipcMain.handle('shaoou:save-config', (_event, nextCfg) => {
        saveConfig(nextCfg);
        const bundle = buildBundle();
        broadcastBundle();
        return bundle;
      });
      ipcMain.handle('shaoou:pick-wallpaper', async (event) => {
        try {
          const win = BrowserWindow.fromWebContents(event.sender) || undefined;
          const res = await dialog.showOpenDialog(win, {
            title: '选择自定义「少偶」壁纸图片',
            properties: ['openFile'],
            filters: [{ name: '图片文件', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
          });
          if (res.canceled || !res.filePaths || !res.filePaths[0]) {
            return { canceled: true };
          }
          saveConfig({ customWallpaper: res.filePaths[0] });
          const bundle = buildBundle();
          broadcastBundle();
          return { canceled: false, bundle };
        } catch (err) {
          return { canceled: true, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:reset-wallpaper', () => {
        saveConfig({ customWallpaper: '' });
        const bundle = buildBundle();
        broadcastBundle();
        return bundle;
      });
      ipcMain.handle('shaoou:pick-hero', async (event) => {
        try {
          const win = BrowserWindow.fromWebContents(event.sender) || undefined;
          const res = await dialog.showOpenDialog(win, {
            title: '选择首页「少偶」画卷图片',
            properties: ['openFile'],
            filters: [{ name: '图片文件', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
          });
          if (res.canceled || !res.filePaths || !res.filePaths[0]) {
            return { canceled: true };
          }
          saveConfig({ customHero: res.filePaths[0] });
          const bundle = buildBundle();
          broadcastBundle();
          return { canceled: false, bundle };
        } catch (err) {
          return { canceled: true, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:reset-hero', () => {
        saveConfig({ customHero: '' });
        const bundle = buildBundle();
        broadcastBundle();
        return bundle;
      });
      ipcMain.handle('shaoou:open-slides-dir', async () => {
        try {
          const root = getThemeRoot();
          if (!root) return { ok: false };
          const slidesDir = path.join(root, 'assets', 'hero-slides');
          fs.mkdirSync(slidesDir, { recursive: true });
          const errMsg = await shell.openPath(slidesDir);
          return { ok: !errMsg, path: slidesDir, error: errMsg || '' };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:refresh-daily-slides', () => {
        return new Promise((resolve) => {
          try {
            const scriptPath = resolveDailyScriptPath(getThemeRoot());
            if (!scriptPath) {
              resolve({ ok: false, error: '未找到每日抓取脚本 daily-wallpaper-refresh.py' });
              return;
            }
            execFile('python', [scriptPath], { windowsHide: true, timeout: 60000 }, (err, stdout, stderr) => {
              if (err) {
                resolve({ ok: false, error: String(stderr || stdout || err.message || err).slice(0, 240) });
                return;
              }
              dataUriCache.clear();
              const bundle = buildBundle();
              broadcastBundle();
              const count = (bundle.assets && Array.isArray(bundle.assets.heroSlides)) ? bundle.assets.heroSlides.length : 0;
              resolve({ ok: true, count, bundle });
            });
          } catch (err) {
            resolve({ ok: false, error: String(err && err.message || err) });
          }
        });
      });
      ipcMain.handle('shaoou:save-current-slide', (_event, payload) => {
        try {
          const root = getThemeRoot();
          const cfg = readConfig();
          const saveDir = cfg.wallpaperSaveDir || getDefaultSaveDir();
          if (!root || !saveDir) return { ok: false, error: '无法定位保存目录' };

          const slideId = payload && typeof payload.id === 'string' ? payload.id : '';
          const caption = payload && typeof payload.caption === 'string' ? payload.caption : '少偶壁纸';
          let srcPath = '';
          if (slideId === 'custom' && cfg.customHero) {
            srcPath = path.isAbsolute(cfg.customHero) ? cfg.customHero : path.join(root, cfg.customHero);
          } else if (slideId) {
            const candidate = path.join(root, 'assets', 'hero-slides', path.basename(slideId));
            if (fs.existsSync(candidate)) srcPath = candidate;
          }
          if (!srcPath || !fs.existsSync(srcPath)) {
            const fallback = path.join(root, 'assets', 'wallpaper.jpg');
            if (fs.existsSync(fallback)) srcPath = fallback;
          }
          if (!srcPath || !fs.existsSync(srcPath)) {
            return { ok: false, error: '未找到当前壁纸源文件' };
          }

          fs.mkdirSync(saveDir, { recursive: true });
          const ext = path.extname(srcPath) || '.jpg';
          const cleanCap = caption.replace(/[<>:"/\\|?*「」·\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'ShaoOu';
          const stem = path.parse(srcPath).name.replace(/^0\d_/, '');
          const fileName = `ShaoOu_${cleanCap}_${stem}${ext}`;
          const savedPath = path.join(saveDir, fileName);
          fs.copyFileSync(srcPath, savedPath);

          // Also import into Steam Wallpaper Engine myprojects if installed & enabled!
          let weExported = false;
          let weDir = '';
          if (cfg.syncWallpaperEngine && fs.existsSync(DEFAULT_WE_PROJECTS_DIR)) {
            try {
              const projName = `ShaoOu_${stem}`.replace(/[<>:"/\\|?*\s]+/g, '_');
              weDir = path.join(DEFAULT_WE_PROJECTS_DIR, projName);
              fs.mkdirSync(weDir, { recursive: true });
              const weImgName = `wallpaper${ext}`;
              fs.copyFileSync(srcPath, path.join(weDir, weImgName));
              fs.copyFileSync(srcPath, path.join(weDir, 'preview.jpg'));
              const projJson = {
                file: weImgName,
                general: { properties: {} },
                preview: 'preview.jpg',
                tags: ['Anime', 'Genshin Impact'],
                title: `少偶 ${caption}`,
                type: 'image',
              };
              fs.writeFileSync(path.join(weDir, 'project.json'), JSON.stringify(projJson, null, 2) + '\n', 'utf8');
              weExported = true;
            } catch {}
          }

          return { ok: true, savedPath, fileName, weExported, weDir };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:pick-save-dir', async (event) => {
        try {
          const win = BrowserWindow.fromWebContents(event.sender) || undefined;
          const res = await dialog.showOpenDialog(win, {
            title: '选择收藏壁纸的保存目录（可指向你的壁纸下载器目录）',
            properties: ['openDirectory', 'createDirectory'],
          });
          if (res.canceled || !res.filePaths || !res.filePaths[0]) {
            return { canceled: true };
          }
          saveConfig({ wallpaperSaveDir: res.filePaths[0] });
          const bundle = buildBundle();
          broadcastBundle();
          return { canceled: false, dir: res.filePaths[0], bundle };
        } catch (err) {
          return { canceled: true, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:open-save-dir', async () => {
        try {
          const cfg = readConfig();
          const saveDir = cfg.wallpaperSaveDir || getDefaultSaveDir();
          if (!saveDir) return { ok: false };
          fs.mkdirSync(saveDir, { recursive: true });
          const errMsg = await shell.openPath(saveDir);
          return { ok: !errMsg, path: saveDir, error: errMsg || '' };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:list-live-videos', () => {
        try {
          ensureMediaServer();
          return { ok: true, items: scanLocalLiveVideos(getThemeRoot()) };
        } catch (err) {
          return { ok: false, items: [], error: String(err && err.message || err) };
        }
      });
      // === Windows Native System Notification Center Bridge (shaoou:notify-system) ===
      ipcMain.handle('shaoou:notify-system', (event, payload) => {
        try {
          const cfg = readConfig();
          const force = Boolean(payload && payload.force);
          if (!force && (!cfg.enableDesktopNotifications || cfg.notifyDnd)) {
            return { ok: true, skipped: 'disabled' };
          }
          const win = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getAllWindows()[0];
          const focused = Boolean(win && !win.isDestroyed() && win.isFocused() && !win.isMinimized());
          if (!force && focused) {
            return { ok: true, skipped: 'focused' };
          }
          if (!Notification || !Notification.isSupported()) {
            return { ok: false, error: 'OS Notification unsupported' };
          }
          const title = String((payload && payload.title) || '✦ 少偶 · 霜月星讯').slice(0, 96);
          const body = String((payload && payload.body) || '你的任务有新进展，点击立即返回查看。').slice(0, 220);
          const convTitle = String((payload && payload.convTitle) || '');
          const root = getThemeRoot();
          let iconImg;
          try {
            const iconPath = root ? path.join(root, 'assets', 'avatar-columbina.jpg') : '';
            if (iconPath && fs.existsSync(iconPath)) {
              const ni = nativeImage.createFromPath(iconPath);
              if (ni && !ni.isEmpty()) iconImg = ni;
            }
          } catch {}
          const n = new Notification({
            title,
            body,
            icon: iconImg,
            silent: payload && typeof payload.silent === 'boolean' ? payload.silent : !force,
            urgency: payload && payload.urgent ? 'critical' : 'normal',
          });
          n.on('click', () => {
            try {
              if (win && !win.isDestroyed()) {
                if (win.isMinimized()) win.restore();
                win.show();
                win.focus();
                win.flashFrame(false);
              }
              if (event.sender && !event.sender.isDestroyed()) {
                event.sender.send('shaoou:notify-clicked', { convTitle });
              }
            } catch {}
          });
          n.show();
          if (win && !win.isDestroyed() && !focused) {
            try { win.flashFrame(true); } catch {}
          }
          return { ok: true, shown: true };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:clear-flash', (event) => {
        try {
          const win = BrowserWindow.fromWebContents(event.sender);
          if (win && !win.isDestroyed()) win.flashFrame(false);
          return { ok: true };
        } catch {
          return { ok: false };
        }
      });
      // === Open Character Theme Pack Protocol (theme-pack.json Export / Import) ===
      ipcMain.handle('shaoou:export-theme-pack', async (event) => {
        try {
          const root = getThemeRoot();
          if (!root) return { ok: false, error: '未找到主题资源目录' };
          const win = BrowserWindow.fromWebContents(event.sender) || undefined;
          const res = await dialog.showOpenDialog(win, {
            title: '选择导出「角色皮肤包 (theme-pack.json)」的目标文件夹',
            properties: ['openDirectory', 'createDirectory'],
          });
          if (res.canceled || !res.filePaths || !res.filePaths[0]) return { canceled: true };
          const cfg = readConfig();
          const outDir = path.join(res.filePaths[0], `shaoou-prism-pack-${Date.now().toString(36)}`);
          fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
          const srcAssets = path.join(root, 'assets');
          if (fs.existsSync(srcAssets)) fs.cpSync(srcAssets, path.join(outDir, 'assets'), { recursive: true });
          const manifest = {
            schema: 'shaoou-prism-pack/1',
            id: `pack-${Date.now().toString(36)}`,
            name: cfg.activePackName || '少偶 · 霜月奇械',
            version: '9.2.0',
            exportedAt: new Date().toISOString(),
            palette: { ice: '#8FD9F7', rose: '#EE82AB', gold: '#E2C48A', darkBg: '#0D1224' },
            assets: {
              heroSlidesDir: 'assets/hero-slides',
              islandAnim: {
                idle: 'assets/island-anim/idle.webp',
                work: 'assets/island-anim/work.webp',
                think: 'assets/island-anim/think.webp',
                done: 'assets/island-anim/done.webp',
              },
              avatars: { ai: 'assets/avatar-columbina.jpg', user: 'assets/avatar-sandrone.jpg' },
            },
          };
          fs.writeFileSync(path.join(outDir, 'theme-pack.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
          return { ok: true, dir: outDir };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:import-theme-pack', async (event) => {
        try {
          const root = getThemeRoot();
          if (!root) return { ok: false, error: '未找到主题资源目录' };
          const win = BrowserWindow.fromWebContents(event.sender) || undefined;
          const res = await dialog.showOpenDialog(win, {
            title: '选择包含 theme-pack.json 的角色皮肤包目录',
            properties: ['openDirectory'],
          });
          if (res.canceled || !res.filePaths || !res.filePaths[0]) return { canceled: true };
          const packDir = res.filePaths[0];
          const manifestPath = path.join(packDir, 'theme-pack.json');
          if (!fs.existsSync(manifestPath)) {
            return { ok: false, error: '该目录中未找到 theme-pack.json 清单文件' };
          }
          const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
          if (!manifest || manifest.schema !== 'shaoou-prism-pack/1') {
            return { ok: false, error: 'theme-pack.json schema 不匹配（需为 shaoou-prism-pack/1）' };
          }
          const srcAssets = path.join(packDir, 'assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, path.join(root, 'assets'), { recursive: true });
          }
          const packName = String(manifest.name || manifest.id || '自定义皮肤包').slice(0, 48);
          saveConfig({ activePackName: packName });
          dataUriCache.clear();
          const bundle = buildBundle();
          broadcastBundle();
          return { ok: true, name: packName, bundle };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:pick-live-video', async (event) => {
        try {
          const win = BrowserWindow.fromWebContents(event.sender) || undefined;
          const res = await dialog.showOpenDialog(win, {
            title: '选择动态视频壁纸（MP4 / WebM，Evergarden 零拷贝流式播放）',
            properties: ['openFile'],
            filters: [{ name: '动态壁纸视频', extensions: ['mp4', 'webm'] }],
          });
          if (res.canceled || !res.filePaths || !res.filePaths[0]) return { canceled: true };
          ensureMediaServer();
          saveConfig({ liveVideoPath: res.filePaths[0], liveVideoEnabled: true });
          const bundle = buildBundle();
          broadcastBundle();
          return { canceled: false, bundle };
        } catch (err) {
          return { canceled: true, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:set-live-video', (_event, payload) => {
        try {
          ensureMediaServer();
          const patch = {};
          if (payload && typeof payload.path === 'string') patch.liveVideoPath = payload.path;
          if (payload && typeof payload.enabled === 'boolean') patch.liveVideoEnabled = payload.enabled;
          saveConfig(patch);
          const bundle = buildBundle();
          broadcastBundle();
          return { ok: true, bundle };
        } catch (err) {
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle('shaoou:report-status', (_event, statusObj) => {
        try {
          const root = getThemeRoot();
          if (root && fs.existsSync(root)) {
            fs.writeFileSync(
              path.join(root, 'runtime-status.json'),
              JSON.stringify(statusObj || {}, null, 2) + '\n',
              'utf8'
            );
          }
        } catch {}
        return true;
      });
    } catch {}
  }

  if (!watcherStarted) {
    watcherStarted = true;
    try {
      const root = getThemeRoot();
      if (root && fs.existsSync(root)) {
        let timer = null;
        const w = fs.watch(root, { recursive: false }, (_e, fn) => {
          if (writingSelf || !fn) return;
          if (fn === 'config.json' || fn === 'user-override.css') {
            clearTimeout(timer);
            timer = setTimeout(broadcastBundle, 180);
          }
        });
        w.on('error', () => {});

        // Live-watch hero-slides directory so dropping new images hot-reloads the carousel!
        const slidesDir = path.join(root, 'assets', 'hero-slides');
        fs.mkdirSync(slidesDir, { recursive: true });
        let slidesTimer = null;
        const sw = fs.watch(slidesDir, { recursive: false }, () => {
          clearTimeout(slidesTimer);
          slidesTimer = setTimeout(broadcastBundle, 320);
        });
        sw.on('error', () => {});
      }
    } catch {}
  }
}

function chromeColors(isLight) {
  try {
    const cfg = readConfig();
    if (cfg.colorMode === 'warm') return { background: CHROME_PALETTE.warmBg, foreground: CHROME_PALETTE.warmFg };
    if (cfg.colorMode === 'light') return { background: CHROME_PALETTE.lightBg, foreground: CHROME_PALETTE.lightFg };
    if (cfg.colorMode === 'dark') return { background: CHROME_PALETTE.darkBg, foreground: CHROME_PALETTE.darkFg };
    return isLight
      ? { background: CHROME_PALETTE.lightBg, foreground: CHROME_PALETTE.lightFg }
      : { background: CHROME_PALETTE.darkBg, foreground: CHROME_PALETTE.darkFg };
  } catch {
    return null;
  }
}

function registerFatuiWindow(hubContents) {
  try {
    ensureMediaServer();
    ensureIpcAndWatcher();
    if (hubContents && typeof hubContents.send === 'function') {
      trackedContents.add(hubContents);
      hubContents.once?.('destroyed', () => { trackedContents.delete(hubContents); });
      try {
        const win = BrowserWindow.fromWebContents(hubContents);
        const root = getThemeRoot();
        const customIco = root ? path.join(root, 'assets', 'app-icon.ico') : '';
        if (win && customIco && fs.existsSync(customIco) && typeof win.setIcon === 'function') {
          win.setIcon(customIco);
        }
      } catch {}
    }
  } catch {}
}

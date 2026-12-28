/* ============================================================================
 * 少偶 · 霜月奇械 (ShaoOu: Frost-Moon × Clockwork) — Flagship UI Engine v4.0
 * Dedicated 100% to Genshin Impact Columbina (少女·哥伦比娅) × Sandrone (木偶·桑多涅).
 * Sandboxed Electron preload engine — zero Node.js imports, pure ipcRenderer.
 *
 * Modules:
 *   1. 3-Tier Design Tokens & Full-UI CSS System (Dark 霜月夜宴 / Light 白昼茶室)
 *   2. Dual-Layer GPU Crossfade Wallpaper & Optimized Ambient FX
 *   3. Home Gallery Card (Dynamic Glow + Progress Bar) & Landmark Enhancer
 *   4. Living Duo Companion Engine (6 Official Expressions, Squash/Stretch,
 *      Patrol, Cursor Gaze, Typing Companion, Time-of-Day Care, 7 Multi-Beat Skits)
 *   5. Smart A/B/C + 其他答案 Quick-Reply Popover
 *   6. Tabbed Shadow DOM Studio Panel v4.0 & Live Clockwork Status Chip
 * ============================================================================ */
(function initShaoOuThemeV4() {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.self !== window.top) return;
    if (window.__shaoOuV3Loaded || window.__shaoOuV4Loaded) return;
    window.__shaoOuV3Loaded = true;
    window.__shaoOuV4Loaded = true;

    const ipc = (typeof electron_1 !== 'undefined' && electron_1 && electron_1.ipcRenderer)
      ? electron_1.ipcRenderer
      : (typeof require === 'function' ? require('electron').ipcRenderer : null);
    if (!ipc || typeof ipc.invoke !== 'function') return;

    const DEFAULT_CFG = {
      colorMode: 'auto',
      glassStyle: 'liquid',
      wallpaperOpacity: 0.92,
      wallpaperScrim: 0.20,
      wallpaperBlur: 0,
      glassBlur: 12,
      showAvatars: true,
      showHeroBanner: true,
      heroRotate: true,
      heroIntervalSec: 12,
      wallpaperSyncHero: true,
      focusMode: false,
      showOrnamentFx: true,
      showParticles: true,
      showComposerPets: true,
      petAutoSend: true,
      showStudioButton: true,
      showQuotes: false,
      customWallpaper: '',
      customHero: '',
      wallpaperSaveDir: '',
      syncWallpaperEngine: true,
      livingMotion: false,
      liveVideoEnabled: false,
      liveVideoPath: '',
    };

    const QUOTES = [
      { speaker: '桑多涅 × 哥伦比娅', text: '「哥伦比娅你别老凑过来吹气，我背后发条都要超速了！」「呵呵~ 齿轮转起来的声音很好听嘛♪」' },
      { speaker: 'III · 哥伦比娅', text: '……♪ 霜月升起来了呢。写累了的话，先喝一口温热的红茶吧。' },
      { speaker: 'VII · 桑多涅', text: '哼，发条转这么快才不是因为紧张……只是这段架构设计得还算像样罢了！' },
      { speaker: '桑多涅 × 哥伦比娅', text: '「普隆尼亚，去把这组文件整理归档。」「顺便在封皮上别一根白羽吧♪」' },
      { speaker: 'III · 哥伦比娅', text: '闭上眼也能听见逻辑在月光里流淌——别担心，我会陪着你的。' },
      { speaker: 'VII · 桑多涅', text: '每一个齿轮咬合都必须分毫不差！……嗯，这次校验通过得不错。' },
    ];

    const SVG_CREST = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" xmlns="http://www.w3.org/2000/svg" class="so-custom-svg">
      <polygon points="12,1.5 22.5,12 12,22.5 1.5,12" stroke="currentColor" stroke-width="1.35" fill="rgba(223,194,137,0.12)"/>
      <path d="M11 6.5 A5.5 5.5 0 1 0 11 17.5 A4 5.5 0 1 1 11 6.5 Z" fill="#F2DCE8"/>
      <circle cx="15.2" cy="12" r="2.6" stroke="#DFC289" stroke-width="1.35"/>
      <path d="M12 8.2 L12.8 11.2 L15.8 12 L12.8 12.8 L12 15.8 L11.2 12.8 L8.2 12 L11.2 11.2 Z" fill="#FFFFFF" opacity="0.92"/>
    </svg>`;

    const SVG_STAR_PLUS = `<svg viewBox="0 0 20 20" width="14" height="14" fill="none" xmlns="http://www.w3.org/2000/svg" class="so-custom-svg">
      <path d="M10 1.8 L11.9 8.1 L18.2 10 L11.9 11.9 L10 18.2 L8.1 11.9 L1.8 10 L8.1 8.1 Z" fill="currentColor" opacity="0.95"/>
      <circle cx="10" cy="10" r="1.6" fill="#0D1224"/>
    </svg>`;

    const SVG_MINI_GEAR = `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" xmlns="http://www.w3.org/2000/svg" class="so-custom-svg so-spin-slow">
      <circle cx="10" cy="10" r="4.6" stroke="currentColor" stroke-width="1.5"/>
      <path d="M10 1.8v2.2M10 16v2.2M1.8 10H4M16 10h2.2M4.2 4.2l1.6 1.6M14.2 14.2l1.6 1.6M15.8 4.2l-1.6 1.6M5.8 14.2l-1.6 1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`;

    const URI_CORNER_GOLD = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M1 16V4Q1 1 4 1h12' stroke='%23DFC289' stroke-width='1.45' stroke-opacity='0.88'/%3E%3Cpolygon points='5,2 8,5 5,8 2,5' fill='%23F4DFB2' fill-opacity='0.9'/%3E%3C/svg%3E")`;
    const URI_CORNER_SILVER = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M1 16V4Q1 1 4 1h12' stroke='%23DCE6FA' stroke-width='1.35' stroke-opacity='0.78'/%3E%3Cpolygon points='5,2 8,5 5,8 2,5' fill='%23EC80A8' fill-opacity='0.9'/%3E%3C/svg%3E")`;
    const URI_STAR_GOLD = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M10 1L12.1 7.9L19 10L12.1 12.1L10 19L7.9 12.1L1 10L7.9 7.9Z' fill='%23DFC289'/%3E%3C/svg%3E")`;
    const URI_STAR_ROSE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M10 1L12.1 7.9L19 10L12.1 12.1L10 19L7.9 12.1L1 10L7.9 7.9Z' fill='%23EC80A8'/%3E%3C/svg%3E")`;

    // === Runtime State ===
    let bundle = { cfg: Object.assign({}, DEFAULT_CFG), userCss: '', assets: {} };
    let cfg = bundle.cfg;
    let styleEl = null;
    let wpLayer = null;
    let wpSlots = [null, null];
    let wpActiveSlot = 0;
    let wpCurrentUri = '';
    let wpVideoEl = null;
    let wpVideoUrl = '';
    let liveVideosList = [];
    let windowFocused = true;
    let fxLayer = null;
    let studioHost = null;
    let studioShadow = null;
    let studioOpen = false;
    let studioTab = 'look'; // 'look' | 'gallery' | 'pets'
    let toastEl = null;
    let toastTimer = null;
    let particleRaf = null;
    let busyTimer = null;
    let enhanceTimer = null;
    let heroTimer = null;
    let heroIndex = 0;
    let heroHoverPaused = false;
    let heroSlideSig = '';
    let lastDark = null;
    let isBusyNow = false;
    let refreshingDaily = false;

    // Living Companion State
    let petSkitTimer = null;
    let petSleepTimer = null;
    let petPopupOpen = false;
    let petSkitIdx = 0;
    let petHasNewHint = false;
    let petSleeping = false;
    let petAffectionSan = 0;
    let petAffectionCol = 0;
    let petLastTypeReact = 0;
    let petGreeted = false;
    let petActiveTimers = [];

    function clearPetTimers() {
      while (petActiveTimers.length) clearTimeout(petActiveTimers.pop());
    }
    function petLater(fn, ms) {
      const id = setTimeout(() => {
        const idx = petActiveTimers.indexOf(id);
        if (idx >= 0) petActiveTimers.splice(idx, 1);
        fn();
      }, ms);
      petActiveTimers.push(id);
      return id;
    }

    // =========================================================================
    // 1. 3-TIER DESIGN TOKENS & FULL-UI CSS SYSTEM
    // =========================================================================
    function detectDark() {
      if (cfg.colorMode === 'dark' || cfg.colorMode === 'warm') return true;
      if (cfg.colorMode === 'light') return false;
      try {
        const html = document.documentElement;
        const body = document.body;
        if (html && html.classList.contains('theme-light')) return false;
        if (body && body.classList.contains('theme-light')) return false;
        const scheme = html && html.style ? html.style.colorScheme : '';
        if (scheme === 'light') return false;
        if (scheme === 'dark') return true;
        const inlineBg = html && html.style ? html.style.getPropertyValue('--background').trim() : '';
        if (inlineBg) {
          const m = inlineBg.match(/^#([0-9a-f]{6})$/i);
          if (m) {
            const n = parseInt(m[1], 16);
            return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) < 140;
          }
        }
        return window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : true;
      } catch {
        return true;
      }
    }

    function getTokens(dark) {
      if (dark && cfg.colorMode === 'warm') {
        // 「枫丹暖炭 (Warm Charcoal)」— 借鉴 ObsidianPrism 暖炭低眩光护眼色阶 × 桑多涅暖铜美学
        return {
          baseHex: '#171519',
          scrimRgb: '22, 19, 23',
          fg: '#F3EFEA',
          mutedFg: '#BEB4A8',
          placeholder: '#8C8378',
          gold: '#E5BE7D',
          goldBright: '#FCE7BC',
          goldDim: 'rgba(229, 190, 125, 0.28)',
          goldSoft: 'rgba(229, 190, 125, 0.12)',
          rose: '#E68AA8',
          roseDim: 'rgba(230, 138, 168, 0.24)',
          crimson: '#C95A66',
          cryo: '#8ECFE8',
          silver: '#DFD7CE',
          bgPanel: 'rgba(25, 22, 26, 0.78)',
          titleBg: 'linear-gradient(180deg, rgba(28, 24, 29, 0.88) 0%, rgba(22, 19, 23, 0.76) 100%)',
          sidebarBg: 'linear-gradient(180deg, rgba(26, 22, 27, 0.84) 0%, rgba(21, 18, 22, 0.74) 100%)',
          userBg: 'linear-gradient(135deg, rgba(56, 33, 44, 0.86) 0%, rgba(36, 28, 36, 0.82) 54%, rgba(52, 38, 26, 0.84) 100%)',
          aiBg: 'linear-gradient(162deg, rgba(29, 25, 30, 0.84) 0%, rgba(23, 20, 25, 0.78) 100%)',
          composerBg: 'linear-gradient(135deg, rgba(33, 28, 35, 0.88) 0%, rgba(25, 22, 27, 0.84) 52%, rgba(44, 28, 34, 0.88) 100%)',
          cardBg: 'linear-gradient(155deg, rgba(32, 28, 34, 0.84) 0%, rgba(24, 21, 26, 0.78) 100%)',
          auxBg: 'linear-gradient(165deg, rgba(28, 24, 29, 0.86) 0%, rgba(22, 19, 23, 0.80) 100%)',
          popoverBg: 'rgba(27, 23, 28, 0.96)',
          codeBg: 'rgba(17, 15, 19, 0.92)',
          rim: 'rgba(229, 190, 125, 0.30)',
          rimSilver: 'rgba(223, 215, 206, 0.22)',
          innerHi: 'rgba(255, 242, 220, 0.20)',
          selectedBg: 'linear-gradient(90deg, rgba(230, 138, 168, 0.24) 0%, rgba(229, 190, 125, 0.18) 100%)',
          shadow: '0 16px 40px rgba(6, 4, 8, 0.56), 0 2px 10px rgba(6, 4, 8, 0.32)',
          softShadow: '0 8px 26px rgba(6, 4, 8, 0.38)',
          greetingGrad: 'linear-gradient(118deg, #FFF7EC 0%, #F4C4D4 46%, #F2CF8D 100%)',
          syntax: { comment: '#8E847A', punct: '#C8BEB3', prop: '#F2A2BF', str: '#A3E0C0', kw: '#D3B8FA', fn: '#F2CE85', var: '#8ECFE8', def: '#F3EFEA' },
        };
      }
      return dark ? {
        baseHex: '#0B1021',
        scrimRgb: '10, 14, 30',
        fg: '#F4F6FC',
        mutedFg: '#B8C2DE',
        placeholder: '#8490B5',
        gold: '#E2C48A',
        goldBright: '#FAE8BE',
        goldDim: 'rgba(226, 196, 138, 0.24)',
        goldSoft: 'rgba(226, 196, 138, 0.11)',
        rose: '#EE82AB',
        roseDim: 'rgba(238, 130, 171, 0.24)',
        crimson: '#C94D60',
        cryo: '#8FD9F7',
        silver: '#DCE7FC',
        bgPanel: 'rgba(12, 18, 35, 0.74)',
        titleBg: 'linear-gradient(180deg, rgba(14, 20, 40, 0.86) 0%, rgba(11, 16, 33, 0.72) 100%)',
        sidebarBg: 'linear-gradient(180deg, rgba(13, 18, 36, 0.80) 0%, rgba(10, 14, 28, 0.70) 100%)',
        userBg: 'linear-gradient(135deg, rgba(50, 24, 44, 0.84) 0%, rgba(26, 20, 42, 0.78) 54%, rgba(44, 32, 24, 0.82) 100%)',
        aiBg: 'linear-gradient(162deg, rgba(14, 21, 42, 0.80) 0%, rgba(11, 16, 33, 0.74) 100%)',
        composerBg: 'linear-gradient(135deg, rgba(20, 25, 50, 0.86) 0%, rgba(14, 19, 38, 0.80) 52%, rgba(36, 21, 35, 0.84) 100%)',
        cardBg: 'linear-gradient(155deg, rgba(18, 24, 46, 0.80) 0%, rgba(13, 18, 35, 0.72) 100%)',
        auxBg: 'linear-gradient(165deg, rgba(14, 20, 38, 0.84) 0%, rgba(10, 15, 29, 0.76) 100%)',
        popoverBg: 'rgba(14, 20, 39, 0.95)',
        codeBg: 'rgba(7, 11, 24, 0.90)',
        rim: 'rgba(226, 196, 138, 0.28)',
        rimSilver: 'rgba(218, 232, 255, 0.22)',
        innerHi: 'rgba(250, 240, 218, 0.20)',
        selectedBg: 'linear-gradient(90deg, rgba(238, 130, 171, 0.24) 0%, rgba(226, 196, 138, 0.16) 100%)',
        shadow: '0 16px 40px rgba(2, 5, 14, 0.58), 0 2px 10px rgba(2, 5, 14, 0.34)',
        softShadow: '0 8px 26px rgba(2, 5, 14, 0.40)',
        greetingGrad: 'linear-gradient(118deg, #FFFFFF 0%, #F7C8DC 46%, #F3D79C 100%)',
        syntax: { comment: '#7D8BAF', punct: '#B6C1DC', prop: '#F59CC0', str: '#9EE6C7', kw: '#CCB4FC', fn: '#F5D38C', var: '#8FD9F7', def: '#F0F4FC' },
      } : {
        baseHex: '#F7F3EC',
        scrimRgb: '247, 243, 236',
        fg: '#22273A',
        mutedFg: '#586078',
        placeholder: '#848BA2',
        gold: '#A37830',
        goldBright: '#825B1B',
        goldDim: 'rgba(163, 120, 48, 0.28)',
        goldSoft: 'rgba(163, 120, 48, 0.10)',
        rose: '#BE3E68',
        roseDim: 'rgba(190, 62, 104, 0.16)',
        crimson: '#A83348',
        cryo: '#2B7DA8',
        silver: '#4A5D85',
        bgPanel: 'rgba(252, 249, 244, 0.86)',
        titleBg: 'linear-gradient(180deg, rgba(253, 250, 245, 0.90) 0%, rgba(246, 242, 234, 0.80) 100%)',
        sidebarBg: 'linear-gradient(180deg, rgba(250, 247, 241, 0.88) 0%, rgba(243, 238, 229, 0.80) 100%)',
        userBg: 'linear-gradient(135deg, rgba(253, 241, 245, 0.95) 0%, rgba(249, 242, 230, 0.92) 100%)',
        aiBg: 'linear-gradient(162deg, rgba(255, 253, 250, 0.92) 0%, rgba(246, 247, 252, 0.86) 100%)',
        composerBg: 'linear-gradient(135deg, rgba(255, 253, 250, 0.95) 0%, rgba(248, 243, 236, 0.90) 100%)',
        cardBg: 'linear-gradient(155deg, rgba(254, 252, 248, 0.92) 0%, rgba(247, 243, 236, 0.86) 100%)',
        auxBg: 'linear-gradient(165deg, rgba(252, 250, 246, 0.94) 0%, rgba(245, 242, 235, 0.88) 100%)',
        popoverBg: 'rgba(253, 251, 247, 0.97)',
        codeBg: 'rgba(241, 244, 250, 0.95)',
        rim: 'rgba(163, 120, 48, 0.30)',
        rimSilver: 'rgba(74, 93, 133, 0.22)',
        innerHi: 'rgba(255, 255, 255, 0.94)',
        selectedBg: 'linear-gradient(90deg, rgba(190, 62, 104, 0.14) 0%, rgba(163, 120, 48, 0.12) 100%)',
        shadow: '0 14px 34px rgba(45, 36, 52, 0.13), 0 2px 8px rgba(45, 36, 52, 0.06)',
        softShadow: '0 6px 22px rgba(45, 36, 52, 0.09)',
        greetingGrad: 'linear-gradient(118deg, #273259 0%, #B33860 50%, #9A7028 100%)',
        syntax: { comment: '#7A8196', punct: '#5B6278', prop: '#B33860', str: '#1F7A5A', kw: '#6B42A6', fn: '#9A6C1F', var: '#226E99', def: '#22273A' },
      };
    }

    function buildCss(dark) {
      const t = getTokens(dark);
      const blur = cfg.glassStyle === 'solid' ? 0 : cfg.glassStyle === 'frosted' ? Math.max(6, Math.round(cfg.glassBlur * 0.65)) : Math.max(8, cfg.glassBlur);
      const sat = cfg.glassStyle === 'liquid' ? '148%' : '120%';
      const colAvatar = bundle.assets && bundle.assets.avatarColumbina ? `url("${bundle.assets.avatarColumbina}")` : 'none';
      const sanAvatar = bundle.assets && bundle.assets.avatarSandrone ? `url("${bundle.assets.avatarSandrone}")` : 'none';
      const sec = Math.max(5, Math.min(60, Number(cfg.heroIntervalSec) || 12));

      return `
/* === SHAOOU (少偶 · 霜月奇械) v4.0 FINAL — ${dark ? '霜月夜宴' : '白昼茶室'} === */
:root, html, body {
  color-scheme: ${dark ? 'dark' : 'light'} !important;
  --background: ${t.bgPanel} !important;
  --foreground: ${t.fg} !important;
  --primary: ${t.rose} !important;
  --primary-foreground: ${dark ? '#140B16' : '#FFFFFF'} !important;
  --link: ${t.cryo} !important;
  --secondary: ${t.goldSoft} !important;
  --secondary-foreground: ${t.fg} !important;
  --muted: ${dark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(35, 40, 58, 0.045)'} !important;
  --muted-foreground: ${t.mutedFg} !important;
  --placeholder: ${t.placeholder} !important;
  --sidebar: ${dark ? 'rgba(12, 17, 34, 0.74)' : 'rgba(250, 247, 241, 0.86)'} !important;
  --sidebar-secondary: ${dark ? 'rgba(226, 196, 138, 0.14)' : 'rgba(163, 120, 48, 0.12)'} !important;
  --sidebar-muted: ${dark ? 'rgba(226, 196, 138, 0.07)' : 'rgba(163, 120, 48, 0.06)'} !important;
  --content: transparent !important;
  --card: ${dark ? 'rgba(18, 24, 44, 0.78)' : 'rgba(254, 252, 248, 0.92)'} !important;
  --card-border: ${t.rim} !important;
  --card-edge: ${t.rim} !important;
  --border: ${t.rim} !important;
  --shell: transparent !important;
  --shell-canvas: transparent !important;
  --scrim: rgba(${t.scrimRgb}, 0.54) !important;
  --glass: ${dark ? 'rgba(14, 20, 39, 0.84)' : 'rgba(253, 251, 247, 0.92)'} !important;
  --glass-border: ${t.rim} !important;
  --glass-highlight: ${t.innerHi} !important;
  --onyx-frame: ${dark ? 'rgba(226, 196, 138, 0.16)' : 'rgba(163, 120, 48, 0.18)'} !important;
  --onyx-well: ${dark ? 'rgba(255, 248, 232, 0.06)' : 'rgba(35, 40, 58, 0.05)'} !important;
  --onyx-raised: ${dark ? 'rgba(22, 28, 52, 0.88)' : 'rgba(255, 253, 250, 0.95)'} !important;
  --onyx-selected: ${t.roseDim} !important;
  --onyx-key: ${dark ? 'rgba(28, 35, 62, 0.92)' : 'rgba(255, 253, 250, 0.96)'} !important;
  --home-glow: ${t.roseDim} !important;
  --code-foreground: ${t.syntax.def} !important;
  --syntax-comment: ${t.syntax.comment} !important;
  --syntax-punctuation: ${t.syntax.punct} !important;
  --syntax-property: ${t.syntax.prop} !important;
  --syntax-string: ${t.syntax.str} !important;
  --syntax-keyword: ${t.syntax.kw} !important;
  --syntax-function: ${t.syntax.fn} !important;
  --syntax-variable: ${t.syntax.var} !important;
  --syntax-default-fg: ${t.syntax.def} !important;
  --so-gold: ${t.gold};
  --so-rose: ${t.rose};
  --so-cryo: ${t.cryo};
  --so-rim: ${t.rim};
  --so-hero-sec: ${sec}s;
}

/* 1. 全壳体透明通透 */
html, body { background: transparent !important; background-color: transparent !important; }
#root { position: relative !important; z-index: 1 !important; transition: padding-right 220ms cubic-bezier(0.22, 1, 0.36, 1) !important; }
html.so-wb-pinned #root { padding-right: var(--so-wb-width, 438px) !important; }
@keyframes soLivingDrift {
  0%, 100% { transform: scale(1.015) translate3d(0px, 0px, 0); }
  50%      { transform: scale(1.055) translate3d(-10px, -6px, 0); }
}
@keyframes soAuroraBreath {
  0%, 100% { opacity: 0.22; transform: translate3d(-2%, 0, 0) scale(1); }
  50%      { opacity: 0.42; transform: translate3d(2%, -2%, 0) scale(1.06); }
}
.so-wp-living { animation: soLivingDrift 22s ease-in-out infinite !important; }
.so-wp-aurora {
  position: absolute; inset: -8%; z-index: 2; pointer-events: none;
  background: radial-gradient(ellipse 46% 38% at 22% 24%, rgba(143, 217, 247, 0.28) 0%, transparent 70%),
              radial-gradient(ellipse 48% 40% at 78% 72%, rgba(238, 130, 171, 0.24) 0%, transparent 70%),
              radial-gradient(ellipse 40% 34% at 56% 18%, rgba(226, 196, 138, 0.20) 0%, transparent 72%);
  mix-blend-mode: screen;
  animation: soAuroraBreath 14s ease-in-out infinite;
}
@keyframes soSpringIn {
  0%   { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.982); }
  65%  { opacity: 1; transform: translate3d(0, -1.5px, 0) scale(1.003); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
@keyframes soOptRipple {
  0%   { transform: translate(-50%, -50%) scale(0.15); opacity: 0.72; }
  100% { transform: translate(-50%, -50%) scale(2.8); opacity: 0; }
}
.so-opt-ripple {
  position: fixed;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 2147483600;
  border: 1.5px solid ${t.gold};
  background: radial-gradient(circle, ${t.roseDim} 0%, rgba(143, 217, 247, 0.22) 55%, transparent 75%);
  animation: soOptRipple 480ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
/* v8.2 零闪烁根治：移除聊天气泡重挂时的 opacity:0 动画，防止流式输出与滚动闪烁 */
html.so-yielded .so-wp-living,
html.so-yielded .so-wp-aurora,
html.so-yielded #shaoou-fx *,
html.so-yielded .so-pet-actor { animation-play-state: paused !important; }
#root,
.agy-shell,
body[data-agy-theme] .agy-shell,
.agy-inset-shell,
body[data-agy-theme] .agy-inset-shell,
.agy-sheet,
.agy-sheet[data-sheet-inset],
.agy-sheet[data-sheet-inset] [data-main-content-body],
[data-main-content-body],
[data-testid="conversation-view"],
.browser-hole-opaque > .flex-1.min-h-0.flex.flex-col,
[data-testid="conversation-list-sidebar"],
[data-testid="conversation-list-sidebar"] .bg-sidebar {
  background: transparent !important;
  background-color: transparent !important;
}
.agy-sheet[data-sheet-inset] [data-main-content-body]::after {
  box-shadow: inset 0 0 0 1px ${t.rim} !important;
}
.absolute.bottom-0.z-10.pointer-events-none.left-4,
.absolute.bottom-0.z-10.pointer-events-none {
  background: transparent !important;
  background-image: none !important;
}

/* 2. 全局小图标精雕（不改动 google-symbols 连字文本） */
.google-symbols,
.material-symbols-outlined {
  color: ${t.gold} !important;
  opacity: 0.90;
  transition: color 160ms ease, filter 160ms ease !important;
}
button:hover > .google-symbols,
button:hover > .material-symbols-outlined,
a:hover > .google-symbols,
[role="button"]:hover > .google-symbols {
  color: ${t.goldBright} !important;
  filter: drop-shadow(0 0 6px ${t.roseDim}) !important;
}
[data-testid="title-menu-bar"] svg:not(.so-custom-svg),
[data-testid="sidebar-split"] > div:first-child svg:not(.so-custom-svg),
.surface-composer-card svg:not(.so-custom-svg),
[data-side-panel-strip] svg:not(.so-custom-svg),
[data-testid="user-message-actions"] svg:not(.so-custom-svg),
[data-testid="settings-sidebar"] svg:not(.so-custom-svg),
[role="menu"] svg:not(.so-custom-svg),
[role="dialog"]:not(.agy-office-preview-host) svg:not(.so-custom-svg) {
  color: ${dark ? 'rgba(226, 196, 138, 0.88)' : 'rgba(130, 96, 40, 0.88)'} !important;
  transition: color 160ms ease, filter 160ms ease !important;
}
button:hover svg:not(.so-custom-svg),
[role="button"]:hover svg:not(.so-custom-svg),
a:hover svg:not(.so-custom-svg) {
  color: ${t.rose} !important;
  filter: drop-shadow(0 0 5px ${t.roseDim});
}
[data-testid="sidebar-split"] > div:first-child [data-selected="true"] svg:not(.so-custom-svg),
[data-testid="sidebar-split"] > div:first-child [aria-current="page"] svg:not(.so-custom-svg) {
  color: ${t.goldBright} !important;
  filter: drop-shadow(0 0 6px ${t.goldDim});
}

/* 3. 顶部标题栏：琉璃缎带 + 霜月流光金线 */
.shrink-0.flex.bg-sidebar {
  position: relative !important;
  z-index: 90 !important;
  background: ${t.titleBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(${Math.max(8, blur - 2)}px) saturate(${sat}) !important;` : ''}
  border-bottom: 1px solid ${t.rim} !important;
  box-shadow: inset 0 -1px 0 ${dark ? 'rgba(238, 130, 171, 0.16)' : 'rgba(190, 62, 104, 0.12)'} !important;
}
.shrink-0.flex.bg-sidebar::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: -1px; height: 1.5px;
  pointer-events: none;
  background: linear-gradient(90deg, transparent 0%, rgba(143, 217, 247, 0.55) 18%, rgba(238, 130, 171, 0.72) 40%, rgba(255, 248, 228, 0.92) 50%, rgba(226, 196, 138, 0.82) 62%, rgba(201, 77, 96, 0.55) 82%, transparent 100%);
}
[data-testid="title-menu-bar"] { background: transparent !important; backdrop-filter: none !important; border: 0 !important; box-shadow: none !important; }
.so-title-crest {
  display: inline-flex; align-items: center; gap: 6px;
  margin: 0 6px 0 8px; padding: 2px 10px; border-radius: 999px;
  font-size: 11px; font-weight: 600; letter-spacing: 0.12em;
  color: ${t.gold};
  background: ${dark ? 'rgba(226, 196, 138, 0.10)' : 'rgba(163, 120, 48, 0.10)'};
  border: 1px solid ${t.rim};
  white-space: nowrap; user-select: none; pointer-events: none; flex-shrink: 0;
}

/* 4. 左侧边栏：原神双金边宝石按钮 + 菱星流光会话行 */
[data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
  background: ${t.sidebarBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(${blur}px) saturate(${sat}) !important;` : ''}
  border-right: 1px solid ${t.rim} !important;
  box-shadow: inset -1px 0 0 ${t.innerHi} !important;
}
[data-testid="sidebar-split"] > div:first-child :is(a, button)[class*="bg-card"],
[data-testid="sidebar-split"] > div:first-child :is(a, button)[class*="bg-background"] {
  position: relative !important;
  background: ${dark
    ? 'linear-gradient(135deg, rgba(48, 25, 48, 0.80) 0%, rgba(21, 27, 52, 0.86) 55%, rgba(44, 34, 24, 0.80) 100%)'
    : 'linear-gradient(135deg, rgba(254, 246, 249, 0.95) 0%, rgba(250, 244, 232, 0.93) 100%)'} !important;
  border: 1px solid ${t.gold} !important;
  border-radius: 12px !important;
  box-shadow: inset 0 0 0 1px ${t.innerHi}, 0 4px 14px rgba(0, 0, 0, ${dark ? '0.32' : '0.08'}) !important;
  transition: transform 140ms ease, box-shadow 180ms ease, border-color 180ms ease !important;
}
[data-testid="sidebar-split"] > div:first-child :is(a, button)[class*="bg-card"]:hover,
[data-testid="sidebar-split"] > div:first-child :is(a, button)[class*="bg-background"]:hover {
  border-color: ${t.goldBright} !important;
  box-shadow: inset 0 0 0 1px ${t.innerHi}, 0 0 16px ${t.roseDim}, 0 4px 14px rgba(0, 0, 0, ${dark ? '0.38' : '0.10'}) !important;
}
[data-testid="project-header"] { position: relative !important; border-bottom: 1px solid ${t.goldDim} !important; margin-bottom: 2px; }
[data-testid="project-header"]::before {
  content: ""; display: inline-block; width: 10px; height: 10px; margin-right: 4px; flex-shrink: 0;
  background-image: ${URI_STAR_GOLD}; background-size: contain; background-repeat: no-repeat; opacity: 0.85;
}
[data-testid="conversation-row-sidebar"] {
  position: relative !important; border-radius: 10px !important; border: 1px solid transparent !important;
  transition: background 150ms ease, border-color 150ms ease, transform 140ms ease !important;
}
[data-testid="conversation-row-sidebar"]:hover {
  background: ${dark ? 'rgba(226, 196, 138, 0.08)' : 'rgba(163, 120, 48, 0.08)'} !important;
  border-color: ${t.goldDim} !important;
}
[data-testid="conversation-row-sidebar"][data-selected="true"],
[data-testid="conversation-row-sidebar"][data-active="true"],
[data-testid="conversation-row-sidebar"][aria-current="page"],
[data-testid="conversation-row-sidebar"].bg-onyx-selected,
[data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
  background: ${t.selectedBg} !important;
  border-color: ${t.rim} !important;
  box-shadow: inset 0 1px 0 ${t.innerHi}, 0 4px 12px rgba(0, 0, 0, ${dark ? '0.24' : '0.06'}) !important;
}
[data-testid="conversation-row-sidebar"][data-selected="true"]::before,
[data-testid="conversation-row-sidebar"][data-active="true"]::before,
[data-testid="conversation-row-sidebar"][aria-current="page"]::before,
[data-testid="conversation-row-sidebar"].bg-onyx-selected::before {
  content: ""; position: absolute; left: -1px; top: 5px; bottom: 5px; width: 3px; border-radius: 99px;
  background: linear-gradient(180deg, ${t.cryo} 0%, ${t.rose} 48%, ${t.gold} 100%);
  box-shadow: 0 0 10px ${t.roseDim};
}
[data-testid="conversation-row-sidebar"][data-selected="true"]::after,
[data-testid="conversation-row-sidebar"][aria-current="page"]::after {
  content: ""; position: absolute; right: 8px; top: 50%; width: 10px; height: 10px; transform: translateY(-50%);
  background-image: ${URI_STAR_ROSE}; background-size: contain; background-repeat: no-repeat; pointer-events: none; opacity: 0.9;
}
.so-btn-icon { display: inline-flex; align-items: center; justify-content: center; margin-right: 4px; color: ${t.gold}; flex-shrink: 0; }

/* 4B. 左侧边栏内嵌「少偶工作台」导航区（位于 自动化/插件 下方） */
.so-wb-sidebar-nav {
  margin: 6px 8px 8px 8px;
  padding: 6px 0 4px 0;
  border-top: 1px solid ${t.goldDim};
  border-bottom: 1px solid ${t.goldDim};
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.so-wb-sb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 8px 4px 8px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.10em;
  color: ${t.gold};
  opacity: 0.88;
  cursor: pointer;
  user-select: none;
}
.so-wb-sb-head:hover { opacity: 1; }
.so-wb-sb-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.so-wb-sidebar-nav.collapsed .so-wb-sb-list { display: none; }
.so-wb-sb-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  color: ${t.fg};
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
}
.so-wb-sb-item:hover {
  background: ${dark ? 'rgba(226, 196, 138, 0.10)' : 'rgba(163, 120, 48, 0.09)'};
  border-color: ${t.goldDim};
}
.so-wb-sb-item.active {
  background: ${t.selectedBg};
  border-color: ${t.rim};
  color: ${t.goldBright};
  box-shadow: inset 0 1px 0 ${t.innerHi};
}
.so-wb-sb-left {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.so-wb-sb-ico {
  width: 17px;
  height: 17px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${t.gold};
  flex-shrink: 0;
  transition: color 150ms ease, filter 150ms ease;
}
.so-wb-sb-item:hover .so-wb-sb-ico,
.so-wb-sb-item.active .so-wb-sb-ico {
  color: ${t.goldBright};
  filter: drop-shadow(0 0 6px ${t.roseDim});
}
.so-wb-sb-badge {
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 99px;
  font-size: 10px;
  font-weight: 700;
  background: ${t.goldSoft};
  border: 1px solid ${t.goldDim};
  color: ${t.gold};
}
.so-wb-sb-badge.hot {
  background: ${t.roseDim};
  border-color: ${t.rose};
  color: ${dark ? '#FFF0F5' : '#9B1F4B'};
}

/* 5. 首页双人画卷轮播卡片（动态氛围光晕 + 进度流光条） */
[data-testid="home-greeting"] { position: relative; display: flex; flex-direction: column; align-items: center; }
[data-testid="home-greeting"] h1,
[data-testid="home-greeting"] [class*="text-2xl"],
[data-testid="home-greeting"] [class*="text-3xl"] {
  background: ${t.greetingGrad}; -webkit-background-clip: text; background-clip: text; color: transparent !important; letter-spacing: 0.03em;
}
.so-hero-card {
  position: relative; width: min(650px, 86vw); aspect-ratio: 16 / 9; max-height: 294px;
  margin: 0 auto 18px auto; border-radius: 18px; overflow: hidden;
  border: 1.5px solid var(--so-hero-border, ${t.gold});
  background: ${dark ? '#0B1021' : '#F4EFE6'};
  box-shadow: 0 0 0 3px ${dark ? 'rgba(11, 16, 33, 0.55)' : 'rgba(247, 243, 236, 0.72)'}, 0 20px 48px rgba(0, 0, 0, ${dark ? '0.54' : '0.16'}), 0 0 28px var(--so-hero-glow, ${t.roseDim}), inset 0 1px 0 ${t.innerHi};
  cursor: pointer;
  transition: transform 240ms ease, box-shadow 620ms ease, border-color 620ms ease;
}
.so-hero-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 0 3px var(--so-hero-glow, ${t.roseDim}), 0 24px 52px rgba(0, 0, 0, ${dark ? '0.62' : '0.20'}), 0 0 36px var(--so-hero-glow, ${t.roseDim});
}
.so-hero-stage { position: relative; width: 100%; height: 100%; }
.so-hero-card img.so-hero-slide {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0; transform: scale(1.03);
  transition: opacity 880ms ease, transform 5200ms ease;
  pointer-events: none;
}
.so-hero-card img.so-hero-slide.active { opacity: 1; transform: scale(1); }
.so-hero-tools {
  position: absolute; top: 10px; right: 10px; display: inline-flex; align-items: center; gap: 6px;
  z-index: 7; opacity: 0; transition: opacity 180ms ease;
}
.so-hero-card:hover .so-hero-tools { opacity: 0.96; }
.so-hero-tool-btn {
  height: 25px; padding: 0 9px; border-radius: 999px;
  border: 1px solid rgba(226, 196, 138, 0.65); background: rgba(11, 16, 32, 0.74);
  color: #FAE8BE; font-size: 11px; font-weight: 600; letter-spacing: 0.04em;
  cursor: pointer; backdrop-filter: blur(8px);
  transition: background 150ms ease, border-color 150ms ease, transform 120ms ease;
}
.so-hero-tool-btn:hover { background: rgba(238, 130, 171, 0.48); border-color: #FFF4DF; transform: translateY(-1px); }
.so-hero-nav {
  position: absolute; top: 50%; transform: translateY(-50%); width: 28px; height: 28px; border-radius: 50%;
  border: 1px solid rgba(226, 196, 138, 0.58); background: rgba(11, 16, 32, 0.64);
  color: #FAE8BE; font-size: 16px; line-height: 1; display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 6; opacity: 0; backdrop-filter: blur(8px);
  transition: opacity 180ms ease, background 160ms ease, border-color 160ms ease;
}
.so-hero-card:hover .so-hero-nav { opacity: 0.92; }
.so-hero-nav:hover { background: rgba(238, 130, 171, 0.45); border-color: #FFF4DF; }
.so-hero-prev { left: 10px; }
.so-hero-next { right: 10px; }
.so-hero-dots { display: inline-flex; align-items: center; gap: 6px; margin-left: 8px; }
.so-hero-dot {
  width: 7px; height: 7px; border: 1px solid rgba(226, 196, 138, 0.78); background: rgba(11, 16, 32, 0.48);
  transform: rotate(45deg); cursor: pointer; padding: 0;
  transition: background 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}
.so-hero-dot.active { background: #EE82AB; border-color: #FFF4DF; transform: rotate(45deg) scale(1.22); box-shadow: 0 0 8px rgba(238, 130, 171, 0.9); }
.so-hero-caption {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 24px 14px 10px;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  background: linear-gradient(180deg, transparent 0%, rgba(9, 13, 27, 0.88) 100%);
  color: #F6E9CE; font-size: 11.5px; letter-spacing: 0.08em; z-index: 5;
}
.so-hero-right { display: inline-flex; align-items: center; flex-shrink: 0; }
.so-hero-tag {
  font-size: 10px; padding: 1.5px 7px; border-radius: 99px;
  background: rgba(238, 130, 171, 0.24); border: 1px solid rgba(226, 196, 138, 0.45); color: #FFF4F8; letter-spacing: 0.08em;
}
@keyframes soHeroProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.so-hero-prog {
  position: absolute; left: 0; right: 0; bottom: 0; height: 2px; z-index: 8; pointer-events: none;
  background: linear-gradient(90deg, ${t.cryo}, ${t.rose}, ${t.gold});
  transform-origin: left center;
  animation: soHeroProgress var(--so-hero-sec, 12s) linear infinite;
}
.so-hero-card:hover .so-hero-prog { animation-play-state: paused; }
.so-corner { position: absolute; width: 17px; height: 17px; pointer-events: none; background-size: contain; background-repeat: no-repeat; z-index: 4; }
.so-c-tl { top: 4px; left: 4px; background-image: ${URI_CORNER_GOLD}; }
.so-c-tr { top: 4px; right: 4px; background-image: ${URI_CORNER_GOLD}; transform: scaleX(-1); }
.so-c-bl { bottom: 4px; left: 4px; background-image: ${URI_CORNER_GOLD}; transform: scaleY(-1); }
.so-c-br { bottom: 4px; right: 4px; background-image: ${URI_CORNER_GOLD}; transform: scale(-1, -1); }

/* 6. 对话气泡（用户=木偶金红卡 / AI=少女霜月阅读卡） */
[data-testid="user-message-bubble"],
.agy-user-bubble {
  position: relative !important;
  background: ${t.userBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(${Math.max(8, blur - 2)}px) saturate(${sat}) !important;` : ''}
  border: 1px solid ${t.goldDim} !important;
  border-radius: 16px 6px 16px 16px !important;
  box-shadow: inset 0 1px 0 ${t.innerHi}, inset 0 -1px 0 rgba(201, 77, 96, 0.24), ${t.softShadow} !important;
}
[data-testid="user-message-bubble"]::after,
.agy-user-bubble::after {
  content: ""; position: absolute; top: 4px; left: 4px; width: 13px; height: 13px;
  background-image: ${URI_CORNER_GOLD}; background-size: contain; background-repeat: no-repeat; pointer-events: none; opacity: 0.70;
}
${cfg.showAvatars && sanAvatar !== 'none' ? `
[data-testid="user-input-step"] { position: relative; }
[data-testid="user-message-bubble"]::before,
.agy-user-bubble::before {
  content: ""; position: absolute; top: -11px; right: -9px; width: 30px; height: 30px; border-radius: 50%;
  background-image: ${sanAvatar}; background-size: cover; background-position: center 20%;
  border: 1.5px solid ${t.gold};
  box-shadow: 0 0 0 2px ${dark ? '#0B1021' : '#F7F3EC'}, 0 4px 12px rgba(0, 0, 0, 0.44);
  pointer-events: none; z-index: 6;
}
` : ''}

[data-testid="planner-response-text"],
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
  position: relative !important;
  background: ${t.aiBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(${Math.max(8, blur - 2)}px) saturate(138%) !important;` : ''}
  border: 1px solid ${t.rimSilver} !important;
  border-top: 1.5px solid ${t.goldDim} !important;
  border-radius: 6px 18px 18px 18px !important;
  padding: 15px 19px !important;
  box-shadow: inset 0 1px 0 ${t.innerHi}, ${t.softShadow} !important;
}
[data-testid="planner-response-text"]::after,
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body)::after {
  content: ""; position: absolute; bottom: 4px; right: 4px; width: 13px; height: 13px;
  background-image: ${URI_CORNER_SILVER}; background-size: contain; background-repeat: no-repeat;
  transform: scale(-1, -1); pointer-events: none; opacity: 0.65;
}
${cfg.showAvatars && colAvatar !== 'none' ? `
[data-testid="planner-response-text"]::before,
[data-testid="agent-response"] > div:has(> .prose, > .markdown-body)::before {
  content: ""; position: absolute; top: -11px; left: -10px; width: 30px; height: 30px; border-radius: 50%;
  background-image: ${colAvatar}; background-size: cover; background-position: center 20%;
  border: 1.5px solid ${dark ? '#E8EEF9' : '#BE3E68'};
  box-shadow: 0 0 0 2px ${dark ? '#0B1021' : '#F7F3EC'}, 0 0 12px ${t.roseDim};
  pointer-events: none; z-index: 6;
}
` : ''}

/* 6C. Markdown 典籍排版 & 极简流光代码块 */
[data-testid="planner-response-text"] h1,
[data-testid="planner-response-text"] h2,
[data-testid="planner-response-text"] h3,
.prose h1, .prose h2, .prose h3 {
  color: ${dark ? '#F8EAC9' : '#2A3152'} !important;
  border-bottom: 1px solid transparent;
  border-image: linear-gradient(90deg, ${t.gold} 0%, ${t.roseDim} 55%, transparent 100%) 1;
  padding-bottom: 4px;
}
[data-testid="planner-response-text"] h2::before,
[data-testid="planner-response-text"] h3::before,
.prose h2::before, .prose h3::before { content: "◆ "; color: ${t.rose}; font-size: 0.78em; vertical-align: middle; }
[data-testid="planner-response-text"] blockquote,
.prose blockquote {
  border-left: 3px solid transparent !important;
  border-image: linear-gradient(180deg, ${t.rose}, ${t.gold}) 1 !important;
  background: ${dark ? 'rgba(238, 130, 171, 0.08)' : 'rgba(190, 62, 104, 0.06)'} !important;
  border-radius: 0 10px 10px 0 !important;
  padding: 8px 14px !important;
}
[data-testid="planner-response-text"] hr,
.prose hr {
  border: 0 !important; height: 1px !important; margin: 16px 0 !important;
  background: linear-gradient(90deg, transparent 0%, ${t.goldDim} 20%, ${t.gold} 50%, ${t.goldDim} 80%, transparent 100%) !important;
}
[data-testid="planner-response-text"] pre,
.prose pre {
  position: relative !important;
  background: ${t.codeBg} !important;
  border: 1px solid ${t.rim} !important;
  border-radius: 12px !important;
  box-shadow: inset 0 1px 0 ${t.innerHi} !important;
}
[data-testid="planner-response-text"] pre::before,
.prose pre::before {
  content: ""; position: absolute; top: 8px; bottom: 8px; left: 0; width: 3px; border-radius: 0 99px 99px 0;
  background: linear-gradient(180deg, ${t.cryo} 0%, ${t.rose} 50%, ${t.gold} 100%);
  box-shadow: 0 0 10px ${t.roseDim}; pointer-events: none;
}
[data-testid="planner-response-text"] pre::after,
.prose pre::after { content: "◈"; position: absolute; right: 9px; bottom: 5px; font-size: 9px; color: ${t.gold}; opacity: 0.34; pointer-events: none; }
[data-testid="planner-response-text"] :not(pre) > code,
.prose :not(pre) > code {
  background: ${dark ? 'rgba(143, 217, 247, 0.12)' : 'rgba(43, 125, 168, 0.10)'} !important;
  border: 1px solid ${dark ? 'rgba(143, 217, 247, 0.24)' : 'rgba(43, 125, 168, 0.22)'} !important;
  color: ${dark ? '#B2E6FC' : '#1D6388'} !important;
  border-radius: 6px !important; padding: 1px 5px !important;
}
[data-testid="planner-response-text"] table,
.prose table { border-collapse: separate !important; border-spacing: 0 !important; border: 1px solid ${t.rim} !important; border-radius: 10px !important; overflow: hidden !important; }
[data-testid="planner-response-text"] th,
.prose th { background: ${t.goldSoft} !important; color: ${t.goldBright} !important; border-bottom: 1px solid ${t.rim} !important; }
[data-testid="planner-response-text"] tr:hover td,
.prose tr:hover td { background: ${dark ? 'rgba(238, 130, 171, 0.06)' : 'rgba(190, 62, 104, 0.05)'}; }
[data-testid="planner-response-text"] a,
.prose a { color: ${t.cryo} !important; text-decoration-color: ${t.goldDim} !important; }
[data-testid="planner-response-text"] a:hover,
.prose a:hover { color: ${t.rose} !important; }

/* 7. 思考框 / 步骤卡片 / 辅助栏 */
[data-testid="thinking-collapsible-trigger"],
.thought-box {
  background: ${dark ? 'rgba(15, 21, 40, 0.74)' : 'rgba(249, 246, 240, 0.88)'} !important;
  border: 1px solid ${t.goldDim} !important; border-radius: 11px !important;
  box-shadow: inset 0 1px 0 ${t.innerHi} !important;
}
.artifact-card,
[data-testid="step-plan"],
[data-testid="changed-files-card"] > div,
[data-testid="changed-files-card-header"] {
  background: ${t.cardBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(${Math.max(8, blur - 2)}px) saturate(${sat}) !important;` : ''}
  border-color: ${t.rim} !important;
  box-shadow: ${t.softShadow}, inset 0 1px 0 ${t.innerHi} !important;
}
.agy-inset-shell [data-side-panel-body] {
  background: ${t.auxBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(${Math.max(8, blur - 2)}px) saturate(${sat}) !important;` : ''}
  border-color: ${t.rim} !important;
}
.agy-inset-shell [data-side-panel-strip] { background: transparent !important; border-bottom: 1px solid ${t.rim} !important; }
[data-testid="swarm-unread-divider"] { border-color: ${t.gold} !important; background: linear-gradient(90deg, transparent, ${t.roseDim}, transparent) !important; }

/* 8. 悬浮输入框：Gemini 圆润大胶囊 × ObsidianPrism 240px 追光棱镜边框 × 少偶双魂 */
[data-testid="agent-input-box"] { position: relative !important; background: transparent !important; backdrop-filter: none !important; overflow: visible !important; }
[data-testid="agent-input-box"]::before {
  /* 32% 霜月地平线极光（柔光呼吸，失焦自动休眠） */
  content: "";
  position: absolute;
  left: 6%;
  right: 6%;
  bottom: -10px;
  height: 54px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
  background: radial-gradient(ellipse 68% 72% at 50% 82%,
    ${dark ? 'rgba(143, 217, 247, 0.24)' : 'rgba(43, 125, 168, 0.14)'} 0%,
    ${dark ? 'rgba(238, 130, 171, 0.18)' : 'rgba(190, 62, 104, 0.10)'} 48%,
    transparent 78%);
  filter: blur(18px);
  animation: soAuroraBreath 12s ease-in-out infinite;
}
[data-testid="agent-input-box"]::after,
.surface-composer::before,
.surface-composer::after,
[data-testid="conversation-view"] [class*="bg-gradient-to-t"] {
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}
.surface-composer { position: relative !important; overflow: visible !important; background: transparent !important; padding: 0 !important; border-radius: 26px !important; }
@keyframes soRailFlow {
  0%   { background-position: 0% 50%; }
  100% { background-position: 220% 50%; }
}
@keyframes soCompFeatherFloat {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); opacity: ${dark ? '0.15' : '0.11'}; }
  50%      { transform: translate3d(2px, -3px, 0) rotate(2deg); opacity: ${dark ? '0.22' : '0.16'}; }
}
.surface-composer-card {
  position: relative !important;
  background: ${dark
    ? 'linear-gradient(132deg, rgba(16, 22, 44, 0.88) 0%, rgba(12, 16, 33, 0.86) 50%, rgba(30, 18, 32, 0.88) 100%)'
    : 'linear-gradient(132deg, rgba(253, 252, 255, 0.95) 0%, rgba(254, 252, 248, 0.93) 50%, rgba(252, 244, 241, 0.95) 100%)'} !important;
  ${blur > 0 ? `backdrop-filter: blur(${Math.max(12, blur + 2)}px) saturate(${sat}) brightness(${dark ? '1.05' : '1.02'}) !important;` : ''}
  border: 1.5px solid ${t.rim} !important;
  border-radius: 24px !important;
  padding: 6px 8px 6px 8px !important;
  box-shadow:
    ${t.shadow},
    inset 0 0 0 1px ${t.innerHi},
    inset 18px 0 28px -18px ${dark ? 'rgba(143, 217, 247, 0.22)' : 'rgba(43, 125, 168, 0.12)'},
    inset -18px 0 28px -18px ${dark ? 'rgba(226, 196, 138, 0.22)' : 'rgba(163, 120, 48, 0.14)'} !important;
  transition: border-color 220ms ease, box-shadow 260ms ease !important;
}
.surface-composer-card > *:not(.so-comp-art):not(.so-corner):not(.so-prism-border) {
  position: relative;
  z-index: 2;
}
.surface-composer-card::before {
  content: ""; position: absolute; top: -1px; left: 28px; right: 28px; height: 2px; pointer-events: none; z-index: 5;
  background: linear-gradient(90deg, transparent 0%, ${t.cryo} 16%, ${t.rose} 38%, #FFF6DF 50%, ${t.gold} 66%, ${t.crimson} 84%, transparent 100%);
  background-size: 220% 100%;
  animation: soRailFlow 8s linear infinite;
  opacity: 0.90;
}
.surface-composer-card.so-typing::before {
  animation-duration: 2.2s;
  height: 2.5px;
  filter: drop-shadow(0 0 6px ${t.roseDim});
}
/* 240px 实时追光棱镜边框（ObsidianPrism 光学追光 + 少偶霜月金折射） */
.so-prism-border {
  position: absolute;
  inset: -1.5px;
  border-radius: 24px;
  padding: 1.5px;
  pointer-events: none;
  z-index: 6;
  background: radial-gradient(240px circle at var(--so-mx, 50%) var(--so-my, 50%),
    ${dark ? 'rgba(255, 244, 218, 0.92)' : 'rgba(190, 62, 104, 0.72)'} 0%,
    ${dark ? 'rgba(238, 130, 171, 0.62)' : 'rgba(163, 120, 48, 0.48)'} 32%,
    ${dark ? 'rgba(143, 217, 247, 0.36)' : 'rgba(43, 125, 168, 0.25)'} 58%,
    transparent 76%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 240ms ease;
}
.surface-composer-card:hover .so-prism-border,
.surface-composer-card:focus-within .so-prism-border { opacity: 1; }
/* 光学内表面微折射 */
.surface-composer-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(240px circle at var(--so-mx, 50%) var(--so-my, 0%), ${dark ? 'rgba(255, 244, 224, 0.08)' : 'rgba(255, 255, 255, 0.34)'}, transparent 72%);
  opacity: 0;
  transition: opacity 260ms ease;
}
.surface-composer-card:hover::after { opacity: 1; }

/* === 原生模型选择菜单「✦ 霜月星盘 · 流动玻璃」全界面美学重构 (v7.2) === */
@keyframes soMenuSpringIn {
  0%   { opacity: 0; transform: translateY(10px) scale(0.955); }
  68%  { opacity: 1; transform: translateY(-2px) scale(1.006); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes soMenuAuraDrift {
  0%, 100% { background-position: 0% 50%; }
  50%      { background-position: 100% 50%; }
}
[data-so-model-menu="1"] {
  position: relative !important;
  overflow: hidden !important;
  border-radius: 18px !important;
  border: 1.5px solid ${t.rim} !important;
  background: ${dark
    ? 'linear-gradient(155deg, rgba(14, 20, 42, 0.92) 0%, rgba(10, 14, 30, 0.94) 52%, rgba(28, 17, 34, 0.92) 100%)'
    : 'linear-gradient(155deg, rgba(254, 252, 248, 0.96) 0%, rgba(248, 244, 237, 0.95) 55%, rgba(253, 243, 246, 0.96) 100%)'} !important;
  backdrop-filter: blur(26px) saturate(168%) !important;
  box-shadow:
    ${t.shadow},
    0 0 32px ${dark ? 'rgba(143, 217, 247, 0.14)' : 'rgba(190, 62, 104, 0.08)'},
    inset 0 1px 0 ${t.innerHi} !important;
  animation: soMenuSpringIn 280ms cubic-bezier(0.22, 1.32, 0.36, 1) both !important;
  transition: border-color 280ms ease, box-shadow 320ms ease, background 320ms ease !important;
}
[data-so-model-menu="1"][data-so-reopen="1"] {
  animation: none !important;
}
/* === ULTRA (极高 / XHigh) 星穹超频全菜单形态蜕变 === */
@keyframes soUltraSweep {
  0%   { transform: translateX(-120%) skewX(-22deg); opacity: 0; }
  35%  { opacity: 0.55; }
  100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
}
@keyframes soUltraRingExpand {
  0%   { transform: translate(-50%, -50%) scale(0.95); opacity: 0.85; }
  100% { transform: translate(-50%, -50%) scale(1.75); opacity: 0; }
}
[data-so-model-menu="1"][data-ultra="1"] {
  border: 1.5px solid #FFE29C !important;
  background: ${dark
    ? 'linear-gradient(150deg, rgba(22, 16, 46, 0.95) 0%, rgba(16, 11, 32, 0.96) 46%, rgba(48, 20, 42, 0.95) 100%)'
    : 'linear-gradient(150deg, rgba(255, 250, 240, 0.98) 0%, rgba(254, 242, 246, 0.96) 52%, rgba(255, 246, 224, 0.98) 100%)'} !important;
  box-shadow:
    ${t.shadow},
    0 0 36px rgba(238, 130, 171, 0.34),
    0 0 64px rgba(255, 214, 130, 0.20),
    inset 0 0 0 1px rgba(255, 238, 194, 0.34) !important;
}
[data-so-model-menu="1"][data-ultra="1"]::before {
  height: 2.5px;
  background: linear-gradient(90deg, #8FD9F7 0%, #EE82AB 26%, #FFF4CC 50%, #FFD074 74%, #EE82AB 100%);
  background-size: 220% 100%;
  animation: soRailFlow 2.1s linear infinite;
  filter: drop-shadow(0 0 8px rgba(255, 214, 130, 0.85));
}
[data-so-model-menu="1"][data-ultra="1"] .so-mm-banner {
  color: #FFE8A8;
  border-bottom-color: rgba(255, 226, 156, 0.48);
  background: linear-gradient(90deg, rgba(238, 130, 171, 0.24), rgba(255, 212, 128, 0.24), rgba(143, 217, 247, 0.20));
  text-shadow: 0 0 12px rgba(255, 214, 130, 0.65);
}
.so-ultra-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 99px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  background: linear-gradient(135deg, #EE82AB, #FFE094);
  color: #180B16;
  box-shadow: 0 0 12px rgba(255, 212, 128, 0.72);
}
[data-so-model-menu="1"]::before {
  /* 顶部流动霜月流光带 */
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  pointer-events: none;
  z-index: 9;
  background: linear-gradient(90deg, transparent 0%, ${t.cryo} 18%, ${t.rose} 44%, #FFF6DF 56%, ${t.gold} 76%, transparent 100%);
  background-size: 240% 100%;
  animation: soRailFlow 5.5s linear infinite;
}
[data-so-model-menu="1"]::after {
  /* 220px 鼠标追随流体光学聚光 */
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;
  background: radial-gradient(220px circle at var(--so-mmx, 50%) var(--so-mmy, 50%),
    ${dark ? 'rgba(143, 217, 247, 0.11)' : 'rgba(190, 62, 104, 0.07)'} 0%,
    ${dark ? 'rgba(238, 130, 171, 0.07)' : 'rgba(163, 120, 48, 0.05)'} 42%,
    transparent 74%);
  transition: opacity 220ms ease;
}
[data-so-model-menu="1"] > * { position: relative; z-index: 2; }
.so-mm-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 12px 6px 12px;
  margin-bottom: 4px;
  border-bottom: 1px solid ${t.goldDim};
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.09em;
  color: ${t.gold};
  background: ${dark
    ? 'linear-gradient(90deg, rgba(143, 217, 247, 0.10), rgba(238, 130, 171, 0.09), rgba(226, 196, 138, 0.10))'
    : 'linear-gradient(90deg, rgba(43, 125, 168, 0.07), rgba(190, 62, 104, 0.06), rgba(163, 120, 48, 0.07))'};
  background-size: 200% 100%;
  animation: soMenuAuraDrift 9s ease-in-out infinite;
  user-select: none;
}
.so-mm-banner-sub { font-size: 10px; font-weight: 600; color: ${t.cryo}; opacity: 0.9; letter-spacing: 0.04em; }
[data-so-model-menu="1"] [role="menuitem"],
[data-so-model-menu="1"] [role="menuitemradio"],
[data-so-model-menu="1"] [role="option"],
[data-so-model-menu="1"] [data-radix-collection-item],
[data-so-model-menu="1"] button:not(.so-ratchet-btn) {
  position: relative !important;
  border-radius: 11px !important;
  border: 1px solid transparent !important;
  transition: transform 200ms cubic-bezier(0.22, 1.32, 0.36, 1), background 180ms ease, border-color 180ms ease, box-shadow 180ms ease !important;
}
[data-so-model-menu="1"] [role="menuitem"]:hover,
[data-so-model-menu="1"] [role="menuitem"][data-highlighted],
[data-so-model-menu="1"] [role="menuitemradio"]:hover,
[data-so-model-menu="1"] [role="menuitemradio"][data-highlighted],
[data-so-model-menu="1"] [role="option"]:hover,
[data-so-model-menu="1"] [role="option"][data-highlighted],
[data-so-model-menu="1"] [data-radix-collection-item]:hover,
[data-so-model-menu="1"] [data-radix-collection-item][data-highlighted],
[data-so-model-menu="1"] button:not(.so-ratchet-btn):hover {
  transform: translateX(3px) !important;
  background: ${dark
    ? 'linear-gradient(95deg, rgba(143, 217, 247, 0.16) 0%, rgba(238, 130, 171, 0.18) 54%, rgba(226, 196, 138, 0.14) 100%)'
    : 'linear-gradient(95deg, rgba(43, 125, 168, 0.11) 0%, rgba(190, 62, 104, 0.11) 54%, rgba(163, 120, 48, 0.11) 100%)'} !important;
  border-color: ${t.rim} !important;
  box-shadow: inset 0 1px 0 ${t.innerHi}, 0 4px 14px rgba(0,0,0,${dark ? '0.26' : '0.07'}) !important;
}
[data-so-model-menu="1"] [aria-checked="true"],
[data-so-model-menu="1"] [aria-selected="true"],
[data-so-model-menu="1"] [aria-pressed="true"],
[data-so-model-menu="1"] [data-state="checked"],
[data-so-model-menu="1"] [data-state="on"] {
  background: ${t.selectedBg} !important;
  border-color: ${t.gold} !important;
  box-shadow: inset 0 1px 0 ${t.innerHi}, 0 0 14px ${t.roseDim} !important;
}
/* === 原生模型菜单内嵌「✦ 霜月双轮星盘 · 模型轮 × 推理轮」(酷炫轨道滑轮 + 滚轮/拖拽 + 刻度火花) === */
@keyframes soOrbitSpin { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
@keyframes soOverclockPulse {
  0%, 100% { box-shadow: 0 0 16px rgba(255, 196, 128, 0.90), 0 0 32px rgba(238, 130, 171, 0.72), 0 0 0 0 rgba(255, 224, 152, 0.55); }
  50%      { box-shadow: 0 0 22px rgba(255, 218, 148, 1), 0 0 42px rgba(238, 130, 171, 0.90), 0 0 0 8px rgba(255, 224, 152, 0); }
}
@keyframes soSparkPop {
  0%   { opacity: 1; transform: translate(-50%, -50%) scale(0.4); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--sx, 0px)), calc(-50% + var(--sy, -14px))) scale(1.25); }
}
@keyframes soPlasmaGlint {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(220%); }
}
.so-ratchet-panel {
  position: relative;
  margin: 6px 5px 5px 5px;
  padding: 10px 12px 11px 12px;
  border: 1px solid ${t.goldDim};
  border-radius: 14px;
  background: ${dark
    ? 'linear-gradient(142deg, rgba(13, 20, 44, 0.90) 0%, rgba(16, 13, 32, 0.92) 52%, rgba(36, 18, 36, 0.88) 100%)'
    : 'linear-gradient(142deg, rgba(254, 251, 245, 0.96) 0%, rgba(248, 241, 233, 0.94) 100%)'};
  box-shadow: inset 0 1px 0 ${t.innerHi}, 0 6px 20px rgba(0, 0, 0, ${dark ? '0.34' : '0.07'});
  user-select: none;
  touch-action: none;
  overflow: hidden;
  transition: border-color 280ms ease, box-shadow 300ms ease, background 300ms ease;
}
.so-ratchet-panel[data-ultra="1"] {
  border: 1.5px solid #FFE29C;
  background: ${dark
    ? 'linear-gradient(138deg, rgba(32, 16, 52, 0.94) 0%, rgba(24, 13, 38, 0.96) 46%, rgba(62, 24, 42, 0.94) 100%)'
    : 'linear-gradient(138deg, rgba(255, 248, 232, 0.98) 0%, rgba(254, 238, 244, 0.96) 100%)'};
  box-shadow: inset 0 1px 0 rgba(255, 244, 210, 0.45), 0 0 26px rgba(238, 130, 171, 0.34), 0 0 42px rgba(255, 208, 118, 0.22);
}
.so-ratchet-panel[data-ultra="1"]::after {
  content: "";
  position: absolute;
  inset: 0;
  width: 45%;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(255, 236, 186, 0.22), rgba(238, 130, 171, 0.16), transparent);
  animation: soUltraSweep 3.2s ease-in-out infinite;
}
.so-wheel-group + .so-wheel-group {
  margin-top: 11px;
  padding-top: 10px;
  border-top: 1px dashed ${t.goldDim};
}
.so-ratchet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 11px;
}
.so-ratchet-title {
  font-weight: 700;
  color: ${t.gold};
  letter-spacing: 0.06em;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.so-ratchet-hint {
  font-size: 9.5px;
  font-weight: 500;
  color: ${t.mutedFg};
  opacity: 0.76;
}
.so-ratchet-val-wrap {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.so-ratchet-apply-btn {
  display: none;
  align-items: center;
  height: 18px;
  padding: 0 7px;
  border-radius: 99px;
  border: 0;
  background: linear-gradient(135deg, #8FD9F7, #EE82AB);
  color: #120B18;
  font-size: 10px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(143, 217, 247, 0.55);
}
.so-ratchet-apply-btn.show { display: inline-flex; }
.so-ratchet-apply-btn:hover { filter: brightness(1.12); }
[data-so-model-menu="1"] [data-so-staged="1"] {
  border-color: #8FD9F7 !important;
  background: rgba(143, 217, 247, 0.16) !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 0 12px rgba(143, 217, 247, 0.28) !important;
}
.so-ratchet-val {
  font-weight: 700;
  font-size: 11px;
  color: ${t.cryo};
  transition: color 180ms ease, text-shadow 180ms ease;
}
.so-wheel-group[data-kind="model"] .so-ratchet-val { color: #B9ECFF; text-shadow: 0 0 10px rgba(143, 217, 247, 0.55); }
.so-wheel-group[data-tier="1"] .so-ratchet-val { color: ${t.rose}; }
.so-wheel-group[data-tier="2"] .so-ratchet-val { color: ${t.goldBright}; }
.so-wheel-group[data-tier="3"] .so-ratchet-val { color: #FFE19C; text-shadow: 0 0 12px rgba(238, 130, 171, 0.80); }
.so-ratchet-track {
  position: relative;
  height: 28px;
  border-radius: 999px;
  background: ${dark
    ? 'linear-gradient(180deg, rgba(5, 9, 20, 0.94) 0%, rgba(12, 18, 36, 0.88) 100%)'
    : 'linear-gradient(180deg, rgba(35, 40, 58, 0.09) 0%, rgba(35, 40, 58, 0.05) 100%)'};
  border: 1px solid ${t.rim};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 13px;
  cursor: grab;
  touch-action: none;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, ${dark ? '0.62' : '0.12'}), 0 1px 0 ${t.innerHi};
  transition: border-color 180ms ease, box-shadow 180ms ease;
}
.so-ratchet-track::before {
  /* 精密星盘机械刻痕标尺 */
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 2px;
  height: 4px;
  pointer-events: none;
  opacity: 0.42;
  background: repeating-linear-gradient(90deg, ${t.gold} 0px, ${t.gold} 1px, transparent 1px, transparent 8px);
}
.so-ratchet-track:hover { border-color: ${t.gold}; box-shadow: inset 0 2px 8px rgba(0,0,0,${dark ? '0.62' : '0.12'}), 0 0 14px ${t.roseDim}; }
.so-ratchet-track.dragging { cursor: grabbing; border-color: #FFF0CC; box-shadow: inset 0 2px 8px rgba(0,0,0,0.68), 0 0 18px ${t.roseDim}; }
.so-ratchet-fill {
  position: absolute;
  left: 2px;
  top: 2px;
  bottom: 2px;
  border-radius: 999px;
  overflow: hidden;
  background: linear-gradient(90deg, rgba(143, 217, 247, 0.50) 0%, rgba(238, 130, 171, 0.62) 55%, rgba(226, 196, 138, 0.80) 100%);
  background-size: 200% 100%;
  animation: soMenuAuraDrift 4s ease-in-out infinite;
  pointer-events: none;
  transition: width 280ms cubic-bezier(0.22, 1.38, 0.36, 1);
}
.so-wheel-group[data-kind="model"] .so-ratchet-fill {
  background: linear-gradient(90deg, rgba(114, 198, 255, 0.52) 0%, rgba(182, 138, 255, 0.56) 50%, rgba(238, 130, 171, 0.72) 100%);
}
.so-ratchet-fill::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 38%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.42), transparent);
  animation: soPlasmaGlint 2.6s ease-in-out infinite;
}
.so-ratchet-track.dragging .so-ratchet-fill { transition: none !important; }
.so-ratchet-dot {
  position: relative;
  z-index: 2;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${dark ? 'rgba(226, 196, 138, 0.40)' : 'rgba(163, 120, 48, 0.42)'};
  transition: transform 160ms ease, background 160ms ease, opacity 160ms ease, box-shadow 160ms ease;
}
.so-ratchet-dot.on { background: #FFF8EC; transform: scale(1.3); box-shadow: 0 0 9px rgba(255, 248, 232, 0.85); }
.so-ratchet-dot.dim { opacity: 0.28; }
.so-ratchet-thumb {
  position: absolute;
  top: 50%;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  transform: translate(-50%, -50%) rotate(var(--so-rot, 0deg));
  background: radial-gradient(circle at 35% 32%, #FFFFFF 0%, #FCE9CA 46%, #EE82AB 100%);
  border: 1.5px solid #FFF9EE;
  box-shadow: 0 0 15px rgba(238, 130, 171, 0.88), 0 0 26px rgba(143, 217, 247, 0.52);
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  font-weight: 800;
  color: #140D18;
  pointer-events: none;
  transition: left 280ms cubic-bezier(0.22, 1.38, 0.36, 1), transform 240ms cubic-bezier(0.22, 1.38, 0.36, 1), box-shadow 180ms ease;
}
.so-ratchet-thumb::before {
  /* 外圈星盘旋转光环 */
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px dashed rgba(255, 236, 196, 0.65);
  pointer-events: none;
  animation: soOrbitSpin 8s linear infinite;
}
.so-wheel-group[data-kind="model"] .so-ratchet-thumb {
  background: radial-gradient(circle at 35% 32%, #FFFFFF 0%, #D9F5FF 48%, #8FD9F7 100%);
  box-shadow: 0 0 16px rgba(143, 217, 247, 0.92), 0 0 28px rgba(182, 138, 255, 0.56);
}
.so-wheel-group[data-tier="3"] .so-ratchet-track {
  border-color: #FFE29C;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.65), 0 0 18px rgba(255, 208, 118, 0.42);
}
.so-wheel-group[data-tier="3"] .so-ratchet-fill {
  background: linear-gradient(90deg, rgba(143, 217, 247, 0.65) 0%, rgba(238, 130, 171, 0.82) 38%, rgba(255, 206, 108, 0.94) 76%, rgba(255, 248, 216, 0.98) 100%);
  animation-duration: 1.8s;
}
.so-wheel-group[data-tier="3"] .so-ratchet-fill::after {
  animation-duration: 1.2s;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.72), transparent);
}
.so-wheel-group[data-tier="3"] .so-ratchet-thumb {
  width: 28px;
  height: 28px;
  background: radial-gradient(circle at 35% 32%, #FFFFFF 0%, #FFF5C8 42%, #FF9AC2 78%, #FFB95E 100%);
  border: 2px solid #FFFFFF;
  animation: soOverclockPulse 1.4s ease-in-out infinite;
}
.so-wheel-group[data-tier="3"] .so-ratchet-thumb::before {
  width: 38px;
  height: 38px;
  border-color: rgba(255, 232, 168, 0.92);
  animation-duration: 3.2s;
}
.so-wheel-group[data-tier="3"] .so-ratchet-thumb::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 224, 148, 0.85);
  pointer-events: none;
  animation: soUltraRingExpand 1.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}
.so-wheel-group[data-tier="3"] .so-ratchet-labels span.on {
  background: linear-gradient(135deg, #EE82AB, #FFE094);
  color: #160B14;
  border-color: transparent;
  box-shadow: 0 0 12px rgba(255, 214, 130, 0.65);
}
.so-ratchet-track.dragging .so-ratchet-thumb {
  transition: none !important;
  transform: translate(-50%, -50%) rotate(var(--so-rot, 0deg)) scale(1.18);
  box-shadow: 0 0 22px rgba(255, 224, 152, 1), 0 0 36px rgba(238, 130, 171, 0.85);
}
.so-wspark {
  position: absolute;
  top: 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #FFF6DC;
  box-shadow: 0 0 8px #EE82AB, 0 0 12px #8FD9F7;
  pointer-events: none;
  z-index: 8;
  animation: soSparkPop 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.so-ratchet-labels {
  display: flex;
  justify-content: space-between;
  gap: 2px;
  margin-top: 7px;
  padding: 0 2px;
  font-size: 10px;
  color: ${t.mutedFg};
}
.so-ratchet-labels span {
  cursor: pointer;
  padding: 2px 5px;
  border-radius: 6px;
  border: 1px solid transparent;
  transition: color 140ms ease, background 140ms ease, border-color 140ms ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 78px;
}
.so-ratchet-labels span:hover { color: ${t.goldBright}; background: ${t.goldSoft}; }
.so-ratchet-labels span.on { color: ${t.goldBright}; font-weight: 700; border-color: ${t.goldDim}; background: ${t.goldSoft}; }

/* 输入框右下角「上下文环形微表」 */
.so-ctx-ring-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 7px;
  border-radius: 99px;
  border: 1px solid ${t.goldDim};
  background: ${dark ? 'rgba(13, 19, 38, 0.72)' : 'rgba(254, 251, 246, 0.88)'};
  color: ${t.mutedFg};
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  margin-left: 4px;
  transition: border-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
}
.so-ctx-ring-btn:hover { border-color: ${t.gold}; color: ${t.goldBright}; box-shadow: 0 0 10px ${t.roseDim}; }
.surface-composer-card:focus-within {
  border-color: ${t.gold} !important;
  box-shadow:
    ${t.shadow},
    0 0 0 1px ${t.goldDim},
    0 0 32px ${t.roseDim},
    inset 0 0 0 1px ${t.innerHi},
    inset 22px 0 32px -18px ${dark ? 'rgba(143, 217, 247, 0.34)' : 'rgba(43, 125, 168, 0.20)'},
    inset -22px 0 32px -18px ${dark ? 'rgba(226, 196, 138, 0.34)' : 'rgba(163, 120, 48, 0.22)'} !important;
}
.surface-composer-card [contenteditable="true"],
.surface-composer-card textarea {
  caret-color: ${t.rose} !important;
}
.surface-composer-card [contenteditable="true"]::selection,
.surface-composer-card textarea::selection {
  background: ${dark ? 'rgba(238, 130, 171, 0.34)' : 'rgba(190, 62, 104, 0.22)'} !important;
}
/* 输入框顶部左侧「少偶」浮雕铭牌（与右上双桌宠左右平衡） */
.so-comp-crest {
  position: absolute;
  left: 20px;
  bottom: calc(100% - 1px);
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 21px;
  padding: 0 10px 0 8px;
  border-radius: 10px 10px 0 0;
  border: 1px solid ${t.rim};
  border-bottom: 0;
  background: ${dark
    ? 'linear-gradient(135deg, rgba(18, 25, 50, 0.92) 0%, rgba(28, 20, 40, 0.90) 100%)'
    : 'linear-gradient(135deg, rgba(254, 252, 248, 0.95) 0%, rgba(249, 243, 234, 0.94) 100%)'};
  color: ${t.gold};
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  pointer-events: none;
  user-select: none;
  box-shadow: inset 0 1px 0 ${t.innerHi}, 0 -4px 14px rgba(0, 0, 0, ${dark ? '0.26' : '0.06'});
}
.so-comp-crest .so-crest-sep { color: ${t.rose}; opacity: 0.85; }
.so-comp-crest svg { width: 11px; height: 11px; flex-shrink: 0; }
/* 输入框底部工具栏内嵌 Hana 快捷控件（紧贴 Gemini Neon 高 右侧，原生融为一体！） */
.so-tb-inline {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  padding-left: 7px;
  border-left: 1px solid ${t.goldDim};
  pointer-events: auto;
  user-select: none;
  flex-shrink: 0;
}
.so-mb-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 7px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: ${t.mutedFg};
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
}
.so-mb-pill:hover {
  border-color: ${t.goldDim};
  color: ${t.goldBright};
  background: ${dark ? 'rgba(226, 196, 138, 0.12)' : 'rgba(163, 120, 48, 0.10)'};
}
.so-mb-pill.on {
  color: ${dark ? '#9CF4CB' : '#1A7A50'};
  background: ${dark ? 'rgba(124, 232, 181, 0.10)' : 'rgba(26, 122, 80, 0.08)'};
}
.so-mb-pill.ico {
  padding: 0 5px;
  color: ${t.gold};
}
.so-mb-pill svg {
  display: inline-block;
  flex-shrink: 0;
}
.so-mb-pill.draft {
  border-color: ${t.rose};
  color: ${dark ? '#FFD7E6' : '#A62351'};
  background: ${t.roseDim};
}
/* 输入框内部双魂暗纹层（左：少女六翼霜月 / 右：木偶动态发条齿轮） */
.so-comp-art {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}
.so-comp-art-left {
  position: absolute;
  left: -8px;
  top: -10px;
  width: 155px;
  height: 115px;
  color: ${dark ? '#AEE3FA' : '#3E7299'};
  animation: soCompFeatherFloat 6.5s ease-in-out infinite;
}
.so-comp-art-right {
  position: absolute;
  right: -10px;
  bottom: -14px;
  width: 165px;
  height: 115px;
  color: ${dark ? '#E2C48A' : '#9E7328'};
  opacity: ${dark ? '0.18' : '0.13'};
  transition: opacity 260ms ease;
}
.surface-composer-card:focus-within .so-comp-art-right { opacity: ${dark ? '0.26' : '0.19'}; }
.so-comp-art-right .so-cg-cw  { animation: soSpinCW 26s linear infinite; transform-origin: center; transform-box: fill-box; }
.so-comp-art-right .so-cg-ccw { animation: soSpinCCW 17s linear infinite; transform-origin: center; transform-box: fill-box; }
.surface-composer-card.so-typing .so-comp-art-right .so-cg-cw  { animation-duration: 5.5s; }
.surface-composer-card.so-typing .so-comp-art-right .so-cg-ccw { animation-duration: 3.6s; }
.so-comp-engraving {
  position: absolute;
  left: 50%;
  bottom: 5px;
  transform: translateX(-50%);
  font-size: 9px;
  letter-spacing: 0.22em;
  color: ${t.gold};
  opacity: 0.26;
  white-space: nowrap;
  transition: opacity 240ms ease;
}
.surface-composer-card:focus-within .so-comp-engraving { opacity: 0.48; }
/* 底部工具栏按钮微光镀金药丸 */
.surface-composer-card button:not([aria-label*="Send"]):not([aria-label*="发送"]):not([type="submit"]):hover {
  background: ${dark ? 'rgba(226, 196, 138, 0.13)' : 'rgba(163, 120, 48, 0.11)'} !important;
  box-shadow: inset 0 0 0 1px ${t.goldDim} !important;
}
.surface-composer-card button[aria-label*="Send"],
.surface-composer-card button[aria-label*="发送"],
.surface-composer-card button[type="submit"] {
  background: linear-gradient(135deg, ${t.rose} 0%, ${t.gold} 100%) !important;
  color: #140D18 !important; border: 1px solid ${t.goldBright} !important;
  box-shadow: 0 0 14px ${t.roseDim}, inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
  transition: transform 140ms ease, box-shadow 180ms ease !important;
}
.surface-composer-card button[aria-label*="Send"]:hover,
.surface-composer-card button[aria-label*="发送"]:hover,
.surface-composer-card button[type="submit"]:hover {
  transform: scale(1.05);
  box-shadow: 0 0 22px ${t.roseDim}, 0 0 10px ${t.goldDim}, inset 0 1px 0 rgba(255, 255, 255, 0.65) !important;
}
.surface-composer-card button[aria-label*="Send"] svg,
.surface-composer-card button[aria-label*="发送"] svg,
.surface-composer-card button[type="submit"] svg { color: #140D18 !important; }

/* 9. 弹窗、菜单、滚动条 */
[role="dialog"]:not(.agy-office-preview-host),
[role="menu"],
.agy-fastpick.surface-glass,
.quick-input-widget.surface-glass {
  background: ${t.popoverBg} !important;
  ${blur > 0 ? `backdrop-filter: blur(20px) saturate(142%) !important;` : ''}
  border: 1.5px solid ${t.rim} !important; border-radius: 16px !important;
  box-shadow: ${t.shadow}, inset 0 1px 0 ${t.innerHi} !important;
}
[data-testid="settings-sidebar"] { border-right: 1px solid ${t.rim} !important; }
[data-testid="settings-search-input"] { border-color: ${t.rim} !important; background: ${dark ? 'rgba(10, 14, 28, 0.74)' : 'rgba(255, 253, 250, 0.92)'} !important; }
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: linear-gradient(180deg, ${t.goldDim}, ${t.roseDim}); border: 1.5px solid transparent; background-clip: padding-box; border-radius: 99px; }
::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, ${t.gold}, ${t.rose}); }

/* 10. 角饰动效（月相命座环 & 桑多涅加速发条） */
@keyframes soSpinCW { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes soSpinCCW { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
@keyframes soFloat { 0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.72; } 50% { transform: translate3d(0, -5px, 0); opacity: 0.95; } }
@keyframes soMoonPulse { 0%, 100% { filter: drop-shadow(0 0 6px rgba(143, 217, 247, 0.45)); } 50% { filter: drop-shadow(0 0 18px rgba(238, 130, 171, 0.85)); } }
.so-spin-slow { animation: soSpinCW 12s linear infinite; }
#shaoou-fx .so-gear-cw  { animation: soSpinCW 24s linear infinite; transform-origin: center; transform-box: fill-box; }
#shaoou-fx .so-gear-ccw { animation: soSpinCCW 16s linear infinite; transform-origin: center; transform-box: fill-box; }
#shaoou-fx .so-key      { animation: soSpinCW 18s linear infinite; transform-origin: center; transform-box: fill-box; }
#shaoou-fx .so-moon-orb { animation: soSpinCW 62s linear infinite; transform-origin: center; transform-box: fill-box; }
#shaoou-fx .so-moon-box { animation: soFloat 7s ease-in-out infinite; }
#shaoou-fx.so-busy .so-gear-cw  { animation-duration: 4.5s !important; }
#shaoou-fx.so-busy .so-gear-ccw { animation-duration: 3.0s !important; }
#shaoou-fx.so-busy .so-key      { animation-duration: 2.6s !important; filter: drop-shadow(0 0 12px rgba(226, 196, 138, 0.9)); }
#shaoou-fx.so-busy .so-moon-box { animation: soMoonPulse 2.4s ease-in-out infinite; }
.so-busy-indicator-on .so-spin-slow { animation-duration: 1.8s !important; filter: drop-shadow(0 0 5px rgba(226, 196, 138, 0.85)); }

/* 11. 活体双人 Q 版桌宠 v4.0（弹性挤压物理 + 巡逻漫步 + 表情粒子 + 快捷回复卡） */
@keyframes soPetColSway {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-1.8deg) scale(1, 1); }
  50% { transform: translate3d(0, -3.5px, 0) rotate(2.2deg) scale(0.99, 1.02); }
}
@keyframes soPetSanBreath {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(1deg) scale(1, 1); }
  50% { transform: translate3d(0, -2.2px, 0) rotate(-1.4deg) scale(1.01, 0.99); }
}
@keyframes soPetSquishHop {
  0%   { transform: translate3d(0, 0, 0) scale(1, 1); }
  18%  { transform: translate3d(0, 3px, 0) scale(1.12, 0.87); }
  48%  { transform: translate3d(0, -13px, 0) scale(0.93, 1.09); }
  76%  { transform: translate3d(0, 2px, 0) scale(1.06, 0.94); }
  100% { transform: translate3d(0, 0, 0) scale(1, 1); }
}
@keyframes soPetShake {
  0%, 100% { transform: translate3d(0, -2px, 0) rotate(0deg) scale(1.03, 0.98); }
  22% { transform: translate3d(-3px, -5px, 0) rotate(-6deg) scale(0.97, 1.04); }
  50% { transform: translate3d(3px, -3px, 0) rotate(6deg) scale(1.04, 0.97); }
  76% { transform: translate3d(-2px, -4px, 0) rotate(-4deg) scale(0.98, 1.03); }
}
@keyframes soPetWiggle {
  0%, 100% { transform: translate3d(0, -1px, 0) rotate(-3.5deg) scale(1.02, 0.98); }
  50% { transform: translate3d(0, -4.5px, 0) rotate(3.8deg) scale(0.98, 1.03); }
}
@keyframes soPetSleep {
  0%, 100% { transform: translate3d(0, 4px, 0) rotate(-4deg) scale(1.02, 0.96); }
  50% { transform: translate3d(0, 6px, 0) rotate(-7deg) scale(1.04, 0.94); }
}
@keyframes soPetTypeBob {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1, 1); }
  45% { transform: translate3d(0, -5px, 0) scale(0.96, 1.05); }
}
@keyframes soPetSparkRise {
  0%   { opacity: 0; transform: translate3d(0, 4px, 0) scale(0.6); }
  22%  { opacity: 1; transform: translate3d(var(--dx, 0px), -10px, 0) scale(1.08); }
  100% { opacity: 0; transform: translate3d(var(--dx2, 4px), -34px, 0) scale(0.82); }
}
@keyframes soPetPopIn {
  from { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.95); }
  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
.so-pet-dock {
  position: absolute;
  right: 18px;
  bottom: calc(100% - 5px);
  z-index: 65;
  display: inline-flex;
  align-items: flex-end;
  pointer-events: auto;
  user-select: none;
  transition: transform 1100ms cubic-bezier(0.22, 1, 0.36, 1);
}
.so-pet-dock::after {
  content: "";
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 2px;
  height: 7px;
  border-radius: 99px;
  background: radial-gradient(ellipse at center, ${t.roseDim} 0%, ${t.goldDim} 52%, transparent 80%);
  filter: blur(4px);
  pointer-events: none;
  z-index: 1;
}
.so-pet-stage {
  display: inline-flex;
  align-items: flex-end;
  transition: transform 260ms ease-out;
}
.so-pet-actor {
  position: relative;
  display: inline-flex;
  align-items: flex-end;
  cursor: pointer;
  transform-origin: center bottom;
  transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease, filter 200ms ease;
}
.so-pet-col { z-index: 2; animation: soPetColSway 4.1s ease-in-out infinite; }
.so-pet-san { z-index: 3; margin-left: -10px; animation: soPetSanBreath 3.4s ease-in-out infinite; }
.so-pet-img {
  display: block; height: 66px; width: auto; pointer-events: none;
  filter: drop-shadow(0 5px 11px rgba(4, 8, 22, ${dark ? '0.54' : '0.20'}));
  transition: transform 180ms ease, filter 180ms ease;
}
.so-pet-san .so-pet-img { height: 64px; }
.so-pet-actor:hover .so-pet-img {
  filter: drop-shadow(0 0 11px ${t.roseDim}) drop-shadow(0 6px 14px rgba(4, 8, 22, 0.45));
}
.so-pet-col.so-act-tease { animation: none !important; transform: translate3d(13px, -3px, 0) rotate(8deg) !important; }
.so-pet-col.so-act-eat   { animation: soPetWiggle 0.85s ease-in-out infinite !important; }
.so-pet-col.so-act-sleep { animation: soPetSleep 3.2s ease-in-out infinite !important; }
.so-pet-san.so-act-fluster { animation: soPetShake 0.42s ease-in-out infinite !important; }
.so-pet-san.so-act-lean  { animation: none !important; transform: translate3d(-7px, -2px, 0) rotate(-6deg) !important; }
.so-pet-san.so-act-poked { animation: none !important; transform: translate3d(2px, -2px, 0) rotate(3deg) scale(1.03, 0.98) !important; }
.so-pet-actor.so-act-hide { animation: none !important; transform: translate3d(0, 38px, 0) scale(0.84) !important; opacity: 0.12 !important; }
.so-pet-actor.so-act-hop  { animation: soPetSquishHop 0.62s cubic-bezier(0.22, 1, 0.36, 1) 1 !important; }
.so-pet-actor.so-act-bob  { animation: soPetTypeBob 0.34s ease-out 1 !important; }
.so-pet-spark {
  position: absolute; left: 50%; top: -4px; font-size: 12px; font-weight: 700; pointer-events: none; z-index: 12;
  color: ${t.rose}; text-shadow: 0 0 8px ${t.roseDim};
  animation: soPetSparkRise 1.15s ease-out forwards;
}
.so-pet-emote {
  position: absolute; left: 50%; bottom: calc(100% + 3px);
  transform: translateX(-50%) translateY(5px);
  padding: 2.5px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 600; white-space: nowrap;
  color: ${t.fg}; background: ${t.popoverBg}; border: 1px solid ${t.gold};
  box-shadow: 0 4px 14px rgba(0, 0, 0, ${dark ? '0.44' : '0.14'});
  opacity: 0; pointer-events: none; z-index: 10;
  transition: opacity 220ms ease, transform 220ms ease;
}
.so-pet-emote.show { opacity: 1; transform: translateX(-50%) translateY(0); }
.so-pet-alert {
  position: absolute; right: -8px; top: -10px; padding: 2px 7px; border-radius: 999px;
  font-size: 9.5px; font-weight: 700; letter-spacing: 0.05em; color: #140D18;
  background: linear-gradient(135deg, ${t.rose}, ${t.gold}); border: 1px solid #FFF5E2;
  box-shadow: 0 0 14px ${t.roseDim}; pointer-events: none; z-index: 11;
  opacity: 0; transform: scale(0.75); transition: opacity 220ms ease, transform 220ms ease;
}
.so-pet-alert.show { opacity: 1; transform: scale(1); }
.so-pet-popup {
  position: absolute; right: 0; bottom: calc(100% + 12px); width: 336px; max-width: min(354px, 86vw);
  padding: 13px; border-radius: 16px; border: 1.5px solid ${t.gold};
  background: ${t.popoverBg}; color: ${t.fg};
  backdrop-filter: blur(22px) saturate(148%); box-shadow: ${t.shadow}, inset 0 1px 0 ${t.innerHi};
  z-index: 95; display: none; animation: soPetPopIn 180ms ease-out;
}
.so-pet-popup.open { display: block; }
.so-pet-pop-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-bottom: 9px; padding-bottom: 7px; border-bottom: 1px solid ${t.goldDim};
}
.so-pet-pop-title { font-size: 12px; font-weight: 700; color: ${t.gold}; letter-spacing: 0.06em; }
.so-pet-pop-ctrls { display: inline-flex; align-items: center; gap: 5px; }
.so-pet-auto-lbl { display: inline-flex; align-items: center; gap: 4px; font-size: 10.5px; color: ${t.mutedFg}; cursor: pointer; }
.so-pet-auto-lbl input { accent-color: ${t.rose}; margin: 0; cursor: pointer; }
.so-pet-mini-btn {
  height: 22px; min-width: 22px; padding: 0 5px; border-radius: 99px;
  border: 1px solid ${t.rim}; background: transparent; color: ${t.gold};
  cursor: pointer; font-size: 11px; line-height: 1; display: inline-flex; align-items: center; justify-content: center;
}
.so-pet-mini-btn:hover { background: ${t.roseDim}; border-color: ${t.gold}; }
.so-pet-opts { display: flex; flex-direction: column; gap: 6px; }
.so-opt-btn {
  display: flex; align-items: flex-start; gap: 8px; width: 100%; text-align: left;
  padding: 8px 10px; border-radius: 11px; border: 1px solid ${t.goldDim};
  background: ${t.goldSoft}; color: ${t.fg}; cursor: pointer;
  transition: transform 120ms ease, border-color 150ms ease, background 150ms ease, box-shadow 150ms ease;
}
.so-opt-btn:hover { transform: translateY(-1px); border-color: ${t.gold}; background: ${t.selectedBg}; box-shadow: 0 0 14px ${t.roseDim}; }
.so-opt-key {
  flex-shrink: 0; width: 20px; height: 20px; border-radius: 6px; margin-top: 1px;
  background: linear-gradient(135deg, ${t.rose}, ${t.gold}); color: #140D18;
  font-size: 11px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center;
}
.so-opt-text { font-size: 12px; line-height: 1.42; word-break: break-word; }
.so-opt-other { border-style: dashed; background: transparent; color: ${t.mutedFg}; }
.so-opt-other .so-opt-key { background: ${t.goldDim}; color: ${t.gold}; }
.so-opt-other:hover { color: ${t.fg}; }

/* === v9.3 Smart Code Block Bar + ShaoOu Side-by-Side Floating Code Spotlight === */
.so-code-enhanced { position: relative !important; transition: box-shadow 240ms ease, outline-color 240ms ease; }
.so-code-spotlight-target {
  outline: 1.5px solid ${t.gold} !important;
  box-shadow: 0 0 0 3px ${t.roseDim}, 0 0 32px rgba(143, 217, 247, 0.28) !important;
  border-radius: 12px !important;
}
.so-code-bar {
  display: flex !important; align-items: center; justify-content: space-between; gap: 8px;
  padding: 5px 10px; margin: 4px 0; border-radius: 10px;
  background: ${dark ? 'linear-gradient(135deg, rgba(18, 25, 48, 0.92), rgba(34, 20, 38, 0.90))' : 'linear-gradient(135deg, rgba(250, 247, 240, 0.94), rgba(246, 236, 240, 0.92))'};
  border: 1px solid ${t.goldDim};
  box-shadow: 0 4px 16px rgba(0,0,0,${dark ? '0.32' : '0.08'}), inset 0 1px 0 rgba(255,255,255,0.12);
  font-family: "Segoe UI", "Microsoft YaHei UI", system-ui, sans-serif;
  font-size: 11px; color: ${t.mutedFg}; user-select: none; position: relative; z-index: 6;
}
.so-code-meta { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: ${t.gold}; }
.so-code-lines { color: ${t.mutedFg}; font-weight: 500; }
.so-code-acts { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.so-code-btn {
  appearance: none; border: 1px solid ${t.goldDim}; border-radius: 999px;
  background: rgba(255, 255, 255, ${dark ? '0.07' : '0.62'}); color: ${t.fg};
  padding: 2px 9px; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 150ms ease;
}
.so-code-btn:hover { border-color: ${t.gold}; background: ${t.roseDim}; transform: translateY(-1px); }
.so-code-btn.so-cb-explain {
  border-color: ${t.rose};
  background: linear-gradient(135deg, rgba(143, 217, 247, 0.22), rgba(238, 130, 171, 0.28));
  color: ${dark ? '#FFF4FA' : '#6A1638'};
}
.so-code-btn.so-cb-explain.active,
.so-code-btn.so-cb-explain:hover {
  background: linear-gradient(135deg, ${t.rose}, ${t.gold});
  color: #160D1C; border-color: transparent;
  box-shadow: 0 0 14px rgba(238, 130, 171, 0.48);
}
.so-code-collapsed {
  max-height: 176px !important; overflow: hidden !important; position: relative !important;
}
.so-code-expand-foot {
  position: absolute; left: 0; right: 0; bottom: 0; height: 54px;
  display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px;
  background: linear-gradient(180deg, transparent 0%, ${dark ? 'rgba(12, 17, 34, 0.95)' : 'rgba(246, 243, 236, 0.96)'} 76%);
  z-index: 6; pointer-events: none;
}
.so-code-expand-foot button {
  pointer-events: auto; appearance: none;
  border: 1px solid ${t.gold}; border-radius: 999px;
  background: ${dark ? 'rgba(22, 30, 56, 0.96)' : 'rgba(255, 252, 246, 0.96)'};
  color: ${t.gold}; padding: 3px 13px; font-size: 11px; font-weight: 650;
  cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.38);
}
.so-code-expand-foot button:hover { background: linear-gradient(135deg, ${t.rose}, ${t.gold}); color: #160D1C; border-color: transparent; }

/* Floating Dual-Harbinger Side-by-Side Code Annotator (Pure Screen Overlay, Zero File Edits!) */
@keyframes soSpotLeftIn {
  from { opacity: 0; transform: translateX(-22px) scale(0.95); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes soSpotRightIn {
  from { opacity: 0; transform: translateX(22px) scale(0.95); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
#shaoou-code-spotlight {
  position: fixed; inset: 0; z-index: 2147482940; pointer-events: none;
  font-family: "Segoe UI", "Microsoft YaHei UI", system-ui, sans-serif;
}
.so-spot-card {
  position: fixed; width: 276px; pointer-events: auto;
  border-radius: 18px; padding: 13px 14px 12px;
  background: ${dark ? 'linear-gradient(155deg, rgba(16, 24, 48, 0.95), rgba(12, 16, 34, 0.94))' : 'linear-gradient(155deg, rgba(254, 252, 248, 0.97), rgba(246, 241, 232, 0.96))'};
  color: ${t.fg};
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  box-shadow: 0 20px 48px rgba(0,0,0,${dark ? '0.58' : '0.20'}), inset 0 1px 0 rgba(255,255,255,0.22);
}
.so-spot-card.columbina {
  border: 1.5px solid ${dark ? 'rgba(143, 217, 247, 0.72)' : 'rgba(54, 134, 178, 0.58)'};
  box-shadow: 0 20px 48px rgba(0,0,0,${dark ? '0.58' : '0.20'}), 0 0 26px rgba(143, 217, 247, 0.22), inset 0 1px 0 rgba(255,255,255,0.22);
  animation: soSpotLeftIn 260ms cubic-bezier(0.22, 1.28, 0.36, 1) both;
}
.so-spot-card.sandrone {
  border: 1.5px solid ${dark ? 'rgba(238, 130, 171, 0.72)' : 'rgba(190, 62, 104, 0.55)'};
  box-shadow: 0 20px 48px rgba(0,0,0,${dark ? '0.58' : '0.20'}), 0 0 26px rgba(238, 130, 171, 0.22), inset 0 1px 0 rgba(255,255,255,0.22);
  animation: soSpotRightIn 260ms cubic-bezier(0.22, 1.28, 0.36, 1) both;
}
.so-spot-beam {
  position: absolute; top: 38px; width: 22px; height: 2px; pointer-events: none;
}
.so-spot-card.columbina .so-spot-beam {
  right: -22px; background: linear-gradient(90deg, #8FD9F7, rgba(143,217,247,0));
}
.so-spot-card.sandrone .so-spot-beam {
  left: -22px; background: linear-gradient(270deg, #EE82AB, rgba(238,130,171,0));
}
@keyframes soStandeePopLeft {
  from { opacity: 0; transform: translate(-10px, 14px) scale(0.92); }
  to   { opacity: 1; transform: translate(0, 0) scale(1); }
}
@keyframes soStandeePopRight {
  from { opacity: 0; transform: translate(10px, 14px) scale(0.92); }
  to   { opacity: 1; transform: translate(0, 0) scale(1); }
}
.so-spot-standee {
  position: absolute; bottom: calc(100% - 2px); height: 158px; width: auto; max-width: 248px;
  object-fit: contain; pointer-events: none; user-select: none;
  transform-origin: bottom center;
  transition: transform 260ms cubic-bezier(0.22, 1.28, 0.36, 1), filter 260ms ease;
}
.so-spot-card.columbina .so-spot-standee {
  right: -12px;
  filter: drop-shadow(0 8px 18px rgba(0,0,0,0.48)) drop-shadow(0 0 12px rgba(143,217,247,0.30));
  animation: soStandeePopLeft 320ms cubic-bezier(0.22, 1.28, 0.36, 1) both;
}
.so-spot-card.sandrone .so-spot-standee {
  left: -14px;
  filter: drop-shadow(0 8px 18px rgba(0,0,0,0.48)) drop-shadow(0 0 12px rgba(238,130,171,0.30));
  animation: soStandeePopRight 320ms cubic-bezier(0.22, 1.28, 0.36, 1) both;
}
.so-spot-card.columbina:hover .so-spot-standee {
  transform: translateY(-3px) rotate(1.2deg);
}
.so-spot-card.sandrone:hover .so-spot-standee {
  transform: translateY(-3px) rotate(-1.2deg);
}
@media (max-height: 760px) {
  .so-spot-standee { height: 126px; max-width: 216px; }
}
.so-spot-head {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  margin-bottom: 8px; padding-top: 4px;
}
.so-spot-name {
  font-size: 12.5px; font-weight: 800; letter-spacing: 0.2px;
}
.so-spot-card.columbina .so-spot-name { color: ${dark ? '#9CE4FF' : '#1A6992'}; }
.so-spot-card.sandrone .so-spot-name { color: ${dark ? '#FF9CC2' : '#A62856'}; }
.so-spot-badge {
  font-size: 10px; padding: 1px 7px; border-radius: 99px; font-weight: 700;
  background: rgba(255,255,255,${dark ? '0.09' : '0.65'}); border: 1px solid ${t.goldDim}; color: ${t.gold};
}
.so-spot-close {
  border: none; background: none; color: ${t.mutedFg}; font-size: 15px; line-height: 1;
  cursor: pointer; padding: 0 2px;
}
.so-spot-close:hover { color: ${t.fg}; }
.so-spot-sec {
  margin-bottom: 8px; padding: 7px 9px; border-radius: 11px;
  background: rgba(255,255,255,${dark ? '0.045' : '0.58'});
  border: 1px solid ${t.goldDim};
}
.so-spot-sec-t { font-size: 10.5px; font-weight: 700; color: ${t.gold}; margin-bottom: 4px; }
.so-spot-list { margin: 0; padding-left: 15px; font-size: 11.5px; line-height: 1.5; color: ${t.fg}; }
.so-spot-list li { margin-bottom: 3px; }
.so-spot-quote {
  font-size: 11px; font-style: italic; color: ${t.mutedFg}; line-height: 1.45; margin-top: 4px;
}
.so-spot-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: 8px;
}
.so-spot-note { font-size: 10px; color: ${t.mutedFg}; }
.so-spot-ask {
  border: 1px solid ${t.gold}; border-radius: 999px;
  background: linear-gradient(135deg, rgba(238,130,171,0.22), rgba(226,196,138,0.22));
  color: ${t.fg}; padding: 3px 10px; font-size: 10.5px; font-weight: 650; cursor: pointer;
}
.so-spot-ask:hover { background: linear-gradient(135deg, ${t.rose}, ${t.gold}); color: #160D1C; border-color: transparent; }

${bundle.userCss || ''}
`;
    }

    // =========================================================================
    // 2. DUAL-LAYER GPU CROSSFADE WALLPAPER & AMBIENT FX
    // =========================================================================
    function buildMoonRingSvg(dark) {
      const s = dark ? '#DCE8FF' : '#586A9C';
      const r = dark ? '#EE82AB' : '#BE3E68';
      return `<svg viewBox="0 0 180 180" width="144" height="144" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g class="so-moon-orb" opacity="0.80">
          <circle cx="90" cy="90" r="74" stroke="${s}" stroke-width="0.9" stroke-dasharray="3 5" opacity="0.62"/>
          <circle cx="90" cy="90" r="58" stroke="${r}" stroke-width="0.7" opacity="0.44"/>
          <polygon points="90,16 142,38 164,90 142,142 90,164 38,142 16,90 38,38" stroke="${s}" stroke-width="0.55" opacity="0.30"/>
          <circle cx="90" cy="16" r="5" fill="${s}"/>
          <path d="M142 33 A5 5 0 1 1 142 43 A3 5 0 1 0 142 33 Z" fill="${s}"/>
          <circle cx="164" cy="90" r="4.5" fill="${r}"/>
          <circle cx="90" cy="164" r="4.5" stroke="${s}" stroke-width="1.2"/>
          <circle cx="16" cy="90" r="4.5" fill="${s}" opacity="0.8"/>
        </g>
        <path d="M88 66 A24 24 0 1 0 88 114 A17 24 0 1 1 88 66 Z" fill="${s}" fill-opacity="0.22" stroke="${s}" stroke-width="1"/>
        <path d="M90 74 L94 86 L106 90 L94 94 L90 106 L86 94 L74 90 L86 86 Z" fill="${r}" fill-opacity="0.55" stroke="#FFFFFF" stroke-width="0.6"/>
      </svg>`;
    }

    function buildClockworkSvg(dark) {
      const g = dark ? '#E2C48A' : '#9B7228';
      const c = dark ? '#C94D60' : '#A83348';
      const gear = (cx, cy, ro, ri, n) => {
        let d = '';
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * Math.PI * 2;
          const a1 = ((i + 0.22) / n) * Math.PI * 2;
          const a2 = ((i + 0.50) / n) * Math.PI * 2;
          const a3 = ((i + 0.72) / n) * Math.PI * 2;
          d += (i === 0 ? 'M' : 'L') + `${(cx + Math.cos(a0) * ri).toFixed(1)},${(cy + Math.sin(a0) * ri).toFixed(1)}`
            + `L${(cx + Math.cos(a1) * ro).toFixed(1)},${(cy + Math.sin(a1) * ro).toFixed(1)}`
            + `L${(cx + Math.cos(a2) * ro).toFixed(1)},${(cy + Math.sin(a2) * ro).toFixed(1)}`
            + `L${(cx + Math.cos(a3) * ri).toFixed(1)},${(cy + Math.sin(a3) * ri).toFixed(1)}`;
        }
        return d + 'Z';
      };
      return `<svg viewBox="0 0 180 180" width="142" height="142" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g class="so-gear-cw" opacity="0.70">
          <path d="${gear(108, 112, 48, 41, 14)}" stroke="${g}" stroke-width="1.4" fill="${g}" fill-opacity="0.08"/>
          <circle cx="108" cy="112" r="30" stroke="${g}" stroke-width="1.1" stroke-dasharray="5 4"/>
          <circle cx="108" cy="112" r="12" stroke="${c}" stroke-width="1.3"/>
        </g>
        <g class="so-gear-ccw" opacity="0.68">
          <path d="${gear(54, 138, 26, 21, 10)}" stroke="${g}" stroke-width="1.2" fill="${g}" fill-opacity="0.09"/>
          <circle cx="54" cy="138" r="7" fill="${g}" fill-opacity="0.65"/>
        </g>
        <g class="so-key" opacity="0.88">
          <circle cx="122" cy="48" r="13" stroke="${g}" stroke-width="2.6" fill="${g}" fill-opacity="0.1"/>
          <circle cx="148" cy="48" r="13" stroke="${g}" stroke-width="2.6" fill="${g}" fill-opacity="0.1"/>
          <rect x="132" y="58" width="6" height="22" rx="2" fill="${g}" fill-opacity="0.8"/>
          <circle cx="135" cy="48" r="4" fill="${g}"/>
        </g>
      </svg>`;
    }

    function stopParticles() {
      if (particleRaf) { cancelAnimationFrame(particleRaf); particleRaf = null; }
    }

    function startParticles(canvas, dark) {
      stopParticles();
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      const pts = [];
      for (let i = 0; i < 18; i++) {
        const kind = i < 9 ? (i % 2 === 0 ? 'feather' : 'cryo') : (i % 2 === 0 ? 'gear' : 'gold');
        pts.push({
          kind,
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          s: 3.5 + Math.random() * 6,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (kind === 'gold' || kind === 'cryo') ? -(0.14 + Math.random() * 0.24) : (0.18 + Math.random() * 0.30),
          r: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.014,
          a: 0.18 + Math.random() * 0.34,
          p: Math.random() * Math.PI * 2,
        });
      }

      let last = 0;
      const tick = (now) => {
        particleRaf = requestAnimationFrame(tick);
        if (document.hidden || !windowFocused || now - last < 40) return; // Yield 0% CPU when blurred!
        last = now;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const pt of pts) {
          pt.p += 0.02;
          pt.x += pt.vx + Math.sin(pt.p) * 0.20;
          pt.y += pt.vy;
          pt.r += pt.vr;
          if (pt.y > canvas.height + 20) { pt.y = -18; pt.x = Math.random() * canvas.width; }
          if (pt.y < -20) { pt.y = canvas.height + 18; pt.x = Math.random() * canvas.width; }
          if (pt.x > canvas.width + 20) pt.x = -18;
          if (pt.x < -20) pt.x = canvas.width + 18;
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.r);
          ctx.globalAlpha = pt.a * (dark ? 1 : 0.65);
          if (pt.kind === 'feather') {
            ctx.fillStyle = dark ? '#ECF2FF' : '#7A86A8';
            ctx.beginPath(); ctx.ellipse(0, 0, pt.s * 1.35, pt.s * 0.32, 0, 0, Math.PI * 2); ctx.fill();
          } else if (pt.kind === 'cryo') {
            ctx.fillStyle = dark ? '#8FD9F7' : '#2B7DA8';
            ctx.beginPath(); ctx.moveTo(0, -pt.s * 0.8); ctx.lineTo(pt.s * 0.55, 0); ctx.lineTo(0, pt.s * 0.8); ctx.lineTo(-pt.s * 0.55, 0); ctx.closePath(); ctx.fill();
          } else if (pt.kind === 'gear') {
            ctx.strokeStyle = dark ? '#E2C48A' : '#9B7228'; ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.arc(0, 0, pt.s * 0.52, 0, Math.PI * 2); ctx.stroke();
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2;
              ctx.beginPath(); ctx.moveTo(Math.cos(ang) * pt.s * 0.52, Math.sin(ang) * pt.s * 0.52); ctx.lineTo(Math.cos(ang) * pt.s * 0.86, Math.sin(ang) * pt.s * 0.86); ctx.stroke();
            }
          } else {
            ctx.fillStyle = dark ? '#F5DB9E' : '#A37830';
            ctx.beginPath(); ctx.arc(0, 0, Math.max(1.3, pt.s * 0.24), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      };
      particleRaf = requestAnimationFrame(tick);
    }

    function getActiveWallpaperSlide() {
      const slides = (bundle.assets && Array.isArray(bundle.assets.heroSlides)) ? bundle.assets.heroSlides : [];
      if (cfg.wallpaperSyncHero && slides.length > 0) {
        const s = slides[heroIndex % slides.length];
        if (s && s.uri) {
          return {
            uri: s.uri,
            position: s.position || 'center 22%',
            border: s.border || '#E2C48A',
            glow: s.glow || 'rgba(238, 130, 171, 0.34)',
          };
        }
      }
      return {
        uri: (bundle.assets && bundle.assets.wallpaper) ? bundle.assets.wallpaper : '',
        position: 'center center',
        border: '#E2C48A',
        glow: 'rgba(238, 130, 171, 0.34)',
      };
    }

    function applyDynamicAmbientChroma(slide) {
      try {
        const root = document.documentElement;
        if (!root || !slide) return;
        root.style.setProperty('--so-slide-accent', slide.border || '#E2C48A');
        root.style.setProperty('--so-slide-glow', slide.glow || 'rgba(238, 130, 171, 0.34)');
      } catch {}
    }

    function crossfadeWallpaper(instant) {
      if (!wpSlots[0] || !wpSlots[1] || !wpSlots[0].isConnected) return;
      const focus = !!cfg.focusMode;
      const effOpacity = focus ? Math.min(cfg.wallpaperOpacity, 0.16) : cfg.wallpaperOpacity;
      const slide = getActiveWallpaperSlide();
      applyDynamicAmbientChroma(slide);
      const pad = Math.max(0, cfg.wallpaperBlur * 2);
      // v8.2 高清锐度修复：模糊为 0 时彻底取消 CSS filter 与缩放重采样，确保 2K/4K 线条 1:1 锐利！
      const filt = cfg.wallpaperBlur > 0 ? `blur(${cfg.wallpaperBlur}px) saturate(1.04)` : 'none';

      for (const el of wpSlots) {
        el.style.inset = `-${pad}px`;
        el.style.filter = filt;
        el.style.imageRendering = '-webkit-optimize-contrast';
      }
      if (!slide.uri) {
        wpSlots[0].style.opacity = '0';
        wpSlots[1].style.opacity = '0';
        wpCurrentUri = '';
        return;
      }

      if (slide.uri === wpCurrentUri) {
        wpSlots[wpActiveSlot].style.opacity = String(effOpacity);
        wpSlots[wpActiveSlot].style.backgroundPosition = slide.position;
        return;
      }

      const nextSlot = 1 - wpActiveSlot;
      const incoming = wpSlots[nextSlot];
      const outgoing = wpSlots[wpActiveSlot];
      incoming.style.transition = instant ? 'none' : 'opacity 920ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      outgoing.style.transition = instant ? 'none' : 'opacity 920ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      incoming.style.backgroundImage = `url("${slide.uri}")`;
      incoming.style.backgroundPosition = slide.position;
      incoming.style.transform = 'none';
      incoming.style.zIndex = '2';
      outgoing.style.zIndex = '1';

      if (instant) {
        incoming.style.opacity = String(effOpacity);
        outgoing.style.opacity = '0';
      } else {
        void incoming.offsetWidth;
        incoming.style.opacity = String(effOpacity);
        outgoing.style.opacity = '0';
      }
      wpActiveSlot = nextSlot;
      wpCurrentUri = slide.uri;
    }

    function unmountLiveVideo() {
      if (wpVideoEl) {
        try {
          wpVideoEl.pause();
          wpVideoEl.removeAttribute('src');
          wpVideoEl.load(); // Triple-Zero Off-State: release decoder VRAM/RAM immediately!
          wpVideoEl.remove();
        } catch {}
        wpVideoEl = null;
        wpVideoUrl = '';
      }
    }

    function syncLiveVideoLayer(effOpacity) {
      const focus = !!cfg.focusMode;
      const url = (!focus && cfg.liveVideoEnabled && bundle.assets && bundle.assets.liveVideoUrl) ? bundle.assets.liveVideoUrl : '';
      if (!url || !wpLayer) {
        unmountLiveVideo();
        return false;
      }
      if (!wpVideoEl || !wpVideoEl.isConnected || wpVideoUrl !== url) {
        unmountLiveVideo();
        const v = document.createElement('video');
        v.className = 'so-wp-video';
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.autoplay = true;
        v.preload = 'metadata';
        v.style.cssText = `position:absolute;inset:-${Math.max(0, cfg.wallpaperBlur * 2)}px;width:calc(100% + ${Math.max(0, cfg.wallpaperBlur * 4)}px);height:calc(100% + ${Math.max(0, cfg.wallpaperBlur * 4)}px);object-fit:cover;z-index:2;opacity:${effOpacity};filter:blur(${cfg.wallpaperBlur}px) saturate(1.06);transition:opacity 420ms ease;pointer-events:none;`;
        v.src = url;
        const veil = wpLayer.querySelector('.so-wp-veil');
        if (veil) wpLayer.insertBefore(v, veil);
        else wpLayer.appendChild(v);
        if (windowFocused && !document.hidden) v.play().catch(() => {});
        wpVideoEl = v;
        wpVideoUrl = url;
      } else {
        wpVideoEl.style.opacity = String(effOpacity);
        wpVideoEl.style.filter = `blur(${cfg.wallpaperBlur}px) saturate(1.06)`;
        if (windowFocused && !document.hidden) {
          if (wpVideoEl.paused) wpVideoEl.play().catch(() => {});
        } else if (!wpVideoEl.paused) {
          wpVideoEl.pause();
        }
      }
      return true;
    }

    function renderWallpaperAndFx(dark) {
      const t = getTokens(dark);
      const focus = !!cfg.focusMode;
      const effOpacity = focus ? Math.min(cfg.wallpaperOpacity, 0.16) : cfg.wallpaperOpacity;
      const effScrim = focus ? Math.max(cfg.wallpaperScrim, 0.82) : cfg.wallpaperScrim;

      if (!wpLayer || !wpLayer.isConnected) {
        wpLayer = document.createElement('div');
        wpLayer.id = 'shaoou-wallpaper';
        wpLayer.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;';
        const base = document.createElement('div');
        base.className = 'so-wp-base';
        base.style.cssText = 'position:absolute;inset:0;';
        const slotA = document.createElement('div');
        const slotB = document.createElement('div');
        const slotCss = 'position:absolute;inset:0;background-size:cover;background-repeat:no-repeat;opacity:0;will-change:opacity,transform;';
        slotA.style.cssText = slotCss;
        slotB.style.cssText = slotCss;
        const veil = document.createElement('div');
        veil.className = 'so-wp-veil';
        veil.style.cssText = 'position:absolute;inset:0;z-index:4;transition:background 320ms ease;';
        wpLayer.append(base, slotA, slotB, veil);
        document.body.prepend(wpLayer);
        wpSlots = [slotA, slotB];
        wpActiveSlot = 0;
        wpCurrentUri = '';
      }

      const baseEl = wpLayer.querySelector('.so-wp-base');
      if (baseEl) baseEl.style.background = t.baseHex;
      const veilEl = wpLayer.querySelector('.so-wp-veil');
      if (veilEl) {
        const s = effScrim;
        // v8.2 高清通透暗角：中心极薄（让聊天背景 2K/4K 原画清晰锐利），仅边缘柔和压暗护眼
        veilEl.style.background = `radial-gradient(ellipse 76% 78% at 50% 48%, rgba(${t.scrimRgb},${(s * 0.42).toFixed(3)}) 0%, rgba(${t.scrimRgb},${(s * 0.72).toFixed(3)}) 68%, rgba(${t.scrimRgb},${(s * 0.94).toFixed(3)}) 100%)`;
      }

      const hasVideo = syncLiveVideoLayer(effOpacity);
      // Living Motion aurora shimmer for static wallpapers (Triple-Zero removed when off or video active!)
      let aurora = wpLayer.querySelector('.so-wp-aurora');
      const useLiving = !hasVideo && !focus && !!cfg.livingMotion;
      if (useLiving && !aurora) {
        aurora = document.createElement('div');
        aurora.className = 'so-wp-aurora';
        if (veilEl) wpLayer.insertBefore(aurora, veilEl);
        else wpLayer.appendChild(aurora);
      } else if (!useLiving && aurora) {
        aurora.remove();
      }
      if (wpSlots[0] && wpSlots[1]) {
        wpSlots[0].classList.toggle('so-wp-living', useLiving);
        wpSlots[1].classList.toggle('so-wp-living', useLiving);
      }
      if (!hasVideo) {
        crossfadeWallpaper(!wpCurrentUri);
      } else if (wpSlots[0] && wpSlots[1]) {
        wpSlots[0].style.opacity = '0';
        wpSlots[1].style.opacity = '0';
      }

      if (!fxLayer || !fxLayer.isConnected) {
        fxLayer = document.createElement('div');
        fxLayer.id = 'shaoou-fx';
        document.body.appendChild(fxLayer);
      }
      fxLayer.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden;';
      fxLayer.innerHTML = '';

      if (cfg.showParticles && !focus) {
        const cv = document.createElement('canvas');
        cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
        fxLayer.appendChild(cv);
        startParticles(cv, dark);
      } else {
        stopParticles();
      }

      if (cfg.showOrnamentFx && !focus) {
        const moon = document.createElement('div');
        moon.className = 'so-moon-box';
        moon.style.cssText = 'position:absolute;top:40px;right:16px;opacity:0.48;pointer-events:none;';
        moon.innerHTML = buildMoonRingSvg(dark);
        fxLayer.appendChild(moon);

        const gear = document.createElement('div');
        gear.style.cssText = 'position:absolute;right:12px;bottom:48px;opacity:0.44;pointer-events:none;';
        gear.innerHTML = buildClockworkSvg(dark);
        fxLayer.appendChild(gear);
      }
    }

    // =========================================================================
    // 3. HOME GALLERY CARD & LANDMARK DOM ENHANCER
    // =========================================================================
    function applyHeroSlideAccent(card, slide) {
      if (!card || !slide) return;
      if (slide.glow) card.style.setProperty('--so-hero-glow', slide.glow);
      if (slide.border) card.style.setProperty('--so-hero-border', slide.border);
    }

    function restartHeroProgBar(card) {
      if (!card) return;
      const bar = card.querySelector('.so-hero-prog');
      if (!bar) return;
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
    }

    function stopHeroTimer() {
      if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
    }

    function goHeroSlide(nextIdx) {
      const slides = (bundle.assets && Array.isArray(bundle.assets.heroSlides)) ? bundle.assets.heroSlides : [];
      if (slides.length <= 1) return;
      heroIndex = ((nextIdx % slides.length) + slides.length) % slides.length;
      const cur = slides[heroIndex];
      const card = document.querySelector('.so-hero-card');
      if (card) {
        card.querySelectorAll('img.so-hero-slide').forEach((im, i) => im.classList.toggle('active', i === heroIndex));
        card.querySelectorAll('.so-hero-dot').forEach((d, i) => d.classList.toggle('active', i === heroIndex));
        const cap = card.querySelector('.so-hero-cap-text');
        if (cap) cap.textContent = `✦ ${cur.caption} · 哥伦比娅 × 桑多涅`;
        const tag = card.querySelector('.so-hero-tag');
        if (tag) tag.textContent = `${heroIndex + 1} / ${slides.length}`;
        applyHeroSlideAccent(card, cur);
        restartHeroProgBar(card);
      }
      if (cfg.wallpaperSyncHero) crossfadeWallpaper(false);
    }

    function restartHeroTimer() {
      stopHeroTimer();
      const slides = (bundle.assets && Array.isArray(bundle.assets.heroSlides)) ? bundle.assets.heroSlides : [];
      if (!cfg.heroRotate || slides.length <= 1) return;
      if (!cfg.showHeroBanner && !cfg.wallpaperSyncHero) return;
      const ms = Math.max(5, Math.min(60, Number(cfg.heroIntervalSec) || 12)) * 1000;
      heroTimer = setInterval(() => {
        if (document.hidden || heroHoverPaused) return;
        if (!cfg.wallpaperSyncHero && !document.querySelector('.so-hero-card')) return;
        goHeroSlide(heroIndex + 1);
      }, ms);
    }

    function enhanceDom() {
      try {
        // 1. Titlebar ShaoOu crest
        const titleBar = document.querySelector('[data-testid="title-menu-bar"]');
        if (titleBar && !titleBar.querySelector('.so-title-crest')) {
          const crest = document.createElement('span');
          crest.className = 'so-title-crest';
          crest.innerHTML = `${SVG_CREST}<span>少偶 · 霜月奇械</span>`;
          titleBar.prepend(crest);
        }

        // 2. Home Greeting rotating gallery card
        const greeting = document.querySelector('[data-testid="home-greeting"]');
        const slides = (bundle.assets && Array.isArray(bundle.assets.heroSlides) && bundle.assets.heroSlides.length > 0)
          ? bundle.assets.heroSlides
          : (bundle.assets && bundle.assets.hero ? [{ id: 'hero', uri: bundle.assets.hero, caption: '「冬日列车与茶点」', position: 'center 18%' }] : []);
        if (greeting) {
          const existingHero = greeting.querySelector('.so-hero-card');
          if (cfg.showHeroBanner && slides.length > 0) {
            const sig = slides.map((s) => s.id + ':' + s.caption).join('|');
            if (!existingHero || heroSlideSig !== sig) {
              if (existingHero) existingHero.remove();
              heroSlideSig = sig;
              heroIndex = heroIndex % slides.length;
              const card = document.createElement('div');
              card.className = 'so-hero-card';
              card.title = '点击聆听茶会彩蛋语录（悬停可暂停轮播）';
              card.innerHTML = `
                <span class="so-corner so-c-tl"></span>
                <span class="so-corner so-c-tr"></span>
                <span class="so-corner so-c-bl"></span>
                <span class="so-corner so-c-br"></span>
                <div class="so-hero-stage">
                  ${slides.map((s, idx) => `<img class="so-hero-slide${idx === heroIndex ? ' active' : ''}" src="${s.uri}" alt="${s.caption}" style="object-position:${s.position || 'center 22%'};"/>`).join('')}
                </div>
                <div class="so-hero-tools">
                  <button class="so-hero-tool-btn so-hero-save" type="button" title="收藏并下载当前壁纸到本机目录 / Wallpaper Engine">💾 收藏</button>
                  <button class="so-hero-tool-btn so-hero-refresh" type="button" title="立即抓取 5 张全新纯少偶画师壁纸">↻ 换一批</button>
                </div>
                ${slides.length > 1 ? `<button class="so-hero-nav so-hero-prev" type="button" title="上一张">‹</button><button class="so-hero-nav so-hero-next" type="button" title="下一张">›</button>` : ''}
                <div class="so-hero-caption">
                  <span class="so-hero-cap-text">✦ ${slides[heroIndex].caption} · 哥伦比娅 × 桑多涅</span>
                  <span class="so-hero-right">
                    <span class="so-hero-tag">${heroIndex + 1} / ${slides.length}</span>
                    ${slides.length > 1 ? `<span class="so-hero-dots">${slides.map((_, idx) => `<button type="button" class="so-hero-dot${idx === heroIndex ? ' active' : ''}" data-idx="${idx}" title="切换至第 ${idx + 1} 张"></button>`).join('')}</span>` : ''}
                  </span>
                </div>
                ${cfg.heroRotate && slides.length > 1 ? '<span class="so-hero-prog"></span>' : ''}
              `;
              card.onmouseenter = () => { heroHoverPaused = true; };
              card.onmouseleave = () => { heroHoverPaused = false; };
              card.onclick = () => triggerQuote();
              const prevBtn = card.querySelector('.so-hero-prev');
              const nextBtn = card.querySelector('.so-hero-next');
              const saveBtn = card.querySelector('.so-hero-save');
              const refBtn = card.querySelector('.so-hero-refresh');
              if (prevBtn) prevBtn.onclick = (e) => { e.stopPropagation(); goHeroSlide(heroIndex - 1); restartHeroTimer(); };
              if (nextBtn) nextBtn.onclick = (e) => { e.stopPropagation(); goHeroSlide(heroIndex + 1); restartHeroTimer(); };
              if (saveBtn) saveBtn.onclick = (e) => { e.stopPropagation(); void saveCurrentWallpaper(); };
              if (refBtn) refBtn.onclick = (e) => { e.stopPropagation(); void triggerDailyRefresh(); };
              card.querySelectorAll('.so-hero-dot').forEach((d) => {
                d.onclick = (e) => { e.stopPropagation(); goHeroSlide(Number(d.getAttribute('data-idx'))); restartHeroTimer(); };
              });
              applyHeroSlideAccent(card, slides[heroIndex]);
              greeting.prepend(card);
              restartHeroTimer();
            }
          } else {
            if (existingHero) existingHero.remove();
            heroSlideSig = '';
          }
        }

        // 3. Composer ShaoOu Dual-Soul Art Layer + Top-Left Crest + Living Duo Companion Pets
        document.querySelectorAll('.surface-composer-card').forEach((card) => {
          if (!card.querySelector('.so-corner')) {
            ['so-c-tl', 'so-c-tr', 'so-c-bl', 'so-c-br'].forEach((cls) => {
              const sp = document.createElement('span');
              sp.className = `so-corner ${cls}`;
              card.appendChild(sp);
            });
          }
          if (!card.querySelector('.so-comp-art')) {
            const art = document.createElement('div');
            art.className = 'so-comp-art';
            art.innerHTML = `
              <svg class="so-comp-art-left so-custom-svg" viewBox="0 0 180 130" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="44" cy="48" r="40" stroke="currentColor" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.55"/>
                <path d="M40 20 A26 26 0 1 0 40 72 A19 26 0 1 1 40 20 Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1"/>
                <path d="M58 34 C76 18, 102 18, 122 30 C104 34, 88 42, 72 52 Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="0.8"/>
                <path d="M54 50 C76 42, 98 46, 114 58 C96 58, 80 62, 64 68 Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="0.75"/>
                <path d="M44 68 C62 66, 82 72, 94 84 C78 82, 62 82, 48 84 Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="0.7"/>
                <path d="M98 18 L100 24 L106 26 L100 28 L98 34 L96 28 L90 26 L96 24 Z" fill="#EE82AB" fill-opacity="0.85"/>
                <circle cx="128" cy="44" r="2.2" fill="#EE82AB" fill-opacity="0.7"/>
              </svg>
              <svg class="so-comp-art-right so-custom-svg" viewBox="0 0 190 130" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g class="so-cg-cw">
                  <circle cx="136" cy="78" r="36" stroke="currentColor" stroke-width="1.3" stroke-dasharray="7 5"/>
                  <circle cx="136" cy="78" r="26" stroke="currentColor" stroke-width="1" opacity="0.8"/>
                  <circle cx="136" cy="78" r="10" stroke="#EE82AB" stroke-width="1.2"/>
                  <path d="M136 42V52M136 104V114M100 78H110M162 78H172M111 53L118 60M154 96L161 103M161 53L154 60M118 96L111 103" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                </g>
                <g class="so-cg-ccw">
                  <circle cx="84" cy="96" r="21" stroke="currentColor" stroke-width="1.15" stroke-dasharray="5 4"/>
                  <circle cx="84" cy="96" r="8" stroke="currentColor" stroke-width="1"/>
                  <path d="M84 75V81M84 111V117M63 96H69M99 96H105" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                </g>
                <polygon points="104,42 108,48 104,54 100,48" fill="currentColor" opacity="0.65"/>
              </svg>
              <span class="so-comp-engraving">✦ 霜月与奇械的茶会席 ✦</span>
            `;
            card.prepend(art);
          }
          const host = card.closest('.surface-composer') || card.parentElement;
          if (host && !host.querySelector('.so-comp-crest')) {
            const crest = document.createElement('div');
            crest.className = 'so-comp-crest';
            crest.innerHTML = `<svg class="so-custom-svg" viewBox="0 0 16 16" fill="none"><path d="M9.5 2.5 A5.5 5.5 0 1 0 9.5 13.5 A4.1 5.5 0 1 1 9.5 2.5 Z" fill="#DCE8FF"/></svg><span>III</span><span class="so-crest-sep">✦</span><span>霜月奇械</span><span class="so-crest-sep">✦</span><span>VII</span>${SVG_MINI_GEAR}`;
            host.appendChild(crest);
          }
          if (!card.querySelector('.so-prism-border')) {
            const pb = document.createElement('span');
            pb.className = 'so-prism-border';
            card.appendChild(pb);
          }
          if (!card.__soOpticsBound) {
            card.__soOpticsBound = true;
            card.addEventListener('mousemove', (e) => {
              const r = card.getBoundingClientRect();
              card.style.setProperty('--so-mx', `${Math.round(e.clientX - r.left)}px`);
              card.style.setProperty('--so-my', `${Math.round(e.clientY - r.top)}px`);
            }, { passive: true });
          }
          syncComposerPets(card);
        });

        // 4. Thinking trigger brass gear
        document.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach((trg) => {
          if (!trg.querySelector('.so-btn-icon')) {
            const ic = document.createElement('span');
            ic.className = 'so-btn-icon so-busy-indicator';
            ic.innerHTML = SVG_MINI_GEAR;
            trg.prepend(ic);
          }
        });

        // 5. Sidebar New Conversation star icon
        document.querySelectorAll('[data-testid="sidebar-split"] > div:first-child :is(a, button)[class*="bg-card"]').forEach((btn) => {
          if (!btn.querySelector('.so-btn-icon')) {
            const ic = document.createElement('span');
            ic.className = 'so-btn-icon';
            ic.innerHTML = SVG_STAR_PLUS;
            btn.prepend(ic);
          }
        });
      } catch {}
    }

    // =========================================================================
    // 4. LIVING DUO COMPANION ENGINE v4.0 (活人感双人桌宠)
    // =========================================================================
    function spawnPetSpark(actor, symbol, color) {
      if (!actor || !actor.isConnected) return;
      const sp = document.createElement('span');
      sp.className = 'so-pet-spark';
      sp.textContent = symbol;
      if (color) sp.style.color = color;
      const dx = Math.round((Math.random() - 0.5) * 24);
      sp.style.setProperty('--dx', `${dx}px`);
      sp.style.setProperty('--dx2', `${dx + Math.round((Math.random() - 0.5) * 18)}px`);
      actor.appendChild(sp);
      setTimeout(() => { sp.remove(); }, 1200);
    }

    function setPetEmote(actor, text, ms) {
      if (!actor) return;
      const em = actor.querySelector('.so-pet-emote');
      if (!em) return;
      clearTimeout(actor.__emTimer);
      if (!text) { em.classList.remove('show'); return; }
      em.textContent = text;
      em.classList.add('show');
      if (ms > 0) actor.__emTimer = setTimeout(() => { em.classList.remove('show'); }, ms);
    }

    function setPetSprite(actor, assetKey) {
      if (!actor || !bundle.assets) return;
      const uri = bundle.assets[assetKey] || bundle.assets.petSanIdle || bundle.assets.petColWink;
      if (!uri) return;
      const im = actor.querySelector('.so-pet-img');
      if (im && im.src !== uri) im.src = uri;
    }

    function resetPetPose(dock) {
      if (!dock) return;
      const col = dock.querySelector('.so-pet-col');
      const san = dock.querySelector('.so-pet-san');
      if (col) {
        col.classList.remove('so-act-tease', 'so-act-eat', 'so-act-hide', 'so-act-hop', 'so-act-sleep', 'so-act-bob');
        setPetSprite(col, 'petColWink');
      }
      if (san) {
        san.classList.remove('so-act-fluster', 'so-act-lean', 'so-act-poked', 'so-act-hide', 'so-act-hop', 'so-act-bob');
        setPetSprite(san, 'petSanIdle');
      }
    }

    function wakePetsFromSleep() {
      if (!petSleeping) return;
      petSleeping = false;
      const dock = document.querySelector('.so-pet-dock');
      if (!dock) return;
      const col = dock.querySelector('.so-pet-col');
      if (col) {
        col.classList.remove('so-act-sleep');
        col.classList.add('so-act-hop');
        setPetSprite(col, 'petColWink');
        setPetEmote(col, '唔…你回来啦♪', 2000);
        spawnPetSpark(col, '✦', '#F5D38C');
        petLater(() => col.classList.remove('so-act-hop'), 650);
      }
    }

    function resetIdleSleepTimer() {
      clearTimeout(petSleepTimer);
      if (petSleeping) wakePetsFromSleep();
      if (!cfg.showComposerPets || cfg.focusMode) return;
      petSleepTimer = setTimeout(() => {
        if (document.hidden || petPopupOpen || isBusyNow) return;
        const dock = document.querySelector('.so-pet-dock');
        if (!dock) return;
        petSleeping = true;
        const col = dock.querySelector('.so-pet-col');
        const san = dock.querySelector('.so-pet-san');
        if (col) {
          col.classList.add('so-act-sleep');
          setPetSprite(col, 'petColYummy');
          setPetEmote(col, 'zZz…', 3400);
          spawnPetSpark(col, 'zZz', '#8FD9F7');
        }
        if (san) {
          setPetEmote(san, '…居然靠着输入框睡着了', 2800);
        }
      }, 95000);
    }

    function getTimeGreeting() {
      const h = new Date().getHours();
      if (h >= 5 && h < 11) return ['早安♪ 红茶泡好了哦', '早，今天也要把代码写漂亮'];
      if (h >= 11 && h < 14) return ['午饭时间到啦🍞', '先吃饭，发条也得歇会儿'];
      if (h >= 14 && h < 18) return ['下午茶时间到了♪', '红茶配点心，效率翻倍'];
      if (h >= 18 && h < 23) return ['晚上好♪ 今晚陪你写', '嗯，我在旁边盯着呢'];
      return ['这么晚还不睡吗…♪', '哼，再熬夜我可不替你顶班！'];
    }

    function runPetSkit(dock, forced) {
      if (!dock || !dock.isConnected || petPopupOpen) return;
      const col = dock.querySelector('.so-pet-col');
      const san = dock.querySelector('.so-pet-san');
      if (!col || !san) return;

      clearPetTimers();
      petSleeping = false;
      resetPetPose(dock);

      const scenes = ['cheek_poke', 'eureka', 'snack_share', 'hide_seek', 'patrol', 'blow_ear', 'headpat'];
      const scene = forced || scenes[petSkitIdx++ % scenes.length];

      if (scene === 'cheek_poke') {
        // Official canon Columbina bandaged-hand cheek poke!
        col.classList.add('so-act-tease');
        setPetEmote(col, '戳戳~ ♪', 1800);
        spawnPetSpark(col, '♡', '#EE82AB');
        petLater(() => {
          if (!san.isConnected) return;
          san.classList.add('so-act-poked');
          setPetSprite(san, 'petSanPoked');
          setPetEmote(san, '……！？', 1300);
        }, 320);
        petLater(() => {
          if (!san.isConnected) return;
          san.classList.remove('so-act-poked');
          san.classList.add('so-act-fluster');
          setPetSprite(san, 'petSanFluster');
          setPetEmote(san, '💢 别老戳我脸啦！', 2200);
          spawnPetSpark(san, '💢', '#FF6B7F');
        }, 1750);
        petLater(() => {
          resetPetPose(dock);
          setPetEmote(col, '呵呵~ 软软的♪', 1600);
        }, 4000);
      } else if (scene === 'eureka') {
        // Sandrone lightbulb eureka moment!
        san.classList.add('so-act-hop');
        setPetSprite(san, 'petSanIdea');
        setPetEmote(san, '💡 想到一个妙招！', 2500);
        spawnPetSpark(san, '✦', '#F5D38C');
        petLater(() => {
          if (!col.isConnected) return;
          col.classList.add('so-act-hop');
          setPetEmote(col, '♪ 桑多涅真厉害~', 2200);
          spawnPetSpark(col, '♪', '#8FD9F7');
        }, 900);
        petLater(() => {
          if (!san.isConnected) return;
          setPetEmote(san, '哼，那是自然', 1600);
        }, 2400);
        petLater(() => resetPetPose(dock), 4100);
      } else if (scene === 'snack_share') {
        col.classList.add('so-act-eat');
        setPetSprite(col, 'petColYummy');
        setPetEmote(col, '🍞 刚烤好的好香~', 2600);
        spawnPetSpark(col, '🍞', '#F5D38C');
        petLater(() => {
          if (!san.isConnected) return;
          san.classList.add('so-act-lean');
          setPetEmote(san, '…喂，留一半给我', 2200);
        }, 850);
        petLater(() => {
          if (!col.isConnected) return;
          col.classList.remove('so-act-eat');
          col.classList.add('so-act-tease');
          setPetEmote(col, '张嘴，啊——♡', 1800);
          spawnPetSpark(san, '♡', '#EE82AB');
        }, 2400);
        petLater(() => resetPetPose(dock), 4300);
      } else if (scene === 'hide_seek') {
        col.classList.add('so-act-hide');
        petLater(() => {
          if (!san.isConnected) return;
          san.classList.add('so-act-lean');
          setPetEmote(san, '？人又跑哪去了', 1600);
        }, 650);
        petLater(() => {
          if (!col.isConnected) return;
          col.classList.remove('so-act-hide');
          col.classList.add('so-act-hop');
          setPetEmote(col, '哇！找到啦✦', 2000);
          spawnPetSpark(col, '✦', '#F5D38C');
          if (san.isConnected) {
            san.classList.remove('so-act-lean');
            san.classList.add('so-act-fluster');
            setPetSprite(san, 'petSanFluster');
            setPetEmote(san, '💢 吓我一跳！', 2000);
          }
        }, 2100);
        petLater(() => resetPetPose(dock), 4200);
      } else if (scene === 'patrol') {
        // Gentle stroll left along top edge of composer, then back!
        const shift = -(28 + Math.floor(Math.random() * 34));
        dock.style.transform = `translate3d(${shift}px, 0, 0)`;
        col.classList.add('so-act-hop');
        setPetEmote(col, '♪ 出来散散步~', 2200);
        petLater(() => {
          if (!san.isConnected) return;
          san.classList.add('so-act-hop');
          setPetEmote(san, '⚙ 别走太远啊', 2000);
        }, 650);
        petLater(() => {
          if (dock.isConnected) dock.style.transform = 'translate3d(0, 0, 0)';
        }, 3600);
        petLater(() => resetPetPose(dock), 4600);
      } else if (scene === 'blow_ear') {
        col.classList.add('so-act-tease');
        setPetEmote(col, '♪ 呼——', 1900);
        petLater(() => {
          if (!san.isConnected) return;
          san.classList.add('so-act-fluster');
          setPetSprite(san, 'petSanFluster');
          setPetEmote(san, '💢 发条要超速了！', 2200);
          spawnPetSpark(san, '⚙', '#E2C48A');
        }, 360);
        petLater(() => {
          resetPetPose(dock);
          setPetEmote(col, '声音好好听嘛♪', 1600);
        }, 2900);
      } else {
        // Headpat soothe
        san.classList.add('so-act-fluster');
        setPetSprite(san, 'petSanFluster');
        setPetEmote(san, '唔…齿轮卡住了！', 1600);
        petLater(() => {
          if (!col.isConnected) return;
          col.classList.add('so-act-tease');
          setPetEmote(col, '乖啦乖啦顺顺毛♪', 2000);
          spawnPetSpark(san, '♡', '#EE82AB');
          if (san.isConnected) {
            san.classList.remove('so-act-fluster');
            san.classList.add('so-act-poked');
            setPetSprite(san, 'petSanPoked');
            setPetEmote(san, '…勉强让你摸一下', 2200);
          }
        }, 1500);
        petLater(() => resetPetPose(dock), 3900);
      }
    }

    function stopPetChoreography() {
      if (petSkitTimer) { clearTimeout(petSkitTimer); petSkitTimer = null; }
      clearTimeout(petSleepTimer);
      clearPetTimers();
    }

    function scheduleNextPetSkit() {
      if (petSkitTimer) clearTimeout(petSkitTimer);
      if (!cfg.showComposerPets || cfg.focusMode) return;
      const delay = 13000 + Math.floor(Math.random() * 9000);
      petSkitTimer = setTimeout(() => {
        if (!document.hidden && !petPopupOpen && !isBusyNow && !petSleeping) {
          const dock = document.querySelector('.so-pet-dock');
          if (dock) runPetSkit(dock);
        }
        scheduleNextPetSkit();
      }, delay);
    }

    // =========================================================================
    // 5. SMART A/B/C + 其他答案 QUICK-REPLY POPOVER
    // =========================================================================
    function cleanOptText(str) {
      return String(str || '').replace(/[`*_~#>\[\]]+/g, '').replace(/\s+/g, ' ').trim();
    }

    function trimTitle(str, maxLen) {
      const s = cleanOptText(str);
      return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
    }

    function extractSuggestionsFromChat() {
      const nodes = Array.from(document.querySelectorAll('[data-testid="planner-response-text"], [data-testid="agent-response"]'));
      const latest = nodes.length > 0 ? nodes[nodes.length - 1] : null;
      const picked = [];
      const seen = new Set();

      const pushOpt = (label, reply) => {
        const t = trimTitle(label, 34);
        if (!t || t.length < 2) return;
        const norm = t.toLowerCase();
        if (seen.has(norm)) return;
        seen.add(norm);
        picked.push({ title: t, reply: cleanOptText(reply || label) });
      };

      if (latest) {
        const rawText = (latest.innerText || latest.textContent || '').trim();
        const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

        // 1. Explicit A / B / C options
        for (const ln of lines) {
          const mLet = ln.match(/^(?:选项|方案)?\s*([A-D])[.、:：\)\s]+(.{2,110})$/);
          if (mLet) pushOpt(mLet[2], `我选 ${mLet[1]}：${mLet[2]}`);
        }

        // 2. Numbered or bulleted recommendations (prefer tail items)
        if (picked.length < 3) {
          const listItems = Array.from(latest.querySelectorAll('li'));
          const tailItems = listItems.length > 5 ? listItems.slice(-4) : listItems;
          for (const li of tailItems) {
            const strong = li.querySelector('strong, b');
            const full = cleanOptText(li.innerText || li.textContent || '');
            if (!full || full.length < 4) continue;
            const head = strong ? cleanOptText(strong.innerText || strong.textContent || '') : full.split(/[：:。；;，,]/)[0];
            if (head && head.length >= 2) pushOpt(head, `按这条建议来：${trimTitle(full, 62)}`);
            if (picked.length >= 3) break;
          }
        }

        // 3. Final question / choice detection
        if (picked.length < 3 && lines.length > 0) {
          const tail = lines.slice(-3).join(' ');
          const mOr = tail.match(/(?:还是|或者)([^？?。！!]{2,24})[？?]/);
          if (mOr) {
            pushOpt('按推荐的第一个方案直接做', '好，按你推荐的第一个方案直接做吧');
            pushOpt(`选「${mOr[1].trim()}」这个方向`, `我倾向于「${mOr[1].trim()}」，按这个方向来`);
            pushOpt('先简单对比一下两者区别', '先帮我简单对比一下这两者的区别');
          } else if (/[？?]|要不要|是否|需要吗|可以吗|试试/.test(tail)) {
            pushOpt('可以，直接开始执行吧', '可以，按这个方案直接开始执行吧');
            pushOpt('再微调一下细节体验', '大体很不错，帮我再微调一下细节');
            pushOpt('先换一个更轻巧的思路', '先不用这样，给我换个更简洁的思路');
          }
        }

        // 4. Context-aware fallback
        if (picked.length < 3) {
          const hasCode = !!latest.querySelector('pre, code');
          const fallbacks = hasCode
            ? [
                ['帮我直接运行验证一下', '帮我直接运行测试并验证一下效果'],
                ['简明解释一下核心逻辑', '帮我简明解释一下最核心的修改逻辑'],
                ['继续优化体验与细节', '很好，帮我顺便再优化一下体验细节'],
              ]
            : [
                ['可以，继续按这个推进', '可以，按你刚才说的继续推进吧'],
                ['展开讲讲具体细节', '再帮我细化一下具体步骤和细节'],
                ['总结一下目前全部成果', '帮我简要总结一下目前完成的所有内容'],
              ];
          for (const [t, r] of fallbacks) {
            if (picked.length >= 3) break;
            pushOpt(t, r);
          }
        }
      } else {
        pushOpt('帮我查看当前工作区状态', '帮我看看当前工作区有什么项目和最新状态');
        pushOpt('帮我规划今天优先事项', '帮我梳理一下今天可以优先推进的任务');
        pushOpt('给我换一批全新少偶壁纸', '帮我看看少偶主题现在的状态和壁纸');
      }

      const letters = ['A', 'B', 'C'];
      return picked.slice(0, 3).map((item, idx) => ({ key: letters[idx], title: item.title, reply: item.reply }));
    }

    function findComposerEditor(card) {
      return card ? card.querySelector('[contenteditable="true"], textarea, [role="textbox"]') : null;
    }

    function sendQuickReply(card, text, autoSend) {
      const editor = findComposerEditor(card);
      if (!editor) {
        showToast('少偶 · 找不到输入框', '请先切到对话界面再使用快捷回复哦。');
        return;
      }
      editor.focus();
      try {
        if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
          const proto = editor.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
          const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
          if (setter) setter.call(editor, text);
          else editor.value = text;
          editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
          editor.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.selectNodeContents(editor);
            sel.removeAllRanges();
            sel.addRange(range);
          }
          const ok = document.execCommand && document.execCommand('insertText', false, text);
          if (!ok) {
            editor.textContent = text;
            editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
          }
        }
      } catch {}

      if (autoSend) {
        setTimeout(() => {
          try {
            const sendBtn = card.querySelector('button[aria-label*="Send"], button[aria-label*="发送"], button[type="submit"]');
            if (sendBtn && !sendBtn.disabled) sendBtn.click();
            else editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
          } catch {}
        }, 110);
      }
    }

    function renderPetPopupOptions(dock, card) {
      const popup = dock.querySelector('.so-pet-popup');
      if (!popup) return;
      const optsWrap = popup.querySelector('.so-pet-opts');
      if (!optsWrap) return;
      const opts = extractSuggestionsFromChat();
      optsWrap.innerHTML = opts.map((o) => `
        <button type="button" class="so-opt-btn" data-reply="${o.reply.replace(/"/g, '&quot;')}" title="${o.reply.replace(/"/g, '&quot;')}">
          <span class="so-opt-key">${o.key}</span>
          <span class="so-opt-text">${o.title}</span>
        </button>
      `).join('') + `
        <button type="button" class="so-opt-btn so-opt-other" data-other="1">
          <span class="so-opt-key">✎</span>
          <span class="so-opt-text">其他答案（转到输入框自己回复）</span>
        </button>
      `;

      optsWrap.querySelectorAll('.so-opt-btn').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          petPopupOpen = false;
          popup.classList.remove('open');
          const col = dock.querySelector('.so-pet-col');
          const san = dock.querySelector('.so-pet-san');
          if (btn.getAttribute('data-other') === '1') {
            const ed = findComposerEditor(card);
            if (ed) ed.focus();
            setPetEmote(col, '♪ 好呀，我听着呢~', 1800);
            return;
          }
          const reply = btn.getAttribute('data-reply') || '';
          if (reply) {
            sendQuickReply(card, reply, !!cfg.petAutoSend);
            if (col) {
              col.classList.add('so-act-hop');
              setPetEmote(col, cfg.petAutoSend ? '✦ 发送出去啦♪' : '✦ 已填入输入框', 1800);
              spawnPetSpark(col, '✦', '#F5D38C');
            }
            if (san) {
              san.classList.add('so-act-hop');
              setPetSprite(san, 'petSanIdea');
            }
            petLater(() => resetPetPose(dock), 720);
          }
        };
      });
    }

    function bindComposerTypingCompanion(card, dock) {
      if (card.__soTypingBound) return;
      card.__soTypingBound = true;
      card.addEventListener('input', () => {
        resetIdleSleepTimer();
        card.classList.add('so-typing');
        clearTimeout(card.__soTypeGlowTimer);
        card.__soTypeGlowTimer = setTimeout(() => card.classList.remove('so-typing'), 950);
        const now = Date.now();
        if (now - petLastTypeReact < 1400 || petPopupOpen || isBusyNow) return;
        petLastTypeReact = now;
        const col = dock.querySelector('.so-pet-col');
        const san = dock.querySelector('.so-pet-san');
        if (col && col.isConnected) {
          col.classList.add('so-act-bob');
          if (Math.random() < 0.28) {
            setPetEmote(col, ['♪ 哒哒哒~', '嗯嗯，我在看♪', '写得好认真~'][Math.floor(Math.random() * 3)], 1300);
            spawnPetSpark(col, '♪', '#8FD9F7');
          }
          setTimeout(() => col.classList.remove('so-act-bob'), 380);
        }
        if (san && san.isConnected && Math.random() < 0.22) {
          san.classList.add('so-act-lean');
          setPetEmote(san, ['👀 嗯…写得还行', '这句不错', '我来把关⚙'][Math.floor(Math.random() * 3)], 1400);
          setTimeout(() => san.classList.remove('so-act-lean'), 1200);
        }
      }, true);
    }

    function syncComposerPets(card) {
      const host = card.closest('.surface-composer') || card.parentElement;
      if (!host) return;
      const existing = host.querySelector('.so-pet-dock');
      const hasSprites = Boolean(bundle.assets && bundle.assets.petColWink && bundle.assets.petSanIdle);
      if (!cfg.showComposerPets || cfg.focusMode || !hasSprites) {
        if (existing) existing.remove();
        stopPetChoreography();
        return;
      }
      if (existing) {
        bindComposerTypingCompanion(card, existing);
        return;
      }

      const dock = document.createElement('div');
      dock.className = 'so-pet-dock';
      dock.innerHTML = `
        <div class="so-pet-popup">
          <div class="so-pet-pop-head">
            <span class="so-pet-pop-title">✦ 少偶建议回复</span>
            <span class="so-pet-pop-ctrls">
              <label class="so-pet-auto-lbl" title="开启后点一下直接发送，关闭则仅填入输入框">
                <input type="checkbox" class="so-pet-auto-chk" ${cfg.petAutoSend ? 'checked' : ''}/>直接发送
              </label>
              <button type="button" class="so-pet-mini-btn so-pet-pop-play" title="看她们互动一次">♥</button>
              <button type="button" class="so-pet-mini-btn so-pet-pop-ref" title="刷新最新回复建议">↻</button>
              <button type="button" class="so-pet-mini-btn so-pet-pop-close" title="收起">×</button>
            </span>
          </div>
          <div class="so-pet-opts"></div>
        </div>
        <span class="so-pet-alert${petHasNewHint ? ' show' : ''}">✦ 建议</span>
        <div class="so-pet-stage">
          <div class="so-pet-actor so-pet-col" title="哥伦比娅 · 左键弹建议卡 / 右键摸头 / 双击戳木偶">
            <span class="so-pet-emote"></span>
            <img class="so-pet-img" src="${bundle.assets.petColWink}" alt="哥伦比娅"/>
          </div>
          <div class="so-pet-actor so-pet-san" title="桑多涅 · 左键弹建议卡 / 右键摸头 / 双击互动">
            <span class="so-pet-emote"></span>
            <img class="so-pet-img" src="${bundle.assets.petSanIdle}" alt="桑多涅"/>
          </div>
        </div>
      `;

      const popup = dock.querySelector('.so-pet-popup');
      const alertPill = dock.querySelector('.so-pet-alert');
      const stage = dock.querySelector('.so-pet-stage');
      const col = dock.querySelector('.so-pet-col');
      const san = dock.querySelector('.so-pet-san');
      const autoChk = dock.querySelector('.so-pet-auto-chk');

      // Subtle cursor gaze parallax near composer
      host.addEventListener('mousemove', (e) => {
        resetIdleSleepTimer();
        if (petPopupOpen || !stage.isConnected) return;
        const rect = dock.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
        stage.style.transform = `translate3d(${(dx * 3).toFixed(1)}px, 0, 0) rotate(${(dx * 2.2).toFixed(1)}deg)`;
      }, { passive: true });
      host.addEventListener('mouseleave', () => {
        if (stage.isConnected) stage.style.transform = 'translate3d(0, 0, 0)';
      }, { passive: true });

      const togglePopup = (e) => {
        e.stopPropagation();
        resetIdleSleepTimer();
        petPopupOpen = !petPopupOpen;
        if (petPopupOpen) {
          petHasNewHint = false;
          if (alertPill) alertPill.classList.remove('show');
          renderPetPopupOptions(dock, card);
          popup.classList.add('open');
        } else {
          popup.classList.remove('open');
        }
      };

      col.onclick = togglePopup;
      san.onclick = togglePopup;

      // Double-click triggers canon skits immediately
      col.ondblclick = (e) => { e.stopPropagation(); petPopupOpen = false; popup.classList.remove('open'); runPetSkit(dock, 'cheek_poke'); };
      san.ondblclick = (e) => { e.stopPropagation(); petPopupOpen = false; popup.classList.remove('open'); runPetSkit(dock, 'eureka'); };

      // Right-click petting affection combo!
      col.oncontextmenu = (e) => {
        e.preventDefault(); e.stopPropagation();
        resetIdleSleepTimer();
        petAffectionCol++;
        col.classList.add('so-act-hop');
        setPetSprite(col, petAffectionCol % 2 === 0 ? 'petColYummy' : 'petColWink');
        spawnPetSpark(col, '♡', '#EE82AB');
        spawnPetSpark(col, '♪', '#8FD9F7');
        const lines = ['呵呵~ 摸头好舒服♪', '再多陪我聊会儿嘛♡', '给你分一口小面包🍞'];
        setPetEmote(col, lines[petAffectionCol % lines.length], 2000);
        petLater(() => col.classList.remove('so-act-hop'), 650);
      };
      san.oncontextmenu = (e) => {
        e.preventDefault(); e.stopPropagation();
        resetIdleSleepTimer();
        petAffectionSan++;
        if (petAffectionSan % 3 === 0) {
          san.classList.add('so-act-fluster');
          setPetSprite(san, 'petSanFluster');
          spawnPetSpark(san, '♡', '#EE82AB');
          spawnPetSpark(san, '💢', '#FF6B7F');
          setPetEmote(san, '够、够了啦！再摸发条要烧断了！', 2400);
        } else {
          san.classList.add('so-act-poked');
          setPetSprite(san, 'petSanPoked');
          spawnPetSpark(san, '♡', '#EE82AB');
          setPetEmote(san, petAffectionSan % 2 === 1 ? '…别随便摸执行官的头！' : '哼…这次就破例一下', 2000);
        }
        petLater(() => resetPetPose(dock), 2200);
      };

      col.onmouseenter = () => {
        if (petPopupOpen || petSleeping) return;
        setPetEmote(col, '♪ 左键选项 · 右键摸头', 1600);
      };
      san.onmouseenter = () => {
        if (petPopupOpen || petSleeping) return;
        setPetSprite(san, 'petSanPoked');
        setPetEmote(san, '哼，点我展开建议卡', 1500);
        petLater(() => { if (!petPopupOpen && san.isConnected && !san.classList.contains('so-act-fluster')) setPetSprite(san, 'petSanIdle'); }, 1200);
      };

      autoChk.onchange = (e) => { cfg.petAutoSend = !!e.target.checked; persist(); };
      dock.querySelector('.so-pet-pop-play').onclick = (e) => {
        e.stopPropagation();
        petPopupOpen = false;
        popup.classList.remove('open');
        runPetSkit(dock);
      };
      dock.querySelector('.so-pet-pop-ref').onclick = (e) => {
        e.stopPropagation();
        renderPetPopupOptions(dock, card);
        setPetEmote(col, '✦ 已刷新选项', 1400);
      };
      dock.querySelector('.so-pet-pop-close').onclick = (e) => {
        e.stopPropagation();
        petPopupOpen = false;
        popup.classList.remove('open');
      };
      popup.onclick = (e) => e.stopPropagation();

      host.appendChild(dock);
      bindComposerTypingCompanion(card, dock);
      scheduleNextPetSkit();
      resetIdleSleepTimer();

      if (!petGreeted) {
        petGreeted = true;
        const [gCol, gSan] = getTimeGreeting();
        petLater(() => {
          if (!dock.isConnected) return;
          col.classList.add('so-act-hop');
          setPetEmote(col, gCol, 2800);
          spawnPetSpark(col, '♪', '#8FD9F7');
          petLater(() => {
            if (!san.isConnected) return;
            col.classList.remove('so-act-hop');
            setPetEmote(san, gSan, 2800);
          }, 1200);
        }, 1600);
      }
    }

    // =========================================================================
    // 6. TOASTS, IPC ACTIONS & TABBED SHADOW DOM STUDIO PANEL v4.0
    // =========================================================================
    function showToast(speaker, text) {
      if (!studioShadow) return;
      if (!toastEl || !toastEl.isConnected) {
        toastEl = document.createElement('div');
        toastEl.className = 'so-toast';
        studioShadow.appendChild(toastEl);
      }
      toastEl.innerHTML = `<div class="so-ts">${speaker}</div><div class="so-tt">${text}</div>`;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { if (toastEl) toastEl.classList.remove('show'); }, 4600);
    }

    function triggerQuote() {
      const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      showToast(q.speaker, q.text);
    }

    async function saveCurrentWallpaper() {
      try {
        const slides = (bundle.assets && Array.isArray(bundle.assets.heroSlides)) ? bundle.assets.heroSlides : [];
        const cur = slides.length > 0 ? slides[heroIndex % slides.length] : { id: '', caption: '少偶默认壁纸' };
        const res = await ipc.invoke('shaoou:save-current-slide', { id: cur.id || '', caption: cur.caption || '少偶壁纸' });
        if (res && res.ok) {
          const extra = res.weExported ? '，并已同步导入 Wallpaper Engine「我的壁纸」库！' : '！';
          showToast('少偶 · 壁纸已收藏保存', `已保存 ${res.fileName}${extra}`);
        } else {
          showToast('少偶 · 保存失败', (res && res.error) ? res.error : '未能保存当前壁纸');
        }
      } catch (err) {
        showToast('少偶 · 保存失败', String(err && err.message || err));
      }
    }

    async function triggerDailyRefresh() {
      if (refreshingDaily) return;
      refreshingDaily = true;
      renderStudio();
      showToast('少偶 · 正在抓取纯少偶画卷', '正在按严格纯角色过滤抓取 5 张全新画师壁纸，请稍候几秒...');
      try {
        const res = await ipc.invoke('shaoou:refresh-daily-slides');
        if (res && res.ok) {
          if (res.bundle && res.bundle.cfg) {
            bundle = res.bundle;
            cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
            heroIndex = 0;
            applyAll(true);
          }
          showToast('少偶 · 已换上全新壁纸', `成功抓取并热更新 ${res.count || 5} 张全新纯少偶原画，无需重启！`);
        } else {
          showToast('少偶 · 抓取未完成', (res && res.error) ? res.error : '网络波动，已保留现有壁纸。');
        }
      } catch (err) {
        showToast('少偶 · 抓取异常', String(err && err.message || err));
      } finally {
        refreshingDaily = false;
        renderStudio();
      }
    }

    function persist() {
      void ipc.invoke('shaoou:save-config', cfg).catch(() => undefined);
    }

    function renderStudio() {
      if (!studioShadow) return;
      const dark = detectDark();
      const t = getTokens(dark);
      studioShadow.innerHTML = `
        <style>
          * { box-sizing: border-box; font-family: 'Segoe UI Variable Display', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei UI', sans-serif; }
          .so-fab-bar {
            position: fixed; right: 16px; bottom: 14px; pointer-events: auto;
            display: ${cfg.showStudioButton ? 'inline-flex' : 'none'}; align-items: center; gap: 7px;
          }
          .so-clock-chip {
            display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 10px;
            border-radius: 999px; border: 1px solid ${t.goldDim};
            background: ${dark ? 'rgba(12, 17, 34, 0.80)' : 'rgba(252, 249, 244, 0.88)'};
            color: ${t.mutedFg}; font-size: 11px; letter-spacing: 0.05em; cursor: pointer;
            backdrop-filter: blur(12px); box-shadow: 0 4px 14px rgba(0,0,0,${dark ? '0.36' : '0.09'});
            transition: border-color 180ms ease, color 180ms ease, box-shadow 180ms ease;
          }
          .so-clock-chip:hover { border-color: ${t.gold}; color: ${t.gold}; }
          .so-clock-chip.busy { border-color: ${t.rose}; color: ${t.goldBright}; box-shadow: 0 0 14px ${t.roseDim}, 0 4px 14px rgba(0,0,0,0.4); }
          .so-clock-gear { display: inline-block; font-size: 13px; line-height: 1; color: ${t.gold}; animation: soChipSpin 10s linear infinite; }
          .so-clock-chip.busy .so-clock-gear { animation-duration: 1.6s; color: ${t.rose}; }
          @keyframes soChipSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .so-fab {
            display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 999px;
            border: 1px solid ${t.gold}; background: ${dark ? 'rgba(12, 17, 34, 0.86)' : 'rgba(252, 249, 244, 0.92)'};
            color: ${t.gold}; font-size: 11.5px; font-weight: 600; letter-spacing: 0.12em; cursor: pointer;
            backdrop-filter: blur(12px); box-shadow: 0 6px 20px rgba(0,0,0,${dark ? '0.45' : '0.12'}), inset 0 1px 0 ${t.innerHi};
            transition: transform 150ms ease, box-shadow 180ms ease;
          }
          .so-fab:hover { transform: translateY(-1px); box-shadow: 0 0 16px ${t.roseDim}, 0 6px 20px rgba(0,0,0,0.4); }
          .so-panel {
            position: fixed; right: 16px; bottom: 54px; width: 326px; max-height: calc(100vh - 90px);
            overflow-y: auto; pointer-events: auto; display: ${studioOpen ? 'block' : 'none'};
            padding: 14px; border-radius: 16px; border: 1.5px solid ${t.gold};
            background: ${t.popoverBg}; color: ${t.fg};
            backdrop-filter: blur(22px) saturate(148%); box-shadow: ${t.shadow}, inset 0 1px 0 ${t.innerHi};
            animation: soSpringPop 300ms cubic-bezier(0.22, 1.32, 0.36, 1);
          }
          @keyframes soSpringPop {
            0%   { opacity: 0; transform: translateY(10px) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          .so-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid ${t.goldDim}; }
          .so-title { font-size: 13.5px; font-weight: 700; color: ${t.gold}; letter-spacing: 0.06em; }
          .so-sub { font-size: 10.5px; opacity: 0.72; margin-top: 2px; }
          .so-x { width: 24px; height: 24px; border-radius: 99px; border: 1px solid ${t.rim}; background: transparent; color: inherit; cursor: pointer; font-size: 14px; }
          .so-x:hover { background: ${t.roseDim}; }
          .so-tabs { display: flex; gap: 5px; margin-bottom: 10px; }
          .so-tab {
            flex: 1; padding: 6px 4px; border-radius: 9px; font-size: 11px; font-weight: 600; cursor: pointer;
            border: 1px solid ${t.goldDim}; background: transparent; color: ${t.mutedFg};
          }
          .so-tab.active { background: linear-gradient(135deg, ${t.roseDim}, ${t.goldSoft}); border-color: ${t.gold}; color: ${t.goldBright}; }
          .so-pane { display: none; }
          .so-pane.active { display: block; }
          .so-sec { margin-top: 8px; }
          .so-lbl { font-size: 11px; font-weight: 600; opacity: 0.86; margin-bottom: 5px; display: flex; justify-content: space-between; }
          .so-seg { display: flex; gap: 6px; margin-bottom: 6px; }
          .so-seg button { flex: 1; padding: 6px 4px; border-radius: 8px; font-size: 11px; cursor: pointer; border: 1px solid ${t.rim}; background: transparent; color: inherit; }
          .so-seg button.active { background: linear-gradient(135deg, ${t.rose}, ${t.gold}); color: #140D18; border-color: transparent; font-weight: 700; }
          input[type="range"] { width: 100%; accent-color: ${t.rose}; cursor: pointer; margin-bottom: 5px; }
          .so-toggles { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
          .so-tgl { display: flex; align-items: center; gap: 6px; font-size: 11px; cursor: pointer; padding: 6px 8px; border-radius: 8px; border: 1px solid ${t.goldDim}; background: ${t.goldSoft}; }
          .so-tgl.full { grid-column: 1 / -1; }
          .so-tgl input { accent-color: ${t.rose}; margin: 0; }
          .so-btns { display: flex; gap: 6px; margin-top: 8px; }
          .so-btn { flex: 1; padding: 7px 8px; border-radius: 9px; font-size: 11px; font-weight: 600; cursor: pointer; border: 1px solid ${t.rim}; background: ${t.goldSoft}; color: inherit; }
          .so-btn:hover { border-color: ${t.gold}; background: ${t.roseDim}; }
          .so-btn:disabled { opacity: 0.55; cursor: wait; }
          .so-btn-full {
            width: 100%; margin-top: 8px; padding: 7px 10px; border-radius: 9px; font-size: 11.5px; font-weight: 600; cursor: pointer;
            border: 1px solid ${t.gold}; color: inherit; background: linear-gradient(135deg, ${t.roseDim}, ${t.goldSoft});
          }
          .so-toast {
            position: fixed; top: 48px; right: 20px; max-width: 355px; padding: 11px 14px; border-radius: 14px;
            pointer-events: none; border: 1px solid ${t.gold}; background: ${t.popoverBg}; color: ${t.fg};
            backdrop-filter: blur(18px); box-shadow: ${t.shadow};
            opacity: 0; transform: translateY(-8px); transition: opacity 240ms ease, transform 240ms ease;
          }
          .so-toast.show { opacity: 1; transform: translateY(0); }
          .so-ts { font-size: 10.5px; font-weight: 700; color: ${t.rose}; letter-spacing: 0.08em; margin-bottom: 3px; }
          .so-tt { font-size: 12px; line-height: 1.5; }
        </style>
        <div class="so-fab-bar">
          <button class="so-clock-chip${isBusyNow ? ' busy' : ''}" id="soClock" title="桑多涅发条状态（点击聆听少偶彩蛋语录）">
            <span class="so-clock-gear">⚙</span>
            <span id="soClockTxt">${isBusyNow ? '发条超速 · 霜月推演中' : '发条平稳 · 待机'}</span>
          </button>
          <button class="so-fab" id="soFab" title="少偶 v4.0 · 外观与桌宠控制中心（Ctrl+Shift+M 专注模式）">✦ 少偶</button>
        </div>
        <div class="so-panel">
          <div class="so-head">
            <div>
              <div class="so-title">少偶 · 霜月奇械 v8.2</div>
              <div class="so-sub">追月亮的猫 Live2D 灵动岛 · 0闪烁高清版</div>
            </div>
            <button class="so-x" id="soX">×</button>
          </div>
          <div class="so-tabs">
            <button class="so-tab${studioTab === 'look' ? ' active' : ''}" data-tab="look">外观画质</button>
            <button class="so-tab${studioTab === 'gallery' ? ' active' : ''}" data-tab="gallery">每日画卷</button>
            <button class="so-tab${studioTab === 'pets' ? ' active' : ''}" data-tab="pets">桌宠特效</button>
          </div>

          <div class="so-pane${studioTab === 'look' ? ' active' : ''}">
            <div class="so-sec">
              <div class="so-lbl"><span>明暗主题与材质</span></div>
              <div class="so-seg">
                ${[['auto', '自动'], ['dark', '霜月极夜'], ['warm', '枫丹暖炭'], ['light', '白昼茶室']].map(([v, l]) =>
                  `<button class="${cfg.colorMode === v ? 'active' : ''}" data-cm="${v}">${l}</button>`).join('')}
              </div>
              <div class="so-seg">
                ${[['liquid', '琉璃透光'], ['frosted', '柔雾护眼'], ['solid', '清晰实底']].map(([v, l]) =>
                  `<button class="${cfg.glassStyle === v ? 'active' : ''}" data-gs="${v}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="so-sec">
              <div class="so-lbl"><span>壁纸显影度</span><span id="vWp">${Math.round(cfg.wallpaperOpacity * 100)}%</span></div>
              <input type="range" min="0" max="100" value="${Math.round(cfg.wallpaperOpacity * 100)}" id="rWp"/>
              <div class="so-lbl"><span>护眼遮罩</span><span id="vSc">${Math.round(cfg.wallpaperScrim * 100)}%</span></div>
              <input type="range" min="10" max="88" value="${Math.round(cfg.wallpaperScrim * 100)}" id="rSc"/>
              <div class="so-lbl"><span>毛玻璃模糊</span><span id="vBl">${cfg.glassBlur}px</span></div>
              <input type="range" min="0" max="28" value="${cfg.glassBlur}" id="rBl"/>
            </div>
            <div class="so-toggles" style="margin-top:8px;">
              <label class="so-tgl full"><input type="checkbox" id="cFocus" ${cfg.focusMode ? 'checked' : ''}/>专注护眼模式（快捷键 Ctrl+Shift+M）</label>
            </div>
            <div class="so-btns">
              <button class="so-btn" id="bPick">更换固定壁纸</button>
              <button class="so-btn" id="bReset">恢复默认壁纸</button>
            </div>
          </div>

          <div class="so-pane${studioTab === 'gallery' ? ' active' : ''}">
            <div class="so-toggles">
              <label class="so-tgl"><input type="checkbox" id="cHr" ${cfg.showHeroBanner ? 'checked' : ''}/>首页画卷框</label>
              <label class="so-tgl"><input type="checkbox" id="cRot" ${cfg.heroRotate ? 'checked' : ''}/>自动轮播</label>
              <label class="so-tgl full"><input type="checkbox" id="cLiveMot" ${cfg.livingMotion ? 'checked' : ''}/>✨ 静态画卷灵动光影（2.5D 微推镜 + 霜月极光）</label>
              <label class="so-tgl full"><input type="checkbox" id="cLiveVid" ${cfg.liveVideoEnabled ? 'checked' : ''}/>🎬 动态视频壁纸模式（Evergarden 零拷贝流式）</label>
              <label class="so-tgl full"><input type="checkbox" id="cSync" ${cfg.wallpaperSyncHero ? 'checked' : ''}/>全窗背景随画卷无缝溶解轮播</label>
              <label class="so-tgl full"><input type="checkbox" id="cSyncWE" ${cfg.syncWallpaperEngine ? 'checked' : ''}/>收藏时同步导入 Wallpaper Engine</label>
              <label class="so-tgl full"><input type="checkbox" id="cNotifOS" ${cfg.enableDesktopNotifications !== false ? 'checked' : ''}/>🔔 窗口失焦时弹出 Windows 系统桌面通知</label>
              <label class="so-tgl full"><input type="checkbox" id="cNotifDnd" ${cfg.notifyDnd ? 'checked' : ''}/>🔕 通知免打扰模式 (DND)</label>
              <label class="so-tgl full"><input type="checkbox" id="cAcoustic" ${cfg.enableAcousticFx !== false ? 'checked' : ''}/>🔊 霜月奇械微交互音效（发条棘轮 / 风铃 / 八音盒）</label>
              <label class="so-tgl full"><input type="checkbox" id="cCodeFold" ${cfg.enableCodeFold !== false ? 'checked' : ''}/>📜 超长代码块智能折叠与一键复制条</label>
              <label class="so-tgl full"><input type="checkbox" id="cStartupSplash" ${cfg.enableStartupSplash !== false ? 'checked' : ''}/>🌙 启动时播放原神大活动风「霜月奇械」实画开屏</label>
              <label class="so-tgl full"><input type="checkbox" id="cBuiltInMem" ${cfg.enableBuiltInMemory === true ? 'checked' : ''}/>🧠 启用主题内置 4 态永久记忆（用 agy-soul 时建议关闭）</label>
              <label class="so-tgl full"><input type="checkbox" id="cBuiltInPersona" ${cfg.enableBuiltInPersonas === true ? 'checked' : ''}/>🎭 启用主题内置角色/决策模式切换（用 agy-soul 时建议关闭）</label>
            </div>
            <div class="so-btns" style="margin-top:6px;">
              <button class="so-btn" id="bPlaySplash">🎬 试播霜月奇械开屏</button>
              <button class="so-btn" id="bTestNotif">🔔 测试桌面通知</button>
              <button class="so-btn" id="bTestAudio">🔊 试听八音盒</button>
            </div>
            <div class="so-sec" style="margin-top:8px;">
              <div class="so-lbl"><span>🎨 角色皮肤包 (theme-pack.json)</span><span>${cfg.activePackName || '少偶 · 霜月奇械'}</span></div>
              <div class="so-btns">
                <button class="so-btn" id="bExportPack">📦 导出当前皮肤包</button>
                <button class="so-btn" id="bImportPack">📥 导入角色皮肤包</button>
              </div>
            </div>
            <div class="so-sec">
              <div class="so-lbl"><span>动态视频壁纸源</span><span style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${bundle.assets && bundle.assets.liveVideoName ? bundle.assets.liveVideoName : '未选择'}</span></div>
              <div class="so-btns" style="margin-top:4px;">
                <button class="so-btn" id="bPickLiveVid">🎬 选本地 MP4/WebM</button>
                <button class="so-btn" id="bScanLiveVid">🌌 扫描 WE / Evergarden</button>
              </div>
              ${liveVideosList.length > 0 ? `
                <select id="sLiveVid" style="width:100%;margin-top:6px;height:28px;border-radius:8px;padding:0 6px;font-size:11px;border:1px solid ${t.rim};background:${dark ? '#0D1326' : '#FFFDF9'};color:${t.fg};">
                  <option value="">-- 选择本机动态视频壁纸（共 ${liveVideosList.length} 个）--</option>
                  ${liveVideosList.map((v) => `<option value="${v.path.replace(/"/g, '&quot;')}" ${cfg.liveVideoPath === v.path ? 'selected' : ''}>[${v.source}] ${v.name} (${v.sizeMb}MB)</option>`).join('')}
                </select>
              ` : ''}
            </div>
            <div class="so-sec">
              <div class="so-lbl"><span>轮播间隔</span><span id="vInt">${cfg.heroIntervalSec}s</span></div>
              <input type="range" min="5" max="60" value="${cfg.heroIntervalSec}" id="rInt"/>
            </div>
            <div class="so-btns">
              <button class="so-btn" id="bDailyRefresh" ${refreshingDaily ? 'disabled' : ''}>${refreshingDaily ? '⏳ 抓取中...' : '✨ 换一批新壁纸'}</button>
              <button class="so-btn" id="bSaveCurrent">💾 收藏当前壁纸</button>
            </div>
            <div class="so-btns">
              <button class="so-btn" id="bNextSlide">下一张画卷</button>
              <button class="so-btn" id="bOpenSlides">画卷文件夹</button>
            </div>
            <div class="so-btns">
              <button class="so-btn" id="bPickSaveDir">更改收藏目录</button>
              <button class="so-btn" id="bOpenSaveDir">打开收藏目录</button>
            </div>
            <div class="so-btns">
              <button class="so-btn" id="bPickHero">添加置顶画卷</button>
              <button class="so-btn" id="bResetHero">清除置顶</button>
            </div>
          </div>

          <div class="so-pane${studioTab === 'pets' ? ' active' : ''}">
            <div class="so-toggles">
              <label class="so-tgl full"><input type="checkbox" id="cPets" ${cfg.showComposerPets ? 'checked' : ''}/>输入框活体双桌宠（少女 × 木偶）</label>
              <label class="so-tgl full"><input type="checkbox" id="cPetAuto" ${cfg.petAutoSend ? 'checked' : ''}/>点击 A/B/C 建议卡直接发送回复</label>
              <label class="so-tgl"><input type="checkbox" id="cAv" ${cfg.showAvatars ? 'checked' : ''}/>角色头像徽章</label>
              <label class="so-tgl"><input type="checkbox" id="cFx" ${cfg.showOrnamentFx ? 'checked' : ''}/>月相与发条</label>
              <label class="so-tgl full"><input type="checkbox" id="cPt" ${cfg.showParticles ? 'checked' : ''}/>羽瓣 / 冰晶 / 金尘微粒</label>
            </div>
            <button class="so-btn-full" id="bPlaySkit">♥ 触发一次双人互动小剧场</button>
            <button class="so-btn-full" id="bQuote">✦ 聆听少偶茶会彩蛋语录 ⚙</button>
          </div>
        </div>
      `;

      studioShadow.getElementById('soClock').onclick = () => triggerQuote();
      studioShadow.getElementById('soFab').onclick = () => { studioOpen = !studioOpen; renderStudio(); };
      studioShadow.getElementById('soX').onclick = () => { studioOpen = false; renderStudio(); };
      studioShadow.querySelectorAll('[data-tab]').forEach((b) => {
        b.onclick = () => { studioTab = b.getAttribute('data-tab'); renderStudio(); };
      });
      studioShadow.querySelectorAll('[data-cm]').forEach((b) => {
        b.onclick = () => { cfg.colorMode = b.getAttribute('data-cm'); applyAll(false); persist(); };
      });
      studioShadow.querySelectorAll('[data-gs]').forEach((b) => {
        b.onclick = () => { cfg.glassStyle = b.getAttribute('data-gs'); applyAll(false); persist(); };
      });

      const bindR = (id, key, scale, lid, suf) => {
        const el = studioShadow.getElementById(id);
        if (!el) return;
        el.oninput = () => {
          cfg[key] = Number(el.value) / scale;
          const lbl = studioShadow.getElementById(lid);
          if (lbl) lbl.textContent = el.value + suf;
          applyVisualOnly(false);
        };
        el.onchange = () => { cfg[key] = Number(el.value) / scale; applyVisualOnly(false); persist(); };
      };
      bindR('rWp', 'wallpaperOpacity', 100, 'vWp', '%');
      bindR('rSc', 'wallpaperScrim', 100, 'vSc', '%');
      bindR('rBl', 'glassBlur', 1, 'vBl', 'px');

      const click = (id, fn) => { const el = studioShadow.getElementById(id); if (el) el.onclick = fn; };
      const bindC = (id, key) => {
        const el = studioShadow.getElementById(id);
        if (el) el.onchange = (e) => { cfg[key] = !!e.target.checked; applyAll(false); persist(); };
      };
      bindC('cAv', 'showAvatars');
      bindC('cHr', 'showHeroBanner');
      bindC('cSync', 'wallpaperSyncHero');
      bindC('cLiveMot', 'livingMotion');
      bindC('cFx', 'showOrnamentFx');
      bindC('cPt', 'showParticles');
      bindC('cPets', 'showComposerPets');
      bindC('cPetAuto', 'petAutoSend');
      bindC('cSyncWE', 'syncWallpaperEngine');
      bindC('cNotifOS', 'enableDesktopNotifications');
      bindC('cNotifDnd', 'notifyDnd');
      bindC('cAcoustic', 'enableAcousticFx');
      bindC('cCodeFold', 'enableCodeFold');
      bindC('cStartupSplash', 'enableStartupSplash');
      const bindWbCompat = (id, key) => {
        const el = studioShadow.getElementById(id);
        if (!el) return;
        el.onchange = (e) => {
          const val = !!e.target.checked;
          cfg[key] = val;
          persist();
          try {
            if (ipc && ipc.invoke) void ipc.invoke('shaoou:wb-save-state', { [key]: val });
            window.dispatchEvent(new CustomEvent('shaoou:wb-compat-changed', { detail: { [key]: val } }));
          } catch {}
        };
      };
      bindWbCompat('cBuiltInMem', 'enableBuiltInMemory');
      bindWbCompat('cBuiltInPersona', 'enableBuiltInPersonas');
      bindC('cFocus', 'focusMode');
      click('bPlaySplash', () => {
        if (typeof window.__shaoOuPlaySplash === 'function') {
          window.__shaoOuPlaySplash({
            bundle,
            cfg,
            manual: true,
            onDisableAuto: () => { cfg.enableStartupSplash = false; persist(); },
          });
        }
      });
      const cLv = studioShadow.getElementById('cLiveVid');
      if (cLv) cLv.onchange = async (e) => {
        const en = !!e.target.checked;
        if (en && !cfg.liveVideoPath) {
          const r = await ipc.invoke('shaoou:list-live-videos');
          if (r && r.ok && r.items && r.items.length > 0) {
            liveVideosList = r.items;
            const res = await ipc.invoke('shaoou:set-live-video', { path: r.items[0].path, enabled: true });
            if (res && res.ok && res.bundle) { bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg); applyAll(true); showToast('少偶 · 动态视频壁纸已开启', `已零拷贝流式载入：${r.items[0].name}`); }
            return;
          }
          showToast('少偶 · 请先选视频', '请点下方「选本地 MP4/WebM」指定动态壁纸文件。');
          e.target.checked = false;
          return;
        }
        const res = await ipc.invoke('shaoou:set-live-video', { enabled: en });
        if (res && res.ok && res.bundle) { bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg); applyAll(true); }
      };
      click('bPickLiveVid', async () => {
        try {
          const res = await ipc.invoke('shaoou:pick-live-video');
          if (res && !res.canceled && res.bundle) {
            bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
            applyAll(true);
            showToast('少偶 · 动态壁纸已载入', `已零拷贝流式播放：${bundle.assets.liveVideoName}`);
          }
        } catch {}
      });
      click('bScanLiveVid', async () => {
        try {
          const r = await ipc.invoke('shaoou:list-live-videos');
          if (r && r.ok) {
            liveVideosList = r.items || [];
            renderStudio();
            showToast('少偶 · 动态壁纸扫描完成', `已发现本机 ${liveVideosList.length} 个动态壁纸（含 Wallpaper Engine / Evergarden），可在下方直接切换！`);
          }
        } catch {}
      });
      const selVid = studioShadow.getElementById('sLiveVid');
      if (selVid) selVid.onchange = async () => {
        const vp = selVid.value;
        if (!vp) return;
        const res = await ipc.invoke('shaoou:set-live-video', { path: vp, enabled: true });
        if (res && res.ok && res.bundle) {
          bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
          applyAll(true);
          showToast('少偶 · 已切换动态壁纸', `正在硬件流式播放：${bundle.assets.liveVideoName}`);
        }
      };

      const cRot = studioShadow.getElementById('cRot');
      if (cRot) cRot.onchange = (e) => { cfg.heroRotate = !!e.target.checked; restartHeroTimer(); persist(); };
      const rInt = studioShadow.getElementById('rInt');
      if (rInt) {
        rInt.oninput = () => { cfg.heroIntervalSec = Number(rInt.value); const l = studioShadow.getElementById('vInt'); if (l) l.textContent = rInt.value + 's'; };
        rInt.onchange = () => { cfg.heroIntervalSec = Number(rInt.value); applyVisualOnly(false); restartHeroTimer(); persist(); };
      }
      click('bDailyRefresh', () => { void triggerDailyRefresh(); });
      click('bSaveCurrent', () => { void saveCurrentWallpaper(); });
      click('bTestNotif', async () => {
        if (window.__shaoOuPlayFx) window.__shaoOuPlayFx('musicbox');
        const res = await ipc.invoke('shaoou:notify-system', {
          force: true,
          silent: false,
          title: '✦ 少偶 · 霜月星讯测试',
          body: 'Windows 系统通知栏已就绪！以后前台窗口失焦或最小化时，任务完成与等待批准都会第一时间弹窗提醒你 ♪',
        });
        showToast('霜月星讯测试', res && res.ok ? '已向 Windows 系统通知栏发送测试弹窗！' : `发送失败：${(res && res.error) || '未知错误'}`);
      });
      click('bTestAudio', () => {
        if (window.__shaoOuPlayFx) window.__shaoOuPlayFx('musicbox', true);
        showToast('霜月奇械声学反馈', '已播放零体积 Web Audio 三音符霜月八音盒 ♪');
      });
      click('bExportPack', async () => {
        const res = await ipc.invoke('shaoou:export-theme-pack');
        if (res && res.canceled) return;
        showToast('角色皮肤包导出', res && res.ok ? `已导出至 ${res.dir}` : `导出失败：${(res && res.error) || '未知错误'}`);
      });
      click('bImportPack', async () => {
        const res = await ipc.invoke('shaoou:import-theme-pack');
        if (res && res.canceled) return;
        if (res && res.ok && res.bundle) {
          bundle = res.bundle;
          applyAll();
          showToast('角色皮肤包导入成功', `已热切换至「${res.name}」♪`);
        } else {
          showToast('皮肤包导入失败', (res && res.error) || '请检查 theme-pack.json 格式');
        }
      });
      click('bNextSlide', () => { goHeroSlide(heroIndex + 1); restartHeroTimer(); });
      click('bOpenSlides', async () => {
        try {
          const res = await ipc.invoke('shaoou:open-slides-dir');
          if (res && res.ok) showToast('少偶 · 画卷文件夹已打开', '直接把新美图拖进去，无需重启即可自动加入轮播！');
        } catch {}
      });
      click('bPickSaveDir', async () => {
        try {
          const res = await ipc.invoke('shaoou:pick-save-dir');
          if (res && !res.canceled && res.dir) {
            if (res.bundle && res.bundle.cfg) { bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg); }
            showToast('少偶 · 收藏目录已更新', `收藏壁纸将保存至：${res.dir}`);
          }
        } catch {}
      });
      click('bOpenSaveDir', async () => { try { await ipc.invoke('shaoou:open-save-dir'); } catch {} });
      click('bPick', async () => {
        try {
          const res = await ipc.invoke('shaoou:pick-wallpaper');
          if (res && !res.canceled && res.bundle) {
            bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
            applyVisualOnly(true); showToast('少偶 · 壁纸已更新', '已载入你选择的自定义本地壁纸！');
          }
        } catch {}
      });
      click('bReset', async () => {
        try {
          const res = await ipc.invoke('shaoou:reset-wallpaper');
          if (res && res.cfg) {
            bundle = res; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
            applyVisualOnly(true); showToast('少偶 · 壁纸已还原', '已恢复为默认壁纸。');
          }
        } catch {}
      });
      click('bPickHero', async () => {
        try {
          const res = await ipc.invoke('shaoou:pick-hero');
          if (res && !res.canceled && res.bundle) {
            bundle = res.bundle; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
            applyVisualOnly(true); showToast('少偶 · 置顶画卷已更新', '已载入你的自定义置顶画卷！');
          }
        } catch {}
      });
      click('bResetHero', async () => {
        try {
          const res = await ipc.invoke('shaoou:reset-hero');
          if (res && res.cfg) {
            bundle = res; cfg = Object.assign({}, DEFAULT_CFG, bundle.cfg);
            applyVisualOnly(true); showToast('少偶 · 已清除置顶', '已恢复自动轮播画师画卷。');
          }
        } catch {}
      });
      click('bPlaySkit', () => {
        const dock = document.querySelector('.so-pet-dock');
        if (dock) {
          studioOpen = false;
          renderStudio();
          runPetSkit(dock);
        } else {
          showToast('少偶 · 桌宠提示', '请确保开启「输入框活体双桌宠」并处于对话或主页视图哦。');
        }
      });
      click('bQuote', () => triggerQuote());
      toastEl = null;
    }

    function ensureStudio() {
      if (!studioHost || !studioHost.isConnected) {
        studioHost = document.createElement('div');
        studioHost.id = 'shaoou-studio-root';
        studioHost.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;';
        studioShadow = studioHost.attachShadow({ mode: 'open' });
        document.body.appendChild(studioHost);
      }
      renderStudio();
    }

    // === v9.2 Zero-Volume Web Audio Acoustic Feedback Engine (ShaoOuAudio) ===
    let audioCtx = null;
    function getAudioCtx() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        try { void audioCtx.resume(); } catch {}
      }
      return audioCtx;
    }

    function playAcousticFx(kind, force) {
      try {
        if (!force && (cfg.enableAcousticFx === false || cfg.notifyDnd)) return;
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const playTone = (freq, startOff, dur, vol, type) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type || 'sine';
          osc.frequency.setValueAtTime(freq, now + startOff);
          gain.gain.setValueAtTime(0.0001, now + startOff);
          gain.gain.exponentialRampToValueAtTime(vol, now + startOff + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + startOff + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + startOff);
          osc.stop(now + startOff + dur + 0.02);
        };
        if (kind === 'ratchet') {
          // Subtle Fontaine brass clockwork click
          playTone(1380, 0, 0.028, 0.042, 'triangle');
          playTone(620, 0.006, 0.024, 0.026, 'sine');
        } else if (kind === 'ultra') {
          // Shimmering Frost-Moon ULTRA crystal chord
          [587.33, 880.0, 1174.66, 1479.98].forEach((f, idx) => playTone(f, idx * 0.042, 0.36, 0.045, 'sine'));
        } else if (kind === 'chime') {
          // Soft silver-moon wind-chime
          playTone(1318.5, 0, 0.24, 0.038, 'sine');
          playTone(1975.5, 0.035, 0.22, 0.022, 'sine');
        } else if (kind === 'musicbox') {
          // Gentle 3-note Columbina music-box arpeggio
          [783.99, 987.77, 1174.66].forEach((f, idx) => playTone(f, idx * 0.11, 0.34, 0.042, 'sine'));
        }
      } catch {}
    }
    window.__shaoOuPlayFx = playAcousticFx;

    // === v9.3 Smart Code Block Folding + ShaoOu Dual-Harbinger Floating Code Spotlight ===
    // Pure screen-level floating overlay beside the code block — ZERO modification to any file!
    let activeSpotTarget = null;
    let activeSpotBtn = null;

    function escHtml(s) {
      return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function inferBlockLang(raw, domLang) {
      const hint = String(domLang || '').trim().toUpperCase();
      const src = String(raw || '').trim();
      const hasBoxChars = /[┌┐└┘├┤┬┴┼│─╭╮╰╯▓░▶▼►▸]/.test(src);
      if (hasBoxChars && (src.match(/[┌┐└┘│─╭╮╰╯]/g) || []).length >= 6) return 'UI草图';
      if (hint && hint !== 'CODE' && hint !== 'TEXT' && hint !== 'PLAINTEXT') return hint;
      if (/^[\{\[]/.test(src) && /"\s*:/.test(src)) return 'JSON';
      if (/^(diff --git|@@\s+-\d+|---\s+[ab]\/)/m.test(src)) return 'DIFF';
      if (/\b(SELECT|INSERT|UPDATE|DELETE|CREATE\s+TABLE)\b/i.test(src) && /\b(FROM|INTO|WHERE|VALUES)\b/i.test(src)) return 'SQL';
      if (/^\s*(?:from\s+\S+\s+import|import\s+\S+|def\s+\w+\s*\(|class\s+\w+\s*\()/m.test(src) && !/;\s*$/m.test(src)) return 'PYTHON';
      if (/^\s*(?:\$\s+)?(?:npm|npx|node|git|python|pip|curl|docker|powershell|Start-Process|Get-Content|cd\s+)/m.test(src)) return 'CLI';
      if (/@keyframes\b|backdrop-filter:|display:\s*(?:flex|grid)|--[\w-]+\s*:/i.test(src)) return 'CSS';
      if (/<(?:div|section|button|svg|script|style|span|html)\b/i.test(src) && /<\/[a-z]+>/i.test(src)) return 'HTML';
      if (/\b(?:function|const|let|async|await|module\.exports|import\s+.*from)\b/.test(src)) return 'JS/TS';
      if (/^#{1,4}\s+\S/m.test(src) || /^\s*[-*]\s+\*\*/m.test(src)) return 'MARKDOWN';
      return hint || 'TEXT';
    }

    function analyzeCodeForShaoOu(raw, langLabel, lineCount) {
      const src = String(raw || '');
      const lines = src.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const lang = inferBlockLang(src, langLabel);
      const uses = [];
      const effects = [];
      const pros = [];

      // Deterministic full-content FNV-1a hash so every distinct block gets distinct canon voice lines
      let hash = 2166136261;
      for (let i = 0; i < Math.min(src.length, 600); i++) {
        hash ^= src.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      const seed = Math.abs(hash >>> 0);

      // 1. ASCII / Unicode UI Wireframe or Flowchart
      if (lang === 'UI草图') {
        const labels = [];
        for (const l of lines) {
          const cleaned = l.replace(/[┌┐└┘├┤┬┴┼│─╭╮╰╯▓░═║╔╗╚╝]+/g, ' ').replace(/\s+/g, ' ').trim();
          if (cleaned.length >= 3 && !labels.includes(cleaned)) labels.push(cleaned.slice(0, 32));
          if (labels.length >= 4) break;
        }
        const statusHits = (src.match(/[✓✔◉●○⏳🗜❄️🤖]/g) || []).length;
        const pctHit = src.match(/\d{1,3}%/);
        uses.push(`可视化界面/流程草图（${lineCount} 行），核心呈现：${labels.slice(0, 2).map((x) => `「${x}」`).join('、') || '多区域分层结构'}`);
        if (labels.length > 2) uses.push(`包含细化子项：${labels.slice(2, 4).join(' / ')}`);
        effects.push('在写代码前先把布局骨架、状态层级与视觉动线具象化，大幅减少返工与理解偏差');
        if (pctHit || statusHits >= 2) effects.push(`内置状态符号${statusHits ? `（${statusHits} 处节点）` : ''}${pctHit ? `与进度示意（${pctHit[0]}）` : ''}，一眼看清动态流转`);
        pros.push(`纯文本即完成信息架构原型，无需外部画图工具即可直观对齐交互方案`);
        pros.push(lines.length <= 20 ? `版面精炼（${lineCount} 行），重点区域与层次边界划分清楚` : `信息密度高（${lineCount} 行），覆盖主视图与明细层级`);
      } else if (lang === 'CLI') {
        // 2. Shell / PowerShell / Terminal Pipeline
        const cmds = [];
        for (const m of src.matchAll(/(?:^|[;&|]\s*)(?:npx\s+)?(git|npm|node|python3?|pip|curl|docker|powershell|Start-Process|Get-Content|Remove-Item|Copy-Item|cd)\b([^\r\n;&|]{0,28})/gim)) {
          const item = `${m[1]}${(m[2] || '').trim() ? ' ' + m[2].trim().slice(0, 22) : ''}`.trim();
          if (!cmds.includes(item) && cmds.length < 4) cmds.push(item);
        }
        const chained = /&&|\|/.test(src);
        const hasWrite = /\b(push|commit|install|rm|Remove-Item|Copy-Item|write|build)\b/i.test(src);
        uses.push(`终端命令脚本（${lineCount} 行），依次调用：${cmds.length ? cmds.map((c) => `\`${c}\``).join(' → ') : '本机系统工具链'}`);
        if (chained) uses.push('通过链式操作符（&& / 管道）串联多阶段动作，前一步失败即中止');
        effects.push(hasWrite ? '会触发实际构建、文件改动或远端同步，执行后即可见到落盘结果' : '以只读诊断或查询为主，快速输出状态信息而不改动项目源码');
        pros.push(chained ? '具备短路保护，避免前序步骤出错后继续误执行后续命令' : '指令步骤直观透明，便于复制到终端逐条复现与排障');
        pros.push(`纯 CLI 自动化路径（${lineCount} 行），可无缝并入批处理或定时任务`);
      } else if (lang === 'JSON' || (/schema|palette|version|manifest|sidecar|args/i.test(src) && /^\s*[\{\[]/.test(src.trim()))) {
        // 3. JSON / Declarative Manifest
        const keys = [];
        for (const m of src.matchAll(/"([A-Za-z_][\w$-]{1,28})"\s*:/g)) {
          if (!keys.includes(m[1]) && keys.length < 5) keys.push(m[1]);
        }
        uses.push(`声明式 ${lang} 配置清单（${lineCount} 行），核心字段：${keys.length ? keys.map((k) => `\`${k}\``).join('、') : '结构化键值参数'}`);
        effects.push('把可变参数、路径或规则与代码逻辑解耦，修改配置即可热生效而无需重编内核');
        pros.push('结构规整易校验，方便导入导出、版本对比与社区二次定制');
        if (keys.some((k) => /schema|version/i.test(k))) pros.push('自带 schema/version 版本锚点，升级兼容性可控');
      } else if (lang === 'CSS') {
        // 4. CSS / Optical Styling
        const sels = [];
        for (const m of src.matchAll(/([.#][\w-]{2,26})\s*\{/g)) {
          if (!sels.includes(m[1]) && sels.length < 4) sels.push(m[1]);
        }
        const hasAnim = /@keyframes|animation:|transition:/i.test(src);
        const hasGlass = /backdrop-filter|blur\(/i.test(src);
        const hasVars = /--[\w-]+/.test(src);
        uses.push(`样式规则集（${lineCount} 行），作用于：${sels.length ? sels.map((s) => `\`${s}\``).join('、') : '页面视觉组件'}`);
        if (hasGlass || hasAnim) uses.push(`运用了${[hasGlass ? '毛玻璃光学模糊' : '', hasAnim ? '平滑过渡/关键帧动效' : ''].filter(Boolean).join('与')}`);
        effects.push('直接塑造组件配色、层次光影与悬停交互反馈，决定第一眼视觉质感');
        if (hasVars) pros.push('使用 CSS 自定义变量驱动主题色，暗色/暖色/浅色切换成本极低');
        if (hasAnim) pros.push('动画基于 CSS 属性过渡，GPU 合成流畅且不阻塞 JS 主线程');
        if (pros.length === 0) pros.push(`样式选择器聚焦（${lineCount} 行），改动范围可控不易污染全局`);
      } else if (lang === 'DIFF') {
        // 5. Git Diff Patch
        const adds = lines.filter((l) => l.startsWith('+') && !l.startsWith('+++')).length;
        const dels = lines.filter((l) => l.startsWith('-') && !l.startsWith('---')).length;
        uses.push(`代码变更差异补丁（新增 +${adds} 行 / 删除 -${dels} 行），精确记录本次修改范围`);
        effects.push('帮助在合并或部署前逐行核对增删边界，避免误改无关逻辑');
        pros.push(adds + dels <= 40 ? '改动面收敛克制，属于低风险精准补丁' : '增删上下文完整，方便回溯每一处逻辑演变');
      } else {
        // 6. General Programming Code (JS/TS/Python/HTML/SQL/etc.)
        const syms = [];
        for (const m of src.matchAll(/(?:export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class)|async\s+function|function|def|class)\s+([A-Za-z_$][\w$]*)/g)) {
          if (m[1] && !syms.includes(m[1]) && syms.length < 4) syms.push(m[1]);
        }
        if (syms.length === 0) {
          for (const m of src.matchAll(/^\s{0,4}["']?([A-Za-z_$][\w$-]{2,24})["']?\s*[:=]/gm)) {
            if (m[1] && !syms.includes(m[1]) && syms.length < 4) syms.push(m[1]);
          }
        }
        const hasAsync = /\basync\b|\bawait\b|Promise\.|fetch\(|http\.|https\./i.test(src);
        const hasDom = /document\.|querySelector|addEventListener|createElement|shadow|innerHTML|useState/i.test(src);
        const hasIpc = /ipcMain|ipcRenderer|WebSocket|Notification|BrowserWindow/i.test(src);
        const hasFs = /\bfs\.|readFile|writeFile|readdir|path\.join|open\(/i.test(src);
        const hasAudio = /AudioContext|oscillator|acoustic|musicbox|chime|ratchet/i.test(src);
        const hasTry = /\btry\s*\{|\bexcept\b|\.catch\(/i.test(src);
        const hasExport = /\bexport\b|module\.exports/i.test(src);
        const hasLoop = /\b(for|while)\s*\(|\.map\(|\.filter\(|\.forEach\(/i.test(src);
        const hasComments = /\/\/|\/\*|#\s+\S/.test(src);

        if (syms.length > 0) uses.push(`核心函数/符号定义：${syms.map((x) => `\`${x}\``).join('、')}`);
        if (hasIpc) uses.push('跨进程 IPC 通信桥接：打通渲染层界面与 Electron 主进程能力');
        if (hasFs) uses.push('本地文件读写 / 路径解析：负责持久化状态或扫描磁盘数据');
        if (hasDom) uses.push('界面 DOM 渲染与交互监听：实时更新组件状态与用户操作反馈');
        if (hasAsync) uses.push('异步并发 / 网络请求调度：非阻塞完成耗时任务');
        if (hasAudio) uses.push('纯代码音频合成：驱动微交互声学反馈');
        if (uses.length === 0) {
          const firstMeaningful = lines.find((l) => l.length >= 6 && !/^[{}()[\];]+$/.test(l)) || '';
          uses.push(`${lang} 代码片段（${lineCount} 行），核心逻辑围绕「${firstMeaningful.slice(0, 34)}」展开`);
        }

        if (hasFs) effects.push('让数据稳定落盘或从本地读取，重启应用后状态依然完整保留');
        if (hasIpc) effects.push('前端沙箱无需直接碰 Node 权限，即可安全调用系统级能力');
        if (hasDom) effects.push('操作后界面即时响应，无需整页刷新即可呈现新状态');
        if (hasAsync) effects.push('耗时流程全部放到后台异步执行，主界面保持丝滑不掉帧');
        if (effects.length === 0) effects.push(hasLoop ? '批量遍历并转换数据结构，输出规整可用的下游结果' : '将关键规则独立封装，便于后续模块直接复用或扩展');

        if (hasExport) pros.push('模块对外接口明确，便于单元测试与跨文件复用');
        if (hasTry) pros.push('带异常捕获兜底，局部出错不会拖垮整个窗口进程');
        else if (hasFs || hasAsync) pros.push('建议后续留意外部 I/O 失败场景，必要时补一层 try/catch 防御');
        if (hasAsync) pros.push('非阻塞异步设计，避免长时间占死事件循环');
        if (hasComments) pros.push('关键位置附带语义注释，后期回顾和交接成本低');
        if (pros.length < 2) {
          pros.push(lineCount <= 40 ? `体量克制（${lineCount} 行），单一职责清晰、排障定位快` : `逻辑分块较完整（${lineCount} 行），建议配合顶部折叠条高效浏览`);
        }
      }

      // Rich archetype-aware & content-hashed Columbina / Sandrone canon quotes (never stuck on 1 static line!)
      const colPools = {
        UI草图: [
          '「先把轮廓轻轻画在月光下，再去添砖加瓦——这样连风都不会吹歪它的形状。」',
          '「这幅草图排得安安静静的，哪一块先亮、哪一块后收，一眼就能望到尽头呢。」',
          '「像是一张折叠起来的星图……还没动笔写代码，就已经能看见它舒展时的样子了。」',
        ],
        CLI: [
          '「一串首尾相衔的命令，像一排听话的小铃铛，轻轻拨动第一颗，后面便依次响起。」',
          '「这些指令走得又快又干脆呢。放心，这层浮影只是帮你看清它们要去哪儿，不会擅自按回车。」',
        ],
        JSON: [
          '「把零碎的约定整齐地收进花括号里，就像把羽毛按月相排好——随时翻开都不会乱。」',
          '「字段们彼此靠得很安稳，不必改动核心机关，只改一两行便能换一种模样。」',
        ],
        CSS: [
          '「光影、雾气和一点点微弱的星辉……原来界面之所以柔和，都藏在这些细密的刻度里。」',
          '「配色与呼吸感调得恰到好处呢，像霜月落在窗棂上一样轻盈。」',
        ],
        default: [
          '「我习惯用月矩力去感受它的脉络，这比逐行去看更清楚。放心，只是映在眼前的影子，不会碰坏你的原文件。」',
          '「偶尔遇到有趣的结构，我也会透过镂空的眼罩悄悄看一眼。原处的每一行都安安静静的，没有被动过。」',
          '「嗯……规律还算清晰，不像桑多涅背后的发条那样让人猜不透。这层浮影只在屏幕停留，不会改写原稿。」',
          '「它并不急着向谁解释自己。但既然你驻足看它，我便把它的来路与去向轻轻指给你看。」',
        ],
      };
      const colList = colPools[lang] || colPools.default;
      const colQuote = colList[seed % colList.length];

      const sanPools = {
        UI草图: [
          '「先出布局草图再动手敲代码，总算像个有章法的工程师了。结构层级咬合得不错，准许动工。」',
          '「用纯字符就把交互状态机画明白了，省得后面返工扯皮——嗯，这份草图勉强入得了我的眼。」',
        ],
        CLI: [
          '「命令链路倒是干脆利落。不过执行前自己看清楚参数和顺序，出了岔子我可不替你擦屁股。」',
          '「用脚本串联流程总比手工一遍遍点鼠标强。顺序没错，执行完记得核对退出码。」',
        ],
        JSON: [
          '「把参数和执行逻辑拆开，本就是最基本的礼仪。能整理到这种整洁程度，勉强算过关。」',
          '「字段定义清晰，没有多余的废话。后面扩展功能时，别把这份契约写乱了就行。」',
        ],
        CSS: [
          '「光学模糊和动效节奏拿捏得还行，没弄成那种廉价晃眼的霓虹灯——这点值得表扬。」',
          '「样式层和逻辑层井水不犯河水，发条和表壳就该这么各司其职。」',
        ],
        default: [
          '「解算完毕。各处函数与边界咬合得还算利落，勉强够格让我放下茶杯多看两眼。至于原文件，我才懒得替你改。」',
          '「逻辑主线没绕弯子，算是清醒的写法。想再深挖每一行边界条件？点下面叫 AI 逐行拆，别耽误我喝茶。」',
          '「结构框架立住了，细节也算经得起推敲。至少不是那种把所有东西糊成一团的灾难代码。」',
          '「核心脉络和优缺点我都替你标好了。该优化的地方心里有数就行，我只在屏幕外评审，绝不越界改你源码。」',
        ],
      };
      const sanList = sanPools[lang] || sanPools.default;
      const sanQuote = sanList[(seed >> 3) % sanList.length];

      return { lang, uses: uses.slice(0, 3), effects: effects.slice(0, 2), pros: pros.slice(0, 3), colQuote, sanQuote };
    }

    function closeCodeSpotlight() {
      const old = document.getElementById('shaoou-code-spotlight');
      if (old) old.remove();
      if (activeSpotTarget) {
        activeSpotTarget.classList.remove('so-code-spotlight-target');
        activeSpotTarget = null;
      }
      if (activeSpotBtn) {
        activeSpotBtn.classList.remove('active');
        activeSpotBtn.textContent = '✦ 少偶解说';
        activeSpotBtn = null;
      }
    }

    function positionCodeSpotlight() {
      const host = document.getElementById('shaoou-code-spotlight');
      if (!host || !activeSpotTarget || !activeSpotTarget.isConnected) {
        if (host) closeCodeSpotlight();
        return;
      }
      const r = activeSpotTarget.getBoundingClientRect();
      if (r.bottom < 40 || r.top > window.innerHeight - 40) {
        host.style.opacity = '0.2';
        return;
      }
      host.style.opacity = '1';
      const leftCard = host.querySelector('.so-spot-card.columbina');
      const rightCard = host.querySelector('.so-spot-card.sandrone');
      const cardW = 276;
      const minTop = window.innerHeight <= 760 ? 168 : 206;
      const maxTop = Math.max(minTop, window.innerHeight - 280);
      const topY = Math.max(minTop, Math.min(maxTop, Math.round(r.top + 114)));

      if (leftCard) {
        const lx = Math.max(14, Math.round(r.left - cardW - 22));
        leftCard.style.left = `${lx}px`;
        leftCard.style.top = `${topY}px`;
      }
      if (rightCard) {
        const rx = Math.min(window.innerWidth - cardW - 14, Math.round(r.right + 22));
        rightCard.style.left = `${rx}px`;
        rightCard.style.top = `${topY}px`;
      }
    }

    function openCodeSpotlight(targetEl, btnEl, raw, langLabel, lineCount) {
      if (activeSpotTarget === targetEl) {
        closeCodeSpotlight();
        playAcousticFx('ratchet');
        return;
      }
      closeCodeSpotlight();
      playAcousticFx('chime');
      activeSpotTarget = targetEl;
      activeSpotBtn = btnEl;
      targetEl.classList.add('so-code-spotlight-target');
      if (btnEl) {
        btnEl.classList.add('active');
        btnEl.textContent = '✦ 收起解说';
      }

      const info = analyzeCodeForShaoOu(raw, langLabel, lineCount);
      const displayLang = info.lang || langLabel;
      const colImg = (bundle.assets && (bundle.assets.spotlightColumbina || bundle.assets.avatarColumbina || bundle.assets.petColWink)) || '';
      const sanImg = (bundle.assets && (bundle.assets.spotlightSandrone || bundle.assets.avatarSandrone || bundle.assets.petSanIdea)) || '';

      const host = document.createElement('div');
      host.id = 'shaoou-code-spotlight';
      host.innerHTML = `
        <div class="so-spot-card columbina">
          <div class="so-spot-beam"></div>
          ${colImg ? `<img class="so-spot-standee" src="${colImg}" alt="哥伦比娅" />` : ''}
          <div class="so-spot-head">
            <span class="so-spot-name">☾ 哥伦比娅 · 月矩力感知</span>
            <span class="so-spot-badge">${escHtml(displayLang)} · ${lineCount}行</span>
          </div>
          <div class="so-spot-sec">
            <div class="so-spot-sec-t">✦ 它在做什么</div>
            <ul class="so-spot-list">${info.uses.map((u) => `<li>${escHtml(u)}</li>`).join('')}</ul>
          </div>
          <div class="so-spot-sec">
            <div class="so-spot-sec-t">☾ 会带来什么效果</div>
            <ul class="so-spot-list">${info.effects.map((e) => `<li>${escHtml(e)}</li>`).join('')}</ul>
          </div>
          <div class="so-spot-quote">${escHtml(info.colQuote)}</div>
        </div>

        <div class="so-spot-card sandrone">
          <div class="so-spot-beam"></div>
          ${sanImg ? `<img class="so-spot-standee" src="${sanImg}" alt="桑多涅" />` : ''}
          <div class="so-spot-head">
            <span class="so-spot-name">⚙ 桑多涅 · 解算评审</span>
            <button type="button" class="so-spot-close" title="收起浮空解说 (Esc)">×</button>
          </div>
          <div class="so-spot-sec">
            <div class="so-spot-sec-t">⚙ 解算结论与结构亮点</div>
            <ul class="so-spot-list">${info.pros.map((p) => `<li>${escHtml(p)}</li>`).join('')}</ul>
          </div>
          <div class="so-spot-quote">${escHtml(info.sanQuote)}</div>
          <div class="so-spot-foot">
            <span class="so-spot-note">纯屏幕浮层 · 不改写原文件</span>
            <button type="button" class="so-spot-ask">💬 让 AI 逐行拆解</button>
          </div>
        </div>
      `;

      host.querySelector('.so-spot-close').onclick = (ev) => {
        ev.stopPropagation();
        closeCodeSpotlight();
        playAcousticFx('ratchet');
      };
      host.querySelector('.so-spot-ask').onclick = (ev) => {
        ev.stopPropagation();
        playAcousticFx('chime');
        const snippet = String(raw || '').slice(0, 1200);
        const prompt = `请用中文帮我逐段讲解下面这段 ${langLabel} 代码的核心用处、设计优点以及实际运行效果（只讲解，不要修改任何文件）：\n\`\`\`${langLabel.toLowerCase()}\n${snippet}\n\`\`\``;
        const editor = document.querySelector('[contenteditable="true"][role="textbox"], [data-testid="composer-input"] [contenteditable="true"], textarea');
        if (editor) {
          editor.focus();
          if (editor.tagName === 'TEXTAREA') {
            editor.value = prompt;
            editor.dispatchEvent(new Event('input', { bubbles: true }));
          } else {
            try { document.execCommand('insertText', false, prompt); } catch { editor.textContent = prompt; }
          }
          showToast('少偶 · 代码深读', '已将代码讲解请求填入输入框，直接回车即可深度解析（不改原文件）♪');
        }
        closeCodeSpotlight();
      };

      document.body.appendChild(host);
      positionCodeSpotlight();
    }

    window.addEventListener('scroll', () => { if (activeSpotTarget) positionCodeSpotlight(); }, true);
    window.addEventListener('resize', () => { if (activeSpotTarget) positionCodeSpotlight(); }, { passive: true });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && activeSpotTarget) closeCodeSpotlight(); });

    function extractBlockTextAndLines(el) {
      const codeEl = el.querySelector('code') || el;
      // Prefer innerText so block-level <div>/<span class="line"> highlighters preserve real line breaks!
      const rawInner = String(codeEl.innerText || el.innerText || codeEl.textContent || '');
      const innerLines = rawInner.split(/\r?\n/).filter((l, idx, arr) => !(idx === arr.length - 1 && l === ''));
      const lineNodes = el.querySelectorAll('.line, .cm-line, [data-line], tr').length;
      const rect = el.getBoundingClientRect();
      const estLines = rect.height > 40 ? Math.round(rect.height / 20) : 0;
      const lineCount = Math.max(innerLines.length, lineNodes, estLines);
      return { raw: rawInner, lineCount, rect };
    }

    function enhanceLongCodeBlocks() {
      try {
        if (cfg.enableCodeFold === false) return;
        const cands = Array.from(document.querySelectorAll('pre, .cm-editor, .shiki, [data-testid*="code-block" i], [class*="code-block" i], [class*="CodeBlock"]'));
        for (const el of cands) {
          if (el.dataset.soCodeBar === '1') continue;
          if (el.tagName !== 'PRE' && el.querySelector && el.querySelector('pre')) continue;
          if (el.closest && (el.closest('#shaoou-wb-root') || el.closest('#shaoou-studio-root') || el.closest('#shaoou-code-spotlight'))) continue;
          if (el.querySelector && el.querySelector('[data-so-code-bar="1"]')) continue;
          if (el.closest && el.closest('[data-so-code-bar="1"]')) continue;
          const { raw, lineCount, rect } = extractBlockTextAndLines(el);
          if (rect.width < 180 || (lineCount < 8 && rect.height < 160)) continue;

          el.dataset.soCodeBar = '1';
          el.setAttribute('data-so-code-bar', '1');
          el.classList.add('so-code-enhanced');

          const codeEl = el.querySelector('code') || el;
          const cls = `${el.className || ''} ${codeEl.className || ''} ${(el.parentElement && el.parentElement.className) || ''}`;
          let mLang = cls.match(/language-([a-z0-9_+#-]+)/i);
          let langLabel = mLang ? mLang[1].toUpperCase() : '';
          if (!langLabel && el.parentElement) {
            const hdr = el.parentElement.querySelector('div, span');
            const ht = hdr ? String(hdr.textContent || '').trim() : '';
            if (/^[a-z0-9_+#-]{2,16}$/i.test(ht)) langLabel = ht.toUpperCase();
          }
          if (!langLabel) langLabel = 'CODE';

          const bar = document.createElement('div');
          bar.className = 'so-code-bar';
          bar.innerHTML = `<span class="so-code-meta">✦ ${escHtml(langLabel)} <span class="so-code-lines">${lineCount} 行</span></span>`
            + `<span class="so-code-acts">`
            + `<button type="button" class="so-code-btn so-cb-explain" title="浮空呼出少女×木偶左右解说用途、效果与优点（不改原文件）">✦ 少偶解说</button>`
            + `<button type="button" class="so-code-btn so-cb-copy">📋 复制</button>`
            + `<button type="button" class="so-code-btn so-cb-fold">▾ 折叠</button>`
            + `</span>`;

          const foot = document.createElement('div');
          foot.className = 'so-code-expand-foot';
          foot.style.display = 'none';
          foot.innerHTML = `<button type="button">▸ 展开全部 (${lineCount} 行)</button>`;

          const setCollapsed = (folded) => {
            el.classList.toggle('so-code-collapsed', folded);
            foot.style.display = folded ? 'flex' : 'none';
            const fb = bar.querySelector('.so-cb-fold');
            if (fb) fb.textContent = folded ? '▸ 展开' : '▾ 折叠';
            if (activeSpotTarget === el) positionCodeSpotlight();
          };

          const explainBtn = bar.querySelector('.so-cb-explain');
          explainBtn.onclick = (ev) => {
            ev.stopPropagation();
            if (el.classList.contains('so-code-collapsed')) setCollapsed(false);
            // Re-read live DOM text on click so streamed code blocks are 100% complete (never stale!)
            const fresh = extractBlockTextAndLines(el);
            const liveRaw = (fresh && fresh.raw && fresh.raw.length >= raw.length) ? fresh.raw : raw;
            const liveLines = (fresh && fresh.lineCount) ? fresh.lineCount : lineCount;
            openCodeSpotlight(el, explainBtn, liveRaw, langLabel, liveLines);
          };
          bar.querySelector('.so-cb-copy').onclick = async (ev) => {
            ev.stopPropagation();
            try {
              const fresh = extractBlockTextAndLines(el);
              await navigator.clipboard.writeText((fresh && fresh.raw) || raw);
              playAcousticFx('chime');
              const cb = bar.querySelector('.so-cb-copy');
              if (cb) { cb.textContent = '✓ 已复制'; setTimeout(() => { cb.textContent = '📋 复制'; }, 1400); }
            } catch {}
          };
          bar.querySelector('.so-cb-fold').onclick = (ev) => {
            ev.stopPropagation();
            playAcousticFx('ratchet');
            setCollapsed(!el.classList.contains('so-code-collapsed'));
          };
          foot.querySelector('button').onclick = (ev) => {
            ev.stopPropagation();
            playAcousticFx('ratchet');
            setCollapsed(false);
          };

          if (el.parentElement) {
            el.parentElement.insertBefore(bar, el);
            el.appendChild(foot);
          }
        }
      } catch {}
    }

    setInterval(() => {
      if (!document.hidden && document.hasFocus()) enhanceLongCodeBlocks();
    }, 1400);

    function reportStatus(dark) {
      void ipc.invoke('shaoou:report-status', {
        engine: 'shaoou-v9.10.0-prism-flagship',
        loadedAt: new Date().toISOString(),
        dark,
        colorMode: cfg.colorMode,
        focusMode: Boolean(cfg.focusMode),
        livingMotion: Boolean(cfg.livingMotion),
        liveVideoEnabled: Boolean(cfg.liveVideoEnabled),
        wallpaperSyncHero: Boolean(cfg.wallpaperSyncHero),
        showComposerPets: Boolean(cfg.showComposerPets),
        hasPets: Boolean(bundle.assets && bundle.assets.petColWink && bundle.assets.petSanIdle && bundle.assets.petSanPoked && bundle.assets.petSanIdea),
        slideCount: (bundle.assets && Array.isArray(bundle.assets.heroSlides)) ? bundle.assets.heroSlides.length : 0,
        hasWallpaper: Boolean(bundle.assets && bundle.assets.wallpaper),
        hasHero: Boolean(bundle.assets && bundle.assets.hero),
        hasAvatars: Boolean(bundle.assets && bundle.assets.avatarColumbina && bundle.assets.avatarSandrone),
        hasAgyShell: Boolean(document.querySelector('.agy-shell, .agy-inset-shell')),
      }).catch(() => undefined);
    }

    function applyVisualOnly(doReport) {
      if (!document.head || !document.body) return;
      const dark = detectDark();
      lastDark = dark;
      const css = buildCss(dark);
      if (!styleEl || !styleEl.isConnected) {
        styleEl = document.createElement('style');
        styleEl.id = 'shaoou-theme-v4-style';
        document.head.appendChild(styleEl);
      }
      if (styleEl.textContent !== css) styleEl.textContent = css;
      document.documentElement.setAttribute('data-shaoou-theme', 'v8.2');
      document.documentElement.setAttribute('data-so-mode', cfg.colorMode || 'auto');
      renderWallpaperAndFx(dark);
      enhanceDom();
      if (doReport) reportStatus(dark);
    }

    function applyAll(doReport) {
      applyVisualOnly(doReport);
      ensureStudio();
      restartHeroTimer();
    }

    function updateClockChip(busy) {
      if (!studioShadow) return;
      const chip = studioShadow.getElementById('soClock');
      const txt = studioShadow.getElementById('soClockTxt');
      if (chip) chip.classList.toggle('busy', busy);
      if (txt) txt.textContent = busy ? '发条超速 · 霜月推演中' : '发条平稳 · 待机';
    }

    function startBusyWatcher() {
      if (busyTimer) clearInterval(busyTimer);
      busyTimer = setInterval(() => {
        try {
          if (document.hidden) return;
          const busy = !!document.querySelector(
            'button[aria-label*="Stop"], button[aria-label*="停止"], [data-testid*="stop-button"], [data-testid*="cancel-button"], [data-testid="agent-thinking"], .animate-spin'
          );
          if (busy !== isBusyNow) {
            const wasBusy = isBusyNow;
            isBusyNow = busy;
            if (fxLayer) fxLayer.classList.toggle('so-busy', busy);
            document.querySelectorAll('.so-busy-indicator').forEach((el) => el.classList.toggle('so-busy-indicator-on', busy));
            updateClockChip(busy);

            const dock = document.querySelector('.so-pet-dock');
            if (dock) {
              const col = dock.querySelector('.so-pet-col');
              const san = dock.querySelector('.so-pet-san');
              const alertPill = dock.querySelector('.so-pet-alert');
              if (busy) {
                resetIdleSleepTimer();
                setPetEmote(san, '⚙ 霜月推演中...', 2400);
                spawnPetSpark(san, '⚙', '#E2C48A');
              } else if (wasBusy) {
                petHasNewHint = true;
                if (alertPill) alertPill.classList.add('show');
                if (col) {
                  col.classList.add('so-act-hop');
                  setPetEmote(col, '✦ 有新建议啦♪', 2800);
                  spawnPetSpark(col, '♪', '#8FD9F7');
                }
                if (san) {
                  san.classList.add('so-act-hop');
                  setPetSprite(san, 'petSanIdea');
                  setPetEmote(san, '💡 整理好选项了！', 2800);
                  spawnPetSpark(san, '✦', '#F5D38C');
                }
                petLater(() => resetPetPose(dock), 3200);
              }
            }
          }
        } catch {}
      }, 650);
    }

    const LANDMARK_SEL = '[data-testid="title-menu-bar"], [data-testid="home-greeting"], .surface-composer-card, [data-testid="thinking-collapsible-trigger"], [data-testid="sidebar-split"]';

    function hasLandmarkMutation(mutations) {
      for (const m of mutations) {
        if (!m.addedNodes || m.addedNodes.length === 0) continue;
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          if ((n.matches && n.matches(LANDMARK_SEL)) || (n.querySelector && n.querySelector(LANDMARK_SEL))) return true;
        }
      }
      return false;
    }

    function toggleFocusMode() {
      cfg.focusMode = !cfg.focusMode;
      applyAll(false);
      persist();
      showToast(
        '少偶 · 专注护眼模式',
        cfg.focusMode ? '已开启专注模式（降低背景与特效干扰，再按 Ctrl+Shift+M 恢复）' : '已退出专注模式，恢复霜月奇械全特效。'
      );
    }

    async function boot() {
      if (!document.body || !document.head) return;
      try {
        const res = await ipc.invoke('shaoou:get-bundle');
        if (res && res.cfg) {
          bundle = res;
          if (res.assets && res.assets.islandAnim) {
            window.__shaoOuIslandAnim = res.assets.islandAnim;
            window.dispatchEvent(new CustomEvent('shaoou:assets-ready', { detail: res.assets.islandAnim }));
          }
          cfg = Object.assign({}, DEFAULT_CFG, res.cfg);
        }
      } catch {}

      window.__shaoOuBundle = bundle;
      applyAll(true);
      restartHeroTimer();
      startBusyWatcher();
      try {
        if (cfg.enableStartupSplash !== false && !window.sessionStorage.getItem('__shaoOuSplashPlayed') && typeof window.__shaoOuPlaySplash === 'function') {
          window.sessionStorage.setItem('__shaoOuSplashPlayed', '1');
          window.__shaoOuPlaySplash({
            bundle,
            cfg,
            manual: false,
            onDisableAuto: () => { cfg.enableStartupSplash = false; persist(); },
          });
        }
      } catch {}

      ipc.on('shaoou:bundle-updated', (_e, next) => {
        if (next && next.cfg) {
          bundle = next;
          cfg = Object.assign({}, DEFAULT_CFG, next.cfg);
          applyAll(true);
        }
      });

      const attrObs = new MutationObserver(() => {
        const d = detectDark();
        if (d !== lastDark) {
          applyVisualOnly(false);
        }
      });
      attrObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });

      const domObs = new MutationObserver((mutations) => {
        if (!hasLandmarkMutation(mutations)) return;
        clearTimeout(enhanceTimer);
        enhanceTimer = setTimeout(() => {
          enhanceDom();
        }, 280);
      });
      domObs.observe(document.body, { childList: true, subtree: true });

      window.addEventListener('keydown', (e) => {
        resetIdleSleepTimer();
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'm') {
          e.preventDefault();
          toggleFocusMode();
        } else if (e.key === 'Escape' && petPopupOpen) {
          petPopupOpen = false;
          document.querySelectorAll('.so-pet-popup.open').forEach((p) => p.classList.remove('open'));
        }
      });

      document.addEventListener('click', (e) => {
        resetIdleSleepTimer();
        if (!petPopupOpen) return;
        const target = e.target;
        if (target && target.closest && target.closest('.so-pet-dock')) return;
        petPopupOpen = false;
        document.querySelectorAll('.so-pet-popup.open').forEach((p) => p.classList.remove('open'));
      });

      // Frost-Moon Optical Click Ripple (ObsidianPrism tactile micro-feedback)
      document.addEventListener('pointerdown', (e) => {
        try {
          if (cfg.focusMode || !windowFocused || e.button !== 0) return;
          const btn = e.target && e.target.closest ? e.target.closest('button, [role="button"], .so-wb-sb-item, .so-mb-pill') : null;
          if (!btn) return;
          const rp = document.createElement('span');
          rp.className = 'so-opt-ripple';
          rp.style.left = `${e.clientX}px`;
          rp.style.top = `${e.clientY}px`;
          document.body.appendChild(rp);
          setTimeout(() => rp.remove(), 500);
        } catch {}
      }, { passive: true });

      // ObsidianPrism Window-Focus Auto-Yield (0% background GPU/CPU when unfocused!)
      const setYield = (focused) => {
        windowFocused = focused;
        document.documentElement.classList.toggle('so-yielded', !focused);
        if (wpVideoEl) {
          if (focused && !document.hidden) wpVideoEl.play().catch(() => {});
          else wpVideoEl.pause();
        }
      };
      window.addEventListener('blur', () => setYield(false));
      window.addEventListener('focus', () => setYield(true));
      document.addEventListener('visibilitychange', () => setYield(!document.hidden && document.hasFocus()));

      if (cfg.showQuotes) setTimeout(() => triggerQuote(), 2200);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => { void boot(); }, { once: true });
    } else {
      void boot();
    }
    window.addEventListener('load', () => { applyVisualOnly(true); }, { once: true });
  } catch (err) {
    try { console.warn('[ShaoOuV4] Safe init skipped:', err && err.message); } catch {}
  }
})();

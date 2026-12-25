'use strict';
/**
 * ShaoOu Prism (少偶 · 霜月奇械) v9.6 — Genshin Event Cold-Boot Prelude (`dist/loadingOverlay.js`)
 * Pure Teyvat / Frost-Moon Clockwork gilded crescent-filigree prelude (ZERO Antigravity Λ icon).
 * Zero-JS, 0ms instant paint that matches the exact midnight-indigo velvet backdrop of
 * `fatuiCinemaSplash.js` so cold-boot -> full 2.5D real-art Genshin event splash is 100% seamless.
 */
const fs = require('node:fs');
const path = require('node:path');

function resolveThemeDir() {
  const candidates = [
    process.resourcesPath ? path.join(process.resourcesPath, 'shaoou-theme') : '',
    path.resolve(__dirname, '..', '..', 'shaoou-theme'),
    path.resolve(__dirname, '..', 'shaoou-theme'),
  ].filter(Boolean);
  for (const dir of candidates) {
    try {
      if (fs.existsSync(dir)) return dir;
    } catch {}
  }
  return '';
}

function detectColorMode(backgroundColor, themeDir) {
  try {
    if (themeDir) {
      const cfgPath = path.join(themeDir, 'config.json');
      if (fs.existsSync(cfgPath)) {
        const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
        if (cfg && (cfg.colorMode === 'light' || cfg.colorMode === 'warm' || cfg.colorMode === 'dark')) {
          return cfg.colorMode;
        }
      }
    }
  } catch {}
  const bg = String(backgroundColor || '').trim().toLowerCase();
  if (bg === '#fafafa' || bg === '#ffffff' || bg.startsWith('#f') || bg.startsWith('#e')) return 'light';
  return 'dark';
}

function buildShaoOuLoadingHtml(foregroundColor, backgroundColor, controls) {
  try {
    const safeControls = controls && typeof controls === 'object' ? controls : { style: '', markup: '' };
    const ctrlStyle = typeof safeControls.style === 'string' ? safeControls.style : '';
    const ctrlMarkup = typeof safeControls.markup === 'string' ? safeControls.markup : '';

    const themeDir = resolveThemeDir();
    const mode = detectColorMode(backgroundColor, themeDir);

    const p =
      mode === 'light'
        ? {
            bgBase: '#F7F4FA',
            bgGrad:
              'radial-gradient(56% 52% at 50% 46%, rgba(238,205,148,0.28), transparent 68%), linear-gradient(160deg, #F8F5FB 0%, #F1ECF6 55%, #F9F2F5 100%)',
            fg: '#2B2436',
            gold: '#B5893D',
            ice: '#4E98BF',
            cnGrad: 'linear-gradient(95deg, #2D6F96 0%, #7C4F6E 50%, #A9792B 100%)',
          }
        : mode === 'warm'
          ? {
              bgBase: '#130F17',
              bgGrad:
                'radial-gradient(52% 48% at 50% 45%, rgba(232,200,142,0.16), transparent 66%), linear-gradient(160deg, #120E16 0%, #1C1520 52%, #151018 100%)',
              fg: '#F7EFE5',
              gold: '#EAD09B',
              ice: '#A8DFF8',
              cnGrad: 'linear-gradient(95deg, #F6E6D0 0%, #FFFFFF 50%, #EAD09B 100%)',
            }
          : {
              bgBase: '#090C19',
              bgGrad:
                'radial-gradient(52% 48% at 50% 46%, rgba(234,204,148,0.14), transparent 65%), radial-gradient(46% 42% at 32% 36%, rgba(143,217,247,0.12), transparent 68%), linear-gradient(160deg, #080B17 0%, #111328 52%, #191224 100%)',
              fg: '#F4F0E8',
              gold: '#EED39B',
              ice: '#9EE3FF',
              cnGrad: 'linear-gradient(95deg, #DDF4FF 0%, #FFFDF7 48%, #EED39B 100%)',
            };

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; width: 100%; height: 100vh; overflow: hidden;
    background: ${p.bgBase};
    background-image: ${p.bgGrad};
    color: ${p.fg};
    font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", "Microsoft YaHei UI", Georgia, serif;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
    -webkit-app-region: drag; -webkit-user-select: none; user-select: none;
  }
  .gi-seal {
    position: relative; width: 168px; height: 168px;
    display: flex; align-items: center; justify-content: center;
    animation: gi-in 0.7s cubic-bezier(0.22,1,0.36,1) both;
  }
  .gi-r1 { position: absolute; inset: 0; width: 168px; height: 168px; animation: gi-cw 26s linear infinite; }
  .gi-r2 { position: absolute; inset: 16px; width: 136px; height: 136px; animation: gi-ccw 18s linear infinite; }
  .gi-moon { position: relative; z-index: 2; width: 76px; height: 76px; animation: gi-pulse 3s ease-in-out infinite; }
  .gi-title {
    margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.42em; padding-left: 0.42em;
    background: ${p.cnGrad}; -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .gi-sub {
    font-family: "Segoe UI Variable", system-ui, sans-serif;
    font-size: 10.5px; letter-spacing: 0.34em; padding-left: 0.34em;
    color: ${p.gold}; opacity: 0.78;
  }
  @keyframes gi-in { from { opacity: 0; transform: scale(0.88); } to { opacity: 1; transform: scale(1); } }
  @keyframes gi-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes gi-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes gi-pulse { 0%,100% { transform: scale(0.97); opacity: 0.88; } 50% { transform: scale(1.04); opacity: 1; } }${ctrlStyle}
</style>
</head>
<body>
  ${ctrlMarkup}
  <div class="gi-seal" aria-hidden="true">
    <svg class="gi-r1" viewBox="0 0 168 168" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="84" cy="84" r="78" stroke="${p.gold}" stroke-width="1" opacity="0.62"/>
      <circle cx="84" cy="84" r="71" stroke="${p.gold}" stroke-width="0.75" stroke-dasharray="3 6" opacity="0.52"/>
      <path d="M84 2L86.4 9.6L94 12L86.4 14.4L84 22L81.6 14.4L74 12L81.6 9.6Z" fill="${p.gold}"/>
      <circle cx="84" cy="162" r="2.4" fill="${p.ice}"/>
      <circle cx="6" cy="84" r="2" fill="${p.gold}"/>
      <circle cx="162" cy="84" r="2" fill="${p.gold}"/>
    </svg>
    <svg class="gi-r2" viewBox="0 0 136 136" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="68" cy="68" r="62" stroke="${p.ice}" stroke-width="0.9" stroke-dasharray="14 8 2 8" opacity="0.55"/>
    </svg>
    <svg class="gi-moon" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="giMG" x1="12" y1="12" x2="68" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#DDF4FF"/>
          <stop offset="52%" stop-color="#F5B3CE"/>
          <stop offset="100%" stop-color="#EED39B"/>
        </linearGradient>
      </defs>
      <path d="M47 13A26 26 0 1 0 65 55A20 20 0 1 1 47 13Z" fill="url(#giMG)"/>
      <circle cx="53" cy="31" r="7.5" stroke="${p.gold}" stroke-width="1.6"/>
      <path d="M53 20.5V23.5M53 38.5V41.5M42.5 31H45.5M60.5 31H63.5" stroke="${p.gold}" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </div>
  <h1 class="gi-title">霜月奇械</h1>
  <div class="gi-sub">COLUMBINA × SANDRONE</div>
</body>
</html>`;
  } catch {
    return '';
  }
}

module.exports = {
  buildShaoOuLoadingHtml,
};

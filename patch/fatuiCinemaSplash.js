/* === SHAOOU PRISM v9.6 — GENSHIN IMPACT FLAGSHIP EVENT 2.5D OPENING SPLASH ===
 * Inspired by Genshin Impact's flagship event openers ("圆圈加人物破框 2.5D 立体卷轴").
 * 100% Real Official HoYoverse Splash Standees + Real Fan-Artist 2K Illustration (ZERO AI art, ZERO Λ logo!).
 * Runs in an isolated Shadow DOM overlay on startup and replayable anytime via `window.__shaoOuPlaySplash(...)`.
 */
(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__shaoOuCinemaSplashLoaded) return;
  window.__shaoOuCinemaSplashLoaded = true;

  let activeCleanup = null;

  function playGenshinHarpAudio(muted) {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      const now = ac.currentTime;
      // Gentle Genshin-style F#m9 -> Dmaj7 harp arpeggio + celesta chime
      const harp = [277.18, 329.63, 369.99, 440.0, 554.37, 659.25, 739.99, 880.0, 1108.73];
      harp.forEach((f, i) => {
        const t0 = now + 0.14 + i * 0.095;
        const o = ac.createOscillator();
        const o2 = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o2.type = 'triangle';
        o.frequency.setValueAtTime(f, t0);
        o2.frequency.setValueAtTime(f * 2, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.055 / (1 + i * 0.08), t0 + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);
        o.connect(g);
        const g2 = ac.createGain();
        g2.gain.value = 0.18;
        o2.connect(g2);
        g2.connect(g);
        g.connect(ac.destination);
        o.start(t0);
        o2.start(t0);
        o.stop(t0 + 2.2);
        o2.stop(t0 + 2.2);
      });
      // Soft resolving warm chord on title reveal (1.35s)
      [369.99, 440.0, 554.37, 739.99].forEach((f, idx) => {
        const t0 = now + 1.35 + idx * 0.04;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.036, t0 + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t0);
        o.stop(t0 + 2.5);
      });
      setTimeout(() => { try { ac.close(); } catch {} }, 4600);
    } catch {}
  }

  function playShaoOuGenshinSplash(opts) {
    const o = opts || {};
    const bundle = o.bundle || window.__shaoOuBundle || {};
    const cfg = o.cfg || {};
    const assets = bundle.assets || {};
    const onDisableAuto = typeof o.onDisableAuto === 'function' ? o.onDisableAuto : null;

    if (activeCleanup) {
      try { activeCleanup(true); } catch {}
    }

    const bgArt =
      (Array.isArray(assets.heroSlides) && assets.heroSlides[0]) ||
      assets.wallpaper ||
      assets.hero ||
      '';
    const colArt = assets.spotlightColumbina || '';
    const sanArt = assets.spotlightSandrone || '';

    const host = document.createElement('div');
    host.id = 'shaoou-genshin-splash-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:auto;';
    const shadow = host.attachShadow({ mode: 'open' });

    const isLight = document.documentElement.getAttribute('data-so-mode') === 'light';

    shadow.innerHTML = `
      <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .gs-root {
          position: fixed; inset: 0; overflow: hidden;
          background: ${isLight
            ? 'radial-gradient(62% 58% at 50% 46%, rgba(244,218,168,0.34), transparent 68%), linear-gradient(155deg, #F6F2FA 0%, #EFE9F7 52%, #FAF1F4 100%)'
            : 'radial-gradient(58% 54% at 50% 45%, rgba(234,204,148,0.16), transparent 64%), radial-gradient(46% 42% at 24% 34%, rgba(143,217,247,0.16), transparent 64%), radial-gradient(46% 42% at 78% 66%, rgba(238,130,171,0.15), transparent 64%), linear-gradient(155deg, #080B17 0%, #121329 50%, #1B1225 100%)'};
          display: flex; align-items: center; justify-content: center;
          font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", "Microsoft YaHei UI", Georgia, serif;
          transition: opacity 720ms cubic-bezier(0.22, 1, 0.36, 1), transform 780ms cubic-bezier(0.22, 1, 0.36, 1);
          user-select: none;
        }
        .gs-root.closing {
          opacity: 0;
          transform: scale(1.06);
          pointer-events: none;
        }
        canvas.gs-fx {
          position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
        }
        canvas.gs-fx-bg { z-index: 1; }
        canvas.gs-fx-fg { z-index: 14; }

        /* Top-right minimal Genshin-style controls */
        .gs-ctrls {
          position: absolute; top: 20px; right: 24px; z-index: 20;
          display: flex; align-items: center; gap: 8px;
          font-family: "Segoe UI Variable", "PingFang SC", system-ui, sans-serif;
        }
        .gs-btn {
          height: 28px; padding: 0 12px; border-radius: 999px; cursor: pointer;
          border: 1px solid rgba(234, 210, 163, 0.36);
          background: rgba(14, 17, 32, 0.62);
          color: #F4E8D1; font-size: 11.5px; font-weight: 600;
          backdrop-filter: blur(12px);
          transition: background 180ms ease, border-color 180ms ease;
        }
        .gs-btn:hover { background: rgba(234, 210, 163, 0.22); border-color: #FFE4AC; }

        /* Center Ornate Genshin Event Stage */
        .gs-stage {
          position: relative; z-index: 6;
          width: min(760px, 90vw);
          height: min(560px, 84vh);
          display: flex; align-items: center; justify-content: center;
        }

        /* Back golden sunlight bloom behind circular medallion */
        .gs-aura {
          position: absolute; width: 500px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, rgba(242,214,158,0.28) 0%, rgba(143,217,247,0.16) 44%, rgba(238,130,171,0.12) 68%, transparent 78%);
          filter: blur(26px);
          animation: gs-aura-in 1.2s cubic-bezier(0.16,1,0.3,1) both, gs-breathe 4.4s ease-in-out 1.2s infinite;
        }

        /* Ornate Genshin Fontaine/Snezhnaya Filigree Rings */
        .gs-ring-outer {
          position: absolute; width: 472px; height: 472px; z-index: 4;
          animation: gs-ring-bloom 1.1s cubic-bezier(0.16,1,0.3,1) 0.08s both, gs-spin-cw 48s linear 0.08s infinite;
        }
        .gs-ring-inner {
          position: absolute; width: 418px; height: 418px; z-index: 8; pointer-events: none;
          animation: gs-ring-bloom 1.05s cubic-bezier(0.16,1,0.3,1) 0.22s both, gs-spin-ccw 36s linear 0.22s infinite;
        }

        /* Circular Iris Window revealing 100% Real Fan-Artist 2K Artwork */
        .gs-iris {
          position: relative; z-index: 5;
          width: 392px; height: 392px; border-radius: 50%; overflow: hidden;
          border: 2px solid rgba(238, 211, 155, 0.85);
          box-shadow: 0 0 0 6px rgba(238, 211, 155, 0.14), 0 22px 68px rgba(0, 0, 0, 0.56), inset 0 0 36px rgba(10, 12, 26, 0.48);
          animation: gs-iris-open 1.05s cubic-bezier(0.16, 1, 0.3, 1) 0.26s both;
        }
        .gs-iris-bg {
          position: absolute; inset: -6%;
          background-size: cover; background-position: center 22%;
          ${bgArt ? `background-image: url("${bgArt}");` : 'background: linear-gradient(145deg, #1A2444, #2B1A38);'}
          filter: blur(2px) brightness(0.76) saturate(1.12);
          animation: gs-ken-burns 5.2s ease-out 0.26s both;
        }
        .gs-iris-veil {
          position: absolute; inset: 0;
          background:
            radial-gradient(circle at 50% 24%, rgba(255,244,218,0.22) 0%, rgba(143,217,247,0.10) 32%, transparent 56%),
            radial-gradient(circle at 50% 48%, rgba(12,14,28,0.14) 0%, rgba(12,14,28,0.44) 70%, rgba(8,10,22,0.78) 100%);
        }

        /* Iconic Genshin "圆圈加人物破框" 2.5D Foreground Official Standees (misty bottom blend, zero sticker outline) */
        .gs-char {
          position: absolute; z-index: 10;
          height: 344px; width: auto; max-width: 48vw;
          pointer-events: none;
          will-change: transform, opacity;
          -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 74%, rgba(0,0,0,0.45) 89%, transparent 100%);
          mask-image: linear-gradient(to bottom, #000 0%, #000 74%, rgba(0,0,0,0.45) 89%, transparent 100%);
        }
        .gs-char-col {
          left: 16px; bottom: 82px;
          filter: drop-shadow(0 12px 28px rgba(143, 217, 247, 0.42)) drop-shadow(0 0 18px rgba(180, 232, 255, 0.24));
          animation: gs-col-enter 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.58s both, gs-float-l 3.8s ease-in-out 1.7s infinite;
        }
        .gs-char-san {
          right: 22px; bottom: 82px;
          filter: drop-shadow(0 12px 28px rgba(238, 130, 171, 0.42)) drop-shadow(0 0 18px rgba(244, 212, 152, 0.24));
          animation: gs-san-enter 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.70s both, gs-float-r 4.1s ease-in-out 1.8s infinite;
        }

        /* Authentic Genshin Flagship Event Gilded Title Ribbon */
        .gs-banner {
          position: absolute; bottom: 18px; left: 50%; z-index: 15;
          transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          padding: 12px 46px 14px;
          background: linear-gradient(90deg, transparent 0%, rgba(12, 14, 28, 0.86) 18%, rgba(18, 16, 34, 0.92) 50%, rgba(12, 14, 28, 0.86) 82%, transparent 100%);
          animation: gs-banner-in 0.95s cubic-bezier(0.16, 1, 0.3, 1) 1.05s both;
        }
        .gs-orn-line {
          display: flex; align-items: center; gap: 12px; width: 290px;
          color: #EED39B; font-size: 11px; letter-spacing: 3px;
        }
        .gs-orn-line i {
          flex: 1; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(238, 211, 155, 0.85), transparent);
        }
        .gs-title {
          font-size: 38px; font-weight: 700; letter-spacing: 0.36em; padding-left: 0.36em;
          white-space: nowrap;
          background: linear-gradient(180deg, #FFFDF8 0%, #F8E5BE 56%, #DEC082 100%);
          -webkit-background-clip: text; background-clip: text; color: transparent;
          filter: drop-shadow(0 4px 16px rgba(0, 0, 0, 0.62)) drop-shadow(0 0 18px rgba(238, 211, 155, 0.30));
        }
        .gs-en {
          font-family: "Segoe UI Variable", system-ui, sans-serif;
          font-size: 11px; font-weight: 600; letter-spacing: 0.34em; padding-left: 0.34em;
          color: rgba(238, 224, 196, 0.84); white-space: nowrap;
        }

        @keyframes gs-aura-in { from { opacity: 0; transform: scale(0.55); } to { opacity: 1; transform: scale(1); } }
        @keyframes gs-breathe { 0%,100% { transform: scale(0.97); opacity: 0.85; } 50% { transform: scale(1.05); opacity: 1; } }
        @keyframes gs-ring-bloom { from { opacity: 0; transform: scale(0.45) rotate(-28deg); } to { opacity: 1; transform: scale(1) rotate(0deg); } }
        @keyframes gs-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes gs-spin-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes gs-iris-open {
          from { opacity: 0; clip-path: circle(0% at 50% 50%); transform: scale(0.86); }
          to   { opacity: 1; clip-path: circle(52% at 50% 50%); transform: scale(1); }
        }
        @keyframes gs-ken-burns { from { transform: scale(1.14); } to { transform: scale(1.02); } }
        @keyframes gs-col-enter {
          from { opacity: 0; transform: translate(-46px, 34px) scale(0.92); }
          to   { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes gs-san-enter {
          from { opacity: 0; transform: translate(46px, 34px) scale(0.92); }
          to   { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes gs-float-l { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes gs-float-r { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes gs-banner-in {
          from { opacity: 0; transform: translateX(-50%) translateY(18px) scale(0.95); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        }
      </style>

      <div class="gs-root" id="gsRoot">
        <canvas class="gs-fx gs-fx-bg" id="fxBg"></canvas>

        <div class="gs-ctrls">
          <button class="gs-btn" id="gsDisable" title="关闭开机自动播放（仍可在少偶调音台随时试播）">不再自动播放</button>
          <button class="gs-btn" id="gsSkip">跳过 ESC</button>
        </div>

        <div class="gs-stage">
          <div class="gs-aura"></div>

          <!-- Outer Genshin Filigree Astrolabe Circle -->
          <svg class="gs-ring-outer" viewBox="0 0 472 472" fill="none">
            <circle cx="236" cy="236" r="228" stroke="#EED39B" stroke-width="1.2" opacity="0.62"/>
            <circle cx="236" cy="236" r="218" stroke="#EED39B" stroke-width="0.9" stroke-dasharray="3 7" opacity="0.55"/>
            <circle cx="236" cy="236" r="206" stroke="rgba(158,227,255,0.42)" stroke-width="0.8"/>
            <path d="M236 0L239.5 11.5L251 15L239.5 18.5L236 30L232.5 18.5L221 15L232.5 11.5Z" fill="#FFE6B0"/>
            <path d="M236 442L239 452L249 455L239 458L236 468L233 458L223 455L233 452Z" fill="#9EE3FF"/>
            <circle cx="8" cy="236" r="3.4" fill="#EED39B"/>
            <circle cx="464" cy="236" r="3.4" fill="#EED39B"/>
            <path d="M74 74L84 84M398 398L388 388M398 74L388 84M74 398L84 388" stroke="#EED39B" stroke-width="1.4" stroke-linecap="round"/>
          </svg>

          <!-- Circular Storybook Window with Real 2K Fan-Artist Illustration -->
          <div class="gs-iris">
            <div class="gs-iris-bg"></div>
            <div class="gs-iris-veil"></div>
          </div>

          <!-- Inner Delicate Lunar/Clockwork Filigree Ring -->
          <svg class="gs-ring-inner" viewBox="0 0 418 418" fill="none">
            <circle cx="209" cy="209" r="201" stroke="rgba(255,232,184,0.68)" stroke-width="1" stroke-dasharray="22 10 3 10"/>
            <circle cx="209" cy="8" r="3" fill="#FFF6DE"/>
            <circle cx="410" cy="209" r="2.8" fill="#EE82AB"/>
            <circle cx="8" cy="209" r="2.8" fill="#9EE3FF"/>
          </svg>

          <!-- 100% Official HoYoverse Splash Standees Popping Out of the Gold Circle (2.5D Depth!) -->
          ${colArt ? `<img class="gs-char gs-char-col" src="${colArt}" alt="Columbina" />` : ''}
          ${sanArt ? `<img class="gs-char gs-char-san" src="${sanArt}" alt="Sandrone" />` : ''}

          <!-- Genshin Flagship Event Gilded Title Ribbon -->
          <div class="gs-banner">
            <div class="gs-orn-line"><i></i><span>☾ ✦ ⚙</span><i></i></div>
            <div class="gs-title">霜月奇械 · 少偶</div>
            <div class="gs-en">COLUMBINA  ×  SANDRONE  ·  SHAOOU PRISM</div>
          </div>
        </div>

        <canvas class="gs-fx gs-fx-fg" id="fxFg"></canvas>
      </div>
    `;

    (document.documentElement || document.body).appendChild(host);

    const rootEl = shadow.getElementById('gsRoot');
    const cBg = shadow.getElementById('fxBg');
    const cFg = shadow.getElementById('fxFg');
    const ctxBg = cBg.getContext('2d');
    const ctxFg = cFg.getContext('2d');

    // Dual-layer drifting frost petals + champagne-gold dust (60fps)
    const mkParticles = (n, fg) => Array.from({ length: n }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (fg ? -0.045 : -0.018) - Math.random() * (fg ? 0.035 : 0.014),
      vy: (fg ? 0.038 : -0.016) + (Math.random() - 0.5) * 0.02,
      sz: fg ? (3.5 + Math.random() * 5.5) : (1.2 + Math.random() * 2.4),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.2,
      col: i % 3 === 0 ? '#C8EEFF' : (i % 3 === 1 ? '#F6DFA8' : '#F6B2CF'),
      alpha: fg ? (0.45 + Math.random() * 0.42) : (0.3 + Math.random() * 0.45),
      petal: fg && i % 2 === 0,
    }));
    const pBg = mkParticles(42, false);
    const pFg = mkParticles(24, true);

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      [cBg, cFg].forEach((c) => {
        c.width = Math.max(1, Math.floor(window.innerWidth * dpr));
        c.height = Math.max(1, Math.floor(window.innerHeight * dpr));
        c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTs = performance.now();
    let closed = false;

    const tick = (now) => {
      if (closed) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const W = window.innerWidth, H = window.innerHeight;
      ctxBg.clearRect(0, 0, W, H);
      ctxFg.clearRect(0, 0, W, H);

      const step = (ctx, list) => {
        for (const p of list) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
          p.rot += p.vrot * dt;
          const x = p.x * W, y = p.y * H;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.col;
          if (p.petal) {
            ctx.beginPath();
            ctx.ellipse(0, 0, p.sz, p.sz * 0.46, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.sz, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      };
      step(ctxBg, pBg);
      step(ctxFg, pFg);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    playGenshinHarpAudio(cfg.enableAcousticFx === false || cfg.notifyDnd);

    let autoTimer = 0;
    const cleanup = (instant) => {
      if (closed) return;
      closed = true;
      clearTimeout(autoTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
      if (instant) {
        cancelAnimationFrame(rafId);
        host.remove();
      } else {
        rootEl.classList.add('closing');
        setTimeout(() => {
          cancelAnimationFrame(rafId);
          host.remove();
        }, 760);
      }
      if (activeCleanup === cleanup) activeCleanup = null;
    };
    activeCleanup = cleanup;

    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        cleanup(false);
      }
    };
    window.addEventListener('keydown', onKey);

    shadow.getElementById('gsSkip').addEventListener('click', (e) => {
      e.stopPropagation();
      cleanup(false);
    });
    shadow.getElementById('gsDisable').addEventListener('click', (e) => {
      e.stopPropagation();
      if (onDisableAuto) onDisableAuto();
      cleanup(false);
    });
    rootEl.addEventListener('click', () => cleanup(false));

    autoTimer = setTimeout(() => cleanup(false), 3850);
  }

  window.__shaoOuPlaySplash = playShaoOuGenshinSplash;
})();

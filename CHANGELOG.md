# Changelog

## v9.6.2 (2026-12-26) — Fix Astrolabe Hijacking `/slash` Menu & 1-Click `/compact` Auto-Execute
- **Prevented Dual-Wheel Astrolabe from Hijacking Slash-Command Popups**: Hardened `injectModelMenuRatchet()` in `patch/fatuiWorkbench.js` to require ≥2 real model family rows (`discoverLiveModels`) and explicitly ignore `/` slash-command and `@` mention popovers (previously, skill descriptions mentioning `Gemini`/`Claude` caused the Astrolabe panel to inject itself over the `/compact` menu).
- **1-Click Automatic `/compact` Execution**: Fixed `findVisibleCompactCommandItem()` & `findComposerSendButton()` so clicking **「🗜 释放魔药 (/compact)」** automatically selects Antigravity's native `compact` slash-command item and immediately triggers compaction without manual Enter or wasted plain-text messages, then auto-refreshes the Context Vial water level.

## v9.6.1 (2026-12-26) — Real Per-Conversation Context Telemetry & Native `/compact` Trigger Fix
- **Fixed Context Vial Always Showing 4% (`patch/fatuiWorkbenchMain.js` + `patch/fatuiWorkbench.js`)**: Replaced the brittle DOM-only character counter with a real, read-only per-conversation telemetry reader (`shaoou:wb-context-metrics`) that maps each open conversation (by URL/sidebar UUID, title lookup in `conversation_summaries.db` + WAL, or message snippet) to its `brain/<id>/.system_generated/logs/transcript.jsonl` tail (`<1ms`), displaying **exact real prompt token usage (`input_tokens + cache_read_tokens` vs. Antigravity's `512K` compaction threshold)**, per-conversation real 5-minute Prompt Cache warmth + cache hit percentage, and automatic post-`CHECKPOINT` reset.
- **Fixed `/compact` Button Sending Raw Plain Text**: Replaced blind paste-and-send with `triggerNativeCompact()` — simulates typing `/` → `compact` to open Antigravity's native slash-command suggestion menu, clicks the actual `/compact` command option, and guards against ever submitting unconverted raw plain text `"/compact"`.

## v9.6.0 (2026-12-26) — Genshin Impact Flagship Event 2.5D Real-Art Opening Splash
- **Genshin Event Style Opening Splash (`patch/fatuiCinemaSplash.js` + `patch/fatuiSplash.js`)**: Removed the Antigravity `Λ` icon completely and rebuilt the startup experience into a true Genshin Impact flagship event 2.5D multi-layer stage ("圆圈加人物破框立体卷轴") built 100% from real fan-artist 2K illustrations (`hero-slides`) and official HoYoverse BWiki character splash standees (`spotlight-columbina.png` × `spotlight-sandrone.png`), complete with gilded Fontaine filigree astrolabe rings, circular iris reveal, dual-layer 60fps frost petals, embossed gilded Songti event banner, procedural harp arpeggio audio, `ESC`/click skip, and 1-click replay in Studio Drawer.
- **Fully Desensitized Narrated 1080p Trailer**: Replaced all real personal sidebar projects with fictional engineering demo conversations and added automated privacy-leak assertions to `npm test`.

## v9.5.0 (2026-12-26) — Native ShaoOu Frost-Moon Clockwork Boot Splash & Narrated 1:1 Trailer
- **Native Antigravity Boot Splash Overhaul (`patch/fatuiSplash.js` → `dist/loadingOverlay.js`)**: Replaced Antigravity's stock grey pulsing `Λ` startup screen with a zero-JS, GPU-accelerated **ShaoOu Prism Frost-Moon Clockwork Astrolabe** boot splash featuring dual counter-rotating brass & lunar rings, the real-artist animated clockwork duo circular medallion, adaptive Dark / Warm / Light palette sync, luminous loading rail, and 100% preserved native window controls & CSP.
- **Narrated 1:1 Live Desktop Walkthrough Trailer**: Upgraded `promo-video/sim-app.html` and `promo-video/synth_audio.py` with natural Chinese neural voiceover (`edge-tts`) + sidechain-ducked celesta BGM, opening directly with the ShaoOu Boot Splash and matching the live layout and horizontal Dual-Wheel Astrolabe 1:1.

## v9.4.0 (2026-12-25) — Official Genshin Wiki Character Standees for Code Spotlight
- **100% Official HoYoverse Character Splash Standees (Zero AI)**: Upgraded `✦ 少偶解说` with matched official Genshin Impact character splash busts from BWiki (`spotlight-columbina.png` facing RIGHT toward the code block, `spotlight-sandrone.png` raising her teacup LEFT toward the code block), cleanly cut out with `isnet-anime` preserving 100% original official pixels, unified art style, crisp acrylic die-cut white borders, moonlight/rose glow, and hover tilt micro-motion.

## v9.3.0 (2026-12-25) — ShaoOu Dual-Harbinger Floating Code Spotlight (Non-Destructive)
- **ShaoOu Side-by-Side Floating Code Spotlight (`✦ 少偶解说`)**: Clicking `✦ 少偶解说` on any code block summons **Columbina (Left Flank: Purpose & Runtime Effect)** and **Sandrone (Right Flank: Engineering Strengths & Architecture Review)** as luminous floating optical cards beside the code block with chibi artwork and connector beams — 100% screen-level overlay with **zero file modifications**, scroll-tracking, `Esc` dismiss, and optional 1-click "Let AI explain line-by-line".
- **Fixed Multi-Line Code Block Detection**: Upgraded line counting to inspect `innerText`, `.line`/`.cm-line` DOM nodes, and rendered height across `pre`, `.cm-editor`, `.shiki`, and `[class*="CodeBlock"]` so modern React/Shiki syntax-highlighted blocks are detected 100% reliably.

## v9.2.0 (2026-12-25) — Acoustic Feedback, Smart Code Folding, Think Timer & Open Theme Pack Protocol
- **Zero-Volume Web Audio Acoustic FX (`ShaoOuAudio`)**: Synthesizes tactile Fontaine brass clockwork clicks (`ratchet`) on Dual-Wheel Astrolabe turns, shimmering crystal chords (`ultra`) on ULTRA overdrive, silver frost-moon wind chimes (`chime`) on Muse medallion clicks, and a warm 3-note Columbina music-box cadence (`musicbox`) on notifications — zero external audio files, 1-click mute toggle in Studio Drawer.
- **Smart Long Code Block Folding & Live Thinking Timer**: Automatically equips code blocks ≥22 lines with a sleek glass header showing language, line count, 1-click Copy, and smooth Fold/Expand curtain; tracks live AI thinking duration (`推演 8.4s` → `上轮耗时 12.6s`) right in the Muse Dynamic Island.
- **Open Character Theme Pack Protocol (`theme-pack.json`, `shaoou-prism-pack/1`)**: Keeps ShaoOu as the sole flagship default while enabling anyone on GitHub to export/import custom character packs (wallpapers, 4-state medallions, avatars, pets) via Studio Drawer or CLI (`npm run pack:export` / `npm run pack:import <dir>`) with zero code edits.

## v9.1.0 (2026-12-25) — Dual-Layer Windows Native Notification Center & Taskbar Sync
- **Windows Native Desktop Notifications (`shaoou:notify-system`)**: Solves Antigravity's background "ding-only" blind spot — when the window is unfocused or minimized, task completions, pending approval prompts (`Proceed` / `允许` / `批准`), and background conversation completions pop up real **Windows 11 Action Center Toasts** with ShaoOu avatar, conversation title, and 2-line preview; clicking the toast automatically restores/focuses Antigravity and jumps straight to that exact conversation.
- **In-App「霜月星讯」Notification Center & Floating Glass Banners**: Added top-island bell icon with live unread counter badge, dropdown Action Center history panel (up to 30 persistent events, 1-click jump, Clear All, DND mute toggle, 1-click Test Notification), and bottom-right Windows-style floating glass cards when background sessions finish.
- **Taskbar Flash & Window Title Status Sync**: Smoothly prefixes `document.title` (`[✦ 推演中]` / `[✓ 已完成]` / `[⚠ 待确认]`) and flashes the Windows taskbar softly when unfocused, automatically clearing the instant you switch back.

## v9.0.0 (2026-12-25) — GitHub Flagship Open-Source Release
- **Real-Artist 4-State Muse Circular Medallion**: Replaced the procedural canvas cat with 4 genuine fan-artist animated WebPs (`idle`: ganleneng, `work`: marutaruuu, `think`: ppinggu, `done`: siuhren) — 0% idle canvas CPU, 100% strict circular clip, 3D cursor parallax, elastic click-to-pet hearts.
- **Dynamic Ambient Chroma Sync**: Each 2K artwork automatically publishes harmonious `--so-slide-accent` and `--so-slide-glow` tokens as it crossfades in.
- **Zero-Touch Auto-Adaptive Self-Healing (`ShaoOuAutoHeal`)**: Automatically detects Google Antigravity auto-updates, pre-builds version-adapted patches in the background without interrupting active chats, and falls back gracefully to pure theme mode if external localization hooks drift.
- **100% Portable Open-Source Architecture**: Eliminated all hardcoded personal user paths; added unified CLI (`scripts/cli.js`), `doctor` diagnostic matrix (`npm run doctor`), automated release verification suite (`npm test`), `package.json`, `LICENSE`, `NOTICE.md`, and flagship `README.md`.

## v8.2.0 (2026-12-23)
- Fixed whole-screen flicker (eliminated repeated `document.head.appendChild(styleEl)` in observers) and chat bubble streaming flash.
- Upgraded `daily-wallpaper-refresh.py` to pull true 2K/4K originals (`file_url`, ≥1600×900, JPEG q=95 4:4:4) and removed `blur(0px)` filter resampling.
- Introduced Zero-Flicker Dual-Wheel Astrolabe (`✦ 星盘模型轮` local staging + `✓ 应用` + `⚙ 霜月推理轮` atomic commit with ULTRA overdrive).

## v7.0.0 – v8.1.0
- Added Gemini-style 24px prism composer, anchored 3D Frost-Moon Alchemy Context Vial + 5-min KV Cache timer, right-edge interactive Turn Minimap Rail, warm Fontaine lighting mode, and ShaoOu Workbench Suite (Workspace Explorer, Persona/Memory/Tasks, Git Review/Worktree, Repo Wiki/Rules).

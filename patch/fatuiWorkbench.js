/* ============================================================================
 * 少偶 · 霜月全能工作台 v6.0 (HanaAgent / 小花助手级顺手交互 + Codex + Qoder)
 * Key v6.0 Upgrades:
 *   1. Zero-flicker Partial DOM Architecture — never interrupts Chinese IME or focus!
 *   2. Pinnable Right Dock (📌 钉住不挡正文) + True Expandable Folder Tree (对话文件 | 工作室)
 *   3. HanaAgent Composer Micro-Bar (角色 / ◇记忆开 / 文件 / 白板 / 小花技能 / 草稿恢复)
 *   4. Persistent Chalkboard (小黑板) + 2-Tier Pinned & Tagged Memory
 *   5. Safe Read-Only Bridge to local ~/.hanako (Skills & Agent Cards!)
 *   6. 36px Live Pulse Dynamic Island HUD + Native Left Sidebar Integration
 * Sandboxed preload module — zero Node.js imports, pure ipcRenderer + Shadow DOM.
 * ============================================================================ */
(function initShaoOuWorkbenchV6() {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.self !== window.top) return;
    if (window.__shaoOuWbV5Loaded || window.__shaoOuWbV6Loaded) return;
    window.__shaoOuWbV5Loaded = true;
    window.__shaoOuWbV6Loaded = true;

    const ipc = (typeof electron_1 !== 'undefined' && electron_1 && electron_1.ipcRenderer)
      ? electron_1.ipcRenderer
      : (typeof require === 'function' ? require('electron').ipcRenderer : null);
    if (!ipc || typeof ipc.invoke !== 'function') return;

    // === Bespoke Genshin「少偶 · 霜月奇械」SVG Icon Pack (Zero raw emojis!) ===
    const ICONS = {
      files: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><path d="M2.5 5.5C2.5 4.4 3.4 3.5 4.5 3.5H8L9.8 5.5H15.5C16.6 5.5 17.5 6.4 17.5 7.5V14.5C17.5 15.6 16.6 16.5 15.5 16.5H4.5C3.4 16.5 2.5 15.6 2.5 14.5V5.5Z" stroke="currentColor" stroke-width="1.45"/><polygon points="10,8.2 12.2,10.5 10,12.8 7.8,10.5" fill="#EE82AB" opacity="0.9"/></svg>`,
      board: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><rect x="3.2" y="2.8" width="11.6" height="14.4" rx="2.2" stroke="currentColor" stroke-width="1.4"/><path d="M6 7H12M6 10.2H10.5M6 13.4H9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M12.5 13.8L17.2 6.8C17.6 6.2 17.4 5.4 16.8 5C16.2 4.6 15.4 4.8 15 5.4L11.3 12.6L11 15L12.5 13.8Z" fill="#EE82AB" stroke="currentColor" stroke-width="1"/></svg>`,
      hana: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><path d="M10 2.5C11.4 4.8 11.4 7.2 10 9C8.6 7.2 8.6 4.8 10 2.5Z" stroke="currentColor" stroke-width="1.3" fill="rgba(238,130,171,0.22)"/><path d="M17.1 7.7C15.2 9.4 13 9.9 10.9 9.5C12.2 7.6 14.4 6.7 17.1 7.7Z" stroke="currentColor" stroke-width="1.3" fill="rgba(238,130,171,0.22)"/><path d="M14.4 16.1C12.1 15 10.8 13 10.5 10.9C12.7 11.5 14.3 13.3 14.4 16.1Z" stroke="currentColor" stroke-width="1.3" fill="rgba(238,130,171,0.22)"/><path d="M5.6 16.1C5.7 13.3 7.3 11.5 9.5 10.9C9.2 13 7.9 15 5.6 16.1Z" stroke="currentColor" stroke-width="1.3" fill="rgba(238,130,171,0.22)"/><path d="M2.9 7.7C5.6 6.7 7.8 7.6 9.1 9.5C7 9.9 4.8 9.4 2.9 7.7Z" stroke="currentColor" stroke-width="1.3" fill="rgba(238,130,171,0.22)"/><circle cx="10" cy="10" r="1.8" fill="#EE82AB"/></svg>`,
      brain: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><path d="M11.6 3.2A6.8 6.8 0 1 0 16.8 13.2A5.3 5.3 0 1 1 11.6 3.2Z" stroke="currentColor" stroke-width="1.45" fill="rgba(143,217,247,0.16)"/><path d="M14.2 3.5L15 5.7L17.2 6.5L15 7.3L14.2 9.5L13.4 7.3L11.2 6.5L13.4 5.7Z" fill="#EE82AB"/></svg>`,
      git: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><circle cx="6" cy="4.8" r="2.1" stroke="currentColor" stroke-width="1.4"/><circle cx="6" cy="15.2" r="2.1" stroke="currentColor" stroke-width="1.4"/><circle cx="14.5" cy="8.2" r="2.1" stroke="#EE82AB" stroke-width="1.4"/><path d="M6 7V13M6 12C6 9.6 8.2 8.2 12.4 8.2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>`,
      quest: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><polygon points="10,2 18,10 10,18 2,10" stroke="currentColor" stroke-width="1.4" fill="rgba(226,196,138,0.10)"/><path d="M10 5.4L11.3 8.7L14.6 10L11.3 11.3L10 14.6L8.7 11.3L5.4 10L8.7 8.7Z" fill="#EE82AB"/></svg>`,
      term: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><rect x="2.5" y="3.5" width="15" height="13" rx="2.5" stroke="currentColor" stroke-width="1.4"/><path d="M6 8L8.8 10.2L6 12.4" stroke="#EE82AB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 12.5H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
      chat: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="15" height="15" fill="none"><path d="M5 3.2H15C15.8 3.2 16.5 3.9 16.5 4.7V16.8L10 13.4L3.5 16.8V4.7C3.5 3.9 4.2 3.2 5 3.2Z" stroke="currentColor" stroke-width="1.4" fill="rgba(226,196,138,0.08)"/><path d="M7 7.2H13M7 10H11" stroke="#8FD9F7" stroke-width="1.35" stroke-linecap="round"/></svg>`,
      clock: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="14" height="14" fill="none"><circle cx="10" cy="10.8" r="6.4" stroke="currentColor" stroke-width="1.4"/><path d="M8 2.6H12M10 2.6V4.2M10 7.4V10.8L12.6 12.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      pin: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="13" height="13" fill="none"><path d="M7.5 3.5H12.5L11.8 8.5L14.5 11.2V12.5H5.5V11.2L8.2 8.5L7.5 3.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 12.5V17.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
      prism: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="14" height="14" fill="none"><path d="M10 2L12.2 7.8L18 10L12.2 12.2L10 18L7.8 12.2L2 10L7.8 7.8Z" stroke="currentColor" stroke-width="1.35" fill="rgba(238,130,171,0.22)"/><circle cx="10" cy="10" r="1.6" fill="#8FD9F7"/></svg>`,
      draft: `<svg class="so-svg-ico so-custom-svg" viewBox="0 0 20 20" width="14" height="14" fill="none"><path d="M4 15.5L5.2 11.6L13.4 3.4C14.1 2.7 15.2 2.7 15.9 3.4L16.6 4.1C17.3 4.8 17.3 5.9 16.6 6.6L8.4 14.8L4 15.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    };

    const TABS = [
      { id: 'files', icon: ICONS.files, label: '文件', sbLabel: '工作区文件' },
      { id: 'board', icon: ICONS.board, label: '白板', sbLabel: '小黑板便签' },
      { id: 'hana',  icon: ICONS.hana,  label: '小花', sbLabel: '小花技能桥接' },
      { id: 'brain', icon: ICONS.brain, label: '记忆', sbLabel: '角色与记忆' },
      { id: 'git',   icon: ICONS.git,   label: 'Git',  sbLabel: 'Git 审查台' },
      { id: 'quest', icon: ICONS.quest, label: '任务', sbLabel: 'Quest 与待办' },
      { id: 'term',  icon: ICONS.term,  label: '终端', sbLabel: '终端与指令' },
      { id: 'chat',  icon: ICONS.chat,  label: '导航', sbLabel: '对话导航导出' },
    ];

    let wbState = {
      storageDir: '',
      agySoulDetected: false,
      enableBuiltInMemory: false,
      enableBuiltInPersonas: false,
      workspaceDir: '',
      recentWorkspaces: [],
      activePersona: 'default',
      personas: [],
      memoryEnabled: true,
      memories: [],
      dismissedConvIds: [],
      autoDigestEnabled: true,
      autoDigestMode: 'daily',
      autoDigestLastRun: '',
      autoDigestLastDate: '',
      autoDigestDays: 14,
      rules: [],
      tasks: [],
      snippets: [],
      showTopHud: true,
      dockPinned: false,
      sidebarOrder: [],
      sidebarTucked: [],
      sidebarDetached: [],
      customPlugins: [],
      quotaSnapshot: null,
    };

    let installedPlugins = [];
    let sidebarTuckOpen = false;
    let vaultCatFilter = 'all';
    let micVoiceActive = false;
    let micVoiceLabel = '';
    let lastMicProbeAt = 0;
    let mediaNowPlaying = null;
    let lastMediaProbeAt = 0;
    let busyLastSeenAt = 0;
    let lastHudConvSig = '';
    let stateSaveSeq = 0;
    let quotaRollingCache = { ts: 0, data: null };
    let quotaCalibOpen = false;

    let host = null;
    let shadow = null;
    let drawerOpen = false;
    let activeTab = 'files';
    let sidebarCollapsed = false;
    let cmdOpen = false;
    let cmdQuery = '';
    let toastTimer = null;
    let aiBusyNow = false;
    let aiThinkStartedAt = 0;
    let lastThinkDurSec = 0;
    let lastCacheWarmAt = Date.now();
    const CACHE_TTL_MS = 300000; // 5 分钟 KV Prompt Cache 黄金保温窗口（借鉴 agy-capsule 原生融合）

    // Tab-specific live caches (preserved across updates!)
    let filesSubTab = 'studio'; // 'studio' | 'session'
    let fsQuery = '';
    let fsSearchResults = [];
    let fsExpanded = new Set();
    let fsDirCache = new Map();
    let fsPreview = null; // { name, full, content }

    let chalkboardText = '';
    let chalkboardLoaded = false;
    let chalkboardSaveTimer = null;

    let hanaData = { available: false, skills: [], agents: [], loaded: false };
    let hanaSkillQuery = '';
    let hanaSkillPreview = null; // { id, path, content }

    let memFilter = 'all';
    let memTagPick = '偏好';
    let memDigestBusy = false;
    let memAiBusy = false;
    let memAiCfgOpen = false;
    let lastAutoDigestAttemptAt = 0;
    let lastAutoDigestConvSig = '';

    function getLocalTodayKey() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    async function runMemoryDigest(opts = {}) {
      if (memDigestBusy) return null;
      memDigestBusy = true;
      if (drawerOpen && activeTab === 'brain') renderTabContent();
      try {
        const res = await ipc.invoke('shaoou:wb-memory-digest', opts);
        if (res && res.state) wbState = Object.assign({}, wbState, res.state);
        if (res && res.ok && !res.skipped) {
          const parts = [];
          if (res.added > 0) parts.push(`新增 ${res.added}`);
          if (res.updated > 0) parts.push(`更新 ${res.updated}`);
          if (res.aiAutoCompressed > 0) parts.push(`🤖 AI精炼 ${res.aiAutoCompressed}`);
          if (res.frozenNow > 0) parts.push(`❄️ 冻结 ${res.frozenNow}`);
          if (opts.force) {
            if (parts.length) {
              wbToast(`🌙 会话生命周期扫描完成：${parts.join(' / ')}${res.pendingAiCount > 0 ? `（另有 ${res.pendingAiCount} 段满3天待AI提炼）` : ''}`);
            } else if (res.pendingAiCount > 0) {
              wbToast(`🤖 发现 ${res.pendingAiCount} 段满 3 天未交互会话，点「一键 AI 深度提炼」即可精炼`);
            } else {
              wbToast(`🌙 已扫描 ${res.totalScanned || 0} 段会话，记忆状态已是最新`);
            }
          } else if (parts.length || res.pendingAiCount > 0) {
            const msg = parts.length ? `🌙 每日会话记忆已更新（${parts.join(' / ')}）` : `🤖 有 ${res.pendingAiCount} 段满3天会话待 AI 深度提炼`;
            wbToast(msg);
          }
        }
        return res;
      } catch {
        return null;
      } finally {
        memDigestBusy = false;
        updateHud();
        syncLeftSidebarNav();
        syncComposerMicroBar();
        if (drawerOpen && activeTab === 'brain') renderTabContent();
      }
    }

    async function runAiCompressNow(mode) {
      if (memAiBusy) return;
      memAiBusy = true;
      if (drawerOpen && activeTab === 'brain') renderTabContent();
      try {
        const res = await ipc.invoke('shaoou:wb-memory-ai-compress', { mode });
        if (res && res.state) wbState = Object.assign({}, wbState, res.state);
        if (!res || !res.ok) {
          wbToast(`⚠️ AI 提炼失败：${(res && res.error) || '请稍后重试'}`);
          return;
        }
        if (res.mode === 'none') {
          wbToast('✦ 当前没有满 3 天待 AI 深度提炼的会话');
        } else if (res.mode === 'api') {
          wbToast(`🤖 AI 已深度提炼 ${res.applied} 段满 3 天会话并同步原生 Rules！`);
        } else if (res.mode === 'composer' && res.prompt) {
          if (injectToComposer(res.prompt, true)) {
            wbToast(`🤖 已向当前 AI 发送 ${res.pendingCount} 段满 3 天会话的深度提炼任务！`);
            if (!wbState.dockPinned) closeDrawer();
          }
        }
      } catch {
        wbToast('⚠️ 调用 AI 提炼失败');
      } finally {
        memAiBusy = false;
        if (drawerOpen && activeTab === 'brain') renderTabContent();
      }
    }

    function maybeTriggerAutoDigest(reason) {
      if (wbState.enableBuiltInMemory !== true) return;
      if (!wbState.autoDigestEnabled || wbState.autoDigestMode === 'manual') return;
      const now = Date.now();
      const today = getLocalTodayKey();
      if (wbState.autoDigestMode === 'daily') {
        if (wbState.autoDigestLastDate === today) return;
        if (now - lastAutoDigestAttemptAt < 60000) return;
      } else if (wbState.autoDigestMode === 'new_session') {
        if (now - lastAutoDigestAttemptAt < 5 * 60 * 1000) return;
      }
      lastAutoDigestAttemptAt = now;
      void runMemoryDigest({ force: false, reason });
    }

    let gitInfo = { isRepo: false, repoRoot: '', branch: '', files: [], worktrees: [] };
    let gitDiffFile = '';
    let gitDiffText = '';

    let termCmd = 'git status';
    let termOut = '';
    let termBusy = false;
    let termExitOk = true;

    let savedDraftText = '';
    const DRAFT_KEY = 'shaoou_wb_composer_draft_v6';
    const WIDTH_KEY = 'shaoou_wb_dock_width_v6';
    let dockWidth = 428;
    try {
      const sw = parseInt(localStorage.getItem(WIDTH_KEY) || '', 10);
      if (sw >= 340 && sw <= 580) dockWidth = sw;
    } catch {}

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function detectDark() {
      try {
        const html = document.documentElement;
        if (html && html.style && html.style.colorScheme === 'light') return false;
        if (html && html.classList.contains('theme-light')) return false;
        return true;
      } catch {
        return true;
      }
    }

    function wbToast(msg) {
      const el = shadow && shadow.getElementById('wbToast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
    }

    function getPersonaObj() {
      return (wbState.personas || []).find((p) => p.id === wbState.activePersona)
        || { id: 'default', icon: '✦', name: '少偶默认', desc: '', prompt: '' };
    }

    // === Reliable Composer Injection ===
    function getComposerEditor() {
      const card = document.querySelector('.surface-composer-card');
      return card ? { card, editor: card.querySelector('[contenteditable="true"], textarea, [role="textbox"]') } : { card: null, editor: null };
    }

    function injectToComposer(text, autoSend) {
      const { card, editor } = getComposerEditor();
      if (!editor) {
        wbToast('未检测到输入框，请先切到对话或主页视图');
        return false;
      }
      editor.focus();
      try {
        if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
          const proto = editor.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
          const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
          const next = autoSend ? text : ((editor.value ? editor.value + ' ' : '') + text);
          if (setter) setter.call(editor, next);
          else editor.value = next;
          editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
          editor.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          if (autoSend) {
            const sel = window.getSelection();
            if (sel) {
              const r = document.createRange();
              r.selectNodeContents(editor);
              sel.removeAllRanges();
              sel.addRange(r);
            }
          }
          const ok = document.execCommand && document.execCommand('insertText', false, autoSend ? text : (text + ' '));
          if (!ok) {
            editor.textContent = autoSend ? text : ((editor.textContent || '') + ' ' + text);
            editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
          }
        }
      } catch {}

      if (autoSend) {
        try { localStorage.removeItem(DRAFT_KEY); savedDraftText = ''; } catch {}
        setTimeout(() => {
          try {
            const sendBtn = card.querySelector('button[aria-label*="Send"], button[aria-label*="发送"], button[type="submit"]');
            if (sendBtn && !sendBtn.disabled) sendBtn.click();
            else editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
          } catch {}
        }, 120);
      }
      return true;
    }

    // === Native Antigravity /compact Slash-Command Trigger (Never sends plain text "/compact"!) ===
    function dispatchEditorText(editor, chunk, replaceAll) {
      editor.focus();
      if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
        const proto = editor.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        const next = replaceAll ? chunk : ((editor.value || '') + chunk);
        if (setter) setter.call(editor, next);
        else editor.value = next;
        editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: chunk }));
        editor.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      if (replaceAll) {
        const sel = window.getSelection();
        if (sel) {
          const r = document.createRange();
          r.selectNodeContents(editor);
          sel.removeAllRanges();
          sel.addRange(r);
        }
        try { document.execCommand && document.execCommand('delete', false); } catch {}
      }
      try {
        editor.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: chunk }));
      } catch {}
      const inserted = document.execCommand && document.execCommand('insertText', false, chunk);
      if (!inserted) {
        editor.textContent = replaceAll ? chunk : ((editor.textContent || '') + chunk);
        editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: chunk }));
      }
    }

    function findVisibleCompactCommandItem() {
      const popSel = '[role="listbox"], [role="menu"], [cmdk-list], [data-radix-popper-content-wrapper], [data-floating-ui-portal], [class*="slash" i], [class*="command" i], [class*="suggestion" i], [class*="popover" i], [class*="autocomplete" i]';
      const containers = Array.from(document.querySelectorAll(popSel)).filter((el) => {
        if (!el || el.closest('#shaoou-wb-root, #shaoou-studio-host, .so-ratchet-panel')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 60 && r.height > 20;
      });
      for (const box of containers) {
        const items = Array.from(box.querySelectorAll('[role="option"], [role="menuitem"], [cmdk-item], button, li, [tabindex], div'));
        let best = null;
        for (const it of items) {
          if (it.closest && it.closest('.so-ratchet-panel, .so-mm-banner')) continue;
          const r = it.getBoundingClientRect();
          if (r.width < 40 || r.height < 16 || r.height > 88) continue;
          const txt = String(it.innerText || it.textContent || '').replace(/\s+/g, ' ').trim();
          if (!txt || txt.length > 220) continue;
          if (/^\/?compact\b|Compact the conversation|summarize history to free up|压缩上下文/i.test(txt)) {
            // Prefer the most specific (smallest area) clickable row
            if (!best || (r.width * r.height) < (best.area)) {
              best = { el: it, area: r.width * r.height };
            }
          }
        }
        if (best) return best.el;
      }
      return null;
    }

    function findComposerSendButton(card) {
      if (!card) return null;
      const direct = card.querySelector('button[aria-label*="Send" i], button[aria-label*="发送"], button[aria-label*="Submit" i], button[data-testid*="send" i], button[type="submit"]');
      if (direct && !direct.disabled) return direct;
      // Fallback: rightmost enabled circular icon button inside composer card (Antigravity's → send orb)
      const btns = Array.from(card.querySelectorAll('button')).filter((b) => {
        if (!b || b.disabled || b.closest('.so-tb-inline, .so-pet-dock')) return false;
        const r = b.getBoundingClientRect();
        return r.width >= 24 && r.width <= 52 && r.height >= 24 && r.height <= 52;
      });
      if (!btns.length) return null;
      btns.sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right);
      return btns[0] || null;
    }

    function triggerNativeCompact() {
      // 0. If Antigravity exposes a direct visible Compact UI button, click it first
      const directBtn = Array.from(document.querySelectorAll('button, [role="button"]')).find((b) => {
        if (!b || b.disabled || b.closest('#shaoou-wb-root, #shaoou-studio-host')) return false;
        const r = b.getBoundingClientRect();
        if (r.width < 12 || r.height < 12) return false;
        const lbl = `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.textContent || ''}`.trim();
        return /^(compact|compact conversation|压缩上下文)$/i.test(lbl);
      });
      if (directBtn) {
        directBtn.click();
        wbToast('🗜 已触发原生上下文压缩！');
        return true;
      }

      const { card, editor } = getComposerEditor();
      if (!editor) {
        wbToast('未检测到输入框，请先切到对话视图');
        return false;
      }

      // 1. Clear editor & type '/' first so Antigravity's native slash-command suggestion popup opens cleanly
      try {
        editor.focus();
        dispatchEditorText(editor, '', true);
        editor.dispatchEvent(new KeyboardEvent('keydown', { key: '/', code: 'Slash', keyCode: 191, which: 191, bubbles: true, cancelable: true }));
        dispatchEditorText(editor, '/', false);
        editor.dispatchEvent(new KeyboardEvent('keyup', { key: '/', code: 'Slash', keyCode: 191, which: 191, bubbles: true }));
      } catch {}

      const submitAcceptedCompact = () => {
        setTimeout(() => {
          try {
            const rawNow = (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT')
              ? String(editor.value || '').trim()
              : String(editor.textContent || '').trim();
            if (!rawNow) {
              wbToast('🗜 正在后台压缩上下文，完成后水位将自动更新！');
              setTimeout(() => updateAlchemyVial(true), 3500);
              setTimeout(() => updateAlchemyVial(true), 8500);
              return;
            }
            // Slash command was accepted into the composer -> submit immediately so compression starts with 1 click!
            const sendBtn = findComposerSendButton(card);
            if (sendBtn && !sendBtn.disabled) sendBtn.click();
            else editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
            wbToast('🗜 已自动触发 /compact 上下文压缩！');
            setTimeout(() => updateAlchemyVial(true), 3500);
            setTimeout(() => updateAlchemyVial(true), 8500);
          } catch {}
        }, 180);
      };

      // 2. Type 'compact' right after '/' so the slash menu filters to /compact
      setTimeout(() => {
        try {
          dispatchEditorText(editor, 'compact', false);
          editor.dispatchEvent(new KeyboardEvent('keyup', { key: 't', code: 'KeyT', bubbles: true }));
        } catch {}

        // 3. Poll for the native /compact slash-command popup option (up to 720ms)
        let attempts = 0;
        const pollPopup = () => {
          attempts++;
          const opt = findVisibleCompactCommandItem();
          if (opt) {
            try {
              opt.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
              opt.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
              opt.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
              opt.click();
            } catch {
              try { opt.click(); } catch {}
            }
            // If popup stays open after click, press Enter once to accept highlighted item, then auto-submit
            setTimeout(() => {
              if (findVisibleCompactCommandItem()) {
                try {
                  editor.focus();
                  editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
                } catch {}
              }
              submitAcceptedCompact();
            }, 140);
            return;
          }
          if (attempts < 6) {
            setTimeout(pollPopup, 120);
          } else {
            // Fallback: press Enter once in case slash popover uses non-standard markup, then verify
            try {
              editor.focus();
              editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
            } catch {}
            setTimeout(() => {
              const rawNow = (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT')
                ? String(editor.value || '').trim()
                : String(editor.textContent || '').trim();
              if (!rawNow) {
                wbToast('🗜 已触发 /compact 上下文压缩！');
                setTimeout(() => updateAlchemyVial(true), 4000);
              } else {
                wbToast('✦ 已填入 /compact，请按一下回车确认执行压缩');
              }
            }, 220);
          }
        };
        setTimeout(pollPopup, 160);
      }, 95);
      return true;
    }

    function syncPinnedBodyClass() {
      const pinnedActive = drawerOpen && !!wbState.dockPinned;
      document.documentElement.style.setProperty('--so-wb-width', `${dockWidth + 12}px`);
      document.documentElement.classList.toggle('so-wb-pinned', pinnedActive);
    }

    async function saveState(patch, refreshBody = true) {
      const seq = ++stateSaveSeq;
      if (patch && typeof patch === 'object') {
        wbState = Object.assign({}, wbState, patch);
      }
      syncPinnedBodyClass();
      updateHud();
      updateDrawerChrome();
      syncLeftSidebarNav();
      syncComposerMicroBar();
      if (refreshBody && drawerOpen) renderTabContent();
      try {
        const next = await ipc.invoke('shaoou:wb-save-state', patch);
        if (next && seq === stateSaveSeq) wbState = next;
      } catch {}
      syncPinnedBodyClass();
      updateHud();
      updateDrawerChrome();
      syncLeftSidebarNav();
      syncComposerMicroBar();
      if (refreshBody && drawerOpen) renderTabContent();
    }

    async function saveStatePatch(patch) {
      return saveState(patch, false);
    }

    // === Data Loaders ===
    async function loadDirChildren(dirPath) {
      try {
        const res = await ipc.invoke('shaoou:wb-fs-children', dirPath);
        if (res && res.ok) {
          fsDirCache.set(res.dir, res.items || []);
          return res.items || [];
        }
      } catch {}
      return [];
    }

    async function loadFsSearch() {
      try {
        const res = await ipc.invoke('shaoou:wb-fs-list', { dir: wbState.workspaceDir, query: fsQuery });
        if (res && res.ok) fsSearchResults = res.items || [];
      } catch {}
      updateFilesListOnly();
    }

    async function loadGit() {
      try {
        const res = await ipc.invoke('shaoou:wb-git-status', wbState.workspaceDir);
        if (res && res.ok) gitInfo = res;
      } catch {}
      updateHud();
      syncLeftSidebarNav();
      if (drawerOpen && activeTab === 'git') renderTabContent();
    }

    async function loadChalkboard() {
      try {
        const res = await ipc.invoke('shaoou:wb-chalkboard-get');
        if (res && res.ok) {
          chalkboardText = res.text || '';
          chalkboardLoaded = true;
        }
      } catch {}
      if (drawerOpen && activeTab === 'board') renderTabContent();
    }

    async function loadHanaData() {
      try {
        const res = await ipc.invoke('shaoou:wb-hana-list');
        if (res && res.ok) {
          hanaData = { available: !!res.available, skills: res.skills || [], agents: res.agents || [], loaded: true };
        }
      } catch {}
      if (drawerOpen && activeTab === 'hana') renderTabContent();
    }

    async function reloadWbStateQuietly() {
      const seq = stateSaveSeq;
      try {
        const st = await ipc.invoke('shaoou:wb-get-state');
        if (st && seq === stateSaveSeq) {
          wbState = Object.assign({}, wbState, st);
          updateHud();
          updateDrawerChrome();
          syncLeftSidebarNav();
          syncComposerMicroBar();
          if (drawerOpen && activeTab === 'brain') renderTabContent();
        }
      } catch {}
    }

    function openTab(tabId) {
      activeTab = tabId;
      drawerOpen = true;
      updateDrawerChrome();
      renderTabContent();
      syncPinnedBodyClass();
      syncLeftSidebarNav();
      if (tabId === 'files' && !fsDirCache.has(wbState.workspaceDir)) {
        void loadDirChildren(wbState.workspaceDir).then(() => updateFilesListOnly());
      }
      if (tabId === 'board' && !chalkboardLoaded) void loadChalkboard();
      if (tabId === 'hana' && !hanaData.loaded) void loadHanaData();
      if (tabId === 'brain') void reloadWbStateQuietly();
      if (tabId === 'git') void loadGit();
      if (tabId === 'vault') void loadInstalledPlugins();
    }

    function closeDrawer() {
      drawerOpen = false;
      updateDrawerChrome();
      syncPinnedBodyClass();
      syncLeftSidebarNav();
    }

    // === Static Shell (Built ONCE — Never destroys active inputs!) ===
    function getThemeModeKey() {
      const dark = detectDark();
      const mode = (document.documentElement && document.documentElement.getAttribute('data-so-mode')) || 'auto';
      return `${dark ? 'd' : 'l'}:${mode}`;
    }

    function buildShellCss() {
      const dark = detectDark();
      const warm = dark && (document.documentElement && document.documentElement.getAttribute('data-so-mode') === 'warm');
      const bg = warm ? 'rgba(25, 22, 26, 0.95)' : (dark ? 'rgba(13, 19, 38, 0.94)' : 'rgba(252, 249, 244, 0.96)');
      const card = warm ? 'rgba(229, 190, 125, 0.09)' : (dark ? 'rgba(226, 196, 138, 0.08)' : 'rgba(163, 120, 48, 0.08)');
      const fg = warm ? '#F3EFEA' : (dark ? '#F2F5FC' : '#23283A');
      const muted = warm ? '#BEB4A8' : (dark ? '#AAB5D4' : '#5E667D');
      const gold = warm ? '#E5BE7D' : (dark ? '#E2C48A' : '#9B7028');
      const rose = warm ? '#E68AA8' : (dark ? '#EE82AB' : '#BE3E68');
      const ice = warm ? '#9CD8F2' : (dark ? '#8FD9F7' : '#2B7DA8');
      const rim = warm ? 'rgba(229, 190, 125, 0.30)' : (dark ? 'rgba(226, 196, 138, 0.28)' : 'rgba(163, 120, 48, 0.30)');

      return `
        * { box-sizing: border-box; font-family: 'Segoe UI Variable Display', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei UI', sans-serif; }
        /* 1. 加大版 Muse 圆框框「✦ 追月亮的少偶猫猫 Live2D 多会话实况灵动岛」(v8.2) */
        .wb-hud-wrap {
          position: fixed; top: 5px; left: 50%; transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center;
          pointer-events: none; z-index: 27; -webkit-app-region: no-drag;
        }
        .wb-hud-wrap.hidden { display: none; }
        /* v10.0 灵动岛双席羽翼雕花外壳（实色珐琅衬底 + 少女冰羽与木偶金械双翼 + 顶部星冠，100% 保留原画师动图与全部内部动画） */
        .wb-hud-shell {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px 0;
          pointer-events: none;
        }
        .wb-hud-wings {
          position: absolute;
          left: 50%; top: 50%;
          width: calc(100% + 196px);
          min-width: 446px;
          height: 76px;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 0;
          filter: drop-shadow(0 6px 14px rgba(10, 4, 30, 0.72));
          opacity: ${dark ? '0.98' : '0.88'};
        }
        .wb-hud {
          position: relative;
          z-index: 1;
          display: inline-flex; align-items: center; gap: 10px;
          height: 46px; padding: 0 18px 0 10px;
          border-radius: 999px;
          border: 1.5px solid ${dark ? 'rgba(255, 232, 194, 0.84)' : gold};
          background: ${warm
            ? 'linear-gradient(135deg, rgba(44, 30, 46, 0.95) 0%, rgba(34, 24, 38, 0.94) 54%, rgba(56, 30, 44, 0.95) 100%)'
            : (dark
              ? 'linear-gradient(135deg, rgba(46, 30, 92, 0.94) 0%, rgba(68, 42, 118, 0.92) 50%, rgba(54, 30, 88, 0.94) 100%)'
              : 'linear-gradient(135deg, rgba(246, 240, 255, 0.97) 0%, rgba(254, 244, 250, 0.96) 100%)')};
          backdrop-filter: blur(22px) saturate(160%);
          box-shadow:
            0 10px 30px rgba(10, 4, 28, ${dark ? '0.62' : '0.16'}),
            0 0 28px ${dark ? 'rgba(184, 152, 255, 0.34)' : 'rgba(154, 108, 212, 0.16)'},
            inset 0 1.4px 0 rgba(255, 248, 240, 0.44),
            inset 0 -1px 0 rgba(180, 240, 255, 0.24);
          pointer-events: auto; cursor: pointer; user-select: none;
          transition: height 260ms cubic-bezier(0.22, 1.32, 0.36, 1), padding 260ms ease, border-color 220ms ease, box-shadow 260ms ease;
        }
        .wb-voice-wave {
          display: inline-flex; align-items: center; gap: 2.5px; height: 14px;
        }
        .wb-voice-wave span {
          display: block; width: 2.4px; border-radius: 99px;
          background: linear-gradient(180deg, #b8f2ff, #ffb4da);
          animation: wbVoiceFloat 0.92s ease-in-out infinite;
        }
        .wb-voice-wave span:nth-child(1) { height: 5px; animation-delay: 0s; }
        .wb-voice-wave span:nth-child(2) { height: 11px; animation-delay: 0.14s; }
        .wb-voice-wave span:nth-child(3) { height: 14px; animation-delay: 0.28s; }
        .wb-voice-wave span:nth-child(4) { height: 9px; animation-delay: 0.42s; }
        .wb-voice-wave span:nth-child(5) { height: 6px; animation-delay: 0.56s; }
        @keyframes wbVoiceFloat {
          0%, 100% { transform: translateY(1.5px) scaleY(0.48); opacity: 0.72; }
          50%      { transform: translateY(-1.5px) scaleY(1.06); opacity: 1; }
        }
        .wb-music-bars {
          display: inline-flex; align-items: flex-end; gap: 2px; height: 13px;
        }
        .wb-music-bars span {
          display: block; width: 2.3px; border-radius: 99px;
          background: linear-gradient(180deg, #ffefd0, #ffb4da);
          animation: wbMusicBeat 0.74s ease-in-out infinite;
        }
        .wb-music-bars span:nth-child(1) { height: 7px; animation-delay: 0s; }
        .wb-music-bars span:nth-child(2) { height: 13px; animation-delay: 0.16s; }
        .wb-music-bars span:nth-child(3) { height: 9px; animation-delay: 0.32s; }
        .wb-music-bars span:nth-child(4) { height: 12px; animation-delay: 0.48s; }
        @keyframes wbMusicBeat {
          0%, 100% { transform: scaleY(0.36); opacity: 0.76; }
          50%      { transform: scaleY(1); opacity: 1; }
        }
        .wb-hud.idle {
          height: 40px; padding: 0 14px 0 9px;
          border-color: ${rim};
        }
        .wb-hud.done {
          border-color: #FFE29C;
          box-shadow: 0 10px 32px rgba(0,0,0,${dark ? '0.56' : '0.16'}), 0 0 28px rgba(255, 214, 130, 0.34), inset 0 1px 0 rgba(255,255,255,0.28);
        }
        @keyframes wbMuseGlow {
          0%, 100% { box-shadow: 0 0 0 2px rgba(143, 217, 247, 0.68), 0 0 18px rgba(238, 130, 171, 0.45), 0 8px 20px rgba(0,0,0,0.48); }
          50%      { box-shadow: 0 0 0 2.5px rgba(255, 226, 156, 0.92), 0 0 26px rgba(143, 217, 247, 0.62), 0 8px 22px rgba(0,0,0,0.52); }
        }
        @keyframes wbEqBar {
          0%, 100% { transform: scaleY(0.32); }
          50%      { transform: scaleY(1); }
        }
        /* Muse 同款悬浮圆框框（display:block + clip-path 确保 Live2D 100% 严格嵌在圆内！） */
        .wb-muse-ring {
          position: relative;
          display: block;
          width: 60px; height: 60px;
          margin: -8px 2px -8px -10px;
          border-radius: 50%;
          padding: 2.5px;
          background: conic-gradient(from 0deg, #8FD9F7, #EE82AB, #FFE29C, #8FD9F7);
          flex-shrink: 0;
          animation: wbMuseGlow 3s ease-in-out infinite;
          transition: transform 140ms ease-out, width 240ms cubic-bezier(0.22, 1.32, 0.36, 1), height 240ms cubic-bezier(0.22, 1.32, 0.36, 1);
        }
        .wb-hud.idle .wb-muse-ring {
          width: 50px; height: 50px;
          margin: -6px 0 -6px -7px;
          animation: none;
          box-shadow: 0 0 0 1.5px ${rim}, 0 6px 16px rgba(0,0,0,0.38);
        }
        .wb-muse-inner {
          position: relative;
          display: block;
          width: 100%; height: 100%;
          border-radius: 50%;
          overflow: hidden;
          clip-path: circle(50% at 50% 50%);
          -webkit-clip-path: circle(50% at 50% 50%);
          background: radial-gradient(circle at 50% 35%, #232B52, #10162D);
          border: 1.5px solid rgba(255, 248, 232, 0.88);
        }
        .wb-muse-img {
          display: block;
          width: 100%; height: 100%;
          border-radius: 50%;
          object-fit: cover;
          object-position: center center;
          transition: transform 240ms cubic-bezier(0.22, 1.4, 0.36, 1), opacity 220ms ease;
          pointer-events: none;
          user-select: none;
        }
        .wb-muse-ring.pet-bounce .wb-muse-img {
          transform: scale(1.13) translateY(-2px);
        }
        @keyframes wbMuseHeartPop {
          0%   { opacity: 0.95; transform: translate(-50%, 0) scale(0.75); }
          100% { opacity: 0;    transform: translate(-50%, -26px) scale(1.25); }
        }
        .wb-muse-heart {
          position: absolute;
          left: 50%; top: 8px;
          font-size: 13px; font-weight: 700;
          color: #FF94C2;
          text-shadow: 0 2px 8px rgba(0,0,0,0.65);
          pointer-events: none;
          z-index: 6;
          animation: wbMuseHeartPop 820ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .wb-muse-inner::after {
          content: "";
          position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
          background: linear-gradient(135deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.04) 38%, transparent 62%);
        }
        .wb-muse-body {
          display: flex; flex-direction: column; justify-content: center; min-width: 0; line-height: 1.25;
        }
        .wb-muse-top {
          display: flex; align-items: center; gap: 7px; min-width: 0;
        }
        .wb-muse-title {
          font-size: 12.5px; font-weight: 700; color: ${fg};
          max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .wb-muse-tag {
          flex-shrink: 0; padding: 1px 8px; border-radius: 99px;
          font-size: 10.5px; font-weight: 700;
          background: rgba(143, 217, 247, 0.20); border: 1px solid rgba(143, 217, 247, 0.55); color: ${dark ? '#B8ECFF' : '#175B80'};
        }
        .wb-muse-tag.done {
          background: linear-gradient(135deg, ${rose}, #FFE29C); border-color: transparent; color: #160B14;
        }
        .wb-muse-tag.think {
          background: rgba(238, 130, 171, 0.22); border-color: rgba(238, 130, 171, 0.55); color: ${dark ? '#FFD6E8' : '#9B1F4B'};
        }
        .wb-muse-sub {
          display: flex; align-items: center; gap: 6px; margin-top: 2px;
          font-size: 10.5px; color: ${muted}; white-space: nowrap;
        }
        .wb-eq {
          display: inline-flex; align-items: flex-end; gap: 2px; height: 10px;
        }
        .wb-eq span {
          width: 2px; height: 100%; border-radius: 99px;
          background: linear-gradient(180deg, #8FD9F7, ${rose});
          transform-origin: bottom; animation: wbEqBar 0.85s ease-in-out infinite;
        }
        .wb-eq span:nth-child(2) { animation-delay: 0.18s; }
        .wb-eq span:nth-child(3) { animation-delay: 0.36s; }
        .wb-eq span:nth-child(4) { animation-delay: 0.54s; }
        .wb-muse-cmd {
          display: none; padding: 2px 8px; border-radius: 99px;
          border: 1px solid ${rim}; background: ${card}; color: ${gold};
          font-size: 10.5px; font-weight: 700; cursor: pointer;
        }
        .wb-hud:hover .wb-muse-cmd { display: inline-flex; }
        .wb-muse-cmd:hover { background: linear-gradient(135deg, ${rose}, ${gold}); color: #140D18; border-color: transparent; }
        .wb-muse-pop {
          display: none; margin-top: 8px; width: 300px; padding: 8px;
          border-radius: 15px; border: 1.5px solid ${gold};
          background: ${bg}; color: ${fg};
          backdrop-filter: blur(22px) saturate(155%);
          box-shadow: 0 16px 40px rgba(0,0,0,${dark ? '0.58' : '0.16'});
          pointer-events: auto;
        }
        .wb-hud-wrap:hover .wb-muse-pop.has-items { display: block; }
        .wb-mp-head {
          display: flex; align-items: center; justify-content: space-between;
          padding: 2px 6px 6px; margin-bottom: 4px; border-bottom: 1px solid ${rim};
          font-size: 11px; font-weight: 700; color: ${gold};
        }
        .wb-mp-row {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          width: 100%; padding: 7px 8px; border: 0; border-radius: 9px;
          background: transparent; color: ${fg}; font-size: 11.5px; text-align: left; cursor: pointer;
        }
        .wb-mp-row:hover { background: ${dark ? 'rgba(238, 130, 171, 0.20)' : 'rgba(190, 62, 104, 0.10)'}; color: ${gold}; }
        .wb-mp-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
        /* 3D 霜月魔药水晶流体试管 & 5h/周额度仪弹窗（直接锚定在 ◔ / ⚡ 按钮正上方！） */
        .wb-vial-pop {
          position: fixed; left: 24px; bottom: 88px; width: 306px; padding: 14px;
          border-radius: 18px; border: 1.5px solid ${gold};
          background: ${bg}; color: ${fg};
          backdrop-filter: blur(26px) saturate(162%);
          box-shadow: 0 18px 46px rgba(0,0,0,${dark ? '0.64' : '0.18'}), 0 0 26px ${dark ? 'rgba(143,217,247,0.16)' : 'rgba(190,62,104,0.08)'}, inset 0 1px 0 rgba(255,255,255,0.22);
          display: none; pointer-events: auto; z-index: 68;
          transform-origin: bottom center;
          animation: wbVialSpringPop 290ms cubic-bezier(0.22, 1.36, 0.36, 1);
        }
        .wb-quota-sec {
          margin-top: 10px; padding-top: 9px;
          border-top: 1px solid ${rim};
          display: flex; flex-direction: column; gap: 6px;
        }
        .wb-quota-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .wb-quota-title { font-size: 11px; font-weight: 700; color: ${gold}; letter-spacing: 0.05em; }
        .wb-quota-row { display: flex; flex-direction: column; gap: 3px; }
        .wb-quota-meta { display: flex; align-items: center; justify-content: space-between; font-size: 10.6px; color: ${fg}; }
        .wb-quota-sub { font-size: 10px; color: ${muted}; }
        .wb-quota-bar { height: 5px; border-radius: 99px; background: rgba(255,255,255,0.10); overflow: hidden; }
        .wb-quota-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #8FD9F7, #EE82AB, #FFE29C); transition: width 260ms ease; }
        .wb-quota-fill.warn { background: linear-gradient(90deg, #FBBF24, #F43F5E); }
        .wb-quota-alert {
          font-size: 10.2px; padding: 4px 7px; border-radius: 7px;
          color: #A7F3D0; background: rgba(52, 211, 153, 0.14); border: 1px solid rgba(52, 211, 153, 0.34);
        }
        .wb-quota-calib {
          display: none; flex-direction: column; gap: 5px; padding: 7px; border-radius: 8px;
          background: rgba(14, 10, 32, 0.48); border: 1px solid ${rim};
        }
        .wb-quota-calib.open { display: flex; }
        .wb-quota-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
        .wb-quota-inp {
          width: 100%; height: 24px; padding: 0 7px; border-radius: 6px; font-size: 10.8px;
          color: ${fg}; background: rgba(255,255,255,0.06); border: 1px solid ${rim}; outline: none;
        }
        .wb-vial-arrow {
          position: absolute;
          bottom: -6px;
          left: 120px;
          width: 11px;
          height: 11px;
          transform: translateX(-50%) rotate(45deg);
          background: ${bg};
          border-right: 1.5px solid ${gold};
          border-bottom: 1.5px solid ${gold};
          pointer-events: none;
        }
        @keyframes wbVialSpringPop {
          0%   { opacity: 0; transform: translateY(12px) scale(0.90); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes wbSpringPop {
          0%   { opacity: 0; transform: translateY(10px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes wbDrawerSlide {
          0%   { opacity: 0; transform: translateX(22px) scale(0.985); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        .wb-vial-pop.open { display: block; }
        .wb-vial-row { display: flex; align-items: center; gap: 14px; }
        .wb-tube-wrap { position: relative; width: 46px; height: 126px; flex-shrink: 0; }
        .wb-tube {
          position: relative; width: 40px; height: 120px; margin: 3px auto; border-radius: 20px;
          border: 1.5px solid ${gold};
          background: ${dark ? 'linear-gradient(180deg, rgba(16,24,48,0.72), rgba(8,12,26,0.92))' : 'linear-gradient(180deg, rgba(255,255,255,0.8), rgba(235,240,250,0.92))'};
          box-shadow: inset 3px 0 8px rgba(255,255,255,0.22), inset -3px 0 8px rgba(0,0,0,0.28), 0 0 18px ${dark ? 'rgba(143,217,247,0.24)' : 'rgba(43,125,168,0.14)'};
          overflow: hidden;
        }
        .wb-tube::after {
          content: ""; position: absolute; left: 5px; top: 8px; bottom: 10px; width: 4px; border-radius: 99px;
          background: linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.06));
          pointer-events: none; z-index: 4;
        }
        @keyframes wbWaveSlide { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes wbWaveSlideRev { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @keyframes wbBubbleUp { 0% { transform: translateY(0) scale(0.7); opacity: 0; } 30% { opacity: 0.85; } 100% { transform: translateY(-48px) scale(1.1); opacity: 0; } }
        .wb-liquid {
          position: absolute; left: 0; right: 0; bottom: 0; height: 18%;
          background: linear-gradient(180deg, #8FD9F7 0%, #6FA8F5 45%, #EE82AB 100%);
          box-shadow: 0 0 18px rgba(143, 217, 247, 0.75);
          transition: height 600ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .wb-liquid-wave {
          position: absolute; left: 0; top: -6px; width: 200%; height: 12px;
          background: radial-gradient(circle at 12px 6px, rgba(255,255,255,0.72) 0%, rgba(143,217,247,0.88) 50%, transparent 72%);
          background-size: 24px 12px;
          animation: wbWaveSlide 2.4s linear infinite;
        }
        .wb-liquid-wave2 {
          position: absolute; left: 0; top: -4px; width: 200%; height: 10px;
          background: radial-gradient(circle at 10px 5px, rgba(238,130,171,0.58) 0%, rgba(226,196,138,0.48) 50%, transparent 74%);
          background-size: 20px 10px;
          animation: wbWaveSlideRev 3.3s linear infinite;
          opacity: 0.85;
        }
        .wb-bub {
          position: absolute; bottom: 6px; width: 4px; height: 4px; border-radius: 50%;
          background: rgba(255,255,255,0.85); animation: wbBubbleUp 2.8s ease-in infinite;
        }
        .wb-tube-ticks {
          position: absolute; right: -2px; top: 18px; bottom: 18px; display: flex; flex-direction: column;
          justify-content: space-between; font-size: 8.5px; color: ${muted}; pointer-events: none;
        }
        .wb-vial-info { flex: 1; min-width: 0; }
        .wb-vial-big { font-size: 26px; font-weight: 800; color: ${gold}; line-height: 1.1; letter-spacing: 0.02em; }
        .wb-vial-sub { font-size: 11px; color: ${muted}; margin: 4px 0 6px; line-height: 1.45; }
        .wb-vial-cache {
          display: inline-flex; align-items: center; gap: 5px; margin-bottom: 8px;
          padding: 3px 8px; border-radius: 99px; font-size: 10.5px; font-weight: 600;
          border: 1px solid ${rim}; background: ${card}; color: #8FD9F7;
        }
        .wb-vial-cache.warn { color: #FBBF24; border-color: rgba(251, 191, 36, 0.52); }
        .wb-vial-cache.cold { color: ${muted}; opacity: 0.85; }
        .so-svg-ico { display: inline-block; vertical-align: middle; flex-shrink: 0; }
        .wb-dtab { display: inline-flex; align-items: center; justify-content: center; gap: 4px; }

        /* 2. 右侧可钉住 & 可拖拽调宽矿晶工作台面板（零塑料感拉丝黄铜 × 霜羽精工） */
        .wb-drawer {
          position: fixed; top: 46px; right: 12px; bottom: 56px; width: ${dockWidth}px; max-width: calc(100vw - 48px);
          display: none; flex-direction: column;
          border-radius: 18px 16px 18px 18px;
          border: 1px solid ${dark ? 'rgba(214, 190, 144, 0.36)' : 'rgba(156, 126, 76, 0.38)'};
          background: ${bg}; color: ${fg};
          backdrop-filter: blur(26px) saturate(132%);
          box-shadow:
            0 24px 58px rgba(2, 4, 12, ${dark ? '0.74' : '0.16'}),
            inset 0 1px 0 rgba(246, 236, 214, ${dark ? '0.16' : '0.72'}),
            inset 0 -1px 0 rgba(136, 184, 218, 0.10);
          pointer-events: auto; z-index: 30; overflow: hidden;
        }
        .wb-resizer {
          position: absolute; left: 0; top: 0; bottom: 0; width: 6px; cursor: ew-resize; z-index: 40;
          background: transparent; transition: background 150ms ease;
        }
        .wb-resizer:hover { background: ${dark ? 'rgba(214, 190, 144, 0.32)' : 'rgba(163, 120, 48, 0.25)'}; }
        .wb-drawer.open { display: flex; animation: wbDrawerSlide 320ms cubic-bezier(0.22, 1.32, 0.36, 1); }
        .wb-drawer.pinned { top: 42px; right: 6px; bottom: 52px; border-radius: 14px; box-shadow: -6px 0 28px rgba(0,0,0,${dark ? '0.42' : '0.10'}); }
        .wb-dhead {
          position: relative; display: flex; align-items: center; justify-content: space-between; gap: 6px;
          padding: 11px 12px 9px; border-bottom: 1px solid ${rim}; overflow: hidden;
        }
        .wb-horology-crest {
          position: absolute; left: -4px; top: -10px; width: 148px; height: 58px;
          pointer-events: none; opacity: ${dark ? '0.30' : '0.20'}; z-index: 0;
        }
        .wb-dtitle {
          position: relative; z-index: 1;
          font-family: 'Cormorant Garamond', 'Georgia', 'STSong', 'Songti SC', 'Noto Serif SC', serif;
          font-size: 14.5px; font-weight: 700; font-style: italic; color: ${gold}; letter-spacing: 0.05em;
        }
        .wb-dacts { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 5px; }
        .wb-dtabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 7px 10px 6px; border-bottom: 1px solid ${rim}; }
        .wb-dtab {
          padding: 5px 2px; border-radius: 8px; font-size: 11px; font-weight: 600;
          border: 1px solid transparent; background: transparent; color: ${muted}; cursor: pointer;
          transition: background 140ms ease, color 140ms ease;
        }
        .wb-dtab:hover { background: ${card}; color: ${fg}; }
        .wb-dtab.active { background: linear-gradient(135deg, ${dark ? 'rgba(238,130,171,0.22)' : 'rgba(190,62,104,0.14)'}, ${card}); border-color: ${rim}; color: ${gold}; }
        .wb-dbody { flex: 1; overflow-y: auto; padding: 10px 12px 14px; }

        /* Reusable Controls */
        .wb-bar { display: flex; gap: 6px; align-items: center; margin-bottom: 8px; flex-wrap: wrap; }
        .wb-subrow { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; }
        .wb-seg { display: flex; gap: 4px; background: ${card}; padding: 3px; border-radius: 9px; border: 1px solid ${rim}; margin-bottom: 8px; }
        .wb-seg button { flex: 1; height: 26px; border: 0; border-radius: 7px; background: transparent; color: ${muted}; font-size: 11.5px; font-weight: 600; cursor: pointer; }
        .wb-seg button.active { background: linear-gradient(135deg, ${rose}, ${gold}); color: #140D18; }
        .wb-inp {
          flex: 1; min-width: 80px; height: 31px; padding: 0 9px; border-radius: 8px;
          border: 1px solid ${rim}; background: ${dark ? 'rgba(7, 11, 24, 0.76)' : 'rgba(255,255,255,0.92)'};
          color: ${fg}; font-size: 12px; outline: none;
        }
        .wb-inp:focus { border-color: ${gold}; }
        .wb-ta {
          width: 100%; min-height: 290px; padding: 10px 11px; border-radius: 10px; resize: vertical;
          border: 1px solid ${rim}; background: ${dark ? 'rgba(7, 11, 24, 0.78)' : 'rgba(255,255,255,0.94)'};
          color: ${fg}; font-size: 12.5px; line-height: 1.58; outline: none;
        }
        .wb-ta:focus { border-color: ${gold}; }
        .wb-btn {
          height: 31px; padding: 0 10px; border-radius: 8px; font-size: 11.5px; font-weight: 600;
          border: 1px solid ${rim}; background: ${card}; color: ${fg}; cursor: pointer; white-space: nowrap;
        }
        .wb-btn:hover { border-color: ${gold}; background: ${dark ? 'rgba(238,130,171,0.22)' : 'rgba(190,62,104,0.14)'}; }
        .wb-btn.pri { background: linear-gradient(135deg, ${rose}, ${gold}); color: #140D18; border-color: transparent; }
        .wb-btn.full { width: 100%; margin-top: 4px; }
        .wb-mini {
          padding: 2px 7px; border-radius: 6px; font-size: 10.5px; border: 1px solid ${rim};
          background: transparent; color: ${muted}; cursor: pointer; white-space: nowrap;
        }
        .wb-mini:hover { border-color: ${gold}; color: ${gold}; }
        .wb-mini.on, .wb-mini.pri { background: linear-gradient(135deg, ${rose}, ${gold}); color: #140D18; border-color: transparent; font-weight: 700; }
        .wb-pill { font-size: 11px; padding: 3px 8px; border-radius: 99px; border: 1px solid ${rim}; background: ${card}; color: ${gold}; }
        .wb-path { font-size: 10.5px; color: ${muted}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
        .wb-sec-t {
          font-family: 'Cormorant Garamond', 'Georgia', 'STSong', 'Songti SC', 'Noto Serif SC', serif;
          font-size: 12px; font-weight: 700; font-style: italic; color: ${gold}; margin: 7px 0 5px; letter-spacing: 0.05em;
        }
        .wb-list { display: flex; flex-direction: column; gap: 3px; }
        .wb-list.short { max-height: 220px; overflow-y: auto; }
        .wb-list.tiny { max-height: 145px; overflow-y: auto; }
        .wb-row {
          display: flex; align-items: center; justify-content: space-between; gap: 6px;
          padding: 6px 8px; border-radius: 8px; border: 1px solid transparent; background: ${card}; font-size: 12px;
        }
        .wb-row:hover, .wb-row.sel { border-color: ${rim}; background: ${dark ? 'rgba(238,130,171,0.14)' : 'rgba(190,62,104,0.10)'}; }
        .wb-row-main { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
        .wb-row-main.done { text-decoration: line-through; opacity: 0.55; }
        .wb-row-sub { font-size: 10.5px; color: ${muted}; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .wb-row-acts { display: inline-flex; gap: 4px; flex-shrink: 0; }
        .wb-empty { padding: 18px 10px; text-align: center; font-size: 11.5px; color: ${muted}; line-height: 1.6; }
        .wb-code {
          margin: 6px 0; padding: 9px 10px; border-radius: 10px; border: 1px solid ${rim};
          background: ${dark ? 'rgba(6, 10, 22, 0.90)' : 'rgba(241, 244, 250, 0.95)'};
          font-family: ui-monospace, 'Cascadia Code', Consolas, monospace; font-size: 11px; line-height: 1.48;
          max-height: 280px; overflow: auto; white-space: pre-wrap; word-break: break-all;
        }
        .wb-code.err { border-color: #E05A6D; }
        .wb-diff {
          margin: 4px 0 8px; padding: 8px; border-radius: 10px; border: 1px solid ${rim};
          background: ${dark ? 'rgba(6, 10, 22, 0.92)' : 'rgba(244, 246, 251, 0.96)'};
          font-family: ui-monospace, 'Cascadia Code', Consolas, monospace; font-size: 10.5px; line-height: 1.45;
          max-height: 210px; overflow: auto; white-space: pre;
        }
        .d-add { background: rgba(74, 222, 128, 0.14); color: ${dark ? '#86EFAC' : '#166534'}; }
        .d-del { background: rgba(248, 113, 113, 0.16); color: ${dark ? '#FCA5A5' : '#991B1B'}; }
        .d-hunk { color: ${dark ? '#8FD9F7' : '#1D6388'}; font-weight: 700; }
        .d-ctx { opacity: 0.78; }
        .g-code { font-size: 10px; padding: 1px 5px; border-radius: 4px; background: rgba(226,196,138,0.18); color: ${gold}; margin-right: 4px; }
        .wb-pgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 6px; }
        .wb-pcard { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 8px 4px; border-radius: 10px; border: 1px solid ${rim}; background: ${card}; color: ${fg}; cursor: pointer; }
        .wb-pcard.active { background: linear-gradient(135deg, ${rose}, ${gold}); color: #140D18; border-color: transparent; font-weight: 700; }
        .wb-pico { font-size: 16px; }
        .wb-pname { font-size: 10.5px; }
        .wb-note { font-size: 11px; color: ${muted}; padding: 6px 8px; border-radius: 8px; border: 1px dashed ${rim}; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .wb-chk { display: inline-flex; align-items: center; gap: 7px; font-size: 11px; cursor: pointer; user-select: none; }
        .wb-chk input[type="checkbox"],
        .wb-row-main input[type="checkbox"] {
          appearance: none; -webkit-appearance: none;
          position: relative; width: 34px; height: 17px; flex-shrink: 0; margin: 0;
          border-radius: 999px; cursor: pointer; vertical-align: middle;
          background: ${dark ? 'linear-gradient(180deg, #090F22, #131E3E)' : 'linear-gradient(180deg, #D5DCE8, #C6D0E0)'};
          border: 1px solid ${dark ? 'rgba(156, 200, 236, 0.34)' : 'rgba(124, 140, 166, 0.42)'};
          box-shadow: inset 0 2px 4px rgba(0,0,0,${dark ? '0.72' : '0.18'});
          transition: background 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
        }
        .wb-chk input[type="checkbox"]::before,
        .wb-row-main input[type="checkbox"]::before {
          content: ''; position: absolute; top: 1.5px; left: 2px; width: 12px; height: 12px; border-radius: 50%;
          background: radial-gradient(circle at 38% 36%, #EAF6FF 0%, #9CC7E6 48%, #547A9E 100%);
          border: 1px solid rgba(212, 230, 246, 0.78);
          box-shadow: 0 2px 4px rgba(0, 0, 0, ${dark ? '0.62' : '0.24'}), 0 0 5px rgba(142, 212, 250, 0.28);
          transition: transform 240ms cubic-bezier(0.22, 1.32, 0.36, 1), background 220ms ease, box-shadow 220ms ease;
        }
        .wb-chk input[type="checkbox"]:checked,
        .wb-row-main input[type="checkbox"]:checked {
          background: ${dark ? 'linear-gradient(90deg, rgba(46, 28, 48, 0.96), rgba(86, 56, 58, 0.94), rgba(120, 88, 56, 0.96))' : 'linear-gradient(90deg, #C8A2B2, #CFA97E)'};
          border-color: ${dark ? 'rgba(242, 216, 162, 0.74)' : 'rgba(156, 114, 52, 0.72)'};
          box-shadow: inset 0 2px 4px rgba(0,0,0,${dark ? '0.58' : '0.18'}), 0 0 10px rgba(238, 174, 152, 0.26);
        }
        .wb-chk input[type="checkbox"]:checked::before,
        .wb-row-main input[type="checkbox"]:checked::before {
          transform: translateX(16px);
          background: radial-gradient(circle at 38% 34%, #FFFBF0 0%, #F5D69E 44%, #DE9EB6 84%, #A87E48 100%);
          border-color: #F6E6C2;
          box-shadow: 0 2px 5px rgba(0, 0, 0, ${dark ? '0.62' : '0.24'}), 0 0 10px rgba(246, 214, 148, 0.60), 0 0 14px rgba(242, 152, 192, 0.32);
        }
        .wb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
        .wb-chip { padding: 5px 9px; border-radius: 99px; font-size: 11px; border: 1px solid ${rim}; background: ${card}; color: ${fg}; cursor: pointer; }
        .wb-chip:hover, .wb-chip.on { border-color: ${gold}; color: ${gold}; background: ${dark ? 'rgba(238,130,171,0.18)' : 'rgba(190,62,104,0.12)'}; }

        /* 3. 全局超级命令盘 (输入不重建，中文输入法 0 闪烁!) */
        .wb-cmd-mask {
          position: fixed; inset: 0; background: rgba(4, 7, 18, 0.48); backdrop-filter: blur(6px);
          display: none; align-items: flex-start; justify-content: center;
          padding-top: 13vh; pointer-events: auto; z-index: 60;
        }
        .wb-cmd-mask.open { display: flex; }
        .wb-cmd-box { width: min(540px, 90vw); border-radius: 16px; border: 1.5px solid ${gold}; background: ${bg}; color: ${fg}; box-shadow: 0 24px 60px rgba(0,0,0,0.65); overflow: hidden; }
        .wb-cmd-inp { width: 100%; height: 46px; padding: 0 15px; border: 0; border-bottom: 1px solid ${rim}; background: transparent; color: ${fg}; font-size: 14px; outline: none; }
        .wb-cmd-list { max-height: 340px; overflow-y: auto; padding: 6px; }
        .wb-cmd-item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 9px 11px; border-radius: 9px; border: 0; background: transparent; color: ${fg}; font-size: 12.5px; cursor: pointer; }
        .wb-cmd-item:hover { background: ${dark ? 'rgba(238,130,171,0.20)' : 'rgba(190,62,104,0.12)'}; color: ${gold}; }

        .wb-toast {
          position: fixed; top: 48px; left: 50%; transform: translateX(-50%) translateY(-6px);
          padding: 7px 15px; border-radius: 999px; border: 1px solid ${gold};
          background: ${bg}; color: ${gold}; font-size: 12px; font-weight: 600;
          box-shadow: 0 8px 24px rgba(0,0,0,0.45); pointer-events: none; z-index: 80;
          opacity: 0; transition: opacity 200ms ease, transform 200ms ease;
        }
        .wb-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

        /* 4. Codex × ObsidianPrism 风格「✦ 霜月星轨 · 对话地图滑条」(右侧悬浮可拖拽 Minimap) */
        .wb-minimap {
          position: fixed;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          width: 18px;
          max-height: 54vh;
          min-height: 64px;
          padding: 8px 3px;
          border-radius: 999px;
          border: 1px solid ${rim};
          background: ${dark ? 'rgba(11, 16, 33, 0.56)' : 'rgba(252, 249, 244, 0.72)'};
          backdrop-filter: blur(14px) saturate(140%);
          box-shadow: 0 8px 24px rgba(0,0,0,${dark ? '0.38' : '0.10'}), inset 0 1px 0 rgba(255,255,255,0.16);
          display: none;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          gap: 3px;
          pointer-events: auto;
          z-index: 26;
          cursor: pointer;
          user-select: none;
          transition: width 260ms cubic-bezier(0.22, 1.32, 0.36, 1), right 260ms cubic-bezier(0.22, 1.32, 0.36, 1), background 180ms ease, border-color 180ms ease;
        }
        .wb-minimap.show { display: flex; }
        .wb-minimap:hover {
          width: 24px;
          border-color: ${gold};
          background: ${dark ? 'rgba(14, 20, 40, 0.82)' : 'rgba(254, 252, 248, 0.92)'};
        }
        .wb-mm-ticks {
          position: relative;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          overflow: hidden;
        }
        .wb-mm-tick {
          width: 8px;
          height: 3.5px;
          border-radius: 99px;
          background: ${dark ? 'rgba(143, 217, 247, 0.52)' : 'rgba(43, 125, 168, 0.45)'};
          transition: width 200ms cubic-bezier(0.22, 1.32, 0.36, 1), background 180ms ease, box-shadow 180ms ease, transform 180ms ease;
          flex-shrink: 0;
        }
        .wb-mm-tick.ai {
          width: 6px;
          background: ${dark ? 'rgba(238, 130, 171, 0.46)' : 'rgba(190, 62, 104, 0.40)'};
        }
        .wb-minimap:hover .wb-mm-tick { width: 12px; }
        .wb-minimap:hover .wb-mm-tick.ai { width: 9px; }
        .wb-mm-tick.active {
          width: 15px !important;
          height: 4.5px;
          background: ${gold} !important;
          box-shadow: 0 0 10px ${gold};
        }
        .wb-mm-tick:hover {
          transform: scaleX(1.35);
          background: #FFF4DC !important;
          box-shadow: 0 0 10px ${rose};
        }
        .wb-mm-tip {
          position: fixed;
          right: 44px;
          max-width: 250px;
          padding: 7px 11px;
          border-radius: 11px;
          border: 1px solid ${gold};
          background: ${bg};
          color: ${fg};
          font-size: 11.5px;
          line-height: 1.4;
          box-shadow: 0 10px 28px rgba(0,0,0,${dark ? '0.56' : '0.16'});
          backdrop-filter: blur(18px);
          pointer-events: none;
          z-index: 62;
          opacity: 0;
          transform: translateX(8px);
          transition: opacity 150ms ease, transform 200ms cubic-bezier(0.22, 1.32, 0.36, 1);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .wb-mm-tip.show { opacity: 1; transform: translateX(0); }
        .wb-mm-tip-tag { font-weight: 700; color: ${gold}; margin-right: 5px; }

        /* 5. 智能阻尼弹簧「回到最新」悬浮胶囊 */
        .wb-jump-btm {
          position: fixed;
          left: 50%;
          bottom: 114px;
          transform: translateX(-50%) translateY(14px) scale(0.92);
          height: 29px;
          padding: 0 13px;
          border-radius: 999px;
          border: 1px solid ${gold};
          background: ${bg};
          color: ${gold};
          font-size: 11.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          backdrop-filter: blur(16px);
          box-shadow: 0 8px 24px rgba(0,0,0,${dark ? '0.46' : '0.14'}), 0 0 16px ${dark ? 'rgba(143,217,247,0.18)' : 'rgba(43,125,168,0.10)'};
          pointer-events: none;
          opacity: 0;
          z-index: 28;
          cursor: pointer;
          transition: opacity 220ms ease, transform 280ms cubic-bezier(0.22, 1.32, 0.36, 1), background 150ms ease;
        }
        .wb-jump-btm.show { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0) scale(1); }
        .wb-jump-btm:hover { background: linear-gradient(135deg, ${rose}, ${gold}); color: #140D18; border-color: transparent; }

        /* === 霜月星讯 · 双层通知中心 (Bell + Action Center Panel + Windows-style Glass Toast Cards) === */
        .wb-notif-btn {
          position: relative;
          display: inline-flex; align-items: center; justify-content: center;
          width: 28px; height: 24px; border-radius: 99px;
          border: 1px solid ${rim}; background: rgba(255,255,255,${dark ? '0.06' : '0.45'});
          color: ${fg}; cursor: pointer; flex-shrink: 0;
          transition: all 160ms ease;
        }
        .wb-notif-btn:hover { border-color: ${gold}; background: rgba(238,130,171,0.18); transform: scale(1.06); }
        .wb-notif-btn.dnd { opacity: 0.52; }
        .wb-notif-badge {
          position: absolute; top: -4px; right: -4px;
          min-width: 15px; height: 15px; padding: 0 4px; border-radius: 99px;
          background: linear-gradient(135deg, ${rose}, #FF6EA8);
          color: #FFF; font-size: 9.5px; font-weight: 800;
          display: none; align-items: center; justify-content: center;
          box-shadow: 0 2px 8px rgba(238, 130, 171, 0.65);
          border: 1px solid rgba(255,255,255,0.85);
        }
        .wb-notif-badge.show { display: inline-flex; }

        .wb-notif-panel {
          position: fixed; top: 64px; right: 18px; width: 356px; max-height: min(520px, calc(100vh - 96px));
          border-radius: 18px; border: 1.5px solid ${rim};
          background: ${bg}; color: ${fg};
          backdrop-filter: blur(26px) saturate(135%);
          box-shadow: 0 22px 54px rgba(0,0,0,${dark ? '0.58' : '0.20'}), 0 0 26px rgba(143,217,247,0.12);
          display: flex; flex-direction: column; overflow: hidden;
          opacity: 0; pointer-events: none; transform: translateY(-10px) scale(0.97);
          transition: opacity 200ms ease, transform 240ms cubic-bezier(0.22, 1.25, 0.36, 1);
          z-index: 48;
        }
        .wb-notif-panel.open { opacity: 1; pointer-events: auto; transform: translateY(0) scale(1); }
        .wb-np-head {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          padding: 12px 14px; border-bottom: 1px solid ${rim};
        }
        .wb-np-title { font-size: 13px; font-weight: 700; color: ${gold}; display: flex; align-items: center; gap: 6px; }
        .wb-np-acts { display: flex; align-items: center; gap: 6px; }
        .wb-np-btn {
          border: 1px solid ${rim}; background: rgba(255,255,255,${dark ? '0.06' : '0.5'});
          color: ${fg}; border-radius: 8px; padding: 3px 8px; font-size: 11px; cursor: pointer;
          transition: all 140ms ease;
        }
        .wb-np-btn:hover { border-color: ${gold}; background: rgba(143,217,247,0.16); }
        .wb-np-btn.on { background: rgba(238,130,171,0.24); border-color: ${rose}; color: ${dark ? '#FFD8E8' : '#8A1C46'}; }
        .wb-np-list {
          flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px;
        }
        .wb-np-empty {
          padding: 30px 14px; text-align: center; color: ${muted}; font-size: 12px; line-height: 1.7;
        }
        .wb-np-item {
          position: relative; padding: 10px 12px; border-radius: 13px;
          border: 1px solid ${rim}; background: rgba(255,255,255,${dark ? '0.045' : '0.55'});
          cursor: pointer; transition: all 150ms ease; text-align: left;
        }
        .wb-np-item.unread {
          border-color: ${dark ? 'rgba(238,130,171,0.52)' : 'rgba(200,72,126,0.45)'};
          background: ${dark ? 'rgba(238,130,171,0.10)' : 'rgba(238,130,171,0.12)'};
        }
        .wb-np-item:hover { transform: translateX(-2px); border-color: ${gold}; }
        .wb-np-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
        .wb-np-kind { font-size: 11px; font-weight: 700; color: ${gold}; }
        .wb-np-kind.urgent { color: #FF88B4; }
        .wb-np-time { font-size: 10px; color: ${muted}; }
        .wb-np-conv { font-size: 12.5px; font-weight: 700; color: ${fg}; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .wb-np-body { font-size: 11.5px; color: ${muted}; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

        /* Windows-11-style In-App Floating Glass Notification Banner (bottom-right) */
        .wb-banner-host {
          position: fixed; right: 18px; bottom: 72px; z-index: 52;
          display: flex; flex-direction: column; gap: 10px; width: 338px;
          pointer-events: none;
        }
        @keyframes wbBannerIn {
          from { opacity: 0; transform: translateX(36px) scale(0.96); }
          to   { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes wbBannerBar {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
        .wb-banner {
          position: relative; overflow: hidden; pointer-events: auto;
          display: flex; align-items: flex-start; gap: 10px;
          padding: 12px 13px 14px; border-radius: 16px;
          border: 1.5px solid ${gold}; background: ${bg}; color: ${fg};
          backdrop-filter: blur(24px) saturate(135%);
          box-shadow: 0 16px 40px rgba(0,0,0,${dark ? '0.56' : '0.20'}), 0 0 22px rgba(238,130,171,0.22);
          animation: wbBannerIn 260ms cubic-bezier(0.22, 1.28, 0.36, 1) both;
          cursor: pointer;
        }
        .wb-banner.urgent { border-color: ${rose}; box-shadow: 0 16px 40px rgba(0,0,0,0.58), 0 0 26px rgba(238,130,171,0.38); }
        .wb-banner-av {
          width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; overflow: hidden;
          border: 1.5px solid ${gold}; background: #141B36;
        }
        .wb-banner-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .wb-banner-main { flex: 1; min-width: 0; }
        .wb-banner-t { font-size: 12.5px; font-weight: 700; color: ${fg}; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .wb-banner-b { font-size: 11.5px; color: ${muted}; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .wb-banner-x {
          border: none; background: none; color: ${muted}; font-size: 15px; line-height: 1;
          cursor: pointer; padding: 0 2px;
        }
        .wb-banner-x:hover { color: ${fg}; }
        .wb-banner-bar {
          position: absolute; left: 0; right: 0; bottom: 0; height: 2.5px;
          background: linear-gradient(90deg, ${ice}, ${rose}, ${gold});
          transform-origin: left center;
          animation: wbBannerBar 6.5s linear forwards;
        }

        /* Plan A: Dynamic Island Live Workflow Timeline Dropdown (#wbTracePop) */
        .wb-hud-wrap.trace-open .wb-muse-pop { display: none !important; }
        .wb-trace-btn {
          border: none; background: transparent; color: ${muted}; cursor: pointer;
          width: 22px; height: 22px; border-radius: 50%; display: inline-flex;
          align-items: center; justify-content: center; font-size: 11px;
          transition: transform 180ms ease, color 140ms ease, background 140ms ease;
          flex-shrink: 0;
        }
        .wb-trace-btn:hover { color: ${gold}; background: rgba(255,255,255,${dark ? '0.09' : '0.45'}); }
        .wb-hud-wrap.trace-open .wb-trace-btn { transform: rotate(180deg); color: ${rose}; }
        .wb-trace-pop {
          position: absolute; top: calc(100% + 10px); left: 50%;
          transform: translateX(-50%) translateY(-8px) scale(0.97);
          width: min(510px, 92vw); max-height: min(410px, 64vh);
          display: flex; flex-direction: column; overflow: hidden;
          border-radius: 18px; border: 1.5px solid ${dark ? 'rgba(226,196,138,0.42)' : 'rgba(176,136,74,0.42)'};
          background: ${dark ? 'rgba(13, 18, 36, 0.94)' : 'rgba(252, 249, 244, 0.96)'};
          color: ${fg}; backdrop-filter: blur(26px) saturate(140%);
          box-shadow: 0 20px 52px rgba(0,0,0,${dark ? '0.62' : '0.22'}), 0 0 28px rgba(143,217,247,0.16);
          opacity: 0; pointer-events: none; visibility: hidden;
          transition: opacity 200ms ease, transform 220ms cubic-bezier(0.22, 1.24, 0.36, 1), visibility 200ms ease;
          z-index: 60;
        }
        .wb-trace-pop.open {
          opacity: 1; pointer-events: auto; visibility: visible;
          transform: translateX(-50%) translateY(0) scale(1);
        }
        .wb-tr-head {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          padding: 10px 13px 8px; border-bottom: 1px solid ${rim};
        }
        .wb-tr-title {
          display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700;
          color: ${gold}; min-width: 0; overflow: hidden;
        }
        .wb-tr-stat {
          font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 999px;
          background: rgba(143,217,247,${dark ? '0.16' : '0.24'}); color: ${dark ? '#B8ECFF' : '#0E5B7D'};
          white-space: nowrap;
        }
        .wb-tr-stat.run {
          background: rgba(238,130,171,${dark ? '0.22' : '0.22'}); color: ${dark ? '#FFD5E6' : '#8A1C46'};
        }
        .wb-tr-acts { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
        .wb-tr-prog-wrap { padding: 8px 13px 6px; display: flex; flex-direction: column; gap: 6px; border-bottom: 1px solid ${rim}; }
        .wb-tr-bar {
          position: relative; height: 5px; border-radius: 999px; overflow: hidden;
          background: rgba(255,255,255,${dark ? '0.09' : '0.16'});
        }
        .wb-tr-fill {
          height: 100%; border-radius: 999px;
          background: linear-gradient(90deg, ${ice}, ${rose}, ${gold});
          transition: width 260ms ease;
        }
        .wb-tr-focus {
          font-size: 11px; color: ${muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .wb-tr-steps {
          display: flex; flex-wrap: wrap; gap: 5px;
        }
        .wb-tr-step {
          font-size: 10.5px; padding: 2px 7px; border-radius: 7px;
          border: 1px solid ${rim}; background: rgba(255,255,255,${dark ? '0.04' : '0.5'});
          color: ${muted}; max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .wb-tr-step.done {
          border-color: rgba(74,222,128,0.42); color: ${dark ? '#9CF4BD' : '#166534'};
          background: rgba(74,222,128,0.10);
        }
        .wb-tr-step.in_progress {
          border-color: ${rose}; color: ${dark ? '#FFD8E8' : '#8A1C46'};
          background: rgba(238,130,171,0.16); font-weight: 600;
        }
        .wb-tr-list {
          flex: 1; overflow-y: auto; padding: 8px 11px 10px;
          display: flex; flex-direction: column; gap: 5px; max-height: 238px;
        }
        .wb-tr-row {
          display: grid; grid-template-columns: 16px 52px 46px 1fr; align-items: center; gap: 6px;
          padding: 5px 8px; border-radius: 9px; font-size: 11.5px; line-height: 1.38;
          background: rgba(255,255,255,${dark ? '0.038' : '0.55'});
          border: 1px solid rgba(255,255,255,${dark ? '0.05' : '0.18'});
        }
        .wb-tr-row.running {
          border-color: rgba(238,130,171,0.52);
          background: rgba(238,130,171,${dark ? '0.12' : '0.14'});
        }
        .wb-tr-row.warn {
          border-color: rgba(251,191,36,0.52);
        }
        .wb-tr-dot { font-size: 11px; text-align: center; font-weight: 700; }
        .wb-tr-dot.done { color: #4ADE80; }
        .wb-tr-dot.running { color: ${rose}; animation: wbPulseDot 1.1s ease-in-out infinite; }
        .wb-tr-dot.warn { color: #FBBF24; }
        @keyframes wbPulseDot { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.84); } }
        .wb-tr-time { font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; color: ${muted}; }
        .wb-tr-dur {
          font-family: ui-monospace, Consolas, monospace; font-size: 10.5px;
          color: ${dark ? '#9EDCF8' : '#0E5B7D'}; text-align: right;
        }
        .wb-tr-row.running .wb-tr-dur { color: ${rose}; font-weight: 700; }
        .wb-tr-desc {
          min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${fg};
        }
        .wb-tr-desc b { font-weight: 600; color: ${gold}; margin-right: 4px; }
        .wb-tr-empty {
          padding: 18px 10px; text-align: center; color: ${muted}; font-size: 11.5px;
        }
      `;
    }

    function mountShellOnce() {
      shadow.innerHTML = `
        <style id="wbStyle">${buildShellCss()}</style>
        <div class="wb-hud-wrap" id="wbHudWrap">
          <div class="wb-hud-shell">
            <svg class="wb-hud-wings" viewBox="0 0 560 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="wbWingFillL" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#3a2868" stop-opacity="0.92"/>
                  <stop offset="62%" stop-color="#583c96" stop-opacity="0.94"/>
                  <stop offset="100%" stop-color="#764ca8" stop-opacity="0.92"/>
                </linearGradient>
                <linearGradient id="wbWingFillR" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#4c2c66" stop-opacity="0.92"/>
                  <stop offset="62%" stop-color="#683b84" stop-opacity="0.94"/>
                  <stop offset="100%" stop-color="#52368e" stop-opacity="0.92"/>
                </linearGradient>
                <linearGradient id="wbWingL" x1="0%" y1="50%" x2="100%" y2="50%"><stop offset="0%" stop-color="#b8f4ff" stop-opacity="0.25"/><stop offset="45%" stop-color="#b8f4ff" stop-opacity="0.98"/><stop offset="100%" stop-color="#ffb8d9" stop-opacity="0.98"/></linearGradient>
                <linearGradient id="wbWingR" x1="0%" y1="50%" x2="100%" y2="50%"><stop offset="0%" stop-color="#ffb8d9" stop-opacity="0.98"/><stop offset="55%" stop-color="#ffeac4" stop-opacity="0.98"/><stop offset="100%" stop-color="#ffeac4" stop-opacity="0.25"/></linearGradient>
              </defs>
              <!-- Columbina Left Multi-Feather Sculpted Seraph Wing -->
              <path d="M 136,36 C 102,12 50,10 12,26 C 46,32 76,36 116,44 Z" fill="url(#wbWingFillL)" stroke="url(#wbWingL)" stroke-width="1.6"/>
              <path d="M 134,46 C 98,32 58,34 26,46 C 58,48 88,50 122,54 Z" fill="url(#wbWingFillL)" stroke="url(#wbWingL)" stroke-width="1.35"/>
              <path d="M 140,56 C 108,52 78,56 54,66 C 84,64 110,62 142,62 Z" fill="rgba(46,30,86,0.88)" stroke="rgba(255,192,226,0.86)" stroke-width="1.2"/>
              <!-- Sandrone Right Sculpted Filigree & Brass Mechanical Wing -->
              <path d="M 424,36 C 458,12 510,10 548,26 C 514,32 484,36 444,44 Z" fill="url(#wbWingFillR)" stroke="url(#wbWingR)" stroke-width="1.6"/>
              <path d="M 426,46 C 462,32 502,34 534,46 C 502,48 472,50 438,54 Z" fill="url(#wbWingFillR)" stroke="url(#wbWingR)" stroke-width="1.35"/>
              <path d="M 420,56 C 452,52 482,56 506,66 C 476,64 450,62 418,62 Z" fill="rgba(56,30,80,0.88)" stroke="rgba(255,232,188,0.86)" stroke-width="1.2"/>
              <circle cx="448" cy="42" r="9.5" fill="none" stroke="#ffeac2" stroke-width="1.3" stroke-dasharray="3 2.5"/>
              <!-- Top Vaulted Filigree Ribbon & Radiant Star Crown -->
              <path d="M 88,26 C 148,8 214,6 280,10 C 346,6 412,8 472,26" fill="none" stroke="url(#wbWingL)" stroke-width="1.35" opacity="0.92"/>
              <path d="M 118,64 C 194,74 366,74 442,64" fill="none" stroke="url(#wbWingR)" stroke-width="1.25" opacity="0.92"/>
              <polygon points="280,0 283,7.2 290,9 283,10.8 280,18 277,10.8 270,9 277,7.2" fill="#fffaf2"/>
              <circle cx="264" cy="10" r="1.8" fill="#b8f4ff"/>
              <circle cx="296" cy="10" r="1.8" fill="#ffb8d9"/>
            </svg>
          <div class="wb-hud idle" id="wbHud" title="少偶 · 霜月奇械 画师动图灵动岛（点击圆框贴贴，悬停查看其他会话）">
            <span class="wb-muse-ring" id="wbMuseRing">
              <span class="wb-muse-inner">
                <img class="wb-muse-img" id="wbMuseImg" alt="少偶动图" />
              </span>
            </span>
            <div class="wb-muse-body" id="wbMuseBody">
              <div class="wb-muse-top">
                <span class="wb-muse-title" id="wbMuseTitle">✦ 追月亮的少偶猫 · 待机</span>
                <span class="wb-muse-tag" id="wbMuseTag" style="display:none;">工作中</span>
              </div>
              <div class="wb-muse-sub" id="wbMuseSub" style="display:none;"></div>
            </div>
            <button type="button" class="wb-trace-btn" id="hTrace" title="展开/收起本轮实时工作时间轴">▾</button>
            <button type="button" class="wb-notif-btn" id="hNotif" title="霜月星讯 · 通知中心 (点击查看历史与免打扰)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <span class="wb-notif-badge" id="hNotifBadge">0</span>
            </button>
            <button type="button" class="wb-muse-cmd" id="hCmd" title="超级命令盘 (Ctrl+Shift+K)">⌘K</button>
          </div>
          </div>
          <div class="wb-muse-pop" id="wbMusePop"></div>
          <div class="wb-trace-pop" id="wbTracePop">
            <div class="wb-tr-head">
              <div class="wb-tr-title">
                <span>✦ 本轮工作实况</span>
                <span class="wb-tr-stat" id="wbTrStat">待命</span>
              </div>
              <div class="wb-tr-acts">
                <button type="button" class="wb-np-btn" id="bTrPin" title="开启后任务结束也不自动收起">📌 常驻</button>
                <button type="button" class="wb-np-btn" id="bTrClose" title="收起实况时间轴">收起 ▴</button>
              </div>
            </div>
            <div class="wb-tr-prog-wrap" id="wbTrProgWrap">
              <div class="wb-tr-bar"><div class="wb-tr-fill" id="wbTrFill" style="width:0%;"></div></div>
              <div class="wb-tr-focus" id="wbTrFocus">等待本轮任务指令…</div>
              <div class="wb-tr-steps" id="wbTrSteps"></div>
            </div>
            <div class="wb-tr-list" id="wbTrList">
              <div class="wb-tr-empty">发送消息后，这里将实时累加显示 AI 的每一步操作与耗时，绝不顶掉历史步骤 ♪</div>
            </div>
          </div>
        </div>

        <div class="wb-notif-panel" id="wbNotifPanel">
          <div class="wb-np-head">
            <span class="wb-np-title">✦ 霜月星讯 · 通知中心</span>
            <div class="wb-np-acts">
              <button type="button" class="wb-np-btn" id="bNpDnd" title="开启后暂停桌面弹窗">🔕 免打扰</button>
              <button type="button" class="wb-np-btn" id="bNpTest" title="立即发一条 Windows 通知测试">测试</button>
              <button type="button" class="wb-np-btn" id="bNpClear">清空</button>
            </div>
          </div>
          <div class="wb-np-list" id="wbNotifList"></div>
        </div>
        <div class="wb-banner-host" id="wbBannerHost"></div>

        <div class="wb-vial-pop" id="wbVialPop">
          <div class="wb-subrow" style="margin-bottom:8px;">
            <span class="wb-dtitle" style="font-size:12px;">✦ 霜月魔药 · 上下文水位</span>
            <button class="wb-mini" id="bVialClose">×</button>
          </div>
          <div class="wb-vial-row">
            <div class="wb-tube-wrap">
              <div class="wb-tube">
                <div class="wb-liquid" id="wbTubeLiq">
                  <div class="wb-liquid-wave"></div>
                  <div class="wb-liquid-wave2"></div>
                  <span class="wb-bub" style="left:9px;animation-delay:0s;"></span>
                  <span class="wb-bub" style="left:21px;animation-delay:1.1s;"></span>
                  <span class="wb-bub" style="left:15px;animation-delay:2.0s;"></span>
                </div>
              </div>
              <div class="wb-tube-ticks"><span>384K</span><span>256K</span><span>128K</span></div>
            </div>
            <div class="wb-vial-info">
              <div class="wb-vial-big" id="wbVialBig">12K</div>
              <div class="wb-vial-sub" id="wbVialSub">当前会话估算水位平稳，思维清澈。</div>
              <div class="wb-vial-cache" id="wbVialCache">⚡ 缓存热命中 · 5:00</div>
              <button class="wb-btn pri full" id="bVialCompact">🗜 释放魔药 (/compact)</button>
            </div>
          </div>
          <div class="wb-quota-sec" id="wbQuotaSec">
            <div class="wb-quota-head">
              <span class="wb-quota-title">✦ 霜月额度仪（5h / 周）</span>
              <span style="display:inline-flex;gap:4px;">
                <button type="button" class="wb-mini" id="bQuotaSync" title="打开原生设置并同步官方剩余额度">↻ 同步</button>
                <button type="button" class="wb-mini" id="bQuotaCalib" title="手动校准 5h / 周额度与重置倒计时">✎ 校准</button>
              </span>
            </div>
            <div id="wbQuotaAlert" class="wb-quota-alert" style="display:none;"></div>
            <div class="wb-quota-row">
              <div class="wb-quota-meta"><span>5 小时滚动额度</span><span id="wbQ5hVal">统计中…</span></div>
              <div class="wb-quota-bar"><div class="wb-quota-fill" id="wbQ5hBar" style="width:100%;"></div></div>
              <div class="wb-quota-sub" id="wbQ5hSub">近 5h 本地调用统计中…</div>
            </div>
            <div class="wb-quota-row">
              <div class="wb-quota-meta"><span>每周额度</span><span id="wbQWkVal">统计中…</span></div>
              <div class="wb-quota-bar"><div class="wb-quota-fill" id="wbQWkBar" style="width:100%;"></div></div>
              <div class="wb-quota-sub" id="wbQWkSub">近 7 天调用统计中…</div>
            </div>
            <div class="wb-quota-calib" id="wbQuotaCalibBox">
              <div class="wb-quota-grid">
                <input class="wb-quota-inp" id="iQ5hPct" type="number" min="0" max="100" placeholder="5h 剩余 % (如 80)" />
                <input class="wb-quota-inp" id="iQ5hHrs" type="number" min="0" max="5" step="0.5" placeholder="距重置(小时, 如 3.5)" />
                <input class="wb-quota-inp" id="iQWkPct" type="number" min="0" max="100" placeholder="周剩余 % (如 65)" />
                <input class="wb-quota-inp" id="iQWkDays" type="number" min="0" max="7" step="0.5" placeholder="周重置(天, 如 4)" />
              </div>
              <button type="button" class="wb-btn pri full" id="bQuotaSaveCalib">保存校准并开始倒计时</button>
            </div>
          </div>
          <div class="wb-vial-arrow" id="wbVialArrow"></div>
        </div>

        <div class="wb-drawer" id="wbDrawer">
          <div class="wb-resizer" id="wbResizer" title="拖拽左边缘自由调整工作台宽度 (340–580px)"></div>
          <div class="wb-dhead">
            <svg class="wb-horology-crest" viewBox="0 0 148 58" fill="none" aria-hidden="true">
              <circle cx="30" cy="28" r="20" stroke="#CBB07E" stroke-width="0.85" stroke-dasharray="1.8 3.2" opacity="0.82"/>
              <circle cx="30" cy="28" r="14" stroke="#93BCD8" stroke-width="0.65" opacity="0.65"/>
              <path d="M18 46 C44 20, 82 14, 140 20" stroke="#DCEEFB" stroke-width="0.75" opacity="0.62"/>
              <path d="M24 50 C52 28, 90 22, 144 28" stroke="#CBB07E" stroke-width="0.7" stroke-dasharray="4 4" opacity="0.65"/>
            </svg>
            <span class="wb-dtitle">✦ 少偶 · 霜月奇械工作台 v10.0</span>
            <span class="wb-dacts">
              <button class="wb-mini" id="bPinDock" title="钉住右侧面板（推开正文不遮挡）">${ICONS.pin} 钉住</button>
              <button class="wb-mini" id="bCmdOpen" title="Ctrl+Shift+K">⌘K</button>
              <button class="wb-mini" id="bDrawerClose">×</button>
            </span>
          </div>
          <div class="wb-dtabs" id="wbTabs">
            ${TABS.map((t) => `<button class="wb-dtab" data-dtab="${t.id}">${t.icon} ${t.label}</button>`).join('')}
          </div>
          <div class="wb-dbody" id="wbBody"></div>
        </div>

        <div class="wb-cmd-mask" id="cmdMask">
          <div class="wb-cmd-box">
            <input class="wb-cmd-inp" id="iCmdQ" placeholder="✦ 少偶超级命令盘 — 输入中文/英文搜索文件、小花技能、角色、Git、Quest..."/>
            <div class="wb-cmd-list" id="wbCmdList"></div>
          </div>
        </div>

        <div class="wb-toast" id="wbToast"></div>
        <div class="wb-minimap" id="wbMinimap" title="✦ 霜月星轨 · 对话地图滑条（点击或拖拽瞬移至任意对话轮次）">
          <div class="wb-mm-ticks" id="wbMmTicks"></div>
        </div>
        <div class="wb-mm-tip" id="wbMmTip"></div>
        <button class="wb-jump-btm" id="wbJumpBtm" title="平滑滑回最新对话">↓ 回到最新</button>
      `;

      const $ = (id) => shadow.getElementById(id);
      $('wbMuseRing').onclick = (e) => {
        e.stopPropagation();
        if (window.__shaoOuPlayFx) window.__shaoOuPlayFx('chime');
        const ring = $('wbMuseRing');
        if (ring) {
          ring.classList.remove('pet-bounce');
          void ring.offsetWidth;
          ring.classList.add('pet-bounce');
          setTimeout(() => ring.classList.remove('pet-bounce'), 320);
          for (const ch of ['♥', '✦']) {
            const sp = document.createElement('span');
            sp.className = 'wb-muse-heart';
            sp.textContent = ch;
            sp.style.left = `${34 + Math.random() * 32}%`;
            ring.appendChild(sp);
            setTimeout(() => sp.remove(), 860);
          }
        }
        const quips = [
          '✦ 哥伦比娅轻轻哼起了霜月歌谣 ♪',
          '⚙ 桑多涅傲娇地把发条又拧紧了一圈…',
          '♥ 少偶贴贴成功，今日灵感 +100%！',
        ];
        wbToast(quips[Math.floor(Math.random() * quips.length)]);
      };
      $('wbHud').onclick = () => {
        if (lastOtherConvs.length > 0 && lastOtherConvs[0].el) {
          lastOtherConvs[0].el.click();
          wbToast(`✦ 已跳转至「${lastOtherConvs[0].title}」`);
        } else {
          toggleTracePanel();
        }
      };
      $('hTrace').onclick = (e) => { e.stopPropagation(); toggleTracePanel(); };
      $('bTrPin').onclick = (e) => {
        e.stopPropagation();
        tracePinned = !tracePinned;
        try { localStorage.setItem(TRACE_PIN_KEY, tracePinned ? '1' : '0'); } catch {}
        if (tracePinned && traceAutoCloseTimer) { clearTimeout(traceAutoCloseTimer); traceAutoCloseTimer = null; }
        renderLiveTracePanel();
        wbToast(tracePinned ? '📌 实时工作时间轴已设为常驻展开' : '已切回任务完成后自动收起');
      };
      $('bTrClose').onclick = (e) => {
        e.stopPropagation();
        traceDismissedTurnAt = (traceData && traceData.turnStartedAt) || Date.now();
        setTracePanelOpen(false);
      };
      const trPopEl = $('wbTracePop');
      if (trPopEl) {
        trPopEl.addEventListener('mouseenter', () => {
          traceHovering = true;
          if (traceAutoCloseTimer) { clearTimeout(traceAutoCloseTimer); traceAutoCloseTimer = null; }
        });
        trPopEl.addEventListener('mouseleave', () => {
          traceHovering = false;
          if (!aiBusyNow && !tracePinned && traceOpen) scheduleTraceAutoClose();
        });
      }
      $('hCmd').onclick = (e) => { e.stopPropagation(); openCmdPalette(); };
      $('hNotif').onclick = (e) => { e.stopPropagation(); toggleNotifPanel(); };
      $('bNpDnd').onclick = (e) => { e.stopPropagation(); toggleNotifyDnd(); };
      $('bNpTest').onclick = (e) => {
        e.stopPropagation();
        void pushShaoOuNotification({
          kind: 'done',
          convTitle: getCurrentConvTitle(),
          body: 'Windows 桌面通知与霜月通知中心联调成功！窗口失焦时将自动弹窗并支持点击秒回当前会话 ♪',
          forceOs: true,
        });
      };
      $('bNpClear').onclick = (e) => { e.stopPropagation(); clearNotifications(); };
      $('bVialClose').onclick = () => { const p = $('wbVialPop'); if (p) p.classList.remove('open'); };
      $('bVialCompact').onclick = () => {
        const p = $('wbVialPop'); if (p) p.classList.remove('open');
        triggerNativeCompact();
      };
      // ObsidianPrism-style smooth drag resize (340..580px)
      const resizer = $('wbResizer');
      const drEl = $('wbDrawer');
      if (resizer && drEl) {
        resizer.onmousedown = (ev) => {
          ev.preventDefault();
          const onMove = (m) => {
            const w = Math.max(340, Math.min(580, Math.round(window.innerWidth - m.clientX - 10)));
            dockWidth = w;
            drEl.style.width = `${w}px`;
            syncPinnedBodyClass();
          };
          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            try { localStorage.setItem(WIDTH_KEY, String(dockWidth)); } catch {}
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        };
      }
      const bqSync = $('bQuotaSync');
      if (bqSync) bqSync.onclick = () => triggerNativeUsageSync();
      const bqCal = $('bQuotaCalib');
      if (bqCal) bqCal.onclick = () => {
        quotaCalibOpen = !quotaCalibOpen;
        const box = $('wbQuotaCalibBox');
        if (box) box.classList.toggle('open', quotaCalibOpen);
      };
      const bqSave = $('bQuotaSaveCalib');
      if (bqSave) bqSave.onclick = async () => {
        const p5 = parseInt(($('iQ5hPct') && $('iQ5hPct').value) || '', 10);
        const h5 = parseFloat(($('iQ5hHrs') && $('iQ5hHrs').value) || '');
        const pw = parseInt(($('iQWkPct') && $('iQWkPct').value) || '', 10);
        const dw = parseFloat(($('iQWkDays') && $('iQWkDays').value) || '');
        const now = Date.now();
        const prev = (wbState && wbState.quotaSnapshot) || {};
        const nextSnap = Object.assign({}, prev, {
          fiveHourPct: Number.isFinite(p5) ? Math.max(0, Math.min(100, p5)) : prev.fiveHourPct,
          fiveHourResetAt: Number.isFinite(h5) ? (now + h5 * 3600000) : prev.fiveHourResetAt,
          weeklyPct: Number.isFinite(pw) ? Math.max(0, Math.min(100, pw)) : prev.weeklyPct,
          weeklyResetAt: Number.isFinite(dw) ? (now + dw * 86400000) : prev.weeklyResetAt,
          syncedAt: now,
          source: 'manual',
        });
        quotaCalibOpen = false;
        const box = $('wbQuotaCalibBox');
        if (box) box.classList.remove('open');
        await saveStatePatch({ quotaSnapshot: nextSnap });
        renderQuotaMonitor();
        wbToast('✦ 额度仪校准已保存，实时倒计时启动');
      };
      $('bCmdOpen').onclick = () => openCmdPalette();
      $('bDrawerClose').onclick = () => closeDrawer();
      $('bPinDock').onclick = () => {
        const nextPin = !wbState.dockPinned;
        void saveState({ dockPinned: nextPin }, false);
        updateDrawerChrome();
        wbToast(nextPin ? '📌 已钉住右侧工作台（不遮挡对话正文）' : '已切回浮层模式');
      };
      // Codex × ObsidianPrism 风格「✦ 霜月星轨 · 对话地图滑条」交互 & 智能「↓ 回到最新」
      const mmEl = $('wbMinimap');
      const mmTip = $('wbMmTip');
      const jumpBtn = $('wbJumpBtm');
      if (mmEl) {
        let mmDragging = false;
        const jumpByClientY = (cy, showTip) => {
          const items = mmEl.__items || [];
          if (items.length === 0) return;
          const rect = mmEl.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (cy - rect.top) / Math.max(1, rect.height)));
          const idx = Math.min(items.length - 1, Math.max(0, Math.round(ratio * (items.length - 1))));
          const it = items[idx];
          if (!it) return;
          if (showTip && mmTip) {
            mmTip.innerHTML = `<span class="wb-mm-tip-tag">${it.isUser ? '🧑 第 ' + it.turn + ' 轮' : '✦ AI 回复'}</span>${esc(it.preview)}`;
            mmTip.style.top = `${Math.max(54, Math.min(window.innerHeight - 60, cy - 16))}px`;
            mmTip.style.right = drawerOpen ? `${dockWidth + 54}px` : '44px';
            mmTip.classList.add('show');
          }
          if (mmDragging || !showTip) {
            try { it.el.scrollIntoView({ behavior: mmDragging ? 'auto' : 'smooth', block: 'center' }); } catch {}
          }
        };
        mmEl.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          mmDragging = true;
          try { mmEl.setPointerCapture(e.pointerId); } catch {}
          jumpByClientY(e.clientY, true);
        });
        mmEl.addEventListener('pointermove', (e) => {
          jumpByClientY(e.clientY, true);
        });
        const endDrag = () => { mmDragging = false; };
        mmEl.addEventListener('pointerup', endDrag);
        mmEl.addEventListener('pointercancel', endDrag);
        mmEl.addEventListener('pointerleave', () => {
          mmDragging = false;
          if (mmTip) mmTip.classList.remove('show');
        });
      }
      if (jumpBtn) {
        jumpBtn.onclick = () => {
          const items = (mmEl && mmEl.__items) ? mmEl.__items : [];
          const last = items[items.length - 1];
          if (last && last.el) {
            try { last.el.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch {}
          }
          jumpBtn.classList.remove('show');
        };
      }

      shadow.querySelectorAll('[data-dtab]').forEach((b) => {
        b.onclick = () => openTab(b.getAttribute('data-dtab'));
      });

      $('cmdMask').onclick = (e) => { if (e.target && e.target.id === 'cmdMask') closeCmdPalette(); };
      $('iCmdQ').addEventListener('input', (e) => {
        cmdQuery = e.target.value;
        updateCmdListOnly();
      });
      $('iCmdQ').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const first = $('wbCmdList').querySelector('.wb-cmd-item');
          if (first) first.click();
        }
      });
    }

    // === Real-Artist 4-State Animated WebP Muse Circular Medallion (0% idle CPU, 100% Genuine Art!) ===
    let museMood = 'idle'; // 'other_work' | 'other_done' | 'self_think' | 'idle'
    let lastMuseSrcKey = '';
    let lastOtherConvs = [];
    let prevRunningTitles = new Set();
    let recentDoneConv = null;

    // === 霜月星讯 · 双层通知中心引擎 (Windows Native Toast + In-App Action Center + Title Sync) ===
    const NOTIF_STORAGE_KEY = 'shaoou_notif_history_v1';
    let notifItems = [];
    let notifPanelOpen = false;
    let notifDnd = false;
    let lastNotifSig = '';
    let lastNotifAt = 0;
    let lastApprovalKey = '';
    let baseDocTitle = document.title || 'Antigravity';

    try {
      const saved = JSON.parse(localStorage.getItem(NOTIF_STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) notifItems = saved.slice(0, 30);
    } catch {}

    function persistNotifs() {
      try { localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifItems.slice(0, 30))); } catch {}
    }

    function getCurrentConvTitle() {
      try {
        const sb = document.querySelector('[data-testid="conversation-list-sidebar"]') || document.querySelector('.bg-sidebar');
        if (sb) {
          const active = sb.querySelector('[aria-current="page"], [aria-selected="true"], [data-active="true"], .bg-sidebar-accent');
          if (active) {
            const t = String(active.innerText || active.textContent || '').split(/\r?\n/)[0].replace(/\s+/g, ' ').trim();
            if (t && t.length >= 2) return t.slice(0, 36);
          }
        }
      } catch {}
      const cleanTitle = String(baseDocTitle || document.title || '').replace(/^\[[^\]]+\]\s*/, '').trim();
      return cleanTitle || '当前对话';
    }

    function getLatestReplySnippet() {
      try {
        const nodes = document.querySelectorAll('[data-testid="assistant-message-bubble"], .agy-assistant-bubble, .prose, [class*="markdown" i]');
        for (let i = nodes.length - 1; i >= 0; i--) {
          const txt = String(nodes[i].innerText || nodes[i].textContent || '').replace(/\s+/g, ' ').trim();
          if (txt.length >= 8) return txt.slice(0, 96);
        }
      } catch {}
      return '回答已生成，点击立即回到窗口查看完整结果。';
    }

    function jumpToConversationByTitle(title) {
      if (!title) return false;
      try {
        const sb = document.querySelector('[data-testid="conversation-list-sidebar"]') || document.querySelector('.bg-sidebar');
        if (!sb) return false;
        const rows = Array.from(sb.querySelectorAll('a, button, [role="button"], [role="listitem"]'));
        for (const r of rows) {
          const t = String(r.innerText || r.textContent || '').split(/\r?\n/)[0].replace(/\s+/g, ' ').trim();
          if (t && (t === title || t.includes(title) || title.includes(t))) {
            r.click();
            return true;
          }
        }
      } catch {}
      return false;
    }

    function updateDocTitleBadge(prefix) {
      try {
        const cur = String(document.title || '');
        if (!/^\[[^\]]+\]\s*/.test(cur) && cur) baseDocTitle = cur;
        document.title = prefix ? `${prefix} ${baseDocTitle}` : baseDocTitle;
      } catch {}
    }

    function renderNotifCenter() {
      if (!shadow) return;
      const badge = shadow.getElementById('hNotifBadge');
      const btn = shadow.getElementById('hNotif');
      const dndBtn = shadow.getElementById('bNpDnd');
      const list = shadow.getElementById('wbNotifList');
      const unreadCount = notifItems.filter((x) => !x.read).length;
      if (badge) {
        badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
        badge.classList.toggle('show', unreadCount > 0);
      }
      if (btn) btn.classList.toggle('dnd', notifDnd);
      if (dndBtn) {
        dndBtn.classList.toggle('on', notifDnd);
        dndBtn.textContent = notifDnd ? '🔕 已免打扰' : '🔕 免打扰';
      }
      if (!list) return;
      if (notifItems.length === 0) {
        list.innerHTML = '<div class="wb-np-empty">✦ 霜月静谧 · 暂无历史星讯<br/>窗口失焦或最小化时，任务完成与等待批准将自动弹出 Windows 系统通知栏提醒你 ♪</div>';
        return;
      }
      list.innerHTML = notifItems.map((it) => `
        <div class="wb-np-item${it.read ? '' : ' unread'}" data-nid="${esc(it.id)}">
          <div class="wb-np-row">
            <span class="wb-np-kind${it.urgent ? ' urgent' : ''}">${esc(it.kindLabel)}</span>
            <span class="wb-np-time">${esc(it.time)}</span>
          </div>
          <div class="wb-np-conv">${esc(it.convTitle)}</div>
          <div class="wb-np-body">${esc(it.body)}</div>
        </div>
      `).join('');
      list.querySelectorAll('[data-nid]').forEach((card) => {
        card.onclick = () => {
          const item = notifItems.find((x) => x.id === card.getAttribute('data-nid'));
          if (!item) return;
          item.read = true;
          persistNotifs();
          renderNotifCenter();
          if (item.convTitle) jumpToConversationByTitle(item.convTitle);
          toggleNotifPanel(false);
        };
      });
    }

    function toggleNotifPanel(forceState) {
      notifPanelOpen = typeof forceState === 'boolean' ? forceState : !notifPanelOpen;
      const p = shadow && shadow.getElementById('wbNotifPanel');
      if (p) p.classList.toggle('open', notifPanelOpen);
      if (notifPanelOpen) {
        notifItems.forEach((x) => { x.read = true; });
        persistNotifs();
        renderNotifCenter();
      }
    }

    function clearNotifications() {
      notifItems = [];
      persistNotifs();
      renderNotifCenter();
      wbToast('✦ 已清空全部霜月星讯');
    }

    function toggleNotifyDnd() {
      notifDnd = !notifDnd;
      void ipc.invoke('shaoou:save-config', { notifyDnd: notifDnd }).catch(() => {});
      renderNotifCenter();
      wbToast(notifDnd ? '🔕 已开启通知免打扰（仅静默记录至通知中心）' : '🔔 已恢复 Windows 桌面弹窗通知');
    }

    function showInAppBanner(item) {
      const hostEl = shadow && shadow.getElementById('wbBannerHost');
      if (!hostEl) return;
      const anim = window.__shaoOuIslandAnim || {};
      const avSrc = item.kind === 'approval' ? (anim.think || anim.idle || '') : (anim.done || anim.idle || '');
      const card = document.createElement('div');
      card.className = 'wb-banner' + (item.urgent ? ' urgent' : '');
      card.innerHTML = `
        <div class="wb-banner-av">${avSrc ? `<img src="${avSrc}" alt="" />` : ''}</div>
        <div class="wb-banner-main">
          <div class="wb-banner-t">${esc(item.kindLabel)} · ${esc(item.convTitle)}</div>
          <div class="wb-banner-b">${esc(item.body)}</div>
        </div>
        <button type="button" class="wb-banner-x" title="关闭">×</button>
        <div class="wb-banner-bar"></div>
      `;
      const dismiss = () => { if (card.isConnected) card.remove(); };
      card.querySelector('.wb-banner-x').onclick = (ev) => { ev.stopPropagation(); dismiss(); };
      card.onclick = () => {
        item.read = true;
        persistNotifs();
        renderNotifCenter();
        if (item.convTitle) jumpToConversationByTitle(item.convTitle);
        dismiss();
      };
      hostEl.appendChild(card);
      while (hostEl.children.length > 3) hostEl.firstChild.remove();
      setTimeout(dismiss, 6600);
    }

    async function pushShaoOuNotification(opts) {
      const kind = opts.kind || 'done';
      const urgent = kind === 'approval';
      const kindLabel = kind === 'approval' ? '⚠ 等待你的批准'
        : (kind === 'other_done' ? '✦ 后台会话已完成' : '✓ 任务已完成');
      const convTitle = String(opts.convTitle || getCurrentConvTitle()).slice(0, 42);
      const body = String(opts.body || getLatestReplySnippet()).slice(0, 180);
      const sig = `${kind}:${convTitle}:${body.slice(0, 28)}`;
      const now = Date.now();
      if (!opts.forceOs && sig === lastNotifSig && (now - lastNotifAt) < 12000) return;
      lastNotifSig = sig;
      lastNotifAt = now;

      const d = new Date();
      const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      const item = {
        id: `n_${now}_${Math.random().toString(36).slice(2, 6)}`,
        kind,
        kindLabel,
        urgent,
        convTitle,
        body,
        time: timeStr,
        read: false,
      };
      notifItems.unshift(item);
      if (notifItems.length > 30) notifItems.length = 30;
      persistNotifs();
      renderNotifCenter();

      const unfocused = document.hidden || !document.hasFocus();
      if (opts.forceOs || (unfocused && !notifDnd)) {
        updateDocTitleBadge(urgent ? '[⚠ 待确认]' : '[✓ 已完成]');
        await ipc.invoke('shaoou:notify-system', {
          force: Boolean(opts.forceOs),
          urgent,
          silent: !opts.forceOs && !urgent,
          title: `${kindLabel} · ${convTitle}`,
          body,
          convTitle,
        }).catch(() => {});
      }
      if (!unfocused && !notifDnd && (opts.showBanner || kind === 'other_done' || opts.forceOs)) {
        if (window.__shaoOuPlayFx) window.__shaoOuPlayFx('musicbox');
        showInAppBanner(item);
      }
    }

    function detectPendingApprovalPrompt() {
      try {
        const btns = document.querySelectorAll('button');
        for (const b of btns) {
          if (b.closest && b.closest('#shaoou-wb-root')) continue;
          const r = b.getBoundingClientRect();
          if (r.width < 28 || r.height < 18 || r.top < 80) continue;
          const txt = String(b.innerText || b.textContent || '').trim();
          if (/^(Proceed|Approve|Allow once|Allow always|Accept|Run command|允许|同意|批准|继续执行|始终允许)$/i.test(txt)) {
            return txt;
          }
        }
      } catch {}
      return '';
    }

    function scanOtherConversations() {
      const activeList = [];
      try {
        const sb = document.querySelector('[data-testid="conversation-list-sidebar"]') || document.querySelector('.bg-sidebar');
        if (!sb) return activeList;
        const rows = Array.from(sb.querySelectorAll('a, button, [role="button"], [role="listitem"]'));
        for (const row of rows) {
          if (row.closest && row.closest('#shaoou-wb-sidebar-nav')) continue;
          const isCurrent = row.getAttribute('aria-current') === 'page'
            || row.getAttribute('aria-selected') === 'true'
            || row.getAttribute('data-active') === 'true'
            || /\bbg-sidebar-accent\b|\bbg-accent\b|\bselected\b/.test(String(row.className || ''));
          if (isCurrent) continue;
          const spinning = !!row.querySelector('.animate-spin, .animate-pulse, [data-testid*="running"], [data-testid*="spinner"]');
          const unread = !!row.querySelector('[data-testid*="unread"], .bg-blue-500, .bg-primary.rounded-full');
          if (!spinning && !unread) continue;
          const rawTitle = String(row.innerText || row.textContent || '').split(/\r?\n/)[0].replace(/\s+/g, ' ').trim();
          if (!rawTitle || rawTitle.length < 2 || /^(新建对话|自动化|插件|收件箱|New|Automations|Plugins)$/i.test(rawTitle)) continue;
          activeList.push({ title: rawTitle.slice(0, 32), status: spinning ? 'work' : 'done', el: row });
        }
      } catch {}
      const nowRunning = new Set(activeList.filter((x) => x.status === 'work').map((x) => x.title));
      for (const oldTitle of prevRunningTitles) {
        if (!nowRunning.has(oldTitle)) {
          const found = activeList.find((x) => x.title === oldTitle);
          recentDoneConv = { title: oldTitle, el: found ? found.el : null, until: Date.now() + 28000 };
          void pushShaoOuNotification({
            kind: 'other_done',
            convTitle: oldTitle,
            body: `后台会话「${oldTitle}」已完成执行，点击立即跳转验收 ♪`,
            showBanner: true,
          });
        }
      }
      prevRunningTitles = nowRunning;
      return activeList;
    }

    function syncMuseArtwork() {
      const img = shadow && shadow.getElementById('wbMuseImg');
      const anim = window.__shaoOuIslandAnim;
      if (!img || !anim) return;
      const key = museMood === 'other_work' ? 'work'
        : (museMood === 'other_done' ? 'done'
        : (museMood === 'self_think' ? 'think' : 'idle'));
      const uri = anim[key] || anim.idle || anim.work || '';
      if (uri && (lastMuseSrcKey !== key || !img.src)) {
        lastMuseSrcKey = key;
        img.src = uri;
      }
    }

    function startMoonCatLive2D() {
      syncMuseArtwork();
      window.addEventListener('shaoou:assets-ready', syncMuseArtwork);
      window.addEventListener('pointermove', (e) => {
        const ring = shadow && shadow.getElementById('wbMuseRing');
        if (!ring) return;
        if (e.clientY > 220) {
          ring.style.transform = '';
          return;
        }
        const r = ring.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 180));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 120));
        ring.style.transform = `perspective(260px) rotateY(${(dx * 12).toFixed(1)}deg) rotateX(${(-dy * 10).toFixed(1)}deg)`;
      }, { passive: true });
    }

    function updateHud() {
      if (!shadow) return;
      const $ = (id) => shadow.getElementById(id);
      const wrap = $('wbHudWrap');
      const hud = $('wbHud');
      const titleEl = $('wbMuseTitle');
      const tagEl = $('wbMuseTag');
      const subEl = $('wbMuseSub');
      const popEl = $('wbMusePop');
      if (wrap) wrap.classList.toggle('hidden', !wbState.showTopHud);
      if (!hud || !titleEl) return;

      const others = scanOtherConversations();
      lastOtherConvs = others;
      const workingOthers = others.filter((x) => x.status === 'work');
      const doneOthers = others.filter((x) => x.status === 'done');
      const hasRecentDone = recentDoneConv && Date.now() < recentDoneConv.until;

      hud.classList.remove('idle', 'done');
      const formatDurCompact = (sec) => {
        const s = Number(sec || 0);
        if (!Number.isFinite(s) || s <= 0) return '';
        if (s >= 60) {
          const m = Math.floor(s / 60);
          const rem = Math.round(s % 60);
          return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
        }
        return `${s.toFixed(1)}s`;
      };

      if (workingOthers.length > 0) {
        museMood = 'other_work';
        const lead = workingOthers[0];
        titleEl.textContent = lead.title;
        tagEl.style.display = 'inline-flex';
        tagEl.className = 'wb-muse-tag';
        tagEl.textContent = '工作中';
        subEl.style.display = 'flex';
        subEl.innerHTML = `<span class="wb-eq"><span></span><span></span><span></span><span></span></span><span>${workingOthers.length > 1 ? `另有 ${workingOthers.length - 1} 个会话在忙 · 悬停秒切` : '后台推演中 · 点击秒跳转'}</span>`;
      } else if (doneOthers.length > 0 || hasRecentDone) {
        museMood = 'other_done';
        hud.classList.add('done');
        const lead = doneOthers[0] || recentDoneConv;
        titleEl.textContent = lead.title;
        tagEl.style.display = 'inline-flex';
        tagEl.className = 'wb-muse-tag done';
        tagEl.textContent = '已完成';
        subEl.style.display = 'flex';
        subEl.innerHTML = `<span>✦ 少偶猫猫贴贴报喜 · 点击验收</span>`;
      } else if (aiBusyNow) {
        museMood = 'self_think';
        const startRef = (traceData && traceData.isRunning && traceData.turnStartedAt && Math.abs(Date.now() - traceData.turnStartedAt) < 3600000)
          ? traceData.turnStartedAt
          : aiThinkStartedAt;
        const secStr = startRef ? formatDurCompact((Date.now() - startRef) / 1000) : '';
        const actN = (traceData && traceData.totalActions) ? traceData.totalActions : 0;
        const stepBadge = (traceData && traceData.totalSteps > 0)
          ? ` ${traceData.doneSteps}/${traceData.totalSteps}步`
          : (actN > 0 ? ` ${actN}步` : '');
        titleEl.textContent = (traceData && traceData.focus) ? traceData.focus : '当前会话 · 深度推演中';
        tagEl.style.display = 'inline-flex';
        tagEl.className = 'wb-muse-tag think';
        tagEl.textContent = secStr ? `推演 ${secStr}${stepBadge}` : `推演中${stepBadge}`;
        subEl.style.display = 'flex';
        const lastAct = traceData && traceData.actions && traceData.actions[traceData.actions.length - 1];
        const liveLine = lastAct ? `${lastAct.icon} ${lastAct.verb}：${lastAct.label}` : '少偶正在凝思推演 · 点击展开完整步骤轨';
        subEl.innerHTML = `<span class="wb-eq"><span></span><span></span><span></span><span></span></span><span>${esc(liveLine)}</span>`;
      } else if (micVoiceActive) {
        museMood = 'self_think';
        titleEl.textContent = '语音输入聆听中…';
        tagEl.style.display = 'inline-flex';
        tagEl.className = 'wb-muse-tag';
        tagEl.textContent = '语音';
        subEl.style.display = 'flex';
        const srcHint = micVoiceLabel ? `${esc(micVoiceLabel)} · 正在收音` : '麦克风已开启 · 实时语音输入';
        subEl.innerHTML = `<span class="wb-voice-wave"><span></span><span></span><span></span><span></span><span></span></span><span>${srcHint}</span>`;
      } else if (mediaNowPlaying && mediaNowPlaying.playing) {
        museMood = 'idle';
        const songTitle = mediaNowPlaying.title || '音乐播放中';
        const artistTxt = mediaNowPlaying.artist ? `${esc(mediaNowPlaying.artist)} · 正在播放` : '系统音乐播放中';
        titleEl.textContent = `♪ ${songTitle}`;
        tagEl.style.display = 'inline-flex';
        tagEl.className = 'wb-muse-tag done';
        tagEl.textContent = '播放中';
        subEl.style.display = 'flex';
        subEl.innerHTML = `<span class="wb-music-bars"><span></span><span></span><span></span><span></span></span><span>${artistTxt}</span>`;
      } else {
        museMood = 'idle';
        hud.classList.add('idle');
        const stepN = (traceData && traceData.totalSteps > 0)
          ? traceData.totalSteps
          : ((traceData && traceData.totalActions) ? traceData.totalActions : 0);
        const realDur = (traceData && traceData.turnElapsedSec >= 0.5)
          ? traceData.turnElapsedSec
          : (lastThinkDurSec >= 2 ? lastThinkDurSec : 0);
        if (realDur > 0) {
          const dStr = formatDurCompact(realDur);
          titleEl.textContent = stepN > 0
            ? `✦ 少偶 · 上轮 ${stepN} 步 · ${dStr}`
            : `✦ 少偶 · 上轮耗时 ${dStr}`;
        } else {
          titleEl.textContent = '✦ 少偶 · 霜月奇械';
        }
        tagEl.style.display = 'none';
        subEl.style.display = 'none';
      }
      syncMuseArtwork();

      if (popEl) {
        if (others.length > 0) {
          popEl.classList.add('has-items');
          popEl.innerHTML = `
            <div class="wb-mp-head"><span>✦ 后台会话实况（点击秒跳转）</span><span>${others.length} 个活跃</span></div>
            ${others.slice(0, 6).map((c, i) => `
              <button type="button" class="wb-mp-row" data-mpjump="${i}">
                <span class="wb-mp-name">${c.status === 'work' ? '⚙' : '💡'} ${esc(c.title)}</span>
                <span class="wb-muse-tag${c.status === 'done' ? ' done' : ''}">${c.status === 'work' ? '工作中' : '已完成'}</span>
              </button>
            `).join('')}
          `;
          popEl.querySelectorAll('[data-mpjump]').forEach((b) => {
            b.onclick = (e) => {
              e.stopPropagation();
              const item = others[Number(b.getAttribute('data-mpjump'))];
              if (item && item.el) { item.el.click(); wbToast(`✦ 已跳转至「${item.title}」`); }
            };
          });
        } else {
          popEl.classList.remove('has-items');
          popEl.innerHTML = '';
        }
      }
      updateAlchemyVial();
    }

    let realCtxCache = { key: '', at: 0, pending: false, data: null };

    function detectActiveConvInfo() {
      const uuidRe = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
      let convId = '';
      try {
        const hrefM = String(window.location.href || '').match(uuidRe);
        if (hrefM) convId = hrefM[0].toLowerCase();
      } catch {}

      let convTitle = '';
      try {
        const sb = document.querySelector('[data-testid="conversation-list-sidebar"]') || document.querySelector('.bg-sidebar');
        if (sb) {
          const active = sb.querySelector('[aria-current="page"], [aria-selected="true"], [data-active="true"], .bg-sidebar-accent');
          if (active) {
            if (!convId) {
              const attrs = [active.getAttribute('href'), active.getAttribute('data-conversation-id'), active.getAttribute('data-id'), active.id, active.closest && active.closest('a')?.getAttribute('href')];
              for (const a of attrs) {
                const m = String(a || '').match(uuidRe);
                if (m) { convId = m[0].toLowerCase(); break; }
              }
            }
            const t = String(active.innerText || active.textContent || '').split(/\r?\n/)[0].replace(/\s+/g, ' ').trim();
            if (t && t.length >= 2) convTitle = t.slice(0, 64);
          }
        }
        // Fallback: top header breadcrumb (e.g. "工作区 / GitHub 反重力主题与汉化插件")
        if (!convTitle) {
          const hdrs = document.querySelectorAll('header, [role="banner"], [class*="breadcrumb" i], [class*="header" i]');
          for (const h of hdrs) {
            if (h.closest && h.closest('#shaoou-wb-root, #shaoou-studio-host')) continue;
            const r = h.getBoundingClientRect();
            if (r.top > 72 || r.height > 64 || r.width < 120) continue;
            const raw = String(h.innerText || h.textContent || '').split(/\r?\n/)[0].trim();
            if (raw.includes('/')) {
              const seg = raw.split('/').pop().replace(/\s+/g, ' ').trim();
              if (seg && seg.length >= 2 && seg.length <= 64) { convTitle = seg; break; }
            }
          }
        }
      } catch {}
      if (!convTitle) convTitle = getCurrentConvTitle();

      let snippet = '';
      try {
        const mainArea = document.querySelector('main, [role="main"]');
        if (mainArea) {
          const blocks = mainArea.querySelectorAll('p, [class*="markdown" i], [class*="prose" i]');
          for (let i = blocks.length - 1; i >= 0; i--) {
            const b = blocks[i];
            if (b.closest && b.closest('textarea, [contenteditable="true"], #shaoou-wb-root')) continue;
            const s = String(b.innerText || b.textContent || '').replace(/\s+/g, ' ').trim();
            if (s.length >= 16) { snippet = s.slice(0, 32); break; }
          }
        }
      } catch {}
      return { convId, convTitle, snippet };
    }

    function refreshRealContextMetrics(force) {
      const info = detectActiveConvInfo();
      const key = `${info.convId}|${info.convTitle}`;
      const now = Date.now();
      const switched = key !== realCtxCache.key;
      if (switched) {
        // Clear stale data from previous conversation immediately on switch
        realCtxCache = { key, at: 0, pending: false, data: null };
      }
      if (!force && !switched && (realCtxCache.pending || (now - realCtxCache.at) < 3500)) return;
      realCtxCache.pending = true;
      realCtxCache.at = now;
      ipc.invoke('shaoou:wb-context-metrics', info).then((res) => {
        realCtxCache.pending = false;
        if (realCtxCache.key !== key) return; // stale response from an earlier conversation
        realCtxCache.at = Date.now();
        realCtxCache.data = (res && res.ok) ? res : null;
        renderAlchemyVialDisplay();
      }).catch(() => {
        realCtxCache.pending = false;
      });
    }

    // === Plan A: Dynamic Island Live Workflow Timeline State & Poller ===
    const TRACE_PIN_KEY = 'shaoou_wb_trace_pin_v1';
    let traceData = null;
    let traceOpen = false;
    let tracePinned = false;
    try { tracePinned = localStorage.getItem(TRACE_PIN_KEY) === '1'; } catch {}
    let traceDismissedTurnAt = 0;
    let traceAutoCloseTimer = null;
    let traceHovering = false;
    let traceFetchPending = false;
    let traceLastFetchAt = 0;
    let traceLastActionCount = 0;

    function setTracePanelOpen(open) {
      traceOpen = !!open;
      if (!shadow) return;
      const wrap = shadow.getElementById('wbHudWrap');
      const pop = shadow.getElementById('wbTracePop');
      if (wrap) wrap.classList.toggle('trace-open', traceOpen);
      if (pop) pop.classList.toggle('open', traceOpen);
    }

    function scheduleTraceAutoClose() {
      if (tracePinned || traceHovering || aiBusyNow) return;
      if (traceAutoCloseTimer) clearTimeout(traceAutoCloseTimer);
      traceAutoCloseTimer = setTimeout(() => {
        traceAutoCloseTimer = null;
        if (!tracePinned && !traceHovering && !aiBusyNow) setTracePanelOpen(false);
      }, 4800);
    }

    function toggleTracePanel(forceState) {
      const next = typeof forceState === 'boolean' ? forceState : !traceOpen;
      if (next) {
        if (traceAutoCloseTimer) { clearTimeout(traceAutoCloseTimer); traceAutoCloseTimer = null; }
        setTracePanelOpen(true);
        void fetchLiveTrace(false, true);
      } else {
        traceDismissedTurnAt = (traceData && traceData.turnStartedAt) || Date.now();
        setTracePanelOpen(false);
      }
    }

    function renderLiveTracePanel() {
      if (!shadow) return;
      const statEl = shadow.getElementById('wbTrStat');
      const pinEl = shadow.getElementById('bTrPin');
      const fillEl = shadow.getElementById('wbTrFill');
      const focusEl = shadow.getElementById('wbTrFocus');
      const stepsEl = shadow.getElementById('wbTrSteps');
      const listEl = shadow.getElementById('wbTrList');
      if (!statEl || !listEl) return;

      if (pinEl) {
        pinEl.classList.toggle('on', tracePinned);
        pinEl.textContent = tracePinned ? '📌 已常驻' : '📌 常驻';
      }

      if (!traceData || !traceData.ok) {
        statEl.className = 'wb-tr-stat' + (aiBusyNow ? ' run' : '');
        statEl.textContent = aiBusyNow ? '推演中…' : '待命';
        if (fillEl) fillEl.style.width = aiBusyNow ? '14%' : '0%';
        if (focusEl) focusEl.textContent = aiBusyNow ? '正在解析本轮上下文与任务规划…' : '发送消息后将实时展示本轮每一步操作';
        if (stepsEl) stepsEl.innerHTML = '';
        listEl.innerHTML = `<div class="wb-tr-empty">${aiBusyNow ? '◉ 少偶正在启动本轮推理，马上列出执行步骤…' : '发送消息后，这里将实时累加显示 AI 的每一步操作与耗时，绝不顶掉历史步骤 ♪'}</div>`;
        return;
      }

      const running = aiBusyNow || !!traceData.isRunning;
      const elapsedStr = `${(traceData.turnElapsedSec || 0).toFixed(1)}s`;
      statEl.className = 'wb-tr-stat' + (running ? ' run' : '');
      if (traceData.totalSteps > 0) {
        statEl.textContent = running
          ? `进度 ${traceData.doneSteps}/${traceData.totalSteps} 步 · ${elapsedStr}`
          : `✓ 完成 ${traceData.doneSteps}/${traceData.totalSteps} 步 · ${elapsedStr}`;
      } else {
        statEl.textContent = running
          ? `进行中 · ${traceData.totalActions || 0} 步 · ${elapsedStr}`
          : `✓ 本轮 ${traceData.totalActions || 0} 步 · ${elapsedStr}`;
      }

      if (fillEl) fillEl.style.width = `${Math.max(running ? 10 : 0, Math.min(100, traceData.progressPct || 0))}%`;
      if (focusEl) {
        const line = traceData.focus
          ? `当前阶段：${traceData.focus}`
          : (traceData.lastThinking ? `思考脉络：${traceData.lastThinking}` : (traceData.userAskPreview ? `本轮指令：${traceData.userAskPreview}` : '实时工作流追踪中'));
        focusEl.textContent = line;
      }
      if (stepsEl) {
        const stList = Array.isArray(traceData.steps) ? traceData.steps : [];
        stepsEl.innerHTML = stList.map((s) => {
          const ico = s.status === 'done' ? '✓' : (s.status === 'in_progress' ? '◉' : (s.status === 'failed' ? '✗' : '○'));
          return `<span class="wb-tr-step ${esc(s.status)}" title="${esc(s.title)}">${ico} ${esc(s.title)}</span>`;
        }).join('');
      }

      const acts = Array.isArray(traceData.actions) ? traceData.actions : [];
      if (!acts.length) {
        listEl.innerHTML = `<div class="wb-tr-empty">${running ? '◉ 正在思考规划，暂无工具调用…' : '本轮为纯文本直接回复，未调用外部工具 ♪'}</div>`;
      } else {
        const nearBottom = (listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight) < 42;
        listEl.innerHTML = acts.map((a) => {
          const stCls = a.status === 'running' ? 'running' : (a.status === 'warn' ? 'warn' : 'done');
          const dot = stCls === 'running' ? '◉' : (stCls === 'warn' ? '!' : '✓');
          const durTxt = stCls === 'running' ? `${a.durationSec.toFixed(1)}s…` : `${a.durationSec.toFixed(1)}s`;
          return `
            <div class="wb-tr-row ${stCls}" title="${esc(`${a.verb}：${a.label}`)}">
              <span class="wb-tr-dot ${stCls}">${dot}</span>
              <span class="wb-tr-time">${esc(a.time || '--:--:--')}</span>
              <span class="wb-tr-dur">${esc(durTxt)}</span>
              <span class="wb-tr-desc">${esc(a.icon)} <b>${esc(a.verb)}</b>${esc(a.label)}</span>
            </div>
          `;
        }).join('');
        if (nearBottom || acts.length > traceLastActionCount) {
          listEl.scrollTop = listEl.scrollHeight;
        }
        traceLastActionCount = acts.length;
      }
    }

    async function fetchLiveTrace(autoOpenIfBusy, force) {
      const now = Date.now();
      if (traceFetchPending) return;
      if (!force && (now - traceLastFetchAt) < 900) return;
      traceFetchPending = true;
      traceLastFetchAt = now;
      try {
        const info = detectActiveConvInfo();
        const res = await ipc.invoke('shaoou:wb-live-trace', info);
        if (res && res.ok) {
          traceData = res;
          if (autoOpenIfBusy && (aiBusyNow || res.isRunning)) {
            if (traceDismissedTurnAt !== res.turnStartedAt) {
              if (traceAutoCloseTimer) { clearTimeout(traceAutoCloseTimer); traceAutoCloseTimer = null; }
              setTracePanelOpen(true);
            }
          }
        }
      } catch {} finally {
        traceFetchPending = false;
        renderLiveTracePanel();
        updateHud();
      }
    }

    function computeContextMetrics() {
      // Priority 1: Authoritative real token counts read from Antigravity's transcript.jsonl for THIS conversation
      const real = realCtxCache.data;
      if (real && real.ok && typeof real.estTokensK === 'number') {
        return {
          estTokensK: real.estTokensK,
          limitK: real.limitK || 512,
          pct: real.pct,
          turns: real.stepCount || 0,
          cacheReadK: real.cacheReadK || 0,
          cacheHitPct: real.cacheHitPct || 0,
          lastTurnAt: real.lastTurnAt || 0,
          justCompacted: Boolean(real.justCompacted),
          isReal: true,
        };
      }
      // Priority 2: Broad DOM fallback (works even before transcript.jsonl flushes on a brand-new chat)
      let chars = 0;
      let turns = 0;
      document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble').forEach((n) => {
        turns++;
        chars += (n.textContent || '').length;
      });
      document.querySelectorAll('[data-testid="planner-response-text"]').forEach((n) => {
        chars += (n.textContent || '').length;
      });
      if (chars === 0) {
        const mainArea = document.querySelector('main, [role="main"]');
        if (mainArea) {
          const cloneLen = (mainArea.innerText || '').length;
          const comp = getComposerEditor();
          const compLen = comp && comp.card ? (comp.card.innerText || '').length : 0;
          chars = Math.max(0, cloneLen - compLen - 160);
        }
      }
      if (chars < 80) {
        return { estTokensK: 0, limitK: 512, pct: 0, turns: 0, cacheReadK: 0, cacheHitPct: 0, lastTurnAt: 0, justCompacted: false, isReal: false };
      }
      const estTokensK = Math.max(2, Math.round((chars * 0.72) / 1000) + 8);
      const pct = Math.min(98, Math.max(1, Math.round((estTokensK / 512) * 100)));
      return { estTokensK, limitK: 512, pct, turns, cacheReadK: 0, cacheHitPct: 0, lastTurnAt: 0, justCompacted: false, isReal: false };
    }

    function getCacheWarmthInfo(metrics) {
      const refTs = (metrics && metrics.lastTurnAt > 0) ? metrics.lastTurnAt : lastCacheWarmAt;
      const elapsed = Math.max(0, Date.now() - refTs);
      const remMs = Math.max(0, CACHE_TTL_MS - elapsed);
      const remSec = Math.ceil(remMs / 1000);
      const mm = Math.floor(remSec / 60);
      const ss = String(remSec % 60).padStart(2, '0');
      const hitTag = (metrics && metrics.cacheHitPct > 0) ? ` · 命中 ${metrics.cacheHitPct}%` : '';
      if (aiBusyNow) return { state: 'hot', badge: '⚡推演', text: `⚡ 霜月推演中 · 缓存活跃${hitTag}` };
      if (metrics && metrics.estTokensK === 0) return { state: 'cold', badge: '', text: '✦ 全新会话 · 准备就绪' };
      if (remSec <= 0) return { state: 'cold', badge: '', text: `❄ 缓存已冷却${hitTag}（下轮将重新预热）` };
      if (remSec <= 75) return { state: 'warn', badge: `⏳${mm}:${ss}`, text: `⏳ 缓存即将冷却 · 剩 ${mm}:${ss}${hitTag}` };
      return { state: 'hot', badge: `⚡${mm}m`, text: `⚡ 缓存热命中 · 剩 ${mm}:${ss}${hitTag}` };
    }

    function renderAlchemyVialDisplay() {
      const m = computeContextMetrics();
      const liq = shadow && shadow.getElementById('wbTubeLiq');
      const big = shadow && shadow.getElementById('wbVialBig');
      const sub = shadow && shadow.getElementById('wbVialSub');
      const cEl = shadow && shadow.getElementById('wbVialCache');
      const cw = getCacheWarmthInfo(m);
      if (liq) {
        liq.style.height = `${m.pct === 0 ? 6 : Math.max(12, m.pct)}%`;
        liq.style.background = m.pct > 75
          ? 'linear-gradient(180deg, #FBBF24 0%, #EE82AB 55%, #DC2626 100%)'
          : m.pct > 45
            ? 'linear-gradient(180deg, #8FD9F7 0%, #EE82AB 65%, #C94D60 100%)'
            : 'linear-gradient(180deg, #AEE8FF 0%, #76B8FA 55%, #EE82AB 100%)';
      }
      if (big) big.textContent = m.estTokensK > 0 ? `${m.estTokensK}K` : '0K';
      if (sub) {
        if (m.estTokensK === 0) {
          sub.textContent = '全新对话尚未产生上下文占用，思维清澈。';
        } else if (m.justCompacted) {
          sub.textContent = `刚刚完成上下文压缩（当前约 ${m.estTokensK}K / ${m.limitK}K），霜月魔药已恢复清澈。`;
        } else if (m.isReal) {
          const advice = m.pct >= 70 ? '水位偏高，建议点击下方压缩上下文！' : (m.pct >= 45 ? '上下文渐丰，可随时按需压缩' : '霜月魔药水位平稳');
          sub.textContent = `实时占用 ${m.estTokensK}K / ${m.limitK}K（${m.pct}%），${advice}`;
        } else {
          sub.textContent = `当前估算约 ${m.estTokensK}K / ${m.limitK}K（${m.pct}%），${m.pct > 65 ? '建议释放压缩上下文' : '霜月魔药水位平稳'}。`;
        }
      }
      if (cEl) {
        cEl.textContent = cw.text;
        cEl.className = `wb-vial-cache${cw.state === 'warn' ? ' warn' : cw.state === 'cold' ? ' cold' : ''}`;
      }
      const ringPct = document.getElementById('soCtxRingPct');
      if (ringPct) ringPct.textContent = cw.badge ? `${m.pct}% ${cw.badge}` : `${m.pct}%`;
    }

    function formatCountdownShort(targetMs) {
      if (!targetMs || !Number.isFinite(targetMs)) return '';
      const diff = targetMs - Date.now();
      if (diff <= 0) return '已到点重置';
      const totalMin = Math.ceil(diff / 60000);
      const days = Math.floor(totalMin / 1440);
      const hrs = Math.floor((totalMin % 1440) / 60);
      const mins = totalMin % 60;
      if (days > 0) return `${days}天 ${hrs}h`;
      if (hrs > 0) return `${hrs}h ${mins}m`;
      return `${mins}m`;
    }

    function parseDurationToMs(txt) {
      if (!txt) return 0;
      let ms = 0;
      const d = txt.match(/(\d+(?:\.\d+)?)\s*(?:d|day|days|天)/i);
      const h = txt.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours|小时)/i);
      const m = txt.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes|分|分钟)/i);
      if (d) ms += parseFloat(d[1]) * 86400000;
      if (h) ms += parseFloat(h[1]) * 3600000;
      if (m) ms += parseFloat(m[1]) * 60000;
      return ms;
    }

    function scrapeNativeUsageFromDom() {
      try {
        const host = document.querySelector('[data-testid*="settings"], [role="dialog"], main');
        if (!host) return null;
        const text = String(host.innerText || '');
        if (!/(5[\s-]?hour|5\s*小时|weekly|每周|quota|额度|usage|用量)/i.test(text)) return null;
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        let fiveHourPct = null, fiveHourResetAt = 0, weeklyPct = null, weeklyResetAt = 0;
        const now = Date.now();
        for (let i = 0; i < lines.length; i++) {
          const chunk = `${lines[i]} ${lines[i + 1] || ''} ${lines[i + 2] || ''}`;
          if (fiveHourPct === null && /(5[\s-]?hour|5\s*小时|rolling|滚动)/i.test(lines[i])) {
            const mp = chunk.match(/(\d{1,3})\s*%/);
            if (mp) {
              const rawP = Math.max(0, Math.min(100, parseInt(mp[1], 10)));
              fiveHourPct = /used|已用/i.test(chunk) ? (100 - rawP) : rawP;
            }
            const ms = parseDurationToMs(chunk);
            if (ms > 0 && ms <= 6 * 3600000) fiveHourResetAt = now + ms;
          }
          if (weeklyPct === null && /(weekly|每周|周额度|7[\s-]?day)/i.test(lines[i])) {
            const mp = chunk.match(/(\d{1,3})\s*%/);
            if (mp) {
              const rawP = Math.max(0, Math.min(100, parseInt(mp[1], 10)));
              weeklyPct = /used|已用/i.test(chunk) ? (100 - rawP) : rawP;
            }
            const ms = parseDurationToMs(chunk);
            if (ms > 0 && ms <= 8 * 86400000) weeklyResetAt = now + ms;
          }
        }
        if (fiveHourPct === null && weeklyPct === null) return null;
        return { fiveHourPct, fiveHourResetAt, weeklyPct, weeklyResetAt, syncedAt: now, source: 'native_dom' };
      } catch {
        return null;
      }
    }

    function applyQuotaSnapshotWithResetDetect(incoming) {
      if (!incoming) return;
      const now = Date.now();
      const prev = (wbState && wbState.quotaSnapshot) || {};
      let alertMsg = prev.lastResetAlert || '';
      if (typeof prev.fiveHourPct === 'number' && typeof incoming.fiveHourPct === 'number'
        && incoming.fiveHourPct - prev.fiveHourPct >= 15
        && prev.fiveHourResetAt && now < prev.fiveHourResetAt - 600000) {
        alertMsg = `✦ 检测到 5h 额度提前重置（${prev.fiveHourPct}% → ${incoming.fiveHourPct}%）`;
        wbToast(alertMsg);
      } else if (typeof prev.weeklyPct === 'number' && typeof incoming.weeklyPct === 'number'
        && incoming.weeklyPct - prev.weeklyPct >= 15
        && prev.weeklyResetAt && now < prev.weeklyResetAt - 3600000) {
        alertMsg = `✦ 检测到周额度提前重置（${prev.weeklyPct}% → ${incoming.weeklyPct}%）`;
        wbToast(alertMsg);
      }
      const merged = {
        fiveHourPct: incoming.fiveHourPct !== null && incoming.fiveHourPct !== undefined ? incoming.fiveHourPct : prev.fiveHourPct,
        fiveHourResetAt: incoming.fiveHourResetAt || prev.fiveHourResetAt || 0,
        weeklyPct: incoming.weeklyPct !== null && incoming.weeklyPct !== undefined ? incoming.weeklyPct : prev.weeklyPct,
        weeklyResetAt: incoming.weeklyResetAt || prev.weeklyResetAt || 0,
        syncedAt: incoming.syncedAt || now,
        source: incoming.source || 'native_dom',
        lastResetAlert: alertMsg,
      };
      if (merged.fiveHourPct !== prev.fiveHourPct || merged.weeklyPct !== prev.weeklyPct || Math.abs((merged.syncedAt || 0) - (prev.syncedAt || 0)) > 15000) {
        void saveStatePatch({ quotaSnapshot: merged });
      }
    }

    function triggerNativeUsageSync() {
      const hit = scrapeNativeUsageFromDom();
      if (hit) {
        applyQuotaSnapshotWithResetDetect(hit);
        renderQuotaMonitor();
        wbToast('✦ 已同步当前页官方额度数据');
        return;
      }
      const settingsBtn = Array.from(document.querySelectorAll('button, a, [role="button"]')).find((el) => {
        const t = String(el.innerText || el.getAttribute('aria-label') || '').trim();
        return /^(设置|Settings|Models & Usage|View Usage)$/i.test(t);
      });
      if (settingsBtn) {
        settingsBtn.click();
        wbToast('已打开设置页，切到「Models & Usage」后额度仪将自动抓取同步 ♪');
        setTimeout(() => {
          const after = scrapeNativeUsageFromDom();
          if (after) { applyQuotaSnapshotWithResetDetect(after); renderQuotaMonitor(); }
        }, 900);
      } else {
        quotaCalibOpen = true;
        const box = shadow && shadow.getElementById('wbQuotaCalibBox');
        if (box) box.classList.add('open');
        wbToast('可点设置 → Models & Usage 自动抓取，或直接在此手动校准');
      }
    }

    async function refreshQuotaTelemetry(force) {
      const now = Date.now();
      if (!force && quotaRollingCache.data && (now - quotaRollingCache.ts) < 35000) return;
      try {
        const res = await ipc.invoke('shaoou:wb-quota-stats', { force: Boolean(force) });
        if (res && res.ok) {
          quotaRollingCache = { ts: Date.now(), data: res.rolling };
          if (res.snapshot && !wbState.quotaSnapshot) wbState.quotaSnapshot = res.snapshot;
          renderQuotaMonitor();
        }
      } catch {}
    }

    function renderQuotaMonitor() {
      const snap = (wbState && wbState.quotaSnapshot) || {};
      const roll = quotaRollingCache.data;
      const now = Date.now();

      const has5h = typeof snap.fiveHourPct === 'number';
      const hasWk = typeof snap.weeklyPct === 'number';
      const expired5h = Boolean(snap.fiveHourResetAt && now >= snap.fiveHourResetAt);
      const expiredWk = Boolean(snap.weeklyResetAt && now >= snap.weeklyResetAt);

      const q5Val = shadow && shadow.getElementById('wbQ5hVal');
      const q5Bar = shadow && shadow.getElementById('wbQ5hBar');
      const q5Sub = shadow && shadow.getElementById('wbQ5hSub');
      const qwVal = shadow && shadow.getElementById('wbQWkVal');
      const qwBar = shadow && shadow.getElementById('wbQWkBar');
      const qwSub = shadow && shadow.getElementById('wbQWkSub');
      const qAlert = shadow && shadow.getElementById('wbQuotaAlert');

      const w5Turns = roll && roll.win5h ? roll.win5h.turns : 0;
      const w7Turns = roll && roll.win7d ? roll.win7d.turns : 0;
      const free5hStr = (roll && roll.win5h && roll.win5h.nextSlotFreeAt) ? formatCountdownShort(roll.win5h.nextSlotFreeAt) : '';
      const reset5hStr = snap.fiveHourResetAt ? formatCountdownShort(snap.fiveHourResetAt) : '';
      const resetWkStr = snap.weeklyResetAt ? formatCountdownShort(snap.weeklyResetAt) : '';

      if (q5Val) {
        q5Val.textContent = has5h
          ? (expired5h ? '已到点重置 · 待同步' : `剩余 ${snap.fiveHourPct}%${reset5hStr ? ` · ${reset5hStr}` : ''}`)
          : `近 5h · ${w5Turns} 轮`;
      }
      if (q5Bar) {
        const pct = has5h ? (expired5h ? 100 : snap.fiveHourPct) : Math.max(8, 100 - Math.min(92, w5Turns * 2));
        q5Bar.style.width = `${pct}%`;
        q5Bar.classList.toggle('warn', has5h && !expired5h && snap.fiveHourPct <= 25);
      }
      if (q5Sub) {
        q5Sub.textContent = `本地近 5h：${w5Turns} 轮 / ${(roll && roll.win5h ? roll.win5h.modelCalls : 0)} 次调用${free5hStr ? ` · 最早窗口 ${free5hStr} 后释放` : ''}`;
      }

      if (qwVal) {
        qwVal.textContent = hasWk
          ? (expiredWk ? '已到点重置 · 待同步' : `剩余 ${snap.weeklyPct}%${resetWkStr ? ` · ${resetWkStr}` : ''}`)
          : `近 7 天 · ${w7Turns} 轮`;
      }
      if (qwBar) {
        const pct = hasWk ? (expiredWk ? 100 : snap.weeklyPct) : Math.max(10, 100 - Math.min(90, Math.round(w7Turns / 2)));
        qwBar.style.width = `${pct}%`;
        qwBar.classList.toggle('warn', hasWk && !expiredWk && snap.weeklyPct <= 20);
      }
      if (qwSub) {
        qwSub.textContent = `近 7 天：${w7Turns} 轮（今日 ${roll ? roll.todayTurns : 0} 轮 · 缓存省流 ${(roll && roll.win7d ? roll.win7d.cacheReadK : 0)}K）`;
      }

      if (qAlert) {
        const msg = expired5h
          ? '✦ 5 小时额度已到达预定重置时间，点「↻ 同步」确认最新余额'
          : (snap.lastResetAlert || '');
        if (msg) { qAlert.style.display = 'block'; qAlert.textContent = msg; }
        else { qAlert.style.display = 'none'; }
      }

      const qPill = document.getElementById('soQuotaPillTxt');
      if (qPill) {
        if (has5h) {
          qPill.textContent = expired5h ? '5h 已重置' : `5h ${snap.fiveHourPct}%${hasWk ? ` · 周 ${snap.weeklyPct}%` : ''}`;
        } else {
          qPill.textContent = `5h·${w5Turns}轮`;
        }
      }
    }

    function updateAlchemyVial(forceReal) {
      refreshRealContextMetrics(Boolean(forceReal));
      void refreshQuotaTelemetry(Boolean(forceReal));
      renderAlchemyVialDisplay();
      renderQuotaMonitor();
    }

    function positionAlchemyVial(anchorEl) {
      const pop = shadow && shadow.getElementById('wbVialPop');
      const arrow = shadow && shadow.getElementById('wbVialArrow');
      if (!pop) return;
      const btn = (anchorEl && anchorEl.getBoundingClientRect) ? anchorEl : document.querySelector('.so-ctx-ring-btn');
      const popW = 306;
      if (btn) {
        const r = btn.getBoundingClientRect();
        const centerX = r.left + r.width / 2;
        const left = Math.max(12, Math.min(window.innerWidth - popW - 12, Math.round(centerX - popW / 2)));
        const bottom = Math.max(58, Math.min(window.innerHeight - 240, Math.round(window.innerHeight - r.top + 13)));
        pop.style.left = `${left}px`;
        pop.style.right = 'auto';
        pop.style.bottom = `${bottom}px`;
        if (arrow) {
          const arrowX = Math.max(22, Math.min(popW - 22, Math.round(centerX - left)));
          arrow.style.left = `${arrowX}px`;
        }
      }
    }

    function toggleAlchemyVial(anchorEl) {
      updateAlchemyVial(true);
      const pop = shadow && shadow.getElementById('wbVialPop');
      if (!pop) return;
      const willOpen = !pop.classList.contains('open');
      if (willOpen) {
        positionAlchemyVial(anchorEl);
        pop.classList.add('open');
      } else {
        pop.classList.remove('open');
      }
    }

    function updateDrawerChrome() {
      if (!shadow) return;
      const dr = shadow.getElementById('wbDrawer');
      if (dr) {
        dr.classList.toggle('open', drawerOpen);
        dr.classList.toggle('pinned', !!wbState.dockPinned);
      }
      const pinBtn = shadow.getElementById('bPinDock');
      if (pinBtn) {
        pinBtn.classList.toggle('on', !!wbState.dockPinned);
        pinBtn.innerHTML = `${ICONS.pin} ${wbState.dockPinned ? '已钉住' : '钉住'}`;
      }
      const detachedSet = new Set(wbState.sidebarDetached || []);
      shadow.querySelectorAll('[data-dtab]').forEach((b) => {
        const tid = b.getAttribute('data-dtab');
        b.style.display = detachedSet.has(`tab:${tid}`) ? 'none' : '';
        b.classList.toggle('active', tid === activeTab);
      });
    }

    // === Super Command Palette (Partial List Update — Zero IME Break!) ===
    function getPaletteCommands() {
      const cmds = [
        { k: '通知 中心 弹窗 notification', icon: ICONS.prism, title: '打开霜月星讯 · 通知中心', run: () => toggleNotifPanel(true) },
        { k: '测试 桌面 通知 windows toast', icon: ICONS.prism, title: '发送一条 Windows 系统桌面通知测试', run: () => void pushShaoOuNotification({ kind: 'done', convTitle: getCurrentConvTitle(), body: 'Windows 系统桌面通知测试成功！点击弹窗可自动切回当前会话 ♪', forceOs: true }) },
        { k: '免打扰 通知 dnd mute', icon: ICONS.prism, title: notifDnd ? '关闭通知免打扰 (恢复弹窗)' : '开启通知免打扰 (DND)', run: () => toggleNotifyDnd() },
        { k: '音效 试听 八音盒 acoustic audio', icon: ICONS.prism, title: '试听霜月奇械八音盒音效', run: () => { if (window.__shaoOuPlayFx) window.__shaoOuPlayFx('musicbox', true); wbToast('♪ 霜月八音盒已响起'); } },
        { k: '导出 皮肤包 theme pack export', icon: ICONS.prism, title: '导出当前角色皮肤包 (theme-pack.json)', run: async () => { const r = await ipc.invoke('shaoou:export-theme-pack'); if (r && r.ok) wbToast(`📦 已导出至 ${r.dir}`); } },
        { k: '导入 皮肤包 theme pack import', icon: ICONS.prism, title: '导入自定义角色皮肤包 (theme-pack.json)', run: async () => { const r = await ipc.invoke('shaoou:import-theme-pack'); if (r && r.ok) wbToast(`📥 已热切换至「${r.name}」`); } },
        { k: '模型 切换 model picker', icon: ICONS.prism, title: '展开原生模型选择器', run: () => openNativeModelPicker() },
        { k: '思考 档位 轻 low effort', icon: ICONS.prism, title: '切换思考档位：轻 (Low / 低)', run: () => void switchReasoningEffort('low') },
        { k: '思考 档位 均 medium effort', icon: ICONS.prism, title: '切换思考档位：均 (Medium / 中)', run: () => void switchReasoningEffort('medium') },
        { k: '思考 档位 深 high effort', icon: ICONS.prism, title: '切换思考档位：深 (High / 高)', run: () => void switchReasoningEffort('high') },
        { k: '思考 档位 极 xhigh effort', icon: ICONS.prism, title: '切换思考档位：极 (XHigh / 极高)', run: () => void switchReasoningEffort('xhigh') },
        { k: '文件 工作区 files studio', icon: ICONS.files, title: '工作区文件树 (HanaAgent 工作室)', run: () => openTab('files') },
        { k: '白板 便签 草稿 chalkboard notes', icon: ICONS.board, title: '打开小黑板便签 (Chalkboard)', run: () => openTab('board') },
        { k: '小花 hana 技能 角色 skills', icon: ICONS.hana, title: '浏览本地 HanaAgent / 小花技能库', run: () => openTab('hana') },
        { k: '角色 记忆 规则 persona memory rules', icon: ICONS.brain, title: '角色卡 / 双层长期记忆 / Rules', run: () => openTab('brain') },
        { k: '插件 组装舱 市场 民间 vault plugins', icon: ICONS.prism, title: '打开奇械组装舱（官方市场 / 内置 / 民间插件）', run: () => openTab('vault') },
        { k: 'git diff 审查 提交 worktree', icon: ICONS.git, title: 'Git 审查台 & Worktree (Codex)', run: () => openTab('git') },
        { k: 'quest 规格 任务 待办 wiki', icon: ICONS.quest, title: 'Quest 规格任务 & 待办 & Repo Wiki', run: () => openTab('quest') },
        { k: '终端 命令 模板 terminal', icon: ICONS.term, title: '快捷终端 & Prompt 模板库', run: () => openTab('term') },
        { k: '目录 导航 导出 markdown', icon: ICONS.chat, title: '长对话目录跳转 & Markdown 导出', run: () => openTab('chat') },
        { k: '钉住 右侧 pin dock', icon: ICONS.pin, title: wbState.dockPinned ? '取消钉住右侧工作台' : '钉住右侧工作台（不挡对话）', run: () => void saveState({ dockPinned: !wbState.dockPinned }, false) },
        ...(wbState.enableBuiltInMemory === true ? [{ k: '记忆 开关 memory', icon: ICONS.brain, title: wbState.memoryEnabled ? '关闭长期记忆' : '开启长期记忆', run: () => void saveState({ memoryEnabled: !wbState.memoryEnabled }) }] : []),
        { k: '换壁纸 每日 refresh wallpaper', icon: ICONS.prism, title: '立即抓取 5 张全新纯少偶壁纸', run: async () => {
          wbToast('正在抓取 5 张全新纯少偶壁纸...');
          const r = await ipc.invoke('shaoou:refresh-daily-slides');
          wbToast(r && r.ok ? '已换上全新壁纸！' : '抓取未完成');
        } },
        { k: '导出 对话 export markdown', icon: ICONS.chat, title: '一键导出当前对话为 Markdown', run: async () => {
          const md = buildConversationMarkdown();
          const r = await ipc.invoke('shaoou:wb-export-md', { content: md });
          wbToast(r && r.ok ? `已导出至 ${r.filePath}` : (r && r.error || '导出失败'));
        } },
        { k: 'plan 规划', icon: ICONS.quest, title: '插入 /plan 深度规划', run: () => injectToComposer('/plan ', false) },
        { k: 'boost 深度', icon: ICONS.prism, title: '插入 /boost 深度思考', run: () => injectToComposer('/boost ', false) },
        { k: 'compact 压缩', icon: ICONS.term, title: '执行 /compact 压缩上下文', run: () => triggerNativeCompact() },
      ];
      if (wbState.enableBuiltInPersonas === true) {
        for (const p of (wbState.personas || [])) {
          cmds.push({
            k: `角色 切换 persona ${p.name} ${p.id}`,
            icon: p.icon || '🎭',
            title: `切换角色：${p.name}`,
            run: () => { void saveState({ activePersona: p.id }); wbToast(`已切换角色：${p.name}`); },
          });
        }
      }
      for (const s of (hanaData.skills || [])) {
        cmds.push({
          k: `小花 技能 hana skill ${s.id} ${s.desc}`,
          icon: '🌸',
          title: `调用小花技能：${s.id}`,
          run: () => invokeHanaSkill(s),
        });
      }
      const q = cmdQuery.trim().toLowerCase();
      return q ? cmds.filter((c) => (c.title + ' ' + c.k).toLowerCase().includes(q)) : cmds;
    }

    function updateCmdListOnly() {
      const list = shadow && shadow.getElementById('wbCmdList');
      if (!list) return;
      const cmds = getPaletteCommands();
      list.innerHTML = cmds.map((c, i) => `<button class="wb-cmd-item" data-cidx="${i}"><span>${c.icon}</span><span>${esc(c.title)}</span></button>`).join('')
        || '<div class="wb-empty">无匹配命令</div>';
      list.querySelectorAll('[data-cidx]').forEach((b) => {
        b.onclick = () => {
          const item = cmds[Number(b.getAttribute('data-cidx'))];
          closeCmdPalette();
          if (item && item.run) item.run();
        };
      });
    }

    function openCmdPalette() {
      cmdOpen = true;
      cmdQuery = '';
      if (!hanaData.loaded) void loadHanaData().then(() => { if (cmdOpen) updateCmdListOnly(); });
      const mask = shadow.getElementById('cmdMask');
      const inp = shadow.getElementById('iCmdQ');
      if (mask) mask.classList.add('open');
      if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 20); }
      updateCmdListOnly();
    }

    function closeCmdPalette() {
      cmdOpen = false;
      const mask = shadow && shadow.getElementById('cmdMask');
      if (mask) mask.classList.remove('open');
    }

    // === Helpers for Chat Analysis ===
    function collectOutline() {
      const bubbles = Array.from(document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble'));
      return bubbles.map((el, i) => ({
        idx: i + 1,
        text: String(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48) || `第 ${i + 1} 轮提问`,
        el,
      }));
    }

    function collectCodeBlocks() {
      const pres = Array.from(document.querySelectorAll('[data-testid="planner-response-text"] pre, .prose pre'));
      return pres.map((el, i) => {
        const code = String(el.innerText || el.textContent || '').trim();
        return { idx: i + 1, preview: code.split(/\r?\n/)[0].slice(0, 42) || `代码块 #${i + 1}`, code, el };
      });
    }

    function collectSessionFiles() {
      const found = new Map();
      const links = Array.from(document.querySelectorAll('[data-testid="planner-response-text"] a[href^="file:///"], .prose a[href^="file:///"]'));
      for (const a of links) {
        const href = decodeURIComponent(a.getAttribute('href') || '').replace(/^file:\/\/\//i, '').replace(/#.*$/, '');
        if (href && !found.has(href)) found.set(href, { name: a.textContent.trim() || href.split(/[\\/]/).pop(), full: href });
      }
      return Array.from(found.values());
    }

    function buildConversationMarkdown() {
      const steps = Array.from(document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble, [data-testid="planner-response-text"]'));
      if (steps.length === 0) return '';
      const out = [`# 少偶工作台 · 对话归档`, '', `> 导出时间：${new Date().toLocaleString('zh-CN')}`, ''];
      let turn = 0;
      for (const el of steps) {
        const isUser = el.matches('[data-testid="user-message-bubble"], .agy-user-bubble');
        const txt = String(el.innerText || el.textContent || '').trim();
        if (!txt) continue;
        if (isUser) { turn++; out.push(`## 🧑 第 ${turn} 轮提问`, '', txt, ''); }
        else { out.push(`### ✦ AI 回复`, '', txt, ''); }
      }
      return out.join('\n');
    }

    function renderDiffHtml(raw) {
      return String(raw || '').split(/\r?\n/).slice(0, 450).map((line) => {
        const safe = esc(line);
        if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('@@')) return `<div class="d-hunk">${safe}</div>`;
        if (line.startsWith('+')) return `<div class="d-add">${safe}</div>`;
        if (line.startsWith('-')) return `<div class="d-del">${safe}</div>`;
        return `<div class="d-ctx">${safe}</div>`;
      }).join('');
    }

    async function invokeHanaSkill(skill) {
      if (!skill) return;
      const prompt = `请先读取我本地 HanaAgent/小花技能文件 \`${skill.path}\`（技能名：${skill.id}），严格按其中的流程与规范来协助我完成接下来的任务。请先简短确认你已载入该技能。`;
      if (injectToComposer(prompt, true)) {
        wbToast(`🌸 已派发调用小花技能：${skill.id}`);
        if (!wbState.dockPinned) closeDrawer();
      }
    }

    // === Partial Tree Renderer (Zero Search Input Focus Loss!) ===
    function buildExpandableTreeHtml(dirPath, depth) {
      const children = fsDirCache.get(dirPath);
      if (!children) return '';
      return children.map((it) => {
        const isExp = it.isDir && fsExpanded.has(it.full);
        const row = `
          <div class="wb-row" style="padding-left:${8 + depth * 14}px;">
            <span class="wb-row-main" data-path="${esc(it.full)}" data-isdir="${it.isDir ? '1' : '0'}" title="${esc(it.full)}">
              ${it.isDir ? (isExp ? '▾ 📁' : '▸ 📁') : '📄'} ${esc(it.name)}
            </span>
            <span class="wb-row-acts">
              <button class="wb-mini" data-cite-p="${esc(it.full)}" title="插入路径到输入框">@引用</button>
              <button class="wb-mini" data-open-p="${esc(it.full)}" title="系统打开">↗</button>
            </span>
          </div>
        `;
        return isExp ? row + buildExpandableTreeHtml(it.full, depth + 1) : row;
      }).join('');
    }

    function updateFilesListOnly() {
      const wrap = shadow && shadow.getElementById('wbFsRows');
      if (!wrap) return;
      if (filesSubTab === 'session') {
        const sFiles = collectSessionFiles();
        wrap.innerHTML = sFiles.length === 0
          ? '<div class="wb-empty">当前对话中暂无引用的本地文件链接</div>'
          : sFiles.map((f) => `
              <div class="wb-row">
                <span class="wb-row-main" data-path="${esc(f.full)}" data-isdir="0" title="${esc(f.full)}">📄 ${esc(f.name)}</span>
                <span class="wb-row-acts">
                  <button class="wb-mini" data-cite-p="${esc(f.full)}">@引用</button>
                  <button class="wb-mini" data-open-p="${esc(f.full)}">↗</button>
                </span>
              </div>
            `).join('');
      } else if (fsQuery.trim()) {
        wrap.innerHTML = fsSearchResults.length === 0
          ? '<div class="wb-empty">未找到匹配文件</div>'
          : fsSearchResults.map((it) => `
              <div class="wb-row">
                <span class="wb-row-main" data-path="${esc(it.full)}" data-isdir="${it.isDir ? '1' : '0'}" title="${esc(it.full)}">${it.isDir ? '📁' : '📄'} ${esc(it.rel)}</span>
                <span class="wb-row-acts">
                  <button class="wb-mini" data-cite-p="${esc(it.full)}">@引用</button>
                  <button class="wb-mini" data-open-p="${esc(it.full)}">↗</button>
                </span>
              </div>
            `).join('');
      } else {
        wrap.innerHTML = buildExpandableTreeHtml(wbState.workspaceDir, 0) || '<div class="wb-empty">正在读取工作室目录…</div>';
      }

      wrap.querySelectorAll('[data-path]').forEach((el) => {
        el.onclick = async () => {
          const full = el.getAttribute('data-path');
          const isDir = el.getAttribute('data-isdir') === '1';
          if (isDir) {
            if (fsExpanded.has(full)) {
              fsExpanded.delete(full);
              updateFilesListOnly();
            } else {
              fsExpanded.add(full);
              if (!fsDirCache.has(full)) await loadDirChildren(full);
              updateFilesListOnly();
            }
          } else {
            const r = await ipc.invoke('shaoou:wb-fs-read', full);
            if (r && r.ok) { fsPreview = { name: full.split(/[\\/]/).pop(), full, content: r.content }; renderTabContent(); }
            else wbToast(r && r.error || '无法预览该文件');
          }
        };
      });
      wrap.querySelectorAll('[data-cite-p]').forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const full = b.getAttribute('data-cite-p');
          if (full && injectToComposer(full, false)) wbToast(`已插入 @引用：${full.split(/[\\/]/).pop()}`);
        };
      });
      wrap.querySelectorAll('[data-open-p]').forEach((b) => {
        b.onclick = (e) => { e.stopPropagation(); void ipc.invoke('shaoou:wb-fs-open', b.getAttribute('data-open-p')); };
      });
    }

    function updateHanaSkillsOnly() {
      const wrap = shadow && shadow.getElementById('wbHanaSkills');
      if (!wrap) return;
      const q = hanaSkillQuery.trim().toLowerCase();
      const filtered = q
        ? hanaData.skills.filter((s) => (s.id + ' ' + s.desc).toLowerCase().includes(q))
        : hanaData.skills;
      wrap.innerHTML = filtered.length === 0
        ? '<div class="wb-empty">未找到匹配的小花技能</div>'
        : filtered.map((s) => `
            <div class="wb-row">
              <div class="wb-row-main" data-hsprev="${esc(s.id)}">
                <div>🌸 <strong>${esc(s.id)}</strong></div>
                ${s.desc ? `<div class="wb-row-sub">${esc(s.desc)}</div>` : ''}
              </div>
              <button class="wb-mini pri" data-hsuse="${esc(s.id)}">调用</button>
            </div>
          `).join('');
      wrap.querySelectorAll('[data-hsuse]').forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const sk = hanaData.skills.find((x) => x.id === b.getAttribute('data-hsuse'));
          void invokeHanaSkill(sk);
        };
      });
      wrap.querySelectorAll('[data-hsprev]').forEach((el) => {
        el.onclick = async () => {
          const sk = hanaData.skills.find((x) => x.id === el.getAttribute('data-hsprev'));
          if (!sk) return;
          const r = await ipc.invoke('shaoou:wb-hana-read-skill', sk.path);
          if (r && r.ok) { hanaSkillPreview = { id: sk.id, path: sk.path, content: r.content }; renderTabContent(); }
        };
      });
    }

    // === Tab Body Renderer ===
    function renderTabContent() {
      const body = shadow && shadow.getElementById('wbBody');
      if (!body) return;

      if (activeTab === 'vault') {
        const allItems = buildUnifiedSidebarItems();
        const filtered = vaultCatFilter === 'all' ? allItems : allItems.filter((x) => x.cat === vaultCatFilter);
        const detachedSet = new Set(wbState.sidebarDetached || []);
        const tuckedSet = new Set(wbState.sidebarTucked || []);
        body.innerHTML = `
          <div class="wb-card" style="margin-bottom:10px;font-size:11px;line-height:1.55;">
            <strong style="color:${detectDark() ? '#FAE8BE' : '#825B1B'};">✦ 奇械组装舱 · 真实插件自动溯源</strong><br/>
            读取 <code>~/.gemini/config/config.json</code> 的 <code>installedFrom.marketplace</code> 自动区分<strong>官方市场</strong>，读取 <code>builtin/plugins</code> 与工作台原生项归为<strong>内置</strong>，其余本地插件与技能自动归为<strong>民间插件</strong>。
          </div>
          <div class="wb-seg" style="margin-bottom:10px;">
            <button id="vCatAll" class="${vaultCatFilter === 'all' ? 'active' : ''}">全部 (${allItems.length})</button>
            <button id="vCatBi" class="${vaultCatFilter === 'builtin' ? 'active' : ''}">内置 (${allItems.filter((x) => x.cat === 'builtin').length})</button>
            <button id="vCatMk" class="${vaultCatFilter === 'market' ? 'active' : ''}">官方市场 (${allItems.filter((x) => x.cat === 'market').length})</button>
            <button id="vCatCm" class="${vaultCatFilter === 'community' ? 'active' : ''}">民间插件 (${allItems.filter((x) => x.cat === 'community').length})</button>
          </div>
          <div class="wb-bar" style="margin-bottom:10px;">
            <input class="wb-inp" id="iCustomPlug" placeholder="添加自定义本地插件或工具名称…" />
            <button class="wb-btn pri" id="bAddCustomPlug">＋ 收纳</button>
          </div>
          <div class="wb-list" id="wbVaultList">
            ${filtered.map((item) => {
              const isDet = detachedSet.has(item.id);
              const isTuck = tuckedSet.has(item.id);
              const statusTxt = isDet ? '已拆离' : (isTuck ? '已折叠在三角区' : '主侧栏显示');
              return `
                <div class="wb-card" style="padding:9px 10px;margin-bottom:6px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
                    <strong style="font-size:12px;">${esc(item.label)}</strong>
                    <span style="font-size:10px;opacity:0.86;">${esc(item.tag)} · ${statusTxt}</span>
                  </div>
                  <div style="font-size:10.8px;opacity:0.74;margin-bottom:7px;">${esc(item.desc || '')}</div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="wb-mini" data-vact="toggleMount" data-vid="${esc(item.id)}">${isDet ? '＋ 装配上侧栏' : '× 拆离侧栏'}</button>
                    ${!isDet ? `<button type="button" class="wb-mini" data-vact="toggleTuck" data-vid="${esc(item.id)}">${isTuck ? '↑ 移回主栏' : '▸ 折叠收纳'}</button>` : ''}
                    ${item.dirPath ? `<button type="button" class="wb-mini" data-vact="openDir" data-vid="${esc(item.id)}">📁 打开目录</button>` : ''}
                  </div>
                </div>`;
            }).join('')}
          </div>
        `;
        shadow.getElementById('vCatAll').onclick = () => { vaultCatFilter = 'all'; renderTabContent(); };
        shadow.getElementById('vCatBi').onclick = () => { vaultCatFilter = 'builtin'; renderTabContent(); };
        shadow.getElementById('vCatMk').onclick = () => { vaultCatFilter = 'market'; renderTabContent(); };
        shadow.getElementById('vCatCm').onclick = () => { vaultCatFilter = 'community'; renderTabContent(); };
        const addBtn = shadow.getElementById('bAddCustomPlug');
        if (addBtn) {
          addBtn.onclick = async () => {
            const inp = shadow.getElementById('iCustomPlug');
            const name = inp ? inp.value.trim() : '';
            if (!name) return;
            const list = Array.isArray(wbState.customPlugins) ? wbState.customPlugins.slice() : [];
            const id = `custom:${Date.now()}`;
            list.unshift({ id, name, desc: '用户自定义本地民间插件入口' });
            await saveStatePatch({ customPlugins: list });
            syncLeftSidebarNav();
            renderTabContent();
            wbToast(`✦ 已收录本地插件「${name}」`);
          };
        }
        body.querySelectorAll('[data-vact]').forEach((btn) => {
          btn.onclick = async () => {
            const act = btn.getAttribute('data-vact');
            const vid = btn.getAttribute('data-vid');
            const item = allItems.find((x) => x.id === vid);
            if (!item) return;
            if (act === 'openDir' && item.dirPath) {
              void ipc.invoke('shaoou:wb-fs-open', item.dirPath);
              return;
            }
            if (act === 'toggleMount') {
              const det = new Set(wbState.sidebarDetached || []);
              const tuck = new Set(wbState.sidebarTucked || []);
              if (det.has(vid)) det.delete(vid);
              else { det.add(vid); tuck.delete(vid); }
              await saveStatePatch({ sidebarDetached: Array.from(det), sidebarTucked: Array.from(tuck) });
              syncLeftSidebarNav(); renderTabContent();
            } else if (act === 'toggleTuck') {
              const tuck = new Set(wbState.sidebarTucked || []);
              if (tuck.has(vid)) tuck.delete(vid); else tuck.add(vid);
              await saveStatePatch({ sidebarTucked: Array.from(tuck) });
              syncLeftSidebarNav(); renderTabContent();
            }
          };
        });
        return;
      }

      if (activeTab === 'files') {
        if (fsPreview) {
          body.innerHTML = `
            <div class="wb-bar">
              <button class="wb-btn" id="bBackFs">← 返回</button>
              <button class="wb-btn pri" id="bCitePrev">@ 引用到输入框</button>
              <button class="wb-btn" id="bOpenPrev">系统打开</button>
            </div>
            <div class="wb-path">${esc(fsPreview.full)}</div>
            <pre class="wb-code">${esc(fsPreview.content)}</pre>
          `;
          shadow.getElementById('bBackFs').onclick = () => { fsPreview = null; renderTabContent(); };
          shadow.getElementById('bCitePrev').onclick = () => { if (injectToComposer(fsPreview.full, false)) wbToast('已引用文件路径到输入框'); };
          shadow.getElementById('bOpenPrev').onclick = () => void ipc.invoke('shaoou:wb-fs-open', fsPreview.full);
          return;
        }
        body.innerHTML = `
          <div class="wb-seg">
            <button id="tFsSession" class="${filesSubTab === 'session' ? 'active' : ''}">对话文件</button>
            <button id="tFsStudio" class="${filesSubTab === 'studio' ? 'active' : ''}">工作室</button>
          </div>
          ${filesSubTab === 'studio' ? `
            <div class="wb-bar">
              <input class="wb-inp" id="iFsQ" value="${esc(fsQuery)}" placeholder="搜索文件（不打断中文输入法）..."/>
              <button class="wb-btn" id="bFsRef" title="刷新">↻</button>
              <button class="wb-btn" id="bFsPick" title="切换目录">📁</button>
            </div>
            <div class="wb-subrow">
              <span class="wb-path" title="${esc(wbState.workspaceDir)}">${esc(wbState.workspaceDir)}</span>
              <button class="wb-mini" id="bFsNew">+ 新建</button>
            </div>
          ` : ''}
          <div class="wb-list" id="wbFsRows"></div>
        `;
        shadow.getElementById('tFsSession').onclick = () => { filesSubTab = 'session'; renderTabContent(); };
        shadow.getElementById('tFsStudio').onclick = () => { filesSubTab = 'studio'; renderTabContent(); };
        const fsInp = shadow.getElementById('iFsQ');
        if (fsInp) {
          fsInp.addEventListener('input', () => {
            fsQuery = fsInp.value;
            clearTimeout(fsInp.__t);
            if (!fsQuery.trim()) updateFilesListOnly();
            else fsInp.__t = setTimeout(() => void loadFsSearch(), 220);
          });
        }
        const bRef = shadow.getElementById('bFsRef');
        if (bRef) bRef.onclick = async () => { fsDirCache.clear(); await loadDirChildren(wbState.workspaceDir); updateFilesListOnly(); wbToast('已刷新工作区'); };
        const bPick = shadow.getElementById('bFsPick');
        if (bPick) bPick.onclick = async () => {
          const res = await ipc.invoke('shaoou:wb-pick-workspace');
          if (res && !res.canceled && res.state) {
            wbState = res.state; fsDirCache.clear(); fsExpanded.clear();
            await loadDirChildren(wbState.workspaceDir);
            renderTabContent();
            void loadGit();
          }
        };
        const bNew = shadow.getElementById('bFsNew');
        if (bNew) bNew.onclick = async () => {
          const rel = window.prompt('输入新建的相对文件路径（如 notes/idea.md）：');
          if (!rel) return;
          const r = await ipc.invoke('shaoou:wb-fs-create', { dir: wbState.workspaceDir, relPath: rel, isDir: false });
          wbToast(r && r.ok ? `已创建 ${rel}` : (r && r.error || '创建失败'));
          fsDirCache.clear();
          await loadDirChildren(wbState.workspaceDir);
          updateFilesListOnly();
        };
        updateFilesListOnly();
        return;
      }

      if (activeTab === 'board') {
        body.innerHTML = `
          <div class="wb-subrow">
            <span class="wb-sec-t" style="margin:0;">HanaAgent 持久小黑板（自动保存）</span>
            <span class="wb-path" id="wbBoardStat" style="text-align:right;">已同步本地</span>
          </div>
          <textarea class="wb-ta" id="taBoard" placeholder="在这里随手贴需求草稿、灵感大纲、API 参数或临时笔记，自动防抖保存，随时一键发给 AI 或存进长期记忆...">${esc(chalkboardText)}</textarea>
          <div class="wb-bar" style="margin-top:8px;">
            <button class="wb-btn pri" id="bBoardSend">✨ 发送到输入框</button>
            <button class="wb-btn" id="bBoardPin">📌 存入置顶记忆</button>
            <button class="wb-btn" id="bBoardClr">清空</button>
          </div>
        `;
        const ta = shadow.getElementById('taBoard');
        const st = shadow.getElementById('wbBoardStat');
        ta.addEventListener('input', () => {
          chalkboardText = ta.value;
          if (st) st.textContent = '保存中…';
          clearTimeout(chalkboardSaveTimer);
          chalkboardSaveTimer = setTimeout(async () => {
            await ipc.invoke('shaoou:wb-chalkboard-save', chalkboardText);
            if (st) st.textContent = '✓ 已自动保存';
          }, 420);
        });
        shadow.getElementById('bBoardSend').onclick = () => {
          if (!chalkboardText.trim()) { wbToast('小黑板目前是空的'); return; }
          if (injectToComposer(chalkboardText.trim(), false)) wbToast('已填入输入框，可补充后发送');
        };
        shadow.getElementById('bBoardPin').onclick = () => {
          const t = chalkboardText.trim().replace(/\s+/g, ' ').slice(0, 260);
          if (!t) return;
          const next = [{ id: 'm_' + Date.now(), text: t, tag: '白板', pinned: true, createdAt: new Date().toISOString() }, ...(wbState.memories || [])];
          void saveState({ memories: next }, false);
          wbToast('📌 已存入置顶长期记忆并同步原生 Rules');
        };
        shadow.getElementById('bBoardClr').onclick = () => {
          if (!chalkboardText.trim() || !window.confirm('确定清空小黑板吗？')) return;
          chalkboardText = ''; ta.value = '';
          void ipc.invoke('shaoou:wb-chalkboard-save', '');
        };
        return;
      }

      if (activeTab === 'hana') {
        if (hanaSkillPreview) {
          body.innerHTML = `
            <div class="wb-bar">
              <button class="wb-btn" id="bHsBack">← 返回小花库</button>
              <button class="wb-btn pri" id="bHsRun">🌸 立即调用此技能</button>
            </div>
            <div class="wb-path">${esc(hanaSkillPreview.path)}</div>
            <pre class="wb-code">${esc(hanaSkillPreview.content)}</pre>
          `;
          shadow.getElementById('bHsBack').onclick = () => { hanaSkillPreview = null; renderTabContent(); };
          shadow.getElementById('bHsRun').onclick = () => void invokeHanaSkill(hanaSkillPreview);
          return;
        }
        body.innerHTML = `
          <div class="wb-subrow">
            <span class="wb-sec-t" style="margin:0;">🌸 本地 HanaAgent / 小花助手只读桥接</span>
            <button class="wb-mini" id="bHanaRef">↻ 刷新</button>
          </div>
          ${!hanaData.available ? '<div class="wb-empty">未检测到本地 ~/.hanako 目录</div>' : `
            <div class="wb-sec-t">导入本地小花角色卡（共 ${hanaData.agents.length} 位，只读安全导入）</div>
            <div class="wb-chips" style="margin-bottom:10px;">
              ${hanaData.agents.map((a) => `<button class="wb-chip" data-hagent="${esc(a.id)}" title="导入 ${esc(a.id)} 的人设与置顶记忆到少偶工作台">🌸 ${esc(a.title)}</button>`).join('')}
            </div>
            <div class="wb-sec-t">调用本地小花技能库（共 ${hanaData.skills.length} 个）</div>
            <div class="wb-bar">
              <input class="wb-inp" id="iHanaQ" value="${esc(hanaSkillQuery)}" placeholder="搜索小花技能（如 笔记、humanizer、review）..."/>
            </div>
            <div class="wb-list short" id="wbHanaSkills"></div>
          `}
        `;
        shadow.getElementById('bHanaRef').onclick = () => { hanaData.loaded = false; void loadHanaData(); };
        shadow.querySelectorAll('[data-hagent]').forEach((b) => {
          b.onclick = async () => {
            const aid = b.getAttribute('data-hagent');
            const r = await ipc.invoke('shaoou:wb-hana-import-agent', aid);
            if (r && r.ok && r.state) {
              wbState = r.state;
              updateHud(); syncLeftSidebarNav(); syncComposerMicroBar();
              wbToast(`🌸 已导入小花角色「${r.name}」并同步原生 Rules！`);
            } else wbToast(r && r.error || '导入失败');
          };
        });
        const hq = shadow.getElementById('iHanaQ');
        if (hq) hq.addEventListener('input', () => { hanaSkillQuery = hq.value; updateHanaSkillsOnly(); });
        updateHanaSkillsOnly();
        return;
      }

      if (activeTab === 'brain') {
        const curP = getPersonaObj();
        const allMems = Array.isArray(wbState.memories) ? wbState.memories : [];
        const lcStats = {
          active: allMems.filter((m) => m.autoDigest && m.lifecycle === 'active').length,
          idle: allMems.filter((m) => m.autoDigest && (!m.lifecycle || m.lifecycle === 'idle')).length,
          pendingAi: allMems.filter((m) => m.autoDigest && m.lifecycle === 'pending_ai_compress').length,
          compressed: allMems.filter((m) => m.autoDigest && m.lifecycle === 'compressed').length,
          frozen: allMems.filter((m) => m.autoDigest && m.lifecycle === 'frozen').length,
        };
        const filterDefs = [
          { id: 'all', label: `全部 (${allMems.length})` },
          { id: 'manual', label: `手动/偏好 (${allMems.filter((m) => !m.autoDigest || m.pinned).length})` },
          { id: 'active', label: `🟢活跃/静默 (${lcStats.active + lcStats.idle})` },
          { id: 'pending_ai_compress', label: `🤖待AI (${lcStats.pendingAi})` },
          { id: 'compressed', label: `🗜沉淀 (${lcStats.compressed})` },
          { id: 'frozen', label: `❄️冻结 (${lcStats.frozen})` },
          { id: '小花导入', label: `#小花 (${allMems.filter((m) => m.tag === '小花导入').length})` },
        ];
        const filteredMems = allMems.filter((m) => {
          if (!memFilter || memFilter === 'all') return true;
          if (memFilter === 'manual') return !m.autoDigest || !!m.pinned;
          if (memFilter === 'active') return m.autoDigest && (m.lifecycle === 'active' || m.lifecycle === 'idle');
          if (memFilter === 'pending_ai_compress') return m.autoDigest && m.lifecycle === 'pending_ai_compress';
          if (memFilter === 'compressed') return m.autoDigest && m.lifecycle === 'compressed';
          if (memFilter === 'frozen') return m.autoDigest && m.lifecycle === 'frozen';
          return (m.tag || '偏好') === memFilter;
        });
        const sortedMems = [...filteredMems].sort((a, b) => {
          const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
          if (pinDiff) return pinDiff;
          return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
        });
        const badgeForMem = (m) => {
          if (m.pinned) return '📌 ';
          if (!m.autoDigest) return '◇ ';
          if (m.lifecycle === 'active') return '🟢 ';
          if (m.lifecycle === 'pending_ai_compress') return '🤖 ';
          if (m.lifecycle === 'compressed') return '🗜 ';
          if (m.lifecycle === 'frozen') return '❄️ ';
          return '⏳ ';
        };
        const lastRunLabel = wbState.autoDigestLastRun
          ? `上次扫描：${String(wbState.autoDigestLastRun).replace('T', ' ').slice(0, 16)}`
          : '尚未扫描，点击右侧即可立即检测';
        const modeVal = wbState.autoDigestMode || 'daily';
        const builtInMemOn = wbState.enableBuiltInMemory === true;
        const builtInPersonaOn = wbState.enableBuiltInPersonas === true;
        body.innerHTML = `
          <div class="wb-note" style="margin-bottom:8px;flex-direction:column;align-items:stretch;gap:6px;border-color:rgba(143,217,247,.38);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <span class="wb-sec-t" style="margin:0;">🔌 外置插件兼容开关（防冲突）</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">
                <span style="font-size:10.5px;opacity:.8;">${wbState.agySoulDetected ? '已检测到 agy-soul' : '按需自由切换'}</span>
                <button type="button" class="wb-mini" id="bDetachBrainNow" title="将「角色与记忆」从左侧工作台拆离（可随时在奇械组装舱装回）">× 拆离侧栏</button>
              </span>
            </div>
            <label class="wb-chk" style="font-size:11.5px;"><input type="checkbox" id="cCompatPersona" ${builtInPersonaOn ? 'checked' : ''}/>启用主题内置角色 / 决策模式切换</label>
            <label class="wb-chk" style="font-size:11.5px;"><input type="checkbox" id="cCompatMemory" ${builtInMemOn ? 'checked' : ''}/>启用主题内置 4 态永久记忆与自动汇总</label>
            <div style="font-size:10.5px;opacity:.76;line-height:1.45;">关闭后自动让位于 <code>agy-soul</code> 等外置插件（清空对应 Rules 注入、休眠后台扫描、隐藏输入框多余按钮；下方 Qoder 工程规范仍可独立使用）。</div>
          </div>

          ${builtInPersonaOn ? `
          <div class="wb-sec-t">角色卡 / 模式（切换实时写入原生 Rules）</div>
          <div class="wb-pgrid">
            ${(wbState.personas || []).map((p) => `
              <button class="wb-pcard${p.id === wbState.activePersona ? ' active' : ''}" data-pid="${esc(p.id)}" title="${esc(p.desc)}">
                <span class="wb-pico">${esc(p.icon || '✦')}</span>
                <span class="wb-pname">${esc(p.name)}</span>
              </button>
            `).join('')}
          </div>
          ${curP.desc ? `<div class="wb-note"><span>${esc(curP.desc)}</span>${curP.prompt ? '<button class="wb-mini pri" id="bApplyPersonaNow">立即生效</button>' : ''}</div>` : ''}
          ` : `
          <div class="wb-note" style="margin-bottom:6px;font-size:11px;opacity:.82;">🎭 主题内置角色/决策模式已关闭（当前由外部插件接管，勾选上方开关可随时启用）。</div>
          `}

          ${builtInMemOn ? `
          <div class="wb-note" style="margin-top:8px;align-items:center;justify-content:space-between;gap:6px;">
            <span style="font-size:11px;line-height:1.4;">🛡️ 永久记忆库：<code>~/.gemini/antigravity/shaoou-memory</code><br/>更新主题/反重力永不丢失 · 已实时同步原生 Rules</span>
            <button class="wb-mini" id="bOpenMemDir" title="在资源管理器打开永久记忆库目录">📂 目录</button>
          </div>

          <div class="wb-subrow" style="margin-top:10px;">
            <span class="wb-sec-t" style="margin:0;">双层长期记忆 & 4态生命周期</span>
            <label class="wb-chk"><input type="checkbox" id="cMemOn" ${wbState.memoryEnabled ? 'checked' : ''}/>记忆开</label>
          </div>

          <div class="wb-note" style="margin:6px 0;flex-direction:column;align-items:stretch;gap:6px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <label class="wb-chk" style="font-size:11.5px;"><input type="checkbox" id="cAutoDigest" ${wbState.autoDigestEnabled ? 'checked' : ''}/>今日发消息→总结｜满3天→AI精炼｜再3天→冻结</label>
            </div>
            <div style="font-size:10.5px;opacity:.84;display:flex;flex-wrap:wrap;gap:6px;">
              <span>🟢 活跃 ${lcStats.active}</span>
              <span>⏳ 静默 ${lcStats.idle}</span>
              <span>🤖 待AI ${lcStats.pendingAi}</span>
              <span>🗜 沉淀 ${lcStats.compressed}</span>
              <span>❄️ 冻结 ${lcStats.frozen}</span>
            </div>
            <div class="wb-chips" style="margin:0;">
              ${[
                { id: 'daily', label: '每日首次/新会话' },
                { id: 'new_session', label: '每次新会话增量' },
                { id: 'manual', label: '仅手动' },
              ].map((md) => `<button class="wb-chip${modeVal === md.id ? ' on' : ''}" data-dmode="${md.id}">${md.label}</button>`).join('')}
              <button class="wb-chip${memAiCfgOpen ? ' on' : ''}" id="bToggleAiCfg">⚙️ AI提炼通道</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;opacity:.78;">
              <span>${esc(lastRunLabel)}</span>
              <button class="wb-mini pri" id="bDigestNow" ${memDigestBusy ? 'disabled' : ''}>${memDigestBusy ? '扫描中…' : '🌙 立即扫描'}</button>
            </div>
            ${lcStats.pendingAi > 0 ? `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:8px;background:rgba(238,130,171,.14);border:1px solid rgba(238,130,171,.36);">
                <span style="font-size:11px;line-height:1.35;">🤖 有 <b>${lcStats.pendingAi}</b> 段满 3 天未发新消息会话待 AI 深度提炼（仅提炼 1 次，再静默 3 天永久冻结）</span>
                <button class="wb-mini pri" id="bAiCompressNow" ${memAiBusy ? 'disabled' : ''}>${memAiBusy ? '提炼中…' : '🤖 立即 AI 提炼'}</button>
              </div>
            ` : ''}
            ${memAiCfgOpen ? `
              <div style="display:flex;flex-direction:column;gap:5px;padding-top:6px;border-top:1px solid rgba(255,255,255,.08);font-size:11px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span>方案 A（零 API Key）：Antigravity 原生每日定时任务</span>
                  <button class="wb-mini pri" id="bInstallAuto">${wbState.aiAutomationInstalled ? '↻ 重建每日23:00任务' : '📅 生成每日23:00任务'}</button>
                </div>
                <div style="opacity:.75;font-size:10.5px;">方案 B（可选静默后台直连）：填 Gemini / OpenAI 兼容或本地 Ollama 接口，满 3 天后台全自动 AI 精炼（仅存本机永久库，永不同步到 Rules）</div>
                <div style="display:flex;gap:4px;">
                  <button class="wb-chip${(wbState.aiCompressProvider || 'gemini') === 'gemini' ? ' on' : ''}" data-aiprov="gemini">Gemini API</button>
                  <button class="wb-chip${wbState.aiCompressProvider === 'openai' ? ' on' : ''}" data-aiprov="openai">OpenAI / Ollama 兼容</button>
                </div>
                <input class="wb-inp" id="iAiModel" value="${esc(wbState.aiCompressModel || 'gemini-2.5-flash')}" placeholder="模型名，如 gemini-2.5-flash / deepseek-chat / qwen2.5"/>
                <input class="wb-inp" id="iAiEndpoint" value="${esc(wbState.aiCompressEndpoint || '')}" placeholder="端点 URL（Gemini 留空默认官方；Ollama 填 http://127.0.0.1:11434/v1/chat/completions）"/>
                <div style="display:flex;gap:4px;">
                  <input class="wb-inp" id="iAiKey" type="password" value="${esc(wbState.aiCompressApiKey || '')}" placeholder="API Key（本地 Ollama 可留空）"/>
                  <button class="wb-btn pri" id="bSaveAiCfg">保存</button>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="wb-chips" style="margin-bottom:5px;">
            ${['偏好', '项目', '避坑', '小花导入'].map((tg) => `<button class="wb-chip${memTagPick === tg ? ' on' : ''}" data-mtag="${tg}">+${tg}</button>`).join('')}
          </div>
          <div class="wb-bar">
            <input class="wb-inp" id="iMemAdd" placeholder="记录一条永久偏好或项目事实（写入 #${esc(memTagPick)}）..."/>
            <button class="wb-btn pri" id="bMemAdd">+ 记住</button>
          </div>
          <div class="wb-chips" style="margin:5px 0 6px;">
            ${filterDefs.map((fd) => `<button class="wb-chip${(memFilter || 'all') === fd.id ? ' on' : ''}" data-mfilter="${esc(fd.id)}">${esc(fd.label)}</button>`).join('')}
          </div>
          <div class="wb-list tiny">
            ${sortedMems.map((m) => `
              <div class="wb-row">
                <span class="wb-row-main" title="${esc(m.text)}">${badgeForMem(m)}${m.tag ? `<code class="g-code">${esc(m.tag)}</code>` : ''}${esc(m.text)}</span>
                <span class="wb-row-acts">
                  <button class="wb-mini${m.pinned ? ' on' : ''}" data-mpin="${esc(m.id)}" title="置顶/取消置顶（置顶后永不被自动覆盖）">顶</button>
                  <button class="wb-mini" data-mdel="${esc(m.id)}">删</button>
                </span>
              </div>
            `).join('') || '<div class="wb-empty">当前分类暂无记忆条目</div>'}
          </div>
          <button class="wb-btn full" id="bExtractMem">✦ 让 AI 提炼本轮对话核心记忆</button>
          ` : `
          <div class="wb-note" style="margin-bottom:6px;align-items:center;justify-content:space-between;gap:6px;font-size:11px;opacity:.84;">
            <span>🧠 主题内置 4 态永久记忆已休眠（历史数据安全保留于本地目录，不向 Rules 注入）。</span>
            <button class="wb-mini" id="bOpenMemDir" title="查看本地备份目录">📂 目录</button>
          </div>
          `}

          <div class="wb-sec-t" style="margin-top:10px;">Qoder 项目规范 Rules（独立生效，不干扰外置记忆）</div>
          <div class="wb-list tiny">
            ${(wbState.rules || []).map((r, i) => `
              <label class="wb-row" style="cursor:pointer;">
                <span class="wb-row-main"><input type="checkbox" data-rtgl="${i}" ${r.enabled ? 'checked' : ''}/> ${esc(r.title)}</span>
                <button class="wb-mini" data-rdel="${i}">删</button>
              </label>
            `).join('')}
          </div>
          <div class="wb-bar">
            <input class="wb-inp" id="iRuleAdd" placeholder="新增一条项目规范 Rule..."/>
            <button class="wb-btn" id="bRuleAdd">+ 添加</button>
          </div>
        `;
        const cCompP = shadow.getElementById('cCompatPersona');
        if (cCompP) cCompP.onchange = (e) => {
          const val = !!e.target.checked;
          void saveState({ enableBuiltInPersonas: val });
          void ipc.invoke('shaoou:save-config', { enableBuiltInPersonas: val }).catch(() => {});
          wbToast(val ? '🎭 已启用主题内置角色/决策模式' : '🎭 已关闭内置角色模式，让位于外置插件');
        };
        const bDetBrain = shadow.getElementById('bDetachBrainNow');
        if (bDetBrain) bDetBrain.onclick = async () => {
          const det = new Set(wbState.sidebarDetached || []);
          const tuck = new Set(wbState.sidebarTucked || []);
          det.add('tab:brain'); tuck.delete('tab:brain');
          closeDrawer();
          await saveStatePatch({ sidebarDetached: Array.from(det), sidebarTucked: Array.from(tuck) });
          wbToast('已将「角色与记忆」拆离侧栏（随时可在奇械组装舱装回）');
        };
        const cCompM = shadow.getElementById('cCompatMemory');
        if (cCompM) cCompM.onchange = (e) => {
          const val = !!e.target.checked;
          void saveState({ enableBuiltInMemory: val });
          void ipc.invoke('shaoou:save-config', { enableBuiltInMemory: val }).catch(() => {});
          wbToast(val ? '🧠 已启用主题内置 4 态永久记忆' : '🧠 已关闭内置记忆系统，后台扫描已休眠');
        };
        shadow.querySelectorAll('[data-pid]').forEach((b) => {
          b.onclick = () => {
            const pid = b.getAttribute('data-pid');
            void saveState({ activePersona: pid });
            const p = (wbState.personas || []).find((x) => x.id === pid);
            wbToast(`已切换角色：${p ? p.name : pid}`);
          };
        });
        const ap = shadow.getElementById('bApplyPersonaNow');
        if (ap) ap.onclick = () => {
          if (curP.prompt && injectToComposer(`[当前模式：${curP.name}] ${curP.prompt}\n请确认并按此模式继续。`, true) && !wbState.dockPinned) closeDrawer();
        };
        const openDirBtn = shadow.getElementById('bOpenMemDir');
        if (openDirBtn) openDirBtn.onclick = () => { void ipc.invoke('shaoou:wb-memory-open-dir'); };
        const memOnEl = shadow.getElementById('cMemOn');
        if (memOnEl) memOnEl.onchange = (e) => void saveState({ memoryEnabled: !!e.target.checked });
        const autoDigChk = shadow.getElementById('cAutoDigest');
        if (autoDigChk) autoDigChk.onchange = (e) => {
          const on = !!e.target.checked;
          void saveState({ autoDigestEnabled: on });
          wbToast(on ? '已开启 4 态会话记忆生命周期自动管理' : '已暂停自动会话摘要');
        };
        shadow.querySelectorAll('[data-dmode]').forEach((b) => {
          b.onclick = () => {
            const mode = b.getAttribute('data-dmode');
            void saveState({ autoDigestMode: mode, autoDigestEnabled: mode !== 'manual' ? true : wbState.autoDigestEnabled });
          };
        });
        const tglAiCfg = shadow.getElementById('bToggleAiCfg');
        if (tglAiCfg) tglAiCfg.onclick = () => { memAiCfgOpen = !memAiCfgOpen; renderTabContent(); };
        const digNowBtn = shadow.getElementById('bDigestNow');
        if (digNowBtn) digNowBtn.onclick = () => { void runMemoryDigest({ force: true, days: 45 }); };
        const aiCompBtn = shadow.getElementById('bAiCompressNow');
        if (aiCompBtn) aiCompBtn.onclick = () => { void runAiCompressNow(); };
        const instAutoBtn = shadow.getElementById('bInstallAuto');
        if (instAutoBtn) instAutoBtn.onclick = async () => {
          const r = await ipc.invoke('shaoou:wb-memory-install-automation', { hour: 23, timezone: 'Asia/Shanghai' });
          if (r && r.ok) {
            if (r.state) wbState = Object.assign({}, wbState, r.state);
            wbToast('📅 已生成每日 23:00 AI 提炼任务（请到左侧「自动化」面板手动开启）');
            renderTabContent();
          } else {
            wbToast(`⚠️ 生成失败：${(r && r.error) || '未知错误'}`);
          }
        };
        shadow.querySelectorAll('[data-aiprov]').forEach((b) => {
          b.onclick = () => { void saveState({ aiCompressProvider: b.getAttribute('data-aiprov') }); };
        });
        const saveAiCfgBtn = shadow.getElementById('bSaveAiCfg');
        if (saveAiCfgBtn) saveAiCfgBtn.onclick = () => {
          const m = shadow.getElementById('iAiModel');
          const ep = shadow.getElementById('iAiEndpoint');
          const k = shadow.getElementById('iAiKey');
          void saveState({
            aiCompressModel: m ? m.value.trim() : 'gemini-2.5-flash',
            aiCompressEndpoint: ep ? ep.value.trim() : '',
            aiCompressApiKey: k ? k.value.trim() : '',
          });
          wbToast('✦ AI 深度提炼通道配置已保存到本机永久库');
        };
        shadow.querySelectorAll('[data-mtag]').forEach((b) => {
          b.onclick = () => { memTagPick = b.getAttribute('data-mtag'); renderTabContent(); };
        });
        shadow.querySelectorAll('[data-mfilter]').forEach((b) => {
          b.onclick = () => { memFilter = b.getAttribute('data-mfilter') || 'all'; renderTabContent(); };
        });
        const bMemAddEl = shadow.getElementById('bMemAdd');
        if (bMemAddEl) bMemAddEl.onclick = () => {
          const inp = shadow.getElementById('iMemAdd');
          const txt = inp ? inp.value.trim() : '';
          if (!txt) return;
          const next = [{ id: 'm_' + Date.now(), text: txt, tag: memTagPick, pinned: false, createdAt: new Date().toISOString() }, ...(wbState.memories || [])];
          void saveState({ memories: next });
          wbToast('已写入永久记忆库并同步原生 Rules');
        };
        shadow.querySelectorAll('[data-mpin]').forEach((b) => {
          b.onclick = () => {
            const id = b.getAttribute('data-mpin');
            const next = (wbState.memories || []).map((m) => m.id === id ? Object.assign({}, m, { pinned: !m.pinned }) : m);
            void saveState({ memories: next });
          };
        });
        shadow.querySelectorAll('[data-mdel]').forEach((b) => {
          b.onclick = () => {
            const id = b.getAttribute('data-mdel');
            const target = (wbState.memories || []).find((m) => m.id === id);
            const nextDismissed = [...(wbState.dismissedConvIds || [])];
            if (target && target.sourceConvId && !nextDismissed.includes(target.sourceConvId)) {
              nextDismissed.unshift(target.sourceConvId);
            }
            void saveState({
              memories: (wbState.memories || []).filter((m) => m.id !== id),
              dismissedConvIds: nextDismissed.slice(0, 120),
            });
          };
        });
        const bExtMemEl = shadow.getElementById('bExtractMem');
        if (bExtMemEl) bExtMemEl.onclick = () => {
          if (injectToComposer('请从我们刚才的对话里提炼 3 条最值得跨会话长期记住的偏好或关键事实，用简洁要点列出，方便我存入记忆库。', true) && !wbState.dockPinned) closeDrawer();
        };
        shadow.querySelectorAll('[data-rtgl]').forEach((el) => {
          el.onchange = () => {
            const idx = Number(el.getAttribute('data-rtgl'));
            const next = (wbState.rules || []).map((r, i) => i === idx ? Object.assign({}, r, { enabled: !!el.checked }) : r);
            void saveState({ rules: next });
          };
        });
        shadow.querySelectorAll('[data-rdel]').forEach((b) => {
          b.onclick = (e) => {
            e.preventDefault(); e.stopPropagation();
            const idx = Number(b.getAttribute('data-rdel'));
            void saveState({ rules: (wbState.rules || []).filter((_, i) => i !== idx) });
          };
        });
        shadow.getElementById('bRuleAdd').onclick = () => {
          const inp = shadow.getElementById('iRuleAdd');
          const txt = inp ? inp.value.trim() : '';
          if (!txt) return;
          void saveState({ rules: [...(wbState.rules || []), { id: 'r_' + Date.now(), enabled: true, title: txt, detail: txt }] });
        };
        return;
      }

      if (activeTab === 'git') {
        if (!gitInfo.isRepo) {
          body.innerHTML = `
            <div class="wb-bar">
              <span class="wb-path">${esc(wbState.workspaceDir)}</span>
              <button class="wb-btn" id="bGitPick">切到 Git 仓库</button>
              <button class="wb-btn" id="bGitRef">↻</button>
            </div>
            <div class="wb-empty">当前目录不是 Git 仓库。<br/>点击上方选择包含 .git 的项目即可使用 Codex 风格彩色 Diff、AI 审查、撤销、提交与 Worktree。</div>
          `;
          shadow.getElementById('bGitRef').onclick = () => void loadGit();
          shadow.getElementById('bGitPick').onclick = async () => {
            const res = await ipc.invoke('shaoou:wb-pick-workspace');
            if (res && !res.canceled && res.state) { wbState = res.state; fsDirCache.clear(); void loadGit(); }
          };
          return;
        }
        body.innerHTML = `
          <div class="wb-bar">
            <span class="wb-pill">⎇ ${esc(gitInfo.branch)}</span>
            <span class="wb-pill">${gitInfo.files.length} 处变更</span>
            <button class="wb-btn pri" id="bGitAiRev">✦ AI 审查 Diff</button>
            <button class="wb-btn" id="bGitRef">↻</button>
          </div>
          <div class="wb-sec-t">变更文件（点击看彩色 Diff）</div>
          <div class="wb-list short">
            ${gitInfo.files.length === 0 ? '<div class="wb-empty">工作区非常干净 ✨</div>' : gitInfo.files.map((f, i) => `
              <div class="wb-row${gitDiffFile === f.file ? ' sel' : ''}">
                <span class="wb-row-main" data-gfile="${i}"><code class="g-code">${esc(f.code.trim() || 'M')}</code> ${esc(f.file)}</span>
                <button class="wb-mini" data-grev="${i}">撤销</button>
              </div>
            `).join('')}
          </div>
          ${gitDiffText ? `<div class="wb-sec-t">Diff · ${esc(gitDiffFile || '全部')}</div><div class="wb-diff">${renderDiffHtml(gitDiffText)}</div>` : ''}
          <div class="wb-sec-t">一键暂存并提交</div>
          <div class="wb-bar">
            <input class="wb-inp" id="iCommit" placeholder="输入 Commit 提交信息..."/>
            <button class="wb-btn pri" id="bCommit">提交</button>
          </div>
          <div class="wb-sec-t">Codex 并行 Worktree（当前 ${gitInfo.worktrees.length} 个）</div>
          <div class="wb-bar">
            <input class="wb-inp" id="iWtName" placeholder="分支名，如 feat-ui"/>
            <button class="wb-btn" id="bWtAdd">+ 开 Worktree</button>
          </div>
        `;
        shadow.getElementById('bGitRef').onclick = () => void loadGit();
        shadow.querySelectorAll('[data-gfile]').forEach((el) => {
          el.onclick = async () => {
            const f = gitInfo.files[Number(el.getAttribute('data-gfile'))];
            if (!f) return;
            gitDiffFile = f.file;
            const r = await ipc.invoke('shaoou:wb-git-diff', { repoRoot: gitInfo.repoRoot, file: f.file });
            gitDiffText = r && r.ok ? r.diff : '';
            renderTabContent();
          };
        });
        shadow.querySelectorAll('[data-grev]').forEach((el) => {
          el.onclick = async (e) => {
            e.stopPropagation();
            const f = gitInfo.files[Number(el.getAttribute('data-grev'))];
            if (!f || !window.confirm(`确定撤销 ${f.file} 的未提交修改吗？`)) return;
            const r = await ipc.invoke('shaoou:wb-git-revert', { repoRoot: gitInfo.repoRoot, file: f.file });
            wbToast(r && r.ok ? `已撤销 ${f.file}` : (r && r.error || '撤销失败'));
            gitDiffText = ''; void loadGit();
          };
        });
        shadow.getElementById('bGitAiRev').onclick = () => {
          const list = gitInfo.files.slice(0, 12).map((f) => `- ${f.code.trim() || 'M'} ${f.file}`).join('\n');
          if (injectToComposer(`请按 Codex 代码审查官标准，审查仓库 \`${gitInfo.repoRoot}\`（分支 \`${gitInfo.branch}\`）的未提交变更，指出潜在 Bug、边界风险与优化建议：\n${list}`, true) && !wbState.dockPinned) closeDrawer();
        };
        shadow.getElementById('bCommit').onclick = async () => {
          const msg = (shadow.getElementById('iCommit').value || '').trim();
          if (!msg) { wbToast('请输入提交信息'); return; }
          const r = await ipc.invoke('shaoou:wb-git-commit', { repoRoot: gitInfo.repoRoot, message: msg });
          wbToast(r && r.ok ? '提交成功！' : (r && r.output || r && r.error || '提交失败'));
          if (r && r.ok) { gitDiffText = ''; void loadGit(); }
        };
        shadow.getElementById('bWtAdd').onclick = async () => {
          const nm = (shadow.getElementById('iWtName').value || '').trim();
          if (!nm) return;
          const r = await ipc.invoke('shaoou:wb-git-worktree', { repoRoot: gitInfo.repoRoot, name: nm });
          wbToast(r && r.ok ? `已创建并行 Worktree：${r.path}` : (r && r.output || r && r.error || '创建失败'));
          void loadGit();
        };
        return;
      }

      if (activeTab === 'quest') {
        body.innerHTML = `
          <div class="wb-sec-t">Qoder Quest 规格任务启动器</div>
          <input class="wb-inp" id="iQGoal" placeholder="🎯 任务目标：要实现什么功能或修复什么问题？" style="margin-bottom:6px;width:100%;"/>
          <input class="wb-inp" id="iQCons" placeholder="🛡 技术约束：范围/框架/禁动区域（选填）" style="margin-bottom:6px;width:100%;"/>
          <input class="wb-inp" id="iQAcc" placeholder="✅ 验收标准：怎样算完成（选填）" style="margin-bottom:6px;width:100%;"/>
          <button class="wb-btn pri full" id="bLaunchQuest">🚀 发起 Quest 端到端任务</button>

          <div class="wb-sec-t" style="margin-top:11px;">Qoder Repo Wiki 架构知识库</div>
          <div class="wb-bar">
            <button class="wb-btn" id="bScanWiki">📚 扫描生成 REPO_WIKI.md</button>
            <button class="wb-btn pri" id="bAiWiki">✦ AI 深度补全 Wiki</button>
          </div>

          <div class="wb-sec-t" style="margin-top:11px;">HanaAgent 事务待办（点 ▶ 直接交给 AI 做）</div>
          <div class="wb-bar">
            <input class="wb-inp" id="iTaskAdd" placeholder="记一条待办事项..."/>
            <button class="wb-btn pri" id="bTaskAdd">+ 添加</button>
          </div>
          <div class="wb-list short">
            ${(wbState.tasks || []).length === 0 ? '<div class="wb-empty">暂无待办</div>' : (wbState.tasks || []).map((t, i) => `
              <div class="wb-row">
                <span class="wb-row-main${t.done ? ' done' : ''}" data-ttgl="${i}">${t.done ? '☑' : '☐'} ${esc(t.text)}</span>
                <span class="wb-row-acts">
                  <button class="wb-mini pri" data-trun="${i}">▶做</button>
                  <button class="wb-mini" data-tdel="${i}">删</button>
                </span>
              </div>
            `).join('')}
          </div>
        `;
        shadow.getElementById('bLaunchQuest').onclick = () => {
          const g = shadow.getElementById('iQGoal').value.trim();
          const c = shadow.getElementById('iQCons').value.trim();
          const a = shadow.getElementById('iQAcc').value.trim();
          if (!g) { wbToast('请填写任务目标'); return; }
          const spec = ['【Quest 规格驱动任务】', `- **目标**：${g}`, c ? `- **约束**：${c}` : '', `- **验收**：${a || '端到端实现并运行验证通过'}`, '请自主拆解、落地并验证后汇报。'].filter(Boolean).join('\n');
          if (injectToComposer(spec, true) && !wbState.dockPinned) closeDrawer();
        };
        shadow.getElementById('bScanWiki').onclick = async () => {
          const r = await ipc.invoke('shaoou:wb-scan-wiki', wbState.workspaceDir);
          wbToast(r && r.ok ? `已生成 ${r.path}` : (r && r.error || '扫描失败'));
        };
        shadow.getElementById('bAiWiki').onclick = async () => {
          const r = await ipc.invoke('shaoou:wb-scan-wiki', wbState.workspaceDir);
          const target = r && r.ok ? r.path : `${wbState.workspaceDir}\\REPO_WIKI.md`;
          if (injectToComposer(`请基于工作区 \`${wbState.workspaceDir}\` 深度阅读源码，补全 \`${target}\`（模块架构、数据流、入口文件与常用命令）。`, true) && !wbState.dockPinned) closeDrawer();
        };
        shadow.getElementById('bTaskAdd').onclick = () => {
          const txt = shadow.getElementById('iTaskAdd').value.trim();
          if (!txt) return;
          void saveState({ tasks: [{ id: 't_' + Date.now(), text: txt, done: false }, ...(wbState.tasks || [])] });
        };
        shadow.querySelectorAll('[data-ttgl]').forEach((el) => {
          el.onclick = () => {
            const idx = Number(el.getAttribute('data-ttgl'));
            void saveState({ tasks: (wbState.tasks || []).map((t, i) => i === idx ? Object.assign({}, t, { done: !t.done }) : t) });
          };
        });
        shadow.querySelectorAll('[data-trun]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const t = (wbState.tasks || [])[Number(b.getAttribute('data-trun'))];
            if (t && injectToComposer(`请帮我完成这条待办任务：${t.text}`, true) && !wbState.dockPinned) closeDrawer();
          };
        });
        shadow.querySelectorAll('[data-tdel]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const idx = Number(b.getAttribute('data-tdel'));
            void saveState({ tasks: (wbState.tasks || []).filter((_, i) => i !== idx) });
          };
        });
        return;
      }

      if (activeTab === 'term') {
        body.innerHTML = `
          <div class="wb-sec-t">内嵌轻量终端（${esc(wbState.workspaceDir.split(/[\\/]/).pop() || '工作区')}）</div>
          <div class="wb-bar">
            <input class="wb-inp" id="iTermCmd" value="${esc(termCmd)}" placeholder="输入 PowerShell 命令..."/>
            <button class="wb-btn pri" id="bTermRun" ${termBusy ? 'disabled' : ''}>${termBusy ? '运行中…' : '▶ 运行'}</button>
          </div>
          ${termOut ? `
            <pre class="wb-code ${termExitOk ? '' : 'err'}">${esc(termOut)}</pre>
            <div class="wb-bar">
              <button class="wb-btn pri" id="bTermFix">🐛 把输出/报错发给 AI 修复</button>
              <button class="wb-btn" id="bTermClr">清空</button>
            </div>
          ` : ''}

          <div class="wb-sec-t" style="margin-top:10px;">Antigravity 原生斜杠指令</div>
          <div class="wb-chips">
            ${[['/plan ', '🧭 /plan 规划'], ['/boost ', '🚀 /boost 深度'], ['/grill-me ', '🎤 /grill-me 访谈'], ['/compact', '🗜 /compact 压缩'], ['/goal ', '🎯 /goal 持久目标']].map(([c, l]) =>
              `<button class="wb-chip" data-slash="${esc(c)}">${l}</button>`).join('')}
          </div>

          <div class="wb-sec-t" style="margin-top:11px;">Prompt 模板库（点击直发）</div>
          <div class="wb-list short">
            ${(wbState.snippets || []).map((s, i) => `
              <div class="wb-row">
                <span class="wb-row-main" data-srun="${i}" title="${esc(s.text)}">${esc(s.title)}</span>
                <span class="wb-row-acts">
                  <button class="wb-mini" data-sfill="${i}">填入</button>
                  <button class="wb-mini" data-sdel="${i}">删</button>
                </span>
              </div>
            `).join('')}
          </div>
          <div class="wb-bar">
            <input class="wb-inp" id="iSnipTitle" placeholder="标题" style="max-width:92px;"/>
            <input class="wb-inp" id="iSnipText" placeholder="常用提示词内容..."/>
            <button class="wb-btn" id="bSnipAdd">+存</button>
          </div>
        `;
        const tc = shadow.getElementById('iTermCmd');
        tc.oninput = () => { termCmd = tc.value; };
        tc.onkeydown = (e) => { if (e.key === 'Enter') shadow.getElementById('bTermRun').click(); };
        shadow.getElementById('bTermRun').onclick = async () => {
          if (!termCmd.trim() || termBusy) return;
          termBusy = true; renderTabContent();
          const r = await ipc.invoke('shaoou:wb-run-cmd', { cwd: wbState.workspaceDir, cmd: termCmd });
          termBusy = false; termExitOk = !!(r && r.ok);
          termOut = (r && r.output) ? r.output : '(无输出)';
          renderTabContent();
        };
        const tf = shadow.getElementById('bTermFix');
        if (tf) tf.onclick = () => {
          if (injectToComposer(`我在 \`${wbState.workspaceDir}\` 执行 \`${termCmd}\` 得到以下输出/报错，请帮我分析原因并直接修复：\n\`\`\`\n${termOut.slice(0, 2000)}\n\`\`\``, true) && !wbState.dockPinned) closeDrawer();
        };
        const tclr = shadow.getElementById('bTermClr');
        if (tclr) tclr.onclick = () => { termOut = ''; renderTabContent(); };
        shadow.querySelectorAll('[data-slash]').forEach((b) => {
          b.onclick = () => {
            const c = b.getAttribute('data-slash') || '';
            if (c.trim() === '/compact') {
              triggerNativeCompact();
              if (!wbState.dockPinned) closeDrawer();
            } else if (injectToComposer(c, !c.endsWith(' ')) && !wbState.dockPinned) {
              closeDrawer();
            }
          };
        });
        shadow.querySelectorAll('[data-srun]').forEach((el) => {
          el.onclick = () => {
            const s = (wbState.snippets || [])[Number(el.getAttribute('data-srun'))];
            if (s && injectToComposer(s.text, true) && !wbState.dockPinned) closeDrawer();
          };
        });
        shadow.querySelectorAll('[data-sfill]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const s = (wbState.snippets || [])[Number(b.getAttribute('data-sfill'))];
            if (s && injectToComposer(s.text, false) && !wbState.dockPinned) closeDrawer();
          };
        });
        shadow.querySelectorAll('[data-sdel]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const idx = Number(b.getAttribute('data-sdel'));
            void saveState({ snippets: (wbState.snippets || []).filter((_, i) => i !== idx) });
          };
        });
        shadow.getElementById('bSnipAdd').onclick = () => {
          const t = shadow.getElementById('iSnipTitle').value.trim();
          const x = shadow.getElementById('iSnipText').value.trim();
          if (!t || !x) return;
          void saveState({ snippets: [...(wbState.snippets || []), { id: 's_' + Date.now(), title: t, text: x }] });
        };
        return;
      }

      // Tab: Chat Outline & Export
      const outline = collectOutline();
      const codes = collectCodeBlocks();
      body.innerHTML = `
        <div class="wb-bar">
          <button class="wb-btn pri" id="bExportMd">💾 导出整场对话为 Markdown</button>
          <button class="wb-btn" id="bChatRef">↻</button>
        </div>
        <div class="wb-sec-t">长对话提问时间线（共 ${outline.length} 轮，点击秒跳）</div>
        <div class="wb-list short">
          ${outline.length === 0 ? '<div class="wb-empty">当前暂无提问记录</div>' : outline.map((o, i) => `
            <div class="wb-row"><span class="wb-row-main" data-jump="${i}"><code class="g-code">#${o.idx}</code> ${esc(o.text)}</span></div>
          `).join('')}
        </div>
        <div class="wb-sec-t" style="margin-top:10px;">本页代码块集中提取（共 ${codes.length} 段）</div>
        <div class="wb-list tiny">
          ${codes.length === 0 ? '<div class="wb-empty">当前对话暂无代码块</div>' : codes.map((c, i) => `
            <div class="wb-row">
              <span class="wb-row-main" data-cjump="${i}"><code class="g-code">&lt;/&gt;</code> ${esc(c.preview)}</span>
              <button class="wb-mini" data-ccopy="${i}">复制</button>
            </div>
          `).join('')}
        </div>
      `;
      shadow.getElementById('bChatRef').onclick = () => renderTabContent();
      shadow.getElementById('bExportMd').onclick = async () => {
        const r = await ipc.invoke('shaoou:wb-export-md', { content: buildConversationMarkdown() });
        wbToast(r && r.ok ? `已导出至 ${r.filePath}` : (r && r.error || '当前暂无对话内容'));
      };
      shadow.querySelectorAll('[data-jump]').forEach((el) => {
        el.onclick = () => {
          const o = outline[Number(el.getAttribute('data-jump'))];
          if (o && o.el && o.el.scrollIntoView) o.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      });
      shadow.querySelectorAll('[data-cjump]').forEach((el) => {
        el.onclick = () => {
          const c = codes[Number(el.getAttribute('data-cjump'))];
          if (c && c.el && c.el.scrollIntoView) c.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      });
      shadow.querySelectorAll('[data-ccopy]').forEach((b) => {
        b.onclick = async (e) => {
          e.stopPropagation();
          const c = codes[Number(b.getAttribute('data-ccopy'))];
          if (!c) return;
          try { await navigator.clipboard.writeText(c.code); wbToast(`已复制代码块 #${c.idx}`); } catch {}
        };
      });
    }

    // === Native Left Sidebar Integration (Directly Below 自动化 / 插件!) ===
    function getTabBadge(tabId) {
      if (tabId === 'git' && gitInfo.isRepo && gitInfo.files.length > 0) return { text: String(gitInfo.files.length), hot: true };
      if (tabId === 'brain') {
        if (wbState.enableBuiltInMemory !== true && wbState.enableBuiltInPersonas !== true) {
          return { text: '让位', hot: false };
        }
        return { text: (wbState.enableBuiltInMemory === true && wbState.memoryEnabled) ? '开' : '关', hot: false };
      }
      if (tabId === 'hana' && hanaData.skills.length > 0) return { text: String(hanaData.skills.length), hot: false };
      if (tabId === 'quest') {
        const pending = (wbState.tasks || []).filter((t) => !t.done).length;
        if (pending > 0) return { text: String(pending), hot: true };
      }
      return null;
    }

    function findSidebarInsertAnchor() {
      const sb = document.querySelector('[data-testid="sidebar-split"] > div:first-child')
        || document.querySelector('[data-testid="conversation-list-sidebar"]')?.closest('.bg-sidebar')
        || document.querySelector('.bg-sidebar.h-full');
      if (!sb) return null;
      const clickables = Array.from(sb.querySelectorAll('a, button, [role="button"]'));
      let pluginEl = null;
      let autoEl = null;
      for (const el of clickables) {
        if (el.closest && el.closest('#shaoou-wb-sidebar-nav')) continue;
        const txt = String(el.innerText || el.textContent || '').replace(/\s+/g, '').trim();
        if (txt === '插件' || txt === 'Plugins') { pluginEl = el; break; }
        if (txt === '自动化' || txt === 'Automations') autoEl = el;
      }
      const target = pluginEl || autoEl;
      if (target) {
        let node = target;
        // Climb out of single-child wrappers AND horizontal flex-row wrappers so #shaoou-wb-sidebar-nav never sits side-by-side with 「插件」
        for (let guard = 0; guard < 5 && node.parentElement && node.parentElement !== sb; guard++) {
          const parent = node.parentElement;
          let isHorizontalFlex = false;
          try {
            const cs = window.getComputedStyle(parent);
            if (cs && cs.display && cs.display.includes('flex') && !String(cs.flexDirection || '').startsWith('column')) {
              isHorizontalFlex = true;
            }
          } catch {}
          if (parent.children.length === 1 || isHorizontalFlex) {
            node = parent;
          } else {
            break;
          }
        }
        return { mode: 'after', node };
      }
      const convList = sb.querySelector('[data-testid="conversation-list-sidebar"]');
      if (convList) return { mode: 'before', node: convList };
      return null;
    }

    async function loadInstalledPlugins() {
      try {
        const res = await ipc.invoke('shaoou:wb-plugins-list');
        if (res && Array.isArray(res.plugins)) {
          installedPlugins = res.plugins;
          syncLeftSidebarNav();
          if (drawerOpen && activeTab === 'vault') renderTabContent();
        }
      } catch {}
    }

    function buildUnifiedSidebarItems() {
      const builtinItems = TABS.map((t) => ({
        id: `tab:${t.id}`,
        tabId: t.id,
        label: t.sbLabel,
        icon: t.icon,
        cat: 'builtin',
        tag: '内置',
        desc: `少偶工作台内置模块 · ${t.sbLabel}`,
        dirPath: '',
      }));
      const extItems = (installedPlugins || []).map((p) => ({
        id: p.id,
        tabId: null,
        label: p.name,
        icon: p.cat === 'market' ? ICONS.quest : (p.cat === 'builtin' ? ICONS.prism : ICONS.hana),
        cat: p.cat,
        tag: p.tag,
        desc: p.description || '',
        dirPath: p.dirPath || '',
      }));
      const customItems = (wbState.customPlugins || []).map((c) => ({
        id: c.id,
        tabId: null,
        label: c.name,
        icon: ICONS.prism,
        cat: 'community',
        tag: '民间插件',
        desc: c.desc || '用户自定义本地扩展',
        dirPath: c.dirPath || '',
      }));

      const all = [...builtinItems, ...extItems, ...customItems];
      const order = Array.isArray(wbState.sidebarOrder) ? wbState.sidebarOrder : [];
      if (order.length) {
        const pos = new Map(order.map((id, i) => [id, i]));
        all.sort((a, b) => {
          const pa = pos.has(a.id) ? pos.get(a.id) : 9999;
          const pb = pos.has(b.id) ? pos.get(b.id) : 9999;
          return pa - pb;
        });
      }
      return all;
    }

    const sbDrag = { pendingId: null, activeId: null, timer: null, startX: 0, startY: 0, overId: null, overPos: 'bot', overTuck: false };
    let sbCtxTargetId = null;

    function ensureSidebarOverlayNodes() {
      let ctx = document.getElementById('shaoou-wb-ctx-menu');
      if (!ctx) {
        ctx = document.createElement('div');
        ctx.id = 'shaoou-wb-ctx-menu';
        ctx.className = 'so-wb-ctx-menu';
        ctx.innerHTML = `
          <div class="so-wb-ctx-head" id="soWbCtxTitle"></div>
          <div class="so-wb-ctx-item" data-cact="tuck"><span>▸</span><span id="soWbCtxTuckLbl">折叠收纳进三角区</span></div>
          <div class="so-wb-ctx-item" data-cact="pin"><span>↑</span><span>置顶到工作台首位</span></div>
          <div class="so-wb-ctx-item" data-cact="open"><span>▶</span><span>立即打开</span></div>
          <div class="so-wb-ctx-item danger" data-cact="detach"><span>✕</span><span>拆离侧栏（归还组装舱）</span></div>
        `;
        document.body.appendChild(ctx);
        ctx.querySelectorAll('[data-cact]').forEach((row) => {
          row.addEventListener('click', async (e) => {
            e.stopPropagation();
            const act = row.getAttribute('data-cact');
            const id = sbCtxTargetId;
            ctx.classList.remove('show');
            if (!id) return;
            const items = buildUnifiedSidebarItems();
            const item = items.find((x) => x.id === id);
            if (!item) return;
            if (act === 'open') {
              if (item.tabId) openTab(item.tabId);
              else if (item.dirPath) void ipc.invoke('shaoou:wb-fs-open', item.dirPath);
              else openTab('vault');
            } else if (act === 'tuck') {
              const tuck = new Set(wbState.sidebarTucked || []);
              if (tuck.has(id)) tuck.delete(id); else tuck.add(id);
              await saveStatePatch({ sidebarTucked: Array.from(tuck) });
              syncLeftSidebarNav();
            } else if (act === 'pin') {
              const order = [id, ...items.map((x) => x.id).filter((x) => x !== id)];
              const tuck = (wbState.sidebarTucked || []).filter((x) => x !== id);
              await saveStatePatch({ sidebarOrder: order, sidebarTucked: tuck });
              syncLeftSidebarNav();
            } else if (act === 'detach') {
              const det = new Set(wbState.sidebarDetached || []);
              const tuck = new Set(wbState.sidebarTucked || []);
              det.add(id); tuck.delete(id);
              if (item.tabId && drawerOpen && activeTab === item.tabId) closeDrawer();
              await saveStatePatch({ sidebarDetached: Array.from(det), sidebarTucked: Array.from(tuck) });
              wbToast(`已拆离「${item.label}」（可随时在奇械组装舱重新装配）`);
            }
          });
        });
        document.addEventListener('click', (e) => {
          if (!e.target || !e.target.closest || !e.target.closest('#shaoou-wb-ctx-menu')) ctx.classList.remove('show');
        });
      }
      let ghost = document.getElementById('shaoou-wb-drag-ghost');
      if (!ghost) {
        ghost = document.createElement('div');
        ghost.id = 'shaoou-wb-drag-ghost';
        ghost.className = 'so-wb-drag-ghost';
        document.body.appendChild(ghost);
      }
      return { ctx, ghost };
    }

    function bindGlobalSidebarDragOnce() {
      if (window.__shaoOuSbDragBound) return;
      window.__shaoOuSbDragBound = true;
      window.addEventListener('pointermove', (e) => {
        if (sbDrag.pendingId && !sbDrag.activeId && Math.hypot(e.clientX - sbDrag.startX, e.clientY - sbDrag.startY) > 6) {
          clearTimeout(sbDrag.timer);
          startSbDrag(sbDrag.pendingId, e.clientX, e.clientY);
        }
        if (!sbDrag.activeId) return;
        const { ghost } = ensureSidebarOverlayNodes();
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
        document.querySelectorAll('#shaoou-wb-sidebar-nav .so-drag-top, #shaoou-wb-sidebar-nav .so-drag-bot').forEach((x) => x.classList.remove('so-drag-top', 'so-drag-bot'));
        const tuckEl = document.getElementById('soWbTuckFolder');
        if (tuckEl) tuckEl.classList.remove('drop-hover');
        sbDrag.overId = null;
        sbDrag.overTuck = false;

        if (tuckEl) {
          const r = tuckEl.getBoundingClientRect();
          const hEl = document.getElementById('soWbTuckHead');
          const hr = hEl ? hEl.getBoundingClientRect() : r;
          if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
            if (!tuckEl.classList.contains('open') || e.clientY <= hr.bottom + 4) {
              tuckEl.classList.add('drop-hover');
              sbDrag.overTuck = true;
              return;
            }
          }
        }
        const rows = document.querySelectorAll('#shaoou-wb-sidebar-nav .so-wb-sb-item[data-sbid]');
        for (const row of rows) {
          const r = row.getBoundingClientRect();
          if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
            const tid = row.getAttribute('data-sbid');
            if (tid === sbDrag.activeId) break;
            sbDrag.overId = tid;
            sbDrag.overPos = e.clientY < r.top + r.height / 2 ? 'top' : 'bot';
            row.classList.add(sbDrag.overPos === 'top' ? 'so-drag-top' : 'so-drag-bot');
            break;
          }
        }
      });

      window.addEventListener('pointerup', async () => {
        clearTimeout(sbDrag.timer);
        if (sbDrag.activeId) {
          const srcId = sbDrag.activeId;
          const { ghost } = ensureSidebarOverlayNodes();
          ghost.style.display = 'none';
          const tuckEl = document.getElementById('soWbTuckFolder');
          if (tuckEl) tuckEl.classList.remove('drop-hover');
          document.querySelectorAll('#shaoou-wb-sidebar-nav .so-dragging, #shaoou-wb-sidebar-nav .so-drag-top, #shaoou-wb-sidebar-nav .so-drag-bot').forEach((x) => x.classList.remove('so-dragging', 'so-drag-top', 'so-drag-bot'));

          const items = buildUnifiedSidebarItems();
          const tuckSet = new Set(wbState.sidebarTucked || []);
          let order = items.map((x) => x.id);

          if (sbDrag.overTuck) {
            tuckSet.add(srcId);
            await saveStatePatch({ sidebarTucked: Array.from(tuckSet) });
          } else if (sbDrag.overId && sbDrag.overId !== srcId) {
            if (tuckSet.has(sbDrag.overId)) tuckSet.add(srcId); else tuckSet.delete(srcId);
            order = order.filter((x) => x !== srcId);
            let idx = order.indexOf(sbDrag.overId);
            if (idx < 0) idx = order.length;
            else if (sbDrag.overPos === 'bot') idx += 1;
            order.splice(idx, 0, srcId);
            await saveStatePatch({ sidebarOrder: order, sidebarTucked: Array.from(tuckSet) });
          }
          sbDrag.activeId = null;
          sbDrag.pendingId = null;
          syncLeftSidebarNav();
          return;
        }
        sbDrag.pendingId = null;
      });
    }

    function startSbDrag(id, cx, cy) {
      sbDrag.activeId = id;
      const items = buildUnifiedSidebarItems();
      const item = items.find((x) => x.id === id);
      const { ghost } = ensureSidebarOverlayNodes();
      ghost.textContent = `✦ ${item ? item.label : id}`;
      ghost.style.display = 'flex';
      ghost.style.left = `${cx}px`;
      ghost.style.top = `${cy}px`;
      const el = document.querySelector(`#shaoou-wb-sidebar-nav .so-wb-sb-item[data-sbid="${CSS.escape ? CSS.escape(id) : id}"]`);
      if (el) el.classList.add('so-dragging');
    }

    function renderSidebarRowHtml(item) {
      const badge = item.tabId ? getTabBadge(item.tabId) : null;
      const isAct = item.tabId && drawerOpen && activeTab === item.tabId;
      return `
        <button type="button" class="so-wb-sb-item${isAct ? ' active' : ''}" data-sbid="${esc(item.id)}"${item.tabId ? ` data-sbtab="${esc(item.tabId)}"` : ''}>
          <span class="so-wb-sb-left">
            <span class="so-wb-sb-ico">${item.icon}</span>
            <span>${esc(item.label)}</span>
          </span>
          <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
            ${badge ? `<span class="so-wb-sb-badge${badge.hot ? ' hot' : ''}">${esc(badge.text)}</span>` : ''}
            <span class="so-wb-src-tag ${item.cat}">${esc(item.tag)}</span>
          </span>
        </button>`;
    }

    function syncLeftSidebarNav() {
      try {
        let nav = document.getElementById('shaoou-wb-sidebar-nav');
        if (!nav || !nav.isConnected) {
          const anchor = findSidebarInsertAnchor();
          if (!anchor || !anchor.node) return;
          nav = document.createElement('div');
          nav.id = 'shaoou-wb-sidebar-nav';
          nav.className = 'so-wb-sidebar-nav';
          if (anchor.mode === 'after') anchor.node.insertAdjacentElement('afterend', nav);
          else anchor.node.insertAdjacentElement('beforebegin', nav);
        }
        bindGlobalSidebarDragOnce();

        const all = buildUnifiedSidebarItems();
        const detachedSet = new Set(wbState.sidebarDetached || []);
        // Default tuck non-primary external plugins into the crystal triangle shelf on first run unless explicitly moved
        const hasSavedTuck = Array.isArray(wbState.sidebarTucked) && wbState.sidebarTucked.length > 0;
        const tuckedSet = new Set(
          hasSavedTuck
            ? wbState.sidebarTucked
            : all.filter((x) => !x.tabId && x.id !== 'ext:agy-soul' && x.id !== 'ext:github').map((x) => x.id)
        );
        const mounted = all.filter((x) => !detachedSet.has(x.id));
        const primary = mounted.filter((x) => !tuckedSet.has(x.id));
        const tucked = mounted.filter((x) => tuckedSet.has(x.id));

        // Max 5 glowing diamonds + clean parenthesized (N) overflow (icon + diamonds only, zero redundant labels)
        const gemsHtml = tucked.length === 0
          ? '<span class="so-wb-empty-slot"></span>'
          : tucked.slice(0, 5).map((m) => `<span class="so-wb-gem-dot" title="${esc(m.label)}"></span>`).join('')
            + (tucked.length > 5 ? `<span class="so-wb-overflow-num">(${tucked.length})</span>` : '');

        nav.classList.toggle('collapsed', sidebarCollapsed);
        nav.innerHTML = `
          <div class="so-wb-sb-head" id="soWbSbHead" title="点击折叠/展开少偶工作台（长按拖拽排序 · 右键折叠收纳）">
            <span>✦ 少偶工作台</span>
            <span>${sidebarCollapsed ? '▸' : '▾'}</span>
          </div>
          <div class="so-wb-sb-list">
            ${primary.map(renderSidebarRowHtml).join('')}
            <div class="so-wb-tuck-folder${sidebarTuckOpen ? ' open' : ''}" id="soWbTuckFolder">
              <div class="so-wb-tuck-head" id="soWbTuckHead" title="${tucked.length ? `已折叠 ${tucked.length} 项：${esc(tucked.map((m) => m.label).join(' · '))}` : '将不常用插件拖入此处折叠'}">
                <svg class="so-wb-tuck-tri so-custom-svg" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <defs><linearGradient id="soWbTriG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e0fbff"/><stop offset="50%" stop-color="#f8e8ff"/><stop offset="100%" stop-color="#ffadd6"/></linearGradient></defs>
                  <polygon points="5,2.5 17.5,10 5,17.5" fill="url(#soWbTriG)" stroke="#ffffff" stroke-width="0.9" stroke-linejoin="round"/>
                </svg>
                <span class="so-wb-tuck-line"></span>
                <span class="so-wb-tuck-gems">${gemsHtml}</span>
              </div>
              <div class="so-wb-tuck-body">
                ${tucked.length ? tucked.map(renderSidebarRowHtml).join('') : '<div style="font-size:10.5px;opacity:0.6;text-align:center;padding:5px;">拖入或右键插件折叠于此</div>'}
              </div>
            </div>
            <button type="button" class="so-wb-vault-btn" id="soWbVaultOpen">＋ 奇械组装舱（官方 / 民间 / 内置）</button>
          </div>
        `;

        const head = nav.querySelector('#soWbSbHead');
        if (head) head.onclick = () => { sidebarCollapsed = !sidebarCollapsed; syncLeftSidebarNav(); };
        const tuckHead = nav.querySelector('#soWbTuckHead');
        if (tuckHead) tuckHead.onclick = () => { sidebarTuckOpen = !sidebarTuckOpen; syncLeftSidebarNav(); };
        const vaultBtn = nav.querySelector('#soWbVaultOpen');
        if (vaultBtn) vaultBtn.onclick = (e) => { e.stopPropagation(); openTab('vault'); };

        nav.querySelectorAll('.so-wb-sb-item[data-sbid]').forEach((btn) => {
          const id = btn.getAttribute('data-sbid');
          const tabId = btn.getAttribute('data-sbtab');
          btn.addEventListener('contextmenu', (e) => {
            e.preventDefault(); e.stopPropagation();
            sbCtxTargetId = id;
            const item = all.find((x) => x.id === id);
            const { ctx } = ensureSidebarOverlayNodes();
            const ttl = document.getElementById('soWbCtxTitle');
            const lbl = document.getElementById('soWbCtxTuckLbl');
            if (ttl) ttl.textContent = `✦ ${item ? item.label : id}`;
            if (lbl) lbl.textContent = tuckedSet.has(id) ? '移回主侧栏显示' : '折叠收纳进三角区';
            ctx.style.left = `${Math.min(e.clientX, window.innerWidth - 200)}px`;
            ctx.style.top = `${Math.min(e.clientY, window.innerHeight - 170)}px`;
            ctx.classList.add('show');
          });
          btn.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            sbDrag.pendingId = id; sbDrag.startX = e.clientX; sbDrag.startY = e.clientY;
            clearTimeout(sbDrag.timer);
            sbDrag.timer = setTimeout(() => { if (sbDrag.pendingId === id) startSbDrag(id, e.clientX, e.clientY); }, 180);
          });
          btn.onclick = (e) => {
            e.stopPropagation();
            if (sbDrag.activeId) return;
            if (tabId) {
              if (drawerOpen && activeTab === tabId) closeDrawer();
              else openTab(tabId);
            } else {
              const item = all.find((x) => x.id === id);
              if (item && item.dirPath) {
                void ipc.invoke('shaoou:wb-fs-open', item.dirPath);
                wbToast(`✦ 已打开插件目录 · ${item.label}`);
              } else {
                openTab('vault');
              }
            }
          };
        });
      } catch {}
    }

    // === ObsidianPrism-Inspired Native Model & Reasoning Effort Switcher ===
    function findNativeModelButton() {
      const card = document.querySelector('.surface-composer-card');
      if (!card) return null;
      const btns = Array.from(card.querySelectorAll('button, [role="button"]'));
      for (const b of btns) {
        if (b.closest && b.closest('.so-tb-inline')) continue;
        const txt = String(b.innerText || b.textContent || '').trim();
        if (/Gemini|Claude|GPT|Neon|Carbon|Flash|Pro|Sonnet|Opus|Orchestrator|Helium|Hydrogen/i.test(txt) && txt.length <= 42) {
          return b;
        }
      }
      return null;
    }

    function readLiveModelInfo() {
      const btn = findNativeModelButton();
      const raw = btn ? String(btn.innerText || btn.textContent || '').replace(/\s+/g, ' ').trim() : '';
      let tier = '';
      if (/极高|超高|最高|XHigh|extra\s*high|\bMax\b/i.test(raw)) tier = 'xhigh';
      else if (/高|\bHigh\b/i.test(raw)) tier = 'high';
      else if (/中|\bMedium\b|\bMed\b/i.test(raw)) tier = 'medium';
      else if (/低|\bLow\b/i.test(raw)) tier = 'low';

      let family = '';
      const mFam = raw.match(/(Neon|Carbon|Helium|Hydrogen|Flash|Pro|Orchestrator|Claude|Sonnet|Opus|GPT)/i);
      if (mFam) family = mFam[1];
      const shortModel = family || (raw ? raw.slice(0, 10) : '模型');
      return { raw, family, shortModel, tier };
    }

    function openNativeModelPicker() {
      const btn = findNativeModelButton();
      if (btn) {
        btn.click();
      } else {
        wbToast('请先切到包含输入框的对话或主页视图');
      }
    }

    function isElVisible(el) {
      if (!el || !el.isConnected) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }

    function triggerNativeControl(el) {
      if (!el) return;
      try {
        try { el.focus({ preventScroll: true }); } catch {}
        const r = el.getBoundingClientRect();
        const opts = { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, buttons: 1 };
        try { el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true }, opts))); } catch {}
        el.dispatchEvent(new MouseEvent('mousedown', opts));
        try { el.dispatchEvent(new PointerEvent('pointerup', Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 0 }, opts))); } catch {}
        el.dispatchEvent(new MouseEvent('mouseup', Object.assign({}, opts, { buttons: 0 })));
        el.click();
      } catch {
        try { el.click(); } catch {}
      }
    }

    function matchEffortTierText(rawText, tierId, compactOnly) {
      const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
      const firstLine = String(rawText || '').split(/\r?\n/)[0].trim();
      const strippedFull = clean.replace(/[✓✔●•·()（）\[\]<>›»\s]/g, '');
      const strippedHead = firstLine.replace(/[✓✔●•·()（）\[\]<>›»\s]/g, '');
      if (compactOnly) {
        const testTok = (tok) => {
          if (!tok || tok.length > 14) return false;
          if (tierId === 'xhigh') return /^(?:极高|超高|最高|xhigh|extrahigh|max)$/i.test(tok);
          if (tierId === 'high')  return /^(?:高|high)$/i.test(tok);
          if (tierId === 'medium') return /^(?:中|中等|均衡|medium|med)$/i.test(tok);
          if (tierId === 'low')   return /^(?:低|轻|快速|low|minimal|fast)$/i.test(tok);
          return false;
        };
        return testTok(strippedFull) || testTok(strippedHead);
      }
      const target = firstLine || clean;
      if (tierId === 'xhigh') return /极高|超高|最高|xhigh|extra\s*high|\bmax\b/i.test(target);
      if (tierId === 'high')  return /(?:高|\bhigh\b)/i.test(target) && !/极高|超高|最高|高度|高风险|更高|提高|高效|xhigh|extra\s*high|higher/i.test(target);
      if (tierId === 'medium') return /(?:中|\bmedium\b|\bmed\b)/i.test(target) && !/中文|中间|中心|对话中|推演中|思考中|处理中|正在|进行中|居中/i.test(target);
      if (tierId === 'low')   return /(?:低|\blow\b|minimal)/i.test(target) && !/降低|更低|低于|最低/i.test(target);
      return false;
    }

    function isControlActive(el) {
      if (!el) return false;
      if (el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true') return true;
      const ds = el.getAttribute('data-state') || '';
      if (ds === 'checked' || ds === 'on' || ds === 'active') return true;
      if (el.getAttribute('data-active') === 'true') return true;
      const cls = String(el.className || '');
      if (/\bbg-primary\b|\btext-primary-foreground\b|\bselected\b|\bactive\b/.test(cls)) return true;
      return false;
    }

    function discoverLiveEffortMap(rootMenu, curInfo) {
      const tiers = ['low', 'medium', 'high', 'xhigh'];
      const map = { low: null, medium: null, high: null, xhigh: null, mode: 'none', activeTier: '', slider: null };

      // Gather open poppers (current menu FIRST, then any nested/sibling Radix submenus)
      const scopes = [];
      if (rootMenu && rootMenu.isConnected) scopes.push(rootMenu);
      document.querySelectorAll('[data-radix-popper-content-wrapper], [role="menu"], [role="listbox"], [role="dialog"], [data-state="open"]').forEach((p) => {
        if (p !== rootMenu && isElVisible(p) && !scopes.includes(p)) scopes.push(p);
      });

      const SEL = 'button, [role="button"], [role="radio"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="option"], [data-radix-collection-item], [tabindex="0"], label';
      const allEls = [];
      for (const sc of scopes) {
        sc.querySelectorAll(SEL).forEach((el) => {
          if (el.closest && el.closest('.so-ratchet-panel')) return;
          if (!isElVisible(el)) return;
          if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
          if (!allEls.includes(el)) allEls.push(el);
        });
        if (!map.slider) {
          const sl = sc.querySelector('input[type="range"]:not(.so-ratchet-native), [role="slider"]');
          if (sl && isElVisible(sl) && !(sl.closest && sl.closest('.so-ratchet-panel'))) map.slider = sl;
        }
      }

      // Priority 1: Inline Segmented / Radio "思考深度 (Thinking effort)" buttons (compact exact labels: 低/中/高/极高)
      let segHits = 0;
      for (const el of allEls) {
        const txt = String(el.innerText || el.textContent || '').trim();
        for (const tid of tiers) {
          if (!map[tid] && matchEffortTierText(txt, tid, true)) {
            map[tid] = el;
            segHits++;
            if (isControlActive(el)) map.activeTier = tid;
          }
        }
      }
      if (segHits >= 2) {
        map.mode = 'segmented';
        return map;
      }

      // Priority 2: Combined Model Family + Tier items (e.g. "Gemini Neon (极高)" or "Gemini Neon 高")
      map.low = map.medium = map.high = map.xhigh = null;
      let famHits = 0;
      const famRe = curInfo && curInfo.family ? new RegExp(curInfo.family, 'i') : null;
      if (famRe) {
        for (const el of allEls) {
          const txt = String(el.innerText || el.textContent || '').trim();
          if (!famRe.test(txt)) continue;
          for (const tid of tiers) {
            if (!map[tid] && matchEffortTierText(txt, tid, false)) {
              map[tid] = el;
              famHits++;
              if (isControlActive(el)) map.activeTier = tid;
            }
          }
        }
      }
      if (famHits >= 1) {
        map.mode = 'family-rows';
        return map;
      }

      // Priority 3: Any open menu item matching the tier label (e.g. inside an already-open submenu)
      let anyHits = 0;
      for (const el of allEls) {
        const txt = String(el.innerText || el.textContent || '').trim();
        for (const tid of tiers) {
          if (!map[tid] && matchEffortTierText(txt, tid, false)) {
            map[tid] = el;
            anyHits++;
            if (isControlActive(el)) map.activeTier = tid;
          }
        }
      }
      if (anyHits >= 1) map.mode = 'any-rows';
      else if (map.slider) map.mode = 'slider';
      return map;
    }

    // === Discover Unique Model Families Inside Open Antigravity Model Menu ===
    function discoverLiveModels(rootMenu) {
      const models = [];
      const seen = new Set();
      if (!rootMenu || !rootMenu.isConnected) return models;
      const SEL = '[role="menuitem"], [role="menuitemradio"], [role="option"], [data-radix-collection-item], button, [role="button"]';
      const nodes = Array.from(rootMenu.querySelectorAll(SEL));
      const famPatterns = [
        { key: 'orchestrator', label: '编排器', re: /Orchestrator|编排器/i },
        { key: 'neon',         label: 'Neon',   re: /\bNeon\b/i },
        { key: 'carbon',       label: 'Carbon', re: /\bCarbon\b/i },
        { key: 'helium',       label: 'Helium', re: /\bHelium\b/i },
        { key: 'hydrogen',     label: 'Hydrogen', re: /\bHydrogen\b/i },
        { key: 'opus',         label: 'Opus',   re: /\bOpus\b/i },
        { key: 'sonnet',       label: 'Sonnet', re: /\bSonnet\b/i },
        { key: 'pro',          label: 'Pro',    re: /Gemini[\s\d.]*Pro|\bPro\b/i },
        { key: 'flash',        label: 'Flash',  re: /\bFlash\b/i },
        { key: 'claude',       label: 'Claude', re: /\bClaude\b/i },
        { key: 'gpt',          label: 'GPT',    re: /\bGPT/i },
      ];
      for (const el of nodes) {
        if (el.closest && el.closest('.so-ratchet-panel')) continue;
        if (!isElVisible(el)) continue;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
        const raw = String(el.innerText || el.textContent || '').trim();
        const firstLine = raw.split(/\r?\n/)[0].replace(/\s+/g, ' ').trim();
        if (!firstLine || firstLine.length > 52) continue;
        // Skip pure effort-tier buttons (低/中/高/极高)
        if (matchEffortTierText(firstLine, 'low', true) || matchEffortTierText(firstLine, 'medium', true)
          || matchEffortTierText(firstLine, 'high', true) || matchEffortTierText(firstLine, 'xhigh', true)) continue;
        const matched = famPatterns.find((fp) => fp.re.test(firstLine));
        if (!matched) continue;
        if (!seen.has(matched.key)) {
          seen.add(matched.key);
          const cleanFull = firstLine.replace(/\s*[（(](?:低|中|高|极高|超高|Low|Medium|High|XHigh|Extra\s*High)[)）]\s*/gi, '').trim();
          models.push({ key: matched.key, label: matched.label, fullName: cleanFull || matched.label, els: [el], active: isControlActive(el) });
        } else {
          const entry = models.find((m) => m.key === matched.key);
          if (entry) {
            entry.els.push(el);
            if (isControlActive(el)) entry.active = true;
          }
        }
      }
      return models;
    }

    let soSkipMenuAnimUntil = 0;

    function spawnWheelSparks(track, pct, isUltra) {
      if (!track || !track.isConnected) return;
      const count = isUltra ? 10 : 5;
      for (let i = 0; i < count; i++) {
        const sp = document.createElement('span');
        sp.className = 'so-wspark';
        sp.style.left = `${pct}%`;
        if (isUltra) {
          sp.style.width = '6px';
          sp.style.height = '6px';
          sp.style.background = i % 2 === 0 ? '#FFF6CE' : '#FF9AC4';
          sp.style.boxShadow = '0 0 12px #FFD074, 0 0 18px #EE82AB';
        }
        const ang = isUltra
          ? ((i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25)
          : ((-Math.PI * 0.85) + (i / 4) * (Math.PI * 0.7) + (Math.random() - 0.5) * 0.3);
        const dist = isUltra ? (18 + Math.random() * 20) : (14 + Math.random() * 14);
        sp.style.setProperty('--sx', `${Math.round(Math.cos(ang) * dist)}px`);
        sp.style.setProperty('--sy', `${Math.round(Math.sin(ang) * dist)}px`);
        track.appendChild(sp);
        setTimeout(() => sp.remove(), 460);
      }
    }

    function bindAstrolabeWheel(groupEl, items, getCurIdx, onCommit, iconChar, onPreview) {
      const track = groupEl.querySelector('.so-ratchet-track');
      const fill = groupEl.querySelector('.so-ratchet-fill');
      const thumb = groupEl.querySelector('.so-ratchet-thumb');
      const valEl = groupEl.querySelector('.so-ratchet-val');
      const dots = Array.from(groupEl.querySelectorAll('.so-ratchet-dot'));
      const labels = Array.from(groupEl.querySelectorAll('.so-ratchet-labels span'));
      const count = Math.max(1, items.length);
      const posOf = (idx) => count <= 1 ? 50 : (8 + (idx / (count - 1)) * 84);
      const isEffort = groupEl.getAttribute('data-kind') === 'effort';

      const paint = (idx, continuousPct, rotDeg) => {
        const clamped = Math.max(0, Math.min(count - 1, idx));
        const spec = items[clamped] || items[0];
        const pct = typeof continuousPct === 'number' ? continuousPct : posOf(clamped);
        const rot = typeof rotDeg === 'number' ? rotDeg : (clamped * 90);
        if (isEffort) groupEl.setAttribute('data-tier', String(clamped));
        if (fill) fill.style.width = `${pct}%`;
        if (thumb) {
          thumb.style.left = `${pct}%`;
          thumb.style.setProperty('--so-rot', `${Math.round(rot)}deg`);
          if (iconChar) thumb.textContent = iconChar;
        }
        if (valEl && spec) valEl.textContent = spec.flavor || spec.fullName || spec.label;
        dots.forEach((d, i) => d.classList.toggle('on', i <= clamped));
        labels.forEach((s, i) => s.classList.toggle('on', i === clamped));
        if (typeof onPreview === 'function') onPreview(clamped);
      };

      let dragging = false;
      let dragIdx = getCurIdx();
      let lastSparkIdx = dragIdx;

      const calcFromX = (cx) => {
        const rect = track.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (cx - rect.left) / Math.max(1, rect.width)));
        const pct = 8 + ratio * 84;
        const idx = count <= 1 ? 0 : Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1))));
        return { ratio, pct, idx };
      };

      track.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        track.classList.add('dragging');
        try { track.setPointerCapture(e.pointerId); } catch {}
        const d = calcFromX(e.clientX);
        if (d.idx !== lastSparkIdx) { lastSparkIdx = d.idx; spawnWheelSparks(track, d.pct, isEffort && d.idx === 3); }
        dragIdx = d.idx;
        paint(d.idx, d.pct, d.ratio * 320);
      });
      track.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        e.preventDefault();
        e.stopPropagation();
        const d = calcFromX(e.clientX);
        if (d.idx !== lastSparkIdx) { lastSparkIdx = d.idx; spawnWheelSparks(track, d.pct, isEffort && d.idx === 3); }
        dragIdx = d.idx;
        paint(d.idx, d.pct, d.ratio * 320);
      });
      const finish = (e) => {
        if (!dragging) return;
        e.preventDefault();
        e.stopPropagation();
        dragging = false;
        track.classList.remove('dragging');
        try { track.releasePointerCapture(e.pointerId); } catch {}
        paint(dragIdx);
        spawnWheelSparks(track, posOf(dragIdx), isEffort && dragIdx === 3);
        void onCommit(dragIdx);
      };
      track.addEventListener('pointerup', finish);
      track.addEventListener('pointercancel', finish);

      // Mouse Scroll Wheel Spin directly over track!
      let wheelCooldown = 0;
      track.addEventListener('wheel', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = Date.now();
        if (now - wheelCooldown < 130) return;
        wheelCooldown = now;
        const delta = e.deltaY > 0 ? 1 : -1;
        const nextIdx = Math.max(0, Math.min(count - 1, getCurIdx() + delta));
        if (nextIdx !== getCurIdx()) {
          paint(nextIdx);
          spawnWheelSparks(track, posOf(nextIdx), isEffort && nextIdx === 3);
          void onCommit(nextIdx);
        }
      }, { passive: false });

      labels.forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const idx = Number(el.getAttribute('data-ridx'));
          paint(idx);
          spawnWheelSparks(track, posOf(idx), isEffort && idx === 3);
          void onCommit(idx);
        });
      });

      paint(getCurIdx());
      return { paint, dots };
    }

    function closeOpenModelMenu(container) {
      try {
        if (!container || !container.isConnected) return;
        const escDown = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true });
        container.dispatchEvent(escDown);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }));
        setTimeout(() => {
          if (container && container.isConnected) {
            const btn = findNativeModelButton();
            if (btn) triggerNativeControl(btn);
          }
        }, 70);
      } catch {}
    }

    // === Inject ShaoOu × ObsidianPrism「✦ 霜月双轮星盘 (模型轮 × 推理轮 + ULTRA 星穹蜕变)」(v8.1) ===
    function injectModelMenuRatchet() {
      try {
        const poppers = Array.from(document.querySelectorAll('[role="menu"], [role="listbox"], [data-radix-popper-content-wrapper]'));
        for (const rawMenu of poppers) {
          const container = rawMenu.matches('[role="menu"], [role="listbox"]')
            ? rawMenu
            : (rawMenu.querySelector('[role="menu"], [role="listbox"]') || rawMenu.firstElementChild || rawMenu);
          if (!container || !isElVisible(container)) continue;
          if (container.querySelector('.so-ratchet-panel')) continue;

          const probeItems = Array.from(container.querySelectorAll('button, [role="menuitem"], [role="menuitemradio"], [role="option"], [data-radix-collection-item]'));
          if (probeItems.length < 2) continue;
          const combined = probeItems.map((i) => i.innerText || i.textContent || '').join(' ');
          if (!/Gemini|Claude|Neon|Carbon|Helium|Hydrogen|Flash|Orchestrator/i.test(combined)) continue;
          // CRITICAL GUARD: NEVER hijack Antigravity's /slash-command or @mention autocomplete popups!
          if (/Compact the conversation|summarize history|ego-browser|brainstorming|SKILL\.md|斜杠|压缩上下文/i.test(combined)) continue;
          const edCheck = getComposerEditor().editor;
          const edTxt = edCheck ? String(edCheck.value || edCheck.textContent || '').trim() : '';
          const nativeModelBtn = findNativeModelButton();
          const modelBtnExpanded = Boolean(nativeModelBtn && (nativeModelBtn.getAttribute('aria-expanded') === 'true' || nativeModelBtn.getAttribute('data-state') === 'open'));
          if (/^[/@]/.test(edTxt) && !modelBtnExpanded) continue;
          const preModels = discoverLiveModels(container);
          if (preModels.length < 2) continue;

          // 1. Transform native model menu into Flowing Liquid-Glass Star-Chart
          container.setAttribute('data-so-model-menu', '1');
          if (Date.now() < soSkipMenuAnimUntil) container.setAttribute('data-so-reopen', '1');
          if (!container.__soMenuGlowBound) {
            container.__soMenuGlowBound = true;
            container.addEventListener('pointermove', (ev) => {
              const r = container.getBoundingClientRect();
              container.style.setProperty('--so-mmx', `${Math.round(ev.clientX - r.left)}px`);
              container.style.setProperty('--so-mmy', `${Math.round(ev.clientY - r.top)}px`);
            }, { passive: true });
          }

          const tierDefs = [
            { id: 'low',    label: '轻',      flavor: '霜月微吟 · 低' },
            { id: 'medium', label: '均',      flavor: '均衡流转 · 中' },
            { id: 'high',   label: '深',      flavor: '霜月深思 · 高' },
            { id: 'xhigh',  label: '极·ULTRA', flavor: '奇械超频 · ULTRA' },
          ];

          const curInfo = readLiveModelInfo();
          const modelDefs = preModels;
          let liveMap = discoverLiveEffortMap(container, curInfo);
          let curModelIdx = Math.max(0, modelDefs.findIndex((m) => m.active || (curInfo.family && m.key === curInfo.family.toLowerCase())));
          let curTierIdx = tierDefs.findIndex((t) => t.id === (liveMap.activeTier || curInfo.tier));
          if (curTierIdx < 0) curTierIdx = 2;

          let banner = container.querySelector('.so-mm-banner');
          if (!banner) {
            banner = document.createElement('div');
            banner.className = 'so-mm-banner';
            container.insertBefore(banner, container.firstChild);
          }

          const buildWheelHtml = (kind, title, items, activeIdx, iconChar) => {
            const c = Math.max(1, items.length);
            const pct = c <= 1 ? 50 : (8 + (activeIdx / (c - 1)) * 84);
            return `
              <div class="so-wheel-group" data-kind="${kind}" ${kind === 'effort' ? `data-tier="${activeIdx}"` : ''}>
                <div class="so-ratchet-head">
                  <span class="so-ratchet-title">${title} <span class="so-ratchet-hint">${kind === 'model' ? '暂存不闪关' : '选定自动收起'}</span></span>
                  <span class="so-ratchet-val-wrap">
                    <span class="so-ratchet-val">${esc(items[activeIdx] ? (items[activeIdx].flavor || items[activeIdx].fullName || items[activeIdx].label) : '')}</span>
                    ${kind === 'model' ? `<button type="button" class="so-ratchet-apply-btn" id="soModelApplyBtn" title="仅应用此模型并收起">✓ 应用</button>` : ''}
                  </span>
                </div>
                <div class="so-ratchet-track">
                  <div class="so-ratchet-fill" style="width:${pct}%;"></div>
                  ${items.map((_it, i) => `<span class="so-ratchet-dot${i <= activeIdx ? ' on' : ''}" data-ridx="${i}"></span>`).join('')}
                  <span class="so-ratchet-thumb" style="left:${pct}%;--so-rot:${activeIdx * 90}deg;">${iconChar}</span>
                </div>
                <div class="so-ratchet-labels">
                  ${items.map((it, i) => `<span class="${i === activeIdx ? 'on' : ''}" data-ridx="${i}" title="${esc(it.fullName || it.flavor || it.label)}">${esc(it.label)}</span>`).join('')}
                </div>
              </div>
            `;
          };

          const panel = document.createElement('div');
          panel.className = 'so-ratchet-panel';
          panel.innerHTML = (modelDefs.length >= 2 ? buildWheelHtml('model', '✦ 星盘模型轮', modelDefs, curModelIdx, '✦') : '')
            + buildWheelHtml('effort', '⚙ 霜月推理轮', tierDefs, curTierIdx, '⚙');

          let appliedModelIdx = curModelIdx;
          const applyBtn = panel.querySelector('#soModelApplyBtn');

          const syncStagedModelVisual = () => {
            const staged = modelDefs[curModelIdx];
            const isDirty = curModelIdx !== appliedModelIdx;
            if (applyBtn) applyBtn.classList.toggle('show', isDirty);
            container.querySelectorAll('[data-so-staged]').forEach((n) => n.removeAttribute('data-so-staged'));
            if (isDirty && staged && staged.els && staged.els[0]) {
              staged.els.forEach((el) => el.setAttribute('data-so-staged', '1'));
            }
          };

          const syncUltraVisual = (tierIdx) => {
            const isUltra = tierIdx === 3;
            const infoNow = readLiveModelInfo();
            const modelName = (modelDefs[curModelIdx] && modelDefs[curModelIdx].label) || infoNow.shortModel;
            if (isUltra) {
              container.setAttribute('data-ultra', '1');
              panel.setAttribute('data-ultra', '1');
              banner.innerHTML = `<span>✦ 霜月超频 · ULTRA 星穹解放</span><span class="so-ultra-pill">ULTRA</span>`;
            } else {
              container.removeAttribute('data-ultra');
              panel.removeAttribute('data-ultra');
              banner.innerHTML = `<span>✦ 霜月双轮星盘 · 模型与推演</span><span class="so-mm-banner-sub">${esc(modelName)}</span>`;
            }
          };

          let modelWheelApi = null;
          let effortWheelApi = null;

          const refreshAvailability = () => {
            const infoNow = readLiveModelInfo();
            liveMap = discoverLiveEffortMap(container, infoNow);
            const hasExplicitMap = liveMap.mode === 'segmented' || liveMap.mode === 'family-rows';
            if (effortWheelApi) {
              effortWheelApi.dots.forEach((d, i) => {
                const avail = !hasExplicitMap || !!liveMap[tierDefs[i].id];
                d.classList.toggle('dim', !avail);
              });
            }
            const detTier = tierDefs.findIndex((t) => t.id === (liveMap.activeTier || infoNow.tier));
            if (detTier >= 0 && detTier !== curTierIdx) {
              curTierIdx = detTier;
              if (effortWheelApi) effortWheelApi.paint(curTierIdx);
            }
            syncUltraVisual(curTierIdx);
            if (modelDefs.length >= 2 && infoNow.family && curModelIdx === appliedModelIdx) {
              const detModel = modelDefs.findIndex((m) => m.key === infoNow.family.toLowerCase());
              if (detModel >= 0) {
                appliedModelIdx = detModel;
                curModelIdx = detModel;
                if (modelWheelApi) modelWheelApi.paint(curModelIdx);
              }
            }
          };

          const commitModelAndOptionalEffort = async (targetModelIdx, targetTierId, closeAfter) => {
            const targetModel = modelDefs[targetModelIdx];
            if (!targetModel) return false;
            const freshModels = discoverLiveModels(container);
            const fresh = freshModels.find((m) => m.key === targetModel.key) || targetModel;
            const chosenEl = (targetTierId
              ? fresh.els.find((el) => matchEffortTierText(el.innerText || el.textContent || '', targetTierId, false))
              : null) || fresh.els[0];
            if (!chosenEl) return false;
            appliedModelIdx = targetModelIdx;
            syncStagedModelVisual();
            triggerNativeControl(chosenEl);
            if (closeAfter) setTimeout(() => closeOpenModelMenu(container), 220);
            return true;
          };

          // Bind Wheel #1: Model Selector — ZERO FLICKER! Stages locally inside star-chart without closing Radix!
          const modelGrp = panel.querySelector('.so-wheel-group[data-kind="model"]');
          if (modelGrp && modelDefs.length >= 2) {
            modelWheelApi = bindAstrolabeWheel(modelGrp, modelDefs, () => curModelIdx, async (idx) => {
              curModelIdx = idx;
              syncStagedModelVisual();
              syncUltraVisual(curTierIdx);
            }, '✦', (previewIdx) => {
              curModelIdx = previewIdx;
              syncStagedModelVisual();
              syncUltraVisual(curTierIdx);
            });
          }

          if (applyBtn) {
            applyBtn.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              const curTierId = (tierDefs[curTierIdx] && tierDefs[curTierIdx].id) || 'high';
              const targetModel = modelDefs[curModelIdx];
              void commitModelAndOptionalEffort(curModelIdx, curTierId, true).then((ok) => {
                if (ok && targetModel) {
                  if (window.__shaoOuPlayFx) window.__shaoOuPlayFx('ratchet');
                  wbToast(`✦ 已切换模型：${targetModel.fullName}`);
                }
                setTimeout(() => updateHud(), 150);
              });
            });
          }

          // Bind Wheel #2: Reasoning Effort — Atomically commits (staged model + effort) & auto-closes!
          const effortGrp = panel.querySelector('.so-wheel-group[data-kind="effort"]');
          if (effortGrp) {
            effortWheelApi = bindAstrolabeWheel(effortGrp, tierDefs, () => curTierIdx, async (idx) => {
              curTierIdx = idx;
              const spec = tierDefs[idx];
              if (!spec) return;
              syncUltraVisual(idx);

              if (modelDefs.length >= 2 && curModelIdx !== appliedModelIdx) {
                const stagedModel = modelDefs[curModelIdx];
                const freshModels = discoverLiveModels(container);
                const fresh = freshModels.find((m) => m.key === stagedModel.key) || stagedModel;
                const combinedHit = fresh.els.find((el) => matchEffortTierText(el.innerText || el.textContent || '', spec.id, false));
                if (combinedHit) {
                  appliedModelIdx = curModelIdx;
                  syncStagedModelVisual();
                  triggerNativeControl(combinedHit);
                  if (window.__shaoOuPlayFx) window.__shaoOuPlayFx(idx === 3 ? 'ultra' : 'ratchet');
                  wbToast(idx === 3 ? `✦ ${fresh.fullName} · ULTRA 超频解放！` : `✦ 已切换：${fresh.fullName} · ${spec.flavor}`);
                  setTimeout(() => { updateHud(); closeOpenModelMenu(container); }, idx === 3 ? 340 : 220);
                  return;
                }
                if (fresh.els[0]) {
                  appliedModelIdx = curModelIdx;
                  syncStagedModelVisual();
                  triggerNativeControl(fresh.els[0]);
                  await new Promise((r) => setTimeout(r, 95));
                }
              }

              const infoNow = readLiveModelInfo();
              let map = discoverLiveEffortMap(container, infoNow);
              let targetEl = map[spec.id];

              if (!targetEl && map.slider && map.slider.tagName === 'INPUT') {
                try {
                  const sl = map.slider;
                  const min = Number(sl.min || 0);
                  const max = Number(sl.max || 3);
                  const nextVal = Math.round(min + (idx / 3) * (max - min));
                  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
                  if (setter) setter.call(sl, String(nextVal));
                  else sl.value = String(nextVal);
                  sl.dispatchEvent(new Event('input', { bubbles: true }));
                  sl.dispatchEvent(new Event('change', { bubbles: true }));
                  if (window.__shaoOuPlayFx) window.__shaoOuPlayFx(idx === 3 ? 'ultra' : 'ratchet');
                  wbToast(`⚙ 霜月推理档位：${spec.flavor}`);
                  setTimeout(() => closeOpenModelMenu(container), 260);
                  return;
                } catch {}
              }

              if (!targetEl && infoNow.family) {
                const famRe = new RegExp(infoNow.family, 'i');
                const subTrigger = Array.from(container.querySelectorAll('[aria-haspopup="menu"], [role="menuitem"], [data-radix-collection-item]'))
                  .find((el) => !(el.closest && el.closest('.so-ratchet-panel')) && famRe.test(String(el.innerText || el.textContent || '')));
                if (subTrigger) {
                  try {
                    subTrigger.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
                    subTrigger.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
                    subTrigger.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    subTrigger.focus();
                  } catch {}
                  await new Promise((r) => setTimeout(r, 120));
                  map = discoverLiveEffortMap(container, infoNow);
                  targetEl = map[spec.id];
                }
              }

              if (targetEl) {
                triggerNativeControl(targetEl);
                if (window.__shaoOuPlayFx) window.__shaoOuPlayFx(idx === 3 ? 'ultra' : 'ratchet');
                wbToast(idx === 3 ? '✦ ULTRA 奇械超频已解放！' : `⚙ 霜月推理档位：${spec.flavor}`);
                setTimeout(() => {
                  updateHud();
                  closeOpenModelMenu(container);
                }, idx === 3 ? 340 : 220);
              } else {
                wbToast(`当前「${infoNow.shortModel}」未开放「${spec.label}」档位`);
                setTimeout(() => { if (container.isConnected) refreshAvailability(); }, 150);
              }
            }, '⚙', (previewIdx) => {
              syncUltraVisual(previewIdx);
            });
          }

          panel.addEventListener('click', (e) => e.stopPropagation());
          panel.addEventListener('pointerdown', (e) => e.stopPropagation());
          container.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.so-ratchet-panel')) return;
            setTimeout(() => { if (container.isConnected) refreshAvailability(); }, 110);
          }, true);

          container.appendChild(panel);
          syncUltraVisual(curTierIdx);
          refreshAvailability();
        }
      } catch {}
    }

    // === Native Composer Bottom-Toolbar Integration (Right Beside Gemini Neon 高!) ===
    function findModelToolbarAnchor(card) {
      const btns = Array.from(card.querySelectorAll('button, [role="button"]'));
      for (const b of btns) {
        if (b.closest && b.closest('.so-tb-inline')) continue;
        const txt = String(b.innerText || b.textContent || '').trim();
        if (/Gemini|Claude|GPT|Neon|Carbon|Flash|Pro|Sonnet|Opus|高|中|低/i.test(txt) && txt.length <= 36) {
          let node = b;
          if (node.parentElement && node.parentElement.children.length === 1 && node.parentElement !== card) {
            node = node.parentElement;
          }
          return node;
        }
      }
      // Fallback: find the '+' attachment button on the bottom-left toolbar
      for (const b of btns) {
        if (b.closest && b.closest('.so-tb-inline')) continue;
        const txt = String(b.innerText || b.textContent || '').trim();
        const aria = String(b.getAttribute('aria-label') || '');
        if (txt === '+' || /add|attach|添加|附件/i.test(aria)) return b;
      }
      return null;
    }

    function syncComposerMicroBar() {
      try {
        const card = document.querySelector('.surface-composer-card');
        if (!card) return;
        // Clean up any legacy top-rim floating bar immediately
        document.querySelectorAll('.so-hana-microbar').forEach((n) => n.remove());

        if (!card.__soDraftBound) {
          card.__soDraftBound = true;
          let dt = null;
          card.addEventListener('input', () => {
            clearTimeout(dt);
            dt = setTimeout(() => {
              const { editor } = getComposerEditor();
              if (!editor) return;
              const txt = String(editor.tagName === 'TEXTAREA' ? editor.value : (editor.innerText || editor.textContent || '')).trim();
              try {
                if (txt.length >= 6) localStorage.setItem(DRAFT_KEY, txt.slice(0, 4000));
                else if (txt.length === 0) localStorage.removeItem(DRAFT_KEY);
              } catch {}
            }, 900);
          }, true);
        }

        let bar = card.querySelector('.so-tb-inline');
        if (!bar) {
          const anchor = findModelToolbarAnchor(card);
          if (!anchor) return;
          bar = document.createElement('span');
          bar.className = 'so-tb-inline';
          anchor.insertAdjacentElement('afterend', bar);
        }
        const p = getPersonaObj();
        const showDraft = savedDraftText && savedDraftText.length >= 6;
        const m = computeContextMetrics();
        const detachedSet = new Set(wbState.sidebarDetached || []);
        bar.innerHTML = `
          ${wbState.enableBuiltInPersonas === true ? `<button type="button" class="so-mb-pill" data-mb="persona" title="点击切换少偶角色模式，右键打开角色面板">${ICONS.brain}<span>${esc(p.name)}</span></button>` : ''}
          ${wbState.enableBuiltInMemory === true ? `<button type="button" class="so-mb-pill${wbState.memoryEnabled ? ' on' : ''}" data-mb="mem" title="一键开关长期记忆"><span>◇ 记忆${wbState.memoryEnabled ? '开' : '关'}</span></button>` : ''}
          ${!detachedSet.has('tab:files') ? `<button type="button" class="so-mb-pill ico" data-mb="files" title="工作区文件树">${ICONS.files}</button>` : ''}
          ${!detachedSet.has('tab:board') ? `<button type="button" class="so-mb-pill ico" data-mb="board" title="小黑板便签">${ICONS.board}</button>` : ''}
          ${!detachedSet.has('tab:hana') ? `<button type="button" class="so-mb-pill ico" data-mb="hana" title="本地小花技能库">${ICONS.hana}</button>` : ''}
          <button type="button" class="so-ctx-ring-btn" data-mb="vial" title="霜月魔药 · 查看上下文水位、5h/周额度与释放 /compact"><span>◔</span><span id="soCtxRingPct">${m.pct}%</span></button>
          <button type="button" class="so-mb-pill" data-mb="quota" title="霜月额度仪 · 查看 5 小时滚动额度、每周额度与重置倒计时"><span>⚡</span><span id="soQuotaPillTxt">5h</span></button>
          ${showDraft ? `<button type="button" class="so-mb-pill draft" data-mb="draft" title="恢复上次未发送草稿">${ICONS.draft}<span>恢复草稿</span></button>` : ''}
        `;
        bar.querySelectorAll('[data-mb]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const act = b.getAttribute('data-mb');
            if (act === 'persona') {
              const list = wbState.personas || [];
              if (list.length > 0) {
                const idx = list.findIndex((x) => x.id === wbState.activePersona);
                const nextP = list[(idx + 1) % list.length];
                void saveState({ activePersona: nextP.id });
                wbToast(`已切角色：${nextP.icon || '✦'} ${nextP.name}`);
              }
            } else if (act === 'mem') {
              const next = !wbState.memoryEnabled;
              void saveState({ memoryEnabled: next });
              wbToast(next ? '◇ 记忆已开启' : '◇ 记忆已关闭');
            } else if (act === 'vial' || act === 'quota') {
              toggleAlchemyVial(b);
            } else if (act === 'draft') {
              if (savedDraftText && injectToComposer(savedDraftText, false)) {
                savedDraftText = '';
                try { localStorage.removeItem(DRAFT_KEY); } catch {}
                syncComposerMicroBar();
                wbToast('📝 已恢复上次未发送草稿');
              }
            } else {
              if (drawerOpen && activeTab === act) closeDrawer();
              else openTab(act);
            }
          };
          if (b.getAttribute('data-mb') === 'persona') {
            b.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); openTab('brain'); };
          }
        });
      } catch {}
    }

    // === Codex × ObsidianPrism-Style Floating Chat Minimap Rail & Jump-Bottom ===
    let mmLastKey = '';
    function syncChatMinimap() {
      try {
        if (!shadow) return;
        const mmEl = shadow.getElementById('wbMinimap');
        const ticksEl = shadow.getElementById('wbMmTicks');
        const jumpBtn = shadow.getElementById('wbJumpBtm');
        if (!mmEl || !ticksEl) return;

        const rawNodes = Array.from(document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble, [data-testid="planner-response-text"]'));
        if (rawNodes.length < 2) {
          mmEl.classList.remove('show');
          if (jumpBtn) jumpBtn.classList.remove('show');
          mmEl.__items = [];
          mmLastKey = '';
          return;
        }

        mmEl.style.right = drawerOpen ? `${dockWidth + 22}px` : '10px';
        mmEl.classList.add('show');

        // Sample cleanly up to 44 ticks if a conversation is ultra-long
        const maxTicks = 44;
        const stride = rawNodes.length > maxTicks ? rawNodes.length / maxTicks : 1;
        const items = [];
        let turnNum = 0;
        const turnMap = new Map();
        for (const n of rawNodes) {
          if (n.matches('[data-testid="user-message-bubble"], .agy-user-bubble')) turnNum++;
          turnMap.set(n, Math.max(1, turnNum));
        }
        const totalOut = Math.min(maxTicks, rawNodes.length);
        for (let i = 0; i < totalOut; i++) {
          const el = rawNodes[Math.min(rawNodes.length - 1, Math.floor(i * stride))];
          const isUser = el.matches('[data-testid="user-message-bubble"], .agy-user-bubble');
          const preview = String(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 34) || (isUser ? '提问' : 'AI 回复');
          items.push({ el, isUser, turn: turnMap.get(el) || 1, preview });
        }
        mmEl.__items = items;

        // Detect active turn closest to viewport mid-point
        const midY = window.innerHeight * 0.44;
        let activeIdx = items.length - 1;
        let bestDist = Infinity;
        for (let i = 0; i < items.length; i++) {
          const r = items[i].el.getBoundingClientRect();
          const dist = Math.abs((r.top + r.bottom) * 0.5 - midY);
          if (dist < bestDist) { bestDist = dist; activeIdx = i; }
        }

        const key = `${items.length}:${activeIdx}`;
        if (key !== mmLastKey) {
          mmLastKey = key;
          ticksEl.innerHTML = items.map((it, idx) =>
            `<span class="wb-mm-tick${it.isUser ? '' : ' ai'}${idx === activeIdx ? ' active' : ''}"></span>`
          ).join('');
        }

        // Smart "Jump to latest" pill when scrolled upward far from last message
        if (jumpBtn) {
          const lastRect = items[items.length - 1].el.getBoundingClientRect();
          const scrolledUp = lastRect.bottom > window.innerHeight + 220;
          jumpBtn.classList.toggle('show', scrolledUp);
        }
      } catch {}
    }

    async function boot() {
      if (!document.body) return;
      try {
        savedDraftText = localStorage.getItem(DRAFT_KEY) || '';
      } catch {}
      try {
        const st = await ipc.invoke('shaoou:wb-get-state');
        if (st) wbState = Object.assign({}, wbState, st);
      } catch {}

      host = document.createElement('div');
      host.id = 'shaoou-wb-root';
      host.style.cssText = 'position:fixed;inset:0;z-index:2147482900;pointer-events:none;';
      shadow = host.attachShadow({ mode: 'open' });
      document.body.appendChild(host);

      mountShellOnce();
      startMoonCatLive2D();
      updateHud();
      renderNotifCenter();
      updateDrawerChrome();
      syncLeftSidebarNav();
      syncComposerMicroBar();
      syncChatMinimap();
      void loadGit();
      void loadHanaData();
      void loadInstalledPlugins();
      setTimeout(() => { maybeTriggerAutoDigest('boot'); }, 2800);

      // Sync DND preference from main config + listen for Windows system notification clicks
      try {
        ipc.invoke('shaoou:get-bundle').then((b) => {
          if (b && b.cfg && typeof b.cfg.notifyDnd === 'boolean') {
            notifDnd = b.cfg.notifyDnd;
            renderNotifCenter();
          }
        }).catch(() => {});
        if (ipc.on) {
          ipc.on('shaoou:notify-clicked', (_ev, data) => {
            if (data && data.convTitle) jumpToConversationByTitle(data.convTitle);
          });
        }
      } catch {}

      window.addEventListener('shaoou:wb-compat-changed', (ev) => {
        const d = (ev && ev.detail) || {};
        wbState = Object.assign({}, wbState, d);
        syncLeftSidebarNav();
        syncComposerMicroBar();
        if (drawerOpen && activeTab === 'brain') renderTabContent();
      });

      window.addEventListener('focus', () => {
        updateDocTitleBadge('');
        void ipc.invoke('shaoou:clear-flash').catch(() => {});
      });

      // Smart Dual-Mode Monitor:
      // - Visible (even if IME voice bar or music window briefly holds focus): fast mic (750ms) + SMTC media (2400ms) sensing
      // - Debounced AI busy detection (excludes .animate-spin & voice recording buttons so timer never resets to 1.5s!)
      const probeLiveMediaAndMic = () => {
        if (document.hidden) {
          if (micVoiceActive) { micVoiceActive = false; micVoiceLabel = ''; }
          return;
        }
        const now = Date.now();
        const nativeMicOn = !!document.querySelector('button[aria-label*="Stop recording" i], button[aria-label*="停止录音"], button[aria-pressed="true"][aria-label*="mic" i], button[aria-pressed="true"][aria-label*="语音"]');
        if (nativeMicOn) {
          if (!micVoiceActive) { micVoiceActive = true; micVoiceLabel = '反重力语音'; updateHud(); }
        } else if (now - lastMicProbeAt >= 750) {
          lastMicProbeAt = now;
          ipc.invoke('shaoou:wb-mic-status').then((r) => {
            const next = !!(r && r.active);
            const nextLbl = String((r && r.label) || '');
            if (next !== micVoiceActive || nextLbl !== micVoiceLabel) {
              micVoiceActive = next;
              micVoiceLabel = nextLbl;
              updateHud();
            }
          }).catch(() => {});
        }
        if (now - lastMediaProbeAt >= 2400) {
          lastMediaProbeAt = now;
          ipc.invoke('shaoou:wb-media-status').then((r) => {
            const playing = !!(r && r.playing);
            const prevPlaying = !!(mediaNowPlaying && mediaNowPlaying.playing);
            const prevTitle = (mediaNowPlaying && mediaNowPlaying.title) || '';
            const nextTitle = String((r && r.title) || '');
            const nextArtist = String((r && r.artist) || '');
            mediaNowPlaying = playing ? { playing: true, title: nextTitle, artist: nextArtist, app: String((r && r.app) || '') } : null;
            if (playing !== prevPlaying || nextTitle !== prevTitle) updateHud();
          }).catch(() => {});
        }
      };
      setInterval(probeLiveMediaAndMic, 750);

      setInterval(() => {
        const unfocused = document.hidden || !document.hasFocus();
        const nowMs = Date.now();
        const rawBusy = !!document.querySelector('button[aria-label*="Stop" i]:not([aria-label*="recording" i]), button[aria-label*="停止"]:not([aria-label*="录音"]), [data-testid*="stop-button"], [data-testid="agent-thinking"]');
        if (rawBusy) busyLastSeenAt = nowMs;
        // 2.6s grace debounce prevents DOM re-renders between tool calls from resetting duration to 1.5s!
        const busy = rawBusy || (aiBusyNow && (nowMs - busyLastSeenAt) < 2600);
        const wasBusy = aiBusyNow;
        if (busy !== aiBusyNow) {
          if (busy) {
            aiThinkStartedAt = nowMs;
            traceDismissedTurnAt = 0;
            if (traceAutoCloseTimer) { clearTimeout(traceAutoCloseTimer); traceAutoCloseTimer = null; }
          } else if (wasBusy && aiThinkStartedAt) {
            const measured = Math.max(0.1, (nowMs - aiThinkStartedAt) / 1000);
            if (measured >= 2.0) lastThinkDurSec = measured;
            aiThinkStartedAt = 0;
          }
          if (busy || aiBusyNow) lastCacheWarmAt = nowMs;
          aiBusyNow = busy;
          if (busy) {
            void fetchLiveTrace(true, true);
          } else if (wasBusy) {
            setTimeout(() => { void fetchLiveTrace(false, true); }, 350);
            setTimeout(() => { void fetchLiveTrace(false, true); scheduleTraceAutoClose(); }, 1500);
          }
          if (busy && unfocused) updateDocTitleBadge('[✦ 推演中]');
          if (wasBusy && !busy) {
            setTimeout(() => { void reloadWbStateQuietly(); }, 900);
          }
          if (wasBusy && !busy && unfocused) {
            const finalDur = (traceData && traceData.turnElapsedSec >= 0.5) ? traceData.turnElapsedSec : lastThinkDurSec;
            const durTag = finalDur >= 1 ? `（耗时 ${finalDur.toFixed(1)}s）` : '';
            void pushShaoOuNotification({
              kind: 'done',
              convTitle: getCurrentConvTitle(),
              body: `${durTag}${getLatestReplySnippet()}`,
            });
          }
        }
        if (unfocused) {
          const appr = detectPendingApprovalPrompt();
          if (appr && appr !== lastApprovalKey) {
            lastApprovalKey = appr;
            void pushShaoOuNotification({
              kind: 'approval',
              convTitle: getCurrentConvTitle(),
              body: `Agent 正在等待你点击「${appr}」确认操作，点击本通知立即返回窗口处理！`,
            });
          } else if (!appr) {
            lastApprovalKey = '';
          }
          scanOtherConversations();
          return;
        }
        lastApprovalKey = '';
        // Reset stale step/duration when switching to a different conversation
        const convSig = `${location.pathname || ''}|${getCurrentConvTitle()}`;
        if (convSig !== lastHudConvSig) {
          lastHudConvSig = convSig;
          lastThinkDurSec = 0;
          traceData = null;
          void fetchLiveTrace(false, true);
        }
        const nativeUsage = scrapeNativeUsageFromDom();
        if (nativeUsage) applyQuotaSnapshotWithResetDetect(nativeUsage);
        if (aiBusyNow || traceOpen) void fetchLiveTrace(aiBusyNow, false);
        updateHud();
        renderQuotaMonitor();
        syncChatMinimap();
        if (!document.getElementById('shaoou-wb-sidebar-nav')) syncLeftSidebarNav();
        if (document.querySelector('.surface-composer-card') && !document.querySelector('.so-tb-inline')) syncComposerMicroBar();
        const isFreshBlank = !document.querySelector('.prose, [class*="markdown"], [data-testid*="message"]');
        if (convSig !== lastAutoDigestConvSig) {
          lastAutoDigestConvSig = convSig;
          if (isFreshBlank) maybeTriggerAutoDigest('new_session');
        } else if (wbState.autoDigestEnabled && wbState.autoDigestMode === 'daily' && wbState.autoDigestLastDate !== getLocalTodayKey()) {
          maybeTriggerAutoDigest('midnight');
        }
      }, 1500);

      let mmScrollT = null;
      window.addEventListener('scroll', () => {
        if (mmScrollT) return;
        mmScrollT = setTimeout(() => { mmScrollT = null; syncChatMinimap(); }, 140);
      }, true);

      setInterval(() => { if (!document.hidden && document.hasFocus()) void loadGit(); }, 30000);

      // Re-style Shadow DOM ONLY when Dark / Warm / Light mode actually changes (0 wasted repaints!)
      let lastThemeKey = getThemeModeKey();
      const themeObs = new MutationObserver(() => {
        const nextKey = getThemeModeKey();
        if (nextKey === lastThemeKey) return;
        lastThemeKey = nextKey;
        const stEl = shadow && shadow.getElementById('wbStyle');
        if (stEl) stEl.textContent = buildShellCss();
      });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-so-mode'] });

      // Coalesced DOM Observer: zero streaming lag! Instant menu detection + debounced SPA mount recovery
      let domSyncTimer = null;
      let menuCheckRaf = 0;
      const domObs = new MutationObserver((mutations) => {
        let sawPopper = false;
        for (const m of mutations) {
          if (!m.addedNodes || m.addedNodes.length === 0) continue;
          for (const n of m.addedNodes) {
            if (n.nodeType !== 1) continue;
            if ((n.matches && n.matches('[role="menu"], [role="listbox"], [data-radix-popper-content-wrapper]'))
              || (n.querySelector && n.querySelector('[role="menu"], [role="listbox"], [data-radix-popper-content-wrapper]'))) {
              sawPopper = true;
              break;
            }
          }
          if (sawPopper) break;
        }
        if (sawPopper && !menuCheckRaf) {
          menuCheckRaf = requestAnimationFrame(() => { menuCheckRaf = 0; injectModelMenuRatchet(); });
        }
        if (!domSyncTimer) {
          domSyncTimer = setTimeout(() => {
            domSyncTimer = null;
            if (!document.getElementById('shaoou-wb-sidebar-nav')) syncLeftSidebarNav();
            if (document.querySelector('.surface-composer-card') && !document.querySelector('.so-tb-inline')) syncComposerMicroBar();
          }, 220);
        }
      });
      domObs.observe(document.body, { childList: true, subtree: true });

      window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (cmdOpen) closeCmdPalette();
          else openCmdPalette();
        } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'e') {
          e.preventDefault();
          if (drawerOpen && activeTab === 'files') closeDrawer();
          else openTab('files');
        } else if (e.key === 'Escape') {
          const vp = shadow && shadow.getElementById('wbVialPop');
          if (traceOpen && !tracePinned) setTracePanelOpen(false);
          else if (notifPanelOpen) toggleNotifPanel(false);
          else if (vp && vp.classList.contains('open')) vp.classList.remove('open');
          else if (cmdOpen) closeCmdPalette();
          else if (drawerOpen) closeDrawer();
        }
      });

      document.addEventListener('pointerdown', (e) => {
        const path = e.composedPath ? e.composedPath() : [];
        if (traceOpen && !tracePinned && !aiBusyNow) {
          const tp = shadow && shadow.getElementById('wbTracePop');
          const hudWrap = shadow && shadow.getElementById('wbHudWrap');
          if (tp && !path.includes(tp) && (!hudWrap || !path.includes(hudWrap))) setTracePanelOpen(false);
        }
        if (notifPanelOpen) {
          const np = shadow && shadow.getElementById('wbNotifPanel');
          const nb = shadow && shadow.getElementById('hNotif');
          if (np && !path.includes(np) && (!nb || !path.includes(nb))) toggleNotifPanel(false);
        }
        const vp = shadow && shadow.getElementById('wbVialPop');
        if (!vp || !vp.classList.contains('open')) return;
        if (path.includes(vp)) return;
        if (e.target && e.target.closest && e.target.closest('.so-ctx-ring-btn')) return;
        vp.classList.remove('open');
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => { void boot(); }, { once: true });
    } else {
      void boot();
    }
  } catch (err) {
    try { console.warn('[ShaoOuWB v6] Safe init skipped:', err && err.message); } catch {}
  }
})();

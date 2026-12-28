#!/usr/bin/env node
'use strict';
// ============================================================================
// SHAOOU PRISM v9.8 — 4-STATE CONVERSATION MEMORY LIFECYCLE & AI COMPRESSION
// Shared by:
//   1. Electron Main Process (patch/fatuiWorkbenchMain.js)
//   2. Standalone CLI bundled in shaoou-theme/scripts/memory-lifecycle.js
//      (for 1-click Antigravity Agent distillation & native daily Automations)
//
// Lifecycle Rules (Zero false triggers from mere click/view — real USER_INPUT only):
//   - active              : Real USER_INPUT today -> daily working summary updated in-place
//   - idle                : 1..2 days since last USER_INPUT -> skipped (0 churn)
//   - pending_ai_compress : >=3 days since last USER_INPUT & not yet compressed -> queued for 1x AI deep distillation
//   - compressed          : AI-distilled once; waits 3 more silent days before freezing
//   - frozen              : >=3 days silent AFTER compression -> O(1) permanent skip forever
//   - Re-awakening        : Any new USER_INPUT > frozen/compressed timestamp -> immediately revives to active!
// ============================================================================
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const GENERIC_TITLES = new Set(['', '当前对话', '新建对话', '新对话', 'antigravity', 'new conversation', 'home', '主页']);
const DAY_MS = 86400000;
const COMPRESS_AFTER_DAYS = 3;
const FREEZE_AFTER_COMPRESS_DAYS = 3;

const dbBufCache = new Map();

function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function readFileCached(filePath, ttlMs = 3000) {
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

function isValidTitle(t) {
  return !!t && t.length >= 3 && !/file:\/|https?:\/\/|%3a\/|\/users\/|desktop\/|^0001-|\[\[/i.test(t) && !UUID_RE.test(t);
}

function findTitleByUuidInSummariesDb(antigravityDir, convId) {
  const dbPath = path.join(antigravityDir, 'conversation_summaries.db');
  const needle = Buffer.from(String(convId || '').toLowerCase(), 'ascii');
  if (needle.length !== 36) return '';
  for (const p of [`${dbPath}-wal`, dbPath]) {
    const buf = readFileCached(p, 5000);
    if (!buf || buf.length < 48) continue;
    let pos = 0;
    while ((pos = buf.indexOf(needle, pos)) >= 0) {
      const slice = buf.subarray(pos + 36, pos + 320).toString('utf8');
      const m1 = slice.match(/^([^\x00-\x1f]{2,180}?)[\x00-\x1f\uFFFD]{0,8}202\d-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}/);
      if (m1 && m1[1]) {
        let t = m1[1].trim();
        const dbl = t.match(/^(.{4,90}?)\1/);
        if (dbl && dbl[1]) t = dbl[1].trim();
        if (isValidTitle(t)) return t;
      }
      const m2 = slice.match(/^[\x00-\x7f]{1,28}?([A-Za-z0-9\u4e00-\u9fff][^\x00-\x1f\[\]:]{3,80}?)(?:%[0-9A-F]{2}|工作区)/);
      if (m2 && m2[1]) {
        const t = m2[1].replace(/^[^A-Za-z0-9\u4e00-\u9fff]+/, '').trim();
        if (isValidTitle(t)) return t;
      }
      pos += 36;
    }
  }
  return '';
}

function cleanUserMessageText(raw) {
  let s = String(raw || '');
  const reqM = s.match(/<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/i);
  if (reqM && reqM[1]) s = reqM[1];
  return s
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, ' ')
    .replace(/<CONTEXT_SUMMARY>[\s\S]*?<\/CONTEXT_SUMMARY>/gi, ' ')
    .replace(/@\[[^\]]+\]/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[A-Za-z]:\\[^\s"'`]+/g, (m) => path.basename(m))
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanAssistantSnippet(raw) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`*_~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractCheckpointSummary(rawContent) {
  const txt = String(rawContent || '');
  if (!txt) return '';
  const overview = txt.match(/###\s*(?:1\.\s*)?Task Overview([\s\S]*?)(?:\n###\s+|$)/i);
  const progress = txt.match(/###\s*(?:2\.\s*)?Progress([\s\S]*?)(?:\n###\s+|$)/i);
  const picks = [];
  for (const sec of [overview && overview[1], progress && progress[1]]) {
    if (!sec) continue;
    for (const line of sec.split(/\r?\n/)) {
      const clean = cleanAssistantSnippet(line.replace(/^\s*[-*\d.)]+\s*/, ''));
      if (clean.length >= 10 && !/^all requested|^the user just/i.test(clean)) {
        picks.push(clean.slice(0, 120));
        if (picks.length >= 2) break;
      }
    }
  }
  return picks.join('；').slice(0, 200);
}

/**
 * Inspects a transcript.jsonl read-only (<5ms) and extracts REAL user-input timestamps
 * (strictly ignoring file-mtime noise and passive click/view events).
 */
function inspectTranscript(transcriptPath, titleFallback) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return null;
  let stat;
  try { stat = fs.statSync(transcriptPath); } catch { return null; }
  if (!stat.size || stat.size < 180) return null;

  const fd = fs.openSync(transcriptPath, 'r');
  let headText = '';
  let tailText = '';
  try {
    if (stat.size <= 262144) {
      const buf = Buffer.alloc(stat.size);
      fs.readSync(fd, buf, 0, stat.size, 0);
      headText = buf.toString('utf8');
    } else {
      const hBuf = Buffer.alloc(98304);
      fs.readSync(fd, hBuf, 0, hBuf.length, 0);
      headText = hBuf.toString('utf8');
      const tLen = 196608;
      const tBuf = Buffer.alloc(tLen);
      fs.readSync(fd, tBuf, 0, tLen, stat.size - tLen);
      tailText = tBuf.toString('utf8');
    }
  } finally {
    fs.closeSync(fd);
  }

  const userMsgs = [];
  let lastUserInputMs = 0;
  let lastCheckpoint = '';
  let lastReply = '';
  const recentReplies = [];

  const parseChunk = (txt, dropFirstLine) => {
    if (!txt) return;
    const lines = txt.split('\n');
    if (dropFirstLine) lines.shift();
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed[0] !== '{') continue;
      let obj;
      try { obj = JSON.parse(trimmed); } catch { continue; }
      if (obj.type === 'USER_INPUT' && obj.content) {
        const clean = cleanUserMessageText(obj.content);
        const ts = obj.created_at ? Date.parse(obj.created_at) : 0;
        if (clean && clean !== '/compact' && clean.length >= 2) {
          userMsgs.push(clean);
          if (Number.isFinite(ts) && ts > lastUserInputMs) lastUserInputMs = ts;
        }
      } else if (obj.type === 'CHECKPOINT' && obj.content) {
        const ck = extractCheckpointSummary(obj.content);
        if (ck) lastCheckpoint = ck;
      } else if (obj.type === 'PLANNER_RESPONSE' && obj.content) {
        const rep = cleanAssistantSnippet(obj.content);
        if (rep && rep.length >= 12) {
          lastReply = rep;
          recentReplies.push(rep.slice(0, 180));
          if (recentReplies.length > 4) recentReplies.shift();
        }
      }
    }
  };

  parseChunk(headText, false);
  if (tailText) parseChunk(tailText, true);

  // Skip internal subagent conversations (zero real USER_INPUT)
  if (userMsgs.length === 0) return null;
  if (!lastUserInputMs) lastUserInputMs = Math.round(stat.mtimeMs);

  const lastUserDate = localDateKey(new Date(lastUserInputMs));
  const title = (titleFallback && !GENERIC_TITLES.has(titleFallback.toLowerCase()))
    ? titleFallback.slice(0, 42)
    : userMsgs[0].slice(0, 30);

  let workingBody = '';
  if (lastCheckpoint) {
    workingBody = lastCheckpoint;
  } else {
    const firstAsk = userMsgs[0].slice(0, 72);
    const latestAsk = userMsgs.length > 1 ? userMsgs[userMsgs.length - 1].slice(0, 64) : '';
    const outcome = lastReply ? lastReply.slice(0, 88) : '';
    const parts = [`需求：${firstAsk}`];
    if (latestAsk && latestAsk !== firstAsk) parts.push(`最新：${latestAsk}`);
    if (outcome) parts.push(`结论：${outcome}`);
    workingBody = parts.join('；');
  }

  const workingText = `[${lastUserDate}]「${title}」${workingBody}`.slice(0, 240);

  // Compact excerpt for LLM Day-3 deep compression (~1200 chars max per conversation)
  const sampleAsks = userMsgs.length <= 4
    ? userMsgs
    : [userMsgs[0], userMsgs[Math.floor(userMsgs.length / 2)], userMsgs[userMsgs.length - 2], userMsgs[userMsgs.length - 1]];
  const aiContext = [
    `标题: ${title}`,
    `最后交互日期: ${lastUserDate} (共 ${userMsgs.length} 轮用户消息)`,
    `用户核心诉求: ${sampleAsks.map((s, i) => `(${i + 1}) ${s.slice(0, 150)}`).join(' | ')}`,
    lastCheckpoint ? `阶段摘要: ${lastCheckpoint}` : '',
    recentReplies.length ? `最终产出/结论: ${recentReplies.slice(-2).join(' // ').slice(0, 420)}` : '',
  ].filter(Boolean).join('\n');

  return {
    title,
    date: lastUserDate,
    turnCount: userMsgs.length,
    lastUserInputMs,
    lastUserInputAt: new Date(lastUserInputMs).toISOString(),
    mtimeMs: Math.round(stat.mtimeMs),
    workingText,
    aiContext,
  };
}

/**
 * Evaluates all recent real conversations against the 4-state lifecycle rules:
 *   1. Real USER_INPUT today -> active (update working summary)
 *   2. 1..2 days without USER_INPUT -> idle (skip)
 *   3. >=3 days without USER_INPUT & not yet compressed -> pending_ai_compress (queue 1x AI deep compression)
 *   4. >=3 days after compression without new USER_INPUT -> frozen (permanent O(1) skip)
 *   5. Any new USER_INPUT > recorded timestamp -> revives immediately back to active/idle!
 */
function evaluateLifecycleMemories(opts = {}) {
  const antigravityDir = opts.antigravityDir || path.join(os.homedir(), '.gemini', 'antigravity');
  const nowMs = typeof opts.nowMs === 'number' ? opts.nowMs : Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const today = localDateKey(new Date(nowMs));
  const lookbackDays = Math.max(7, Math.min(180, Number(opts.days) || 45));
  const maxSessions = Math.max(5, Math.min(50, Number(opts.maxSessions) || 24));
  const compressDays = Number(opts.compressAfterDays) || COMPRESS_AFTER_DAYS;
  const freezeDays = Number(opts.freezeAfterCompressDays) || FREEZE_AFTER_COMPRESS_DAYS;
  const force = !!opts.force;
  const cutoffMs = nowMs - lookbackDays * DAY_MS;

  const existing = Array.isArray(opts.existingMemories)
    ? opts.existingMemories.map((m) => Object.assign({}, m))
    : [];
  const dismissedSet = new Set(
    (Array.isArray(opts.dismissedConvIds) ? opts.dismissedConvIds : [])
      .map((x) => String(x || '').toLowerCase())
      .filter(Boolean)
  );
  const brainDir = path.join(antigravityDir, 'brain');
  if (!fs.existsSync(brainDir)) {
    return {
      memories: existing,
      pendingAi: [],
      stats: countLifecycleStats(existing),
      added: 0,
      updated: 0,
      frozenNow: 0,
      totalScanned: 0,
    };
  }

  const candidates = [];
  try {
    for (const d of fs.readdirSync(brainDir)) {
      if (!UUID_RE.test(d)) continue;
      const tp = path.join(brainDir, d, '.system_generated', 'logs', 'transcript.jsonl');
      try {
        const st = fs.statSync(tp);
        if (st.size >= 180 && st.mtimeMs >= cutoffMs) {
          candidates.push({ id: d.toLowerCase(), tp, mtimeMs: Math.round(st.mtimeMs) });
        }
      } catch {}
    }
  } catch {}

  candidates.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const toScan = candidates.slice(0, maxSessions + 16);

  let added = 0;
  let updated = 0;
  let frozenNow = 0;
  let totalScanned = 0;
  const pendingAi = [];

  for (const c of toScan) {
    // Respect user-deleted session tombstones — never resurrect explicitly deleted sessions
    if (dismissedSet.has(c.id)) continue;

    const existingIdx = existing.findIndex((m) => m.sourceConvId === c.id);
    const prev = existingIdx >= 0 ? existing[existingIdx] : null;

    // Fast O(1) skip for frozen sessions whose transcript file hasn't grown at all
    if (prev && prev.lifecycle === 'frozen' && prev.sourceMtimeMs && c.mtimeMs <= prev.sourceMtimeMs && !force) {
      continue;
    }

    const dbTitle = findTitleByUuidInSummariesDb(antigravityDir, c.id);
    const info = inspectTranscript(c.tp, dbTitle);
    if (!info) continue;
    totalScanned++;

    // Detect genuine new user message (mere clicks/views never advance lastUserInputMs)
    const prevInputMs = prev ? (Number(prev.lastUserInputMs) || Number(prev.sourceMtimeMs) || 0) : 0;
    const hasNewUserMsg = !prev || info.lastUserInputMs > prevInputMs + 1000;

    // Rule 3: Frozen guard — if frozen and NO new real USER_INPUT arrived, NEVER touch again!
    if (prev && prev.lifecycle === 'frozen' && !hasNewUserMsg) {
      if (c.mtimeMs > (prev.sourceMtimeMs || 0)) {
        existing[existingIdx].sourceMtimeMs = c.mtimeMs;
      }
      continue;
    }

    // Re-awakening: user sent a new message in a previously compressed or frozen conversation
    const revived = !!(prev && hasNewUserMsg && (prev.lifecycle === 'frozen' || prev.lifecycle === 'compressed' || prev.compressedAt));
    const effectiveCompressedAt = revived ? '' : (prev && prev.compressedAt ? prev.compressedAt : '');
    const daysSinceInput = (nowMs - info.lastUserInputMs) / DAY_MS;

    // Case A: Already compressed once (and no new user messages since) -> check if +3 more silent days passed -> FREEZE!
    if (effectiveCompressedAt && !revived) {
      const compMs = Date.parse(effectiveCompressedAt) || nowMs;
      const daysSinceComp = (nowMs - compMs) / DAY_MS;
      if (daysSinceComp >= freezeDays) {
        existing[existingIdx] = Object.assign({}, prev, {
          lifecycle: 'frozen',
          frozenAt: nowIso,
          frozenForInputMs: info.lastUserInputMs,
          sourceMtimeMs: c.mtimeMs,
          lastUserInputMs: info.lastUserInputMs,
          lastUserInputAt: info.lastUserInputAt,
          tag: prev.pinned ? (prev.tag || '沉淀') : '冻结',
        });
        frozenNow++;
      } else {
        // Still within 3-day post-compression window; do NOT re-compress!
        existing[existingIdx].lifecycle = 'compressed';
        existing[existingIdx].sourceMtimeMs = c.mtimeMs;
      }
      continue;
    }

    // Case B: >= 3 days without real USER_INPUT and NOT YET compressed -> Queue 1x AI Deep Compression!
    if (daysSinceInput >= compressDays) {
      const draftText = (prev && prev.text) ? prev.text : info.workingText;
      const baseRec = {
        id: prev ? prev.id : ('m_dig_' + c.id.slice(0, 8)),
        text: prev && prev.pinned ? prev.text : draftText,
        tag: prev && prev.pinned ? (prev.tag || '会话摘要') : '待AI精炼',
        pinned: !!(prev && prev.pinned),
        autoDigest: true,
        lifecycle: 'pending_ai_compress',
        sourceConvId: c.id,
        sourceTitle: info.title,
        sourceMtimeMs: c.mtimeMs,
        lastUserInputMs: info.lastUserInputMs,
        lastUserInputAt: info.lastUserInputAt,
        lastDigestedInputMs: prev ? (prev.lastDigestedInputMs || info.lastUserInputMs) : info.lastUserInputMs,
        date: info.date,
        compressedAt: '',
        compressedMethod: '',
        frozenAt: '',
        createdAt: prev ? prev.createdAt : nowIso,
        updatedAt: nowIso,
      };
      if (existingIdx >= 0) {
        existing[existingIdx] = Object.assign({}, prev, baseRec);
      } else {
        existing.unshift(baseRec);
        added++;
      }
      pendingAi.push({
        convId: c.id,
        title: info.title,
        date: info.date,
        daysSilent: Math.floor(daysSinceInput),
        lastUserInputMs: info.lastUserInputMs,
        aiContext: info.aiContext,
        fallbackText: `[沉淀·${info.date}]「${info.title}」${info.workingText.replace(/^\[[^\]]+\]「[^」]+」/, '').slice(0, 120)}`,
      });
      continue;
    }

    // Case C: Today had real USER_INPUT -> Active! Update working summary if new input arrived
    if (info.date === today) {
      const needUpdate = !prev || revived || info.lastUserInputMs > (Number(prev.lastDigestedInputMs) || 0) || prev.lifecycle !== 'active' || force;
      if (needUpdate) {
        const rec = {
          id: prev ? prev.id : ('m_dig_' + c.id.slice(0, 8)),
          text: prev && prev.pinned ? prev.text : info.workingText,
          tag: prev && prev.pinned ? (prev.tag || '会话摘要') : '会话摘要',
          pinned: !!(prev && prev.pinned),
          autoDigest: true,
          lifecycle: 'active',
          sourceConvId: c.id,
          sourceTitle: info.title,
          sourceMtimeMs: c.mtimeMs,
          lastUserInputMs: info.lastUserInputMs,
          lastUserInputAt: info.lastUserInputAt,
          lastDigestedInputMs: info.lastUserInputMs,
          date: info.date,
          compressedAt: '',
          compressedMethod: '',
          frozenAt: '',
          createdAt: prev ? prev.createdAt : nowIso,
          updatedAt: nowIso,
        };
        if (existingIdx >= 0) {
          existing[existingIdx] = Object.assign({}, prev, rec);
          updated++;
        } else {
          existing.unshift(rec);
          added++;
        }
      }
      continue;
    }

    // Case D: 1..2 days silent (not today, < 3 days) -> Idle! Create once if unseen, otherwise skip (0 churn)
    if (!prev) {
      existing.unshift({
        id: 'm_dig_' + c.id.slice(0, 8),
        text: info.workingText,
        tag: '会话摘要',
        pinned: false,
        autoDigest: true,
        lifecycle: 'idle',
        sourceConvId: c.id,
        sourceTitle: info.title,
        sourceMtimeMs: c.mtimeMs,
        lastUserInputMs: info.lastUserInputMs,
        lastUserInputAt: info.lastUserInputAt,
        lastDigestedInputMs: info.lastUserInputMs,
        date: info.date,
        compressedAt: '',
        compressedMethod: '',
        frozenAt: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      added++;
    } else if (prev.lifecycle !== 'idle' || revived) {
      existing[existingIdx] = Object.assign({}, prev, {
        lifecycle: 'idle',
        text: (revived && !prev.pinned) ? info.workingText : prev.text,
        tag: prev.pinned ? (prev.tag || '会话摘要') : '会话摘要',
        sourceMtimeMs: c.mtimeMs,
        lastUserInputMs: info.lastUserInputMs,
        lastUserInputAt: info.lastUserInputAt,
        compressedAt: '',
        frozenAt: '',
      });
    }
  }

  // Also check any previously-stored compressed memories whose brain dir wasn't in the top scan window
  for (let i = 0; i < existing.length; i++) {
    const m = existing[i];
    if (!m.autoDigest || m.lifecycle !== 'compressed' || !m.compressedAt) continue;
    const compMs = Date.parse(m.compressedAt);
    if (Number.isFinite(compMs) && ((nowMs - compMs) / DAY_MS) >= freezeDays) {
      existing[i] = Object.assign({}, m, {
        lifecycle: 'frozen',
        frozenAt: nowIso,
        frozenForInputMs: m.lastUserInputMs || m.sourceMtimeMs || 0,
        tag: m.pinned ? (m.tag || '沉淀') : '冻结',
      });
      frozenNow++;
    }
  }

  const manualOrPinned = existing.filter((m) => !m.autoDigest || m.pinned);
  const autoItems = existing
    .filter((m) => m.autoDigest && !m.pinned)
    .sort((a, b) => (Number(b.lastUserInputMs || b.sourceMtimeMs) || 0) - (Number(a.lastUserInputMs || a.sourceMtimeMs) || 0))
    .slice(0, maxSessions);

  const memories = [...manualOrPinned, ...autoItems];
  return {
    memories,
    pendingAi,
    stats: countLifecycleStats(memories),
    added,
    updated,
    frozenNow,
    totalScanned,
  };
}

function countLifecycleStats(memories) {
  const list = Array.isArray(memories) ? memories : [];
  const stats = { active: 0, idle: 0, pendingAi: 0, compressed: 0, frozen: 0, manual: 0 };
  for (const m of list) {
    if (!m.autoDigest) { stats.manual++; continue; }
    if (m.lifecycle === 'active') stats.active++;
    else if (m.lifecycle === 'idle') stats.idle++;
    else if (m.lifecycle === 'pending_ai_compress') stats.pendingAi++;
    else if (m.lifecycle === 'compressed') stats.compressed++;
    else if (m.lifecycle === 'frozen') stats.frozen++;
    else stats.idle++;
  }
  return stats;
}

/**
 * Applies AI-distilled summaries back onto memories, marking them `compressed` (1x AI compression complete).
 * Subsequent 3 silent days will automatically transition them to `frozen` with zero re-compression.
 */
function applyAiCompressionResults(existingMemories, results, opts = {}) {
  const nowIso = new Date(typeof opts.nowMs === 'number' ? opts.nowMs : Date.now()).toISOString();
  const method = opts.method || 'ai';
  const map = new Map();
  for (const r of (Array.isArray(results) ? results : [])) {
    if (!r || !r.convId || !r.summary) continue;
    map.set(String(r.convId).toLowerCase(), String(r.summary).replace(/\s+/g, ' ').trim().slice(0, 220));
  }
  let applied = 0;
  const memories = (Array.isArray(existingMemories) ? existingMemories : []).map((m) => {
    const cid = String(m.sourceConvId || '').toLowerCase();
    if (!cid || !map.has(cid)) return m;
    applied++;
    const summaryText = map.get(cid);
    const datePrefix = m.date ? `[AI沉淀·${m.date}]` : '[AI沉淀]';
    const titlePrefix = (m.sourceTitle && !summaryText.includes(m.sourceTitle)) ? `「${m.sourceTitle}」` : '';
    const finalText = summaryText.startsWith('[') ? summaryText : `${datePrefix}${titlePrefix}${summaryText}`.slice(0, 220);
    return Object.assign({}, m, {
      text: m.pinned ? m.text : finalText,
      tag: m.pinned ? (m.tag || '沉淀') : 'AI沉淀',
      lifecycle: 'compressed',
      compressedAt: nowIso,
      compressedMethod: method,
      compressedForInputMs: m.lastUserInputMs || m.sourceMtimeMs || 0,
      updatedAt: nowIso,
    });
  });
  return { memories, applied, stats: countLifecycleStats(memories) };
}

/**
 * Builds a compact, self-contained prompt for Antigravity Agent (or external LLM)
 * to perform Day-3 deep semantic distillation on pending sessions.
 */
function buildAiDistillPrompt(pendingItems, scriptPath) {
  const items = (Array.isArray(pendingItems) ? pendingItems : []).slice(0, 6);
  if (!items.length) return '';
  const blocks = items.map((it, idx) => `### 会话 ${idx + 1} (convId: ${it.convId})\n${it.aiContext}`).join('\n\n');
  const cmdHint = scriptPath
    ? [
      '\n完成提炼后，请直接把 JSON 数组通过 stdin 管道（或先写临时 UTF-8 JSON 文件再用 `--batch-file`）写回永久记忆库，避免 Windows PowerShell 引号转义问题：',
      `\`@'\n[{"convId":"...","summary":"一句话精炼结论"}]\n'@ | node "${scriptPath}" apply-ai --stdin\``,
      '写完后简短汇报完成情况即可。',
    ].join('\n')
    : '\n请严格输出 JSON 数组：`[{"convId":"...","summary":"一句话精炼结论"}]`。';
  return [
    '请对以下已连续静默超过 3 天的历史会话各执行**一次性 AI 深度记忆提炼**：',
    '要求：每段会话压缩为 **1 句高密度中文长期记忆（40~110字）**，保留「核心主题 + 最终产出/决定 + 可复用的偏好或避坑经验」，彻底剔除过程寒暄与中间试错。',
    '',
    blocks,
    cmdHint,
  ].join('\n');
}

function httpJsonPost(urlStr, headers, bodyObj, timeoutMs = 45000) {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(urlStr);
      const lib = u.protocol === 'http:' ? http : https;
      const payload = Buffer.from(JSON.stringify(bodyObj), 'utf8');
      const req = lib.request({
        hostname: u.hostname,
        port: u.port || (u.protocol === 'http:' ? 80 : 443),
        path: u.pathname + u.search,
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': payload.length }, headers || {}),
        timeout: timeoutMs,
      }, (res) => {
        const chunks = [];
        res.on('data', (d) => chunks.push(d));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(`HTTP ${res.statusCode}: ${raw.slice(0, 200)}`));
          }
          try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
        });
      });
      req.on('timeout', () => { req.destroy(new Error('AI compression request timeout')); });
      req.on('error', reject);
      req.write(payload);
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

function parseJsonArrayFromLlmText(txt) {
  const s = String(txt || '').trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : s;
  const start = candidate.indexOf('[');
  const end = candidate.lastIndexOf(']');
  if (start < 0 || end <= start) return [];
  try {
    const arr = JSON.parse(candidate.slice(start, end + 1));
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

/**
 * Optional direct HTTPS AI model caller for fully unattended background Day-3 compression.
 * Supports:
 *   - provider === 'gemini' (Google Gemini API with GEMINI_API_KEY / aiCompressApiKey)
 *   - provider === 'openai' (Any OpenAI-compatible API or local Ollama http://127.0.0.1:11434/v1/chat/completions)
 */
async function compressPendingWithApi(pendingItems, aiCfg = {}) {
  const items = (Array.isArray(pendingItems) ? pendingItems : []).slice(0, 6);
  if (!items.length) return { ok: true, results: [], reason: 'empty' };

  const provider = aiCfg.provider || (aiCfg.endpoint && !String(aiCfg.endpoint).includes('generativelanguage.googleapis.com') ? 'openai' : 'gemini');
  const apiKey = String(aiCfg.apiKey || process.env.SHAOOU_AI_API_KEY || (provider === 'gemini' ? (process.env.GEMINI_API_KEY || '') : (process.env.OPENAI_API_KEY || ''))).trim();
  const endpoint = String(aiCfg.endpoint || '').trim();
  const isLocalEndpoint = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/i.test(endpoint);

  if (!apiKey && !isLocalEndpoint) {
    return { ok: false, results: [], reason: 'no_api_key' };
  }

  const prompt = buildAiDistillPrompt(items, '');
  try {
    let rawText = '';
    if (provider === 'gemini') {
      const model = String(aiCfg.model || 'gemini-2.5-flash').trim();
      const base = endpoint || 'https://generativelanguage.googleapis.com/v1beta';
      const url = `${base.replace(/\/+$/, '')}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await httpJsonPost(url, {}, {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 1200 },
      });
      rawText = resp && resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts
        ? resp.candidates[0].content.parts.map((p) => p.text || '').join('')
        : '';
    } else {
      const model = String(aiCfg.model || 'deepseek-chat').trim();
      const url = endpoint || 'https://api.openai.com/v1/chat/completions';
      const headers = apiKey ? { Authorization: `Bearer ${apiKey}` } : {};
      const resp = await httpJsonPost(url, headers, {
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: '你是精准的长期记忆提炼助手，只返回严格合法的 JSON 数组。' },
          { role: 'user', content: prompt },
        ],
      });
      rawText = resp && resp.choices && resp.choices[0] && resp.choices[0].message ? resp.choices[0].message.content : '';
    }

    const parsed = parseJsonArrayFromLlmText(rawText);
    const valid = parsed.filter((x) => x && x.convId && x.summary);
    return { ok: valid.length > 0, results: valid, reason: valid.length ? 'ok' : 'empty_parse' };
  } catch (err) {
    return { ok: false, results: [], reason: String(err && err.message || err) };
  }
}

// === Standalone CLI Entrypoint (for Antigravity Agent / Daily Automation Sidecar) ===
function runCli(argv) {
  const cmd = argv[0] || 'status';
  const agyHome = path.join(os.homedir(), '.gemini', 'antigravity');
  const vaultDir = process.env.SHAOOU_MEMORY_DIR || path.join(agyHome, 'shaoou-memory');
  const statePath = path.join(vaultDir, 'state.json');
  const rulesPath = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'fatui-theme', 'rules', 'shaoou-workbench.md');

  const readState = () => {
    try { return fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : { memories: [] }; } catch { return { memories: [] }; }
  };
  const writeStateAndRules = (st) => {
    fs.mkdirSync(vaultDir, { recursive: true });
    if (fs.existsSync(statePath)) {
      try {
        const prev = JSON.parse(fs.readFileSync(statePath, 'utf8'));
        if (prev && Array.isArray(prev.memories) && prev.memories.length) {
          fs.copyFileSync(statePath, path.join(vaultDir, 'state.bak.json'));
        }
      } catch {}
    }
    const tmpState = `${statePath}.${process.pid}.tmp`;
    try {
      fs.writeFileSync(tmpState, JSON.stringify(st, null, 2) + '\n', 'utf8');
      fs.renameSync(tmpState, statePath);
    } catch {
      fs.writeFileSync(statePath, JSON.stringify(st, null, 2) + '\n', 'utf8');
    }
    try {
      // Delegate rules regeneration to sibling fatuiWorkbenchMain if available, else write clean rules directly
      let synced = false;
      try {
        const wbMain = require('./fatuiWorkbenchMain');
        if (wbMain && typeof wbMain.syncNativeRulesFile === 'function') {
          wbMain.syncNativeRulesFile(st);
          synced = true;
        }
      } catch {}
      if (!synced) {
        fs.mkdirSync(path.dirname(rulesPath), { recursive: true });
        const mems = (st.enableBuiltInMemory === true && st.memoryEnabled !== false) ? (st.memories || []) : [];
        const lines = ['# ShaoOu Workbench Active Persona, Memory & Rules', '', '> Synced by memory-lifecycle CLI.', ''];
        const manual = mems.filter((m) => !m.autoDigest || m.pinned);
        const recent = mems.filter((m) => m.autoDigest && !m.pinned && (m.lifecycle === 'active' || m.lifecycle === 'idle' || m.lifecycle === 'pending_ai_compress')).slice(0, 8);
        const archive = mems.filter((m) => m.autoDigest && !m.pinned && (m.lifecycle === 'compressed' || m.lifecycle === 'frozen')).slice(0, 10);
        if (manual.length) {
          lines.push('## Persistent Long-Term Memory');
          for (const m of manual) lines.push(`- ${m.pinned ? '📌 ' : ''}${m.tag ? `[${m.tag}] ` : ''}${m.text}`);
          lines.push('');
        }
        if (recent.length) {
          lines.push('## Active & Recent Sessions');
          for (const m of recent) lines.push(`- ${m.text}`);
          lines.push('');
        }
        if (archive.length) {
          lines.push('## Distilled & Frozen Archive (AI-Compressed)');
          for (const m of archive) lines.push(`- ${m.text}`);
          lines.push('');
        }
        fs.writeFileSync(rulesPath, lines.join('\n'), 'utf8');
      }
    } catch {}
  };

  if (cmd === 'scan') {
    const st = readState();
    const res = evaluateLifecycleMemories({
      antigravityDir: agyHome,
      existingMemories: st.memories || [],
      dismissedConvIds: st.dismissedConvIds || [],
      force: argv.includes('--force'),
    });
    const next = Object.assign({}, st, {
      memories: res.memories,
      autoDigestLastRun: new Date().toISOString(),
      autoDigestLastDate: localDateKey(),
    });
    writeStateAndRules(next);
    console.log(JSON.stringify({
      ok: true,
      vaultDir,
      stats: res.stats,
      added: res.added,
      updated: res.updated,
      frozenNow: res.frozenNow,
      pendingAi: res.pendingAi,
    }, null, 2));
    return;
  }

  if (cmd === 'apply-ai') {
    let items = [];
    const useStdin = argv.includes('--stdin');
    const batchIdx = argv.indexOf('--batch');
    const fileIdx = argv.indexOf('--batch-file');
    const idIdx = argv.indexOf('--id');
    const sumIdx = argv.indexOf('--summary');
    if (useStdin) {
      const rawStdin = fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '').trim();
      items = rawStdin ? JSON.parse(rawStdin) : [];
    } else if (fileIdx >= 0 && argv[fileIdx + 1]) {
      items = JSON.parse(fs.readFileSync(argv[fileIdx + 1], 'utf8').replace(/^\uFEFF/, ''));
    } else if (batchIdx >= 0 && argv[batchIdx + 1]) {
      items = JSON.parse(argv[batchIdx + 1]);
    } else if (idIdx >= 0 && sumIdx >= 0) {
      items = [{ convId: argv[idIdx + 1], summary: argv[sumIdx + 1] }];
    }
    const st = readState();
    const res = applyAiCompressionResults(st.memories || [], items, { method: 'ai' });
    const next = Object.assign({}, st, {
      memories: res.memories,
      lastAiCompressAt: new Date().toISOString(),
    });
    writeStateAndRules(next);
    console.log(JSON.stringify({ ok: true, applied: res.applied, stats: res.stats }, null, 2));
    return;
  }

  const st = readState();
  console.log(JSON.stringify({ ok: true, vaultDir, stats: countLifecycleStats(st.memories || []), total: (st.memories || []).length }, null, 2));
}

module.exports = {
  COMPRESS_AFTER_DAYS,
  FREEZE_AFTER_COMPRESS_DAYS,
  localDateKey,
  findTitleByUuidInSummariesDb,
  inspectTranscript,
  evaluateLifecycleMemories,
  applyAiCompressionResults,
  countLifecycleStats,
  buildAiDistillPrompt,
  compressPendingWithApi,
};

if (require.main === module) {
  try { runCli(process.argv.slice(2)); } catch (err) {
    console.error(JSON.stringify({ ok: false, error: String(err && err.message || err) }));
    process.exit(1);
  }
}

#!/usr/bin/env python3
"""
ShaoOu Prism v9.5 — Narrated 1:1 Desktop Walkthrough Soundtrack
Combines:
  1. Natural Microsoft Neural Chinese Voiceover (`edge-tts`, zh-CN-XiaoxiaoNeural)
  2. 120 BPM Fontaine Clockwork + Frost-Moon Celesta BGM with smooth sidechain ducking
  3. Frame-locked UI interaction SFX (ratchet clicks, Wallpaper Engine chime, ULTRA drop, Spotlight shimmer, Win11 musicbox)
Writes:
  - promo-video/soundtrack.wav (48kHz stereo PCM)
  - promo-video/vo_timing.json (exact chapter timestamps for sim-app.html & render_trailer.py)
"""
import asyncio
import hashlib
import json
import os
import subprocess
import wave
from pathlib import Path
import numpy as np
import edge_tts

SR = 48000
VOICE = 'zh-CN-XiaoxiaoNeural'
RATE = '+12%'
PITCH = '+0Hz'

HERE = Path(__file__).resolve().parent
VO_CACHE = HERE / 'vo-cache'
TIMING_JSON = HERE / 'vo_timing.json'

# 8 chapter voiceover scripts (punchy, natural Bilibili product demo pace ~68s total)
SEGMENTS = [
    {
        'id': 'boot',
        'badge': '01 · 专属开屏动画',
        'sub': '原神大活动级 2.5D 实画开屏 · 哥伦比娅 × 桑多涅官方原画破框而出 · 丝滑直入主界面',
        'lead_gap': 0.25,
        'tail_gap': 0.55,
        'text': '每次打开反重力，不再是单调灰标，而是少偶霜月奇械专属星盘开屏动画。',
    },
    {
        'id': 'layout',
        'badge': '02 · 1:1 真实三栏通透布局',
        'sub': '2K 原画全屏铺底 · 居中通透对话流 · 左侧八合一工作台 · 顶部四态真人画师圆框灵动岛',
        'lead_gap': 0.30,
        'tail_gap': 0.50,
        'text': '进入主界面，高清原画与居中通透对话区自然分层；左侧收纳八合一工作台，顶部常驻四态真人画师灵动岛。',
    },
    {
        'id': 'studio',
        'badge': '03 · 少偶调音台 · 壁纸抓取 · WE 导出',
        'sub': '极夜 / 暖炭 / 白昼三态色阶零闪烁秒切 · 每日严格纯度抓图 · 一键导出 Steam Wallpaper Engine',
        'lead_gap': 0.30,
        'tail_gap': 0.50,
        'text': '右下角调音台支持三态护眼色阶零闪烁秒切，每日自动按纯度抓取高清原画，心仪神图一键导出到 Wallpaper Engine。',
    },
    {
        'id': 'workbench',
        'badge': '04 · 左侧工作台 · 双层记忆 · 64 项小花技能',
        'sub': '侧滑抽屉不遮挡对话 · 跨会话双层长期记忆置顶沉淀 · 零配置直连本地 64 项小花助手技能',
        'lead_gap': 0.30,
        'tail_gap': 0.50,
        'text': '左侧滑出角色与双层长期记忆，重要偏好跨会话永不遗忘，并直连本地六十四项小花技能，完全不遮挡对话区。',
    },
    {
        'id': 'pets',
        'badge': '05 · QQ 萌萌活体双桌宠 · ABC 快捷回复',
        'sub': '趴在棱镜输入舱雪檐上的可交互双桌宠 · 戳脸羞红冒爱心 · 自动总结上文弹出 ABC 选项卡一键回复',
        'lead_gap': 0.30,
        'tail_gap': 0.50,
        'text': '底部输入舱趴着两只 QQ 萌萌活体双桌宠，戳一戳会害羞冒爱心，还能自动提炼上文建议，弹出 ABC 选项卡免打字回复。',
    },
    {
        'id': 'astrolabe',
        'badge': '06 · 真实水平双轮星盘 ULTRA · 3D 魔药试管',
        'sub': '上轨暂存模型零闪烁 · 下轨棘轮推至极高 ULTRA 整盘鎏金超频 · 锚定式 3D 流体试管实时守住 5 分钟省额缓存',
        'lead_gap': 0.30,
        'tail_gap': 0.55,
        'text': '原生模型菜单重构为水平双轮星盘：上轨暂存模型零闪烁，下轨棘轮推至极高 ULTRA 瞬间鎏金超频；旁边锚定 3D 流体试管，实时守住五分钟省额缓存。',
    },
    {
        'id': 'spotlight',
        'badge': '07 · 长代码折叠 · 官方原画双席浮空解说台',
        'sub': '长代码块一键折叠 · 点开「✦ 少偶解说」两侧留白浮现哥伦比娅与桑多涅官方原画 · 原版语气拆解且绝不改动原文件',
        'lead_gap': 0.30,
        'tail_gap': 0.50,
        'text': '长代码可一键折叠，点击少偶解说，左右留白立刻浮现哥伦比娅与桑多涅官方原画，用原版语气讲清用处与优点，纯浮层绝不改写原文件。',
    },
    {
        'id': 'notify',
        'badge': '08 · 后台报喜 · Win11 原生通知 · 开源自愈',
        'sub': '灵动岛动态贴贴报喜 · 后台失焦直弹 Windows 11 系统通知栏点击秒切 · MIT 开源支持更新自动自愈',
        'lead_gap': 0.30,
        'tail_gap': 1.90,
        'text': '后台任务完成直弹 Windows 11 系统通知栏，点击秒切回对话。ShaoOu Prism v9.5，开源且支持更新自愈，欢迎前往 GitHub 体验。',
    },
]


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def add_note(buf_l, buf_r, start_s, freq, dur_s, amp=0.14, pan=0.0, kind='celesta'):
    N = len(buf_l)
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    if i0 >= N or n <= 0:
        return
    i1 = min(N, i0 + n)
    n = i1 - i0
    t = np.arange(n, dtype=np.float64) / SR

    if kind == 'celesta':
        env = np.minimum(1.0, t / 0.004) * np.exp(-t * (2.3 / max(0.35, dur_s)))
        sig = (
            1.00 * np.sin(2 * np.pi * freq * t)
            + 0.30 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 5.0)
            + 0.14 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 9.0)
        ) * env * amp
    elif kind == 'pad':
        atk = np.minimum(1.0, t / 0.85)
        rel = np.minimum(1.0, (dur_s - t) / 1.0)
        env = np.clip(atk * rel, 0.0, 1.0)
        sig = (
            0.65 * np.sin(2 * np.pi * freq * t)
            + 0.28 * np.sin(2 * np.pi * (freq * 1.003) * t)
            + 0.15 * np.sin(2 * np.pi * (freq * 2.0) * t)
        ) * env * amp
    elif kind == 'kick':
        f_inst = 42.0 + 70.0 * np.exp(-t * 28.0)
        ph = 2 * np.pi * np.cumsum(f_inst) / SR
        env = np.minimum(1.0, t / 0.004) * np.exp(-t * 9.5)
        sig = np.sin(ph) * env * amp
    elif kind == 'tick':
        env = np.exp(-t * 115.0)
        sig = (0.6 * np.sin(2 * np.pi * 4200 * t) + 0.4 * np.sin(2 * np.pi * 6800 * t)) * env * amp
    elif kind == 'ratchet':
        env = np.exp(-t * 72.0)
        sig = (0.7 * np.sin(2 * np.pi * 1680 * t) + 0.4 * np.sin(2 * np.pi * 3420 * t) + 0.25 * np.sin(2 * np.pi * 880 * t)) * env * amp
    elif kind == 'subdrop':
        f_inst = 36.0 + 95.0 * np.exp(-t * 6.5)
        ph = 2 * np.pi * np.cumsum(f_inst) / SR
        env = np.minimum(1.0, t / 0.008) * np.exp(-t * 2.4)
        sig = np.sin(ph) * env * amp
    else:
        sig = np.zeros(n)

    gl = np.sqrt(0.5 * (1.0 - pan))
    gr = np.sqrt(0.5 * (1.0 + pan))
    buf_l[i0:i1] += sig * gl
    buf_r[i0:i1] += sig * gr


async def synth_one_vo(seg):
    VO_CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.md5(f'{VOICE}|{RATE}|{PITCH}|{seg["text"]}'.encode('utf-8')).hexdigest()[:12]
    mp3_path = VO_CACHE / f'{seg["id"]}_{key}.mp3'
    if not mp3_path.exists() or mp3_path.stat().st_size < 1024:
        comm = edge_tts.Communicate(seg['text'], VOICE, rate=RATE, pitch=PITCH)
        await comm.save(str(mp3_path))
    return mp3_path


def decode_and_trim_pcm(mp3_path):
    cmd = [
        'ffmpeg', '-y', '-loglevel', 'error',
        '-i', str(mp3_path),
        '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-',
    ]
    raw = subprocess.check_output(cmd)
    arr = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    # Trim leading/trailing silence (< -44 dB)
    thr = 0.006
    idx = np.where(np.abs(arr) > thr)[0]
    if len(idx) > 0:
        pad = int(0.04 * SR)
        a = max(0, int(idx[0]) - pad)
        b = min(len(arr), int(idx[-1]) + pad)
        arr = arr[a:b]
    # Gentle fade in/out 15ms to prevent clicks
    f = min(int(0.015 * SR), len(arr) // 4)
    if f > 0:
        arr[:f] *= np.linspace(0.0, 1.0, f)
        arr[-f:] *= np.linspace(1.0, 0.0, f)
    # Normalize each segment RMS so voice volume is super consistent
    rms = np.sqrt(np.mean(arr ** 2) + 1e-12)
    arr = arr * (0.165 / max(0.04, rms))
    arr = np.tanh(arr * 1.15) * 0.88
    return arr


async def generate_all_vo():
    clips = []
    for seg in SEGMENTS:
        mp3 = await synth_one_vo(seg)
        pcm = decode_and_trim_pcm(mp3)
        clips.append((seg, pcm))
    return clips


def build_soundtrack(out_wav):
    print(f'[ShaoOuAudio] Synthesizing Chinese neural voiceover ({VOICE}, {RATE})...', flush=True)
    clips = asyncio.run(generate_all_vo())

    # Compute exact timeline chapters
    cursor = 0.0
    chapters = []
    placed = []
    for seg, pcm in clips:
        ch_start = cursor
        vo_start = ch_start + seg['lead_gap']
        vo_dur = len(pcm) / SR
        vo_end = vo_start + vo_dur
        ch_end = vo_end + seg['tail_gap']
        chapters.append({
            'id': seg['id'],
            'badge': seg['badge'],
            'sub': seg['sub'],
            'text': seg['text'],
            'start': round(ch_start, 3),
            'voStart': round(vo_start, 3),
            'voEnd': round(vo_end, 3),
            'end': round(ch_end, 3),
            'dur': round(ch_end - ch_start, 3),
        })
        placed.append((vo_start, pcm))
        cursor = ch_end

    total_dur = round(cursor + 0.5, 2)
    N = int(SR * total_dur)
    ch_map = {c['id']: c for c in chapters}

    timing_data = {
        'voice': VOICE,
        'rate': RATE,
        'totalDuration': total_dur,
        'chapters': chapters,
        'byId': ch_map,
    }
    TIMING_JSON.write_text(json.dumps(timing_data, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'[ShaoOuAudio] Total narrated duration: {total_dur:.2f}s across {len(chapters)} chapters:', flush=True)
    for c in chapters:
        print(f'  {c["id"]:10s}: {c["start"]:5.2f}s -> {c["end"]:5.2f}s (VO {c["voStart"]:5.2f}..{c["voEnd"]:5.2f}s)', flush=True)

    # 1. Place voiceover + build smooth sidechain ducking mask
    VO = np.zeros(N, dtype=np.float64)
    duck_mask = np.zeros(N, dtype=np.float64)
    for vo_start, pcm in placed:
        i0 = int(vo_start * SR)
        i1 = min(N, i0 + len(pcm))
        VO[i0:i1] += pcm[:i1 - i0]
        # Mark speech region with 140ms lead & 280ms release tail
        d0 = max(0, i0 - int(0.14 * SR))
        d1 = min(N, i1 + int(0.28 * SR))
        duck_mask[d0:d1] = 1.0

    # O(N) exact boxcar moving average (~6ms instead of O(N*W) convolve!)
    win = int(0.22 * SR)
    half = win // 2
    padded = np.pad(duck_mask, (half, win - 1 - half), mode='edge')
    cs = np.cumsum(np.insert(padded, 0, 0.0))
    duck_smooth = (cs[win:] - cs[:-win]) / win
    bgm_gain = 1.0 - 0.72 * duck_smooth  # ~ -11 dB during voiceover, 0 dB between phrases!

    # 2. Synthesize 120 BPM Frost-Moon Celesta + Fontaine Clockwork BGM
    BL = np.zeros(N, dtype=np.float64)
    BR = np.zeros(N, dtype=np.float64)
    chords = [
        [54, 61, 64, 68],  # F#m9
        [50, 57, 61, 66],  # Dmaj7
        [57, 64, 68, 71],  # Aadd9
        [52, 59, 64, 68],  # E6
    ]
    n_bars = int(np.ceil(total_dur / 4.0))
    for bar in range(n_bars):
        t0 = bar * 4.0
        ch = chords[bar % 4]
        for ni, m in enumerate(ch):
            add_note(BL, BR, t0, midi_to_hz(m), 4.25, amp=0.052, pan=-0.35 + 0.23 * ni, kind='pad')

    # Gentle pocket-watch groove starting after Boot Splash dissolves into desktop
    groove_start = ch_map['layout']['start']
    groove_end = total_dur - 2.6
    beat = int(groove_start * 2)
    while beat * 0.5 < groove_end:
        ts = beat * 0.5
        if beat % 2 == 0:
            add_note(BL, BR, ts, 0, 0.26, amp=0.11 if (beat % 4 == 0) else 0.075, pan=0.0, kind='kick')
        add_note(BL, BR, ts + 0.25, 0, 0.04, amp=0.032, pan=0.22 if (beat % 2 == 0) else -0.22, kind='tick')
        beat += 1

    melody = [
        73, 76, 80, 81, 80, 76, 73, 71,
        74, 78, 81, 85, 81, 78, 74, 73,
        76, 80, 83, 88, 83, 80, 76, 73,
        76, 79, 83, 86, 83, 79, 76, 68,
    ]
    step = 1
    while step * 0.5 < total_dur - 1.5:
        ts = step * 0.5
        add_note(BL, BR, ts, midi_to_hz(melody[step % len(melody)]), 1.35, amp=0.076, pan=0.35 * np.sin(step * 0.6), kind='celesta')
        step += 1

    # 3. Synthesize Frame-Locked UI Interaction SFX (stays crisp even over ducked BGM)
    SL = np.zeros(N, dtype=np.float64)
    SR_ = np.zeros(N, dtype=np.float64)

    # Boot splash crystalline chime
    for k, m in enumerate([73, 76, 80, 85]):
        add_note(SL, SR_, 0.15 + k * 0.11, midi_to_hz(m), 1.6, amp=0.10, pan=-0.3 + 0.2 * k, kind='celesta')

    # Studio clicks & Wallpaper Engine chime
    c_st = ch_map['studio']
    for frac in (0.12, 0.30, 0.45, 0.62, 0.78):
        add_note(SL, SR_, c_st['start'] + c_st['dur'] * frac, 1680, 0.055, amp=0.14, pan=0.2, kind='ratchet')
    for k, m in enumerate([80, 85, 88]):
        add_note(SL, SR_, c_st['start'] + c_st['dur'] * 0.82 + k * 0.07, midi_to_hz(m), 0.9, amp=0.09, pan=0.25, kind='celesta')

    # Workbench & Memory write chime
    c_wb = ch_map['workbench']
    add_note(SL, SR_, c_wb['start'] + 0.55, 1680, 0.055, amp=0.14, pan=-0.3, kind='ratchet')
    for k, m in enumerate([78, 83, 88]):
        add_note(SL, SR_, c_wb['start'] + c_wb['dur'] * 0.58 + k * 0.075, midi_to_hz(m), 0.9, amp=0.09, pan=-0.25, kind='celesta')

    # Pets poke & ABC reply
    c_pt = ch_map['pets']
    add_note(SL, SR_, c_pt['start'] + c_pt['dur'] * 0.28, midi_to_hz(90), 0.42, amp=0.10, pan=0.2, kind='celesta')
    add_note(SL, SR_, c_pt['start'] + c_pt['dur'] * 0.30, midi_to_hz(95), 0.45, amp=0.09, pan=0.3, kind='celesta')
    add_note(SL, SR_, c_pt['start'] + c_pt['dur'] * 0.78, 1680, 0.055, amp=0.15, pan=0.0, kind='ratchet')

    # Dual-Wheel Astrolabe horizontal ratchets + ULTRA overdrive drop
    c_as = ch_map['astrolabe']
    for frac in (0.12, 0.30, 0.44, 0.54):
        add_note(SL, SR_, c_as['start'] + c_as['dur'] * frac, 1680, 0.06, amp=0.17, pan=-0.1, kind='ratchet')
    t_ultra = c_as['start'] + c_as['dur'] * 0.56
    add_note(SL, SR_, t_ultra, 0, 0.9, amp=0.15, pan=0.0, kind='subdrop')
    for k, m in enumerate([76, 80, 83, 88, 92]):
        add_note(SL, SR_, t_ultra + k * 0.055, midi_to_hz(m), 1.6, amp=0.10, pan=-0.4 + 0.2 * k, kind='celesta')

    # Official Code Spotlight summon chime
    c_sp = ch_map['spotlight']
    t_sp = c_sp['start'] + c_sp['dur'] * 0.36
    add_note(SL, SR_, t_sp, 1680, 0.06, amp=0.16, pan=0.0, kind='ratchet')
    for k, m in enumerate([81, 85, 88, 93]):
        add_note(SL, SR_, t_sp + 0.07 + k * 0.075, midi_to_hz(m), 1.6, amp=0.10, pan=-0.45 + 0.3 * k, kind='celesta')

    # Win11 Notification music-box cadence + Finale resolving chord
    c_nt = ch_map['notify']
    for k, m in enumerate([76, 80, 85]):
        add_note(SL, SR_, c_nt['start'] + 1.15 + k * 0.10, midi_to_hz(m), 1.0, amp=0.11, pan=0.3, kind='celesta')
    for k, m in enumerate([69, 73, 76, 81, 88]):
        add_note(SL, SR_, total_dur - 2.3 + k * 0.13, midi_to_hz(m), 2.2, amp=0.11, pan=-0.4 + 0.2 * k, kind='celesta')

    # Subtle stereo shimmer delay on BGM + SFX (never on voiceover so voice stays crystal clear!)
    d1, d2 = int(0.14 * SR), int(0.29 * SR)
    ML = BL * bgm_gain + SL
    MR = BR * bgm_gain + SR_
    Lw, Rw = ML.copy(), MR.copy()
    Lw[d1:] += 0.22 * MR[:-d1]; Rw[d1:] += 0.22 * ML[:-d1]
    Lw[d2:] += 0.11 * ML[:-d2]; Rw[d2:] += 0.11 * MR[:-d2]

    # Combine crisp centered Voiceover + sidechain-ducked BGM + SFX
    OUT_L = Lw * 0.72 + VO * 0.92
    OUT_R = Rw * 0.72 + VO * 0.92

    fi = np.linspace(0.0, 1.0, int(0.25 * SR))
    fo = np.linspace(1.0, 0.0, int(1.6 * SR))
    OUT_L[:len(fi)] *= fi; OUT_R[:len(fi)] *= fi
    OUT_L[-len(fo):] *= fo; OUT_R[-len(fo):] *= fo

    peak = max(1e-6, np.max(np.abs(OUT_L)), np.max(np.abs(OUT_R)))
    norm = 0.93 / peak
    stereo = np.stack([np.tanh(OUT_L * norm), np.tanh(OUT_R * norm)], axis=-1)
    pcm = (stereo * 32767.0).astype(np.int16)

    os.makedirs(os.path.dirname(out_wav), exist_ok=True)
    with wave.open(out_wav, 'wb') as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f'[ShaoOuAudio] Mastered narrated soundtrack -> {out_wav} ({os.path.getsize(out_wav)} bytes)', flush=True)


if __name__ == '__main__':
    build_soundtrack(str(HERE / 'soundtrack.wav'))

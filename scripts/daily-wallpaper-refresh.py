#!/usr/bin/env python3
"""
ShaoOu (少偶 · 霜月奇械) Daily Wallpaper Auto-Refresher
Fetches 5 fresh, high-res, landscape, SFW, real-artist Columbina × Sandrone
illustrations from Danbooru, extracts dynamic accent glow colors, and atomically
updates hero-slides so Antigravity hot-reloads them with zero restart.
"""

from __future__ import annotations

import colorsys
import json
import os
import random
import re
import shutil
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path
from typing import Any

from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parent.parent
PROJECT_SLIDES_DIR = PROJECT_ROOT / "shaoou-theme" / "assets" / "hero-slides"
LIVE_SLIDES_DIR = (
    Path(os.environ.get("LOCALAPPDATA", ""))
    / "Programs"
    / "antigravity"
    / "resources"
    / "shaoou-theme"
    / "assets"
    / "hero-slides"
)
DIST_DIR = PROJECT_ROOT / "dist"
HISTORY_FILE = DIST_DIR / "wallpaper-history.json"
LOG_FILE = DIST_DIR / "daily-wallpaper.log"

SLIDE_COUNT = 5
MAX_WIDTH = 2560
USER_AGENT = "ShaoOuThemeDailyFetcher/2.0 (Antigravity Desktop Theme HD)"

ALLOWED_CHARACTERS = {
    "columbina_(genshin_impact)",
    "sandrone_(genshin_impact)",
    "pulonia_(genshin_impact)",
}

BANNED_TAGS = {
    "comic",
    "4koma",
    "2koma",
    "3koma",
    "monochrome",
    "greyscale",
    "sketch",
    "lineart",
    "speech_bubble",
    "english_text",
    "japanese_text",
    "chinese_text",
    "korean_text",
    "text_focus",
    "pixel_art",
    "chibi",
    "ai-generated",
    "ai_generated",
    "animated",
    "video",
    "ugoira",
    "bad_id",
    "lowres",
    "collage",
    "reference_sheet",
    "character_sheet",
    "diagram",
    "screenshot",
    "3girls",
    "4girls",
    "5girls",
    "6+girls",
    "1boy",
    "2boys",
    "3boys",
    "multiple_boys",
    "crowd",
    "group",
    "everyone",
    "cameo",
    "crossover",
    "parody_cross",
}

ALLOWED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
MANAGED_SLIDE_RE = re.compile(r"^0[1-9]_.*\.(jpg|jpeg|png|webp)$", re.IGNORECASE)


def log(msg: str) -> None:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    line = f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {msg}"
    print(line, flush=True)
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def fetch_json(url: str, timeout: int = 18) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dst: Path, timeout: int = 30) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp, dst.open("wb") as out:
        shutil.copyfileobj(resp, out)


def load_history() -> list[int]:
    if not HISTORY_FILE.exists():
        return []
    try:
        data = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("shownIds"), list):
            return [int(x) for x in data["shownIds"] if isinstance(x, (int, str)) and str(x).isdigit()]
    except Exception:
        pass
    return []


def save_history(shown_ids: list[int], latest_batch: list[dict[str, Any]]) -> None:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    payload = {
        "updatedAt": datetime.now().isoformat(timespec="seconds"),
        "shownIds": shown_ids[-300:],
        "latestBatch": latest_batch,
    }
    HISTORY_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def extract_accent_colors(img: Image.Image) -> tuple[str, str]:
    """Compute a soft atmospheric glow & border hex from the artwork's palette."""
    thumb = img.convert("RGB").resize((48, 27), Image.Resampling.BILINEAR)
    pixels = list(thumb.get_flattened_data()) if hasattr(thumb, "get_flattened_data") else list(thumb.getdata())
    best_rgb = (223, 194, 137)
    best_weight = -1.0
    for r, g, b in pixels:
        h, s, v = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
        if v < 0.25 or v > 0.96 or s < 0.18:
            continue
        weight = s * (1.0 - abs(v - 0.68))
        if weight > best_weight:
            best_weight = weight
            best_rgb = (r, g, b)

    # Gently lift luminance so the border/glow always looks luminous in dark glass UI
    h, s, v = colorsys.rgb_to_hsv(best_rgb[0] / 255.0, best_rgb[1] / 255.0, best_rgb[2] / 255.0)
    s_soft = min(0.72, max(0.28, s))
    v_bright = min(0.95, max(0.76, v))
    br, bg, bb = [int(round(c * 255)) for c in colorsys.hsv_to_rgb(h, s_soft, v_bright)]
    glow = f"rgba({br}, {bg}, {bb}, 0.36)"
    border = f"#{br:02X}{bg:02X}{bb:02X}"
    return glow, border


def is_good_candidate(post: dict[str, Any], mode: str = "duo") -> bool:
    if not isinstance(post, dict):
        return False
    if post.get("is_deleted") or post.get("is_banned"):
        return False
    if post.get("rating") != "g":
        return False

    w = int(post.get("image_width") or 0)
    h = int(post.get("image_height") or 0)
    if w < 1600 or h < 900:
        return False
    ratio = w / h
    if ratio < 1.25 or ratio > 2.35:
        return False

    url = post.get("file_url") or post.get("large_file_url") or ""
    if not url:
        return False
    ext = Path(urllib.parse.urlparse(url).path).suffix.lower()
    if ext not in ALLOWED_EXTS:
        return False

    tags = set((post.get("tag_string") or "").split())
    if tags & BANNED_TAGS:
        return False

    # Strict character purity check: NEVER allow unrelated third-party characters!
    chars = set((post.get("tag_string_character") or "").split())
    if not chars or not chars.issubset(ALLOWED_CHARACTERS):
        return False

    has_col = "columbina_(genshin_impact)" in chars
    has_san = "sandrone_(genshin_impact)" in chars
    if mode == "duo":
        if not (has_col and has_san):
            return False
        if "2girls" not in tags or "multiple_girls" not in tags:
            return False
    elif mode == "columbina":
        if not (has_col and not has_san):
            return False
        if "1girl" not in tags or "solo" not in tags:
            return False
    elif mode == "sandrone":
        if not (has_san and not has_col):
            return False
        if "1girl" not in tags or "solo" not in tags:
            return False
    return True


def fetch_pool(query_tags: str, mode: str, max_pages: int = 4, target: int = 30) -> list[dict[str, Any]]:
    candidates: list[dict[str, Any]] = []
    seen_ids: set[int] = set()
    tags_q = urllib.parse.quote(query_tags)
    for page in range(1, max_pages + 1):
        url = f"https://danbooru.donmai.us/posts.json?tags={tags_q}&limit=100&page={page}"
        try:
            posts = fetch_json(url)
        except Exception as exc:
            log(f"Danbooru ({mode}) page {page} fetch warning: {exc}")
            break
        if not isinstance(posts, list) or not posts:
            break
        for p in posts:
            pid = int(p.get("id") or 0)
            if pid <= 0 or pid in seen_ids:
                continue
            if is_good_candidate(p, mode=mode):
                seen_ids.add(pid)
                p["_shaoou_mode"] = mode
                candidates.append(p)
        if len(candidates) >= target:
            break
    return candidates


def fetch_candidates() -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    duo = fetch_pool("columbina_(genshin_impact) sandrone_(genshin_impact)", "duo", max_pages=5, target=36)
    col = fetch_pool("columbina_(genshin_impact) solo", "columbina", max_pages=3, target=24)
    san = fetch_pool("sandrone_(genshin_impact) solo", "sandrone", max_pages=3, target=24)
    return duo, col, san


def pick_from_pool(pool: list[dict[str, Any]], shown_set: set[int], count: int) -> tuple[list[dict[str, Any]], bool]:
    if not pool or count <= 0:
        return [], False
    unseen = [p for p in pool if int(p["id"]) not in shown_set]
    cycled = False
    src = unseen
    if len(src) < count:
        src = list(pool)
        cycled = True
    src.sort(key=lambda p: (int(p.get("score") or 0), int(p.get("fav_count") or 0)), reverse=True)
    top_slice = src[: max(count * 4, 16)]
    random.shuffle(top_slice)
    return top_slice[:count], cycled


def sync_slides_dir(target_dir: Path, staged_files: list[Path], slides_meta: list[dict[str, Any]]) -> None:
    target_dir.mkdir(parents=True, exist_ok=True)
    # Remove only old managed slides (01_..09_*) so user-dropped custom images are preserved!
    for existing in list(target_dir.iterdir()):
        if existing.is_file() and MANAGED_SLIDE_RE.match(existing.name):
            try:
                existing.unlink()
            except Exception:
                pass
    for src in staged_files:
        shutil.copy2(src, target_dir / src.name)
    (target_dir / "slides.json").write_text(
        json.dumps(slides_meta, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def main() -> int:
    log("=== Starting ShaoOu daily wallpaper refresh (strict purity mode) ===")
    duo, col, san = fetch_candidates()
    log(f"Strict pools -> pure duo: {len(duo)}, solo Columbina: {len(col)}, solo Sandrone: {len(san)}")
    if len(duo) + len(col) + len(san) < 3:
        log("Not enough candidates (offline or API unavailable); keeping existing wallpapers intact.")
        return 1

    shown_ids = load_history()
    shown_set = set(shown_ids)
    # Mix: 3 pure duo + 1 pure solo Columbina + 1 pure solo Sandrone (fill remaining from duo/col/san if any pool is short)
    pick_duo, cyc1 = pick_from_pool(duo, shown_set, 3)
    pick_col, cyc2 = pick_from_pool(col, shown_set, 1)
    pick_san, cyc3 = pick_from_pool(san, shown_set, 1)
    selected = pick_duo + pick_col + pick_san
    if len(selected) < SLIDE_COUNT:
        picked_ids = {int(p["id"]) for p in selected}
        extras = [p for p in (duo + col + san) if int(p["id"]) not in picked_ids]
        extra_picks, _ = pick_from_pool(extras, shown_set, SLIDE_COUNT - len(selected))
        selected.extend(extra_picks)
    if cyc1 and cyc2 and cyc3:
        log("All pure artworks cycled; starting fresh rotation cycle.")
        shown_ids = []

    staged_dir = Path(tempfile.mkdtemp(prefix="shaoou-daily-"))
    staged_files: list[Path] = []
    slides_meta: list[dict[str, Any]] = []
    new_shown: list[int] = []

    try:
        for idx, post in enumerate(selected, start=1):
            pid = int(post["id"])
            url = post.get("file_url") or post.get("large_file_url")
            raw_ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or ".jpg"
            raw_path = staged_dir / f"raw_{pid}{raw_ext}"
            out_name = f"0{idx}_daily_{pid}.jpg"
            out_path = staged_dir / out_name

            try:
                download_file(url, raw_path)
                with Image.open(raw_path) as im:
                    im = im.convert("RGB")
                    if im.width < 1400:
                        log(f"Skipping post #{pid}: downloaded width {im.width}px too small")
                        continue
                    if im.width > MAX_WIDTH:
                        new_h = int(round(im.height * (MAX_WIDTH / im.width)))
                        im = im.resize((MAX_WIDTH, new_h), Image.Resampling.LANCZOS)
                    glow, border = extract_accent_colors(im)
                    im.save(out_path, format="JPEG", quality=95, subsampling=0, optimize=True)
            except Exception as exc:
                log(f"Skipping post #{pid} due to download/process error: {exc}")
                continue

            artist_raw = (post.get("tag_string_artist") or "").strip().split(" ")[0]
            artist_clean = artist_raw.replace("_", " ") if artist_raw else "画师精选"
            mode_tag = post.get("_shaoou_mode") or "duo"
            role_label = "双人" if mode_tag == "duo" else ("少女单人" if mode_tag == "columbina" else "木偶单人")
            caption = f"「{role_label} · {artist_clean}」"

            staged_files.append(out_path)
            slides_meta.append(
                {
                    "file": out_name,
                    "caption": caption,
                    "position": "center 24%",
                    "glow": glow,
                    "border": border,
                    "sourceId": pid,
                }
            )
            new_shown.append(pid)
            log(f"Prepared {out_name} ({artist_clean}, score={post.get('score')}, border={border})")

        if len(staged_files) < 3:
            log("Fewer than 3 images succeeded; aborting swap to keep existing wallpapers safe.")
            return 1

        sync_slides_dir(PROJECT_SLIDES_DIR, staged_files, slides_meta)
        if LIVE_SLIDES_DIR.parent.exists():
            sync_slides_dir(LIVE_SLIDES_DIR, staged_files, slides_meta)
            log(f"Synced {len(staged_files)} fresh slides to live Antigravity folder (hot-reload triggered!).")
        else:
            log(f"Synced {len(staged_files)} fresh slides to project folder (live folder not present).")

        save_history(shown_ids + new_shown, slides_meta)
        log("=== Daily wallpaper refresh completed successfully ===")
        return 0
    finally:
        shutil.rmtree(staged_dir, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())

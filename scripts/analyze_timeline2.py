"""Analyze Docs/Timeline 2.mov shots, lighting/color stats, and generate a timestamped contact sheet."""

from __future__ import annotations

import json
import os
import re
import statistics
import subprocess

SOURCE_MOV = "Docs/Timeline 2.mov"
SHEET_DIR = "verification-artifacts/t2-sheet"
CONTACT_SHEET_PATH = "Docs/timeline2-contact-sheet.png"

SHOTS = [
    (1, 0, 539),
    (2, 540, 705),
    (3, 706, 841),
    (4, 842, 1131),
    (5, 1132, 1269),
    (6, 1270, 1436),
    (7, 1437, 1497),
    (8, 1498, 1660),
    (9, 1661, 1800),
    (10, 1801, 2280),
    (11, 2281, 2631),
    (12, 2632, 2966),
]


def build_contact_sheet() -> list[tuple[int, int]]:
    os.makedirs(SHEET_DIR, exist_ok=True)
    picks: list[tuple[int, int]] = []
    for s_num, a, b in SHOTS:
        if s_num == 1:
            f1, f2 = 0, 360
        else:
            f1 = a + min(15, max(0, (b - a) // 4))
            f2 = (a + b) // 2
        picks.append((s_num, f1))
        picks.append((s_num, f2))

    indices = [p[1] for p in picks]
    expr = "+".join(f"eq(n\\,{i})" for i in indices)

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            SOURCE_MOV,
            "-an",
            "-dn",
            "-vf",
            f"select={expr},scale=480:270",
            "-fps_mode",
            "passthrough",
            "-start_number",
            "0",
            f"{SHEET_DIR}/tile_%02d.png",
        ],
        check=True,
    )

    for i, (s_num, fr) in enumerate(picks):
        t = fr / 60.0
        inp = f"{SHEET_DIR}/tile_{i:02d}.png"
        out = f"{SHEET_DIR}/lbl_{i:02d}.png"
        label = f"Shot {s_num:02d}  |  f{fr:04d}  |  {t:05.2f}s"
        vf = (
            "drawbox=x=0:y=240:w=480:h=30:color=0x172239@0.88:t=fill,"
            f"drawtext=text='{label}':fontcolor=white:fontsize=15:x=12:y=247"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", inp, "-vf", vf, out],
            check=True,
        )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-start_number",
            "0",
            "-i",
            f"{SHEET_DIR}/lbl_%02d.png",
            "-vf",
            "tile=4x6:padding=8:margin=8:color=0x172239",
            CONTACT_SHEET_PATH,
        ],
        check=True,
    )
    return picks


def measure_signalstats() -> list[dict[str, object]]:
    res = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "info",
            "-i",
            SOURCE_MOV,
            "-an",
            "-dn",
            "-vf",
            "signalstats,metadata=mode=print",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )

    frames: list[dict[str, float]] = []
    cur: dict[str, float] = {}
    for line in res.stderr.splitlines():
        if "frame:" in line and "pts_time:" in line:
            if cur:
                frames.append(cur)
                cur = {}
        for key in ("YAVG", "YMIN", "YMAX", "SATAVG"):
            m = re.search(rf"lavfi\.signalstats\.{key}=([0-9.]+)", line)
            if m:
                cur[key] = float(m.group(1))
    if cur:
        frames.append(cur)

    shot_stats: list[dict[str, object]] = []
    for s_num, a, b in SHOTS:
        slice_frames = frames[a : b + 1]
        yavgs = [f["YAVG"] for f in slice_frames if "YAVG" in f]
        satavgs = [f["SATAVG"] for f in slice_frames if "SATAVG" in f]
        shot_stats.append(
            {
                "shot": s_num,
                "start_frame": a,
                "end_frame": b,
                "start_s": round(a / 60.0, 4),
                "end_s": round((b + 1) / 60.0, 4),
                "duration_s": round((b + 1 - a) / 60.0, 4),
                "yavg_mean": round(statistics.mean(yavgs), 1) if yavgs else None,
                "satavg_mean": round(statistics.mean(satavgs), 1) if satavgs else None,
            }
        )
    return shot_stats


def main() -> None:
    picks = build_contact_sheet()
    stats = measure_signalstats()
    out = {
        "contact_sheet": CONTACT_SHEET_PATH,
        "contact_sheet_bytes": os.path.getsize(CONTACT_SHEET_PATH),
        "picks": picks,
        "shot_stats": stats,
    }
    with open("verification-artifacts/t2-analysis.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()

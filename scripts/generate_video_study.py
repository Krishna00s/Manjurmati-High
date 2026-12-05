"""Generate controlled H.264, VP9, and AV1 video variants from Docs/Timeline 2.mov for scroll-seek feasibility study."""

from __future__ import annotations

import json
import os
import re
import shutil
import statistics
import subprocess
import time

SOURCE_MOV = "Docs/Timeline 2.mov"
OUT_ROOT = "verification-artifacts/video-study"
PNG_REF_DIR = "verification-artifacts/fidelity-study/png_ref"
SAMPLE_SOURCE_FRAMES = [0, 556, 1286, 2040, 2800]

COLOR_ARGS = [
    "-pix_fmt",
    "yuv420p",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    "-colorspace",
    "bt709",
]

VARIANTS = [
    {
        "id": "h264_60fps_gop025",
        "label": "H.264 60 FPS (0.25s GOP / 15f)",
        "codec": "H.264 High",
        "mime": 'video/mp4; codecs="avc1.640032"',
        "fps": 60,
        "stride": 1,
        "gopSeconds": 0.25,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 15 -keyint_min 15 -sc_threshold 0 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "15", "-keyint_min", "15", "-sc_threshold", "0", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_60fps_gop050",
        "label": "H.264 60 FPS (0.50s GOP / 30f)",
        "codec": "H.264 High",
        "mime": 'video/mp4; codecs="avc1.640032"',
        "fps": 60,
        "stride": 1,
        "gopSeconds": 0.50,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 30 -keyint_min 30 -sc_threshold 0 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_60fps_gop100",
        "label": "H.264 60 FPS (1.00s GOP / 60f)",
        "codec": "H.264 High",
        "mime": 'video/mp4; codecs="avc1.640032"',
        "fps": 60,
        "stride": 1,
        "gopSeconds": 1.00,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 60 -keyint_min 60 -sc_threshold 0 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "60", "-keyint_min", "60", "-sc_threshold", "0", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_60fps_allintra",
        "label": "H.264 60 FPS (All-Intra / 1f)",
        "codec": "H.264 All-Intra",
        "mime": 'video/mp4; codecs="avc1.640032"',
        "fps": 60,
        "stride": 1,
        "gopSeconds": 0.017,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 1 -keyint_min 1 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "1", "-keyint_min", "1", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_30fps_gop025",
        "label": "H.264 30 FPS (0.27s GOP / 8f)",
        "codec": "H.264 High",
        "mime": 'video/mp4; codecs="avc1.64002a"',
        "fps": 30,
        "stride": 2,
        "gopSeconds": 0.27,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 8 -keyint_min 8 -sc_threshold 0 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "8", "-keyint_min", "8", "-sc_threshold", "0", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_30fps_gop050",
        "label": "H.264 30 FPS (0.50s GOP / 15f)",
        "codec": "H.264 High",
        "mime": 'video/mp4; codecs="avc1.64002a"',
        "fps": 30,
        "stride": 2,
        "gopSeconds": 0.50,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 15 -keyint_min 15 -sc_threshold 0 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "15", "-keyint_min", "15", "-sc_threshold", "0", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_30fps_gop100",
        "label": "H.264 30 FPS (1.00s GOP / 30f)",
        "codec": "H.264 High",
        "mime": 'video/mp4; codecs="avc1.64002a"',
        "fps": 30,
        "stride": 2,
        "gopSeconds": 1.00,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 30 -keyint_min 30 -sc_threshold 0 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "h264_30fps_allintra",
        "label": "H.264 30 FPS (All-Intra / 1f)",
        "codec": "H.264 All-Intra",
        "mime": 'video/mp4; codecs="avc1.64002a"',
        "fps": 30,
        "stride": 2,
        "gopSeconds": 0.033,
        "ext": "mp4",
        "settings": "libx264 -preset medium -crf 12 -g 1 -keyint_min 1 -bf 0",
        "args": [
            "-c:v", "libx264", "-preset", "medium", "-profile:v", "high",
            "-crf", "12", "-g", "1", "-keyint_min", "1", "-bf", "0",
            "-movflags", "+faststart",
        ],
    },
    {
        "id": "vp9_60fps_gop050",
        "label": "VP9 60 FPS (0.50s GOP / 30f)",
        "codec": "VP9",
        "mime": 'video/webm; codecs="vp09.00.41.08"',
        "fps": 60,
        "stride": 1,
        "gopSeconds": 0.50,
        "ext": "webm",
        "settings": "libvpx-vp9 -crf 18 -b:v 0 -g 30 -keyint_min 30 -lag-in-frames 0 -row-mt 1 -tile-columns 2 -threads 8 -cpu-used 4",
        "args": [
            "-c:v", "libvpx-vp9", "-crf", "18", "-b:v", "0",
            "-g", "30", "-keyint_min", "30", "-lag-in-frames", "0", "-row-mt", "1", "-tile-columns", "2", "-threads", "8", "-cpu-used", "4",
        ],
    },
    {
        "id": "vp9_30fps_gop050",
        "label": "VP9 30 FPS (0.50s GOP / 15f)",
        "codec": "VP9",
        "mime": 'video/webm; codecs="vp09.00.40.08"',
        "fps": 30,
        "stride": 2,
        "gopSeconds": 0.50,
        "ext": "webm",
        "settings": "libvpx-vp9 -crf 18 -b:v 0 -g 15 -keyint_min 15 -lag-in-frames 0 -row-mt 1 -tile-columns 2 -threads 8 -cpu-used 5",
        "args": [
            "-c:v", "libvpx-vp9", "-crf", "18", "-b:v", "0",
            "-g", "15", "-keyint_min", "15", "-lag-in-frames", "0", "-row-mt", "1", "-tile-columns", "2", "-threads", "8", "-cpu-used", "5",
        ],
    },
    {
        "id": "av1_60fps_gop050",
        "label": "AV1 60 FPS (0.50s GOP / 30f)",
        "codec": "SVT-AV1",
        "mime": 'video/mp4; codecs="av01.0.08M.08"',
        "fps": 60,
        "stride": 1,
        "gopSeconds": 0.50,
        "ext": "mp4",
        "settings": "libsvtav1 -crf 12 -preset 8 -g 30 -svtav1-params scd=0",
        "args": [
            "-c:v", "libsvtav1", "-crf", "12", "-preset", "8", "-g", "30",
            "-svtav1-params", "scd=0", "-movflags", "+faststart",
        ],
    },
    {
        "id": "av1_30fps_gop050",
        "label": "AV1 30 FPS (0.50s GOP / 15f)",
        "codec": "SVT-AV1",
        "mime": 'video/mp4; codecs="av01.0.08M.08"',
        "fps": 30,
        "stride": 2,
        "gopSeconds": 0.50,
        "ext": "mp4",
        "settings": "libsvtav1 -crf 12 -preset 8 -g 15 -svtav1-params scd=0",
        "args": [
            "-c:v", "libsvtav1", "-crf", "12", "-preset", "8", "-g", "15",
            "-svtav1-params", "scd=0", "-movflags", "+faststart",
        ],
    },
]


def probe_video(path: str) -> dict[str, object]:
    # Single fast packet scan (avoids slow full-frame decoding via -count_frames)
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=codec_name,width,height,r_frame_rate,avg_frame_rate,color_space,color_transfer,color_primaries:packet=flags",
            "-of",
            "json",
            path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    data = json.loads(res.stdout)
    stream = data["streams"][0]
    packets = data.get("packets", [])
    keyframe_count = sum(1 for p in packets if "K" in str(p.get("flags", "")))
    return {
        **stream,
        "nb_read_frames": len(packets),
        "keyframe_count": keyframe_count,
    }


def measure_sample_fidelity(video_path: str, stride: int, fps: int) -> dict[str, object]:
    tmp_dir = os.path.abspath(os.path.join(OUT_ROOT, "_tmp_eval"))
    os.makedirs(tmp_dir, exist_ok=True)
    ssims = []
    psnrs = []
    for pos, src_idx in enumerate(SAMPLE_SOURCE_FRAMES):
        target_out_idx = src_idx // stride
        ts = target_out_idx / fps
        fast_ss = max(0.0, ts - 1.0)
        acc_ss = max(0.0, ts - fast_ss)
        cand = os.path.join(tmp_dir, f"frame_{pos:02d}.png")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-ss",
                f"{fast_ss:.6f}",
                "-i",
                video_path,
                "-ss",
                f"{acc_ss:.6f}",
                "-frames:v",
                "1",
                "-vf",
                "scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int",
                "-c:v",
                "png",
                "-pix_fmt",
                "rgb24",
                "-update",
                "1",
                cand,
            ],
            check=True,
        )
        ref = os.path.join(PNG_REF_DIR, f"frame_{src_idx:06d}.png")
        res = subprocess.run(
            ["ffmpeg", "-v", "info", "-i", cand, "-i", ref, "-lavfi", "[0:v][1:v]ssim;[0:v][1:v]psnr", "-f", "null", "-"],
            capture_output=True,
            text=True,
            check=True,
        )
        m_s = re.search(r"All:([0-9.]+)", res.stderr)
        m_p = re.search(r"average:([0-9.]+)", res.stderr)
        if m_s:
            ssims.append(float(m_s.group(1)))
        if m_p:
            psnrs.append(float(m_p.group(1)))
    shutil.rmtree(tmp_dir, ignore_errors=True)
    return {
        "sampleSsim": round(statistics.mean(ssims), 6) if ssims else None,
        "samplePsnr": round(statistics.mean(psnrs), 2) if psnrs else None,
    }


def main() -> None:
    os.makedirs(OUT_ROOT, exist_ok=True)
    # Remove only incomplete partial files after interruption; reuse all completed files
    for partial in ("vp9_30fps_gop050.webm", "av1_60fps_gop050.mp4", "av1_30fps_gop050.mp4"):
        pp = os.path.join(OUT_ROOT, partial)
        if os.path.exists(pp):
            os.remove(pp)

    results = []
    for v in VARIANTS:
        out_path = os.path.join(OUT_ROOT, f"{v['id']}.{v['ext']}")
        meta_path = os.path.join(OUT_ROOT, f"{v['id']}.meta.json")
        if os.path.isfile(meta_path) and os.path.isfile(out_path):
            with open(meta_path, "r", encoding="utf-8") as mf:
                entry = json.load(mf)
            results.append(entry)
            print(f"Loaded cached {v['id']} -> {entry['sizeMB']} MB", flush=True)
            continue

        if os.path.isfile(out_path) and os.path.getsize(out_path) > 10_000_000:
            encode_sec = 0.0
            print(f"Probing existing {v['id']}...", flush=True)
        else:
            cmd = ["ffmpeg", "-y", "-v", "error", "-i", SOURCE_MOV, "-an", "-dn"]
            if v["stride"] == 2:
                cmd += ["-vf", "framestep=2"]
            cmd += v["args"] + COLOR_ARGS + [out_path]

            t0 = time.time()
            print(f"Encoding {v['id']}...", flush=True)
            subprocess.run(cmd, check=True)
            encode_sec = round(time.time() - t0, 2)

        size_bytes = os.path.getsize(out_path)
        probe = probe_video(out_path)
        expected_frames = 2967 if v["fps"] == 60 else 1484
        if int(probe["nb_read_frames"]) != expected_frames:
            raise RuntimeError(f"{v['id']}: frame count {probe['nb_read_frames']} != {expected_frames}")
        fidelity = measure_sample_fidelity(out_path, v["stride"], v["fps"])

        entry = {
            "id": v["id"],
            "label": v["label"],
            "codec": v["codec"],
            "mime": v["mime"],
            "fps": v["fps"],
            "stride": v["stride"],
            "gopSeconds": v["gopSeconds"],
            "ext": v["ext"],
            "settings": v["settings"],
            "encodeSeconds": encode_sec,
            "sizeBytes": size_bytes,
            "sizeMB": round(size_bytes / 1e6, 2),
            "sizeMiB": round(size_bytes / (1024 * 1024), 2),
            "avgMbps": round((size_bytes * 8) / (49.45 * 1e6), 2),
            "frameCount": int(probe["nb_read_frames"]),
            "keyframeCount": int(probe["keyframe_count"]),
            "colorSpace": probe.get("color_space"),
            "sampleSsim": fidelity["sampleSsim"],
            "samplePsnr": fidelity["samplePsnr"],
        }
        with open(meta_path, "w", encoding="utf-8") as mf:
            json.dump(entry, mf, indent=2)
        results.append(entry)
        print(f"  -> {entry['sizeMB']} MB, {entry['keyframeCount']} keyframes, SSIM={entry['sampleSsim']} PSNR={entry['samplePsnr']} dB ({encode_sec}s)", flush=True)

    manifest_path = os.path.join(OUT_ROOT, "video-manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as mf:
        json.dump({"sourceDuration": 49.45, "sourceFrames": 2967, "variants": results}, mf, indent=2)
    print("Video study dataset complete!")


if __name__ == "__main__":
    main()

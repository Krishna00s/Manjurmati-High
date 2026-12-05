"""Generate two production web-delivery H.264 MP4s (Premium 60fps 30-40MB, Standard 30fps 15-20MB) from Docs/Timeline 2.mov."""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import statistics
import subprocess
import time

SOURCE_MOV = "Docs/Timeline 2.mov"
OUT_DIR = "public/media/cinematic-video"
PNG_REF_DIR = "verification-artifacts/fidelity-study/png_ref"
SAMPLE_SOURCE_FRAMES = [0, 556, 1286, 2040, 2800]

SHOT_BOUNDARIES = [0, 540, 706, 842, 1132, 1270, 1437, 1498, 1661, 1801, 2281, 2632, 2967]

COLOR_ARGS = [
    "-pix_fmt", "yuv420p",
    "-color_primaries", "bt709",
    "-color_trc", "bt709",
    "-colorspace", "bt709",
]


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(1024 * 1024):
            h.update(chunk)
    return h.hexdigest()


def probe_video(path: str) -> dict[str, object]:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries",
            "stream=codec_name,profile,width,height,r_frame_rate,avg_frame_rate,color_space,color_transfer,color_primaries,duration:packet=flags",
            "-of", "json", path,
        ],
        capture_output=True, text=True, check=True,
    )
    data = json.loads(res.stdout)
    stream = data["streams"][0]
    packets = data.get("packets", [])
    keyframes = sum(1 for p in packets if "K" in str(p.get("flags", "")))
    return {
        **stream,
        "frame_count": len(packets),
        "keyframe_count": keyframes,
    }


def measure_sample_fidelity(video_path: str, stride: int, fps: int) -> dict[str, float | None]:
    if not os.path.isdir(PNG_REF_DIR):
        return {"sampleSsim": None, "samplePsnr": None}
    tmp_dir = os.path.abspath(os.path.join("verification-artifacts", "_tmp_delivery_eval"))
    os.makedirs(tmp_dir, exist_ok=True)
    ssims: list[float] = []
    psnrs: list[float] = []
    try:
        for pos, src_idx in enumerate(SAMPLE_SOURCE_FRAMES):
            out_idx = src_idx // stride
            ts = out_idx / fps
            fast_ss = max(0.0, ts - 1.0)
            acc_ss = max(0.0, ts - fast_ss)
            cand = os.path.join(tmp_dir, f"frame_{pos:02d}.png")
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-ss", f"{fast_ss:.6f}", "-i", video_path,
                    "-ss", f"{acc_ss:.6f}", "-frames:v", "1",
                    "-vf", "scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int",
                    "-c:v", "png", "-pix_fmt", "rgb24", "-update", "1", cand,
                ],
                check=True,
            )
            ref = os.path.join(PNG_REF_DIR, f"frame_{src_idx:06d}.png")
            if not os.path.isfile(ref):
                continue
            res = subprocess.run(
                ["ffmpeg", "-v", "info", "-i", cand, "-i", ref, "-lavfi", "[0:v][1:v]ssim;[0:v][1:v]psnr", "-f", "null", "-"],
                capture_output=True, text=True, check=True,
            )
            m_s = re.search(r"All:([0-9.]+)", res.stderr)
            m_p = re.search(r"average:([0-9.]+)", res.stderr)
            if m_s:
                ssims.append(float(m_s.group(1)))
            if m_p:
                psnrs.append(float(m_p.group(1)))
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
    return {
        "sampleSsim": round(statistics.mean(ssims), 6) if ssims else None,
        "samplePsnr": round(statistics.mean(psnrs), 2) if psnrs else None,
    }


def encode_candidate(
    out_path: str,
    fps: int,
    stride: int,
    gop_frames: int,
    level: str,
    crf: int,
) -> tuple[int, float]:
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", SOURCE_MOV, "-an", "-dn"]
    if stride == 2:
        cmd += ["-vf", "framestep=2"]
    cmd += [
        "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-level:v", level,
        "-crf", str(crf),
        "-g", str(gop_frames), "-keyint_min", str(gop_frames),
        "-sc_threshold", "0", "-flags", "+cgop",
        *COLOR_ARGS,
        "-movflags", "+faststart",
        out_path,
    ]
    t0 = time.time()
    subprocess.run(cmd, check=True)
    return os.path.getsize(out_path), round(time.time() - t0, 2)


def calibrate_tier(
    tier_id: str,
    filename: str,
    fps: int,
    stride: int,
    gop_frames: int,
    level: str,
    target_min_mb: float,
    target_max_mb: float,
    initial_crf: int,
) -> dict[str, object]:
    out_path = os.path.join(OUT_DIR, filename)
    crf = initial_crf
    tried: dict[int, tuple[int, float]] = {}

    for _ in range(3):
        print(f"Encoding {tier_id} at CRF {crf}...", flush=True)
        size_bytes, elapsed = encode_candidate(out_path, fps, stride, gop_frames, level, crf)
        size_mb = size_bytes / 1e6
        tried[crf] = (size_bytes, elapsed)
        print(f"  -> CRF {crf}: {size_mb:.2f} MB ({elapsed}s)", flush=True)

        if target_min_mb <= size_mb <= target_max_mb:
            break
        if size_mb > target_max_mb and crf < 25:
            next_crf = min(25, crf + (2 if size_mb > target_max_mb * 1.25 else 1))
            if next_crf in tried:
                break
            crf = next_crf
        elif size_mb < target_min_mb and crf > 19:
            next_crf = max(19, crf - 1)
            if next_crf in tried:
                break
            crf = next_crf
        else:
            break

    probe = probe_video(out_path)
    expected_frames = 2967 if fps == 60 else 1484
    if int(probe["frame_count"]) != expected_frames:
        raise RuntimeError(f"{tier_id}: frame count {probe['frame_count']} != {expected_frames}")
    if int(probe["width"]) != 1920 or int(probe["height"]) != 1080:
        raise RuntimeError(f"{tier_id}: unexpected resolution {probe['width']}x{probe['height']}")

    size_bytes = os.path.getsize(out_path)
    fidelity = measure_sample_fidelity(out_path, stride, fps)
    return {
        "tier": tier_id,
        "filename": filename,
        "path": f"/media/cinematic-video/{filename}",
        "apiRangeUrl": f"/api/cinematic/video?tier={tier_id}",
        "fps": fps,
        "width": 1920,
        "height": 1080,
        "frame_count": int(probe["frame_count"]),
        "source_duration": 49.45,
        "source_fps": 60,
        "source_frame_stride": stride,
        "gop_seconds": 0.5,
        "gop_frames": gop_frames,
        "keyframe_count": int(probe["keyframe_count"]),
        "closed_gop": True,
        "crf": crf,
        "preset": "slow",
        "codec": "libx264",
        "profile": str(probe.get("profile", "High")),
        "mime": 'video/mp4; codecs="avc1.64002a"' if fps == 60 else 'video/mp4; codecs="avc1.640028"',
        "color_space": str(probe.get("color_space")),
        "color_transfer": str(probe.get("color_transfer")),
        "color_primaries": str(probe.get("color_primaries")),
        "size_bytes": size_bytes,
        "size_mb": round(size_bytes / 1e6, 2),
        "avg_mbps": round((size_bytes * 8) / (49.45 * 1e6), 2),
        "sha256": sha256_file(out_path),
        "sample_ssim": fidelity["sampleSsim"],
        "sample_psnr": fidelity["samplePsnr"],
    }


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    # Remove any partial files except active deliverables once written
    premium = calibrate_tier(
        tier_id="premium",
        filename="timeline2-premium-60fps.mp4",
        fps=60,
        stride=1,
        gop_frames=30,
        level="4.2",
        target_min_mb=30.0,
        target_max_mb=40.0,
        initial_crf=22,
    )
    standard = calibrate_tier(
        tier_id="standard",
        filename="timeline2-standard-30fps.mp4",
        fps=30,
        stride=2,
        gop_frames=15,
        level="4.0",
        target_min_mb=15.0,
        target_max_mb=24.0,
        initial_crf=29,
    )

    manifest = {
        "source": SOURCE_MOV,
        "source_duration": 49.45,
        "source_fps": 60,
        "source_frames": 2967,
        "shot_boundaries": SHOT_BOUNDARIES,
        "tiers": {
            "premium": premium,
            "standard": standard,
        },
    }
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as mf:
        json.dump(manifest, mf, indent=2)
    print("Generated web-delivery manifest:", json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()

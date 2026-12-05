"""Generate validated 1080p/60fps (~400 MB) and 1080p/30fps (~300 MB) WebP sequences from Docs/Timeline 2.mov."""

from __future__ import annotations

import concurrent.futures
import json
import os
import shutil
import statistics
import struct
import subprocess
import time
import zipfile

SOURCE_MOV = "Docs/Timeline 2.mov"
BUILD_ROOT = "verification-artifacts/timeline2-revised-build"
SOURCE_DURATION = 49.45
SOURCE_FPS = 60
TOTAL_SOURCE_FRAMES = 2967


def parse_webp_dimensions(data: bytes) -> tuple[int, int] | None:
    if len(data) < 30 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        return None
    chunk = data[12:16]
    if chunk == b"VP8 " and data[23:26] == b"\x9d\x01\x2a":
        w, h = struct.unpack("<HH", data[26:30])
        return (w & 0x3FFF, h & 0x3FFF)
    if chunk == b"VP8L" and data[20] == 0x2F:
        bits = struct.unpack("<I", data[21:25])[0]
        return ((bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1)
    if chunk == b"VP8X":
        w = int.from_bytes(data[24:27], "little") + 1
        h = int.from_bytes(data[27:30], "little") + 1
        return (w, h)
    return None


def encode_chunk(
    out_dir: str,
    stride: int,
    start_out: int,
    end_out: int,
    quality: int,
    preset: str = "default",
    compression_level: int = 6,
) -> None:
    start_src = start_out * stride
    end_src = end_out * stride
    if stride == 1:
        select_expr = f"between(n\\,{start_src}\\,{end_src})"
    else:
        select_expr = f"not(mod(n\\,{stride}))*between(n\\,{start_src}\\,{end_src})"

    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        SOURCE_MOV,
        "-an",
        "-dn",
        "-vf",
        f"select={select_expr}",
        "-fps_mode",
        "passthrough",
        "-c:v",
        "libwebp",
        "-f",
        "image2",
        "-start_number",
        str(start_out),
        "-preset",
        preset,
        "-q:v",
        str(quality),
        "-compression_level",
        str(compression_level),
        "-pix_fmt",
        "yuv420p",
        os.path.join(out_dir, "frame_%06d.webp"),
    ]
    subprocess.run(cmd, check=True)


def run_sequence(
    label: str,
    fps: int,
    stride: int,
    frame_count: int,
    quality: int,
    zip_path: str,
    workers: int = 8,
) -> dict[str, object]:
    seq_dir = os.path.join(BUILD_ROOT, label)
    frames_dir = os.path.join(seq_dir, "frames")
    if os.path.isdir(seq_dir):
        shutil.rmtree(seq_dir)
    os.makedirs(frames_dir, exist_ok=True)

    # Verify exact source-frame mapping invariants before extracting.
    expected_last_source = (frame_count - 1) * stride
    if expected_last_source >= TOTAL_SOURCE_FRAMES or (
        stride == 2 and expected_last_source != TOTAL_SOURCE_FRAMES - 1
    ):
        raise ValueError(
            f"Invalid mapping for {label}: count={frame_count}, stride={stride}, last_src={expected_last_source}"
        )

    chunk_size = (frame_count + workers - 1) // workers
    ranges = []
    for i in range(workers):
        s = i * chunk_size
        e = min(frame_count - 1, (i + 1) * chunk_size - 1)
        if s <= e:
            ranges.append((s, e))

    t0 = time.time()
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [
            pool.submit(encode_chunk, frames_dir, stride, s, e, quality)
            for s, e in ranges
        ]
        for fut in concurrent.futures.as_completed(futures):
            fut.result()
    encode_sec = time.time() - t0

    manifest = {
        "fps": fps,
        "width": 1920,
        "height": 1080,
        "frame_count": frame_count,
        "source_duration": SOURCE_DURATION,
        "source_fps": SOURCE_FPS,
        "source_frame_stride": stride,
        "first_index": 0,
        "pattern": "frames/frame_%06d.webp",
    }
    manifest_path = os.path.join(seq_dir, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as mf:
        json.dump(manifest, mf)

    # Validate every extracted frame
    actual_files = sorted(os.listdir(frames_dir))
    expected_files = [f"frame_{i:06d}.webp" for i in range(frame_count)]
    if actual_files != expected_files:
        raise RuntimeError(
            f"{label}: frame list mismatch (actual={len(actual_files)}, expected={len(expected_files)})"
        )

    sizes: list[int] = []
    for fname in expected_files:
        fpath = os.path.join(frames_dir, fname)
        sz = os.path.getsize(fpath)
        if sz <= 0:
            raise RuntimeError(f"{label}: empty frame {fname}")
        with open(fpath, "rb") as fp:
            dims = parse_webp_dimensions(fp.read(64))
        if dims != (1920, 1080):
            raise RuntimeError(f"{label}: bad dimensions for {fname}: {dims}")
        sizes.append(sz)

    # Package ZIP
    if os.path.exists(zip_path):
        os.remove(zip_path)
    with zipfile.ZipFile(zip_path, "w") as zf:
        zf.write(manifest_path, arcname="manifest.json", compress_type=zipfile.ZIP_DEFLATED)
        for fname in expected_files:
            zf.write(
                os.path.join(frames_dir, fname),
                arcname=f"frames/{fname}",
                compress_type=zipfile.ZIP_STORED,
            )

    # Validate packaged ZIP CRC, safe paths, manifest, and entry count
    with zipfile.ZipFile(zip_path, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise RuntimeError(f"{zip_path}: CRC error at {bad}")
        entries = zf.namelist()
        if len(entries) != frame_count + 1:
            raise RuntimeError(
                f"{zip_path}: unexpected entry count {len(entries)} != {frame_count + 1}"
            )
        for name in entries:
            norm = os.path.normpath(name)
            if os.path.isabs(norm) or norm.startswith("..") or ":" in name:
                raise RuntimeError(f"{zip_path}: unsafe entry path {name}")
        zip_manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
        if zip_manifest != manifest:
            raise RuntimeError(f"{zip_path}: manifest mismatch inside ZIP")

    zip_bytes = os.path.getsize(zip_path)
    total_webp_bytes = sum(sizes)
    sizes_sorted = sorted(sizes)
    return {
        "label": label,
        "source_mov": SOURCE_MOV,
        "fps": fps,
        "stride": stride,
        "frame_count": frame_count,
        "last_source_frame": expected_last_source,
        "quality": quality,
        "preset": "default",
        "compression_level": 6,
        "pix_fmt": "yuv420p",
        "encode_seconds": round(encode_sec, 2),
        "webp_total_bytes": total_webp_bytes,
        "webp_total_mb_decimal": round(total_webp_bytes / 1e6, 2),
        "frame_min_bytes": min(sizes),
        "frame_p50_bytes": round(statistics.median(sizes), 1),
        "frame_p95_bytes": sizes_sorted[min(len(sizes_sorted) - 1, int(len(sizes_sorted) * 0.95))],
        "frame_max_bytes": max(sizes),
        "frame_avg_bytes": round(statistics.mean(sizes), 1),
        "zip_path": zip_path,
        "zip_bytes": zip_bytes,
        "zip_mb_decimal": round(zip_bytes / 1e6, 2),
        "zip_mib": round(zip_bytes / (1024 * 1024), 2),
        "crc_valid": True,
        "dimensions_verified": "1920x1080",
        "manifest": manifest,
    }


def main() -> None:
    if os.path.isdir(BUILD_ROOT):
        shutil.rmtree(BUILD_ROOT)
    os.makedirs(BUILD_ROOT, exist_ok=True)
    results = [
        run_sequence(
            label="1080p-60fps",
            fps=60,
            stride=1,
            frame_count=2967,
            quality=63,
            zip_path="Docs/timeline1-revised-1080p-60fps.zip",
            workers=8,
        ),
        run_sequence(
            label="1080p-30fps",
            fps=30,
            stride=2,
            frame_count=1484,
            quality=81,
            zip_path="Docs/timeline1-revised-1080p-30fps.zip",
            workers=8,
        ),
    ]
    summary_path = os.path.join(BUILD_ROOT, "generation-summary.json")
    with open(summary_path, "w", encoding="utf-8") as sf:
        json.dump(results, sf, indent=2)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()

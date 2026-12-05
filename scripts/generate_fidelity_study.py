"""Generate controlled 25-frame x 14-variant fidelity comparison dataset from Docs/Timeline 2.mov."""

from __future__ import annotations

import concurrent.futures
import json
import os
import re
import shutil
import statistics
import subprocess
from PIL import Image

SOURCE_MOV = "Docs/Timeline 2.mov"
OUT_ROOT = "verification-artifacts/fidelity-study"

# 25 even source-frame indices spanning all 12 shots and all 8 visual challenge categories
FRAMES = [
    {"index": 0, "shot": 1, "category": "Gate signage, foliage, motorcycles"},
    {"index": 180, "shot": 1, "category": "Gate ironwork & masonry approach"},
    {"index": 360, "shot": 1, "category": "Gate parting & courtyard depth"},
    {"index": 556, "shot": 2, "category": "Achievement board typography & portraits"},
    {"index": 650, "shot": 2, "category": "Achievement board & exterior edge"},
    {"index": 722, "shot": 3, "category": "Dark shaded corridor & floor reflections"},
    {"index": 790, "shot": 3, "category": "Corridor window grille & sunlit pillars"},
    {"index": 858, "shot": 4, "category": "Circular iron grille & interior plaster"},
    {"index": 986, "shot": 4, "category": "Exterior foliage & brick masonry pan"},
    {"index": 1148, "shot": 5, "category": "ATL black-and-gold plaque fine text"},
    {"index": 1200, "shot": 5, "category": "ATL plaque & textured white wall"},
    {"index": 1286, "shot": 6, "category": "Dark interior water irrigation model"},
    {"index": 1360, "shot": 6, "category": "Solar bridge & miniature road textures"},
    {"index": 1452, "shot": 7, "category": "Robotic arm cables & blue workbench"},
    {"index": 1480, "shot": 7, "category": "Sensor rover electronics & breadboard"},
    {"index": 1514, "shot": 8, "category": "Lab wide curtains, charts & ceiling"},
    {"index": 1580, "shot": 8, "category": "Lab wide projector & telescope"},
    {"index": 1676, "shot": 9, "category": "Telescope tripod & instrument boxes"},
    {"index": 1750, "shot": 9, "category": "Wooden geometric solids & sage wall"},
    {"index": 1816, "shot": 10, "category": "Student assembly & upper balcony"},
    {"index": 2040, "shot": 10, "category": "Dense foliage tree & student rows"},
    {"index": 2296, "shot": 11, "category": "Bright exterior terrace & diamond grille"},
    {"index": 2456, "shot": 11, "category": "Terrace stairwell, awning & palm canopy"},
    {"index": 2648, "shot": 12, "category": "Campus walkway, foliage & classroom facade"},
    {"index": 2800, "shot": 12, "category": "Walkway palm fronds & distant gate"},
]

VARIANTS = [
    {"id": "png_ref", "label": "Lossless PNG Reference", "ext": "png", "settings": "bt709 rgb24 lossless PNG"},
    {"id": "webp_q63_existing", "label": "Existing WebP q63 (60fps)", "ext": "webp", "settings": "Existing 60fps: libwebp default -q:v 63 yuv420p"},
    {"id": "webp_q81_existing", "label": "Existing WebP q81 (30fps)", "ext": "webp", "settings": "Existing 30fps: libwebp default -q:v 81 yuv420p"},
    {"id": "webp_q85", "label": "WebP q85", "ext": "webp", "settings": "libwebp default -q:v 85 -compression_level 6 (bt709 RGB)"},
    {"id": "webp_q90", "label": "WebP q90", "ext": "webp", "settings": "libwebp default -q:v 90 -compression_level 6 (bt709 RGB)"},
    {"id": "webp_q95", "label": "WebP q95", "ext": "webp", "settings": "libwebp default -q:v 95 -compression_level 6 (bt709 RGB)"},
    {"id": "webp_q100", "label": "WebP q100", "ext": "webp", "settings": "libwebp default -q:v 100 -compression_level 6 (bt709 RGB)"},
    {"id": "webp_lossless", "label": "Lossless WebP", "ext": "webp", "settings": "libwebp -lossless 1 -compression_level 6 (bt709 RGB)"},
    {"id": "jpeg_q85", "label": "JPEG Q85", "ext": "jpg", "settings": "libjpeg-turbo Q85 4:2:0 optimize (bt709 RGB)"},
    {"id": "jpeg_q92", "label": "JPEG Q92", "ext": "jpg", "settings": "libjpeg-turbo Q92 4:2:0 optimize (bt709 RGB)"},
    {"id": "jpeg_q95", "label": "JPEG Q95", "ext": "jpg", "settings": "libjpeg-turbo Q95 4:2:0 optimize (bt709 RGB)"},
    {"id": "jpeg_q98", "label": "JPEG Q98", "ext": "jpg", "settings": "libjpeg-turbo Q98 4:2:0 optimize (bt709 RGB)"},
    {"id": "avif_crf16", "label": "AVIF CRF 16", "ext": "avif", "settings": "libaom-av1 still-picture crf 16 cpu-used 6 bt709"},
    {"id": "avif_crf22", "label": "AVIF CRF 22", "ext": "avif", "settings": "libaom-av1 still-picture crf 22 cpu-used 6 bt709"},
]


def extract_png_references() -> None:
    ref_dir = os.path.join(OUT_ROOT, "png_ref")
    os.makedirs(ref_dir, exist_ok=True)
    indices = [f["index"] for f in FRAMES]
    expr = "+".join(f"eq(n\\,{i})" for i in indices)
    tmp_pat = os.path.join(ref_dir, "seq_%02d.png")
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
            f"select={expr},scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int",
            "-fps_mode",
            "passthrough",
            "-start_number",
            "0",
            "-c:v",
            "png",
            "-pix_fmt",
            "rgb24",
            tmp_pat,
        ],
        check=True,
    )
    for pos, idx in enumerate(indices):
        os.replace(
            os.path.join(ref_dir, f"seq_{pos:02d}.png"),
            os.path.join(ref_dir, f"frame_{idx:06d}.png"),
        )


def encode_frame_variants(frame_idx: int) -> None:
    ref_path = os.path.join(OUT_ROOT, "png_ref", f"frame_{frame_idx:06d}.png")

    # Copy existing q63 and q81 frames untouched
    shutil.copy2(
        f"public/media/cinematic/1080p-60fps/frames/frame_{frame_idx:06d}.webp",
        os.path.join(OUT_ROOT, "webp_q63_existing", f"frame_{frame_idx:06d}.webp"),
    )
    shutil.copy2(
        f"public/media/cinematic/1080p-30fps/frames/frame_{frame_idx // 2:06d}.webp",
        os.path.join(OUT_ROOT, "webp_q81_existing", f"frame_{frame_idx:06d}.webp"),
    )

    # WebP variants from bt709-accurate PNG reference
    for vid, q_args in [
        ("webp_q85", ["-preset", "default", "-q:v", "85", "-compression_level", "6"]),
        ("webp_q90", ["-preset", "default", "-q:v", "90", "-compression_level", "6"]),
        ("webp_q95", ["-preset", "default", "-q:v", "95", "-compression_level", "6"]),
        ("webp_q100", ["-preset", "default", "-q:v", "100", "-compression_level", "6"]),
        ("webp_lossless", ["-lossless", "1", "-compression_level", "6"]),
    ]:
        out_p = os.path.join(OUT_ROOT, vid, f"frame_{frame_idx:06d}.webp")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", ref_path, "-c:v", "libwebp", *q_args, out_p],
            check=True,
        )

    # High-quality JPEG variants via Pillow (libjpeg-turbo)
    with Image.open(ref_path) as im:
        for vid, q in [("jpeg_q85", 85), ("jpeg_q92", 92), ("jpeg_q95", 95), ("jpeg_q98", 98)]:
            out_p = os.path.join(OUT_ROOT, vid, f"frame_{frame_idx:06d}.jpg")
            im.save(out_p, format="JPEG", quality=q, optimize=True)


def encode_avif_batch(crf: int, vid: str) -> None:
    out_dir = os.path.join(OUT_ROOT, vid)
    os.makedirs(out_dir, exist_ok=True)
    indices = [f["index"] for f in FRAMES]

    def one(idx: int) -> None:
        ref_path = os.path.join(OUT_ROOT, "png_ref", f"frame_{idx:06d}.png")
        out_p = os.path.join(out_dir, f"frame_{idx:06d}.avif")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                ref_path,
                "-vf",
                "scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int",
                "-c:v",
                "libaom-av1",
                "-still-picture",
                "1",
                "-crf",
                str(crf),
                "-cpu-used",
                "6",
                "-pix_fmt",
                "yuv420p",
                "-color_primaries",
                "bt709",
                "-color_trc",
                "bt709",
                "-colorspace",
                "bt709",
                "-f",
                "avif",
                out_p,
            ],
            check=True,
        )

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(one, indices))


def measure_variant_frame(vid: str, ext: str, frame_idx: int) -> dict[str, object]:
    ref_path = os.path.join(OUT_ROOT, "png_ref", f"frame_{frame_idx:06d}.png")
    cand_path = os.path.join(OUT_ROOT, vid, f"frame_{frame_idx:06d}.{ext}")
    size_bytes = os.path.getsize(cand_path)

    if vid == "png_ref":
        return {"index": frame_idx, "bytes": size_bytes, "ssim": 1.0, "psnr": None}

    res = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "info",
            "-i",
            cand_path,
            "-i",
            ref_path,
            "-lavfi",
            "[0:v][1:v]ssim;[0:v][1:v]psnr",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m_ssim = re.search(r"All:([0-9.]+)", res.stderr)
    m_psnr = re.search(r"average:([0-9.]+|inf)", res.stderr)
    ssim_val = float(m_ssim.group(1)) if m_ssim else None
    psnr_raw = m_psnr.group(1) if m_psnr else None
    psnr_val = None if (psnr_raw in (None, "inf")) else float(psnr_raw)
    return {
        "index": frame_idx,
        "bytes": size_bytes,
        "ssim": ssim_val,
        "psnr": psnr_val,
        "lossless_exact": psnr_raw == "inf",
    }


def main() -> None:
    if os.path.isdir(OUT_ROOT):
        shutil.rmtree(OUT_ROOT)
    for v in VARIANTS:
        os.makedirs(os.path.join(OUT_ROOT, v["id"]), exist_ok=True)

    print("1/4 Extracting 25 PNG references...")
    extract_png_references()

    print("2/4 Encoding WebP and JPEG variants across 8 workers...")
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(encode_frame_variants, [f["index"] for f in FRAMES]))

    print("3/4 Encoding AVIF CRF 16 and CRF 22 across 8 workers...")
    encode_avif_batch(16, "avif_crf16")
    encode_avif_batch(22, "avif_crf22")

    print("4/4 Measuring SSIM, PSNR, and byte distributions...")
    variant_summaries = []
    for v in VARIANTS:
        vid, ext = v["id"], v["ext"]
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            per_frame = list(
                pool.map(lambda idx: measure_variant_frame(vid, ext, idx), [f["index"] for f in FRAMES])
            )
        sizes = sorted(m["bytes"] for m in per_frame)
        ssims = [m["ssim"] for m in per_frame if m["ssim"] is not None]
        psnrs = [m["psnr"] for m in per_frame if m["psnr"] is not None]
        avg_bytes = statistics.mean(sizes)
        p95_bytes = sizes[min(len(sizes) - 1, int(len(sizes) * 0.95))]
        variant_summaries.append(
            {
                **v,
                "minBytes": min(sizes),
                "avgBytes": round(avg_bytes, 1),
                "p95Bytes": p95_bytes,
                "maxBytes": max(sizes),
                "est60fpsMB": round((avg_bytes * 2967) / 1e6, 1),
                "est30fpsMB": round((avg_bytes * 1484) / 1e6, 1),
                "avgSsim": round(statistics.mean(ssims), 6) if ssims else 1.0,
                "avgPsnr": round(statistics.mean(psnrs), 2) if psnrs else None,
                "perFrame": {str(m["index"]): m for m in per_frame},
            }
        )

    manifest = {"frames": FRAMES, "variants": variant_summaries}
    with open(os.path.join(OUT_ROOT, "study-manifest.json"), "w", encoding="utf-8") as mf:
        json.dump(manifest, mf, indent=2)
    print("Fidelity study dataset generated successfully!")


if __name__ == "__main__":
    main()

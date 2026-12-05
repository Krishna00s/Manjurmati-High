"""Validate and safely extract Manjurmati High School Timeline 2 cinematic frame archives."""

from __future__ import annotations

import json
import os
import shutil
import struct
import zipfile
from dataclasses import dataclass


@dataclass(frozen=True)
class ArchiveSpec:
    zip_path: str
    out_dir: str
    expected_fps: int
    expected_width: int
    expected_height: int
    expected_count: int
    expected_stride: int
    expected_duration: float
    max_decimal_mb: int


SPECS = [
    ArchiveSpec(
        zip_path="Docs/timeline2-1080p-60fps.zip",
        out_dir="public/media/cinematic/1080p-60fps",
        expected_fps=60,
        expected_width=1920,
        expected_height=1080,
        expected_count=2967,
        expected_stride=1,
        expected_duration=49.45,
        max_decimal_mb=420,
    ),
    ArchiveSpec(
        zip_path="Docs/timeline2-1080p-30fps.zip",
        out_dir="public/media/cinematic/1080p-30fps",
        expected_fps=30,
        expected_width=1920,
        expected_height=1080,
        expected_count=1484,
        expected_stride=2,
        expected_duration=49.45,
        max_decimal_mb=320,
    ),
]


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


def validate_and_extract(spec: ArchiveSpec, extract: bool = True) -> dict[str, object]:
    if not os.path.isfile(spec.zip_path):
        raise FileNotFoundError(f"Missing archive: {spec.zip_path}")

    zip_bytes = os.path.getsize(spec.zip_path)
    if zip_bytes > spec.max_decimal_mb * 1_000_000:
        raise ValueError(
            f"{spec.zip_path} exceeds {spec.max_decimal_mb} MB decimal limit ({zip_bytes} bytes)"
        )

    with zipfile.ZipFile(spec.zip_path, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise ValueError(f"CRC failure in {spec.zip_path}: {bad}")

        for info in zf.infolist():
            norm = os.path.normpath(info.filename)
            if os.path.isabs(norm) or norm.startswith("..") or ":" in info.filename:
                raise ValueError(f"Unsafe archive entry path: {info.filename}")

        manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
        if (
            manifest.get("fps") != spec.expected_fps
            or manifest.get("width") != spec.expected_width
            or manifest.get("height") != spec.expected_height
            or manifest.get("frame_count") != spec.expected_count
            or manifest.get("source_frame_stride") != spec.expected_stride
            or abs(float(manifest.get("source_duration", 0)) - spec.expected_duration) > 0.001
        ):
            raise ValueError(f"Unexpected manifest in {spec.zip_path}: {manifest}")

        webp_entries = sorted(n for n in zf.namelist() if n.endswith(".webp"))
        expected_names = [f"frames/frame_{i:06d}.webp" for i in range(spec.expected_count)]
        if webp_entries != expected_names:
            raise ValueError(f"Non-sequential frame names in {spec.zip_path}")

        for name in webp_entries:
            with zf.open(name) as f:
                dims = parse_webp_dimensions(f.read(64))
            if dims != (spec.expected_width, spec.expected_height):
                raise ValueError(f"Bad dimensions in {spec.zip_path} {name}: {dims}")

        if extract:
            if os.path.isdir(spec.out_dir):
                shutil.rmtree(spec.out_dir)
            os.makedirs(spec.out_dir, exist_ok=True)
            for info in zf.infolist():
                if info.is_dir():
                    continue
                dest = os.path.join(spec.out_dir, os.path.normpath(info.filename))
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                with zf.open(info) as src, open(dest, "wb") as dst:
                    shutil.copyfileobj(src, dst)

    return {
        "zip_path": spec.zip_path,
        "zip_bytes": zip_bytes,
        "manifest": manifest,
        "validated_frames": len(webp_entries),
        "last_source_frame": (spec.expected_count - 1) * spec.expected_stride,
    }


def main() -> None:
    obsolete_720p = "public/media/cinematic/720p-30fps"
    if os.path.isdir(obsolete_720p):
        shutil.rmtree(obsolete_720p)
    results = [validate_and_extract(spec, extract=True) for spec in SPECS]
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()

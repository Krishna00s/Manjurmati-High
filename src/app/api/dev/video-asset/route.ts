import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const STUDY_ROOT = path.resolve(process.cwd(), "verification-artifacts", "video-study");

const MIME_MAP: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
};

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available outside development" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  if (searchParams.get("manifest") === "1") {
    const manifestPath = path.join(STUDY_ROOT, "video-manifest.json");
    if (!fs.existsSync(manifestPath)) {
      return NextResponse.json({ error: "Video manifest missing" }, { status: 404 });
    }
    return new NextResponse(fs.readFileSync(manifestPath, "utf8"), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  const id = searchParams.get("id") ?? "";
  const ext = searchParams.get("ext") ?? "";
  if (!/^[a-z0-9_]+$/.test(id) || !(ext in MIME_MAP)) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const filePath = path.resolve(STUDY_ROOT, `${id}.${ext}`);
  if (!filePath.startsWith(STUDY_ROOT + path.sep) || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Video asset not found" }, { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const totalSize = stat.size;
  const contentType = MIME_MAP[ext]!;
  const cacheControl =
    searchParams.get("cache") === "warm"
      ? "public, max-age=3600"
      : "no-store";

  const rangeHeader = request.headers.get("range");
  if (rangeHeader) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader.trim());
    if (!match) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }
    const start = Number(match[1]);
    const end = match[2] ? Math.min(totalSize - 1, Number(match[2])) : totalSize - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= totalSize) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const chunkLen = end - start + 1;
    const fd = fs.openSync(filePath, "r");
    const buf = Buffer.allocUnsafe(chunkLen);
    try {
      fs.readSync(fd, buf, 0, chunkLen, start);
    } finally {
      fs.closeSync(fd);
    }

    return new NextResponse(buf, {
      status: 206,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(chunkLen),
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": cacheControl,
      },
    });
  }

  const fullBuf = fs.readFileSync(filePath);
  return new NextResponse(fullBuf, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(totalSize),
      "Accept-Ranges": "bytes",
      "Cache-Control": cacheControl,
    },
  });
}

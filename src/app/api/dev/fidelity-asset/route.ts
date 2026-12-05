import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const STUDY_ROOT = path.resolve(process.cwd(), "verification-artifacts", "fidelity-study");

const CONTENT_TYPE_MAP: Record<string, string> = {
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
  avif: "image/avif",
};

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available outside development" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  if (searchParams.get("manifest") === "1") {
    const manifestPath = path.join(STUDY_ROOT, "study-manifest.json");
    if (!fs.existsSync(manifestPath)) {
      return NextResponse.json({ error: "Study manifest missing" }, { status: 404 });
    }
    const raw = fs.readFileSync(manifestPath, "utf8");
    return new NextResponse(raw, {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  const variant = searchParams.get("variant") ?? "";
  const frameParam = searchParams.get("frame") ?? "";
  const ext = searchParams.get("ext") ?? "";

  if (!/^[a-z0-9_]+$/.test(variant) || !/^\d+$/.test(frameParam) || !(ext in CONTENT_TYPE_MAP)) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const padded = frameParam.padStart(6, "0");
  const targetPath = path.join(STUDY_ROOT, variant, `frame_${padded}.${ext}`);
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(STUDY_ROOT + path.sep) || !fs.existsSync(resolved)) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const buffer = fs.readFileSync(resolved);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": CONTENT_TYPE_MAP[ext]!,
      "Cache-Control": "no-store",
      "Content-Length": String(buffer.byteLength),
    },
  });
}

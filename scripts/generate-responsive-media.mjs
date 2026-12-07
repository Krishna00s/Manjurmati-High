import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "media", "editorial", "responsive");
const MANIFEST_TS = path.join(ROOT, "src", "lib", "media", "variants.ts");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(MANIFEST_TS), { recursive: true });

function runFfmpeg(args) {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: "inherit" });
}

function getWebpDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 " && buf.length >= 30) {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L" && buf.length >= 25) {
    const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
    return {
      width: 1 + (((b1 & 0x3f) << 8) | b0),
      height: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
    };
  }
  if (chunk === "VP8X" && buf.length >= 30) {
    return {
      width: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)),
      height: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16)),
    };
  }
  throw new Error(`Unknown WebP format: ${filePath}`);
}

const BANNERS = [
  "banner-heritage",
  "banner-education",
  "banner-campus-life",
  "banner-admissions",
  "banner-contact",
];

const heroVariants = {};
const editorialVariants = {};

// 1. Home Hero responsive AVIF variants
{
  const srcDesktop = path.join(ROOT, "public/media/stills/entrance-gate.webp");
  const srcMobile = path.join(ROOT, "public/media/editorial/hero-gate-960.webp");
  const dAvif = "entrance-gate-1920.avif";
  const d960Avif = "hero-gate-960.avif";
  const mWebp = "/media/editorial/hero-gate-960.webp";
  const mAvif = `/media/editorial/responsive/${d960Avif}`;
  runFfmpeg(["-i", srcDesktop, "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, dAvif)]);
  runFfmpeg(["-i", srcMobile, "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, d960Avif)]);
  heroVariants["/media/stills/entrance-gate.webp"] = {
    mobileAvif: mAvif,
    mobileWebp: mWebp,
    desktopAvif: `/media/editorial/responsive/${dAvif}`,
    desktopWebp: "/media/stills/entrance-gate.webp",
  };
}

// 2. Five Internal Hero Banners (640x640 mobile crop + 960w tablet + 1600w desktop)
for (const name of BANNERS) {
  const srcPath = path.join(ROOT, "public/media/editorial", `${name}.webp`);
  const webKey = `/media/editorial/${name}.webp`;
  const mAvif = `${name}-640.avif`;
  const mWebp = `${name}-640.webp`;
  const tAvif = `${name}-960.avif`;
  const tWebp = `${name}-960.webp`;
  const dAvif = `${name}-1600.avif`;

  // 1:1 center-crop for phone (<=639px) portrait arrival
  runFfmpeg(["-i", srcPath, "-vf", "crop='min(iw,ih)':'min(iw,ih)',scale=640:640:flags=lanczos", "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, mAvif)]);
  runFfmpeg(["-i", srcPath, "-vf", "crop='min(iw,ih)':'min(iw,ih)',scale=640:640:flags=lanczos", "-c:v", "libwebp", "-q:v", "80", "-compression_level", "6", path.join(OUT_DIR, mWebp)]);

  // 960x480 tablet & 1600x800 desktop
  runFfmpeg(["-i", srcPath, "-vf", "scale=960:480:flags=lanczos", "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, tAvif)]);
  runFfmpeg(["-i", srcPath, "-vf", "scale=960:480:flags=lanczos", "-c:v", "libwebp", "-q:v", "80", "-compression_level", "6", path.join(OUT_DIR, tWebp)]);
  runFfmpeg(["-i", srcPath, "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, dAvif)]);

  heroVariants[webKey] = {
    mobileAvif: `/media/editorial/responsive/${mAvif}`,
    mobileWebp: `/media/editorial/responsive/${mWebp}`,
    tabletAvif: `/media/editorial/responsive/${tAvif}`,
    tabletWebp: `/media/editorial/responsive/${tWebp}`,
    desktopAvif: `/media/editorial/responsive/${dAvif}`,
    desktopWebp: webKey,
  };
}

// 3. Content Editorial Cards / Features (480w + native width AVIF)
const skipSet = new Set([...BANNERS.map((b) => `${b}.webp`), "hero-gate-960.webp"]);
const editorialDir = path.join(ROOT, "public/media/editorial");
for (const file of fs.readdirSync(editorialDir)) {
  if (!file.endsWith(".webp") || skipSet.has(file)) continue;
  const fullPath = path.join(editorialDir, file);
  const { width, height } = getWebpDimensions(fullPath);
  const base = file.replace(/\.webp$/, "");
  const webKey = `/media/editorial/${file}`;

  const avifFull = `${base}-${width}.avif`;
  runFfmpeg(["-i", fullPath, "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, avifFull)]);

  const avifSources = [`/media/editorial/responsive/${avifFull} ${width}w`];
  const webpSources = [`${webKey} ${width}w`];

  if (width >= 720) {
    const h480 = Math.round((height * 480) / width);
    const avif480 = `${base}-480.avif`;
    const webp480 = `${base}-480.webp`;
    runFfmpeg(["-i", fullPath, "-vf", `scale=480:${h480}:flags=lanczos`, "-c:v", "libaom-av1", "-still-picture", "1", "-crf", "30", "-cpu-used", "6", path.join(OUT_DIR, avif480)]);
    runFfmpeg(["-i", fullPath, "-vf", `scale=480:${h480}:flags=lanczos`, "-c:v", "libwebp", "-q:v", "80", "-compression_level", "6", path.join(OUT_DIR, webp480)]);
    avifSources.unshift(`/media/editorial/responsive/${avif480} 480w`);
    webpSources.unshift(`/media/editorial/responsive/${webp480} 480w`);
  }

  editorialVariants[webKey] = {
    avifSrcSet: avifSources.join(", "),
    webpSrcSet: webpSources.join(", "),
  };
}

const tsContent = `// Auto-generated by scripts/generate-responsive-media.mjs

export interface HeroMediaVariant {
  readonly mobileAvif: string;
  readonly mobileWebp: string;
  readonly tabletAvif?: string;
  readonly tabletWebp?: string;
  readonly desktopAvif: string;
  readonly desktopWebp: string;
}

export interface ResponsiveImageVariant {
  readonly avifSrcSet: string;
  readonly webpSrcSet: string;
}

export const HERO_MEDIA_VARIANTS: Record<string, HeroMediaVariant> = ${JSON.stringify(heroVariants, null, 2)};

export const EDITORIAL_IMAGE_VARIANTS: Record<string, ResponsiveImageVariant> = ${JSON.stringify(editorialVariants, null, 2)};
`;

fs.writeFileSync(MANIFEST_TS, tsContent, "utf8");
console.log(
  `Generated ${fs.readdirSync(OUT_DIR).length} responsive files inside ${OUT_DIR} and wrote ${MANIFEST_TS}`
);

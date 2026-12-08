import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const PUBLIC_DIR = path.join(ROOT, "public");
const CINEMATIC_DIR = path.join(PUBLIC_DIR, "media", "cinematic");
const STASH_DIR = path.join(ROOT, ".pages-build-stash");
const STASH_CINEMATIC = path.join(STASH_DIR, "cinematic-pages");
const GITHUB_PAGES_HARD_LIMIT_BYTES = 1_073_741_824; // 1 GiB
const isEditorialOnly = process.env.EDITORIAL_ONLY_DEPLOY !== "false";

function rmSafe(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(`Pages export verification failed: ${msg}`);
}

function walkStats(dir, onFile) {
  let bytes = 0;
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walkStats(full, onFile);
      bytes += sub.bytes;
      count += sub.count;
    } else if (entry.isFile()) {
      const sz = fs.statSync(full).size;
      bytes += sz;
      count += 1;
      onFile(full, entry.name, sz);
    }
  }
  return { bytes, count };
}

function verifyOutBundle() {
  assert(fs.existsSync(OUT_DIR), "out/ directory was not created");

  const nojekyll = path.join(OUT_DIR, ".nojekyll");
  fs.writeFileSync(nojekyll, "");
  assert(fs.existsSync(nojekyll), "out/.nojekyll missing");

  const indexPath = path.join(OUT_DIR, "index.html");
  assert(fs.existsSync(indexPath), "out/index.html missing");
  const html = fs.readFileSync(indexPath, "utf8");

  assert(
    html.includes("/Manjurmati-High/_next/static/"),
    "index.html is missing /Manjurmati-High/_next/static/ basePath assets"
  );
  assert(
    html.includes("/Manjurmati-High/media/stills/entrance-gate.webp"),
    "index.html opening poster path is missing /Manjurmati-High/ basePath prefix"
  );
  assert(
    html.includes("noindex") && html.includes("nofollow"),
    "index.html is missing temporary noindex/nofollow robots metadata"
  );

  assert(!fs.existsSync(path.join(OUT_DIR, "dev")), "out/dev should not exist");
  assert(!fs.existsSync(path.join(OUT_DIR, "api")), "out/api should not exist");
  assert(
    !fs.existsSync(path.join(OUT_DIR, "media", "cinematic-video")),
    "out/media/cinematic-video should not exist"
  );

  // Editorial stills and HTML route checks
  assert(
    fs.existsSync(path.join(OUT_DIR, "media", "stills", "entrance-gate.webp")),
    "Opening still missing"
  );
  for (const route of ["heritage", "education", "campus-life", "admissions", "contact"]) {
    assert(
      fs.existsSync(path.join(OUT_DIR, route, "index.html")),
      `Exported internal route out/${route}/index.html missing`
    );
  }

  const outCinematicDir = path.join(OUT_DIR, "media", "cinematic");
  if (isEditorialOnly) {
    assert(
      !fs.existsSync(outCinematicDir),
      "out/media/cinematic should be excluded in EDITORIAL_ONLY_DEPLOY mode"
    );
  } else {
    const m60Path = path.join(outCinematicDir, "1080p-60fps", "manifest.json");
    const m30Path = path.join(outCinematicDir, "1080p-30fps", "manifest.json");
    assert(fs.existsSync(m60Path), "60fps manifest missing in out/");
    assert(fs.existsSync(m30Path), "30fps manifest missing in out/");

    const m60 = JSON.parse(fs.readFileSync(m60Path, "utf8"));
    const m30 = JSON.parse(fs.readFileSync(m30Path, "utf8"));
    assert(m60.frame_count === 2967, `Expected 2967 60fps frames, got ${m60.frame_count}`);
    assert(m30.frame_count === 1484, `Expected 1484 30fps frames, got ${m30.frame_count}`);

    const f60Count = fs.readdirSync(path.join(outCinematicDir, "1080p-60fps", "frames")).length;
    const f30Count = fs.readdirSync(path.join(outCinematicDir, "1080p-30fps", "frames")).length;
    assert(f60Count === 2967, `Exported 60fps frames=${f60Count} != 2967`);
    assert(f30Count === 1484, `Exported 30fps frames=${f30Count} != 1484`);
  }

  let maxSingleFileBytes = 0;
  const stats = walkStats(OUT_DIR, (full, name, sz) => {
    const lower = name.toLowerCase();
    assert(!lower.endsWith(".mov"), `Disallowed .mov in out/: ${full}`);
    assert(!lower.endsWith(".zip"), `Disallowed .zip in out/: ${full}`);
    assert(!lower.endsWith(".mp4"), `Disallowed .mp4 in out/: ${full}`);
    assert(!lower.endsWith(".webm"), `Disallowed .webm in out/: ${full}`);
    assert(!lower.startsWith(".env"), `Disallowed .env file in out/: ${full}`);
    if (sz > maxSingleFileBytes) maxSingleFileBytes = sz;
  });

  assert(
    stats.bytes < GITHUB_PAGES_HARD_LIMIT_BYTES,
    `Exported out/ exceeds GitHub Pages 1 GiB limit (${stats.bytes} bytes)`
  );

  console.log(
    `Static export out/ (${isEditorialOnly ? "editorial-only" : "full-cinematic"}) verified cleanly: ${stats.count} files, ${(stats.bytes / 1e6).toFixed(2)} MB (${(stats.bytes / (1024 * 1024)).toFixed(2)} MiB), max single file ${(maxSingleFileBytes / 1024).toFixed(1)} KB, .nojekyll present, zero dev/experimental files.`
  );
}

function main() {
  if (!fs.existsSync(CINEMATIC_DIR) && fs.existsSync(STASH_CINEMATIC)) {
    fs.mkdirSync(path.dirname(CINEMATIC_DIR), { recursive: true });
    fs.renameSync(STASH_CINEMATIC, CINEMATIC_DIR);
  }

  let stashed = false;
  if (isEditorialOnly && fs.existsSync(CINEMATIC_DIR)) {
    try {
      rmSafe(STASH_CINEMATIC);
      fs.mkdirSync(STASH_DIR, { recursive: true });
      fs.renameSync(CINEMATIC_DIR, STASH_CINEMATIC);
      stashed = true;
    } catch {
      console.warn(
        "Notice: public/media/cinematic rename locked briefly on Windows; cleaning out/media/cinematic after export instead."
      );
    }
  }

  const pagesDistDir = ".next-pages-build";
  const pagesDistPath = path.join(ROOT, pagesDistDir);
  try {
    rmSafe(OUT_DIR);
    rmSafe(pagesDistPath);
    execSync("npx next build", {
      cwd: ROOT,
      stdio: "inherit",
      env: {
        ...process.env,
        GITHUB_PAGES: "true",
        NEXT_PUBLIC_BASE_PATH: "/Manjurmati-High",
        NEXT_DIST_DIR: pagesDistDir,
        EDITORIAL_ONLY_DEPLOY: isEditorialOnly ? "true" : "false",
      },
    });
    if (!fs.existsSync(OUT_DIR) && fs.existsSync(pagesDistPath)) {
      fs.renameSync(pagesDistPath, OUT_DIR);
    }
    rmSafe(pagesDistPath);
    if (isEditorialOnly) {
      rmSafe(path.join(OUT_DIR, "media", "cinematic"));
    }
    verifyOutBundle();
  } finally {
    if (stashed && fs.existsSync(STASH_CINEMATIC) && !fs.existsSync(CINEMATIC_DIR)) {
      fs.mkdirSync(path.dirname(CINEMATIC_DIR), { recursive: true });
      fs.renameSync(STASH_CINEMATIC, CINEMATIC_DIR);
    }
  }
}

main();

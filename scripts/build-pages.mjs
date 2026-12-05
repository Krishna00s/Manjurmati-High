import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const STAGING_DIR = path.join(os.tmpdir(), `mhs-pages-staging-${process.pid}`);

function rmSafe(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(`Pages export verification failed: ${msg}`);
}

function copyFilteredDir(src, dst, skipRelPrefixes, relBase = "") {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    const normalizedRel = rel.replace(/\\/g, "/");
    if (skipRelPrefixes.some((p) => normalizedRel === p || normalizedRel.startsWith(`${p}/`))) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyFilteredDir(srcPath, dstPath, skipRelPrefixes, rel);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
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

  const requiredAssets = [
    "media/stills/entrance-gate.webp",
    "media/cinematic-video/manifest.json",
    "media/cinematic-video/timeline2-premium-60fps.mp4",
    "media/cinematic-video/timeline2-standard-30fps.mp4",
  ];
  for (const rel of requiredAssets) {
    const full = path.join(OUT_DIR, rel);
    assert(fs.existsSync(full), `Missing exported asset: out/${rel}`);
  }

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const lower = entry.name.toLowerCase();
        assert(!lower.endsWith(".mov"), `Disallowed .mov in out/: ${full}`);
        assert(!lower.endsWith(".zip"), `Disallowed .zip in out/: ${full}`);
        assert(!lower.startsWith(".env"), `Disallowed .env file in out/: ${full}`);
      }
    }
  };
  walk(OUT_DIR);

  console.log("Static export out/ verified cleanly (.nojekyll, basePath, noindex, zero dev routes).");
}

function main() {
  rmSafe(OUT_DIR);
  rmSafe(STAGING_DIR);
  rmSafe(path.join(ROOT, ".pages-build-stash"));

  fs.mkdirSync(STAGING_DIR, { recursive: true });

  try {
    const rootFiles = [
      "package.json",
      "next.config.ts",
      "tsconfig.json",
      "postcss.config.mjs",
      "eslint.config.mjs",
    ];
    for (const f of rootFiles) {
      const srcFile = path.join(ROOT, f);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, path.join(STAGING_DIR, f));
      }
    }

    copyFilteredDir(path.join(ROOT, "src"), path.join(STAGING_DIR, "src"), [
      "app/dev",
      "app/api/dev",
    ]);
    copyFilteredDir(path.join(ROOT, "public"), path.join(STAGING_DIR, "public"), [
      "media/cinematic",
    ]);

    const nodeModulesDst = path.join(STAGING_DIR, "node_modules");
    const linkType = process.platform === "win32" ? "junction" : "dir";
    fs.symlinkSync(path.join(ROOT, "node_modules"), nodeModulesDst, linkType);

    execSync("npx next build .", {
      cwd: STAGING_DIR,
      stdio: "inherit",
      env: {
        ...process.env,
        GITHUB_PAGES: "true",
      },
    });

    const stagedOut = path.join(STAGING_DIR, "out");
    assert(fs.existsSync(stagedOut), "Staged build did not produce out/");
    fs.cpSync(stagedOut, OUT_DIR, { recursive: true });
  } finally {
    const nm = path.join(STAGING_DIR, "node_modules");
    if (fs.existsSync(nm)) {
      fs.unlinkSync(nm);
    }
    rmSafe(STAGING_DIR);
  }

  verifyOutBundle();
}

main();

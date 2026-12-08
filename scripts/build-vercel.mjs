import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const CINEMATIC_DIR = path.join(PUBLIC_DIR, "media", "cinematic");
const LOCAL_STASH_DIR = path.join(ROOT, ".pages-build-stash");
const LOCAL_STASH_CINEMATIC = path.join(LOCAL_STASH_DIR, "cinematic-vercel");
const REMOTE_EXCLUDE_CINEMATIC = path.join(
  os.tmpdir(),
  `manjurmati-cinematic-excluded-${process.pid}`
);

const isEditorialOnly = process.env.EDITORIAL_ONLY_DEPLOY !== "false";
const isVercelRemote = process.env.VERCEL === "1";
const resolvedSiteMode =
  isVercelRemote && process.env.ALLOW_PUBLIC_INDEXING !== "true"
    ? "presentation"
    : process.env.SITE_MODE === "production"
      ? "production"
      : "presentation";

function rmSafe(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function recoverOrphanedStash() {
  if (!fs.existsSync(CINEMATIC_DIR) && fs.existsSync(LOCAL_STASH_CINEMATIC)) {
    fs.mkdirSync(path.dirname(CINEMATIC_DIR), { recursive: true });
    fs.renameSync(LOCAL_STASH_CINEMATIC, CINEMATIC_DIR);
  }
}

function main() {
  recoverOrphanedStash();

  let stashedPath = null;
  if (isEditorialOnly && fs.existsSync(CINEMATIC_DIR)) {
    if (isVercelRemote) {
      // Ephemeral Vercel build container: remove cinematic frames from public/ so Vercel's CDN upload stays editorial-only.
      rmSafe(REMOTE_EXCLUDE_CINEMATIC);
      try {
        fs.renameSync(CINEMATIC_DIR, REMOTE_EXCLUDE_CINEMATIC);
      } catch {
        rmSafe(CINEMATIC_DIR);
      }
      console.log(
        "Vercel editorial-only build: excluded public/media/cinematic/ from CDN deployment artifact."
      );
    } else {
      // Local verification: stash atomically outside public/ during next build and always restore afterwards.
      try {
        rmSafe(LOCAL_STASH_CINEMATIC);
        fs.mkdirSync(LOCAL_STASH_DIR, { recursive: true });
        fs.renameSync(CINEMATIC_DIR, LOCAL_STASH_CINEMATIC);
        stashedPath = LOCAL_STASH_CINEMATIC;
        console.log(
          "Local editorial-only Vercel build: temporarily stashed public/media/cinematic/ during next build."
        );
      } catch {
        console.warn(
          "Notice: public/media/cinematic rename locked briefly on Windows; continuing local verification build (next.config.ts outputFileTracingExcludes remains active)."
        );
      }
    }
  }

  const targetDistDir =
    !isVercelRemote && process.env.NEXT_DIST_DIR
      ? process.env.NEXT_DIST_DIR
      : ".next";

  try {
    rmSafe(path.join(ROOT, targetDistDir));
    execSync("npx next build", {
      cwd: ROOT,
      stdio: "inherit",
      env: {
        ...process.env,
        EDITORIAL_ONLY_DEPLOY: isEditorialOnly ? "true" : "false",
        SITE_MODE: resolvedSiteMode,
      },
    });
  } finally {
    if (stashedPath && fs.existsSync(stashedPath) && !fs.existsSync(CINEMATIC_DIR)) {
      fs.mkdirSync(path.dirname(CINEMATIC_DIR), { recursive: true });
      fs.renameSync(stashedPath, CINEMATIC_DIR);
      console.log("Restored public/media/cinematic/ cleanly after build.");
    }
  }
}

main();

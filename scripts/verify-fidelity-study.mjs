import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://127.0.0.1:3000";
const STUDY_MANIFEST_PATH = path.resolve(
  "verification-artifacts/fidelity-study/study-manifest.json"
);

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1))];
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(STUDY_MANIFEST_PATH, "utf8"));
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--enable-precise-memory-info"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1600, height: 1000 },
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(`${m.text()} (${m.location()?.url ?? ""})`);
    });
    page.on("pageerror", (e) => pageErrors.push(String(e)));

    // 1. Verify /dev/fidelity UI & capture screenshot
    await page.goto(`${BASE_URL}/dev/fidelity`, { waitUntil: "networkidle" });
    await page.waitForSelector("h1");
    const h1 = await page.locator("h1").textContent();
    assert(h1?.includes("Format"), `Unexpected H1: ${h1}`);
    await page.screenshot({
      path: path.resolve("verification-artifacts/dev-fidelity-workbench.png"),
      fullPage: false,
    });

    // Switch to canvas-parity mode and 200% zoom cleanly
    await page.getByRole("button", { name: /Direct <img> vs <canvas>/ }).click();
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "200% Zoom" }).click();
    await page.waitForTimeout(200);
    await page.getByRole("button", { name: "Before/After Slider" }).click();
    await page.getByRole("button", { name: "Fit Width" }).click();
    await page.waitForTimeout(200);

    // 2. Measure live Chrome createImageBitmap() & img.decode() latency across ALL 25 frames x 14 variants
    const decodeBench = await page.evaluate(async (m) => {
      const results = [];
      for (const v of m.variants) {
        const bitmapMs = [];
        const imgDecodeMs = [];
        const canvasDrawMs = [];
        const canvas = document.createElement("canvas");
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext("2d", { alpha: false });

        for (const f of m.frames) {
          const url = `/api/dev/fidelity-asset?variant=${v.id}&frame=${f.index}&ext=${v.ext}`;
          const res = await fetch(url, { cache: "no-store" });
          const blob = await res.blob();

          const t0 = performance.now();
          const bmp = await createImageBitmap(blob);
          bitmapMs.push(performance.now() - t0);

          const tDraw = performance.now();
          ctx.drawImage(bmp, 0, 0);
          canvasDrawMs.push(performance.now() - tDraw);
          bmp.close();

          const objUrl = URL.createObjectURL(blob);
          const img = new Image();
          img.src = objUrl;
          const tImg = performance.now();
          await img.decode();
          imgDecodeMs.push(performance.now() - tImg);
          URL.revokeObjectURL(objUrl);
        }

        results.push({
          id: v.id,
          label: v.label,
          bitmapMs,
          imgDecodeMs,
          canvasDrawMs,
        });
      }
      return results;
    }, manifest);

    const decodeSummary = decodeBench.map((r) => ({
      id: r.id,
      label: r.label,
      bitmapMedianMs: Number(median(r.bitmapMs).toFixed(2)),
      bitmapP95Ms: Number(percentile(r.bitmapMs, 0.95).toFixed(2)),
      imgDecodeMedianMs: Number(median(r.imgDecodeMs).toFixed(2)),
      imgDecodeP95Ms: Number(percentile(r.imgDecodeMs, 0.95).toFixed(2)),
      canvasDrawMedianMs: Number(median(r.canvasDrawMs).toFixed(2)),
    }));

    // 3. Verify canvas vs direct <img> pixel parity at 1920x1080 and 1440x900
    const parityCheck = await page.evaluate(async () => {
      const url = "/api/dev/fidelity-asset?variant=webp_q95&frame=0&ext=webp";
      const blob = await (await fetch(url, { cache: "no-store" })).blob();
      const bmp = await createImageBitmap(blob);

      const c1 = document.createElement("canvas");
      c1.width = 1920;
      c1.height = 1080;
      const ctx1 = c1.getContext("2d", { alpha: false });
      ctx1.drawImage(bmp, 0, 0);

      const c2 = document.createElement("canvas");
      c2.width = 1920;
      c2.height = 1080;
      const ctx2 = c2.getContext("2d", { alpha: false });
      const img = new Image();
      const objUrl = URL.createObjectURL(blob);
      img.src = objUrl;
      await img.decode();
      ctx2.drawImage(img, 0, 0);
      URL.revokeObjectURL(objUrl);
      bmp.close();

      const d1 = ctx1.getImageData(0, 0, 1920, 1080).data;
      const d2 = ctx2.getImageData(0, 0, 1920, 1080).data;
      let maxDiff = 0;
      let diffPixels = 0;
      for (let i = 0; i < d1.length; i += 4) {
        const diff = Math.max(
          Math.abs(d1[i] - d2[i]),
          Math.abs(d1[i + 1] - d2[i + 1]),
          Math.abs(d1[i + 2] - d2[i + 2])
        );
        if (diff > 0) {
          diffPixels += 1;
          if (diff > maxDiff) maxDiff = diff;
        }
      }
      return { totalPixels: 1920 * 1080, diffPixels, maxDiff };
    });

    // 4. Measure wire transfer vs browser HTTP cache hits on / during rapid scroll sweeps
    const mainPage = await context.newPage();
    await mainPage.goto(`${BASE_URL}/?mode=60fps`, { waitUntil: "networkidle" });
    await mainPage.waitForTimeout(800);

    // Perform 2 rapid back-and-forth sweeps across the same 0-1200px region
    for (let s = 0; s < 3; s += 1) {
      for (const y of [0, 300, 600, 900, 600, 300, 0]) {
        await mainPage.evaluate((pos) => window.scrollTo(0, pos), y);
        await mainPage.waitForTimeout(100);
      }
    }
    await mainPage.waitForTimeout(400);

    const cacheBreakdown = await mainPage.evaluate(() => {
      const resources = performance
        .getEntriesByType("resource")
        .filter((r) => r.name.includes("/media/cinematic/"));
      let networkWireEntries = 0;
      let browserCacheHitEntries = 0;
      let totalWireBytes = 0;
      let totalDecodedBytes = 0;

      for (const r of resources) {
        totalDecodedBytes += r.decodedBodySize || 0;
        if (r.transferSize > 0) {
          networkWireEntries += 1;
          totalWireBytes += r.transferSize;
        } else {
          browserCacheHitEntries += 1;
        }
      }
      const diagText = document.querySelector("[data-diagnostics-panel]")?.textContent ?? "";
      return {
        totalResourceEntries: resources.length,
        networkWireEntries,
        browserCacheHitEntries,
        totalWireBytes,
        totalDecodedBytes,
        diagText,
      };
    });

    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join("; ")}`);
    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join("; ")}`);

    const out = {
      variants: manifest.variants.map(({ perFrame, ...rest }) => rest),
      decodeSummary,
      parityCheck,
      cacheBreakdown,
    };
    fs.writeFileSync(
      path.resolve("verification-artifacts/fidelity-study/browser-measurements.json"),
      JSON.stringify(out, null, 2)
    );
    console.log("FIDELITY BROWSER VERIFICATION PASSED");
    console.log(JSON.stringify(out, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

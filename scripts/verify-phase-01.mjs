import { chromium } from "playwright-core";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const DEV_URL = process.env.DEV_URL || "http://127.0.0.1:3000";
const ARTIFACT_DIR = path.resolve("verification-artifacts");
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function startStaticPagesServer(outRoot) {
  const mime = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
  };
  const srv = http.createServer((req, res) => {
    const cleanUrl = (req.url || "/").split("?")[0];
    if (!cleanUrl.startsWith("/Manjurmati-High")) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    let rel = cleanUrl.slice("/Manjurmati-High".length) || "/";
    if (rel.endsWith("/")) rel += "index.html";
    const fp = path.join(outRoot, rel);
    if (!fp.startsWith(outRoot) || !fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ct = mime[path.extname(fp)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": ct, "Content-Length": fs.statSync(fp).size });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => srv.listen(3456, "127.0.0.1", r));
  return srv;
}

async function runGateTest(browser, label, opts) {
  const ctx = await browser.newContext({
    viewport: opts.viewport ?? { width: 1440, height: 900 },
    hasTouch: opts.hasTouch ?? false,
    isMobile: opts.isMobile ?? false,
    reducedMotion: opts.reducedMotion ?? "no-preference",
  });
  if (opts.saveData) {
    await ctx.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        configurable: true,
        get: () => ({ saveData: true, effectiveType: "4g", downlink: 10 }),
      });
    });
  }
  const page = await ctx.newPage();
  const cinematicReqs = [];
  page.on("request", (req) => {
    if (req.url().includes("/media/cinematic/")) cinematicReqs.push(req.url());
  });
  await page.goto(DEV_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  if (opts.screenshotName) {
    await page.screenshot({ path: path.join(ARTIFACT_DIR, opts.screenshotName) });
  }

  const info = await page.evaluate(() => {
    const s = document.getElementById("entrance");
    return {
      mode: s?.getAttribute("data-cinematic-mode"),
      eligible: s?.getAttribute("data-cinematic-eligible"),
      reason: s?.getAttribute("data-cinematic-eligibility-reason"),
    };
  });
  await ctx.close();
  assert(cinematicReqs.length === 0, `${label}: leaked ${cinematicReqs.length} cinematic requests`);
  assert(info.eligible === "false" && info.mode === "editorial", `${label}: unexpected ${JSON.stringify(info)}`);
  return { label, ...info, cinematicRequests: cinematicReqs.length };
}

async function runDesktopModeAndDiagnosticsTest(browser, modeParam) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");

  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(`${DEV_URL}/?mode=${modeParam}`, { waitUntil: "networkidle" });
  await page.waitForFunction(
    (expected) => {
      const s = document.getElementById("entrance");
      return s?.getAttribute("data-cinematic-mode") === expected && s?.getAttribute("data-cinematic-drawn-frame") !== "";
    },
    modeParam,
    { timeout: 15000 }
  );
  await page.waitForTimeout(350);

  if (modeParam === "60fps") {
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "desktop-hero-60fps.png") });
  }

  // Forward wheel scroll sweep across multiple shots
  for (let i = 0; i < 8; i += 1) {
    await page.mouse.wheel(0, 620);
    await page.waitForTimeout(160);
  }
  await page.waitForTimeout(900);

  if (modeParam === "60fps") {
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "desktop-mid-scroll-60fps.png") });
  }

  const afterFwd = await page.evaluate(() => {
    const s = document.getElementById("entrance");
    const title = document.querySelector("[data-opening-typography]");
    return {
      mode: s?.getAttribute("data-cinematic-mode"),
      lenis: s?.getAttribute("data-cinematic-lenis"),
      progress: Number(s?.getAttribute("data-cinematic-progress")),
      drawn: s?.getAttribute("data-cinematic-drawn-frame"),
      wireBytes: Number(s?.getAttribute("data-cinematic-wire-bytes")),
      processedBytes: Number(s?.getAttribute("data-cinematic-processed-bytes")),
      titleOpacity: title ? Number(getComputedStyle(title).opacity) : null,
      diagText: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
    };
  });
  assert(afterFwd.lenis === "active", `Expected Lenis active in ${modeParam}`);
  assert(afterFwd.progress > 0.25, `Expected forward progress > 0.25 in ${modeParam}, got ${afterFwd.progress}`);

  // Reverse scroll back
  for (let i = 0; i < 4; i += 1) {
    await page.mouse.wheel(0, -500);
    await page.waitForTimeout(160);
  }
  await page.waitForTimeout(800);
  const afterRev = await page.evaluate(() => ({
    progress: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-progress")),
    wireBytes: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes")),
    diagText: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
  }));
  assert(afterRev.progress < afterFwd.progress, `Reverse wheel scroll failed in ${modeParam}`);

  // Skip Intro verification on 60fps
  if (modeParam === "60fps") {
    await page.click("[data-skip-cinematic]");
    await page.waitForTimeout(450);
    const afterSkip = await page.evaluate(() => document.getElementById("entrance")?.getAttribute("data-cinematic-mode"));
    assert(afterSkip === "editorial", `Skip Intro did not switch to editorial (${afterSkip})`);
  }

  assert(errors.length === 0, `Errors in ${modeParam}: ${errors.join("; ")}`);
  await ctx.close();
  return { mode: modeParam, afterFwd, afterRev };
}

async function runColdSweepWireCheck(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");

  await page.goto(`${DEV_URL}/?mode=60fps`, { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.getElementById("entrance")?.getAttribute("data-cinematic-drawn-frame") !== "",
    null,
    { timeout: 15000 }
  );

  // Ordinary full pass across the 4900px pinned track in calm increments
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  for (let i = 1; i <= 20; i += 1) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((i / 20) * maxScroll));
    await page.waitForTimeout(220);
  }
  await page.waitForTimeout(600);

  const sweep = await page.evaluate(() => {
    const s = document.getElementById("entrance");
    const perfEntries = performance.getEntriesByType("resource").filter((e) => e.name.includes("/media/cinematic/"));
    return {
      progress: Number(s?.getAttribute("data-cinematic-progress")),
      drawn: s?.getAttribute("data-cinematic-drawn-frame"),
      attrWireMB: Number((Number(s?.getAttribute("data-cinematic-wire-bytes")) / 1e6).toFixed(2)),
      attrProcessedMB: Number((Number(s?.getAttribute("data-cinematic-processed-bytes")) / 1e6).toFixed(2)),
      perfWireMB: Number((perfEntries.reduce((sum, e) => sum + (e.transferSize || 0), 0) / 1e6).toFixed(2)),
      diagText: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
    };
  });
  await ctx.close();
  assert(sweep.attrWireMB <= 62.0, `Cold single pass exceeded 62 MB budget: ${sweep.attrWireMB}`);
  return sweep;
}

async function runBudgetEnforcementTest(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");

  let totalFrameReqs = 0;
  page.on("request", (r) => {
    if (r.url().includes("/media/cinematic/1080p-60fps/frames/")) totalFrameReqs += 1;
  });

  // Strict 1.2 MB test budget on 60fps mode
  await page.goto(`${DEV_URL}/?mode=60fps&budgetBytes=1200000`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  for (let i = 1; i <= 8; i += 1) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((i / 10) * maxScroll));
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(500);

  const reqsAtTrigger = totalFrameReqs;
  // Further scroll must trigger zero new frame fetches after budget fallback
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.9));
  await page.waitForTimeout(400);

  const result = await page.evaluate(() => ({
    mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
    wireBytes: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes")),
    diagText: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
  }));
  await ctx.close();
  assert(result.mode === "editorial", `Budget enforcement failed to fallback to editorial (mode=${result.mode})`);
  assert(result.wireBytes <= 1_800_000, `Budget enforcement allowed too much overspend: ${result.wireBytes}`);
  assert(totalFrameReqs === reqsAtTrigger, `Frame requests continued after budget fallback (${totalFrameReqs} > ${reqsAtTrigger})`);
  return { ...result, totalFrameReqs };
}

async function runThrottledAdaptiveTest(browser, throttleMbps, latencyMs) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: latencyMs,
    downloadThroughput: Math.round((throttleMbps * 1_000_000) / 8),
    uploadThroughput: Math.round((throttleMbps * 1_000_000) / 16),
  });

  await page.goto(DEV_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const res = await page.evaluate(() => {
    const s = document.getElementById("entrance");
    return {
      throttleResultMode: s?.getAttribute("data-cinematic-mode"),
      drawn: s?.getAttribute("data-cinematic-drawn-frame"),
      wireBytes: Number(s?.getAttribute("data-cinematic-wire-bytes")),
    };
  });
  await ctx.close();
  return { throttleMbps, ...res };
}

async function runStaticOutBundleTest(browser) {
  const outRoot = path.resolve("out");
  assert(fs.existsSync(outRoot), "out/ missing; run npm run build:pages first");
  const srv = await startStaticOutBundleServerIfNeeded(outRoot);
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const badResponses = [];
    page.on("response", (r) => {
      if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`);
    });
    await page.goto("http://127.0.0.1:3456/Manjurmati-High/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      () => {
        const s = document.getElementById("entrance");
        const m = s?.getAttribute("data-cinematic-mode");
        return (m === "60fps" || m === "30fps") && s?.getAttribute("data-cinematic-drawn-frame") !== "";
      },
      null,
      { timeout: 15000 }
    );
    const meta = await page.evaluate(() => ({
      mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
      posterSrc: document.querySelector("#entrance img")?.getAttribute("src"),
      robots: document.querySelector("meta[name=robots]")?.getAttribute("content"),
      drawn: document.getElementById("entrance")?.getAttribute("data-cinematic-drawn-frame"),
    }));
    const devCheck = await fetch("http://127.0.0.1:3456/Manjurmati-High/dev/");
    assert(badResponses.length === 0, `Static Pages export had errors: ${badResponses.join("; ")}`);
    assert(devCheck.status === 404, `Expected 404 for /dev/, got ${devCheck.status}`);
    await ctx.close();
    return { meta, devStatus: devCheck.status };
  } finally {
    srv.close();
  }
}

async function startStaticOutBundleServerIfNeeded(outRoot) {
  return startStaticPagesServer(outRoot);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  try {
    console.log("1/6 Verifying zero-request gates...");
    const gates = [
      await runGateTest(browser, "mobile-390x844", {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        screenshotName: "mobile-portrait.png",
      }),
      await runGateTest(browser, "landscape-phone-844x390", {
        viewport: { width: 844, height: 390 },
        hasTouch: true,
        isMobile: true,
      }),
      await runGateTest(browser, "reduced-motion", { reducedMotion: "reduce" }),
      await runGateTest(browser, "save-data", { saveData: true }),
    ];

    console.log("2/6 Verifying 60fps & 30fps canvas modes, Lenis, reverse scroll & Skip Intro...");
    const mode60 = await runDesktopModeAndDiagnosticsTest(browser, "60fps");
    const mode30 = await runDesktopModeAndDiagnosticsTest(browser, "30fps");

    console.log("3/6 Measuring cold-cache ordinary visit network consumption (60fps)...");
    const coldSweep = await runColdSweepWireCheck(browser);

    console.log("4/6 Verifying synchronous session budget enforcement...");
    const budgetCheck = await runBudgetEnforcementTest(browser);

    console.log("5/6 Verifying simulated 4G adaptation (10 Mbps & 5 Mbps)...");
    const net10 = await runThrottledAdaptiveTest(browser, 10, 50);
    const net5 = await runThrottledAdaptiveTest(browser, 5, 70);

    console.log("6/6 Verifying static GitHub Pages out/ export (/Manjurmati-High/)...");
    const staticOut = await runStaticOutBundleTest(browser);

    const report = {
      gates,
      mode60,
      mode30,
      coldSweep,
      budgetCheck,
      throttling4G: [net10, net5],
      staticOut,
    };
    fs.writeFileSync(
      path.join(ARTIFACT_DIR, "phase01-final-lock-report.json"),
      JSON.stringify(report, null, 2)
    );
    console.log("PHASE 01 FINAL VERIFICATION PASSED:");
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

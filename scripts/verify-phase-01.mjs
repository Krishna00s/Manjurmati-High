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
      hasLoader: Boolean(document.querySelector("[data-cinematic-loader]")),
      videoCount: document.querySelectorAll("video").length,
    };
  });
  await ctx.close();
  assert(cinematicReqs.length === 0, `${label}: leaked ${cinematicReqs.length} cinematic requests`);
  assert(!info.hasLoader, `${label}: loader must not mount on ineligible device`);
  assert(info.eligible === "false" && info.mode === "editorial", `${label}: unexpected ${JSON.stringify(info)}`);
  assert(info.videoCount === 0, `${label}: zero video elements allowed`);
  return { label, ...info, cinematicRequests: cinematicReqs.length };
}

async function runLoaderStartupAndTimeoutTests(browser) {
  // 1) Observe desktop loader stages (under realistic 15 Mbps throttle so loader & buffering are visible)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 35,
    downloadThroughput: Math.round((15 * 1_000_000) / 8),
    uploadThroughput: Math.round((15 * 1_000_000) / 16),
  });

  await page.goto(`${DEV_URL}/?mode=60fps`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-cinematic-loader]", { timeout: 5000 });
  await page.waitForTimeout(280);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "desktop-loader.png") });
  const duringLoad = await page.evaluate(() => ({
    stage: document.querySelector("[data-cinematic-loader]")?.getAttribute("data-loader-stage"),
    msg: document.querySelector("[data-loader-message]")?.textContent,
    videoCount: document.querySelectorAll("video").length,
  }));

  await page.waitForFunction(
    () => {
      const s = document.getElementById("entrance");
      const loader = document.querySelector("[data-cinematic-loader]");
      return s?.getAttribute("data-cinematic-loader-stage") === "ready" && !loader;
    },
    null,
    { timeout: 10000 }
  );

  const afterReady = await page.evaluate(() => {
    const s = document.getElementById("entrance");
    return {
      drawn: s?.getAttribute("data-cinematic-drawn-frame"),
      startupWireMB: Number((Number(s?.getAttribute("data-cinematic-wire-bytes")) / 1e6).toFixed(2)),
      diag: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
    };
  });
  assert(afterReady.drawn === "0", `Expected frame 0 drawn upon loader reveal, got ${afterReady.drawn}`);
  assert(afterReady.startupWireMB <= 5.0, `Startup media exceeded 5 MB cap: ${afterReady.startupWireMB} MB`);
  await ctx.close();

  // 2) Startup deadline timeout -> graceful editorial fallback
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  const cdp2 = await ctx2.newCDPSession(p2);
  await cdp2.send("Network.enable");
  await cdp2.send("Network.clearBrowserCache");
  await cdp2.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 250,
    downloadThroughput: Math.round((6 * 1_000_000) / 8),
    uploadThroughput: Math.round((6 * 1_000_000) / 16),
  });
  await p2.goto(`${DEV_URL}/?mode=60fps&startupTimeoutMs=120`, { waitUntil: "networkidle" });
  await p2.waitForTimeout(500);
  const timeoutState = await p2.evaluate(() => ({
    mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
    stage: document.getElementById("entrance")?.getAttribute("data-cinematic-loader-stage"),
  }));
  assert(timeoutState.mode === "editorial", `Expected editorial after startup timeout, got ${JSON.stringify(timeoutState)}`);
  await ctx2.close();

  // 3) Click "Continue Without Animation" during active loading
  const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p3 = await ctx3.newPage();
  const cdp3 = await ctx3.newCDPSession(p3);
  await cdp3.send("Network.enable");
  await cdp3.send("Network.clearBrowserCache");
  await cdp3.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 80,
    downloadThroughput: Math.round((8 * 1_000_000) / 8),
    uploadThroughput: Math.round((8 * 1_000_000) / 16),
  });
  await p3.goto(`${DEV_URL}/?mode=60fps`, { waitUntil: "domcontentloaded" });
  await p3.waitForSelector("[data-cinematic-loader] [data-skip-cinematic]", { timeout: 5000 });
  await p3.click("[data-cinematic-loader] [data-skip-cinematic]");
  await p3.waitForTimeout(450);
  const skipDuringLoadState = await p3.evaluate(() => ({
    mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
    loaderPresent: Boolean(document.querySelector("[data-cinematic-loader]")),
  }));
  assert(
    skipDuringLoadState.mode === "editorial" && !skipDuringLoadState.loaderPresent,
    `Skip during loading failed: ${JSON.stringify(skipDuringLoadState)}`
  );
  await ctx3.close();

  return { duringLoad, afterReady, timeoutState, skipDuringLoadState };
}

async function runDesktopModeScrollAndWarmCheck(browser, modeParam) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");

  const mp4Reqs = [];
  const errors = [];
  page.on("request", (req) => {
    if (req.url().includes(".mp4")) mp4Reqs.push(req.url());
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(`${DEV_URL}/?mode=${modeParam}`, { waitUntil: "networkidle" });
  await page.waitForFunction(
    (expected) => {
      const s = document.getElementById("entrance");
      return (
        s?.getAttribute("data-cinematic-mode") === expected &&
        s?.getAttribute("data-cinematic-loader-stage") === "ready" &&
        s?.getAttribute("data-cinematic-drawn-frame") !== ""
      );
    },
    modeParam,
    { timeout: 15000 }
  );
  await page.waitForTimeout(550);

  if (modeParam === "60fps") {
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "desktop-hero-60fps.png") });
  }

  // Forward wheel + fast jump + reverse wheel
  for (let i = 0; i < 8; i += 1) {
    await page.mouse.wheel(0, 620);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(800);
  const afterFwd = await page.evaluate(() => {
    const s = document.getElementById("entrance");
    return {
      progress: Number(s?.getAttribute("data-cinematic-progress")),
      drawn: s?.getAttribute("data-cinematic-drawn-frame"),
      lenis: s?.getAttribute("data-cinematic-lenis"),
      wireMB: Number((Number(s?.getAttribute("data-cinematic-wire-bytes")) / 1e6).toFixed(2)),
      processedMB: Number((Number(s?.getAttribute("data-cinematic-processed-bytes")) / 1e6).toFixed(2)),
      diag: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
    };
  });
  assert(afterFwd.lenis === "active", `Lenis not active on ${modeParam}`);
  assert(afterFwd.progress > 0.3, `Forward progress too low (${afterFwd.progress})`);

  if (modeParam === "60fps") {
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "desktop-mid-scroll-60fps.png") });
  }

  for (let i = 0; i < 4; i += 1) {
    await page.mouse.wheel(0, -500);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(700);
  const afterRev = await page.evaluate(() => ({
    progress: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-progress")),
    wireMB: Number((Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes")) / 1e6).toFixed(2)),
  }));
  assert(afterRev.progress < afterFwd.progress, `Reverse wheel scroll failed in ${modeParam}`);

  // Fast jump to anchor region + warm repeat check
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.45));
  await page.waitForTimeout(350);
  const warmBefore = await page.evaluate(() =>
    Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes"))
  );
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.45));
  await page.waitForTimeout(200);
  const warmAfter = await page.evaluate(() =>
    Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes"))
  );

  if (modeParam === "60fps") {
    await page.click("[data-skip-cinematic]");
    await page.waitForTimeout(450);
    const afterSkip = await page.evaluate(() => document.getElementById("entrance")?.getAttribute("data-cinematic-mode"));
    assert(afterSkip === "editorial", `Skip Intro failed (${afterSkip})`);
  }

  assert(mp4Reqs.length === 0, `Unexpected .mp4 requests: ${mp4Reqs.length}`);
  assert(errors.length === 0, `Errors in ${modeParam}: ${errors.join("; ")}`);
  await ctx.close();
  return { mode: modeParam, afterFwd, afterRev, warmDeltaBytes: warmAfter - warmBefore };
}

async function runBudgetAndThrottleChecks(browser) {
  // Budget check
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.clearBrowserCache");

  await page.goto(`${DEV_URL}/?mode=60fps&budgetBytes=3200000`, { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.getElementById("entrance")?.getAttribute("data-cinematic-loader-stage") === "ready",
    null,
    { timeout: 10000 }
  );
  const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  for (let i = 1; i <= 8; i += 1) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((i / 10) * maxScroll));
    await page.waitForTimeout(220);
  }
  await page.waitForTimeout(450);
  const budgetRes = await page.evaluate(() => ({
    mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
    wireBytes: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes")),
  }));
  await ctx.close();
  assert(budgetRes.mode === "editorial", `Expected budget fallback to editorial, got ${budgetRes.mode}`);

  // 10 Mbps & 5 Mbps 4G probe test
  const throttleResults = [];
  for (const [mbps, lat] of [[10, 50], [5, 70]]) {
    const tCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const tPage = await tCtx.newPage();
    const tCdp = await tCtx.newCDPSession(tPage);
    await tCdp.send("Network.enable");
    await tCdp.send("Network.clearBrowserCache");
    await tCdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: lat,
      downloadThroughput: Math.round((mbps * 1_000_000) / 8),
      uploadThroughput: Math.round((mbps * 1_000_000) / 16),
    });
    await tPage.goto(DEV_URL, { waitUntil: "networkidle" });
    await tPage.waitForTimeout(1200);
    throttleResults.push(
      await tPage.evaluate((speed) => ({
        mbps: speed,
        mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
        stage: document.getElementById("entrance")?.getAttribute("data-cinematic-loader-stage"),
        wireBytes: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-wire-bytes")),
      }), mbps)
    );
    await tCtx.close();
  }

  return { budgetRes, throttleResults };
}

async function runStaticPagesOutCheck(browser) {
  const outRoot = path.resolve("out");
  assert(fs.existsSync(outRoot), "out/ missing; run npm run build:pages first");
  const srv = await startStaticPagesServer(outRoot);
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const bad = [];
    p.on("response", (r) => {
      if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`);
    });
    await p.goto("http://127.0.0.1:3456/Manjurmati-High/", { waitUntil: "networkidle" });
    await p.waitForFunction(
      () => document.getElementById("entrance")?.getAttribute("data-cinematic-loader-stage") === "ready",
      null,
      { timeout: 15000 }
    );
    const meta = await p.evaluate(() => ({
      mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
      posterSrc: document.querySelector("#entrance img")?.getAttribute("src"),
      robots: document.querySelector("meta[name=robots]")?.getAttribute("content"),
      drawn: document.getElementById("entrance")?.getAttribute("data-cinematic-drawn-frame"),
      videoCount: document.querySelectorAll("video").length,
    }));
    await ctx.close();
    assert(bad.length === 0, `Pages out/ had bad responses: ${bad.join("; ")}`);
    assert(meta.videoCount === 0, "Pages out/ rendered a video element");
    return meta;
  } finally {
    srv.close();
  }
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  try {
    console.log("1/5 Testing desktop-only 1024px/fine-pointer/hover + zero-request gates...");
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
      await runGateTest(browser, "touch-tablet-1024x768", {
        viewport: { width: 1024, height: 768 },
        hasTouch: true,
        isMobile: true,
      }),
      await runGateTest(browser, "narrow-desktop-1000x800", {
        viewport: { width: 1000, height: 800 },
      }),
      await runGateTest(browser, "reduced-motion", { reducedMotion: "reduce" }),
      await runGateTest(browser, "save-data", { saveData: true }),
    ];

    console.log("2/5 Testing desktop SVG/GSAP loader lifecycle, startup budget (<=5 MB) & 5s timeout...");
    const loader = await runLoaderStartupAndTimeoutTests(browser);

    console.log("3/5 Testing 60fps & 30fps scroll, anchors, warm repeat & Skip Intro...");
    const mode60 = await runDesktopModeScrollAndWarmCheck(browser, "60fps");
    const mode30 = await runDesktopModeScrollAndWarmCheck(browser, "30fps");

    console.log("4/5 Testing budget cutoff & 4G throttling...");
    const budgetAndThrottle = await runBudgetAndThrottleChecks(browser);

    console.log("5/5 Verifying static GitHub Pages out/ export (/Manjurmati-High/)...");
    const staticPages = await runStaticPagesOutCheck(browser);

    const summary = {
      gates,
      loader,
      mode60,
      mode30,
      budgetAndThrottle,
      staticPages,
    };
    fs.writeFileSync(
      path.join(ARTIFACT_DIR, "phase01-complete-verification.json"),
      JSON.stringify(summary, null, 2)
    );
    console.log("ALL PHASE 01 FINAL CHECKS PASSED:");
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = process.env.DEV_URL || "http://127.0.0.1:3000";
const ARTIFACT_DIR = path.resolve("verification-artifacts");

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function measureCinematicSession(browser, label, options = {}) {
  const {
    url = BASE_URL,
    viewport = { width: 1440, height: 900 },
    hasTouch = false,
    isMobile = false,
    reducedMotion = "no-preference",
    saveData = false,
    throttleMbps = null,
    latencyMs = 40,
    scrollSteps = [0.15, 0.45, 0.75, 1.0, 0.5],
  } = options;

  const context = await browser.newContext({
    viewport,
    hasTouch,
    isMobile,
    reducedMotion,
  });

  if (saveData) {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        configurable: true,
        get: () => ({ saveData: true, effectiveType: "4g", downlink: 10 }),
      });
    });
  }

  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const cinematicRequests = [];
  const range206Responses = [];

  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`${m.text()} (${m.location()?.url ?? ""})`);
  });
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  page.on("request", (req) => {
    const u = req.url();
    if (u.includes("/media/cinematic")) {
      cinematicRequests.push(u);
    }
  });
  page.on("response", (res) => {
    const u = res.url();
    if (u.includes("/media/cinematic-video/") && u.endsWith(".mp4")) {
      range206Responses.push({
        url: u.replace(BASE_URL, ""),
        status: res.status(),
        contentRange: res.headers()["content-range"] ?? null,
      });
    }
  });

  if (throttleMbps !== null) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.clearBrowserCache");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: latencyMs,
      downloadThroughput: Math.round((throttleMbps * 1_000_000) / 8),
      uploadThroughput: Math.round((throttleMbps * 1_000_000) / 16),
    });
  }

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  const initial = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      eligible: stage?.getAttribute("data-cinematic-eligible"),
      reason: stage?.getAttribute("data-cinematic-eligibility-reason"),
      renderer: stage?.getAttribute("data-cinematic-renderer"),
      lenis: stage?.getAttribute("data-cinematic-lenis"),
      wireBytes: Number(stage?.getAttribute("data-cinematic-wire-bytes") ?? 0),
    };
  });

  // Scroll through key milestones when eligible & active
  if (initial.eligible === "true" && initial.mode !== "editorial" && scrollSteps.length) {
    const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    for (const frac of scrollSteps) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * frac));
      await page.waitForTimeout(550);
    }
  }

  const finalState = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    const perfEntries = performance
      .getEntriesByType("resource")
      .filter((e) => e.name.includes("/media/cinematic"));
    const wirePerfBytes = perfEntries.reduce((s, e) => s + (e.transferSize || 0), 0);
    const diagText = document.querySelector("[data-diagnostics-panel]")?.textContent ?? "";
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      renderer: stage?.getAttribute("data-cinematic-renderer"),
      lenis: stage?.getAttribute("data-cinematic-lenis"),
      progress: Number(stage?.getAttribute("data-cinematic-progress")),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      drawnFrame: stage?.getAttribute("data-cinematic-drawn-frame"),
      attrWireBytes: Number(stage?.getAttribute("data-cinematic-wire-bytes") ?? 0),
      wirePerfBytes,
      diagText,
    };
  });

  await context.close();
  return {
    label,
    initial,
    finalState,
    cinematicRequestCount: cinematicRequests.length,
    premiumRequests: cinematicRequests.filter((u) => u.includes("premium")).length,
    standardRequests: cinematicRequests.filter((u) => u.includes("standard")).length,
    range206Count: range206Responses.filter((r) => r.status === 206).length,
    sampleRanges: range206Responses.slice(0, 6),
    consoleErrors,
    pageErrors,
  };
}

async function runDesktopHeroAndSkipTest(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => pageErrors.push(String(e)));

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => {
      const s = document.getElementById("entrance");
      const m = s?.getAttribute("data-cinematic-mode");
      const drawn = s?.getAttribute("data-cinematic-drawn-frame");
      return (m === "60fps" || m === "30fps") && drawn !== "";
    },
    null,
    { timeout: 15000 }
  );
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "final-desktop-home.png") });

  // Test mouse wheel responsiveness forward and reverse with Lenis
  for (let i = 0; i < 6; i += 1) {
    await page.mouse.wheel(0, 520);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(500);
  const afterFwdWheel = await page.evaluate(() => ({
    progress: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-progress")),
    lenis: document.getElementById("entrance")?.getAttribute("data-cinematic-lenis"),
    drawn: document.getElementById("entrance")?.getAttribute("data-cinematic-drawn-frame"),
  }));
  assert(afterFwdWheel.lenis === "active", `Expected Lenis active, got ${afterFwdWheel.lenis}`);
  assert(afterFwdWheel.progress > 0.1, `Expected forward wheel progress > 0.1, got ${afterFwdWheel.progress}`);

  for (let i = 0; i < 3; i += 1) {
    await page.mouse.wheel(0, -400);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(500);
  const afterRevWheel = await page.evaluate(() => ({
    progress: Number(document.getElementById("entrance")?.getAttribute("data-cinematic-progress")),
  }));
  assert(afterRevWheel.progress < afterFwdWheel.progress, "Reverse wheel scroll failed to reduce progress");

  // Test Skip Intro control
  const skipBtn = page.locator("[data-skip-cinematic]");
  await skipBtn.waitFor({ state: "visible" });
  await skipBtn.click();
  await page.waitForTimeout(450);
  const afterSkip = await page.evaluate(() => ({
    mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
    videoSrc: document.querySelector("#entrance video")?.getAttribute("src"),
  }));
  assert(afterSkip.mode === "editorial", `Skip failed to switch mode to editorial: ${afterSkip.mode}`);
  assert(!afterSkip.videoSrc, "Skip failed to clear active <video> src");
  assert(consoleErrors.length === 0 && pageErrors.length === 0, `Errors: ${consoleErrors} ${pageErrors}`);

  await context.close();
  return { afterFwdWheel, afterRevWheel, afterSkip };
}

async function runPreviewPageCheck(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => pageErrors.push(String(e)));

  await page.goto(`${BASE_URL}/dev/preview`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.click("button:has-text('S5')");
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "final-dev-preview.png") });
  await page.click("button:has-text('Standard Video (30 FPS MP4)')");
  await page.waitForTimeout(400);
  await page.click("button:has-text('Frames Rollback (30 FPS WebP)')");
  await page.waitForTimeout(500);
  await page.click("button:has-text('Lenis Scroll:')");
  await page.waitForTimeout(200);

  assert(consoleErrors.length === 0 && pageErrors.length === 0, `Preview errors: ${consoleErrors} ${pageErrors}`);
  await context.close();
  return { status: "ok" };
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  try {
    console.log("1/5 Testing desktop default (video + Lenis + skip intro)...");
    const desktopFlow = await runDesktopHeroAndSkipTest(browser);

    console.log("2/5 Testing /dev/preview comparison workbench...");
    const preview = await runPreviewPageCheck(browser);

    console.log("3/5 Testing zero-request gates (mobile, landscape phone, reduced-motion, save-data)...");
    const mobile = await measureCinematicSession(browser, "mobile-390x844", {
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const landscapePhone = await measureCinematicSession(browser, "landscape-phone-844x390", {
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    const reducedMotion = await measureCinematicSession(browser, "reduced-motion", {
      reducedMotion: "reduce",
    });
    const saveData = await measureCinematicSession(browser, "save-data", {
      saveData: true,
    });

    assert(mobile.cinematicRequestCount === 0, `Mobile leaked ${mobile.cinematicRequestCount} cinematic requests`);
    assert(landscapePhone.cinematicRequestCount === 0, `Landscape phone leaked requests`);
    assert(reducedMotion.cinematicRequestCount === 0, `Reduced-motion leaked requests`);
    assert(saveData.cinematicRequestCount === 0, `Save-Data leaked requests`);

    console.log("4/5 Testing CDP throttling (5, 10, 20 Mbps)...");
    const net5 = await measureCinematicSession(browser, "net-5mbps", { throttleMbps: 5, latencyMs: 70 });
    const net10 = await measureCinematicSession(browser, "net-10mbps", { throttleMbps: 10, latencyMs: 50 });
    const net20 = await measureCinematicSession(browser, "net-20mbps", { throttleMbps: 20, latencyMs: 35 });

    console.log("5/5 Testing frames rollback (?renderer=frames&mode=30fps)...");
    const framesRollback = await measureCinematicSession(browser, "frames-rollback-30fps", {
      url: `${BASE_URL}/?renderer=frames&mode=30fps`,
      scrollSteps: [0.1, 0.25, 0.1],
    });

    const summary = {
      desktopFlow,
      preview,
      gatingZeroRequests: {
        mobile: mobile.cinematicRequestCount,
        landscapePhone: landscapePhone.cinematicRequestCount,
        reducedMotion: reducedMotion.cinematicRequestCount,
        saveData: saveData.cinematicRequestCount,
      },
      throttling4G: [net5, net10, net20].map((n) => ({
        label: n.label,
        selectedMode: n.initial.mode,
        range206Count: n.range206Count,
        premiumRequests: n.premiumRequests,
        standardRequests: n.standardRequests,
        wirePerfBytes: n.finalState.wirePerfBytes,
        attrWireBytes: n.finalState.attrWireBytes,
        finalTime: n.finalState.time,
        drawnFrame: n.finalState.drawnFrame,
        sampleRanges: n.sampleRanges,
      })),
      framesRollback: {
        mode: framesRollback.finalState.mode,
        renderer: framesRollback.finalState.renderer,
        drawnFrame: framesRollback.finalState.drawnFrame,
        wirePerfBytes: framesRollback.finalState.wirePerfBytes,
      },
    };

    fs.writeFileSync(
      path.join(ARTIFACT_DIR, "final-phase01-verification.json"),
      JSON.stringify(summary, null, 2)
    );
    console.log("FINAL PHASE 01 VERIFICATION PASSED:");
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

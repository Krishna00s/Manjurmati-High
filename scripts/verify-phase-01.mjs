import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = path.resolve("verification-artifacts");
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const DEV_URL = process.env.DEV_URL || "http://127.0.0.1:3000";
const PROD_URL = process.env.PROD_URL || "http://127.0.0.1:3001";

const SHOT_BOUNDARIES = [
  0, 540, 706, 842, 1132, 1270, 1437, 1498, 1661, 1801, 2281, 2632, 2967,
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function runDevDiagnosticsChecks(browser) {
  const results = {};
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(`${msg.text()} (${msg.location()?.url ?? ""})`);
    }
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));

  await page.goto(DEV_URL, { waitUntil: "networkidle" });
  try {
    await page.waitForFunction(
      () => {
        const stage = document.getElementById("entrance");
        const mode = stage?.getAttribute("data-cinematic-mode");
        const drawn = stage?.getAttribute("data-cinematic-drawn-frame");
        return (mode === "30fps" || mode === "60fps") && drawn !== "";
      },
      null,
      { timeout: 15000 }
    );
  } catch (err) {
    const diagSnapshot = await page.evaluate(() => ({
      mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
      drawn: document.getElementById("entrance")?.getAttribute("data-cinematic-drawn-frame"),
      diag: document.querySelector("[data-diagnostics-panel]")?.textContent,
    }));
    throw new Error(`Dev waitForFunction failed: ${JSON.stringify(diagSnapshot)} (${err.message})`);
  }

  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, "desktop-hero.png"),
  });

  const initialStage = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    const title = document.querySelector("[data-opening-typography]");
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      eligible: stage?.getAttribute("data-cinematic-eligible"),
      progress: Number(stage?.getAttribute("data-cinematic-progress")),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      canvasSize: stage?.getAttribute("data-cinematic-canvas-size"),
      titleOpacity: title ? Number(getComputedStyle(title).opacity) : null,
      diagText:
        document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
    };
  });
  results.initialDevStage = initialStage;

  const scrollInfo = await page.evaluate(() => ({
    maxScroll: document.documentElement.scrollHeight - window.innerHeight,
  }));
  assert(
    scrollInfo.maxScroll > 4000,
    `Expected pinned scroll height > 4000px for 49.45s sequence, got ${scrollInfo.maxScroll}`
  );

  // Verify title fade before gate opens (~5s)
  await page.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(scrollInfo.maxScroll * 0.16)
  );
  await page.waitForTimeout(500);
  const midFadeState = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    const title = document.querySelector("[data-opening-typography]");
    return {
      progress: Number(stage?.getAttribute("data-cinematic-progress")),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      frame: Number(stage?.getAttribute("data-cinematic-frame")),
      titleOpacity: title ? Number(getComputedStyle(title).opacity) : null,
    };
  });
  assert(
    midFadeState.time > 5.0 && (midFadeState.titleOpacity ?? 1) < 0.05,
    `Title must fade before gate opens (~5s). Got time=${midFadeState.time}, opacity=${midFadeState.titleOpacity}`
  );

  // Verify all 12 shot boundaries across the 49.45s timeline
  const shotChecks = [];
  for (let i = 0; i < SHOT_BOUNDARIES.length - 1; i += 1) {
    const startF = SHOT_BOUNDARIES[i];
    const endExcl = SHOT_BOUNDARIES[i + 1];
    const midFrac = ((startF + endExcl) * 0.5) / 2967;
    // ScrollTrigger spans first SCROLL_TRACK_PX (4900px) before releasing into #editorial-arrival
    const targetY = Math.round(4900 * midFrac);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(180);
    const shotInfo = await page.evaluate(() => {
      const stage = document.getElementById("entrance");
      return {
        srcFrame: Number(stage?.getAttribute("data-cinematic-source-frame")),
        time: Number(stage?.getAttribute("data-cinematic-time")),
        drawn: stage?.getAttribute("data-cinematic-drawn-frame"),
      };
    });
    assert(
      shotInfo.srcFrame >= startF && shotInfo.srcFrame < endExcl,
      `Shot ${i + 1} expected frame in [${startF}, ${endExcl}), got ${shotInfo.srcFrame}`
    );
    shotChecks.push({ shot: i + 1, ...shotInfo });
  }
  results.shotChecks = shotChecks;

  // Mode switching preserving identical sourceTime at ~50%
  await page.evaluate((y) => window.scrollTo(0, y), 2450);
  await page.waitForTimeout(400);
  const beforeSwitch = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      progress: Number(stage?.getAttribute("data-cinematic-progress")),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      srcFrame: Number(stage?.getAttribute("data-cinematic-source-frame")),
      tierFrame: Number(stage?.getAttribute("data-cinematic-frame")),
    };
  });

  await page.getByRole("button", { name: "30fps", exact: true }).click();
  await page.waitForTimeout(350);
  const afterSwitch30 = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      srcFrame: Number(stage?.getAttribute("data-cinematic-source-frame")),
      tierFrame: Number(stage?.getAttribute("data-cinematic-frame")),
    };
  });
  assert(afterSwitch30.mode === "30fps", `Expected 30fps, got ${afterSwitch30.mode}`);
  assert(
    Math.abs(afterSwitch30.time - beforeSwitch.time) < 0.15,
    `Time drifted on switch to 30fps: ${beforeSwitch.time} -> ${afterSwitch30.time}`
  );

  await page.getByRole("button", { name: "editorial", exact: true }).click();
  await page.waitForTimeout(200);
  const afterSwitchEditorial = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      time: Number(stage?.getAttribute("data-cinematic-time")),
    };
  });
  assert(afterSwitchEditorial.mode === "editorial", "Expected editorial mode");

  await page.getByRole("button", { name: "60fps", exact: true }).click();
  await page.waitForTimeout(400);
  const afterSwitch60 = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      srcFrame: Number(stage?.getAttribute("data-cinematic-source-frame")),
      tierFrame: Number(stage?.getAttribute("data-cinematic-frame")),
    };
  });
  assert(afterSwitch60.mode === "60fps", `Expected 60fps, got ${afterSwitch60.mode}`);
  assert(
    Math.abs(afterSwitch60.time - beforeSwitch.time) < 0.15,
    `Time drifted on switch to 60fps: ${beforeSwitch.time} -> ${afterSwitch60.time}`
  );

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, "desktop-mid-scroll.png"),
  });

  // Final frame rendering at end of pin (4900px) and release into arrival
  await page.evaluate(() => window.scrollTo(0, 4900));
  await page.waitForTimeout(450);
  const finalFrameState = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    return {
      progress: Number(stage?.getAttribute("data-cinematic-progress")),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      srcFrame: Number(stage?.getAttribute("data-cinematic-source-frame")),
      tierFrame: Number(stage?.getAttribute("data-cinematic-frame")),
      drawn: stage?.getAttribute("data-cinematic-drawn-frame"),
    };
  });
  assert(
    finalFrameState.srcFrame === 2966 && finalFrameState.tierFrame === 2966,
    `Expected final source frame 2966, got ${JSON.stringify(finalFrameState)}`
  );
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, "desktop-final-frame.png"),
  });

  await page.evaluate((y) => window.scrollTo(0, y), scrollInfo.maxScroll);
  await page.waitForTimeout(300);
  const arrivalTop = await page.evaluate(
    () => document.getElementById("editorial-arrival")?.getBoundingClientRect().top ?? 9999
  );
  assert(arrivalTop < 900, `Expected pin release into #editorial-arrival, top=${arrivalTop}`);

  // Repeated rapid forward/reverse scroll sweeps & heap memory stability check
  const memBefore = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
  for (let sweep = 0; sweep < 4; sweep += 1) {
    for (const y of [400, 1800, 3400, 4850, 2900, 1100, 0]) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(70);
    }
  }
  await page.waitForTimeout(350);
  const memAfter = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
  const diagAfterSweeps = await page.evaluate(
    () => document.querySelector("[data-diagnostics-panel]")?.textContent ?? ""
  );

  // Simulated failure downgrade
  await page.getByRole("button", { name: "Fail: OFF" }).click();
  for (const y of [1500, 2700, 4100]) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(300);
  const afterFailure = await page.evaluate(() => ({
    mode: document.getElementById("entrance")?.getAttribute("data-cinematic-mode"),
    diag: document.querySelector("[data-diagnostics-panel]")?.textContent ?? "",
  }));

  assert(consoleErrors.length === 0, `Dev console errors: ${consoleErrors.join("; ")}`);
  assert(pageErrors.length === 0, `Dev page errors: ${pageErrors.join("; ")}`);

  results.midFadeState = midFadeState;
  results.modeSwitch = {
    beforeSwitch,
    afterSwitch30,
    afterSwitchEditorial,
    afterSwitch60,
  };
  results.finalFrameState = finalFrameState;
  results.arrivalTop = arrivalTop;
  results.memoryBytes = { before: memBefore, after: memAfter };
  results.diagAfterSweeps = diagAfterSweeps;
  results.afterFailure = afterFailure;

  await context.close();
  return results;
}

async function runProdScenario(browser, name, options) {
  const context = await browser.newContext(options.contextOptions);
  await context.addInitScript(() => {
    window.__measuredLcpMs = null;
    try {
      const po = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length > 0) {
          window.__measuredLcpMs = entries[entries.length - 1].startTime;
        }
      });
      po.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {
      // ignore
    }
  });
  if (options.initScript) {
    await context.addInitScript(options.initScript);
  }
  const page = await context.newPage();

  if (options.routeHandler) {
    await page.route("**/*", options.routeHandler);
  }

  if (options.cdpNetwork) {
    const client = await context.newCDPSession(page);
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions", options.cdpNetwork);
  }

  const requests = [];
  const consoleErrors = [];
  const pageErrors = [];

  page.on("request", (req) => requests.push(req.url()));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !options.allowConsoleErrors) {
      consoleErrors.push(`${msg.text()} (${msg.location()?.url ?? ""})`);
    }
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));

  const targetUrl = options.url ?? PROD_URL;
  await page.goto(targetUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(options.waitMs ?? 1200);

  if (options.scrollToY !== undefined) {
    await page.evaluate((y) => window.scrollTo(0, y), options.scrollToY);
    await page.waitForTimeout(500);
  }

  if (options.screenshot) {
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, options.screenshot),
    });
  }

  const state = await page.evaluate(() => {
    const stage = document.getElementById("entrance");
    const h1 = document.querySelector("h1");
    const canvas = stage?.querySelector("canvas");
    const poster = stage?.querySelector("img");
    const diag = document.querySelector("[data-diagnostics-panel]");
    const navEntries = performance.getEntriesByType("navigation");
    const layoutShifts = performance
      .getEntriesByType("layout-shift")
      .filter((e) => !e.hadRecentInput)
      .reduce((sum, e) => sum + e.value, 0);

    const canvasRect = canvas ? canvas.getBoundingClientRect() : null;
    const canvasComputed = canvas ? getComputedStyle(canvas) : null;
    const posterComputed = poster ? getComputedStyle(poster) : null;

    return {
      mode: stage?.getAttribute("data-cinematic-mode"),
      eligible: stage?.getAttribute("data-cinematic-eligible"),
      reason: stage?.getAttribute("data-cinematic-eligibility-reason"),
      time: Number(stage?.getAttribute("data-cinematic-time")),
      srcFrame: Number(stage?.getAttribute("data-cinematic-source-frame")),
      tierFrame: Number(stage?.getAttribute("data-cinematic-frame")),
      drawnFrame: stage?.getAttribute("data-cinematic-drawn-frame"),
      hasCanvas: Boolean(canvas),
      canvasWidth: canvas?.width ?? 0,
      canvasHeight: canvas?.height ?? 0,
      canvasDomWidth: canvasRect?.width ?? 0,
      canvasDomHeight: canvasRect?.height ?? 0,
      canvasFilter: canvasComputed?.filter ?? null,
      posterWidth: poster?.naturalWidth ?? 0,
      posterHeight: poster?.naturalHeight ?? 0,
      posterObjectFit: posterComputed?.objectFit ?? null,
      posterFilter: posterComputed?.filter ?? null,
      hasDiagPanel: Boolean(diag),
      h1Text: h1?.textContent?.trim(),
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      lcpMs: window.__measuredLcpMs ?? null,
      cls: layoutShifts,
      domContentLoadedMs: navEntries[0]?.domContentLoadedEventEnd ?? null,
    };
  });

  const cinematicRequests = requests.filter(
    (u) => u.includes("/media/cinematic/") || u.includes("manifest.json")
  );
  const obsolete720Requests = requests.filter((u) => u.includes("720p-30fps"));
  assert(
    obsolete720Requests.length === 0,
    `${name}: Obsolete 720p asset requested: ${obsolete720Requests.join(", ")}`
  );

  // Check zero stretching & zero unintended CSS filters on canvas & poster
  assert(state.posterWidth === 1920 && state.posterHeight === 1080, `${name}: Poster must be 1920x1080`);
  assert(state.posterObjectFit === "cover", `${name}: Poster must use object-cover`);
  assert(state.posterFilter === "none", `${name}: Unintended poster filter ${state.posterFilter}`);

  if (state.mode !== "editorial" && state.hasCanvas && state.canvasWidth > 0 && state.canvasHeight > 0) {
    const backingAspect = state.canvasWidth / state.canvasHeight;
    const domAspect = state.canvasDomWidth / state.canvasDomHeight;
    assert(
      Math.abs(backingAspect - domAspect) < 0.02,
      `${name}: Canvas aspect ratio mismatch (${backingAspect} vs ${domAspect}) -> risk of stretching`
    );
    assert(
      state.canvasWidth <= 1920 && state.canvasHeight <= 1080,
      `${name}: Canvas exceeded 1920x1080 cap (${state.canvasWidth}x${state.canvasHeight})`
    );
    assert(
      state.canvasFilter === "none",
      `${name}: Unintended canvas CSS filter (${state.canvasFilter})`
    );
  }

  if (options.assertZeroCinematic) {
    assert(cinematicRequests.length === 0, `${name}: Expected 0 cinematic requests, got ${cinematicRequests.length}`);
    assert(state.mode === "editorial", `${name}: Expected editorial mode, got ${state.mode}`);
    assert(!state.hasCanvas, `${name}: Canvas must not mount when ineligible`);
  }

  if (options.expectedMode) {
    assert(state.mode === options.expectedMode, `${name}: Expected mode ${options.expectedMode}, got ${state.mode}`);
  }

  assert(!state.overflowX, `${name}: Horizontal overflow`);
  assert(!state.hasDiagPanel, `${name}: DiagnosticsPanel must NOT render in prod`);
  assert(consoleErrors.length === 0, `${name}: Console errors: ${consoleErrors.join("; ")}`);
  assert(pageErrors.length === 0, `${name}: Page errors: ${pageErrors.join("; ")}`);

  await context.close();
  return {
    name,
    state,
    totalRequests: requests.length,
    cinematicRequestsCount: cinematicRequests.length,
    cinematicRequestsSample: cinematicRequests.slice(0, 6),
  };
}

async function runKeyboardAndNavigationCheck(browser) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto(PROD_URL, { waitUntil: "networkidle" });

  const menuBtn = page.getByRole("button", { name: "Menu" });
  await menuBtn.focus();
  await page.keyboard.press("Enter");
  assert(await page.locator("#phase-01-navigation").isVisible(), "Menu open via Enter");

  await page.keyboard.press("Escape");
  assert(await page.locator("#phase-01-navigation").isHidden(), "Menu close via Escape");

  await menuBtn.click();
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await page.waitForTimeout(300);
  const hashAfterClick = await page.evaluate(() => window.location.hash);
  assert(hashAfterClick === "#editorial-arrival", `Expected #editorial-arrival, got ${hashAfterClick}`);

  await page.goBack();
  await page.waitForTimeout(200);
  await page.goForward();
  await page.waitForTimeout(200);

  await context.close();
  return { keyboardMenuOk: true, hashAfterClick };
}

async function main() {
  const modeArg = process.argv.includes("--mode")
    ? process.argv[process.argv.indexOf("--mode") + 1]
    : "all";

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--enable-precise-memory-info"],
  });

  try {
    const outPath = path.join(ARTIFACT_DIR, "verification-results-v2.json");
    let summary = fs.existsSync(outPath)
      ? JSON.parse(fs.readFileSync(outPath, "utf8"))
      : {};

    if (modeArg === "dev" || modeArg === "all") {
      summary.devResults = await runDevDiagnosticsChecks(browser);
    }

    if (modeArg === "prod" || modeArg === "all") {
      const prodDesktopAuto = await runProdScenario(browser, "prod-desktop-auto-1440", {
        contextOptions: { viewport: { width: 1440, height: 900 } },
        waitMs: 1800,
      });

      const prodDesktopDpr2 = await runProdScenario(browser, "prod-desktop-dpr2-1440", {
        contextOptions: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
        waitMs: 1600,
      });

      const prodForced60Final = await runProdScenario(browser, "prod-forced-60fps-final", {
        url: `${PROD_URL}/?mode=60fps`,
        contextOptions: { viewport: { width: 1920, height: 1080 } },
        expectedMode: "60fps",
        scrollToY: 4900,
        waitMs: 1200,
      });
      assert(
        prodForced60Final.state.srcFrame === 2966 && prodForced60Final.state.tierFrame === 2966,
        `Forced 60fps final frame mismatch: ${JSON.stringify(prodForced60Final.state)}`
      );

      const prodForced30Final = await runProdScenario(browser, "prod-forced-30fps-final", {
        url: `${PROD_URL}/?mode=30fps`,
        contextOptions: { viewport: { width: 1440, height: 900 } },
        expectedMode: "30fps",
        scrollToY: 4900,
        waitMs: 1200,
      });
      assert(
        prodForced30Final.state.srcFrame === 2966 && prodForced30Final.state.tierFrame === 1483,
        `Forced 30fps final frame mismatch: ${JSON.stringify(prodForced30Final.state)}`
      );

      const prodMobilePortrait = await runProdScenario(browser, "prod-mobile-portrait", {
        contextOptions: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
        assertZeroCinematic: true,
        screenshot: "mobile-portrait.png",
      });

      const prodMobileLandscape = await runProdScenario(browser, "prod-mobile-landscape", {
        contextOptions: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
        assertZeroCinematic: true,
      });

      const prodReducedMotion = await runProdScenario(browser, "prod-reduced-motion", {
        contextOptions: { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" },
        assertZeroCinematic: true,
      });

      const prodSaveData = await runProdScenario(browser, "prod-save-data", {
        contextOptions: { viewport: { width: 1440, height: 900 } },
        initScript: () => {
          Object.defineProperty(navigator, "connection", {
            configurable: true,
            get: () => ({ saveData: true, effectiveType: "4g", downlink: 10 }),
          });
        },
        assertZeroCinematic: true,
      });

      const prodThrottledSlow = await runProdScenario(browser, "prod-throttled-2mbps", {
        contextOptions: { viewport: { width: 1366, height: 768 } },
        cdpNetwork: {
          offline: false,
          downloadThroughput: (2.0 * 1024 * 1024) / 8,
          uploadThroughput: (750 * 1024) / 8,
          latency: 150,
        },
        expectedMode: "editorial",
        waitMs: 3200,
      });

      const prodFailedManifest = await runProdScenario(browser, "prod-failed-manifest", {
        contextOptions: { viewport: { width: 1440, height: 900 } },
        routeHandler: (route) => {
          if (route.request().url().includes("/media/cinematic/")) {
            return route.abort("failed");
          }
          return route.continue();
        },
        allowConsoleErrors: true,
        expectedMode: "editorial",
        waitMs: 1200,
      });

      const keyboardNav = await runKeyboardAndNavigationCheck(browser);

      Object.assign(summary, {
        prodDesktopAuto,
        prodDesktopDpr2,
        prodForced60Final,
        prodForced30Final,
        prodMobilePortrait,
        prodMobileLandscape,
        prodReducedMotion,
        prodSaveData,
        prodThrottledSlow,
        prodFailedManifest,
        keyboardNav,
      });
    }

    fs.writeFileSync(outPath, JSON.stringify(summary, null, 2));
    console.log(`PHASE 01.1 VERIFICATION (${modeArg}) PASSED`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

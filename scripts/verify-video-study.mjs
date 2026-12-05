import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://127.0.0.1:3000";
const VIDEO_MANIFEST_PATH = path.resolve(
  "verification-artifacts/video-study/video-manifest.json"
);

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1))];
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(VIDEO_MANIFEST_PATH, "utf8"));
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--enable-precise-memory-info"],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(`${m.text()} (${m.location()?.url ?? ""})`);
    });
    page.on("pageerror", (e) => pageErrors.push(String(e)));

    console.log("1/4 Loading /dev/video-fidelity...");
    await page.goto(`${BASE_URL}/dev/video-fidelity`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => {
      const canvases = document.querySelectorAll("canvas");
      const vidCanvas = canvases[0];
      if (!vidCanvas || vidCanvas.width === 0) return false;
      const ctx = vidCanvas.getContext("2d");
      if (!ctx) return false;
      const px = ctx.getImageData(960, 540, 1, 1).data;
      return px[0] + px[1] + px[2] > 0;
    }, { timeout: 15000 });
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.resolve("verification-artifacts/dev-video-fidelity.png"),
    });

    console.log("2/4 Probing browser codec & hardware decode support...");
    const capabilities = await page.evaluate(async () => {
      const items = [
        { name: "H.264 High L5.0 60fps", codec: "avc1.640032", contentType: 'video/mp4; codecs="avc1.640032"', fps: 60 },
        { name: "VP9 Profile 0 60fps", codec: "vp09.00.41.08", contentType: 'video/webm; codecs="vp09.00.41.08"', fps: 60 },
        { name: "AV1 Main 60fps", codec: "av01.0.08M.08", contentType: 'video/mp4; codecs="av01.0.08M.08"', fps: 60 },
      ];
      const out = [];
      const testVid = document.createElement("video");
      for (const it of items) {
        const canPlay = testVid.canPlayType(it.contentType);
        const mc = navigator.mediaCapabilities
          ? await navigator.mediaCapabilities.decodingInfo({
              type: "file",
              video: {
                contentType: it.contentType,
                width: 1920,
                height: 1080,
                bitrate: 20_000_000,
                framerate: it.fps,
              },
            }).catch(() => null)
          : null;
        const hw = typeof VideoDecoder !== "undefined"
          ? await VideoDecoder.isConfigSupported({
              codec: it.codec,
              codedWidth: 1920,
              codedHeight: 1080,
              hardwareAcceleration: "prefer-hardware",
            }).catch(() => ({ supported: false }))
          : { supported: false };
        const sw = typeof VideoDecoder !== "undefined"
          ? await VideoDecoder.isConfigSupported({
              codec: it.codec,
              codedWidth: 1920,
              codedHeight: 1080,
              hardwareAcceleration: "prefer-software",
            }).catch(() => ({ supported: false }))
          : { supported: false };
        out.push({
          name: it.name,
          canPlay,
          mediaCapabilities: mc,
          webcodecsHw: Boolean(hw.supported),
          webcodecsSw: Boolean(sw.supported),
        });
      }
      return out;
    });

    const testIds = [
      "h264_60fps_gop025",
      "h264_60fps_gop050",
      "h264_60fps_gop100",
      "h264_60fps_allintra",
      "h264_30fps_gop050",
      "vp9_60fps_gop050",
      "vp9_30fps_gop050",
      "av1_60fps_gop050",
      "av1_30fps_gop050",
    ];
    const targetVariants = manifest.variants.filter((v) => testIds.includes(v.id));

    console.log("3/4 Running HTMLVideoElement seek & accuracy benchmarks...");
    const htmlVideoResults = [];
    for (const v of targetVariants) {
      for (const cacheMode of ["cold", "warm"]) {
        if (cacheMode === "cold" && !["h264_60fps_gop050", "h264_60fps_allintra", "vp9_60fps_gop050", "av1_60fps_gop050"].includes(v.id)) {
          continue;
        }
        console.log(`  HTMLVideo: ${v.id} (${cacheMode})...`);
        const bench = await page.evaluate(async ({ variant, cacheMode: cm }) => {
          performance.clearResourceTimings();
          const memBefore = performance.memory?.usedJSHeapSize ?? null;
          const video = document.createElement("video");
          video.muted = true;
          video.playsInline = true;
          video.preload = "auto";
          video.src = `/api/dev/video-asset?id=${variant.id}&ext=${variant.ext}&cache=${cm}&bust=${cm === "cold" ? Date.now() : "1"}`;

          const canvas = document.createElement("canvas");
          canvas.width = 1920;
          canvas.height = 1080;
          const ctx = canvas.getContext("2d", { alpha: false });

          const tLoad0 = performance.now();
          await new Promise((resolve, reject) => {
            const tid = setTimeout(() => reject(new Error(`Timeout loading ${variant.id}`)), 15000);
            video.addEventListener("loadeddata", () => { clearTimeout(tid); resolve(); }, { once: true });
            video.addEventListener("error", () => { clearTimeout(tid); reject(new Error(`Video load error: ${variant.id}`)); }, { once: true });
          });
          const loadedDataMs = performance.now() - tLoad0;

          async function seekAndMeasure(targetFrame) {
            const targetTime = Math.max(0.001, targetFrame / variant.fps);
            // Ensure currentTime differs slightly so seeked always fires
            if (Math.abs(video.currentTime - targetTime) < 0.0005) {
              video.currentTime = targetTime + 0.002;
              await new Promise((r) => setTimeout(r, 30));
            }
            const t0 = performance.now();
            let rvfMeta = null;
            await new Promise((resolve) => {
              let done = false;
              const finish = () => {
                if (done) return;
                done = true;
                resolve();
              };
              const timeout = setTimeout(finish, 2000);
              if (typeof video.requestVideoFrameCallback === "function") {
                video.requestVideoFrameCallback((_now, meta) => {
                  rvfMeta = meta;
                  clearTimeout(timeout);
                  finish();
                });
              }
              video.addEventListener(
                "seeked",
                () => {
                  setTimeout(() => { clearTimeout(timeout); finish(); }, 40);
                },
                { once: true }
              );
              video.currentTime = targetTime;
            });
            const seekMs = performance.now() - t0;
            const tDraw = performance.now();
            ctx.drawImage(video, 0, 0, 1920, 1080);
            const drawMs = performance.now() - tDraw;
            const actualTime = rvfMeta?.mediaTime ?? video.currentTime;
            const actualFrame = Math.round(actualTime * variant.fps);
            return {
              requestedFrame: targetFrame,
              actualFrame,
              frameDelta: actualFrame - targetFrame,
              seekMs,
              drawMs,
            };
          }

          const forwardTargets = Array.from({ length: 12 }, (_, i) =>
            Math.min(variant.frameCount - 1, Math.max(1, Math.round((i / 11) * (variant.frameCount - 1))))
          );
          const reverseTargets = [...forwardTargets].reverse();
          const randomTargets = [0.9, 0.04, 0.66, 0.21, 0.99, 0.35, 0.5, 0.08].map((f) =>
            Math.min(variant.frameCount - 1, Math.round(f * (variant.frameCount - 1)))
          );

          const forward = [];
          for (const tf of forwardTargets) forward.push(await seekAndMeasure(tf));
          const reverse = [];
          for (const tf of reverseTargets) reverse.push(await seekAndMeasure(tf));
          const random = [];
          for (const tf of randomTargets) random.push(await seekAndMeasure(tf));

          // Rapid scroll burst (25 seeks spaced 16ms apart)
          const tBurst0 = performance.now();
          let presentedInBurst = 0;
          if (typeof video.requestVideoFrameCallback === "function") {
            const countFrame = () => {
              presentedInBurst += 1;
              if (video.src) video.requestVideoFrameCallback(countFrame);
            };
            video.requestVideoFrameCallback(countFrame);
          }
          for (let i = 0; i < 25; i += 1) {
            video.currentTime = ((i * 2) % 48) + 0.1;
            await new Promise((r) => setTimeout(r, 16));
          }
          await new Promise((r) => setTimeout(r, 200));
          const burstElapsedMs = performance.now() - tBurst0;

          const resEntries = performance
            .getEntriesByType("resource")
            .filter((r) => r.name.includes(variant.id));
          const wireBytes = resEntries.reduce((s, r) => s + (r.transferSize || 0), 0);
          const memAfter = performance.memory?.usedJSHeapSize ?? null;

          video.removeAttribute("src");
          video.load();

          return {
            loadedDataMs,
            forward,
            reverse,
            random,
            presentedInBurst,
            burstElapsedMs,
            resourceCount: resEntries.length,
            wireBytes,
            memBefore,
            memAfter,
          };
        }, { variant: v, cacheMode });

        const fwdMs = bench.forward.map((x) => x.seekMs);
        const revMs = bench.reverse.map((x) => x.seekMs);
        const rndMs = bench.random.map((x) => x.seekMs);
        const allDraws = [...bench.forward, ...bench.reverse, ...bench.random].map((x) => x.drawMs);
        const allDeltas = [...bench.forward, ...bench.reverse, ...bench.random].map((x) =>
          Math.abs(x.frameDelta)
        );
        htmlVideoResults.push({
          id: v.id,
          cacheMode,
          sizeMB: v.sizeMB,
          loadedDataMs: Number(bench.loadedDataMs.toFixed(1)),
          forwardMedianMs: Number(median(fwdMs).toFixed(1)),
          forwardP95Ms: Number(percentile(fwdMs, 0.95).toFixed(1)),
          reverseMedianMs: Number(median(revMs).toFixed(1)),
          reverseP95Ms: Number(percentile(revMs, 0.95).toFixed(1)),
          randomMedianMs: Number(median(rndMs).toFixed(1)),
          randomP95Ms: Number(percentile(rndMs, 0.95).toFixed(1)),
          videoToCanvasDrawMedianMs: Number(median(allDraws).toFixed(2)),
          maxFrameDelta: Math.max(...allDeltas),
          exactFramePct: Number(
            ((allDeltas.filter((d) => d === 0).length / allDeltas.length) * 100).toFixed(1)
          ),
          presentedInBurst25: bench.presentedInBurst,
          wireBytes: bench.wireBytes,
          resourceRequests: bench.resourceCount,
          heapDeltaKB:
            bench.memBefore && bench.memAfter
              ? Number(((bench.memAfter - bench.memBefore) / 1024).toFixed(1))
              : null,
        });
      }
    }

    console.log("4/4 Running WebCodecs Range-GOP benchmarks...");
    const webcodecsIds = [
      "h264_60fps_gop025",
      "h264_60fps_gop050",
      "h264_60fps_gop100",
      "h264_60fps_allintra",
      "h264_30fps_gop050",
      "av1_60fps_gop050",
      "av1_30fps_gop050",
    ];
    const webcodecsVariants = manifest.variants.filter((v) => webcodecsIds.includes(v.id));
    const webcodecsResults = [];

    for (const v of webcodecsVariants) {
      console.log(`  WebCodecs: ${v.id}...`);
      const wc = await page.evaluate(async (variant) => {
        const parseMp4VideoTrack = window.__parseMp4VideoTrack;
        if (!parseMp4VideoTrack) throw new Error("Missing __parseMp4VideoTrack helper");

        // Fetch only the moov header (first 512 KB via HTTP Range, since -movflags +faststart places moov first)
        const tMoov0 = performance.now();
        const moovBuf = await (
          await fetch(`/api/dev/video-asset?id=${variant.id}&ext=${variant.ext}&cache=cold`, {
            headers: { Range: "bytes=0-524287" },
          })
        ).arrayBuffer();
        const moovMs = performance.now() - tMoov0;
        const track = parseMp4VideoTrack(moovBuf);

        const canvas = document.createElement("canvas");
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext("2d", { alpha: false });

        const randomTargets = [0.9, 0.04, 0.66, 0.21, 0.99, 0.35, 0.5, 0.08, 0.78, 0.14].map(
          (f) => Math.min(track.samples.length - 1, Math.round(f * (track.samples.length - 1)))
        );

        const totalSeekLatencies = [];
        const decodeOnlyLatencies = [];
        const gopLengths = [];
        const gopByteSizes = [];
        let exactMatches = 0;

        for (const targetIdx of randomTargets) {
          const sample = track.samples[targetIdx];
          const kfIdx = sample.keyframeIndex;
          const gopCount = targetIdx - kfIdx + 1;
          const firstSample = track.samples[kfIdx];
          const rangeStart = firstSample.offset;
          const rangeEnd = sample.offset + sample.size - 1;
          const gopBytes = rangeEnd - rangeStart + 1;
          gopLengths.push(gopCount);
          gopByteSizes.push(gopBytes);

          const tFetch0 = performance.now();
          const gopBuf = await (
            await fetch(`/api/dev/video-asset?id=${variant.id}&ext=${variant.ext}&cache=cold`, {
              headers: { Range: `bytes=${rangeStart}-${rangeEnd}` },
            })
          ).arrayBuffer();

          const tDec0 = performance.now();
          let outFrame = null;
          await new Promise((resolve, reject) => {
            const dec = new VideoDecoder({
              output: (frame) => {
                if (Math.abs(frame.timestamp - sample.timestampUs) <= 500 || outFrame === null) {
                  outFrame?.close();
                  outFrame = frame;
                } else {
                  frame.close();
                }
              },
              error: reject,
            });
            dec.configure({
              codec: track.codec,
              codedWidth: track.codedWidth,
              codedHeight: track.codedHeight,
              description: track.description.byteLength ? track.description : undefined,
              hardwareAcceleration: "prefer-hardware",
            });
            for (let i = kfIdx; i <= targetIdx; i += 1) {
              const s = track.samples[i];
              const localOff = s.offset - rangeStart;
              dec.decode(
                new EncodedVideoChunk({
                  type: s.isKeyframe ? "key" : "delta",
                  timestamp: s.timestampUs,
                  duration: s.durationUs,
                  data: new Uint8Array(gopBuf, localOff, s.size),
                })
              );
            }
            dec.flush().then(() => {
              dec.close();
              resolve();
            }).catch(reject);
          });
          const decMs = performance.now() - tDec0;
          if (outFrame) {
            if (Math.abs(outFrame.timestamp - sample.timestampUs) <= 500) {
              exactMatches += 1;
            }
            ctx.drawImage(outFrame, 0, 0, 1920, 1080);
            outFrame.close();
          }
          decodeOnlyLatencies.push(decMs);
          totalSeekLatencies.push(performance.now() - tFetch0);
        }

        return {
          codec: track.codec,
          moovBytes: moovBuf.byteLength,
          moovMs,
          decodeOnlyLatencies,
          totalSeekLatencies,
          gopLengths,
          gopByteSizes,
          exactMatches,
          totalTargets: randomTargets.length,
        };
      }, v);

      webcodecsResults.push({
        id: v.id,
        codec: wc.codec,
        sizeMB: v.sizeMB,
        moovFetchMs: Number(wc.moovMs.toFixed(1)),
        decodeOnlyMedianMs: Number(median(wc.decodeOnlyLatencies).toFixed(1)),
        decodeOnlyP95Ms: Number(percentile(wc.decodeOnlyLatencies, 0.95).toFixed(1)),
        rangeSeekTotalMedianMs: Number(median(wc.totalSeekLatencies).toFixed(1)),
        rangeSeekTotalP95Ms: Number(percentile(wc.totalSeekLatencies, 0.95).toFixed(1)),
        avgGopFrames: Number((wc.gopLengths.reduce((a, b) => a + b, 0) / wc.gopLengths.length).toFixed(1)),
        avgGopRangeKB: Number(
          (wc.gopByteSizes.reduce((a, b) => a + b, 0) / wc.gopByteSizes.length / 1024).toFixed(1)
        ),
        exactFramePct: Number(((wc.exactMatches / wc.totalTargets) * 100).toFixed(1)),
      });
    }

    if (consoleErrors.length || pageErrors.length) {
      throw new Error(`Errors: ${consoleErrors.join("; ")} | ${pageErrors.join("; ")}`);
    }

    const reportData = {
      variants: manifest.variants,
      deferred: manifest.deferred,
      capabilities,
      htmlVideoResults,
      webcodecsResults,
    };
    fs.writeFileSync(
      path.resolve("verification-artifacts/video-study/browser-video-results.json"),
      JSON.stringify(reportData, null, 2)
    );
    console.log("VIDEO STUDY BROWSER BENCHMARKS PASSED");
    console.log(JSON.stringify(reportData, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

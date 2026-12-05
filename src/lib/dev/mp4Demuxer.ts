/** Minimal zero-dependency ISO BMFF (MP4) video track demuxer for dev-only WebCodecs benchmarking. */

export interface DemuxedSample {
  readonly index: number;
  readonly offset: number;
  readonly size: number;
  readonly isKeyframe: boolean;
  readonly keyframeIndex: number;
  readonly timestampUs: number;
  readonly durationUs: number;
}

export interface DemuxedVideoTrack {
  readonly codec: string;
  readonly codedWidth: number;
  readonly codedHeight: number;
  readonly description: Uint8Array;
  readonly timescale: number;
  readonly samples: readonly DemuxedSample[];
}

interface Box {
  readonly type: string;
  readonly start: number;
  readonly headerSize: number;
  readonly end: number;
}

function readU32(view: DataView, pos: number): number {
  return view.getUint32(pos, false);
}

function readU64(view: DataView, pos: number): number {
  const hi = view.getUint32(pos, false);
  const lo = view.getUint32(pos + 4, false);
  return hi * 4294967296 + lo;
}

function readBoxType(bytes: Uint8Array, pos: number): string {
  return String.fromCharCode(bytes[pos]!, bytes[pos + 1]!, bytes[pos + 2]!, bytes[pos + 3]!);
}

function iterBoxes(bytes: Uint8Array, view: DataView, start: number, end: number): Box[] {
  const boxes: Box[] = [];
  let cursor = start;
  while (cursor + 8 <= end) {
    let size = readU32(view, cursor);
    const type = readBoxType(bytes, cursor + 4);
    let headerSize = 8;
    if (size === 1) {
      if (cursor + 16 > end) break;
      size = readU64(view, cursor + 8);
      headerSize = 16;
    } else if (size === 0) {
      size = end - cursor;
    }
    if (size < headerSize || cursor + size > end) break;
    boxes.push({ type, start: cursor, headerSize, end: cursor + size });
    cursor += size;
  }
  return boxes;
}

function findBox(
  bytes: Uint8Array,
  view: DataView,
  start: number,
  end: number,
  targetType: string
): Box | null {
  for (const b of iterBoxes(bytes, view, start, end)) {
    if (b.type === targetType) return b;
  }
  return null;
}

export function parseMp4VideoTrack(buffer: ArrayBuffer): DemuxedVideoTrack {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  const moov = findBox(bytes, view, 0, bytes.length, "moov");
  if (!moov) throw new Error("MP4 missing moov atom (ensure -movflags +faststart)");

  const traks = iterBoxes(bytes, view, moov.start + moov.headerSize, moov.end).filter(
    (b) => b.type === "trak"
  );

  for (const trak of traks) {
    const mdia = findBox(bytes, view, trak.start + trak.headerSize, trak.end, "mdia");
    if (!mdia) continue;
    const hdlr = findBox(bytes, view, mdia.start + mdia.headerSize, mdia.end, "hdlr");
    if (!hdlr) continue;
    const handlerType = readBoxType(bytes, hdlr.start + hdlr.headerSize + 8);
    if (handlerType !== "vide") continue;

    const mdhd = findBox(bytes, view, mdia.start + mdia.headerSize, mdia.end, "mdhd");
    if (!mdhd) throw new Error("MP4 missing mdhd");
    const mdhdVersion = bytes[mdhd.start + mdhd.headerSize]!;
    const timescale =
      mdhdVersion === 1
        ? readU32(view, mdhd.start + mdhd.headerSize + 20)
        : readU32(view, mdhd.start + mdhd.headerSize + 12);

    const minf = findBox(bytes, view, mdia.start + mdia.headerSize, mdia.end, "minf");
    if (!minf) throw new Error("MP4 missing minf");
    const stbl = findBox(bytes, view, minf.start + minf.headerSize, minf.end, "stbl");
    if (!stbl) throw new Error("MP4 missing stbl");

    const stsd = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "stsd");
    if (!stsd) throw new Error("MP4 missing stsd");

    // First sample entry inside stsd (after 4-byte version/flags + 4-byte entry_count)
    const entryStart = stsd.start + stsd.headerSize + 8;
    const entryEnd = stsd.end;
    const entries = iterBoxes(bytes, view, entryStart, entryEnd);
    const sampleEntry = entries[0];
    if (!sampleEntry) throw new Error("MP4 stsd empty");

    const entryPayload = sampleEntry.start + sampleEntry.headerSize;
    const codedWidth = view.getUint16(entryPayload + 24, false);
    const codedHeight = view.getUint16(entryPayload + 26, false);

    // VisualSampleEntry has 78 bytes before nested configuration boxes
    const configBoxes = iterBoxes(bytes, view, entryPayload + 78, sampleEntry.end);
    let codec = sampleEntry.type;
    let description = new Uint8Array(0);

    if (sampleEntry.type === "avc1" || sampleEntry.type === "avc3") {
      const avcC = configBoxes.find((b) => b.type === "avcC");
      if (!avcC) throw new Error("MP4 missing avcC");
      description = bytes.slice(avcC.start + avcC.headerSize, avcC.end);
      const profile = description[1]!.toString(16).padStart(2, "0");
      const compat = description[2]!.toString(16).padStart(2, "0");
      const level = description[3]!.toString(16).padStart(2, "0");
      codec = `avc1.${profile}${compat}${level}`;
    } else if (sampleEntry.type === "av01") {
      const av1C = configBoxes.find((b) => b.type === "av1C");
      if (!av1C) throw new Error("MP4 missing av1C");
      description = bytes.slice(av1C.start + av1C.headerSize, av1C.end);
      const seqProfile = (description[1]! >> 5) & 0x07;
      const seqLevelIdx = description[1]! & 0x1f;
      const seqTier = (description[2]! >> 7) & 0x01;
      const tierChar = seqTier === 0 ? "M" : "H";
      const levelStr = String(seqLevelIdx).padStart(2, "0");
      codec = `av01.${seqProfile}.${levelStr}${tierChar}.08`;
    }

    // stsz: sample sizes
    const stsz = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "stsz");
    if (!stsz) throw new Error("MP4 missing stsz");
    const stszPayload = stsz.start + stsz.headerSize;
    const uniformSize = readU32(view, stszPayload + 4);
    const sampleCount = readU32(view, stszPayload + 8);
    const sampleSizes: number[] = new Array(sampleCount);
    for (let i = 0; i < sampleCount; i += 1) {
      sampleSizes[i] =
        uniformSize !== 0 ? uniformSize : readU32(view, stszPayload + 12 + i * 4);
    }

    // stco / co64: chunk offsets
    const stco = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "stco");
    const co64 = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "co64");
    const chunkOffsets: number[] = [];
    if (stco) {
      const p = stco.start + stco.headerSize;
      const cnt = readU32(view, p + 4);
      for (let i = 0; i < cnt; i += 1) {
        chunkOffsets.push(readU32(view, p + 8 + i * 4));
      }
    } else if (co64) {
      const p = co64.start + co64.headerSize;
      const cnt = readU32(view, p + 4);
      for (let i = 0; i < cnt; i += 1) {
        chunkOffsets.push(readU64(view, p + 8 + i * 8));
      }
    } else {
      throw new Error("MP4 missing stco/co64");
    }

    // stsc: sample-to-chunk
    const stsc = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "stsc");
    if (!stsc) throw new Error("MP4 missing stsc");
    const stscPayload = stsc.start + stsc.headerSize;
    const stscCount = readU32(view, stscPayload + 4);
    const stscEntries: { firstChunk: number; samplesPerChunk: number }[] = [];
    for (let i = 0; i < stscCount; i += 1) {
      stscEntries.push({
        firstChunk: readU32(view, stscPayload + 8 + i * 12),
        samplesPerChunk: readU32(view, stscPayload + 8 + i * 12 + 4),
      });
    }

    const sampleOffsets: number[] = new Array(sampleCount);
    let sampleIdx = 0;
    let stscPtr = 0;
    for (let chunkIdx = 0; chunkIdx < chunkOffsets.length && sampleIdx < sampleCount; chunkIdx += 1) {
      const oneBasedChunk = chunkIdx + 1;
      while (
        stscPtr + 1 < stscEntries.length &&
        oneBasedChunk >= stscEntries[stscPtr + 1]!.firstChunk
      ) {
        stscPtr += 1;
      }
      const spc = stscEntries[stscPtr]!.samplesPerChunk;
      let offsetCursor = chunkOffsets[chunkIdx]!;
      for (let j = 0; j < spc && sampleIdx < sampleCount; j += 1) {
        sampleOffsets[sampleIdx] = offsetCursor;
        offsetCursor += sampleSizes[sampleIdx]!;
        sampleIdx += 1;
      }
    }

    // stts: decoding durations
    const stts = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "stts");
    if (!stts) throw new Error("MP4 missing stts");
    const sttsPayload = stts.start + stts.headerSize;
    const sttsEntries = readU32(view, sttsPayload + 4);
    const sampleDurations: number[] = [];
    for (let i = 0; i < sttsEntries; i += 1) {
      const cnt = readU32(view, sttsPayload + 8 + i * 8);
      const dur = readU32(view, sttsPayload + 8 + i * 8 + 4);
      for (let k = 0; k < cnt; k += 1) {
        sampleDurations.push(dur);
      }
    }

    // ctts: optional composition offsets
    const ctts = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "ctts");
    const compOffsets: number[] = new Array(sampleCount).fill(0);
    if (ctts) {
      const cttsPayload = ctts.start + ctts.headerSize;
      const version = bytes[cttsPayload]!;
      const cnt = readU32(view, cttsPayload + 4);
      let idx = 0;
      for (let i = 0; i < cnt && idx < sampleCount; i += 1) {
        const sCnt = readU32(view, cttsPayload + 8 + i * 8);
        const off =
          version === 0
            ? readU32(view, cttsPayload + 8 + i * 8 + 4)
            : view.getInt32(cttsPayload + 8 + i * 8 + 4, false);
        for (let k = 0; k < sCnt && idx < sampleCount; k += 1) {
          compOffsets[idx] = off;
          idx += 1;
        }
      }
    }

    // stss: keyframe (sync sample) table (if absent, every sample is a keyframe!)
    const stss = findBox(bytes, view, stbl.start + stbl.headerSize, stbl.end, "stss");
    const keyframeSet = new Set<number>();
    if (stss) {
      const p = stss.start + stss.headerSize;
      const cnt = readU32(view, p + 4);
      for (let i = 0; i < cnt; i += 1) {
        keyframeSet.add(readU32(view, p + 8 + i * 4) - 1);
      }
    } else {
      for (let i = 0; i < sampleCount; i += 1) {
        keyframeSet.add(i);
      }
    }

    const samples: DemuxedSample[] = new Array(sampleCount);
    let dtsTicks = 0;
    let currentKeyframe = 0;
    for (let i = 0; i < sampleCount; i += 1) {
      const isKf = keyframeSet.has(i);
      if (isKf) currentKeyframe = i;
      const durTicks = sampleDurations[i] ?? sampleDurations[0] ?? 1;
      const ptsTicks = dtsTicks + compOffsets[i]!;
      samples[i] = {
        index: i,
        offset: sampleOffsets[i]!,
        size: sampleSizes[i]!,
        isKeyframe: isKf,
        keyframeIndex: currentKeyframe,
        timestampUs: Math.round((ptsTicks * 1_000_000) / timescale),
        durationUs: Math.round((durTicks * 1_000_000) / timescale),
      };
      dtsTicks += durTicks;
    }

    return {
      codec,
      codedWidth,
      codedHeight,
      description,
      timescale,
      samples,
    };
  }

  throw new Error("MP4 contains no video track");
}

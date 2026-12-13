const R_LEVELS = 6;
const G_LEVELS = 7;
const B_LEVELS = 6;
const NEUTRAL_GRAYS = [42, 85, 170, 212] as const;

const BAYER_4X4 = [
  [-7.5, 0.5, -5.5, 2.5],
  [4.5, -3.5, 6.5, -1.5],
  [-4.5, 3.5, -6.5, 1.5],
  [7.5, -0.5, 5.5, -2.5],
] as const;

function buildGlobalColorTable(): Uint8Array {
  const table = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < R_LEVELS; r += 1) {
    for (let g = 0; g < G_LEVELS; g += 1) {
      for (let b = 0; b < B_LEVELS; b += 1) {
        table[idx * 3] = Math.round((r * 255) / (R_LEVELS - 1));
        table[idx * 3 + 1] = Math.round((g * 255) / (G_LEVELS - 1));
        table[idx * 3 + 2] = Math.round((b * 255) / (B_LEVELS - 1));
        idx += 1;
      }
    }
  }
  for (let i = 0; i < NEUTRAL_GRAYS.length; i += 1) {
    const v = NEUTRAL_GRAYS[i]!;
    table[(252 + i) * 3] = v;
    table[(252 + i) * 3 + 1] = v;
    table[(252 + i) * 3 + 2] = v;
  }
  return table;
}

const GLOBAL_PALETTE = buildGlobalColorTable();

function quantizePixelData(data: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const indices = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const bayerRow = BAYER_4X4[y & 3]!;
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 4;
      const d = bayerRow[x & 3]! * 2.2;
      const r = data[p] ?? 0;
      const g = data[p + 1] ?? 0;
      const b = data[p + 2] ?? 0;

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      if (maxC - minC <= 8) {
        const lum = Math.max(0, Math.min(255, (r + g + b) / 3 + d));
        let bestIdx = 0;
        let bestDist = lum;
        const cubeWhiteDist = Math.abs(255 - lum);
        if (cubeWhiteDist < bestDist) { bestDist = cubeWhiteDist; bestIdx = 251; }
        for (let gi = 0; gi < NEUTRAL_GRAYS.length; gi += 1) {
          const dist = Math.abs(NEUTRAL_GRAYS[gi]! - lum);
          if (dist < bestDist) { bestDist = dist; bestIdx = 252 + gi; }
        }
        indices[y * width + x] = bestIdx;
        continue;
      }

      const ri = Math.max(0, Math.min(5, Math.round(((r + d) * 5) / 255)));
      const gi = Math.max(0, Math.min(6, Math.round(((g + d) * 6) / 255)));
      const bi = Math.max(0, Math.min(5, Math.round(((b + d) * 5) / 255)));
      indices[y * width + x] = (ri * G_LEVELS + gi) * B_LEVELS + bi;
    }
  }
  return indices;
}

function lzwCompressIndices(indices: Uint8Array): Uint8Array {
  const out: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;
  const emit = (code: number, bits: number) => {
    bitBuffer |= code << bitCount;
    bitCount += bits;
    while (bitCount >= 8) {
      out.push(bitBuffer & 0xff);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };

  const HASH_SIZE = 8192;
  const hashKeys = new Int32Array(HASH_SIZE);
  const hashVals = new Int16Array(HASH_SIZE);
  const CLEAR = 256;
  const EOI = 257;
  let nextCode = 258;
  let codeSize = 9;

  const resetTable = () => {
    hashKeys.fill(-1);
    nextCode = 258;
    codeSize = 9;
  };

  resetTable();
  emit(CLEAR, codeSize);

  let prefix = indices[0] ?? 0;
  for (let i = 1; i < indices.length; i += 1) {
    const suffix = indices[i]!;
    const key = (prefix << 8) | suffix;
    let slot = ((key * 2654435761) >>> 19) & (HASH_SIZE - 1);
    let found = -1;
    while (hashKeys[slot] !== -1) {
      if (hashKeys[slot] === key) {
        found = hashVals[slot]!;
        break;
      }
      slot = (slot + 1) & (HASH_SIZE - 1);
    }

    if (found !== -1) {
      prefix = found;
    } else {
      emit(prefix, codeSize);
      if (nextCode < 4096) {
        hashKeys[slot] = key;
        hashVals[slot] = nextCode;
        if (nextCode === (1 << codeSize) && codeSize < 12) {
          codeSize += 1;
        }
        nextCode += 1;
      } else {
        emit(CLEAR, codeSize);
        resetTable();
      }
      prefix = suffix;
    }
  }

  emit(prefix, codeSize);
  emit(EOI, codeSize);
  if (bitCount > 0) out.push(bitBuffer & 0xff);
  return new Uint8Array(out);
}

function pushU16LE(bytes: number[], val: number): void {
  bytes.push(val & 0xff, (val >> 8) & 0xff);
}

function pushSubBlocks(bytes: number[], payload: Uint8Array): void {
  for (let offset = 0; offset < payload.length; offset += 255) {
    const len = Math.min(255, payload.length - offset);
    bytes.push(len);
    for (let i = 0; i < len; i += 1) {
      bytes.push(payload[offset + i]!);
    }
  }
  bytes.push(0);
}

export function encodeGifFramesFromBuffers(
  frameBuffers: ReadonlyArray<Uint8ClampedArray>,
  width: number,
  height: number,
  delayMs = 125,
): Uint8Array {
  if (frameBuffers.length === 0 || width <= 0 || height <= 0) {
    throw new Error('Cannot encode an empty GIF.');
  }
  const bytes: number[] = [];
  // Header "GIF89a"
  bytes.push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61);
  // Logical Screen Descriptor
  pushU16LE(bytes, width);
  pushU16LE(bytes, height);
  bytes.push(0xf7, 0x00, 0x00); // Global color table flag=1, 8-bit color, size=256
  for (let i = 0; i < GLOBAL_PALETTE.length; i += 1) bytes.push(GLOBAL_PALETTE[i]!);

  // NETSCAPE2.0 infinite loop application extension
  bytes.push(0x21, 0xff, 0x0b);
  bytes.push(0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30);
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  const delayCs = Math.max(2, Math.round(delayMs / 10));
  for (const data of frameBuffers) {
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    pushU16LE(bytes, delayCs);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    pushU16LE(bytes, 0);
    pushU16LE(bytes, 0);
    pushU16LE(bytes, width);
    pushU16LE(bytes, height);
    bytes.push(0x00);

    // Image Data
    bytes.push(8); // LZW min code size
    const indices = quantizePixelData(data, width, height);
    pushSubBlocks(bytes, lzwCompressIndices(indices));
  }

  bytes.push(0x3b);
  return new Uint8Array(bytes);
}

export function encodeGifFrames(
  frames: ReadonlyArray<ImageData>,
  width: number,
  height: number,
  delayMs = 125,
): Uint8Array {
  return encodeGifFramesFromBuffers(
    frames.map((frame) => frame.data),
    width,
    height,
    delayMs,
  );
}

export function gifBytesToBlob(data: Uint8Array): Blob {
  const buffer = data.byteOffset === 0 && data.byteLength === data.buffer.byteLength
    ? (data.buffer as ArrayBuffer)
    : data.slice().buffer;
  return new Blob([buffer], { type: 'image/gif' });
}

export function createGifBlob(
  frames: ReadonlyArray<ImageData>,
  width: number,
  height: number,
  delayMs = 125,
): Blob {
  return gifBytesToBlob(encodeGifFrames(frames, width, height, delayMs));
}

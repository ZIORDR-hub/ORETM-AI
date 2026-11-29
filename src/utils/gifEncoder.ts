/**
 * Pure TypeScript GIF89a animated GIF encoder (6x6x6 web-safe 216-color + grayscale palette
 * with clean LZW compression). Converts an array of image URLs/dataURLs into a real looping
 * animated .gif data URL so users can play & download real animated GIFs generated from frames.
 */

function buildGlobalColorTable(): Uint8Array {
  // 256 RGB triplets (768 bytes):
  // 0..215 = 6x6x6 color cube (steps: 0, 51, 102, 153, 204, 255)
  // 216..255 = 40 grayscale shades for crisp neutral tones
  const table = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        table[idx++] = r * 51;
        table[idx++] = g * 51;
        table[idx++] = b * 51;
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const gray = Math.round((i / 39) * 255);
    table[idx++] = gray;
    table[idx++] = gray;
    table[idx++] = gray;
  }
  return table;
}

function quantizeRgbToIndex(r: number, g: number, b: number): number {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  if (maxC - minC < 12) {
    const lum = Math.round((r + g + b) / 3);
    return 216 + Math.min(39, Math.max(0, Math.round((lum / 255) * 39)));
  }
  const ri = Math.min(5, Math.max(0, Math.round(r / 51)));
  const gi = Math.min(5, Math.max(0, Math.round(g / 51)));
  const bi = Math.min(5, Math.max(0, Math.round(b / 51)));
  return ri * 36 + gi * 6 + bi;
}

function lzwEncode(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  const output: number[] = [];

  let curByte = 0;
  let curBits = 0;

  const writeBits = (code: number, size: number) => {
    curByte |= code << curBits;
    curBits += size;
    while (curBits >= 8) {
      output.push(curByte & 0xff);
      curByte >>= 8;
      curBits -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let dict = new Map<string, number>();

  const resetDict = () => {
    dict = new Map<string, number>();
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  writeBits(clearCode, codeSize);

  let prefix = String(indices[0] ?? 0);

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const combined = `${prefix},${k}`;
    if (dict.has(combined)) {
      prefix = combined;
    } else {
      const prefixCode = prefix.includes(',')
        ? dict.get(prefix)!
        : Number(prefix);
      writeBits(prefixCode, codeSize);

      if (nextCode < 4096) {
        dict.set(combined, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeBits(clearCode, codeSize);
        resetDict();
      }
      prefix = String(k);
    }
  }

  const lastCode = prefix.includes(',') ? dict.get(prefix)! : Number(prefix);
  writeBits(lastCode, codeSize);
  writeBits(endCode, codeSize);
  if (curBits > 0) {
    output.push(curByte & 0xff);
  }

  return new Uint8Array(output);
}

async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export async function encodeFramesToGifDataUrl(
  frameSources: string[],
  options: { width?: number; height?: number; delayCs?: number } = {}
): Promise<string | null> {
  if (typeof document === 'undefined' || frameSources.length === 0) return null;

  const width = options.width ?? 360;
  const height = options.height ?? 360;
  const delayCs = options.delayCs ?? 38; // 380ms per frame

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const palette = buildGlobalColorTable();
  const bytes: number[] = [];

  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const pushU16 = (val: number) => {
    bytes.push(val & 0xff, (val >> 8) & 0xff);
  };

  // GIF89a Header
  pushStr('GIF89a');
  // Logical Screen Descriptor
  pushU16(width);
  pushU16(height);
  bytes.push(0xf7, 0x00, 0x00); // Global color table flag (1), 8-bit color, size=7 (256 colors)
  // Global Color Table
  for (let i = 0; i < palette.length; i++) {
    bytes.push(palette[i]);
  }
  // Netscape 2.0 Looping Application Extension (infinite loop)
  bytes.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const src of frameSources) {
    let img: HTMLImageElement;
    try {
      img = await loadImageElement(src);
    } catch {
      continue;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height).data;
    const indices = new Uint8Array(width * height);
    for (let p = 0, q = 0; p < imgData.length; p += 4, q++) {
      indices[q] = quantizeRgbToIndex(imgData[p], imgData[p + 1], imgData[p + 2]);
    }

    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    pushU16(delayCs);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    bytes.push(0x00);

    // LZW Image Data
    const minCodeSize = 8;
    bytes.push(minCodeSize);
    const encoded = lzwEncode(indices, minCodeSize);
    let offset = 0;
    while (offset < encoded.length) {
      const chunkLen = Math.min(255, encoded.length - offset);
      bytes.push(chunkLen);
      for (let i = 0; i < chunkLen; i++) {
        bytes.push(encoded[offset + i]);
      }
      offset += chunkLen;
    }
    bytes.push(0x00); // Block terminator
  }

  // GIF Trailer
  bytes.push(0x3b);

  const uint8 = new Uint8Array(bytes);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < uint8.length; i += chunkSize) {
    binary += String.fromCharCode(...uint8.subarray(i, i + chunkSize));
  }
  return `data:image/gif;base64,${btoa(binary)}`;
}

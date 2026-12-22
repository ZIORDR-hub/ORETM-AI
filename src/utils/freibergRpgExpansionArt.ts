// Expansion pixel art & sprite renderer for ORETM: Freiberg Quest
// Handles: Zhenya edge-flood transparent sprite loader, Kaufland/School/Chinese/Pool/Skate/Apartment tiles,
// Expansion NPCs (Denis, Zhenya, Dima, Babka, Polizei, Teachers, Students, Skaters, Lifeguard, Mandarin staff),
// Driving car + flashing Polizei cruiser, Park rocket trajectory, and animated 48x48 portraits.

import type {
  RpgDirection,
  RpgMood,
  RpgPortraitId,
  RpgSpriteVariant,
  RpgTileKind,
} from './freibergRpgTypes';

const ZHENYA_SPRITE_URL = '/assets/aistudio/file_000000003b9c81f49854d31e006a2034_0b2dd0d9.png';
const DENIS_SPRITE_URL = '/assets/aistudio/file_000000006f6881f4ad9dcbe4eff176c5_99e9ea63.png';
export const DENIS_EXE_SPRITE_URL = '/assets/aistudio/file_00000000324081f4bd1fc8983a56a529_07aa63c3.png';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function outlinedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#09090b'
) {
  px(ctx, x, y, w, h, outline);
  if (w > 2 && h > 2) {
    px(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  }
}

function drawShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 0.45
) {
  ctx.save();
  ctx.fillStyle = `rgba(4, 6, 14, ${alpha})`;
  ctx.fillRect(Math.round(cx - rx), Math.round(cy - ry + 1), Math.round(rx * 2), Math.round(ry * 2 - 2));
  ctx.fillRect(Math.round(cx - rx + 2), Math.round(cy - ry), Math.round(rx * 2 - 4), Math.round(ry * 2));
  ctx.restore();
}

// ============================================================================
// ZHENYA SPRITE LOADER WITH EDGE-FLOOD TRANSPARENCY KEY-OUT
// Keeps white shirt print ("ROLLING INTO THE WEEK"), socks logos & eye whites 100% opaque!
// ============================================================================
interface CachedSpriteAsset {
  canvas: HTMLCanvasElement;
  flashCanvas?: HTMLCanvasElement;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
}

function buildFlashCanvas(srcCanvas: HTMLCanvasElement): HTMLCanvasElement | undefined {
  try {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const fc = document.createElement('canvas');
    fc.width = w;
    fc.height = h;
    const fctx = fc.getContext('2d');
    const sctx = srcCanvas.getContext('2d');
    if (!fctx || !sctx) return undefined;
    const imgData = sctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 20) {
        d[i] = Math.min(255, Math.round(d[i] * 0.45 + 150));
        d[i + 1] = Math.min(255, Math.round(d[i + 1] * 0.45 + 150));
        d[i + 2] = Math.min(255, Math.round(d[i + 2] * 0.45 + 150));
      }
    }
    fctx.putImageData(imgData, 0, 0);
    return fc;
  } catch {
    return undefined;
  }
}

let zhenyaSpriteCache: CachedSpriteAsset | null = null;
let zhenyaLoadStarted = false;

export function ensureZhenyaSpriteLoaded(): CachedSpriteAsset | null {
  if (zhenyaSpriteCache) return zhenyaSpriteCache;
  if (zhenyaLoadStarted || typeof window === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  zhenyaLoadStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) return;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.drawImage(img, 0, 0);
      const imgData = octx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let qHead = 0;
      let qTail = 0;

      const isBgPixel = (idx: number, y: number): boolean => {
        const p = idx * 4;
        const a = data[p + 3];
        if (a < 32) return true;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        if (r > 224 && g > 224 && b > 224) return true;
        if (y >= Math.floor(h * 0.84)) {
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (maxC - minC < 20 && minC > 165) return true;
        }
        return false;
      };

      const enqueue = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const idx = y * w + x;
        if (visited[idx]) return;
        if (!isBgPixel(idx, y)) return;
        visited[idx] = 1;
        queue[qTail++] = idx;
      };

      for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
      }

      while (qHead < qTail) {
        const cur = queue[qHead++];
        data[cur * 4 + 3] = 0;
        const cx = cur % w;
        const cy = (cur - cx) / w;
        enqueue(cx + 1, cy);
        enqueue(cx - 1, cy);
        enqueue(cx, cy + 1);
        enqueue(cx, cy - 1);
      }

      // Gentle 1-pass light halo trim along exterior border only
      const toTrim: number[] = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const p = idx * 4;
          if (data[p + 3] === 0) continue;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          if (r > 195 && g > 195 && b > 195) {
            let transNeighbors = 0;
            if (data[((y - 1) * w + x) * 4 + 3] === 0) transNeighbors++;
            if (data[((y + 1) * w + x) * 4 + 3] === 0) transNeighbors++;
            if (data[(y * w + x - 1) * 4 + 3] === 0) transNeighbors++;
            if (data[(y * w + x + 1) * 4 + 3] === 0) transNeighbors++;
            if (transNeighbors >= 2) toTrim.push(p);
          }
        }
      }
      for (const p of toTrim) {
        data[p + 3] = 0;
      }

      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      octx.putImageData(imgData, 0, 0);
      if (maxX > minX && maxY > minY) {
        zhenyaSpriteCache = {
          canvas: off,
          flashCanvas: buildFlashCanvas(off),
          cropX: minX,
          cropY: minY,
          cropW: maxX - minX + 1,
          cropH: maxY - minY + 1,
        };
      }
    } catch {
      // Fallback procedural Zhenya sprite stays active
    }
  };
  img.src = ZHENYA_SPRITE_URL;
  return zhenyaSpriteCache;
}

function drawZhenyaProceduralCrisp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  hitFlash = false
) {
  const sx = w / 26;
  const sy = h / 36;
  const p = (rx: number, ry: number, rw: number, rh: number, col: string) => {
    ctx.fillStyle = hitFlash ? '#ffffff' : col;
    ctx.fillRect(
      Math.round(x + rx * sx),
      Math.round(y + ry * sy),
      Math.max(1, Math.round(rw * sx)),
      Math.max(1, Math.round(rh * sy))
    );
  };
  const BLK = '#09090b';
  // Hair outline + textured blond waves
  p(7, 1, 12, 7, BLK);
  p(8, 2, 10, 5, '#c68b2c');
  p(9, 2, 5, 3, '#ecc05a');
  p(14, 3, 4, 2, '#facc15');
  p(6, 5, 2, 3, '#c68b2c');
  // Face + brows + eyes
  p(6, 7, 14, 9, BLK);
  p(7, 8, 12, 7, '#f1ba88');
  p(8, 10, 4, 1, '#78350f');
  p(14, 10, 4, 1, '#78350f');
  p(8, 11, 3, 2, '#ffffff');
  p(10, 11, 1, 2, BLK);
  p(15, 11, 3, 2, '#ffffff');
  p(15, 11, 1, 2, BLK);
  p(11, 14, 4, 1, '#b86f44');
  // Black tee ("ROLLING INTO THE WEEK") + skin arms
  p(4, 16, 18, 10, BLK);
  p(5, 17, 16, 8, '#171717');
  p(2, 17, 3, 7, BLK);
  p(3, 18, 2, 3, '#171717');
  p(3, 21, 2, 3, '#f1ba88');
  p(21, 17, 3, 7, BLK);
  p(21, 18, 2, 3, '#171717');
  p(21, 21, 2, 3, '#f1ba88');
  // White chest graphic ("ROLLING")
  p(7, 19, 12, 2, '#f8fafc');
  p(9, 22, 8, 1, '#94a3b8');
  // Blue denim cargo shorts
  p(6, 25, 14, 6, BLK);
  p(7, 26, 5, 4, '#6488b4');
  p(14, 26, 5, 4, '#6488b4');
  p(6, 27, 2, 2, '#476891');
  p(18, 27, 2, 2, '#476891');
  // Legs + black socks + sneakers
  p(7, 30, 4, 3, '#f1ba88');
  p(15, 30, 4, 3, '#f1ba88');
  p(7, 32, 4, 2, '#111827');
  p(15, 32, 4, 2, '#111827');
  p(6, 33, 6, 3, BLK);
  p(7, 34, 4, 1, '#e2e8f0');
  p(14, 33, 6, 3, BLK);
  p(15, 34, 4, 1, '#e2e8f0');
}

export function drawZhenyaSpriteRect(
  ctx: CanvasRenderingContext2D,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  hitFlash = false
) {
  ctx.save();
  drawZhenyaProceduralCrisp(ctx, destX, destY, destW, destH, hitFlash);
  ctx.restore();
}

// ============================================================================
// DENIS SPRITE LOADER WITH PIXEL-ACCURATE BLACK BACKGROUND KEY-OUT (R,G,B < 15)
// Edge-flood + anti-halo outer cleanup so dark hair, black tee & trousers stay sharp!
// ============================================================================
let denisSpriteCache: CachedSpriteAsset | null = null;
let denisLoadStarted = false;

export function ensureDenisSpriteLoaded(): CachedSpriteAsset | null {
  if (denisSpriteCache) return denisSpriteCache;
  if (denisLoadStarted || typeof window === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  denisLoadStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) return;
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.drawImage(img, 0, 0);
      const imgData = octx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let qHead = 0;
      let qTail = 0;

      const isBlackBg = (idx: number): boolean => {
        const p = idx * 4;
        const a = data[p + 3];
        if (a < 48) return true;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        // Strip pure black (R,G,B < 15) and dark neutral background compression pixels connected to border
        return (r < 18 && g < 18 && b < 18) || (maxC < 32 && maxC - minC <= 12);
      };

      const enqueue = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const idx = y * w + x;
        if (visited[idx]) return;
        if (!isBlackBg(idx)) return;
        visited[idx] = 1;
        queue[qTail++] = idx;
      };

      for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
      }
      // Also seed interior near bottom stance triangle between boots so enclosed black gaps disappear
      const midBootX = Math.floor(w * 0.5);
      for (let y = Math.floor(h * 0.72); y < h; y++) {
        enqueue(midBootX, y);
      }

      while (qHead < qTail) {
        const cur = queue[qHead++];
        data[cur * 4 + 3] = 0;
        const cx = cur % w;
        const cy = (cur - cx) / w;
        enqueue(cx + 1, cy);
        enqueue(cx - 1, cy);
        enqueue(cx, cy + 1);
        enqueue(cx, cy - 1);
      }

      // 3-pass anti-halo trim: strips dark grey/black compression fringe touching transparency
      for (let pass = 0; pass < 3; pass++) {
        const toClear: number[] = [];
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const p = idx * 4;
            if (data[p + 3] === 0) continue;
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            if (maxC < 52 && maxC - minC <= 16) {
              let clearedNeighbors = 0;
              if (data[((y - 1) * w + x) * 4 + 3] === 0) clearedNeighbors++;
              if (data[((y + 1) * w + x) * 4 + 3] === 0) clearedNeighbors++;
              if (data[(y * w + (x - 1)) * 4 + 3] === 0) clearedNeighbors++;
              if (data[(y * w + (x + 1)) * 4 + 3] === 0) clearedNeighbors++;
              if (
                clearedNeighbors >= (pass === 0 ? 1 : 2) &&
                (maxC < 34 || clearedNeighbors >= 3)
              ) {
                toClear.push(p);
              }
            }
          }
        }
        for (const p of toClear) {
          data[p + 3] = 0;
        }
      }

      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 128) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          } else {
            data[(y * w + x) * 4 + 3] = 0;
          }
        }
      }

      octx.putImageData(imgData, 0, 0);
      if (maxX > minX && maxY > minY) {
        denisSpriteCache = {
          canvas: off,
          flashCanvas: buildFlashCanvas(off),
          cropX: minX,
          cropY: minY,
          cropW: maxX - minX + 1,
          cropH: maxY - minY + 1,
        };
      }
    } catch {
      // Procedural burgundy fallback stays active
    }
  };
  img.src = DENIS_SPRITE_URL;
  return denisSpriteCache;
}

function drawDenisProceduralCrisp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  hitFlash = false
) {
  const sx = w / 26;
  const sy = h / 36;
  const p = (rx: number, ry: number, rw: number, rh: number, col: string) => {
    ctx.fillStyle = hitFlash ? '#ffffff' : col;
    ctx.fillRect(
      Math.round(x + rx * sx),
      Math.round(y + ry * sy),
      Math.max(1, Math.round(rw * sx)),
      Math.max(1, Math.round(rh * sy))
    );
  };
  const BLK = '#09090b';
  // Curly dark brown hair + crisp outer contour
  p(6, 1, 14, 7, BLK);
  p(7, 2, 12, 5, '#3b2419');
  p(9, 2, 3, 2, '#5a3a29');
  p(14, 2, 3, 2, '#5a3a29');
  // Face + expressive brows & eyes
  p(6, 7, 14, 9, BLK);
  p(7, 8, 12, 7, '#efb37a');
  p(8, 10, 4, 1, BLK);
  p(14, 10, 4, 1, BLK);
  p(8, 11, 3, 2, '#ffffff');
  p(10, 11, 1, 2, BLK);
  p(15, 11, 3, 2, '#ffffff');
  p(15, 11, 1, 2, BLK);
  p(11, 14, 4, 1, '#a9623b');
  // Burgundy quilted puffer jacket + dark charcoal tee inside
  p(3, 15, 20, 11, BLK);
  p(4, 16, 18, 9, '#7f1d1d');
  // Ribbed horizontal puffer seams & collar
  p(7, 15, 12, 2, '#991b1b');
  p(4, 19, 6, 1, '#450a0a');
  p(16, 19, 6, 1, '#450a0a');
  p(4, 22, 6, 1, '#450a0a');
  p(16, 22, 6, 1, '#450a0a');
  // Black center tee
  p(10, 16, 6, 9, '#18181b');
  // Hands tucked in puffer pockets
  p(4, 23, 3, 2, '#efb37a');
  p(19, 23, 3, 2, '#efb37a');
  // Iconic Turkish flag patch on chest!
  p(15, 17, 5, 3, '#dc2626');
  p(16, 18, 2, 1, '#ffffff');
  p(18, 18, 1, 1, '#ffffff');
  // Dark grey/black cargo trousers + side pocket flaps
  p(6, 25, 14, 8, BLK);
  p(7, 26, 5, 6, '#1e293b');
  p(14, 26, 5, 6, '#1e293b');
  p(6, 28, 2, 3, '#334155');
  p(18, 28, 2, 3, '#334155');
  // Black & white sneakers
  p(5, 32, 7, 4, BLK);
  p(6, 33, 4, 1, '#f8fafc');
  p(6, 34, 5, 1, '#e2e8f0');
  p(14, 32, 7, 4, BLK);
  p(16, 33, 4, 1, '#f8fafc');
  p(15, 34, 5, 1, '#e2e8f0');
}

export function drawDenisSpriteRect(
  ctx: CanvasRenderingContext2D,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  hitFlash = false
) {
  ctx.save();
  drawDenisProceduralCrisp(ctx, destX, destY, destW, destH, hitFlash);
  ctx.restore();
}

// ============================================================================
// DENIS.EXE ANIMATED HORROR BOSS SPRITE & FACIAL MIMICRY LAYERS
// Includes: eerie sway, convulsive glitch twitches, pulsing red flag aura,
// VHS/CRT static, red pupils tracking the soul, animated fanged jaw, & dark drips.
// ============================================================================
let denisExeImgCache: HTMLImageElement | null = null;
let denisExeImgReady = false;
let denisExeLoadStarted = false;

export function ensureDenisExeSpriteLoaded(): HTMLImageElement | null {
  if (denisExeImgReady && denisExeImgCache) return denisExeImgCache;
  if (denisExeLoadStarted || typeof window === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  denisExeLoadStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    denisExeImgCache = img;
    denisExeImgReady = true;
  };
  img.src = DENIS_EXE_SPRITE_URL;
  return null;
}

export function drawAnimatedDenisExe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  timeMs: number,
  opts?: {
    hitFlash?: boolean;
    screaming?: boolean;
    trackNormX?: number; // -1..+1 relative to player's soul
    trackNormY?: number; // -1..+1
  }
) {
  const img = ensureDenisExeSpriteLoaded();
  const screaming = Boolean(opts?.screaming);
  const hitFlash = Boolean(opts?.hitFlash);
  const trackX = Math.max(-1, Math.min(1, opts?.trackNormX ?? 0));
  const trackY = Math.max(-1, Math.min(1, opts?.trackNormY ?? 0));

  // Eerie ominous body sway + sudden convulsive glitch twitch
  const twitchTick = Math.floor(timeMs / 85);
  const isConvulsing = screaming || twitchTick % 13 === 0 || twitchTick % 19 === 0;
  const swayX = Math.sin(timeMs / 440) * 1.8 + (isConvulsing ? ((twitchTick * 7) % 5) - 2 : 0);
  const swayY = Math.cos(timeMs / 360) * 1.4 + (screaming ? ((twitchTick * 11) % 4) - 2 : 0);
  const x = Math.round(cx - w / 2 + swayX);
  const y = Math.round(cy - h / 2 + swayY);

  // Organic dark crimson aura from flags behind sprite
  const pulse = 0.45 + Math.sin(timeMs / 210) * 0.2 + (screaming ? 0.18 : 0);
  ctx.save();
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.78);
  aura.addColorStop(0, `rgba(127, 29, 29, ${Math.min(0.58, pulse * 0.5)})`);
  aura.addColorStop(0.6, `rgba(69, 10, 10, ${pulse * 0.3})`);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(cx - w, cy - h, w * 2, h * 2);
  ctx.restore();

  // Base horror sprite (with clean glitch slice distortion during convulsion)
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (img) {
    ctx.drawImage(img, x, y, w, h);
    if (isConvulsing) {
      const sliceYRatio = ((twitchTick * 37) % 70) / 100 + 0.1;
      const sliceSrcY = Math.floor(img.naturalHeight * sliceYRatio);
      const sliceSrcH = Math.max(6, Math.floor(img.naturalHeight * 0.12));
      const sliceDestY = y + Math.floor(h * sliceYRatio);
      const sliceDestH = Math.max(4, Math.floor(h * 0.12));
      const shiftX = (((twitchTick * 13) % 7) - 3) * 1.2;
      ctx.drawImage(
        img,
        0,
        sliceSrcY,
        img.naturalWidth,
        sliceSrcH,
        Math.round(x + shiftX),
        sliceDestY,
        w,
        sliceDestH
      );
    }
    if (hitFlash) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(x, y, w, h);
    }
  } else {
    outlinedRect(ctx, x + 8, y + 6, w - 16, h - 12, '#450a0a', '#09090b');
  }
  ctx.restore();

  // Subtle dark crimson pulsing over flag badges (no bright blocks!)
  if (Math.floor(timeMs / 240) % 2 === 0 || screaming) {
    ctx.save();
    ctx.fillStyle = 'rgba(127, 29, 29, 0.22)';
    ctx.fillRect(x + Math.round(w * 0.06), y + Math.round(h * 0.44), Math.round(w * 0.16), Math.round(h * 0.22));
    ctx.fillRect(x + Math.round(w * 0.62), y + Math.round(h * 0.42), Math.round(w * 0.30), Math.round(h * 0.26));
    ctx.restore();
  }

  // Natural obsidian eye sockets + tiny crisp deep-crimson pinholes tracking soul
  const leftEyeX = x + w * 0.44;
  const rightEyeX = x + w * 0.562;
  const eyeY = y + h * 0.352;
  const eyeOffsetX = Math.round(trackX * 1.5);
  const eyeOffsetY = Math.round(trackY * 1.0);

  ctx.save();
  const drawNaturalCrimsonEye = (ex: number, ey: number) => {
    const pxX = Math.round(ex + eyeOffsetX);
    const pxY = Math.round(ey + eyeOffsetY);
    ctx.fillStyle = 'rgba(26, 2, 5, 0.55)';
    ctx.fillRect(pxX - 2, pxY - 2, 4, 4);
    ctx.fillStyle = screaming ? '#dc2626' : '#991b1b';
    ctx.fillRect(pxX - 1, pxY - 1, 2, 2);
  };
  drawNaturalCrimsonEye(leftEyeX, eyeY);
  drawNaturalCrimsonEye(rightEyeX, eyeY);
  ctx.restore();

  // Subtle dark jaw shadow pulse only when screaming (preserves crisp artwork teeth)
  if (screaming) {
    const mCenterX = Math.round(x + w * 0.495);
    const mTopY = Math.round(y + h * 0.46);
    const pulseH = Math.max(3, Math.round(4 + Math.abs(Math.sin(timeMs / 65)) * 4));
    ctx.save();
    ctx.fillStyle = 'rgba(5, 1, 3, 0.58)';
    ctx.fillRect(mCenterX - 6, mTopY, 12, pulseH);
    ctx.fillStyle = 'rgba(127, 29, 29, 0.45)';
    ctx.fillRect(mCenterX - 5, mTopY, 10, 1);
    ctx.restore();
  }

  // Subtle dripping dark crimson glitch motes from eyes
  ctx.save();
  for (let d = 0; d < 6; d++) {
    const progress = (timeMs / 1050 + d * 0.27) % 1;
    const originX = d % 2 === 0 ? leftEyeX : rightEyeX;
    const dy = Math.round(eyeY + 3 + progress * (h * 0.22));
    const dx = Math.round(originX + Math.sin(timeMs / 260 + d) * 1.0);
    ctx.fillStyle = d % 2 === 0 ? 'rgba(127, 29, 29, 0.8)' : 'rgba(10, 2, 4, 0.85)';
    ctx.fillRect(dx, dy, 1, 2);
  }
  ctx.restore();

  // Thin CRT/VHS scanlines across boss silhouette
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  for (let sy = y; sy < y + h; sy += 3) {
    ctx.fillRect(x, sy, w, 1);
  }
  ctx.restore();
}

// ============================================================================
// EXPANSION GROUND & TILE RENDERER
// ============================================================================
export function drawExpansionBaseGround(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  gx: number,
  gy: number,
  pxX: number,
  pxY: number,
  theme: string
): boolean {
  const s = 24;
  if (theme === 'kaufland') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#e2e8f0' : '#cbd5e1');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, even ? '#f8fafc' : '#e2e8f0');
    if ((gx * 7 + gy * 13) % 5 === 0) px(ctx, pxX + 5, pxY + 6, 8, 2, 'rgba(255,255,255,0.45)');
    px(ctx, pxX, pxY + 23, s, 1, '#94a3b8');
    px(ctx, pxX + 23, pxY, 1, s, '#94a3b8');
    return true;
  }
  if (theme === 'school') {
    const isYard = gy >= 11;
    if (isYard) {
      px(ctx, pxX, pxY, s, s, '#94a3b8');
      px(ctx, pxX + 2, pxY + 2, 20, 20, '#cbd5e1');
      if ((gx + gy) % 4 === 0) {
        px(ctx, pxX + 5, pxY + 8, 6, 1, '#64748b'); // concrete crack
        px(ctx, pxX + 10, pxY + 9, 3, 2, '#64748b');
      }
    } else {
      const even = (gx + gy) % 2 === 0;
      px(ctx, pxX, pxY, s, s, even ? '#fde68a' : '#fcd34d');
      px(ctx, pxX + 2, pxY + 2, 10, 1, 'rgba(255,255,255,0.35)'); // waxed floor reflection
      px(ctx, pxX, pxY + 23, s, 1, '#d97706');
    }
    return true;
  }
  if (theme === 'chinese_bistro') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#450a0a' : '#3b0707');
    px(ctx, pxX + 2, pxY + 2, 8, 2, 'rgba(249,115,22,0.14)'); // warm lacquer reflection
    px(ctx, pxX, pxY + 23, s, 1, '#7f1d1d');
    px(ctx, pxX + 23, pxY, 1, s, '#7f1d1d');
    return true;
  }
  if (theme === 'pool') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#bae6fd' : '#a5dcfb');
    px(ctx, pxX + 2, pxY + 2, 12, 2, 'rgba(255,255,255,0.45)'); // wet floor sheen
    px(ctx, pxX, pxY + 23, s, 1, '#7dd3fc');
    px(ctx, pxX + 23, pxY, 1, s, '#7dd3fc');
    return true;
  }
  if (theme === 'skate_park') {
    const checker = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, checker ? '#475569' : '#3f4b5e');
    // Skatepark cracks & tire/deck scuff marks
    if ((gx * 5 + gy * 9) % 4 === 0) {
      px(ctx, pxX + 4, pxY + 7, 7, 1, '#1e293b');
      px(ctx, pxX + 10, pxY + 8, 4, 1, '#334155');
    }
    if ((gx + gy) % 7 === 0) {
      px(ctx, pxX + 14, pxY + 15, 5, 2, 'rgba(250,204,21,0.25)'); // sticker / tape scrap
    }
    px(ctx, pxX, pxY + 23, s, 1, '#334155');
    return true;
  }
  if (theme === 'zhenya_yard' && kind !== 'apartment_facade' && kind !== 'apartment_window' && kind !== 'intercom') {
    if (kind === 'cobble' || kind === 'portal') {
      px(ctx, pxX, pxY, s, s, '#525f75');
      px(ctx, pxX + 2, pxY + 2, 20, 20, '#64748b');
      px(ctx, pxX + 2, pxY + 2, 20, 1, '#94a3b8');
      if ((gx + gy) % 5 === 0) {
        px(ctx, pxX + 6, pxY + 12, 8, 5, '#1e3a5f');
        px(ctx, pxX + 8, pxY + 13, 4, 1, '#7dd3fc');
      }
    } else {
      px(ctx, pxX, pxY, s, s, '#9cb4e9');
      if ((gx + gy) % 3 === 0) px(ctx, pxX + 6, pxY + 12, 6, 2, '#c8dafe');
    }
    return true;
  }
  if (theme === 'station') {
    if (kind === 'platform' || kind === 'portal') {
      px(ctx, pxX, pxY, s, s, '#64748b');
      px(ctx, pxX + 1, pxY + 1, 22, 22, '#94a3b8');
      px(ctx, pxX, pxY + 21, s, 3, '#facc15'); // yellow DB platform safety strip
      if ((gx + gy) % 4 === 0) px(ctx, pxX + 4, pxY + 4, 6, 1, '#e2e8f0');
    } else if (kind === 'train_track' || kind === 'train_car') {
      px(ctx, pxX, pxY, s, s, '#27272a');
      if ((gx + gy) % 3 === 0) px(ctx, pxX + 3, pxY + 6, 3, 2, '#3f3f46');
    } else {
      const even = (gx + gy) % 2 === 0;
      px(ctx, pxX, pxY, s, s, even ? '#334155' : '#293548');
      px(ctx, pxX, pxY + 23, s, 1, '#1e293b');
      px(ctx, pxX + 23, pxY, 1, s, '#1e293b');
    }
    return true;
  }
  if (theme === 'stairwell') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#57534e' : '#44403c');
    px(ctx, pxX + 2, pxY + 2, 8, 1, 'rgba(255,255,255,0.12)');
    px(ctx, pxX, pxY + 23, s, 1, '#292524');
    return true;
  }
  if (theme === 'archives') {
    px(ctx, pxX, pxY, s, s, '#070910');
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX + 1, pxY + 1, s - 2, s - 2, even ? '#0e1320' : '#0b101b');
    if ((gx * 3 + gy * 7) % 11 === 0) {
      px(ctx, pxX + 5, pxY + 8, 7, 1, '#1e293b');
    }
    return true;
  }
  return false;
}

export function drawExpansionTile(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  gx: number,
  gy: number,
  pxX: number,
  pxY: number,
  timeMs: number,
  trafficPhase: 'red' | 'yellow' | 'green' = 'green',
  doorUnlocked = false,
  leverActive = false
): boolean {
  const s = 24;
  switch (kind) {
    case 'bus_stop': {
      drawShadow(ctx, pxX + 12, pxY + 21, 9, 2.5, 0.42);
      // Shelter bench & roof + iconic yellow-green German "H" sign!
      outlinedRect(ctx, pxX + 2, pxY + 2, 14, 19, '#1e293b', '#09090b');
      px(ctx, pxX + 4, pxY + 6, 10, 11, '#38bdf8');
      px(ctx, pxX + 3, pxY + 16, 12, 3, '#d97706');
      // Pole & Circle "H"
      px(ctx, pxX + 18, pxY + 8, 2, 14, '#475569');
      outlinedRect(ctx, pxX + 15, pxY + 1, 8, 8, '#facc15', '#09090b');
      px(ctx, pxX + 17, pxY + 3, 1, 4, '#15803d');
      px(ctx, pxX + 20, pxY + 3, 1, 4, '#15803d');
      px(ctx, pxX + 18, pxY + 4, 2, 2, '#15803d');
      return true;
    }
    case 'checkout': {
      drawShadow(ctx, pxX + 12, pxY + 21, 9, 2.5, 0.35);
      outlinedRect(ctx, pxX + 2, pxY + 3, 20, 18, '#dc2626', '#09090b');
      px(ctx, pxX + 4, pxY + 5, 16, 8, '#1e293b'); // conveyor belt
      const scan = Math.floor(timeMs / 240 + gx) % 2 === 0;
      px(ctx, pxX + 9, pxY + 7, 4, 4, scan ? '#ef4444' : '#22c55e');
      px(ctx, pxX + 5, pxY + 15, 14, 4, '#f8fafc');
      return true;
    }
    case 'cart': {
      drawShadow(ctx, pxX + 12, pxY + 21, 8, 2, 0.35);
      outlinedRect(ctx, pxX + 4, pxY + 6, 15, 11, '#94a3b8', '#09090b');
      px(ctx, pxX + 6, pxY + 8, 11, 7, '#cbd5e1');
      px(ctx, pxX + 3, pxY + 5, 3, 3, '#ef4444'); // red handle
      px(ctx, pxX + 6, pxY + 17, 3, 3, '#09090b');
      px(ctx, pxX + 14, pxY + 17, 3, 3, '#09090b');
      return true;
    }
    case 'chalkboard': {
      outlinedRect(ctx, pxX + 1, pxY + 2, 22, 18, '#14532d', '#78350f');
      px(ctx, pxX + 3, pxY + 5, 18, 12, '#166534');
      px(ctx, pxX + 5, pxY + 8, 7, 2, '#f8fafc');
      px(ctx, pxX + 5, pxY + 12, 12, 2, '#fde047');
      px(ctx, pxX + 3, pxY + 18, 18, 2, '#92400e');
      return true;
    }
    case 'school_desk': {
      drawShadow(ctx, pxX + 12, pxY + 21, 9, 2.5, 0.38);
      outlinedRect(ctx, pxX + 2, pxY + 5, 20, 12, '#d97706', '#09090b');
      px(ctx, pxX + 3, pxY + 6, 18, 3, '#f59e0b');
      px(ctx, pxX + 4, pxY + 8, 7, 6, '#f8fafc'); // open notebook
      px(ctx, pxX + 14, pxY + 8, 4, 4, '#38bdf8');
      outlinedRect(ctx, pxX + 16, pxY + 13, 5, 6, '#dc2626', '#09090b'); // hanging backpack!
      px(ctx, pxX + 6, pxY + 17, 11, 5, '#475569');
      return true;
    }
    case 'pool_water': {
      const wave = Math.floor(timeMs / 260 + gx + gy) % 2 === 0;
      const sway = Math.round(Math.sin(timeMs / 320 + gx * 0.8 + gy * 0.5) * 2);
      px(ctx, pxX, pxY, s, s, wave ? '#0284c7' : '#0369a1');
      // Caustic water reflection bands & ceiling light shimmer
      px(ctx, pxX + 3 + sway, pxY + (wave ? 5 : 7), 10, 2, '#38bdf8');
      px(ctx, pxX + 10 - sway, pxY + (wave ? 16 : 14), 10, 2, '#bae6fd');
      px(ctx, pxX + 5, pxY + 11, 5, 2, 'rgba(255,255,255,0.42)');
      if (gy === 3) {
        // Subtle water surface rim reflection along top edge of pool
        px(ctx, pxX, pxY, s, 2, '#075985');
        px(ctx, pxX + 4 + sway, pxY + 2, 12, 2, 'rgba(224,242,254,0.48)');
      }
      // Lane rope on alternating rows
      if (gy === 5 || gy === 7) {
        px(ctx, pxX, pxY + 11, s, 3, gx % 2 === 0 ? '#ef4444' : '#f8fafc');
      }
      return true;
    }
    case 'diving_board': {
      px(ctx, pxX, pxY, s, s, '#0284c7');
      px(ctx, pxX + 3, pxY + 17, 18, 3, 'rgba(224,242,254,0.32)'); // water reflection of board
      outlinedRect(ctx, pxX + 2, pxY + 6, 20, 10, '#f8fafc', '#0f172a');
      px(ctx, pxX + 4, pxY + 8, 14, 6, '#38bdf8');
      return true;
    }
    case 'locker': {
      drawShadow(ctx, pxX + 12, pxY + 21, 8, 2, 0.35);
      outlinedRect(ctx, pxX + 3, pxY + 1, 18, 21, '#64748b', '#09090b');
      px(ctx, pxX + 4, pxY + 2, 2, 18, '#94a3b8'); // metallic bevel
      px(ctx, pxX + 11, pxY + 2, 2, 19, '#1e293b');
      px(ctx, pxX + 5, pxY + 4, 4, 2, '#0f172a');
      px(ctx, pxX + 15, pxY + 4, 4, 2, '#0f172a');
      px(ctx, pxX + 8, pxY + 11, 2, 3, '#cbd5e1');
      px(ctx, pxX + 14, pxY + 11, 2, 3, '#cbd5e1');
      return true;
    }
    case 'ramp': {
      outlinedRect(ctx, pxX + 1, pxY + 1, 22, 22, '#64748b', '#1e293b');
      px(ctx, pxX + 2, pxY + 2, 20, 4, '#cbd5e1'); // shiny steel coping
      px(ctx, pxX + 3, pxY + 9, 18, 2, '#94a3b8');
      px(ctx, pxX + 4, pxY + 12, 6, 2, '#ec4899'); // skate sticker
      px(ctx, pxX + 3, pxY + 15, 18, 2, '#475569');
      return true;
    }
    case 'grind_rail': {
      drawShadow(ctx, pxX + 12, pxY + 18, 10, 2, 0.35);
      px(ctx, pxX + 4, pxY + 11, 3, 9, '#334155');
      px(ctx, pxX + 17, pxY + 11, 3, 9, '#334155');
      outlinedRect(ctx, pxX, pxY + 8, 24, 5, '#facc15', '#09090b');
      px(ctx, pxX + 1, pxY + 9, 22, 2, '#fef08a');
      return true;
    }
    case 'graffiti': {
      px(ctx, pxX, pxY, s, s, '#334155');
      px(ctx, pxX + 2, pxY + 3, 8, 8, '#ec4899');
      px(ctx, pxX + 9, pxY + 7, 10, 8, '#22d3ee');
      px(ctx, pxX + 13, pxY + 3, 8, 6, '#facc15');
      px(ctx, pxX + 4, pxY + 14, 15, 6, '#a855f7');
      // Spray paint cans & stencil sparks at base of wall
      px(ctx, pxX + 3, pxY + 19, 3, 4, '#ef4444');
      px(ctx, pxX + 18, pxY + 19, 3, 4, '#38bdf8');
      return true;
    }
    case 'apartment_facade': {
      px(ctx, pxX, pxY, s, s, gy === 0 ? '#7c2d12' : '#d6d3d1');
      px(ctx, pxX, pxY + 22, s, 2, '#78716c');
      if (gy >= 1 && gy <= 3 && gx % 2 === 0) {
        const lit = (gx + gy) % 3 === 0;
        outlinedRect(ctx, pxX + 4, pxY + 4, 16, 14, lit ? '#fef08a' : '#334155', '#1c1917');
        px(ctx, pxX + 11, pxY + 4, 2, 14, '#1c1917');
        px(ctx, pxX + 4, pxY + 10, 16, 2, '#1c1917');
      }
      return true;
    }
    case 'apartment_window': {
      px(ctx, pxX, pxY, s, s, '#7c2d12');
      const blink = Math.floor(timeMs / 400) % 2 === 0;
      outlinedRect(ctx, pxX + 3, pxY + 3, 18, 18, blink ? '#fde047' : '#facc15', '#09090b');
      px(ctx, pxX + 8, pxY + 8, 8, 12, '#1e293b');
      px(ctx, pxX + 10, pxY + 5, 4, 4, '#d4a34f');
      return true;
    }
    case 'intercom': {
      px(ctx, pxX, pxY, s, s, '#d6d3d1');
      outlinedRect(ctx, pxX + 6, pxY + 4, 12, 16, '#94a3b8', '#09090b');
      const pulse = Math.floor(timeMs / 280) % 2 === 0;
      px(ctx, pxX + 9, pxY + 7, 6, 4, '#0f172a');
      px(ctx, pxX + 9, pxY + 13, 2, 2, pulse ? '#22c55e' : '#facc15');
      px(ctx, pxX + 13, pxY + 13, 2, 2, '#ef4444');
      return true;
    }
    case 'launcher_pedestal': {
      drawShadow(ctx, pxX + 12, pxY + 21, 9, 2.5, 0.42);
      outlinedRect(ctx, pxX + 3, pxY + 8, 18, 14, '#64748b', '#09090b');
      outlinedRect(ctx, pxX + 8, pxY + 1, 8, 12, '#15803d', '#09090b');
      px(ctx, pxX + 9, pxY + 0, 6, 3, '#ef4444');
      return true;
    }
    case 'lantern_pillar': {
      drawShadow(ctx, pxX + 12, pxY + 21, 6, 2, 0.35);
      px(ctx, pxX + 10, pxY + 14, 4, 9, '#78350f');
      const glow = Math.floor(timeMs / 320 + gx) % 2 === 0;
      outlinedRect(ctx, pxX + 4, pxY + 2, 16, 13, glow ? '#ef4444' : '#dc2626', '#450a0a');
      px(ctx, pxX + 7, pxY + 4, 10, 9, '#f97316');
      px(ctx, pxX + 10, pxY + 6, 4, 5, '#fef08a');
      px(ctx, pxX + 8, pxY + 1, 8, 2, '#facc15');
      px(ctx, pxX + 8, pxY + 14, 8, 2, '#facc15');
      return true;
    }
    case 'wok_counter': {
      drawShadow(ctx, pxX + 12, pxY + 21, 10, 2.5, 0.35);
      outlinedRect(ctx, pxX + 1, pxY + 4, 22, 17, '#475569', '#09090b');
      outlinedRect(ctx, pxX + 4, pxY + 6, 10, 10, '#1e293b', '#09090b');
      const flame = Math.floor(timeMs / 140 + gx) % 2 === 0;
      px(ctx, pxX + 7, pxY + 9, 4, 4, flame ? '#f97316' : '#fde047');
      outlinedRect(ctx, pxX + 15, pxY + 7, 6, 8, '#d97706', '#09090b');
      // Rising steam wisp over wok
      const steamY = (Math.floor(timeMs / 210) + gx) % 3;
      px(ctx, pxX + 8, pxY + 1 - steamY, 3, 2, 'rgba(248,250,252,0.7)');
      return true;
    }
    case 'traffic_light': {
      drawShadow(ctx, pxX + 12, pxY + 22, 5, 2, 0.35);
      px(ctx, pxX + 10, pxY + 14, 4, 9, '#475569');
      outlinedRect(ctx, pxX + 7, pxY + 1, 10, 15, '#1e293b', '#09090b');
      px(ctx, pxX + 10, pxY + 3, 4, 3, trafficPhase === 'red' ? '#ef4444' : '#450a0a');
      px(ctx, pxX + 10, pxY + 7, 4, 3, trafficPhase === 'yellow' ? '#facc15' : '#422006');
      px(ctx, pxX + 10, pxY + 11, 4, 3, trafficPhase === 'green' ? '#22c55e' : '#052e16');
      return true;
    }
    case 'crosswalk': {
      px(ctx, pxX, pxY, s, s, '#334155');
      px(ctx, pxX + 3, pxY + 2, 18, 4, '#e2e8f0');
      px(ctx, pxX + 3, pxY + 10, 18, 4, '#e2e8f0');
      px(ctx, pxX + 3, pxY + 18, 18, 4, '#e2e8f0');
      return true;
    }
    case 'platform': {
      px(ctx, pxX, pxY, s, s, '#94a3b8');
      px(ctx, pxX + 1, pxY + 1, 22, 20, '#cbd5e1');
      px(ctx, pxX, pxY + 20, s, 3, '#facc15');
      return true;
    }
    case 'train_track': {
      px(ctx, pxX, pxY, s, s, '#27272a');
      px(ctx, pxX + 3, pxY + 3, 3, 18, '#5c3a21');
      px(ctx, pxX + 16, pxY + 3, 3, 18, '#5c3a21');
      px(ctx, pxX, pxY + 5, s, 3, '#cbd5e1');
      px(ctx, pxX, pxY + 16, s, 3, '#cbd5e1');
      return true;
    }
    case 'train_car': {
      px(ctx, pxX, pxY, s, s, '#18181b');
      outlinedRect(ctx, pxX, pxY + 2, s, 20, '#dc2626', '#09090b'); // DB Regio Red
      px(ctx, pxX, pxY + 16, s, 3, '#f8fafc');
      outlinedRect(ctx, pxX + 3, pxY + 5, 8, 8, '#bae6fd', '#0f172a');
      outlinedRect(ctx, pxX + 14, pxY + 5, 8, 8, '#bae6fd', '#0f172a');
      return true;
    }
    case 'ticket_machine': {
      drawShadow(ctx, pxX + 12, pxY + 22, 8, 2, 0.38);
      outlinedRect(ctx, pxX + 3, pxY + 2, 18, 20, '#dc2626', '#09090b');
      outlinedRect(ctx, pxX + 5, pxY + 4, 14, 9, '#0f172a', '#475569');
      const blink = Math.floor(timeMs / 260) % 2 === 0;
      px(ctx, pxX + 7, pxY + 6, 10, 5, blink ? '#38bdf8' : '#0284c7');
      px(ctx, pxX + 6, pxY + 15, 5, 4, '#f8fafc');
      px(ctx, pxX + 14, pxY + 15, 4, 4, '#facc15');
      return true;
    }
    case 'stairs_up': {
      px(ctx, pxX, pxY, s, s, '#44403c');
      for (let st = 0; st < 5; st++) {
        px(ctx, pxX + 2, pxY + 2 + st * 4, 20, 3, st % 2 === 0 ? '#a8a29e' : '#78716c');
      }
      px(ctx, pxX + 10, pxY + 3, 4, 4, '#38bdf8');
      return true;
    }
    case 'stairs_down': {
      px(ctx, pxX, pxY, s, s, '#292524');
      for (let st = 0; st < 5; st++) {
        px(ctx, pxX + 2, pxY + 2 + st * 4, 20, 3, st % 2 === 0 ? '#57534e' : '#44403c');
      }
      px(ctx, pxX + 10, pxY + 17, 4, 4, '#f59e0b');
      return true;
    }
    case 'railing': {
      px(ctx, pxX, pxY + 14, s, 10, 'rgba(2, 4, 12, 0.42)'); // 2.5D cliff/balcony abyss drop shadow
      outlinedRect(ctx, pxX + 1, pxY + 7, 22, 5, '#94a3b8', '#09090b');
      px(ctx, pxX + 2, pxY + 8, 20, 2, '#cbd5e1');
      px(ctx, pxX + 4, pxY + 12, 3, 10, '#64748b');
      px(ctx, pxX + 17, pxY + 12, 3, 10, '#64748b');
      return true;
    }
    case 'locked_door': {
      if (doorUnlocked) {
        px(ctx, pxX + 2, pxY + 2, 20, 20, '#0f172a');
        px(ctx, pxX + 3, pxY + 2, 4, 20, '#22c55e');
        return true;
      }
      outlinedRect(ctx, pxX + 2, pxY + 1, 20, 22, '#334155', '#09090b');
      px(ctx, pxX + 5, pxY + 4, 14, 14, '#1e293b');
      px(ctx, pxX + 10, pxY + 9, 4, 5, '#ef4444');
      return true;
    }
    case 'lever': {
      outlinedRect(ctx, pxX + 5, pxY + 12, 14, 9, '#334155', '#09090b');
      px(ctx, pxX + 11, pxY + 5, 2, 9, '#cbd5e1');
      outlinedRect(ctx, pxX + 9, pxY + 3, 6, 4, leverActive ? '#22c55e' : '#ef4444', '#09090b');
      return true;
    }
    case 'keypad': {
      outlinedRect(ctx, pxX + 6, pxY + 4, 12, 16, '#1e293b', '#09090b');
      px(ctx, pxX + 8, pxY + 6, 8, 4, doorUnlocked ? '#22c55e' : '#ef4444');
      px(ctx, pxX + 8, pxY + 12, 2, 2, '#94a3b8');
      px(ctx, pxX + 11, pxY + 12, 2, 2, '#94a3b8');
      px(ctx, pxX + 14, pxY + 12, 2, 2, '#94a3b8');
      px(ctx, pxX + 8, pxY + 15, 8, 3, '#475569');
      return true;
    }
    case 'pressure_plate': {
      outlinedRect(ctx, pxX + 4, pxY + 4, 16, 16, '#334155', '#09090b');
      px(ctx, pxX + 7, pxY + 7, 10, 10, '#38bdf8');
      return true;
    }
    case 'crate': {
      // Rendered dynamically via cratePositions overlay in drawOverworldScene
      return true;
    }
    case 'archive_shelf': {
      drawShadow(ctx, pxX + 12, pxY + 21, 9, 2.5, 0.45);
      outlinedRect(ctx, pxX + 2, pxY + 1, 20, 21, '#312e81', '#09090b');
      px(ctx, pxX + 19, pxY + 2, 2, 19, '#1e1b4b'); // 2.5D side bevel
      px(ctx, pxX + 4, pxY + 4, 14, 5, '#0f172a');
      px(ctx, pxX + 5, pxY + 5, 5, 3, '#38bdf8');
      px(ctx, pxX + 11, pxY + 5, 6, 3, '#f43f5e');
      px(ctx, pxX + 4, pxY + 12, 14, 5, '#0f172a');
      px(ctx, pxX + 6, pxY + 13, 8, 3, '#facc15');
      px(ctx, pxX + 6, pxY + 20, 10, 2, '#22d3ee'); // floor data cable
      return true;
    }
    case 'flicker_lamp': {
      const flickerOn = Math.floor(timeMs / 170 + gx * 3) % 7 !== 0;
      px(ctx, pxX + 10, pxY + 2, 4, 18, '#1e293b');
      outlinedRect(ctx, pxX + 7, pxY + 2, 10, 7, flickerOn ? '#fde047' : '#334155', '#09090b');
      return true;
    }
    case 'puddle': {
      const ripple = Math.floor(timeMs / 260 + gx) % 2 === 0;
      px(ctx, pxX + 4, pxY + 6, 16, 12, '#0c4a6e');
      px(ctx, pxX + 6, pxY + 8, 12, 8, '#0284c7');
      px(ctx, pxX + 7 + (ripple ? 1 : 0), pxY + 9, 6, 2, '#bae6fd');
      px(ctx, pxX + 11 - (ripple ? 1 : 0), pxY + 13, 5, 2, '#fde047');
      return true;
    }
    case 'poster': {
      px(ctx, pxX, pxY, 24, 24, '#243047');
      px(ctx, pxX, pxY + 19, 24, 5, '#1e293b');
      outlinedRect(ctx, pxX + 4, pxY + 3, 16, 14, '#78350f', '#09090b');
      px(ctx, pxX + 6, pxY + 5, 12, 10, (gx + gy) % 2 === 0 ? '#1e3a8a' : '#3b0764');
      px(ctx, pxX + 8, pxY + 7, 3, 3, '#fde047');
      px(ctx, pxX + 7, pxY + 11, 10, 4, (gx + gy) % 2 === 0 ? '#38bdf8' : '#f43f5e');
      return true;
    }
    default:
      return false;
  }
}

// ============================================================================
// EXPANSION NPC OVERWORLD SPRITES
// ============================================================================
export function drawExpansionNpcSprite(
  ctx: CanvasRenderingContext2D,
  variant: RpgSpriteVariant | undefined,
  spriteColor: string,
  pxX: number,
  pxY: number,
  timeMs: number
): boolean {
  const x = Math.round(pxX);
  const bob = Math.round(Math.sin(timeMs / 440 + pxX * 0.1) * 0.6);
  const y = Math.round(pxY - 8 + bob);
  const BLK = '#09090b';

  if (variant === 'zhenya') {
    drawShadow(ctx, x + 12, pxY + 21, 7.5, 2.5, 0.48);
    drawZhenyaSpriteRect(ctx, x - 1, y - 4, 26, 36, false);
    return true;
  }

  if (variant === 'denis') {
    drawShadow(ctx, x + 12, pxY + 21, 7.5, 2.5, 0.48);
    drawDenisSpriteRect(ctx, x - 1, y - 4, 26, 36, false);
    return true;
  }

  if (variant === 'db_staff') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    outlinedRect(ctx, x + 5, y + 1, 14, 5, '#0f172a', BLK);
    px(ctx, x + 9, y + 2, 6, 2, '#ef4444');
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#f1ba88', BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, '#1e293b', BLK);
    px(ctx, x + 11, y + 14, 2, 7, '#dc2626');
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#0f172a', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#0f172a', BLK);
    return true;
  }

  if (variant === 'shadow_entity') {
    const glitchY = Math.round(Math.sin(timeMs / 95) * 1.2);
    outlinedRect(ctx, x + 4, y + 2 + glitchY, 16, 26, '#050208', '#1f0710');
    px(ctx, x + 7, y + 8 + glitchY, 3, 2, '#dc2626');
    px(ctx, x + 14, y + 8 + glitchY, 3, 2, '#dc2626');
    return true;
  }

  if (variant === 'dima') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    outlinedRect(ctx, x + 5, y + 1, 14, 6, '#7c5334', BLK);
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#f1ba88', BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, '#475569', BLK);
    px(ctx, x + 9, y + 14, 6, 3, '#38bdf8'); // headphones neck
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 5, y + 28, 6, 4, '#09090b', BLK);
    outlinedRect(ctx, x + 13, y + 28, 6, 4, '#09090b', BLK);
    return true;
  }

  if (variant === 'babka') {
    drawShadow(ctx, x + 12, pxY + 21, 7.5, 2.5, 0.48);
    // Headscarf (платок) + fierce bun
    outlinedRect(ctx, x + 5, y + 1, 14, 7, '#b91c1c', BLK);
    px(ctx, x + 7, y + 2, 3, 2, '#facc15');
    px(ctx, x + 13, y + 3, 3, 2, '#facc15');
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#fde68a', BLK);
    px(ctx, x + 7, y + 8, 4, 1, BLK); // angry brows
    px(ctx, x + 13, y + 8, 4, 1, BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 12, '#7c2d12', BLK); // coat
    // BROOM (веник)!
    px(ctx, x + 20, y + 6, 2, 20, '#78350f');
    outlinedRect(ctx, x + 18, y + 2, 6, 6, '#facc15', BLK);
    outlinedRect(ctx, x + 6, y + 26, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 13, y + 26, 5, 5, '#1e293b', BLK);
    return true;
  }

  if (variant === 'polizei') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    outlinedRect(ctx, x + 5, y + 1, 14, 5, '#1e3a8a', BLK); // Polizei cap
    px(ctx, x + 10, y + 2, 4, 2, '#facc15');
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#efb582', BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, '#0f172a', BLK);
    px(ctx, x + 6, y + 16, 12, 4, '#eab308'); // hi-vis vest
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#0f172a', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#0f172a', BLK);
    outlinedRect(ctx, x + 5, y + 28, 6, 4, BLK, BLK);
    outlinedRect(ctx, x + 13, y + 28, 6, 4, BLK, BLK);
    return true;
  }

  if (variant === 'weber' || variant === 'schmidt' || variant === 'muller') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    const hair = variant === 'schmidt' ? '#6b21a8' : variant === 'weber' ? '#94a3b8' : '#334155';
    const coat = variant === 'weber' ? '#1e40af' : variant === 'schmidt' ? '#7e22ce' : '#0f766e';
    outlinedRect(ctx, x + 5, y + 1, 14, 6, hair, BLK);
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#f3bf8b', BLK);
    px(ctx, x + 7, y + 9, 3, 2, '#ffffff');
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 3, 2, '#ffffff');
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, coat, BLK);
    px(ctx, x + 10, y + 14, 4, 9, '#f8fafc');
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 5, y + 28, 6, 4, '#09090b', BLK);
    outlinedRect(ctx, x + 13, y + 28, 6, 4, '#09090b', BLK);
    return true;
  }

  if (variant === 'waiter_cn') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    outlinedRect(ctx, x + 5, y + 1, 14, 6, '#18181b', BLK);
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#f5c28d', BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, '#dc2626', BLK);
    px(ctx, x + 10, y + 15, 4, 2, '#facc15');
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#111827', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#111827', BLK);
    return true;
  }

  if (variant === 'lifeguard') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    outlinedRect(ctx, x + 5, y + 1, 14, 6, '#ca8a04', BLK);
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#efb37a', BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, '#ef4444', BLK);
    px(ctx, x + 9, y + 16, 6, 3, '#ffffff');
    outlinedRect(ctx, x + 19, y + 16, 4, 9, '#f97316', BLK); // rescue float
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#ef4444', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#ef4444', BLK);
    return true;
  }

  if (variant === 'skater' || variant === 'student') {
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
    const hoodieCol = spriteColor || '#38bdf8';
    outlinedRect(ctx, x + 5, y + 1, 14, 6, variant === 'skater' ? '#ef4444' : '#451a03', BLK);
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#f0ba86', BLK);
    px(ctx, x + 8, y + 9, 2, 2, BLK);
    px(ctx, x + 14, y + 9, 2, 2, BLK);
    outlinedRect(ctx, x + 4, y + 14, 16, 10, hoodieCol, BLK);
    if (variant === 'skater') {
      // Skateboard deck tucked under arm!
      outlinedRect(ctx, x + 18, y + 13, 5, 13, '#facc15', BLK);
      px(ctx, x + 19, y + 16, 3, 2, '#ec4899');
    }
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 5, y + 28, 6, 4, '#09090b', BLK);
    outlinedRect(ctx, x + 13, y + 28, 6, 4, '#09090b', BLK);
    return true;
  }

  return false;
}

// ============================================================================
// OVERWORLD CAR DRIVING + FLASHING POLIZEI CHASE + PARK ROCKET ANIMATION
// ============================================================================
export function drawDrivingCarSprite(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  dir: RpgDirection,
  color = '#ef4444'
) {
  const x = Math.round(screenX);
  const y = Math.round(screenY);
  drawShadow(ctx, x + 12, y + 21, 12, 3, 0.48);

  if (dir === 'left' || dir === 'right') {
    outlinedRect(ctx, x - 2, y + 5, 28, 13, color, '#09090b');
    outlinedRect(ctx, x + 4, y + 1, 16, 8, color, '#09090b');
    px(ctx, x + 6, y + 3, 12, 4, '#bae6fd');
    const frontX = dir === 'right' ? x + 23 : x - 2;
    px(ctx, frontX, y + 9, 3, 4, '#fef08a');
    outlinedRect(ctx, x + 2, y + 16, 6, 5, '#0f172a', '#000000');
    outlinedRect(ctx, x + 16, y + 16, 6, 5, '#0f172a', '#000000');
  } else {
    outlinedRect(ctx, x + 2, y + 1, 20, 22, color, '#09090b');
    px(ctx, x + 5, y + 5, 14, 6, '#bae6fd');
    px(ctx, x + 5, y + 13, 14, 5, '#7dd3fc');
    const beamY = dir === 'up' ? y + 1 : y + 20;
    px(ctx, x + 4, beamY, 4, 2, '#fef08a');
    px(ctx, x + 16, beamY, 4, 2, '#fef08a');
  }
}

export function drawPolizeiCruiser(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  timeMs: number
) {
  const x = Math.round(screenX);
  const y = Math.round(screenY);
  drawShadow(ctx, x + 12, y + 21, 12, 3, 0.5);
  // Silver & blue Polizei cruiser
  outlinedRect(ctx, x - 2, y + 5, 28, 13, '#e2e8f0', '#09090b');
  px(ctx, x - 1, y + 11, 26, 5, '#1d4ed8');
  outlinedRect(ctx, x + 4, y + 1, 16, 8, '#1d4ed8', '#09090b');
  px(ctx, x + 6, y + 3, 12, 4, '#bae6fd');

  // Flashing blue & red Polizei sirens!
  const flash = Math.floor(timeMs / 110) % 2 === 0;
  px(ctx, x + 7, y - 2, 5, 3, flash ? '#38bdf8' : '#1e3a8a');
  px(ctx, x + 12, y - 2, 5, 3, flash ? '#7f1d1d' : '#ef4444');
  // Siren bloom aura
  ctx.save();
  ctx.fillStyle = flash ? 'rgba(56, 189, 248, 0.34)' : 'rgba(239, 68, 68, 0.34)';
  ctx.beginPath();
  ctx.arc(x + 12, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  outlinedRect(ctx, x + 2, y + 16, 6, 5, '#0f172a', '#000000');
  outlinedRect(ctx, x + 16, y + 16, 6, 5, '#0f172a', '#000000');
}

export function drawRocketLaunchEffect(
  ctx: CanvasRenderingContext2D,
  startScreenX: number,
  startScreenY: number,
  targetScreenX: number,
  targetScreenY: number,
  progress: number,
  timeMs: number
) {
  const rx = startScreenX + (targetScreenX - startScreenX) * progress;
  const ry = startScreenY + (targetScreenY - startScreenY) * progress;

  // Smoke & spark trail
  for (let i = 1; i <= 8; i++) {
    const t = Math.max(0, progress - i * 0.045);
    const tx = startScreenX + (targetScreenX - startScreenX) * t;
    const ty = startScreenY + (targetScreenY - startScreenY) * t;
    const size = Math.max(2, 9 - i);
    px(
      ctx,
      tx - size / 2,
      ty - size / 2,
      size,
      size,
      i <= 2 ? '#fef08a' : i <= 5 ? '#f97316' : 'rgba(226, 232, 240, 0.65)'
    );
  }

  // Rocket projectile body
  outlinedRect(ctx, rx - 4, ry - 8, 8, 14, '#e2e8f0', '#09090b');
  px(ctx, rx - 3, ry - 9, 6, 4, '#ef4444');
  const flame = Math.floor(timeMs / 60) % 2 === 0;
  px(ctx, rx - 2, ry + 6, 4, flame ? 6 : 4, '#facc15');

  // Impact boom flash on window arrival!
  if (progress > 0.9) {
    const radius = (progress - 0.9) * 320;
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.beginPath();
    ctx.arc(targetScreenX, targetScreenY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// EXPANSION 48x48 PORTRAITS (WITH BLINKING & TALKING MOUTH)
// ============================================================================
export function drawExpansionPortrait(
  ctx: CanvasRenderingContext2D,
  kind: RpgPortraitId,
  mood: RpgMood,
  blink: boolean,
  talking: boolean
): boolean {
  const drawBrows = (lx: number, rx: number, by: number, col = '#09090b') => {
    if (mood === 'angry') {
      px(ctx, lx, by, 5, 2, col);
      px(ctx, lx + 4, by + 1, 3, 2, col);
      px(ctx, rx + 2, by, 5, 2, col);
      px(ctx, rx, by + 1, 3, 2, col);
    } else if (mood === 'surprised') {
      px(ctx, lx, by - 2, 6, 2, col);
      px(ctx, rx, by - 2, 6, 2, col);
    } else if (mood === 'smirk') {
      px(ctx, lx, by + 1, 6, 2, col);
      px(ctx, rx, by - 1, 6, 2, col);
    } else {
      px(ctx, lx, by, 6, 2, col);
      px(ctx, rx, by, 6, 2, col);
    }
  };

  const drawMouth = (cx: number, cy: number, col = '#78350f') => {
    if (talking) {
      outlinedRect(ctx, cx - 3, cy - 1, 6, mood === 'happy' ? 5 : 4, '#3b1515', col);
      if (mood === 'happy') px(ctx, cx - 2, cy, 4, 1, '#ffffff');
    } else if (mood === 'happy') {
      px(ctx, cx - 4, cy, 8, 2, col);
      px(ctx, cx - 3, cy, 6, 1, '#ffffff');
    } else if (mood === 'smirk') {
      px(ctx, cx - 3, cy, 6, 2, col);
      px(ctx, cx + 3, cy - 1, 2, 1, col);
    } else if (mood === 'angry') {
      px(ctx, cx - 4, cy + 1, 8, 2, col);
    } else if (mood === 'surprised') {
      outlinedRect(ctx, cx - 2, cy - 1, 5, 4, '#09090b', col);
    } else {
      px(ctx, cx - 3, cy, 6, 2, col);
    }
  };

  const drawFaceBase = (
    bg: string,
    hair: string,
    skin: string,
    jacket: string,
    accent: string,
    glasses = false
  ) => {
    px(ctx, 2, 2, 44, 44, bg);
    outlinedRect(ctx, 11, 4, 26, 12, hair, '#000000');
    outlinedRect(ctx, 12, 14, 24, 19, skin, '#000000');
    drawBrows(15, 27, 17, '#09090b');
    const eyeH = blink ? 1 : mood === 'surprised' ? 5 : mood === 'serious' ? 3 : 4;
    if (glasses) {
      px(ctx, 13, 18, 9, 7, '#09090b');
      px(ctx, 22, 20, 4, 2, '#09090b');
      px(ctx, 26, 18, 9, 7, '#09090b');
    }
    if (blink) {
      px(ctx, 15, 21, 5, 1, '#09090b');
      px(ctx, 28, 21, 5, 1, '#09090b');
    } else if (mood === 'happy') {
      px(ctx, 15, 21, 5, 2, '#09090b');
      px(ctx, 16, 20, 3, 1, '#09090b');
      px(ctx, 28, 21, 5, 2, '#09090b');
      px(ctx, 29, 20, 3, 1, '#09090b');
    } else {
      px(ctx, 15, 20, 5, eyeH, '#ffffff');
      px(ctx, 28, 20, 5, eyeH, '#ffffff');
      px(ctx, 17, 20, 2, eyeH, '#09090b');
      px(ctx, 29, 20, 2, eyeH, '#09090b');
    }
    drawMouth(24, 28, '#78350f');
    outlinedRect(ctx, 7, 33, 34, 13, jacket, '#000000');
    px(ctx, 18, 34, 12, 11, accent);
  };

  switch (kind) {
    case 'zhenya': {
      px(ctx, 2, 2, 44, 44, '#0f172a');
      outlinedRect(ctx, 11, 4, 26, 11, '#d4a34f', '#000000');
      px(ctx, 15, 6, 8, 3, '#fde047');
      outlinedRect(ctx, 12, 14, 24, 19, '#f1b98c', '#000000');
      drawBrows(15, 27, 17, '#854d0e');
      const eh = blink ? 1 : mood === 'surprised' ? 5 : 4;
      px(ctx, 15, 20, 5, eh, blink ? '#09090b' : '#ffffff');
      px(ctx, 28, 20, 5, eh, blink ? '#09090b' : '#ffffff');
      if (!blink) {
        px(ctx, 17, 20, 2, eh, '#09090b');
        px(ctx, 29, 20, 2, eh, '#09090b');
      }
      drawMouth(24, 28, '#9a3412');
      outlinedRect(ctx, 7, 33, 34, 13, '#1c1917', '#000000');
      px(ctx, 13, 38, 22, 3, '#f8fafc');
      px(ctx, 15, 42, 18, 1, '#94a3b8');
      return true;
    }
    case 'denis': {
      // Burgundy puffer jacket + black tee + Turkish flag badge (matching Image 1!)
      px(ctx, 2, 2, 44, 44, '#1b090d');
      outlinedRect(ctx, 11, 4, 26, 11, '#3b2316', '#000000');
      px(ctx, 14, 5, 6, 3, '#543524');
      px(ctx, 24, 5, 7, 3, '#543524');
      outlinedRect(ctx, 12, 14, 24, 19, '#efb37a', '#000000');
      drawBrows(15, 27, 17, '#1c110b');
      const eh = blink ? 1 : mood === 'surprised' ? 5 : mood === 'serious' ? 3 : 4;
      if (blink) {
        px(ctx, 15, 21, 5, 1, '#09090b');
        px(ctx, 28, 21, 5, 1, '#09090b');
      } else if (mood === 'happy') {
        px(ctx, 15, 21, 5, 2, '#09090b');
        px(ctx, 16, 20, 3, 1, '#09090b');
        px(ctx, 28, 21, 5, 2, '#09090b');
        px(ctx, 29, 20, 3, 1, '#09090b');
      } else {
        px(ctx, 15, 20, 5, eh, '#ffffff');
        px(ctx, 28, 20, 5, eh, '#ffffff');
        px(ctx, 17, 20, 2, eh, '#09090b');
        px(ctx, 29, 20, 2, eh, '#09090b');
      }
      drawMouth(24, 28, '#8c4e2a');
      // Ribbed burgundy puffer jacket + dark tee + Turkish flag patch!
      outlinedRect(ctx, 6, 33, 36, 13, '#7f1d1d', '#000000');
      px(ctx, 8, 37, 10, 1, '#450a0a');
      px(ctx, 8, 41, 10, 1, '#450a0a');
      px(ctx, 30, 37, 10, 1, '#450a0a');
      px(ctx, 30, 41, 10, 1, '#450a0a');
      px(ctx, 19, 34, 10, 12, '#111318');
      outlinedRect(ctx, 29, 36, 9, 6, '#dc2626', '#450a0a');
      px(ctx, 31, 38, 3, 2, '#ffffff');
      px(ctx, 35, 38, 1, 2, '#ffffff');
      return true;
    }
    case 'denis_exe': {
      // Nightmare Denis.EXE animated portrait with glowing red pupils & fanged grin
      px(ctx, 2, 2, 44, 44, '#1a0306');
      px(ctx, 4, 6, 40, 2, '#450a0a');
      px(ctx, 4, 15, 40, 1, '#7f1d1d');
      outlinedRect(ctx, 11, 4, 26, 11, '#120708', '#000000');
      outlinedRect(ctx, 12, 14, 24, 19, '#9f6b56', '#000000');
      // Angry furrowed brows + hollow black eyes with glowing red pinholes!
      px(ctx, 14, 16, 6, 2, '#09090b');
      px(ctx, 18, 17, 3, 2, '#09090b');
      px(ctx, 28, 16, 6, 2, '#09090b');
      px(ctx, 27, 17, 3, 2, '#09090b');
      px(ctx, 14, 19, 6, 4, '#050203');
      px(ctx, 28, 19, 6, 4, '#050203');
      px(ctx, 16, 20, 2, 2, blink ? '#7f1d1d' : '#ff1e38');
      px(ctx, 30, 20, 2, 2, blink ? '#7f1d1d' : '#ff1e38');
      // Dark tear streaks
      px(ctx, 15, 23, 2, 5, '#2b090d');
      px(ctx, 30, 23, 2, 5, '#2b090d');
      // Jagged fanged horror jaw
      const jH = talking ? 7 : 4;
      outlinedRect(ctx, 17, 27, 14, jH, '#070204', '#450a0a');
      for (let tx = 18; tx <= 29; tx += 3) {
        px(ctx, tx, 27, 1, 2, '#fca5a5');
        px(ctx, tx + 1, 27 + jH - 2, 1, 2, '#fca5a5');
      }
      outlinedRect(ctx, 6, 33, 36, 13, '#450a0a', '#000000');
      px(ctx, 19, 34, 10, 12, '#09090b');
      px(ctx, 29, 36, 9, 6, '#dc2626');
      px(ctx, 31, 38, 3, 2, '#ffffff');
      return true;
    }
    case 'dima':
      drawFaceBase('#1e293b', '#7c5334', '#f1ba88', '#475569', '#38bdf8', false);
      return true;
    case 'babka':
      drawFaceBase('#450a0a', '#b91c1c', '#fde68a', '#7c2d12', '#facc15', true);
      return true;
    case 'polizei':
      drawFaceBase('#0c1938', '#1d4ed8', '#efb582', '#0f172a', '#eab308', false);
      return true;
    case 'weber':
      drawFaceBase('#0f172a', '#94a3b8', '#f3bf8b', '#1e40af', '#f8fafc', true);
      return true;
    case 'schmidt':
      drawFaceBase('#2e1065', '#6b21a8', '#f3bf8b', '#7e22ce', '#f8fafc', true);
      return true;
    case 'muller':
      drawFaceBase('#042f2e', '#334155', '#f3bf8b', '#0f766e', '#38bdf8', true);
      return true;
    case 'student':
      drawFaceBase('#172554', '#451a03', '#f0ba86', '#2563eb', '#f8fafc', false);
      return true;
    case 'waiter_cn':
      drawFaceBase('#450a0a', '#18181b', '#f5c28d', '#dc2626', '#facc15', false);
      return true;
    case 'skater':
      drawFaceBase('#1e1b4b', '#ef4444', '#f0ba86', '#f97316', '#facc15', false);
      return true;
    case 'lifeguard':
      drawFaceBase('#0c4a6e', '#ca8a04', '#efb37a', '#ef4444', '#ffffff', false);
      return true;
    case 'db_staff':
      drawFaceBase('#0f172a', '#1e293b', '#f1ba88', '#1e293b', '#dc2626', false);
      return true;
    case 'shadow_entity': {
      px(ctx, 2, 2, 44, 44, '#050106');
      outlinedRect(ctx, 11, 8, 26, 28, '#09030a', '#450a0a');
      px(ctx, 15, 19, 4, blink ? 1 : 3, '#dc2626');
      px(ctx, 29, 19, 4, blink ? 1 : 3, '#dc2626');
      if (talking) px(ctx, 18, 28, 12, 3, '#7f1d1d');
      return true;
    }
    default:
      return false;
  }
}

// ============================================================================
// TRAFFIC VEHICLES WITH COMIC BUBBLE, PUSHABLE CRATES, DUST & TRAIN SCENERY
// ============================================================================
export function drawPushCrateSprite(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  onPlate = false
) {
  const x = Math.round(screenX);
  const y = Math.round(screenY);
  drawShadow(ctx, x + 12, y + 21, 9, 2.5, 0.42);
  outlinedRect(ctx, x + 2, y + 2, 20, 20, onPlate ? '#0f766e' : '#92400e', '#09090b');
  px(ctx, x + 4, y + 4, 16, 16, onPlate ? '#14b8a6' : '#b45309');
  px(ctx, x + 4, y + 11, 16, 2, '#78350f');
  px(ctx, x + 11, y + 4, 2, 16, '#78350f');
}

export function drawDustPuffParticle(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  lifeRatio: number
) {
  const alpha = Math.max(0, Math.min(0.65, lifeRatio * 0.65));
  const sz = Math.max(2, Math.round(2 + (1 - lifeRatio) * 3));
  ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
  ctx.fillRect(Math.round(screenX - sz / 2), Math.round(screenY - sz / 2), sz, sz);
}

export function drawTrafficCarWithSpeech(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  dir: 'left' | 'right',
  color: string,
  braking: boolean,
  bubbleText?: string
) {
  drawDrivingCarSprite(ctx, screenX, screenY, dir, color);
  if (braking) {
    const tailX = dir === 'right' ? Math.round(screenX - 2) : Math.round(screenX + 24);
    px(ctx, tailX, Math.round(screenY + 9), 3, 5, '#ef4444');
  }
  if (bubbleText) {
    ctx.save();
    ctx.font = 'bold 7px monospace';
    const textW = Math.min(130, Math.max(48, Math.ceil(ctx.measureText(bubbleText).width) + 10));
    const bx = Math.round(screenX + 12 - textW / 2);
    const by = Math.round(screenY - 20);
    outlinedRect(ctx, bx, by, textW, 14, '#fefce8', '#09090b');
    px(ctx, Math.round(screenX + 10), by + 13, 4, 3, '#fefce8');
    ctx.fillStyle = '#09090b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubbleText.slice(0, 24), Math.round(screenX + 12), by + 7);
    ctx.restore();
  }
}

export function drawTrainWindowScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeMs: number,
  direction: 'to_dresden' | 'to_freiberg'
) {
  ctx.imageSmoothingEnabled = false;
  // Evening Saxony sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(0.55, '#1e3a8a');
  sky.addColorStop(1, '#fb923c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars & distant Saxony hills
  const dirSign = direction === 'to_dresden' ? 1 : -1;
  for (let i = 0; i < 18; i++) {
    const sx = ((i * 37) % (w - 10)) + 5;
    const sy = ((i * 19) % Math.floor(h * 0.32)) + 4;
    px(ctx, sx, sy, 2, 2, 'rgba(255,255,255,0.7)');
  }

  // Rolling hills parallax
  const hillOffset = Math.floor((timeMs * 0.045) * dirSign);
  for (let i = -1; i < 7; i++) {
    const hx = ((i * 90 - (hillOffset % 90) + 90) % (w + 180)) - 90;
    const hh = 26 + ((Math.abs(i) * 13) % 18);
    px(ctx, hx, Math.round(h * 0.62) - hh, 100, hh + 10, '#1e293b');
  }

  // Fast passing winter pines & snow fields
  const treeOffset = Math.floor((timeMs * 0.24) * dirSign);
  px(ctx, 0, Math.round(h * 0.62), w, Math.round(h * 0.38), '#94a3b8');
  for (let t = -1; t < 16; t++) {
    const tx = (((t * 36 - (treeOffset % 36)) + 36) % (w + 72)) - 36;
    const ty = Math.round(h * 0.56);
    px(ctx, tx + 6, ty + 14, 4, 8, '#451a03');
    px(ctx, tx + 2, ty + 6, 12, 10, '#14532d');
    px(ctx, tx + 4, ty, 8, 8, '#166534');
    px(ctx, tx + 4, ty, 8, 2, '#e2e8f0');
  }

  // Overhead catenary poles zooming past
  const poleOffset = Math.floor((timeMs * 0.42) * dirSign);
  for (let p = 0; p < 3; p++) {
    const pxPos = (((p * 160 - (poleOffset % 160)) + 160) % (w + 160)) - 20;
    px(ctx, pxPos, 0, 4, h, 'rgba(15, 23, 42, 0.72)');
  }

  // Train window frame & subtle cozy interior reflection
  px(ctx, 0, 0, w, 10, '#1e293b');
  px(ctx, 0, h - 14, w, 14, '#1e293b');
  px(ctx, 0, 0, 12, h, '#1e293b');
  px(ctx, w - 12, 0, 12, h, '#1e293b');
  px(ctx, w / 2 - 4, 0, 8, h, '#0f172a');
}

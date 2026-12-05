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
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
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
        // Pure/near-white studio backdrop
        if (r > 224 && g > 224 && b > 224) return true;
        // Soft light-grey floor shadow in bottom rows connected to background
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
        data[cur * 4 + 3] = 0; // transparent
        const cx = cur % w;
        const cy = (cur - cx) / w;
        enqueue(cx + 1, cy);
        enqueue(cx - 1, cy);
        enqueue(cx, cy + 1);
        enqueue(cx, cy - 1);
      }

      // Compute tight visible bounding box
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
          cropX: minX,
          cropY: minY,
          cropW: maxX - minX + 1,
          cropH: maxY - minY + 1,
        };
      }
    } catch {
      // Fallback procedural Zhenya sprite will remain active
    }
  };
  img.src = ZHENYA_SPRITE_URL;
  return zhenyaSpriteCache;
}

function drawZhenyaProceduralFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
) {
  const BLK = '#09090b';
  px(ctx, x + 7, y + 0, 10, 4, '#d4a34f'); // blond hair
  outlinedRect(ctx, x + 6, y + 4, 12, 8, '#f1b98c', BLK);
  px(ctx, x + 8, y + 7, 2, 2, BLK);
  px(ctx, x + 14, y + 7, 2, 2, BLK);
  outlinedRect(ctx, x + 4, y + 12, 16, 10, '#1c1917', BLK); // black Rolling tee
  px(ctx, x + 7, y + 15, 10, 2, '#f8fafc');
  outlinedRect(ctx, x + 6, y + 22, 12, 6, '#7b97b8', BLK); // denim cargo shorts
  px(ctx, x + 7, y + 28, 3, 4, '#f1b98c');
  px(ctx, x + 14, y + 28, 3, 4, '#f1b98c');
  px(ctx, x + 6, y + 30, 4, 2, '#111827'); // black socks
  px(ctx, x + 14, y + 30, 4, 2, '#111827');
}

export function drawZhenyaSpriteRect(
  ctx: CanvasRenderingContext2D,
  destX: number,
  destY: number,
  destW: number,
  destH: number,
  hitFlash = false
) {
  const asset = ensureZhenyaSpriteLoaded();
  if (!asset) {
    drawZhenyaProceduralFallback(ctx, destX, destY);
    return;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (hitFlash) {
    ctx.filter = 'brightness(2.2) contrast(1.2)';
  }
  ctx.drawImage(
    asset.canvas,
    asset.cropX,
    asset.cropY,
    asset.cropW,
    asset.cropH,
    Math.round(destX),
    Math.round(destY),
    Math.round(destW),
    Math.round(destH)
  );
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
    px(ctx, pxX, pxY + 23, s, 1, '#94a3b8');
    px(ctx, pxX + 23, pxY, 1, s, '#94a3b8');
    return true;
  }
  if (theme === 'school') {
    const isYard = gy >= 11;
    if (isYard) {
      px(ctx, pxX, pxY, s, s, '#94a3b8');
      px(ctx, pxX + 2, pxY + 2, 20, 20, '#cbd5e1');
    } else {
      const even = (gx + gy) % 2 === 0;
      px(ctx, pxX, pxY, s, s, even ? '#fde68a' : '#fcd34d');
      px(ctx, pxX, pxY + 23, s, 1, '#d97706');
    }
    return true;
  }
  if (theme === 'chinese_bistro') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#450a0a' : '#3b0707');
    px(ctx, pxX, pxY + 23, s, 1, '#7f1d1d');
    px(ctx, pxX + 23, pxY, 1, s, '#7f1d1d');
    return true;
  }
  if (theme === 'pool') {
    px(ctx, pxX, pxY, s, s, '#bae6fd');
    px(ctx, pxX, pxY + 23, s, 1, '#7dd3fc');
    px(ctx, pxX + 23, pxY, 1, s, '#7dd3fc');
    return true;
  }
  if (theme === 'skate_park') {
    const checker = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, checker ? '#475569' : '#3f4b5e');
    px(ctx, pxX, pxY + 23, s, 1, '#334155');
    return true;
  }
  if (theme === 'zhenya_yard' && kind !== 'apartment_facade' && kind !== 'apartment_window' && kind !== 'intercom') {
    if (kind === 'cobble' || kind === 'portal') {
      px(ctx, pxX, pxY, s, s, '#525f75');
      px(ctx, pxX + 2, pxY + 2, 20, 20, '#64748b');
    } else {
      px(ctx, pxX, pxY, s, s, '#9cb4e9');
      if ((gx + gy) % 3 === 0) px(ctx, pxX + 6, pxY + 12, 6, 2, '#c8dafe');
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
  timeMs: number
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
      drawShadow(ctx, pxX + 12, pxY + 21, 9, 2, 0.35);
      outlinedRect(ctx, pxX + 2, pxY + 5, 20, 13, '#d97706', '#09090b');
      px(ctx, pxX + 4, pxY + 7, 7, 6, '#f8fafc'); // notebook
      px(ctx, pxX + 14, pxY + 8, 4, 4, '#38bdf8');
      px(ctx, pxX + 6, pxY + 18, 12, 4, '#475569'); // chair edge
      return true;
    }
    case 'pool_water': {
      const wave = Math.floor(timeMs / 260 + gx + gy) % 2 === 0;
      px(ctx, pxX, pxY, s, s, wave ? '#0284c7' : '#0369a1');
      px(ctx, pxX + 3, pxY + (wave ? 6 : 8), 10, 2, '#38bdf8');
      px(ctx, pxX + 12, pxY + (wave ? 16 : 14), 9, 2, '#bae6fd');
      // Lane rope on alternating rows
      if (gy === 5 || gy === 7) {
        px(ctx, pxX, pxY + 11, s, 3, gx % 2 === 0 ? '#ef4444' : '#f8fafc');
      }
      return true;
    }
    case 'diving_board': {
      px(ctx, pxX, pxY, s, s, '#0284c7');
      outlinedRect(ctx, pxX + 2, pxY + 6, 20, 10, '#f8fafc', '#0f172a');
      px(ctx, pxX + 4, pxY + 8, 14, 6, '#38bdf8');
      return true;
    }
    case 'locker': {
      drawShadow(ctx, pxX + 12, pxY + 21, 8, 2, 0.35);
      outlinedRect(ctx, pxX + 3, pxY + 1, 18, 21, '#64748b', '#09090b');
      px(ctx, pxX + 11, pxY + 2, 2, 19, '#1e293b');
      px(ctx, pxX + 5, pxY + 4, 4, 2, '#0f172a');
      px(ctx, pxX + 15, pxY + 4, 4, 2, '#0f172a');
      px(ctx, pxX + 8, pxY + 11, 2, 3, '#cbd5e1');
      px(ctx, pxX + 14, pxY + 11, 2, 3, '#cbd5e1');
      return true;
    }
    case 'ramp': {
      outlinedRect(ctx, pxX + 1, pxY + 1, 22, 22, '#64748b', '#1e293b');
      px(ctx, pxX + 2, pxY + 2, 20, 4, '#94a3b8'); // concrete coping
      px(ctx, pxX + 3, pxY + 9, 18, 2, '#cbd5e1');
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
      // Special glowing 4th-floor window of Zhenya!
      px(ctx, pxX, pxY, s, s, '#7c2d12');
      const blink = Math.floor(timeMs / 400) % 2 === 0;
      outlinedRect(ctx, pxX + 3, pxY + 3, 18, 18, blink ? '#fde047' : '#facc15', '#09090b');
      px(ctx, pxX + 8, pxY + 8, 8, 12, '#1e293b'); // Zhenya silhouette looking out!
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
      outlinedRect(ctx, pxX + 3, pxY + 8, 18, 14, '#64748b', '#09090b');
      outlinedRect(ctx, pxX + 8, pxY + 1, 8, 12, '#15803d', '#09090b'); // launcher tube
      px(ctx, pxX + 9, pxY + 0, 6, 3, '#ef4444'); // rocket tip!
      return true;
    }
    case 'lantern_pillar': {
      drawShadow(ctx, pxX + 12, pxY + 21, 6, 2, 0.35);
      px(ctx, pxX + 10, pxY + 14, 4, 9, '#78350f');
      const glow = Math.floor(timeMs / 320 + gx) % 2 === 0;
      outlinedRect(ctx, pxX + 4, pxY + 2, 16, 13, glow ? '#ef4444' : '#dc2626', '#450a0a');
      px(ctx, pxX + 7, pxY + 4, 10, 9, '#f97316');
      px(ctx, pxX + 8, pxY + 1, 8, 2, '#facc15');
      px(ctx, pxX + 8, pxY + 14, 8, 2, '#facc15');
      return true;
    }
    case 'wok_counter': {
      drawShadow(ctx, pxX + 12, pxY + 21, 10, 2.5, 0.35);
      outlinedRect(ctx, pxX + 1, pxY + 4, 22, 17, '#475569', '#09090b');
      outlinedRect(ctx, pxX + 4, pxY + 6, 10, 10, '#1e293b', '#09090b'); // wok pan
      const flame = Math.floor(timeMs / 140 + gx) % 2 === 0;
      px(ctx, pxX + 7, pxY + 9, 4, 4, flame ? '#f97316' : '#fde047');
      outlinedRect(ctx, pxX + 15, pxY + 7, 6, 8, '#d97706', '#09090b'); // bamboo steamer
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
    drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.48);
    // Hair
    outlinedRect(ctx, x + 5, y + 1, 14, 6, '#3f2818', BLK);
    // Face + smart glasses
    outlinedRect(ctx, x + 5, y + 6, 14, 8, '#efb37a', BLK);
    px(ctx, x + 6, y + 8, 5, 3, BLK);
    px(ctx, x + 11, y + 9, 2, 1, BLK);
    px(ctx, x + 13, y + 8, 5, 3, BLK);
    px(ctx, x + 7, y + 9, 3, 1, '#e0f2fe');
    px(ctx, x + 14, y + 9, 3, 1, '#e0f2fe');
    px(ctx, x + 10, y + 12, 4, 1, '#b45309');
    // Cyan-blue geography jacket + world atlas badge
    outlinedRect(ctx, x + 4, y + 14, 16, 10, '#0284c7', BLK);
    px(ctx, x + 10, y + 14, 4, 9, '#f8fafc');
    px(ctx, x + 6, y + 16, 3, 3, '#22c55e'); // tiny globe patch
    outlinedRect(ctx, x + 2, y + 15, 4, 8, '#0369a1', BLK);
    outlinedRect(ctx, x + 18, y + 15, 4, 8, '#0369a1', BLK);
    // Book / Atlas in right hand!
    outlinedRect(ctx, x + 18, y + 19, 5, 5, '#facc15', BLK);
    outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
    outlinedRect(ctx, x + 5, y + 28, 6, 4, '#09090b', BLK);
    outlinedRect(ctx, x + 13, y + 28, 6, 4, '#09090b', BLK);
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
  const drawFaceBase = (bg: string, hair: string, skin: string, jacket: string, accent: string, glasses = false) => {
    px(ctx, 2, 2, 44, 44, bg);
    outlinedRect(ctx, 11, 4, 26, 12, hair, '#000000');
    outlinedRect(ctx, 12, 14, 24, 19, skin, '#000000');
    const eyeH = blink ? 1 : mood === 'surprised' ? 5 : 4;
    if (glasses) {
      px(ctx, 13, 18, 9, 7, '#09090b');
      px(ctx, 22, 20, 4, 2, '#09090b');
      px(ctx, 26, 18, 9, 7, '#09090b');
    }
    px(ctx, 15, 20, 5, eyeH, blink ? '#09090b' : '#ffffff');
    px(ctx, 28, 20, 5, eyeH, blink ? '#09090b' : '#ffffff');
    if (!blink) {
      px(ctx, 17, 20, 2, eyeH, '#09090b');
      px(ctx, 29, 20, 2, eyeH, '#09090b');
    }
    px(ctx, 21, talking ? 28 : 29, 6, talking ? 4 : 2, '#78350f');
    outlinedRect(ctx, 7, 33, 34, 13, jacket, '#000000');
    px(ctx, 18, 34, 12, 11, accent);
  };

  switch (kind) {
    case 'zhenya': {
      px(ctx, 2, 2, 44, 44, '#0f172a');
      outlinedRect(ctx, 11, 4, 26, 11, '#d4a34f', '#000000');
      px(ctx, 15, 6, 8, 3, '#fde047');
      outlinedRect(ctx, 12, 14, 24, 19, '#f1b98c', '#000000');
      px(ctx, 15, 17, 6, 2, '#854d0e');
      px(ctx, 27, 17, 6, 2, '#854d0e');
      const eh = blink ? 1 : 4;
      px(ctx, 15, 20, 5, eh, blink ? '#09090b' : '#ffffff');
      px(ctx, 28, 20, 5, eh, blink ? '#09090b' : '#ffffff');
      if (!blink) {
        px(ctx, 17, 20, 2, eh, '#09090b');
        px(ctx, 29, 20, 2, eh, '#09090b');
      }
      px(ctx, 21, talking ? 28 : 29, 6, talking ? 4 : 2, '#9a3412');
      // Black ROLLING tee + denim collar
      outlinedRect(ctx, 7, 33, 34, 13, '#1c1917', '#000000');
      px(ctx, 13, 38, 22, 3, '#f8fafc');
      px(ctx, 15, 42, 18, 1, '#94a3b8');
      return true;
    }
    case 'denis':
      drawFaceBase('#082f49', '#3f2818', '#efb37a', '#0284c7', '#22c55e', true);
      return true;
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
    default:
      return false;
  }
}

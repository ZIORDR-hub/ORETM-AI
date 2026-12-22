// 32-bit OneShot / Undertale / FNaF Hybrid Canvas Renderer for World 3 Expansion
// Covers: Dresden Center, Shopping Mall, Hotel, DOORS 100-Doors Horror Hotel,
// Dresden Airport, 5 World Cities (Istanbul, Madrid, Shanghai, Almaty, NYC),
// Animated Airplane Flight Scene, FNaF CCTV Camera Feeds, and Interactive Props.

import type {
  RpgMapTheme,
  RpgMood,
  RpgPortraitId,
  RpgSpriteVariant,
  RpgTileKind,
} from './freibergRpgTypes';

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
  alpha = 0.42
) {
  ctx.save();
  ctx.fillStyle = `rgba(4, 6, 14, ${alpha})`;
  ctx.fillRect(
    Math.round(cx - rx),
    Math.round(cy - ry + 1),
    Math.round(rx * 2),
    Math.max(2, Math.round(ry * 2 - 2))
  );
  ctx.fillRect(
    Math.round(cx - rx + 2),
    Math.round(cy - ry),
    Math.max(2, Math.round(rx * 2 - 4)),
    Math.max(2, Math.round(ry * 2))
  );
  ctx.restore();
}

export function drawWorld3BaseGround(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  gx: number,
  gy: number,
  pxX: number,
  pxY: number,
  timeMs: number,
  theme: RpgMapTheme
): boolean {
  const s = 24;
  const hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;

  if (theme === 'dresden_center') {
    if (kind === 'grass' || kind === 'flowerbed' || kind === 'tree') {
      px(ctx, pxX, pxY, s, s, '#1e3a2f');
      px(ctx, pxX + 2, pxY + 2, 20, 20, '#274d3d');
      return true;
    }
    if (kind === 'road' || kind === 'crosswalk') {
      px(ctx, pxX, pxY, s, s, '#1e293b');
      px(ctx, pxX, pxY, s, 2, '#64748b');
      if (kind === 'crosswalk') {
        for (let i = 0; i < 3; i++) px(ctx, pxX + 2, pxY + 4 + i * 7, 20, 4, '#e2e8f0');
      } else if (gx % 2 === 0) {
        px(ctx, pxX + 4, pxY + 11, 14, 2, '#94a3b8');
      }
      return true;
    }
    // Baroque Dresden Altmarkt sandstone paving
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#948673' : '#857765');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, '#b5a692');
    px(ctx, pxX, pxY + 23, s, 1, '#5c5042');
    px(ctx, pxX + 23, pxY, 1, s, '#5c5042');
    if (hash % 11 === 0) {
      px(ctx, pxX + 5, pxY + 13, 10, 4, '#1e3a5f');
      px(ctx, pxX + 7, pxY + 14, 5, 1, '#fde047');
    }
    return true;
  }

  if (theme === 'dresden_mall') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#f1f5f9' : '#e2e8f0');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, '#ffffff');
    px(ctx, pxX, pxY + 23, s, 1, '#cbd5e1');
    if (gy === 7 || gy === 8) {
      px(ctx, pxX, pxY + 2, s, 20, '#dbeafe');
      px(ctx, pxX + 4, pxY + 10, 16, 2, 'rgba(56, 189, 248, 0.35)');
    }
    if (hash % 7 === 0) px(ctx, pxX + 5, pxY + 5, 8, 2, 'rgba(255,255,255,0.65)');
    return true;
  }

  if (theme === 'dresden_hotel') {
    const isHall = gy >= 5 && gy <= 9;
    if (isHall) {
      px(ctx, pxX, pxY, s, s, '#5b0e24');
      px(ctx, pxX + 2, pxY + 2, s - 4, s - 4, '#7f1d1d');
      px(ctx, pxX, pxY + 1, s, 2, '#f59e0b');
      px(ctx, pxX, pxY + 21, s, 2, '#f59e0b');
      return true;
    }
    px(ctx, pxX, pxY, s, s, '#b4743f');
    px(ctx, pxX, pxY + 8, s, 1, '#854d0e');
    px(ctx, pxX, pxY + 16, s, 1, '#854d0e');
    px(ctx, pxX + 11, pxY, 1, 8, '#854d0e');
    return true;
  }

  if (theme === 'horror_hotel') {
    const isRunner = gy >= 6 && gy <= 8;
    if (isRunner) {
      px(ctx, pxX, pxY, s, s, '#2e0810');
      px(ctx, pxX + 2, pxY + 2, s - 4, s - 4, '#450a0a');
      px(ctx, pxX, pxY + 1, s, 1, '#92400e');
      px(ctx, pxX, pxY + 22, s, 1, '#92400e');
      if (hash % 5 === 0) px(ctx, pxX + 6, pxY + 8, 7, 4, '#1c0406');
      return true;
    }
    px(ctx, pxX, pxY, s, s, '#24130b');
    px(ctx, pxX, pxY + 7, s, 1, '#090402');
    px(ctx, pxX, pxY + 15, s, 1, '#090402');
    if (hash % 4 === 0) px(ctx, pxX + 4, pxY + 10, 6, 2, '#3d2113');
    return true;
  }

  if (theme === 'dresden_airport') {
    if (gy <= 3) {
      // Runway tarmac
      px(ctx, pxX, pxY, s, s, '#181c24');
      if (gy === 2 && gx % 2 === 0) px(ctx, pxX + 4, pxY + 11, 14, 2, '#facc15');
      if (gy === 3 && gx % 3 === 0) {
        const blink = Math.floor(timeMs / 280 + gx) % 2 === 0;
        px(ctx, pxX + 10, pxY + 18, 4, 4, blink ? '#38bdf8' : '#0284c7');
      }
      return true;
    }
    // Terminal polished terrazzo floor
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#cbd5e1' : '#b8c5d6');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, '#f1f5f9');
    if (gy === 5) px(ctx, pxX, pxY + 20, s, 2, '#eab308');
    return true;
  }

  if (theme === 'istanbul') {
    if (gy <= 2) {
      // Bosphorus Strait water with shimmering sunlight
      const wave = Math.floor(timeMs / 260 + gx) % 2 === 0;
      px(ctx, pxX, pxY, s, s, '#0369a1');
      px(ctx, pxX + 2, pxY + (wave ? 6 : 8), 12, 2, '#38bdf8');
      px(ctx, pxX + 10, pxY + (wave ? 16 : 14), 8, 2, '#bae6fd');
      return true;
    }
    // Turquoise-terracotta Iznik stone courtyard
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#d6c19e' : '#c7af88');
    if ((gx + gy) % 4 === 0) {
      px(ctx, pxX + 6, pxY + 6, 12, 12, '#0d9488');
      px(ctx, pxX + 9, pxY + 9, 6, 6, '#f59e0b');
    }
    return true;
  }

  if (theme === 'madrid') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#e6be8a' : '#d9ad73');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, '#fde68a');
    px(ctx, pxX, pxY + 23, s, 1, '#9a5b25');
    if (hash % 6 === 0) px(ctx, pxX + 5, pxY + 11, 6, 2, '#f59e0b');
    return true;
  }

  if (theme === 'shanghai') {
    if (kind === 'road' || kind === 'crosswalk') {
      px(ctx, pxX, pxY, s, s, '#090d16');
      if (kind === 'crosswalk') {
        for (let i = 0; i < 3; i++) px(ctx, pxX + 2, pxY + 4 + i * 7, 20, 4, '#22d3ee');
      } else {
        px(ctx, pxX + 4, pxY + 11, 14, 2, '#ec4899');
      }
      return true;
    }
    px(ctx, pxX, pxY, s, s, '#0f1628');
    px(ctx, pxX + 23, pxY, 1, s, '#1e293b');
    px(ctx, pxX, pxY + 23, s, 1, '#1e293b');
    const glow = Math.floor(timeMs / 320 + gx + gy) % 4 === 0;
    if (hash % 5 === 0) {
      px(ctx, pxX + 6, pxY + 12, 10, 3, glow ? '#ec4899' : '#1e1b4b');
      px(ctx, pxX + 8, pxY + 13, 6, 1, '#38bdf8');
    }
    return true;
  }

  if (theme === 'almaty') {
    if (kind === 'grass' || kind === 'bamboo' || kind === 'flowerbed') {
      px(ctx, pxX, pxY, s, s, '#166534');
      px(ctx, pxX + 4, pxY + 6, 3, 2, '#22c55e');
      if (hash % 3 === 0) px(ctx, pxX + 14, pxY + 14, 3, 2, '#4ade80');
      return true;
    }
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#cbd5e1' : '#b4c2d4');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, '#f8fafc');
    return true;
  }

  if (theme === 'newyork') {
    if (kind === 'road' || kind === 'crosswalk') {
      px(ctx, pxX, pxY, s, s, '#111827');
      if (kind === 'crosswalk') {
        for (let i = 0; i < 3; i++) px(ctx, pxX + 2, pxY + 4 + i * 7, 20, 4, '#f8fafc');
      } else {
        px(ctx, pxX, pxY + 10, s, 1, '#facc15');
        px(ctx, pxX, pxY + 13, s, 1, '#facc15');
      }
      return true;
    }
    px(ctx, pxX, pxY, s, s, '#334155');
    px(ctx, pxX + 1, pxY + 1, 22, 22, '#475569');
    if (hash % 7 === 0) {
      px(ctx, pxX + 5, pxY + 14, 12, 5, '#0f172a');
      px(ctx, pxX + 7, pxY + 15, 7, 1, '#ec4899');
      px(ctx, pxX + 8, pxY + 17, 5, 1, '#38bdf8');
    }
    return true;
  }

  return false;
}

export interface World3TileOpts {
  tvOffIds?: string[];
  lightsOff?: boolean;
  isHidingInCloset?: boolean;
  horrorDoorNumber?: number;
  shanghaiMusicActive?: boolean;
}

export function drawWorld3Tile(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  gx: number,
  gy: number,
  pxX: number,
  pxY: number,
  timeMs: number,
  theme: RpgMapTheme,
  opts?: World3TileOpts
): boolean {
  const s = 24;

  // Seek creepy animated eyes on walls inside Horror Hotel after Room 004
  if (kind === 'wall' && theme === 'horror_hotel') {
    px(ctx, pxX, pxY, s, s, '#1f0b0e');
    px(ctx, pxX, pxY + 2, s, 18, '#331117');
    px(ctx, pxX, pxY + 20, s, 4, '#110608');
    if ((gx + gy) % 5 === 0 && (opts?.horrorDoorNumber ?? 1) >= 4) {
      const lookX = Math.round(Math.sin(timeMs / 500 + gx) * 1.5);
      outlinedRect(ctx, pxX + 5, pxY + 6, 14, 8, '#f8fafc', '#09090b');
      px(ctx, pxX + 10 + lookX, pxY + 8, 4, 4, '#09090b');
      px(ctx, pxX + 11 + lookX, pxY + 9, 2, 2, '#ef4444');
    }
    return true;
  }

  if (kind === 'closet') {
    drawShadow(ctx, pxX + 12, pxY + 22, 9, 2.5, 0.45);
    const activeGlow = opts?.isHidingInCloset ? '#38bdf8' : '#09090b';
    outlinedRect(ctx, pxX + 2, pxY + 1, 20, 22, '#5c3317', activeGlow);
    px(ctx, pxX + 3, pxY + 2, 18, 3, '#78350f');
    // Double doors + DOORS signature louvered peep-slits!
    outlinedRect(ctx, pxX + 4, pxY + 6, 7, 15, '#451a03', '#1c0a00');
    outlinedRect(ctx, pxX + 13, pxY + 6, 7, 15, '#451a03', '#1c0a00');
    for (let sy = 8; sy <= 14; sy += 2) {
      px(ctx, pxX + 5, pxY + sy, 5, 1, opts?.isHidingInCloset ? '#38bdf8' : '#1e0c02');
      px(ctx, pxX + 14, pxY + sy, 5, 1, opts?.isHidingInCloset ? '#38bdf8' : '#1e0c02');
    }
    px(ctx, pxX + 10, pxY + 13, 1, 3, '#facc15');
    px(ctx, pxX + 13, pxY + 13, 1, 3, '#facc15');
    return true;
  }

  if (kind === 'vending') {
    drawShadow(ctx, pxX + 12, pxY + 22, 9, 2.5, 0.44);
    const bodyCol = theme === 'shanghai' ? '#be123c' : '#0284c7';
    outlinedRect(ctx, pxX + 3, pxY + 1, 18, 22, bodyCol, '#09090b');
    outlinedRect(ctx, pxX + 5, pxY + 3, 10, 11, '#082f49', '#09090b');
    // Colorful snack rows behind glass
    const twinkle = Math.floor(timeMs / 350 + gx) % 2 === 0;
    px(ctx, pxX + 6, pxY + 4, 3, 3, '#ef4444');
    px(ctx, pxX + 10, pxY + 4, 3, 3, '#facc15');
    px(ctx, pxX + 6, pxY + 8, 3, 3, '#22c55e');
    px(ctx, pxX + 10, pxY + 8, 3, 3, '#38bdf8');
    px(ctx, pxX + 16, pxY + 5, 3, 4, twinkle ? '#4ade80' : '#22c55e');
    outlinedRect(ctx, pxX + 5, pxY + 16, 12, 5, '#09090b', '#334155');
    return true;
  }

  if (kind === 'coffee_machine') {
    drawShadow(ctx, pxX + 12, pxY + 22, 8, 2, 0.36);
    outlinedRect(ctx, pxX + 4, pxY + 2, 16, 20, '#cbd5e1', '#09090b');
    px(ctx, pxX + 6, pxY + 4, 12, 4, '#334155');
    px(ctx, pxX + 8, pxY + 5, 3, 2, '#f97316');
    px(ctx, pxX + 13, pxY + 5, 3, 2, '#22c55e');
    px(ctx, pxX + 7, pxY + 10, 10, 8, '#1e293b');
    outlinedRect(ctx, pxX + 9, pxY + 13, 6, 4, '#f8fafc', '#09090b');
    const steam = (Math.floor(timeMs / 250 + gx) % 3);
    px(ctx, pxX + 11, pxY + 1 - steam, 2, 2, 'rgba(255,255,255,0.85)');
    return true;
  }

  if (kind === 'arcade_cabinet') {
    drawShadow(ctx, pxX + 12, pxY + 22, 9, 2.5, 0.48);
    outlinedRect(ctx, pxX + 3, pxY + 1, 18, 22, '#312e81', '#09090b');
    px(ctx, pxX + 19, pxY + 2, 2, 20, '#1e1b4b');
    const marqueeHue = Math.floor(timeMs / 180 + gx) % 2 === 0;
    px(ctx, pxX + 5, pxY + 2, 13, 3, marqueeHue ? '#ec4899' : '#22d3ee');
    outlinedRect(ctx, pxX + 5, pxY + 6, 13, 9, '#09090b', '#4f46e5');
    px(ctx, pxX + 7, pxY + 8, 4, 4, marqueeHue ? '#facc15' : '#4ade80');
    px(ctx, pxX + 12, pxY + 10, 4, 3, '#38bdf8');
    px(ctx, pxX + 4, pxY + 16, 15, 4, '#1e293b');
    px(ctx, pxX + 7, pxY + 17, 2, 2, '#ef4444');
    px(ctx, pxX + 13, pxY + 17, 3, 2, '#facc15');
    return true;
  }

  if (kind === 'cctv_monitor') {
    drawShadow(ctx, pxX + 12, pxY + 22, 10, 2.5, 0.46);
    outlinedRect(ctx, pxX + 1, pxY + 2, 22, 19, '#1e293b', '#09090b');
    const recOn = Math.floor(timeMs / 400) % 2 === 0;
    outlinedRect(ctx, pxX + 3, pxY + 4, 8, 8, '#052e16', '#09090b');
    px(ctx, pxX + 4, pxY + 6, 6, 3, '#22c55e');
    outlinedRect(ctx, pxX + 13, pxY + 4, 8, 8, '#052e16', '#09090b');
    px(ctx, pxX + 14, pxY + 7, 6, 2, '#4ade80');
    px(ctx, pxX + 18, pxY + 5, 2, 2, recOn ? '#ef4444' : '#7f1d1d');
    px(ctx, pxX + 3, pxY + 14, 18, 6, '#334155');
    px(ctx, pxX + 5, pxY + 15, 5, 2, '#38bdf8');
    return true;
  }

  if (kind === 'hotel_desk') {
    drawShadow(ctx, pxX + 12, pxY + 22, 11, 2.5, 0.42);
    outlinedRect(ctx, pxX + 1, pxY + 4, 22, 18, '#78350f', '#09090b');
    px(ctx, pxX + 2, pxY + 5, 20, 4, '#d97706');
    outlinedRect(ctx, pxX + 4, pxY + 1, 8, 6, '#38bdf8', '#09090b');
    px(ctx, pxX + 15, pxY + 2, 4, 3, '#facc15');
    return true;
  }

  if (kind === 'neon_sign') {
    const pulse = Math.floor(timeMs / 240 + gx) % 2 === 0;
    outlinedRect(ctx, pxX + 1, pxY + 2, 22, 20, '#0f172a', '#09090b');
    outlinedRect(
      ctx,
      pxX + 3,
      pxY + 4,
      18,
      10,
      theme === 'shanghai'
        ? '#881337'
        : theme === 'newyork'
        ? '#312e81'
        : '#0f766e',
      pulse ? '#facc15' : '#38bdf8'
    );
    px(ctx, pxX + 5, pxY + 7, 14, 4, pulse ? '#ec4899' : '#22d3ee');
    px(ctx, pxX + 9, pxY + 14, 6, 8, '#334155');
    return true;
  }

  if (kind === 'plane_gate') {
    outlinedRect(ctx, pxX + 1, pxY + 1, 22, 22, '#e2e8f0', '#0f172a');
    px(ctx, pxX + 2, pxY + 5, 20, 6, '#1d4ed8');
    px(ctx, pxX + 6, pxY + 7, 4, 3, '#bae6fd');
    px(ctx, pxX + 14, pxY + 7, 4, 3, '#bae6fd');
    px(ctx, pxX + 4, pxY + 14, 16, 4, '#dc2626');
    const beacon = Math.floor(timeMs / 350) % 2 === 0;
    px(ctx, pxX + 11, pxY + 2, 3, 2, beacon ? '#ef4444' : '#f8fafc');
    return true;
  }

  if (kind === 'flowerbed') {
    drawShadow(ctx, pxX + 12, pxY + 21, 10, 2.5, 0.34);
    outlinedRect(ctx, pxX + 2, pxY + 4, 20, 17, '#9a3412', '#09090b');
    px(ctx, pxX + 4, pxY + 6, 16, 11, '#15803d');
    px(ctx, pxX + 6, pxY + 7, 3, 3, '#f43f5e');
    px(ctx, pxX + 11, pxY + 11, 3, 3, '#facc15');
    px(ctx, pxX + 15, pxY + 7, 3, 3, '#ec4899');
    return true;
  }

  if (kind === 'city_monument') {
    drawShadow(ctx, pxX + 12, pxY + 22, 10, 3, 0.48);
    outlinedRect(ctx, pxX + 2, pxY + 16, 20, 6, '#475569', '#09090b'); // 2.5D base tier
    outlinedRect(ctx, pxX + 4, pxY + 12, 16, 6, '#64748b', '#09090b');
    const col =
      theme === 'shanghai'
        ? '#ec4899'
        : theme === 'almaty'
        ? '#ef4444'
        : theme === 'istanbul'
        ? '#0d9488'
        : theme === 'newyork'
        ? '#22c55e'
        : '#f59e0b';
    outlinedRect(ctx, pxX + 8, pxY + 2, 8, 12, col, '#09090b');
    const shimmer = Math.floor(timeMs / 240) % 2 === 0;
    px(ctx, pxX + 10, pxY, 4, 3, shimmer ? '#fde047' : '#facc15');
    return true;
  }

  if (kind === 'escalator') {
    outlinedRect(ctx, pxX + 2, pxY + 1, 20, 22, '#334155', '#09090b');
    px(ctx, pxX + 2, pxY + 1, 3, 22, '#94a3b8');
    px(ctx, pxX + 19, pxY + 1, 3, 22, '#94a3b8');
    px(ctx, pxX + 3, pxY + 1, 1, 22, '#bae6fd'); // 2.5D glass rail sheen
    const stepShift = Math.floor(timeMs / 140) % 4;
    for (let y = 3 + stepShift; y < 21; y += 4) {
      px(ctx, pxX + 6, pxY + y, 12, 2, '#cbd5e1');
      px(ctx, pxX + 6, pxY + y + 1, 12, 1, '#facc15');
    }
    return true;
  }

  if (kind === 'display_case') {
    drawShadow(ctx, pxX + 12, pxY + 22, 9, 2.5, 0.36);
    outlinedRect(ctx, pxX + 2, pxY + 3, 20, 19, '#1e293b', '#09090b');
    outlinedRect(ctx, pxX + 4, pxY + 5, 16, 11, '#bae6fd', '#0284c7');
    px(ctx, pxX + 6, pxY + 7, 5, 7, '#0f172a');
    px(ctx, pxX + 13, pxY + 9, 5, 5, '#facc15');
    px(ctx, pxX + 8, pxY + 4, 8, 1, '#fef08a'); // display spotlight
    return true;
  }

  if (kind === 'light_switch') {
    outlinedRect(ctx, pxX + 7, pxY + 5, 10, 14, '#e2e8f0', '#09090b');
    px(ctx, pxX + 10, pxY + 9, 4, 6, '#94a3b8');
    px(ctx, pxX + 11, pxY + 6, 2, 2, opts?.lightsOff ? '#ef4444' : '#22c55e');
    return true;
  }

  if (kind === 'bamboo') {
    const sway = Math.round(Math.sin(timeMs / 460 + gx) * 1);
    drawShadow(ctx, pxX + 12, pxY + 21, 7, 2, 0.36);
    if (theme === 'almaty') {
      // Apple tree of Almaty!
      outlinedRect(ctx, pxX + 10, pxY + 15, 4, 7, '#6b4226', '#09090b');
      outlinedRect(ctx, pxX + 3 + sway, pxY + 2, 18, 14, '#15803d', '#09090b');
      px(ctx, pxX + 6 + sway, pxY + 6, 3, 3, '#ef4444');
      px(ctx, pxX + 14 + sway, pxY + 9, 3, 3, '#ef4444');
      px(ctx, pxX + 10 + sway, pxY + 4, 3, 3, '#f87171');
    } else {
      // Asian bamboo or palm
      outlinedRect(ctx, pxX + 6, pxY + 3, 3, 18, '#16a34a', '#052e16');
      outlinedRect(ctx, pxX + 14, pxY + 5, 3, 16, '#22c55e', '#052e16');
      px(ctx, pxX + 3 + sway, pxY + 4, 6, 4, '#4ade80');
      px(ctx, pxX + 13 + sway, pxY + 6, 7, 4, '#4ade80');
    }
    return true;
  }

  return false;
}

export function drawWorld3NpcSprite(
  ctx: CanvasRenderingContext2D,
  variant: RpgSpriteVariant | undefined,
  spriteColor: string,
  pxX: number,
  pxY: number,
  timeMs: number,
  shanghaiMusicActive = false
): boolean {
  const x = Math.round(pxX);
  const danceBob =
    variant === 'shanghai_guide' && shanghaiMusicActive
      ? Math.round(Math.abs(Math.sin(timeMs / 130)) * -4)
      : Math.round(Math.sin(timeMs / 440 + pxX * 0.1) * 0.6);
  const y = Math.round(pxY - 8 + danceBob);
  const BLK = '#09090b';

  if (variant === 'rush_entity') {
    const jitterX = Math.round((Math.random() - 0.5) * 3);
    const jitterY = Math.round((Math.random() - 0.5) * 3);
    drawShadow(ctx, x + 12, pxY + 21, 9, 3, 0.55);
    outlinedRect(ctx, x + 2 + jitterX, y + jitterY, 20, 22, '#18181b', '#000000');
    px(ctx, x + 5 + jitterX, y + 4 + jitterY, 5, 5, '#f8fafc');
    px(ctx, x + 14 + jitterX, y + 4 + jitterY, 5, 5, '#f8fafc');
    px(ctx, x + 7 + jitterX, y + 6 + jitterY, 2, 2, '#09090b');
    px(ctx, x + 16 + jitterX, y + 6 + jitterY, 2, 2, '#09090b');
    outlinedRect(ctx, x + 5 + jitterX, y + 12 + jitterY, 14, 7, '#09090b', '#dc2626');
    for (let tx = 6; tx < 18; tx += 3) {
      px(ctx, x + tx + jitterX, y + 13 + jitterY, 2, 2, '#f8fafc');
      px(ctx, x + tx + jitterX, y + 16 + jitterY, 2, 2, '#f8fafc');
    }
    return true;
  }

  if (variant === 'screech_entity') {
    const bob = Math.round(Math.sin(timeMs / 150) * 2);
    outlinedRect(ctx, x + 4, y + 2 + bob, 16, 16, '#09090b', '#450a0a');
    px(ctx, x + 7, y + 7 + bob, 3, 3, '#ffffff');
    px(ctx, x + 14, y + 7 + bob, 3, 3, '#ffffff');
    px(ctx, x + 8, y + 12 + bob, 8, 3, '#fef08a');
    return true;
  }

  const presets: Partial<
    Record<
      RpgSpriteVariant,
      { hair: string; skin: string; coat: string; accent: string; hat?: string }
    >
  > = {
    receptionist: { hair: '#451a03', skin: '#f3bf8b', coat: '#7f1d1d', accent: '#facc15' },
    shopper: { hair: '#78350f', skin: '#f5c28d', coat: '#ec4899', accent: '#bae6fd' },
    barista: { hair: '#1e293b', skin: '#f1ba88', coat: '#15803d', accent: '#fef3c7' },
    pilot: { hair: '#334155', skin: '#efb582', coat: '#0f172a', accent: '#facc15', hat: '#1e3a8a' },
    istanbul_host: { hair: '#18181b', skin: '#e8a87c', coat: '#b91c1c', accent: '#f8fafc', hat: '#991b1b' },
    madrid_chef: { hair: '#292524', skin: '#eab38f', coat: '#f8fafc', accent: '#dc2626', hat: '#ffffff' },
    shanghai_guide: { hair: '#09090b', skin: '#f5c28d', coat: '#dc2626', accent: '#facc15' },
    almaty_host: { hair: '#1e293b', skin: '#f0b684', coat: '#0284c7', accent: '#facc15', hat: '#0369a1' },
    ny_vendor: { hair: '#451a03', skin: '#eab38f', coat: '#1d4ed8', accent: '#facc15', hat: '#f97316' },
  };

  if (!variant || !presets[variant]) return false;
  const p = presets[variant]!;
  drawShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.45);
  outlinedRect(ctx, x + 5, y + 1, 14, 6, p.hat ?? p.hair, BLK);
  outlinedRect(ctx, x + 5, y + 6, 14, 8, p.skin, BLK);
  px(ctx, x + 8, y + 9, 2, 2, BLK);
  px(ctx, x + 14, y + 9, 2, 2, BLK);
  outlinedRect(ctx, x + 4, y + 14, 16, 10, spriteColor || p.coat, BLK);
  px(ctx, x + 9, y + 15, 6, 3, p.accent);
  outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
  outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
  outlinedRect(ctx, x + 5, y + 28, 6, 4, BLK, BLK);
  outlinedRect(ctx, x + 13, y + 28, 6, 4, BLK, BLK);
  return true;
}

export function drawWorld3Portrait(
  ctx: CanvasRenderingContext2D,
  kind: RpgPortraitId,
  mood: RpgMood,
  blink: boolean,
  talking: boolean
): boolean {
  const presets: Partial<
    Record<RpgPortraitId, { bg: string; hair: string; skin: string; coat: string; accent: string }>
  > = {
    receptionist: { bg: '#2e0814', hair: '#451a03', skin: '#f3bf8b', coat: '#7f1d1d', accent: '#facc15' },
    pilot: { bg: '#0b1830', hair: '#1e3a8a', skin: '#efb582', coat: '#0f172a', accent: '#facc15' },
    istanbul_host: { bg: '#450a0a', hair: '#991b1b', skin: '#e8a87c', coat: '#b91c1c', accent: '#f8fafc' },
    madrid_chef: { bg: '#3f1f08', hair: '#f8fafc', skin: '#eab38f', coat: '#e2e8f0', accent: '#dc2626' },
    shanghai_guide: { bg: '#3b0712', hair: '#09090b', skin: '#f5c28d', coat: '#dc2626', accent: '#facc15' },
    almaty_host: { bg: '#082f49', hair: '#0369a1', skin: '#f0b684', coat: '#0284c7', accent: '#facc15' },
    ny_vendor: { bg: '#1e1b4b', hair: '#f97316', skin: '#eab38f', coat: '#1d4ed8', accent: '#facc15' },
  };

  if (kind === 'rush_entity') {
    px(ctx, 2, 2, 44, 44, '#090408');
    outlinedRect(ctx, 8, 8, 32, 32, '#18181b', '#7f1d1d');
    px(ctx, 13, 15, 7, 7, '#ffffff');
    px(ctx, 28, 15, 7, 7, '#ffffff');
    px(ctx, 16, 17, 3, 3, '#09090b');
    px(ctx, 30, 17, 3, 3, '#09090b');
    outlinedRect(ctx, 13, 27, 22, talking ? 9 : 6, '#050204', '#dc2626');
    return true;
  }

  if (kind === 'screech_entity') {
    px(ctx, 2, 2, 44, 44, '#050507');
    outlinedRect(ctx, 10, 10, 28, 28, '#09090b', '#334155');
    px(ctx, 15, 18, 5, 5, '#ffffff');
    px(ctx, 28, 18, 5, 5, '#ffffff');
    px(ctx, 16, 29, 16, talking ? 5 : 3, '#fef08a');
    return true;
  }

  const p = presets[kind];
  if (!p) return false;
  px(ctx, 2, 2, 44, 44, p.bg);
  outlinedRect(ctx, 11, 4, 26, 12, p.hair, '#000000');
  outlinedRect(ctx, 12, 14, 24, 19, p.skin, '#000000');
  const eh = blink ? 1 : mood === 'surprised' ? 5 : 4;
  px(ctx, 15, 20, 5, eh, blink ? '#09090b' : '#ffffff');
  px(ctx, 28, 20, 5, eh, blink ? '#09090b' : '#ffffff');
  if (!blink) {
    px(ctx, 17, 20, 2, eh, '#09090b');
    px(ctx, 29, 20, 2, eh, '#09090b');
  }
  px(ctx, 21, 28, 6, talking ? 4 : 2, '#78350f');
  outlinedRect(ctx, 7, 33, 34, 13, p.coat, '#000000');
  px(ctx, 18, 34, 12, 11, p.accent);
  return true;
}

// ============================================================================
// CINEMATIC AIRPLANE CABIN & WINDOW FLIGHT SCENE RENDERER
// ============================================================================
export function drawFlightCabinScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeMs: number,
  destinationLabel: string
) {
  ctx.imageSmoothingEnabled = false;
  // Cabin wall dark interior
  px(ctx, 0, 0, w, h, '#1e293b');
  px(ctx, 0, 0, w, 12, '#0f172a');

  // Oval airplane window frame
  const wx = 84;
  const wy = 14;
  const ww = w - 168;
  const wh = h - 28;
  outlinedRect(ctx, wx - 6, wy - 4, ww + 12, wh + 8, '#cbd5e1', '#09090b');

  // Sunset -> high-altitude sky inside window
  const phase = (Math.sin(timeMs / 1800) + 1) * 0.5;
  const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  sky.addColorStop(0, phase > 0.5 ? '#0f172a' : '#0284c7');
  sky.addColorStop(0.6, phase > 0.5 ? '#7c3aed' : '#38bdf8');
  sky.addColorStop(1, '#fb923c');
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);

  // Twinkling high-altitude stars
  for (let i = 0; i < 14; i++) {
    const sx = wx + 8 + ((i * 23) % (ww - 16));
    const sy = wy + 6 + ((i * 11) % Math.max(12, Math.floor(wh * 0.42)));
    px(ctx, sx, sy, 2, 2, 'rgba(255,255,255,0.65)');
  }

  // Drifting fluffy clouds below the wing
  const cloudShift = Math.floor(timeMs * 0.08);
  for (let c = 0; c < 6; c++) {
    const cx = wx + ((((c * 48 - cloudShift) % (ww + 60)) + (ww + 60)) % (ww + 60)) - 30;
    const cy = wy + wh - 24 + (c % 2) * 8;
    if (cx + 26 > wx && cx < wx + ww) {
      px(ctx, Math.max(wx, cx), cy, 26, 8, '#f8fafc');
      px(ctx, Math.max(wx, cx + 4), cy - 4, 16, 5, '#ffffff');
    }
  }

  // Airplane wing & blinking navigation strobe
  px(ctx, wx, wy + wh - 12, Math.round(ww * 0.65), 8, '#94a3b8');
  px(ctx, wx, wy + wh - 13, Math.round(ww * 0.65), 2, '#f8fafc');
  const strobe = Math.floor(timeMs / 350) % 2 === 0;
  px(ctx, wx + Math.round(ww * 0.62), wy + wh - 14, 4, 4, strobe ? '#ef4444' : '#f8fafc');

  // Re-clip dark cabin side panels
  px(ctx, 0, 0, wx - 6, h, '#1e293b');
  px(ctx, wx + ww + 6, 0, w - (wx + ww + 6), h, '#1e293b');

  // Mini Armin silhouette in foreground seat looking out the window
  outlinedRect(ctx, 20, h - 42, 42, 42, '#0f172a', '#000000');
  outlinedRect(ctx, 32, h - 54, 18, 16, '#eab38f', '#09090b');
  outlinedRect(ctx, 30, h - 58, 22, 8, '#3b2316', '#09090b');

  ctx.save();
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = '#fef08a';
  ctx.fillText(`ORETM AIR -> ${destinationLabel}`, 14, h - 6);
  ctx.restore();
}

// ============================================================================
// FNaF SECURITY CCTV CAMERA RENDERER (CAM 01..06)
// ============================================================================
export const FNAF_CAMERAS = [
  { id: 'CAM 01', label: 'Чайковского 6 · Тёмная комната', code: 'TSCH_DARK' },
  { id: 'CAM 02', label: 'ZIORDR Studio · Серверная', code: 'ZIORDR_SRV' },
  { id: 'CAM 03', label: 'Обермаркт · Главная площадь', code: 'FREIBERG_SQ' },
  { id: 'CAM 04', label: 'Архивы ZIORDR · Подземелье', code: 'ARCHIVE_B2' },
  { id: 'CAM 05', label: 'Хоррор-Отель 100 Дверей', code: 'DOORS_HALL' },
  { id: 'CAM 06', label: 'Дрезден · Аэропорт DRS', code: 'DRS_GATE' },
] as const;

export function drawFnafCctvFeed(
  ctx: CanvasRenderingContext2D,
  camIndex: number,
  w: number,
  h: number,
  timeMs: number,
  opts?: { pingPulse?: number }
) {
  ctx.imageSmoothingEnabled = false;
  const cam = FNAF_CAMERAS[camIndex % FNAF_CAMERAS.length];
  // Deep night-vision green CRT background
  px(ctx, 0, 0, w, h, '#04120a');

  // Room perspective wireframe architecture
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 20, w - 52, h - 40);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, 20);
  ctx.moveTo(w, 0);
  ctx.lineTo(w - 26, 20);
  ctx.moveTo(0, h);
  ctx.lineTo(26, h - 20);
  ctx.moveTo(w, h);
  ctx.lineTo(w - 26, h - 20);
  ctx.stroke();

  const flicker = Math.floor(timeMs / 180 + camIndex * 5) % 9 === 0;

  if (cam.code === 'TSCH_DARK') {
    outlinedRect(ctx, w / 2 - 42, 42, 84, 52, '#052e16', '#22c55e');
    px(ctx, w / 2 - 22, 56, 12, 8, flicker ? '#ef4444' : '#4ade80');
    px(ctx, w / 2 + 10, 56, 12, 8, flicker ? '#ef4444' : '#4ade80');
  } else if (cam.code === 'ZIORDR_SRV') {
    for (let rx = 44; rx < w - 64; rx += 56) {
      outlinedRect(ctx, rx, 34, 34, 86, '#052e16', '#22c55e');
      px(ctx, rx + 8, 46, 18, 4, Math.floor(timeMs / 250 + rx) % 2 === 0 ? '#4ade80' : '#ef4444');
    }
  } else if (cam.code === 'DOORS_HALL') {
    outlinedRect(ctx, w / 2 - 24, 38, 48, 88, '#022c22', '#22c55e');
    // Occasional glowing Seek / Rush eyes on camera!
    if (Math.floor(timeMs / 750) % 3 === 0) {
      px(ctx, w / 2 - 10, 62, 6, 4, '#f8fafc');
      px(ctx, w / 2 + 4, 62, 6, 4, '#f8fafc');
    }
  } else if (cam.code === 'ARCHIVE_B2') {
    outlinedRect(ctx, 48, 46, 36, 70, '#052e16', '#16a34a');
    outlinedRect(ctx, w - 84, 46, 36, 70, '#052e16', '#16a34a');
    if (flicker) {
      // Denis.EXE / Shadow phantom flash on security camera
      px(ctx, w / 2 - 14, 54, 28, 48, '#09090b');
      px(ctx, w / 2 - 8, 66, 4, 4, '#ef4444');
      px(ctx, w / 2 + 4, 66, 4, 4, '#ef4444');
    }
  } else {
    outlinedRect(ctx, w / 2 - 38, 48, 76, 62, '#052e16', '#22c55e');
    px(ctx, w / 2 - 24, 64, 48, 8, '#4ade80');
  }

  // Audio Lure radar ring when triggered
  if (opts?.pingPulse && opts.pingPulse > 0) {
    ctx.strokeStyle = `rgba(74, 222, 128, ${Math.min(1, opts.pingPulse)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, (1 - opts.pingPulse) * 90 + 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // CRT noise & scanlines
  ctx.fillStyle = 'rgba(34, 197, 94, 0.08)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
  const noiseSeed = Math.floor(timeMs / 65);
  for (let n = 0; n < 38; n++) {
    const nx = (noiseSeed * 73 + n * 41) % w;
    const ny = (noiseSeed * 37 + n * 29) % h;
    ctx.fillStyle = n % 3 === 0 ? 'rgba(134, 239, 172, 0.35)' : 'rgba(5, 25, 12, 0.5)';
    ctx.fillRect(nx, ny, 14, 2);
  }

  // Top-left REC badge & camera label
  const recBlink = Math.floor(timeMs / 450) % 2 === 0;
  ctx.fillStyle = recBlink ? '#ef4444' : '#7f1d1d';
  ctx.fillRect(14, 12, 8, 8);
  ctx.font = 'bold 10px monospace';
  ctx.fillStyle = '#86efac';
  ctx.fillText(`REC · ${cam.id} · ${cam.label}`, 28, 19);
}

// ============================================================================
// SHANGHAI CELEBRATION GOLDEN STARS & MUSIC PARTICLES
// ============================================================================
export function drawShanghaiCelebrationFx(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  timeMs: number
) {
  for (let i = 0; i < 24; i++) {
    const x = ((i * 47 + Math.sin(timeMs / 480 + i) * 16) % canvasW + canvasW) % canvasW;
    const y = ((i * 29 + (timeMs / 1000) * (24 + (i % 4) * 6)) % canvasH);
    const col = i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#ef4444' : '#fde047';
    px(ctx, x, y, 3, 3, col);
    if (i % 4 === 0) {
      px(ctx, x - 1, y + 1, 5, 1, '#fef9c3');
      px(ctx, x + 1, y - 1, 1, 5, '#fef9c3');
    }
  }
}

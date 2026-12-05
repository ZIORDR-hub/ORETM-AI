// 16/32-bit Pixel Art <canvas> renderer for ORETM: Freiberg Quest
// Features: OneShot dynamic lighting & particles, whole multi-tile furniture & rugs with fringe,
// smooth 4-frame hero walk + shadow, custom NPC sprites (navy puffer & "PLAY +" gamer),
// Freiberg Center Christmas Tree & Fair, Green House (Tschaikowsky 6), expressive portraits.

import type {
  RpgBossId,
  RpgDirection,
  RpgInteractable,
  RpgMapDefinition,
  RpgMood,
  RpgTileKind,
  RpgTimeOfDay,
} from './freibergRpgData';
import { CHAR_TO_TILE, RPG_BOSSES, SOLID_TILES } from './freibergRpgData';
import {
  drawDrivingCarSprite,
  drawExpansionBaseGround,
  drawExpansionNpcSprite,
  drawExpansionPortrait,
  drawExpansionTile,
  drawPolizeiCruiser,
  drawRocketLaunchEffect,
  drawZhenyaSpriteRect,
  ensureZhenyaSpriteLoaded,
} from './freibergRpgExpansionArt';

export const CANVAS_W = 384;
export const CANVAS_H = 240;
export const TILE_SIZE = 24;

// Arena box inside battle canvas (centered horizontally, lower half)
export const BATTLE_BOX = {
  x: 56,
  y: 106,
  w: 272,
  h: 122,
};

export type BattleProjectileKind =
  | 'report'
  | 'stapler'
  | 'stamp'
  | 'laser_warn'
  | 'laser_beam'
  | 'spark'
  | 'packet'
  | 'ticket'
  | 'rail_warn'
  | 'tram'
  | 'neon_orb'
  | 'neon_wave'
  | 'heal_spark'
  | 'sock'
  | 'skateboard';

export interface BattleProjectile {
  id: number;
  kind: BattleProjectileKind;
  x: number; // relative to BATTLE_BOX.x
  y: number; // relative to BATTLE_BOX.y
  vx: number;
  vy: number;
  w: number;
  h: number;
  r: number;
  ageMs: number;
  ttlMs: number;
  angle?: number;
  phase?: number;
  horizontal?: boolean;
  fired?: boolean;
}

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

function drawOvalShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 0.44
) {
  ctx.save();
  ctx.fillStyle = `rgba(4, 6, 14, ${alpha})`;
  ctx.fillRect(Math.round(cx - rx), Math.round(cy - ry + 1), Math.round(rx * 2), Math.round(ry * 2 - 2));
  ctx.fillRect(Math.round(cx - rx + 2), Math.round(cy - ry), Math.round(rx * 2 - 4), Math.round(ry * 2));
  ctx.restore();
}

// Reusable offscreen buffer for OneShot dynamic darkness & radial cutouts
let cachedLightCanvas: HTMLCanvasElement | null = null;
function getLightCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!cachedLightCanvas) {
    cachedLightCanvas = document.createElement('canvas');
    cachedLightCanvas.width = CANVAS_W;
    cachedLightCanvas.height = CANVAS_H;
  }
  return cachedLightCanvas;
}

// ============================================================================
// MAIN HERO 16/32-BIT SPRITE (24x32, smooth 4-frame stride + ground shadow)
// ============================================================================
export function drawHeroSprite(
  ctx: CanvasRenderingContext2D,
  tileLeftX: number,
  tileTopY: number,
  dir: RpgDirection,
  walkPhase: number,
  isMoving: boolean
) {
  const x = Math.round(tileLeftX);
  const smoothWave = isMoving ? Math.sin(walkPhase * (Math.PI / 2)) : 0;
  const stridePx = Math.round(smoothWave * 2); // -2..+2 continuous sub-pixel stride
  const bobY = isMoving ? -Math.abs(Math.round(smoothWave)) : 0;
  const y = Math.round(tileTopY - 8);

  // Soft elliptical shadow directly under feet
  drawOvalShadow(ctx, x + 12, tileTopY + 21, 7, 2.5, 0.48);

  const hy = y + bobY;

  const BLK = '#09090b';
  const HAIR_DARK = '#161213';
  const HAIR_HI = '#2d2426';
  const SKIN = '#efb37a';
  const SKIN_SHADE = '#d28b52';
  const HOODIE = '#15161c';
  const HOODIE_SHADE = '#0d0e13';
  const PRINT = '#f1f5f9';
  const COLLAR = '#94a3b8';
  const CARGO = '#21232d';
  const CARGO_PKT = '#12131a';
  const SHOE_BLK = '#111318';
  const SHOE_WHT = '#f8fafc';

  if (dir === 'down') {
    // Curly hair crown
    px(ctx, x + 6, hy + 0, 12, 2, BLK);
    px(ctx, x + 4, hy + 1, 16, 4, BLK);
    px(ctx, x + 3, hy + 3, 18, 6, BLK);
    px(ctx, x + 6, hy + 1, 12, 2, HAIR_DARK);
    px(ctx, x + 4, hy + 2, 16, 5, HAIR_DARK);
    px(ctx, x + 6, hy + 2, 2, 1, HAIR_HI);
    px(ctx, x + 10, hy + 1, 3, 2, HAIR_HI);
    px(ctx, x + 15, hy + 2, 2, 1, HAIR_HI);
    px(ctx, x + 5, hy + 4, 2, 2, HAIR_HI);
    px(ctx, x + 13, hy + 4, 2, 1, HAIR_HI);

    // Face & ears
    px(ctx, x + 5, hy + 7, 14, 7, BLK);
    px(ctx, x + 4, hy + 9, 2, 3, BLK);
    px(ctx, x + 18, hy + 9, 2, 3, BLK);
    px(ctx, x + 5, hy + 10, 1, 1, SKIN_SHADE);
    px(ctx, x + 18, hy + 10, 1, 1, SKIN_SHADE);
    px(ctx, x + 6, hy + 7, 12, 6, SKIN);
    px(ctx, x + 6, hy + 6, 3, 2, HAIR_DARK);
    px(ctx, x + 10, hy + 6, 3, 2, HAIR_DARK);
    px(ctx, x + 15, hy + 6, 3, 2, HAIR_DARK);

    // Thick black rectangular glasses & crisp eyes
    px(ctx, x + 6, hy + 8, 5, 4, BLK);
    px(ctx, x + 11, hy + 9, 2, 1, BLK);
    px(ctx, x + 13, hy + 8, 5, 4, BLK);
    px(ctx, x + 7, hy + 9, 3, 2, '#ffffff');
    px(ctx, x + 8, hy + 9, 2, 2, '#2a1810');
    px(ctx, x + 14, hy + 9, 3, 2, '#ffffff');
    px(ctx, x + 15, hy + 9, 2, 2, '#2a1810');
    px(ctx, x + 11, hy + 11, 2, 1, SKIN_SHADE);
    px(ctx, x + 10, hy + 12, 4, 1, SKIN_SHADE);
    px(ctx, x + 9, hy + 13, 6, 2, BLK);
    px(ctx, x + 10, hy + 13, 4, 2, SKIN);

    // Black hoodie with bold white print & grey undershirt collar
    px(ctx, x + 4, hy + 14, 16, 10, BLK);
    px(ctx, x + 5, hy + 15, 14, 8, HOODIE);
    px(ctx, x + 10, hy + 14, 4, 3, COLLAR);
    px(ctx, x + 11, hy + 15, 2, 2, '#e2e8f0');
    px(ctx, x + 7, hy + 15, 2, 2, PRINT);
    px(ctx, x + 15, hy + 15, 2, 2, PRINT);
    px(ctx, x + 8, hy + 18, 2, 3, PRINT);
    px(ctx, x + 14, hy + 17, 2, 2, PRINT);
    px(ctx, x + 11, hy + 17, 2, 5, HOODIE_SHADE);

    // Swinging arms
    const lArmY = hy + 15 + Math.round(-stridePx * 0.5);
    const rArmY = hy + 15 + Math.round(stridePx * 0.5);
    outlinedRect(ctx, x + 3, lArmY, 4, 8, HOODIE, BLK);
    px(ctx, x + 4, lArmY + 2, 2, 3, PRINT);
    px(ctx, x + 4, lArmY + 6, 2, 1, SKIN);
    outlinedRect(ctx, x + 17, rArmY, 4, 8, HOODIE, BLK);
    px(ctx, x + 18, rArmY + 2, 2, 3, PRINT);
    px(ctx, x + 18, rArmY + 6, 2, 1, SKIN);

    // Cargo pants + smooth 4-frame stride
    const lLegY = hy + 23 + (stridePx < 0 ? -1 : 0);
    const rLegY = hy + 23 + (stridePx > 0 ? -1 : 0);
    outlinedRect(ctx, x + 6, lLegY, 5, 6, CARGO, BLK);
    px(ctx, x + 6, lLegY + 2, 2, 2, CARGO_PKT);
    outlinedRect(ctx, x + 13, rLegY, 5, 6, CARGO, BLK);
    px(ctx, x + 16, rLegY + 2, 2, 2, CARGO_PKT);

    outlinedRect(ctx, x + 5, lLegY + 5, 6, 4, SHOE_BLK, BLK);
    px(ctx, x + 6, lLegY + 6, 2, 1, SHOE_WHT);
    px(ctx, x + 6, lLegY + 7, 4, 1, SHOE_WHT);
    outlinedRect(ctx, x + 13, rLegY + 5, 6, 4, SHOE_BLK, BLK);
    px(ctx, x + 16, rLegY + 6, 2, 1, SHOE_WHT);
    px(ctx, x + 14, rLegY + 7, 4, 1, SHOE_WHT);
  } else if (dir === 'up') {
    px(ctx, x + 5, hy + 0, 14, 2, BLK);
    px(ctx, x + 3, hy + 2, 18, 9, BLK);
    px(ctx, x + 5, hy + 1, 14, 9, HAIR_DARK);
    px(ctx, x + 4, hy + 3, 16, 7, HAIR_DARK);
    px(ctx, x + 7, hy + 2, 3, 2, HAIR_HI);
    px(ctx, x + 13, hy + 3, 3, 2, HAIR_HI);
    px(ctx, x + 6, hy + 6, 2, 2, HAIR_HI);
    px(ctx, x + 15, hy + 6, 2, 2, HAIR_HI);
    px(ctx, x + 4, hy + 9, 1, 2, SKIN_SHADE);
    px(ctx, x + 19, hy + 9, 1, 2, SKIN_SHADE);
    px(ctx, x + 8, hy + 11, 8, 3, BLK);
    px(ctx, x + 9, hy + 11, 6, 2, SKIN_SHADE);

    outlinedRect(ctx, x + 5, hy + 13, 14, 10, HOODIE, BLK);
    outlinedRect(ctx, x + 7, hy + 12, 10, 4, HOODIE_SHADE, BLK);
    px(ctx, x + 9, hy + 17, 6, 2, PRINT);
    px(ctx, x + 10, hy + 19, 4, 2, PRINT);

    const lArmY = hy + 14 + Math.round(-stridePx * 0.5);
    const rArmY = hy + 14 + Math.round(stridePx * 0.5);
    outlinedRect(ctx, x + 3, lArmY, 4, 8, HOODIE, BLK);
    px(ctx, x + 4, lArmY + 2, 2, 2, PRINT);
    outlinedRect(ctx, x + 17, rArmY, 4, 8, HOODIE, BLK);
    px(ctx, x + 18, rArmY + 2, 2, 2, PRINT);

    const lLegY = hy + 23 + (stridePx < 0 ? -1 : 0);
    const rLegY = hy + 23 + (stridePx > 0 ? -1 : 0);
    outlinedRect(ctx, x + 6, lLegY, 5, 6, CARGO, BLK);
    outlinedRect(ctx, x + 13, rLegY, 5, 6, CARGO, BLK);
    outlinedRect(ctx, x + 6, lLegY + 5, 5, 4, SHOE_BLK, BLK);
    px(ctx, x + 7, lLegY + 7, 3, 1, SHOE_WHT);
    outlinedRect(ctx, x + 13, rLegY + 5, 5, 4, SHOE_BLK, BLK);
    px(ctx, x + 14, rLegY + 7, 3, 1, SHOE_WHT);
  } else {
    const flip = dir === 'left';
    const sx = (localX: number, w: number) => (flip ? x + 24 - localX - w : x + localX);

    px(ctx, sx(6, 12), hy + 0, 12, 2, BLK);
    px(ctx, sx(4, 15), hy + 1, 15, 7, BLK);
    px(ctx, sx(5, 13), hy + 2, 13, 5, HAIR_DARK);
    px(ctx, sx(7, 3), hy + 2, 3, 2, HAIR_HI);
    px(ctx, sx(12, 3), hy + 3, 3, 2, HAIR_HI);
    px(ctx, sx(5, 4), hy + 6, 4, 6, HAIR_DARK);

    px(ctx, sx(8, 10), hy + 7, 10, 6, BLK);
    px(ctx, sx(9, 8), hy + 7, 8, 5, SKIN);
    px(ctx, sx(7, 2), hy + 9, 2, 3, BLK);
    px(ctx, sx(8, 1), hy + 10, 1, 1, SKIN_SHADE);

    px(ctx, sx(8, 4), hy + 9, 4, 1, BLK);
    px(ctx, sx(12, 6), hy + 8, 6, 4, BLK);
    px(ctx, sx(13, 4), hy + 9, 4, 2, '#ffffff');
    px(ctx, sx(15, 2), hy + 9, 2, 2, '#2a1810');
    px(ctx, sx(17, 1), hy + 10, 1, 1, SKIN_SHADE);
    px(ctx, sx(14, 3), hy + 12, 3, 1, SKIN_SHADE);

    px(ctx, sx(9, 5), hy + 13, 5, 2, BLK);
    px(ctx, sx(10, 3), hy + 13, 3, 2, SKIN);

    outlinedRect(ctx, sx(6, 11), hy + 14, 11, 9, HOODIE, BLK);
    px(ctx, sx(14, 2), hy + 14, 2, 3, COLLAR);
    px(ctx, sx(13, 2), hy + 17, 2, 3, PRINT);

    const frontShift = stridePx;
    const backShift = -stridePx;
    outlinedRect(ctx, sx(8 + backShift, 5), hy + 22, 5, 7, CARGO_PKT, BLK);
    outlinedRect(ctx, sx(8 + backShift, 6), hy + 28, 6, 4, SHOE_BLK, BLK);
    px(ctx, sx(9 + backShift, 4), hy + 30, 4, 1, SHOE_WHT);
    outlinedRect(ctx, sx(9 + frontShift, 5), hy + 22, 5, 7, CARGO, BLK);
    px(ctx, sx(10 + frontShift, 2), hy + 24, 2, 3, CARGO_PKT);
    outlinedRect(ctx, sx(9 + frontShift, 6), hy + 28, 6, 4, SHOE_BLK, BLK);
    px(ctx, sx(10 + frontShift, 4), hy + 30, 4, 1, SHOE_WHT);

    const armShift = -Math.round(stridePx * 0.6);
    outlinedRect(ctx, sx(7 + armShift, 5), hy + 15, 5, 8, HOODIE, BLK);
    px(ctx, sx(8 + armShift, 3), hy + 16, 3, 4, PRINT);
    px(ctx, sx(10 + armShift, 2), hy + 21, 2, 2, SKIN);
  }
}

// ============================================================================
// CUSTOM NEW NPC 1: Парень в тёмно-синей куртке-пуховике с белыми полосами
// Exact match to uploaded ref #1 (transparent bg, foot shadow, 1px black outline)
// ============================================================================
function drawPufferNpcSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 420) * 0.6);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);

  drawOvalShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#54382c';
  const HAIR_SH = '#38231b';
  const SKIN = '#efb582';
  const PUFFER = '#16213b';
  const PUFFER_HI = '#24345a';
  const TEE = '#262933';
  const STRIPE = '#eef2ff';
  const CARGO = '#1c1f29';

  // Buzz cut hair
  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 7, BLK);
  px(ctx, x + 6, y + 1, 12, 5, HAIR);
  px(ctx, x + 8, y + 2, 3, 2, '#6d4c3d');
  px(ctx, x + 13, y + 2, 3, 2, '#6d4c3d');
  px(ctx, x + 6, y + 5, 12, 1, HAIR_SH);

  // Face & intense brows
  outlinedRect(ctx, x + 5, y + 6, 14, 8, SKIN, BLK);
  px(ctx, x + 4, y + 9, 2, 3, BLK);
  px(ctx, x + 18, y + 9, 2, 3, BLK);
  // Furrowed brows & crisp white eyes
  px(ctx, x + 7, y + 8, 4, 1, BLK);
  px(ctx, x + 13, y + 8, 4, 1, BLK);
  px(ctx, x + 7, y + 9, 3, 2, '#ffffff');
  px(ctx, x + 9, y + 9, 1, 2, BLK);
  px(ctx, x + 14, y + 9, 3, 2, '#ffffff');
  px(ctx, x + 14, y + 9, 1, 2, BLK);
  px(ctx, x + 11, y + 12, 3, 1, '#b86f44');

  // Dark navy quilted puffer jacket + dark grey inner shirt + white sleeve stripes
  outlinedRect(ctx, x + 4, y + 14, 16, 10, PUFFER, BLK);
  px(ctx, x + 10, y + 14, 4, 9, TEE); // inner shirt
  px(ctx, x + 5, y + 17, 5, 1, BLK); // quilted seam
  px(ctx, x + 14, y + 17, 5, 1, BLK);
  px(ctx, x + 5, y + 20, 5, 1, BLK);
  px(ctx, x + 14, y + 20, 5, 1, BLK);
  px(ctx, x + 6, y + 15, 3, 2, PUFFER_HI);
  px(ctx, x + 15, y + 15, 3, 2, PUFFER_HI);

  // Puffer sleeves with signature white stripe down outer edge!
  outlinedRect(ctx, x + 2, y + 15, 4, 8, PUFFER, BLK);
  px(ctx, x + 3, y + 16, 1, 5, STRIPE); // white stripe left arm
  px(ctx, x + 3, y + 22, 2, 2, SKIN);
  outlinedRect(ctx, x + 18, y + 15, 4, 8, PUFFER, BLK);
  px(ctx, x + 20, y + 16, 1, 5, STRIPE); // white stripe right arm
  px(ctx, x + 19, y + 22, 2, 2, SKIN);

  // Cargo pants & B&W sneakers
  outlinedRect(ctx, x + 6, y + 23, 5, 6, CARGO, BLK);
  px(ctx, x + 6, y + 25, 2, 2, '#0f1117');
  outlinedRect(ctx, x + 13, y + 23, 5, 6, CARGO, BLK);
  px(ctx, x + 16, y + 25, 2, 2, '#0f1117');
  outlinedRect(ctx, x + 5, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 6, y + 30, 4, 1, '#f8fafc');
  outlinedRect(ctx, x + 13, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 14, y + 30, 4, 1, '#f8fafc');
}

// ============================================================================
// CUSTOM NEW NPC 2: Крепкий парень в чёрной футболке «PLAY +» и геймпадом
// Exact match to uploaded ref #2 (transparent bg, foot shadow, 1px black outline)
// ============================================================================
function drawGamerNpcSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 460 + 1.2) * 0.6);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);

  drawOvalShadow(ctx, x + 12, pxY + 21, 8, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#241a18';
  const SKIN = '#efb37a';
  const TEE = '#14151a';
  const PRINT = '#94b8d7';
  const CARGO = '#1f222c';

  // Short cropped hair
  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 6, BLK);
  px(ctx, x + 6, y + 1, 12, 4, HAIR);
  px(ctx, x + 8, y + 2, 3, 1, '#3b2b27');

  // Broad face
  outlinedRect(ctx, x + 5, y + 5, 14, 8, SKIN, BLK);
  px(ctx, x + 4, y + 8, 2, 3, BLK);
  px(ctx, x + 18, y + 8, 2, 3, BLK);
  // Thick eyebrows & confident eyes
  px(ctx, x + 7, y + 7, 4, 1, BLK);
  px(ctx, x + 13, y + 7, 4, 1, BLK);
  px(ctx, x + 7, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 8, y + 8, 2, 2, BLK);
  px(ctx, x + 14, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 14, y + 8, 2, 2, BLK);
  px(ctx, x + 10, y + 11, 4, 1, '#b86f44');

  // Muscular wide black T-shirt with "PLAY +" & gamepad graphic!
  outlinedRect(ctx, x + 3, y + 13, 18, 11, TEE, BLK);
  // Muscular peach forearms/biceps under short sleeves
  outlinedRect(ctx, x + 1, y + 14, 4, 4, TEE, BLK);
  outlinedRect(ctx, x + 1, y + 17, 4, 5, SKIN, BLK);
  outlinedRect(ctx, x + 19, y + 14, 4, 4, TEE, BLK);
  outlinedRect(ctx, x + 19, y + 17, 4, 5, SKIN, BLK);

  // Crisp light-blue "PLAY +" & retro gamepad chest graphic
  px(ctx, x + 6, y + 15, 2, 2, PRINT); // P
  px(ctx, x + 9, y + 15, 2, 2, PRINT); // L
  px(ctx, x + 12, y + 15, 2, 2, PRINT); // A
  px(ctx, x + 15, y + 15, 2, 2, PRINT); // Y
  px(ctx, x + 7, y + 18, 2, 1, '#e2e8f0'); // +
  px(ctx, x + 9, y + 19, 6, 3, '#cbd5e1'); // gamepad silhouette
  px(ctx, x + 10, y + 20, 1, 1, BLK);
  px(ctx, x + 13, y + 20, 1, 1, BLK);

  // Cargo pants & sneakers
  outlinedRect(ctx, x + 5, y + 23, 6, 6, CARGO, BLK);
  px(ctx, x + 5, y + 25, 2, 2, '#101116');
  outlinedRect(ctx, x + 13, y + 23, 6, 6, CARGO, BLK);
  px(ctx, x + 17, y + 25, 2, 2, '#101116');
  outlinedRect(ctx, x + 4, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 5, y + 30, 4, 1, '#f8fafc');
  outlinedRect(ctx, x + 14, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 15, y + 30, 4, 1, '#f8fafc');
}

// ============================================================================
// CUSTOM NPC 3: Матео (взъерошенные волосы, красно-бело-чёрная куртка, карго)
// ============================================================================
function drawMateoNpcSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 430 + 0.6) * 0.6);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);
  drawOvalShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#5c3928';
  const HAIR_HI = '#7c4f38';
  const SKIN = '#f1ba88';
  const RED = '#dc2626';
  const WHT = '#f8fafc';
  const CARGO = '#475569';

  // Spiky brown hair
  px(ctx, x + 5, y + 0, 14, 3, BLK);
  px(ctx, x + 4, y + 2, 16, 5, BLK);
  px(ctx, x + 6, y + 1, 3, 2, HAIR);
  px(ctx, x + 10, y + 0, 4, 3, HAIR_HI);
  px(ctx, x + 15, y + 1, 3, 2, HAIR);
  px(ctx, x + 5, y + 3, 14, 3, HAIR);
  px(ctx, x + 8, y + 2, 3, 2, HAIR_HI);

  // Face & sharp brows
  outlinedRect(ctx, x + 5, y + 6, 14, 8, SKIN, BLK);
  px(ctx, x + 4, y + 9, 2, 2, BLK);
  px(ctx, x + 18, y + 9, 2, 2, BLK);
  px(ctx, x + 7, y + 8, 4, 1, BLK);
  px(ctx, x + 13, y + 8, 4, 1, BLK);
  px(ctx, x + 7, y + 9, 3, 2, WHT);
  px(ctx, x + 9, y + 9, 1, 2, BLK);
  px(ctx, x + 14, y + 9, 3, 2, WHT);
  px(ctx, x + 14, y + 9, 1, 2, BLK);
  px(ctx, x + 11, y + 12, 3, 1, '#b86f44');

  // Black-white-red zip windbreaker (red chevron + white lower half + white drawstrings)
  outlinedRect(ctx, x + 4, y + 14, 16, 10, '#14151c', BLK);
  px(ctx, x + 5, y + 18, 14, 5, WHT); // white lower jacket panel
  px(ctx, x + 5, y + 17, 5, 2, RED); // left chest red chevron
  px(ctx, x + 14, y + 17, 5, 2, RED); // right chest red chevron
  px(ctx, x + 11, y + 14, 2, 9, '#1e293b'); // center zip
  px(ctx, x + 9, y + 15, 1, 3, WHT); // drawstrings
  px(ctx, x + 14, y + 15, 1, 3, WHT);

  // Sleeves with red outer stripe + white lower cuff
  outlinedRect(ctx, x + 2, y + 15, 4, 8, '#14151c', BLK);
  px(ctx, x + 3, y + 16, 1, 5, RED);
  px(ctx, x + 4, y + 18, 1, 3, WHT);
  px(ctx, x + 3, y + 22, 2, 2, SKIN);
  outlinedRect(ctx, x + 18, y + 15, 4, 8, '#14151c', BLK);
  px(ctx, x + 20, y + 16, 1, 5, RED);
  px(ctx, x + 19, y + 18, 1, 3, WHT);
  px(ctx, x + 19, y + 22, 2, 2, SKIN);

  // Dark grey cargo pants & black/white/red sneakers
  outlinedRect(ctx, x + 6, y + 23, 5, 6, CARGO, BLK);
  px(ctx, x + 6, y + 25, 2, 2, '#334155');
  outlinedRect(ctx, x + 13, y + 23, 5, 6, CARGO, BLK);
  px(ctx, x + 16, y + 25, 2, 2, '#334155');
  outlinedRect(ctx, x + 5, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 6, y + 29, 2, 1, RED);
  px(ctx, x + 6, y + 30, 4, 1, WHT);
  outlinedRect(ctx, x + 13, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 16, y + 29, 2, 1, RED);
  px(ctx, x + 14, y + 30, 4, 1, WHT);
}

// ============================================================================
// CUSTOM NPC 4: Артём (чёлка, тёмно-синее худи, синеватые карго, коричневые ботинки)
// ============================================================================
function drawArtemFriendSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 470 + 1.8) * 0.5);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);
  drawOvalShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#4b3122';
  const HAIR_HI = '#694734';
  const SKIN = '#f0ba86';
  const HOODIE = '#16213c';
  const HOODIE_SH = '#0f172a';
  const CARGO = '#304160';
  const SHOE = '#3f2818';

  // Neat parted brown hair
  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 6, BLK);
  px(ctx, x + 6, y + 1, 12, 5, HAIR);
  px(ctx, x + 8, y + 2, 3, 2, HAIR_HI);
  px(ctx, x + 13, y + 2, 3, 2, HAIR_HI);

  // Calm face + bangs
  outlinedRect(ctx, x + 5, y + 6, 14, 8, SKIN, BLK);
  px(ctx, x + 6, y + 6, 4, 2, HAIR);
  px(ctx, x + 14, y + 6, 4, 2, HAIR);
  px(ctx, x + 4, y + 9, 2, 2, BLK);
  px(ctx, x + 18, y + 9, 2, 2, BLK);
  px(ctx, x + 7, y + 8, 4, 1, BLK);
  px(ctx, x + 13, y + 8, 4, 1, BLK);
  px(ctx, x + 7, y + 9, 3, 2, '#ffffff');
  px(ctx, x + 9, y + 9, 1, 2, BLK);
  px(ctx, x + 14, y + 9, 3, 2, '#ffffff');
  px(ctx, x + 14, y + 9, 1, 2, BLK);
  px(ctx, x + 11, y + 12, 3, 1, '#b86f44');

  // Dark navy hoodie with drawstrings & kangaroo pocket
  outlinedRect(ctx, x + 4, y + 14, 16, 10, HOODIE, BLK);
  px(ctx, x + 9, y + 15, 1, 3, '#3b5280');
  px(ctx, x + 14, y + 15, 1, 3, '#3b5280');
  px(ctx, x + 7, y + 19, 10, 4, HOODIE_SH);
  outlinedRect(ctx, x + 2, y + 15, 4, 8, HOODIE, BLK);
  px(ctx, x + 3, y + 22, 2, 2, SKIN);
  outlinedRect(ctx, x + 18, y + 15, 4, 8, HOODIE, BLK);
  px(ctx, x + 19, y + 22, 2, 2, SKIN);

  // Slate-blue cargo pants & chunky brown shoes
  outlinedRect(ctx, x + 6, y + 23, 5, 6, CARGO, BLK);
  px(ctx, x + 6, y + 25, 2, 2, '#202d44');
  outlinedRect(ctx, x + 13, y + 23, 5, 6, CARGO, BLK);
  px(ctx, x + 16, y + 25, 2, 2, '#202d44');
  outlinedRect(ctx, x + 5, y + 28, 6, 4, SHOE, BLK);
  px(ctx, x + 6, y + 29, 4, 1, '#634129');
  outlinedRect(ctx, x + 13, y + 28, 6, 4, SHOE, BLK);
  px(ctx, x + 14, y + 29, 4, 1, '#634129');
}

// ============================================================================
// CUSTOM NPC 5: Тимофей (оливковое худи, весёлая улыбка с прищуром)
// ============================================================================
function drawTimofeyNpcSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 360 + 0.4) * 0.8);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);
  drawOvalShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#6b452b';
  const HAIR_HI = '#8b5e3c';
  const SKIN = '#f3bf8b';
  const OLIVE = '#4d6c29';
  const OLIVE_HI = '#698f3a';
  const CARGO = '#232732';

  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 6, BLK);
  px(ctx, x + 6, y + 1, 12, 5, HAIR);
  px(ctx, x + 8, y + 2, 4, 2, HAIR_HI);

  outlinedRect(ctx, x + 5, y + 6, 14, 8, SKIN, BLK);
  px(ctx, x + 4, y + 9, 2, 2, BLK);
  px(ctx, x + 18, y + 9, 2, 2, BLK);
  // Happy squint eyes + bright grin
  px(ctx, x + 7, y + 9, 3, 1, BLK);
  px(ctx, x + 8, y + 8, 1, 1, BLK);
  px(ctx, x + 14, y + 9, 3, 1, BLK);
  px(ctx, x + 15, y + 8, 1, 1, BLK);
  px(ctx, x + 9, y + 11, 6, 2, '#ffffff');
  px(ctx, x + 10, y + 12, 4, 1, '#d97706');

  // Olive green hoodie
  outlinedRect(ctx, x + 4, y + 14, 16, 10, OLIVE, BLK);
  px(ctx, x + 6, y + 15, 12, 2, OLIVE_HI);
  px(ctx, x + 9, y + 15, 1, 4, '#d9f99d');
  px(ctx, x + 14, y + 15, 1, 4, '#d9f99d');
  px(ctx, x + 7, y + 19, 10, 4, '#3a521e');
  outlinedRect(ctx, x + 2, y + 15, 4, 8, OLIVE, BLK);
  px(ctx, x + 3, y + 22, 2, 2, SKIN);
  outlinedRect(ctx, x + 18, y + 15, 4, 8, OLIVE, BLK);
  px(ctx, x + 19, y + 22, 2, 2, SKIN);

  outlinedRect(ctx, x + 6, y + 23, 5, 6, CARGO, BLK);
  outlinedRect(ctx, x + 13, y + 23, 5, 6, CARGO, BLK);
  outlinedRect(ctx, x + 5, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 6, y + 30, 4, 1, '#f8fafc');
  outlinedRect(ctx, x + 13, y + 28, 6, 4, '#111318', BLK);
  px(ctx, x + 14, y + 30, 4, 1, '#f8fafc');
}

// ============================================================================
// CUSTOM NPC 6: Реджеп (Владелец Kebab Haus — пиджак, синяя рубашка, золотая цепь и часы, джинсы)
// ============================================================================
function drawRecepNpcSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 520) * 0.4);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);
  drawOvalShadow(ctx, x + 12, pxY + 21, 7.5, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#1f1d21';
  const SKIN = '#ebb07c';
  const JACKET = '#141720';
  const SHIRT = '#1e3a8a';
  const GOLD = '#facc15';
  const JEANS = '#2563eb';

  // Combed-back receding dark hair
  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 5, BLK);
  px(ctx, x + 7, y + 1, 10, 3, HAIR);
  px(ctx, x + 5, y + 4, 2, 3, HAIR);
  px(ctx, x + 17, y + 4, 2, 3, HAIR);

  // Serious mature face
  outlinedRect(ctx, x + 5, y + 4, 14, 10, SKIN, BLK);
  px(ctx, x + 7, y + 4, 10, 2, SKIN); // high forehead
  px(ctx, x + 4, y + 8, 2, 2, BLK);
  px(ctx, x + 18, y + 8, 2, 2, BLK);
  px(ctx, x + 7, y + 7, 4, 1, BLK);
  px(ctx, x + 13, y + 7, 4, 1, BLK);
  px(ctx, x + 7, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 9, y + 8, 1, 2, BLK);
  px(ctx, x + 14, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 14, y + 8, 1, 2, BLK);
  px(ctx, x + 10, y + 12, 4, 1, '#8c5330');

  // Dark jacket + dark-blue buttoned shirt + GOLD CHAIN!
  outlinedRect(ctx, x + 4, y + 14, 16, 10, JACKET, BLK);
  px(ctx, x + 9, y + 14, 6, 9, SHIRT);
  px(ctx, x + 10, y + 15, 4, 2, GOLD); // gold chain
  px(ctx, x + 11, y + 17, 2, 1, '#fef08a');
  px(ctx, x + 12, y + 19, 1, 1, '#93c5fd'); // button
  px(ctx, x + 12, y + 21, 1, 1, '#93c5fd');

  // Sleeves + GOLD WRISTWATCH on left wrist!
  outlinedRect(ctx, x + 2, y + 15, 4, 8, JACKET, BLK);
  px(ctx, x + 3, y + 20, 2, 1, GOLD); // gold watch!
  px(ctx, x + 3, y + 22, 2, 2, SKIN);
  outlinedRect(ctx, x + 18, y + 15, 4, 8, JACKET, BLK);
  px(ctx, x + 19, y + 22, 2, 2, SKIN);

  // Blue jeans & brown dress shoes
  outlinedRect(ctx, x + 6, y + 23, 5, 6, JEANS, BLK);
  px(ctx, x + 7, y + 24, 2, 4, '#3b82f6');
  outlinedRect(ctx, x + 13, y + 23, 5, 6, JEANS, BLK);
  px(ctx, x + 14, y + 24, 2, 4, '#3b82f6');
  outlinedRect(ctx, x + 5, y + 28, 6, 4, '#78350f', BLK);
  px(ctx, x + 6, y + 29, 3, 1, '#b45309');
  outlinedRect(ctx, x + 13, y + 28, 6, 4, '#78350f', BLK);
  px(ctx, x + 14, y + 29, 3, 1, '#b45309');
}

// ============================================================================
// CUSTOM NPC 7: Мехмед (Шеф Kebab Haus — борода, красная рубашка, серебряные часы, чёрный фартук)
// ============================================================================
function drawMehmedNpcSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 440 + 0.9) * 0.5);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);
  drawOvalShadow(ctx, x + 12, pxY + 21, 7.5, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#1c1716';
  const SKIN = '#eaa974';
  const RED_SHIRT = '#991b1b';
  const APRON = '#111318';

  // Swept-back dark hair
  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 5, BLK);
  px(ctx, x + 6, y + 1, 12, 4, HAIR);
  px(ctx, x + 9, y + 2, 5, 1, '#362c29');

  // Face + full neat dark beard
  outlinedRect(ctx, x + 5, y + 5, 14, 9, SKIN, BLK);
  px(ctx, x + 7, y + 7, 4, 1, BLK);
  px(ctx, x + 13, y + 7, 4, 1, BLK);
  px(ctx, x + 7, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 9, y + 8, 1, 2, BLK);
  px(ctx, x + 14, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 14, y + 8, 1, 2, BLK);
  // Beard
  px(ctx, x + 6, y + 11, 12, 3, HAIR);
  px(ctx, x + 8, y + 13, 8, 2, BLK);
  px(ctx, x + 10, y + 11, 4, 1, '#f8fafc'); // friendly smile

  // Deep red shirt + black "Kebab Haus" apron with red doner emblem
  outlinedRect(ctx, x + 4, y + 14, 16, 10, RED_SHIRT, BLK);
  outlinedRect(ctx, x + 7, y + 15, 10, 9, APRON, BLK);
  px(ctx, x + 9, y + 17, 6, 1, '#f8fafc'); // "Kebab Haus" label
  px(ctx, x + 11, y + 19, 2, 3, '#ef4444'); // red doner logo
  // Rolled red sleeves + forearms + silver watch
  outlinedRect(ctx, x + 2, y + 14, 4, 5, RED_SHIRT, BLK);
  outlinedRect(ctx, x + 2, y + 19, 4, 4, SKIN, BLK);
  px(ctx, x + 2, y + 20, 3, 1, '#e2e8f0'); // silver watch!
  outlinedRect(ctx, x + 18, y + 14, 4, 5, RED_SHIRT, BLK);
  outlinedRect(ctx, x + 18, y + 19, 4, 4, SKIN, BLK);

  outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
  outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
  outlinedRect(ctx, x + 5, y + 28, 6, 4, '#09090b', BLK);
  outlinedRect(ctx, x + 13, y + 28, 6, 4, '#09090b', BLK);
}

// ============================================================================
// CUSTOM NPC 8: Работник-курд у вертела (белая футболка, фартук гриля, улыбка)
// ============================================================================
function drawKurdWorkerSprite(
  ctx: CanvasRenderingContext2D,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  const bob = Math.round(Math.sin(timeMs / 400 + 2.1) * 0.6);
  const x = Math.round(pxX);
  const y = Math.round(pxY - 8 + bob);
  drawOvalShadow(ctx, x + 12, pxY + 21, 7, 2.5, 0.48);

  const BLK = '#09090b';
  const HAIR = '#1b1615';
  const SKIN = '#e6a572';

  px(ctx, x + 6, y + 0, 12, 2, BLK);
  px(ctx, x + 5, y + 1, 14, 6, BLK);
  px(ctx, x + 6, y + 1, 12, 4, HAIR);

  outlinedRect(ctx, x + 5, y + 5, 14, 9, SKIN, BLK);
  px(ctx, x + 7, y + 7, 4, 1, BLK);
  px(ctx, x + 13, y + 7, 4, 1, BLK);
  px(ctx, x + 7, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 9, y + 8, 1, 2, BLK);
  px(ctx, x + 14, y + 8, 3, 2, '#ffffff');
  px(ctx, x + 14, y + 8, 1, 2, BLK);
  px(ctx, x + 9, y + 11, 6, 1, '#5c3317'); // neat mustache
  px(ctx, x + 10, y + 12, 4, 1, '#ffffff'); // smile

  // White polo + dark-red/charcoal grill apron + slicing spatula glint
  outlinedRect(ctx, x + 4, y + 14, 16, 10, '#f1f5f9', BLK);
  outlinedRect(ctx, x + 7, y + 15, 10, 9, '#7f1d1d', BLK);
  px(ctx, x + 9, y + 17, 6, 2, '#facc15');
  outlinedRect(ctx, x + 2, y + 15, 4, 7, SKIN, BLK);
  outlinedRect(ctx, x + 18, y + 15, 4, 7, SKIN, BLK);
  px(ctx, x + 20, y + 20, 3, 2, '#cbd5e1'); // grill blade

  outlinedRect(ctx, x + 6, y + 24, 5, 5, '#1e293b', BLK);
  outlinedRect(ctx, x + 13, y + 24, 5, 5, '#1e293b', BLK);
  outlinedRect(ctx, x + 5, y + 28, 6, 4, '#111318', BLK);
  outlinedRect(ctx, x + 13, y + 28, 6, 4, '#111318', BLK);
}

// ============================================================================
// EXPRESSIVE 48x48 DIALOGUE PORTRAIT RENDERER (LIVE MIMICRY: 6 MOODS + BLINK + TALK)
// ============================================================================
export function drawPortraitToCanvas(
  canvas: HTMLCanvasElement,
  kind: RpgInteractable['portrait'],
  mood: RpgMood = 'neutral',
  anim?: { blinkClosed?: boolean; mouthOpen?: boolean }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const W = 48;
  const H = 48;
  const blink = Boolean(anim?.blinkClosed);
  const talking = Boolean(anim?.mouthOpen);

  px(ctx, 0, 0, W, H, '#07090e');
  px(ctx, 2, 2, W - 4, H - 4, '#0f172a');

  if (drawExpansionPortrait(ctx, kind, mood, blink, talking)) {
    return;
  }

  const drawMoodBrows = (lx: number, rx: number, by: number, col = '#09090b') => {
    if (mood === 'angry') {
      px(ctx, lx, by, 5, 2, col);
      px(ctx, lx + 4, by + 1, 3, 2, col);
      px(ctx, rx + 2, by, 5, 2, col);
      px(ctx, rx, by + 1, 3, 2, col);
    } else if (mood === 'serious') {
      px(ctx, lx, by + 1, 7, 2, col);
      px(ctx, rx, by + 1, 7, 2, col);
    } else if (mood === 'surprised') {
      px(ctx, lx, by - 2, 7, 2, col);
      px(ctx, rx, by - 2, 7, 2, col);
    } else if (mood === 'smirk') {
      px(ctx, lx, by + 1, 7, 2, col);
      px(ctx, rx, by - 1, 7, 2, col);
    } else if (mood === 'happy') {
      px(ctx, lx + 1, by - 1, 5, 2, col);
      px(ctx, rx + 1, by - 1, 5, 2, col);
    } else {
      px(ctx, lx, by, 7, 2, col);
      px(ctx, rx, by, 7, 2, col);
    }
  };

  const drawMoodEyes = (
    lx: number,
    rx: number,
    ey: number,
    irisColor = '#09090b',
    w = 5,
    h = 4
  ) => {
    if (blink) {
      px(ctx, lx, ey + 2, w, 1, '#09090b');
      px(ctx, rx, ey + 2, w, 1, '#09090b');
      return;
    }
    if (mood === 'happy') {
      // Warm cheerful upward eye curves
      px(ctx, lx, ey + 1, w, 2, '#09090b');
      px(ctx, lx + 1, ey, w - 2, 1, '#09090b');
      px(ctx, rx, ey + 1, w, 2, '#09090b');
      px(ctx, rx + 1, ey, w - 2, 1, '#09090b');
      return;
    }
    const eyeH = mood === 'surprised' ? h + 1 : mood === 'serious' ? Math.max(3, h - 1) : h;
    px(ctx, lx, ey, w, eyeH, '#ffffff');
    px(ctx, rx, ey, w, eyeH, '#ffffff');
    const pupilShiftY = mood === 'serious' ? 1 : 0;
    const pupilH = Math.max(2, eyeH - pupilShiftY);
    px(ctx, lx + Math.max(1, Math.floor(w / 2) - 1), ey + pupilShiftY, 2, pupilH, irisColor);
    px(ctx, rx + 1, ey + pupilShiftY, 2, pupilH, irisColor);
  };

  const drawMoodMouth = (cx: number, cy: number, col: string, teethColor = '#ffffff') => {
    if (talking) {
      if (mood === 'happy') {
        outlinedRect(ctx, cx - 4, cy - 1, 8, 5, '#451a1a', col);
        px(ctx, cx - 3, cy, 6, 1, teethColor);
      } else if (mood === 'angry' || mood === 'serious') {
        outlinedRect(ctx, cx - 4, cy, 8, 4, '#3b0d0d', col);
      } else {
        outlinedRect(ctx, cx - 3, cy - 1, 6, 4, '#3b1515', col);
      }
      return;
    }
    if (mood === 'happy') {
      px(ctx, cx - 4, cy, 8, 2, col);
      px(ctx, cx - 5, cy - 1, 2, 1, col);
      px(ctx, cx + 3, cy - 1, 2, 1, col);
      px(ctx, cx - 3, cy, 6, 1, teethColor);
    } else if (mood === 'smirk') {
      px(ctx, cx - 3, cy, 6, 2, col);
      px(ctx, cx + 3, cy - 1, 2, 1, col);
    } else if (mood === 'surprised') {
      outlinedRect(ctx, cx - 3, cy - 1, 6, 5, '#09090b', col);
    } else if (mood === 'angry') {
      px(ctx, cx - 4, cy + 1, 8, 2, col);
      px(ctx, cx - 5, cy + 2, 2, 1, col);
      px(ctx, cx + 3, cy + 2, 2, 1, col);
    } else if (mood === 'serious') {
      px(ctx, cx - 4, cy + 1, 8, 2, col);
    } else {
      px(ctx, cx - 3, cy, 6, 2, col);
    }
  };

  if (kind === 'hero') {
    px(ctx, 2, 2, 44, 44, '#0c1322');
    outlinedRect(ctx, 10, 4, 28, 14, '#161213', '#000000');
    px(ctx, 13, 6, 5, 3, '#2d2426');
    px(ctx, 22, 5, 6, 3, '#2d2426');
    px(ctx, 31, 7, 4, 3, '#2d2426');

    outlinedRect(ctx, 12, 14, 24, 19, '#efb37a', '#000000');
    px(ctx, 10, 20, 3, 6, '#d28b52');
    px(ctx, 35, 20, 3, 6, '#d28b52');

    px(ctx, 13, 18, 9, 8, '#09090b');
    px(ctx, 22, 20, 4, 2, '#09090b');
    px(ctx, 26, 18, 9, 8, '#09090b');
    drawMoodBrows(14, 27, 17, '#09090b');
    drawMoodEyes(15, 28, 20, '#2a1810', 5, 4);
    drawMoodMouth(24, 29, '#9f5c31');

    outlinedRect(ctx, 8, 34, 32, 12, '#15161c', '#000000');
    px(ctx, 20, 34, 8, 6, '#94a3b8');
    px(ctx, 12, 37, 4, 5, '#f1f5f9');
    px(ctx, 32, 37, 4, 5, '#f1f5f9');
  } else if (kind === 'npc_puffer') {
    px(ctx, 2, 2, 44, 44, '#0f172a');
    outlinedRect(ctx, 12, 4, 24, 12, '#54382c', '#000000');
    px(ctx, 15, 6, 6, 3, '#6d4c3d');
    px(ctx, 26, 6, 6, 3, '#6d4c3d');
    outlinedRect(ctx, 13, 14, 22, 19, '#efb582', '#000000');
    px(ctx, 10, 20, 3, 5, '#d28b52');
    px(ctx, 35, 20, 3, 5, '#d28b52');
    drawMoodBrows(15, 26, 18);
    drawMoodEyes(16, 27, 20, '#09090b', 5, 4);
    drawMoodMouth(24, 28, '#9f5c31');
    outlinedRect(ctx, 7, 33, 34, 13, '#16213b', '#000000');
    px(ctx, 20, 33, 8, 13, '#262933');
    px(ctx, 9, 36, 4, 10, '#eef2ff');
    px(ctx, 35, 36, 4, 10, '#eef2ff');
  } else if (kind === 'npc_gamer') {
    px(ctx, 2, 2, 44, 44, '#111827');
    outlinedRect(ctx, 11, 5, 26, 11, '#241a18', '#000000');
    px(ctx, 15, 7, 5, 2, '#3b2b27');
    outlinedRect(ctx, 11, 14, 26, 19, '#efb37a', '#000000');
    drawMoodBrows(15, 26, 18);
    drawMoodEyes(16, 27, 20, '#09090b', 5, 4);
    drawMoodMouth(24, 28, '#9f5c31');
    outlinedRect(ctx, 5, 33, 38, 13, '#14151a', '#000000');
    px(ctx, 13, 37, 3, 5, '#94b8d7');
    px(ctx, 18, 37, 3, 5, '#94b8d7');
    px(ctx, 23, 37, 3, 5, '#94b8d7');
    px(ctx, 28, 37, 3, 5, '#94b8d7');
    px(ctx, 33, 38, 3, 3, '#cbd5e1');
  } else if (kind === 'mateo') {
    px(ctx, 2, 2, 44, 44, '#1b0c11');
    outlinedRect(ctx, 10, 3, 28, 13, '#5c3928', '#000000');
    px(ctx, 13, 2, 5, 4, '#7c4f38');
    px(ctx, 22, 2, 7, 5, '#7c4f38');
    px(ctx, 30, 4, 5, 4, '#5c3928');
    outlinedRect(ctx, 12, 14, 24, 19, '#f1ba88', '#000000');
    drawMoodBrows(15, 26, 18);
    drawMoodEyes(16, 27, 20, '#09090b', 5, 4);
    drawMoodMouth(24, 28, '#9f5c31');
    outlinedRect(ctx, 7, 33, 34, 13, '#14151c', '#000000');
    px(ctx, 11, 39, 26, 7, '#f8fafc');
    px(ctx, 8, 37, 10, 4, '#dc2626');
    px(ctx, 30, 37, 10, 4, '#dc2626');
    px(ctx, 18, 34, 2, 6, '#f8fafc');
    px(ctx, 28, 34, 2, 6, '#f8fafc');
  } else if (kind === 'artem') {
    px(ctx, 2, 2, 44, 44, '#0b1426');
    outlinedRect(ctx, 11, 4, 26, 12, '#4b3122', '#000000');
    px(ctx, 15, 6, 7, 3, '#694734');
    outlinedRect(ctx, 12, 14, 24, 19, '#f0ba86', '#000000');
    px(ctx, 12, 14, 7, 4, '#4b3122');
    px(ctx, 29, 14, 7, 4, '#4b3122');
    drawMoodBrows(15, 27, 19);
    drawMoodEyes(16, 27, 21, '#09090b', 5, 3);
    drawMoodMouth(24, 29, '#9f5c31');
    outlinedRect(ctx, 7, 33, 34, 13, '#16213c', '#000000');
    px(ctx, 19, 34, 2, 8, '#3b5280');
    px(ctx, 27, 34, 2, 8, '#3b5280');
  } else if (kind === 'timofey') {
    px(ctx, 2, 2, 44, 44, '#131d0c');
    outlinedRect(ctx, 11, 5, 26, 11, '#6b452b', '#000000');
    px(ctx, 15, 7, 8, 3, '#8b5e3c');
    outlinedRect(ctx, 12, 14, 24, 19, '#f3bf8b', '#000000');
    drawMoodBrows(15, 27, 18);
    drawMoodEyes(15, 27, 20, '#09090b', 6, 3);
    drawMoodMouth(24, 28, '#9f5c31');
    outlinedRect(ctx, 7, 33, 34, 13, '#4d6c29', '#000000');
    px(ctx, 19, 34, 2, 8, '#d9f99d');
    px(ctx, 27, 34, 2, 8, '#d9f99d');
  } else if (kind === 'recep') {
    px(ctx, 2, 2, 44, 44, '#0c1324');
    outlinedRect(ctx, 11, 4, 26, 10, '#1f1d21', '#000000');
    outlinedRect(ctx, 12, 11, 24, 22, '#ebb07c', '#000000');
    drawMoodBrows(15, 26, 17);
    drawMoodEyes(16, 27, 19, '#09090b', 5, 4);
    drawMoodMouth(24, 28, '#8c5330');
    outlinedRect(ctx, 6, 33, 36, 13, '#141720', '#000000');
    px(ctx, 17, 33, 14, 13, '#1e3a8a');
    px(ctx, 19, 34, 10, 3, '#facc15'); // Gold chain!
    px(ctx, 21, 37, 6, 2, '#fef08a');
  } else if (kind === 'mehmed') {
    px(ctx, 2, 2, 44, 44, '#240b0e');
    outlinedRect(ctx, 11, 4, 26, 10, '#1c1716', '#000000');
    outlinedRect(ctx, 12, 12, 24, 21, '#eaa974', '#000000');
    drawMoodBrows(15, 26, 17);
    drawMoodEyes(16, 27, 19, '#09090b', 5, 4);
    // Full dark beard framing live mouth
    px(ctx, 13, 25, 22, 8, '#1c1716');
    drawMoodMouth(24, 28, '#8c5330', '#ffffff');
    outlinedRect(ctx, 7, 33, 34, 13, '#991b1b', '#000000');
    outlinedRect(ctx, 14, 34, 20, 12, '#111318', '#000000');
    px(ctx, 18, 37, 12, 2, '#f8fafc');
    px(ctx, 22, 40, 4, 4, '#ef4444');
  } else if (kind === 'kurd_worker') {
    px(ctx, 2, 2, 44, 44, '#22120a');
    outlinedRect(ctx, 11, 5, 26, 10, '#1b1615', '#000000');
    outlinedRect(ctx, 12, 13, 24, 20, '#e6a572', '#000000');
    drawMoodBrows(15, 27, 18);
    drawMoodEyes(16, 27, 20, '#09090b', 5, 3);
    px(ctx, 18, 25, 12, 2, '#3d2210'); // mustache
    drawMoodMouth(24, 28, '#8c5330', '#ffffff');
    outlinedRect(ctx, 7, 33, 34, 13, '#f1f5f9', '#000000');
    outlinedRect(ctx, 14, 34, 20, 12, '#7f1d1d', '#000000');
    px(ctx, 19, 37, 10, 3, '#facc15');
  } else if (kind === 'oretm') {
    px(ctx, 2, 2, 44, 44, '#120718');
    px(ctx, 11, 4, 4, 6, '#facc15');
    px(ctx, 22, 2, 4, 8, '#facc15');
    px(ctx, 33, 4, 4, 6, '#facc15');
    outlinedRect(ctx, 11, 9, 26, 4, '#eab308', '#000000');
    outlinedRect(ctx, 8, 13, 32, 26, '#1e293b', '#000000');
    px(ctx, 11, 16, 26, 20, '#090d16');
    if (blink) {
      px(ctx, 13, 22, 7, 1, '#38bdf8');
      px(ctx, 28, 22, 7, 1, '#38bdf8');
    } else {
      const eyeCol = mood === 'angry' ? '#ef4444' : mood === 'serious' ? '#a855f7' : '#38bdf8';
      px(ctx, 13, 20, 7, 5, eyeCol);
      px(ctx, 15, 21, 3, 3, '#fef08a');
      px(ctx, 28, 20, 7, 5, eyeCol);
      px(ctx, 30, 21, 3, 3, '#fef08a');
    }
    if (talking) {
      px(ctx, 14, 29, 20, 5, '#0284c7');
      px(ctx, 17, 30, 14, 3, '#facc15');
    } else {
      px(ctx, 14, 30, 20, 3, '#38bdf8');
      px(ctx, 16, 31, 16, 1, '#facc15');
    }
  } else if (kind === 'boss_chief') {
    px(ctx, 2, 2, 44, 44, '#281506');
    outlinedRect(ctx, 12, 6, 24, 10, '#475569', '#000000');
    outlinedRect(ctx, 12, 14, 24, 18, '#fcd34d', '#000000');
    drawMoodBrows(14, 27, 17);
    drawMoodEyes(16, 28, 20, '#09090b', 4, 3);
    drawMoodMouth(24, 27, '#78350f');
    outlinedRect(ctx, 8, 33, 32, 13, '#1e293b', '#000000');
    px(ctx, 21, 33, 6, 12, '#ef4444');
  } else if (kind === 'boss_server') {
    px(ctx, 2, 2, 44, 44, '#24080e');
    outlinedRect(ctx, 9, 5, 30, 38, '#334155', '#000000');
    px(ctx, 12, 8, 24, 14, '#090d16');
    px(ctx, 14, 11, 20, 3, blink ? '#475569' : '#f43f5e');
    px(ctx, 14, 16, talking ? 20 : 14, 3, '#fb923c');
    px(ctx, 12, 25, 24, 14, '#0f172a');
    px(ctx, 15, 29, 4, 4, '#38bdf8');
    px(ctx, 22, 29, 4, 4, talking ? '#facc15' : '#f43f5e');
    px(ctx, 29, 29, 4, 4, '#facc15');
  } else if (kind === 'boss_warden') {
    px(ctx, 2, 2, 44, 44, '#082826');
    outlinedRect(ctx, 11, 5, 26, 7, '#0d9488', '#000000');
    px(ctx, 10, 11, 28, 3, '#09090b');
    px(ctx, 21, 7, 6, 3, '#facc15');
    outlinedRect(ctx, 13, 14, 22, 18, '#fed7aa', '#000000');
    drawMoodBrows(15, 27, 17);
    drawMoodEyes(16, 28, 19, '#09090b', 4, 3);
    px(ctx, 16, 25, 16, 3, '#475569');
    drawMoodMouth(24, 28, '#9a3412');
    outlinedRect(ctx, 9, 33, 30, 13, '#134e4a', '#000000');
  } else if (kind === 'tv') {
    px(ctx, 2, 2, 44, 44, '#0c1824');
    px(ctx, 14, 4, 2, 6, '#94a3b8');
    px(ctx, 32, 4, 2, 6, '#94a3b8');
    outlinedRect(ctx, 6, 10, 36, 30, '#64748b', '#000000');
    px(ctx, 10, 14, 28, 22, '#082f49');
    px(ctx, 15, 19, 5, blink ? 1 : 3, '#22d3ee');
    px(ctx, 28, 19, 5, blink ? 1 : 3, '#22d3ee');
    px(ctx, 16, talking ? 27 : 28, 16, talking ? 4 : 2, '#38bdf8');
  } else if (kind === 'car') {
    px(ctx, 2, 2, 44, 44, '#1e293b');
    outlinedRect(ctx, 11, 13, 26, 10, '#ef4444', '#000000');
    px(ctx, 15, 15, 18, 6, '#bae6fd');
    outlinedRect(ctx, 5, 22, 38, 12, '#dc2626', '#000000');
    px(ctx, 8, 25, 6, 4, '#fef08a');
    px(ctx, 34, 25, 6, 4, '#fef08a');
    outlinedRect(ctx, 8, 33, 9, 7, '#09090b', '#000000');
    outlinedRect(ctx, 31, 33, 9, 7, '#09090b', '#000000');
  } else {
    const accent =
      kind === 'max'
        ? '#0ea5e9'
        : kind === 'shop'
        ? '#f59e0b'
        : '#10b981';
    px(ctx, 2, 2, 44, 44, '#0f172a');
    outlinedRect(ctx, 12, 6, 24, 11, accent, '#000000');
    outlinedRect(ctx, 12, 15, 24, 18, '#fde68a', '#000000');
    drawMoodBrows(15, 27, 18);
    drawMoodEyes(16, 27, 20, '#09090b', 4, 4);
    drawMoodMouth(24, 28, '#92400e');
    outlinedRect(ctx, 9, 34, 30, 12, accent, '#000000');
  }
}

// ============================================================================
// BASE FLOOR & SINGLE-TILE PROP RENDERER (NO TILED SEAMS ON MULTI-TILE PROPS!)
// ============================================================================
function drawBaseGround(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  gx: number,
  gy: number,
  pxX: number,
  pxY: number,
  timeMs: number,
  theme: RpgMapDefinition['theme'],
  isDarkZoneTile: boolean
) {
  const s = TILE_SIZE;
  const hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;

  if (kind === 'bath_tile' || kind === 'bath' || kind === 'sink' || kind === 'mirror') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#dff1fc' : '#bde4fa');
    px(ctx, pxX, pxY + 23, s, 1, '#7ccbf7');
    px(ctx, pxX + 23, pxY, 1, s, '#7ccbf7');
    return;
  }

  if (kind === 'kitchen_tile' || kind === 'stove' || kind === 'fridge') {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#fef3c7' : '#fcd8aa');
    px(ctx, pxX, pxY + 23, s, 1, '#d97706');
    px(ctx, pxX + 23, pxY, 1, s, '#d97706');
    return;
  }

  if (isDarkZoneTile || kind === 'dark_floor' || kind === 'dark_carpet' || kind === 'rack') {
    px(ctx, pxX, pxY, s, s, '#05070e');
    const pulse = (Math.sin(timeMs / 480 + gx * 0.6 + gy * 0.4) + 1) * 0.5;
    const lineCol = pulse > 0.62 ? '#1e3a8a' : '#0b1224';
    px(ctx, pxX, pxY + 23, s, 1, lineCol);
    px(ctx, pxX + 23, pxY, 1, s, lineCol);
    px(ctx, pxX + 4, pxY + 4, 2, 2, '#0f172a');
    if (hash % 5 === 0) px(ctx, pxX + 10, pxY + 10, 2, 2, pulse > 0.55 ? '#38bdf8' : '#1e3a5f');
    return;
  }

  if (kind === 'cobble' || kind === 'rail' || kind === 'fountain' || kind === 'fair_stall' || kind === 'shop' || kind === 'xmas_tree') {
    px(ctx, pxX, pxY, s, s, '#434d60');
    // 32-bit bevelled cobble stones + frost glints
    px(ctx, pxX + 1, pxY + 1, 10, 6, '#758299');
    px(ctx, pxX + 1, pxY + 1, 10, 1, '#9aa8bf');
    px(ctx, pxX + 13, pxY + 1, 10, 6, '#677389');
    px(ctx, pxX + 13, pxY + 1, 10, 1, '#8b98ae');
    px(ctx, pxX + 5, pxY + 9, 11, 6, '#7f8ca3');
    px(ctx, pxX + 5, pxY + 9, 11, 1, '#a7b4cb');
    px(ctx, pxX + 18, pxY + 9, 5, 6, '#677389');
    px(ctx, pxX + 1, pxY + 9, 3, 6, '#677389');
    px(ctx, pxX + 1, pxY + 17, 9, 6, '#677389');
    px(ctx, pxX + 12, pxY + 17, 11, 6, '#758299');
    if (hash % 3 === 0) px(ctx, pxX + 7, pxY + 11, 3, 1, '#dbeafe'); // snow frost seam
    return;
  }

  if (kind === 'snow' || kind === 'tree' || kind === 'house' || kind === 'green_house' || kind === 'kebab_facade' || kind === 'snowman') {
    px(ctx, pxX, pxY, s, s, '#9cb4e9');
    if (hash % 4 === 0) px(ctx, pxX + 4, pxY + 8, 6, 2, '#c8dafe');
    if (hash % 6 === 0) px(ctx, pxX + 14, pxY + 18, 5, 2, '#829cd8');
    if (hash % 9 === 0) px(ctx, pxX + 10, pxY + 4, 2, 1, '#ffffff');
    return;
  }

  if (theme === 'kebab_house' && (kind === 'floor' || kind === 'portal' || kind === 'carpet' || kind === 'kebab_table' || kind === 'kebab_counter' || kind === 'kebab_spit' || kind === 'samovar' || kind === 'lamp')) {
    const even = (gx + gy) % 2 === 0;
    px(ctx, pxX, pxY, s, s, even ? '#e6c39c' : '#d4a373');
    px(ctx, pxX + 1, pxY + 1, s - 2, 1, even ? '#f4dfc6' : '#e0b88f');
    px(ctx, pxX, pxY + 23, s, 1, '#9c6644');
    px(ctx, pxX + 23, pxY, 1, s, '#9c6644');
    return;
  }

  if (kind === 'wood' || kind === 'carpet' || kind === 'sofa' || kind === 'bed' || kind === 'shelf' || kind === 'tv' || kind === 'console' || kind === 'pc' || kind === 'desk' || kind === 'bin') {
    if (theme === 'winter_town') {
      px(ctx, pxX, pxY, s, s, '#525b6e');
      px(ctx, pxX + 2, pxY + 2, 20, 20, '#68748a');
    } else {
      px(ctx, pxX, pxY, s, s, '#c88044');
      px(ctx, pxX, pxY + 1, s, 1, '#d89458');
      px(ctx, pxX, pxY + 7, s, 1, '#8c5227');
      px(ctx, pxX, pxY + 9, s, 1, '#d89458');
      px(ctx, pxX, pxY + 15, s, 1, '#8c5227');
      px(ctx, pxX, pxY + 17, s, 1, '#d89458');
      px(ctx, pxX, pxY + 23, s, 1, '#8c5227');
      const jointX = (gy % 2 === 0 ? 11 : 18) + (hash % 3);
      px(ctx, pxX + (jointX % 20), pxY, 1, 8, '#8c5227');
      px(ctx, pxX + ((jointX + 9) % 20), pxY + 8, 1, 8, '#8c5227');
      px(ctx, pxX + ((jointX + 4) % 20), pxY + 16, 1, 8, '#8c5227');
      px(ctx, pxX + 3, pxY + 3, 3, 1, '#e6b17a');
      if (hash % 4 === 0) px(ctx, pxX + 14, pxY + 11, 2, 2, '#9a5b2b');
    }
    return;
  }

  if (drawExpansionBaseGround(ctx, kind, gx, gy, pxX, pxY, theme)) {
    return;
  }

  if (theme === 'winter_town') {
    px(ctx, pxX, pxY, s, s, '#8da4dc');
    px(ctx, pxX + 2, pxY + 2, 20, 20, '#9fb6ea');
    if (hash % 3 === 0) px(ctx, pxX + 6, pxY + 14, 5, 2, '#c7d9ff');
  } else if (theme === 'office_studio') {
    px(ctx, pxX, pxY, s, s, '#cbd5e1');
    px(ctx, pxX, pxY + 23, s, 1, '#94a3b8');
    px(ctx, pxX + 23, pxY, 1, s, '#94a3b8');
  } else {
    px(ctx, pxX, pxY, s, s, '#e8bc84');
    if (hash % 5 === 0) px(ctx, pxX + 4, pxY + 6, 4, 2, '#d6a569');
    if (hash % 7 === 0) px(ctx, pxX + 14, pxY + 17, 5, 2, '#d6a569');
  }
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  gx: number,
  gy: number,
  pxX: number,
  pxY: number,
  timeMs: number,
  theme: RpgMapDefinition['theme'],
  isDarkZoneTile = false
) {
  const s = TILE_SIZE;
  drawBaseGround(ctx, kind, gx, gy, pxX, pxY, timeMs, theme, isDarkZoneTile);

  // Skip single-tile drawing for cohesive multi-tile objects drawn in drawMultiTileObjects()
  if (
    kind === 'carpet' ||
    kind === 'dark_carpet' ||
    kind === 'bed' ||
    kind === 'bath' ||
    kind === 'sofa' ||
    kind === 'shelf' ||
    kind === 'xmas_tree' ||
    kind === 'fountain' ||
    kind === 'green_house' ||
    kind === 'kebab_facade' ||
    kind === 'kebab_sign' ||
    kind === 'kebab_counter' ||
    kind === 'kebab_table'
  ) {
    return;
  }

  if (drawExpansionTile(ctx, kind, gx, gy, pxX, pxY, timeMs)) {
    return;
  }

  if (kind === 'road') {
    px(ctx, pxX, pxY, s, s, '#334155');
    if (gx % 2 === 0) px(ctx, pxX + 4, pxY + 11, 14, 2, '#94a3b8');
    return;
  }

  if (kind === 'rail') {
    px(ctx, pxX + 3, pxY + 3, 4, 18, '#5c3a21');
    px(ctx, pxX + 15, pxY + 3, 4, 18, '#5c3a21');
    px(ctx, pxX, pxY + 5, s, 3, '#1e293b');
    px(ctx, pxX, pxY + 6, s, 2, '#cbd5e1');
    px(ctx, pxX, pxY + 16, s, 3, '#1e293b');
    px(ctx, pxX, pxY + 17, s, 2, '#cbd5e1');
    return;
  }

  if (kind === 'portal') {
    if (gy === 0 && theme === 'winter_town') {
      if (gx >= 14) {
        // Kebab Haus warm glowing doorway!
        px(ctx, pxX, pxY, s, s, '#7f1d1d');
        px(ctx, pxX, pxY, s, 7, '#b91c1c');
        px(ctx, pxX + 2, pxY + 2, s - 4, 3, '#fde047'); // bright sign strip
        outlinedRect(ctx, pxX + 4, pxY + 9, 16, 15, '#d97706', '#09090b');
        px(ctx, pxX + 7, pxY + 11, 10, 8, '#fef08a');
        return;
      }
      // Green house arched doorway!
      px(ctx, pxX, pxY, s, s, '#14532d');
      px(ctx, pxX, pxY, s, 9, '#8b3a2b');
      px(ctx, pxX + 1, pxY + 1, s - 2, 3, '#e2e8f0');
      outlinedRect(ctx, pxX + 4, pxY + 9, 16, 15, '#92400e', '#09090b');
      px(ctx, pxX + 7, pxY + 12, 10, 6, '#fde047'); // warm doorway light
      return;
    }
    const glow = Math.sin(timeMs / 240) > 0;
    outlinedRect(ctx, pxX + 4, pxY + 4, 16, 16, glow ? '#38bdf8' : '#0ea5e9', '#082f49');
    px(ctx, pxX + 8, pxY + 8, 8, 8, '#e0f2fe');
    return;
  }

  if (kind === 'kebab_spit') {
    // Rotating vertical döner meat rotisserie spit!
    drawOvalShadow(ctx, pxX + 12, pxY + 22, 8, 2, 0.38);
    outlinedRect(ctx, pxX + 3, pxY + 1, 18, 21, '#334155', '#09090b');
    const heatGlow = Math.floor(timeMs / 180) % 2 === 0;
    px(ctx, pxX + 5, pxY + 4, 2, 14, heatGlow ? '#fb923c' : '#f97316'); // left heater coil
    px(ctx, pxX + 17, pxY + 4, 2, 14, heatGlow ? '#f97316' : '#fb923c'); // right heater coil
    px(ctx, pxX + 11, pxY + 1, 2, 20, '#cbd5e1'); // central steel skewer
    const rot = Math.floor(timeMs / 170) % 4;
    outlinedRect(ctx, pxX + 7, pxY + 5, 10, 11, '#78350f', '#09090b');
    px(ctx, pxX + 8, pxY + 6, 8, 3, '#9a3412');
    px(ctx, pxX + 8, pxY + 10, 8, 3, '#b45309');
    px(ctx, pxX + 8 + rot * 2, pxY + 7, 2, 6, '#fde68a'); // rotating roast highlight
    return;
  }

  if (kind === 'samovar') {
    // Gleaming brass Turkish tea samovar with steam
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 7, 2, 0.35);
    outlinedRect(ctx, pxX + 6, pxY + 5, 12, 16, '#d97706', '#09090b');
    px(ctx, pxX + 8, pxY + 7, 4, 10, '#fde047');
    outlinedRect(ctx, pxX + 8, pxY + 1, 8, 5, '#b45309', '#09090b'); // teapot on top
    const steamY = (Math.floor(timeMs / 240) + gx) % 3;
    px(ctx, pxX + 11, pxY - steamY, 2, 2, 'rgba(248,250,252,0.85)');
    return;
  }

  if (kind === 'wall' || kind === 'brick') {
    const isBrick = kind === 'brick';
    px(ctx, pxX, pxY, s, s, isBrick ? '#5c2614' : '#3d281a');
    px(ctx, pxX, pxY + 2, s, 10, isBrick ? '#8a3a1e' : '#70492e');
    px(ctx, pxX, pxY + 13, s, 9, isBrick ? '#732e17' : '#573722');
    px(ctx, pxX, pxY + 22, s, 2, '#1e130b');
    px(ctx, pxX + 11, pxY + 2, 1, 10, '#2a180d');
    px(ctx, pxX + 4, pxY + 13, 1, 9, '#2a180d');
    // Interior warm window panes on Tschaikowsky top wall!
    if (theme === 'interior_warm' && gy === 0 && (gx === 3 || gx === 8 || gx === 11)) {
      outlinedRect(ctx, pxX + 4, pxY + 5, 16, 13, '#fef08a', '#1e130b');
      px(ctx, pxX + 11, pxY + 5, 2, 13, '#4a3520');
      px(ctx, pxX + 4, pxY + 11, 16, 2, '#4a3520');
    }
    return;
  }

  if (kind === 'dark_wall') {
    px(ctx, pxX, pxY, s, s, '#070912');
    px(ctx, pxX + 1, pxY + 2, s - 2, 18, '#0f1629');
    px(ctx, pxX + 2, pxY + 4, s - 4, 2, '#312e81');
    return;
  }

  if (kind === 'house') {
    px(ctx, pxX, pxY, s, 11, '#1a1110');
    px(ctx, pxX + 1, pxY + 1, s - 2, 9, '#8b3a2b');
    px(ctx, pxX + 2, pxY + 1, s - 4, 3, '#e2e8f0');
    px(ctx, pxX + 1, pxY + 11, s - 2, 12, '#09090b');
    px(ctx, pxX + 2, pxY + 12, s - 4, 10, '#8b6f47');
    px(ctx, pxX + 11, pxY + 12, 2, 10, '#4a3520');
    outlinedRect(ctx, pxX + 4, pxY + 14, 6, 6, '#f59e0b', '#2d1c0c');
    px(ctx, pxX + 5, pxY + 15, 4, 4, '#fde047');
    outlinedRect(ctx, pxX + 14, pxY + 14, 6, 6, '#f59e0b', '#2d1c0c');
    px(ctx, pxX + 15, pxY + 15, 4, 4, '#fde047');
    return;
  }

  if (kind === 'tree') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 9, 3, 0.40);
    px(ctx, pxX + 9, pxY + 18, 6, 6, '#09090b');
    px(ctx, pxX + 10, pxY + 19, 4, 4, '#6b4226');
    px(ctx, pxX + 11, pxY + 19, 1, 4, '#8c5835');
    px(ctx, pxX + 2, pxY + 13, 20, 7, '#09090b');
    px(ctx, pxX + 3, pxY + 14, 18, 5, '#1e5245');
    px(ctx, pxX + 5, pxY + 16, 3, 2, '#133a30');
    px(ctx, pxX + 15, pxY + 16, 4, 2, '#133a30');
    px(ctx, pxX + 4, pxY + 14, 16, 2, '#d6e6ff');
    px(ctx, pxX + 4, pxY + 7, 16, 7, '#09090b');
    px(ctx, pxX + 5, pxY + 8, 14, 5, '#2b6e5c');
    px(ctx, pxX + 7, pxY + 10, 4, 2, '#1e5245');
    px(ctx, pxX + 6, pxY + 8, 12, 2, '#edf4ff');
    px(ctx, pxX + 7, pxY + 1, 10, 7, '#09090b');
    px(ctx, pxX + 8, pxY + 2, 8, 5, '#35856f');
    px(ctx, pxX + 9, pxY + 2, 6, 3, '#ffffff');
    return;
  }

  if (kind === 'snowman') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 7, 2.5, 0.38);
    outlinedRect(ctx, pxX + 5, pxY + 12, 14, 10, '#f8fafc', '#0f172a');
    outlinedRect(ctx, pxX + 7, pxY + 5, 10, 8, '#f8fafc', '#0f172a');
    px(ctx, pxX + 8, pxY + 12, 8, 2, '#ef4444'); // red scarf
    px(ctx, pxX + 13, pxY + 13, 3, 4, '#ef4444');
    px(ctx, pxX + 9, pxY + 7, 2, 2, '#09090b');
    px(ctx, pxX + 13, pxY + 7, 2, 2, '#09090b');
    px(ctx, pxX + 11, pxY + 9, 4, 2, '#f97316'); // carrot nose
    outlinedRect(ctx, pxX + 7, pxY + 1, 10, 4, '#1e293b', '#000000'); // top hat
    px(ctx, pxX + 5, pxY + 4, 14, 1, '#09090b');
    return;
  }

  if (kind === 'mirror') {
    outlinedRect(ctx, pxX + 4, pxY + 2, 16, 19, '#bae6fd', '#0f172a');
    px(ctx, pxX + 6, pxY + 4, 12, 15, '#e0f2fe');
    px(ctx, pxX + 8, pxY + 6, 3, 8, '#ffffff');
    return;
  }

  if (kind === 'sink') {
    outlinedRect(ctx, pxX + 3, pxY + 3, 18, 16, '#f8fafc', '#0f172a');
    px(ctx, pxX + 6, pxY + 7, 12, 9, '#93c5fd');
    px(ctx, pxX + 11, pxY + 4, 2, 4, '#64748b');
    return;
  }

  if (kind === 'stove') {
    drawOvalShadow(ctx, pxX + 12, pxY + 22, 9, 2, 0.3);
    outlinedRect(ctx, pxX + 2, pxY + 2, 20, 20, '#94a3b8', '#09090b');
    px(ctx, pxX + 4, pxY + 4, 6, 5, '#1e293b');
    px(ctx, pxX + 14, pxY + 4, 6, 5, '#f97316');
    px(ctx, pxX + 4, pxY + 12, 16, 8, '#334155');
    px(ctx, pxX + 6, pxY + 14, 12, 4, '#fb923c'); // warm oven window!
    return;
  }

  if (kind === 'fridge') {
    drawOvalShadow(ctx, pxX + 12, pxY + 22, 8, 2, 0.35);
    outlinedRect(ctx, pxX + 3, pxY + 1, 18, 22, '#e2e8f0', '#09090b');
    px(ctx, pxX + 4, pxY + 9, 16, 1, '#64748b');
    px(ctx, pxX + 16, pxY + 4, 2, 4, '#64748b');
    px(ctx, pxX + 16, pxY + 12, 2, 6, '#64748b');
    px(ctx, pxX + 6, pxY + 4, 3, 3, '#ef4444'); // fridge magnet
    px(ctx, pxX + 10, pxY + 5, 2, 2, '#3b82f6');
    return;
  }

  if (kind === 'tv') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 9, 2, 0.35);
    outlinedRect(ctx, pxX + 2, pxY + 4, 20, 17, '#475569', '#09090b');
    const flicker = Math.sin(timeMs / 180) > 0;
    px(ctx, pxX + 5, pxY + 7, 14, 10, flicker ? '#0ea5e9' : '#0284c7');
    px(ctx, pxX + 7, pxY + 9, 5, 2, '#e0f2fe');
    return;
  }

  if (kind === 'console') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 8, 2, 0.35);
    outlinedRect(ctx, pxX + 3, pxY + 8, 18, 12, '#4f46e5', '#09090b');
    px(ctx, pxX + 5, pxY + 10, 14, 4, '#cbd5e1');
    px(ctx, pxX + 6, pxY + 15, 4, 2, '#22c55e'); // power LED
    px(ctx, pxX + 12, pxY + 15, 6, 3, '#1e293b'); // controller slots
    return;
  }

  if (kind === 'pc' || kind === 'desk') {
    // Detailed Writing Desk with PC Tower, Keyboard & Steaming Mug!
    drawOvalShadow(ctx, pxX + 12, pxY + 22, 10, 2, 0.35);
    outlinedRect(ctx, pxX + 1, pxY + 6, 22, 15, '#854d0e', '#09090b');
    px(ctx, pxX + 2, pxY + 7, 20, 5, '#a16207'); // desk tabletop
    // Mini PC tower on right
    outlinedRect(ctx, pxX + 16, pxY + 2, 6, 11, '#1e293b', '#000000');
    px(ctx, pxX + 18, pxY + 4, 2, 2, '#38bdf8');
    // Keyboard & mouse
    px(ctx, pxX + 4, pxY + 13, 9, 3, '#cbd5e1');
    px(ctx, pxX + 14, pxY + 14, 2, 2, '#e2e8f0');
    // Coffee mug on left
    outlinedRect(ctx, pxX + 2, pxY + 9, 4, 4, '#f8fafc', '#09090b');
    if (kind === 'pc') {
      // Glowing monitor
      const pulse = Math.sin(timeMs / 240) > 0;
      outlinedRect(ctx, pxX + 4, pxY + 1, 12, 10, '#1e293b', '#000000');
      px(ctx, pxX + 6, pxY + 3, 8, 6, pulse ? '#22d3ee' : '#a855f7');
      px(ctx, pxX + 7, pxY + 4, 4, 2, '#e0f2fe');
    }
    return;
  }

  if (kind === 'rack') {
    outlinedRect(ctx, pxX + 4, pxY + 1, 16, 22, '#1e293b', '#000000');
    const blink = Math.floor(timeMs / 260 + gx) % 2 === 0;
    px(ctx, pxX + 6, pxY + 4, 12, 4, '#0f172a');
    px(ctx, pxX + 7, pxY + 5, 3, 2, blink ? '#22d3ee' : '#ef4444');
    px(ctx, pxX + 12, pxY + 5, 5, 2, '#22c55e');
    px(ctx, pxX + 6, pxY + 11, 12, 4, '#0f172a');
    px(ctx, pxX + 7, pxY + 12, 4, 2, blink ? '#f59e0b' : '#38bdf8');
    return;
  }

  if (kind === 'bench') {
    drawOvalShadow(ctx, pxX + 12, pxY + 19, 10, 2.5, 0.38);
    outlinedRect(ctx, pxX + 2, pxY + 6, 20, 11, '#92400e', '#09090b');
    px(ctx, pxX + 3, pxY + 8, 18, 2, '#d97706');
    px(ctx, pxX + 3, pxY + 12, 18, 2, '#b45309');
    px(ctx, pxX + 4, pxY + 6, 16, 1, '#e2e8f0'); // snow dust on bench
    return;
  }

  if (kind === 'lamp') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 5, 2, 0.4);
    outlinedRect(ctx, pxX + 10, pxY + 7, 4, 15, '#334155', '#09090b');
    outlinedRect(ctx, pxX + 6, pxY + 2, 12, 7, '#fde047', '#09090b');
    px(ctx, pxX + 8, pxY + 3, 8, 4, '#fef9c3');
    return;
  }

  if (kind === 'bin') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 6, 2, 0.35);
    outlinedRect(ctx, pxX + 6, pxY + 4, 12, 17, '#64748b', '#09090b');
    px(ctx, pxX + 5, pxY + 3, 14, 3, '#94a3b8');
    px(ctx, pxX + 9, pxY + 9, 2, 9, '#334155');
    px(ctx, pxX + 13, pxY + 9, 2, 9, '#334155');
    return;
  }

  if (kind === 'fair_stall' || kind === 'shop') {
    const isFair = kind === 'fair_stall';
    drawOvalShadow(ctx, pxX + 12, pxY + 22, 10, 2.5, 0.4);
    outlinedRect(ctx, pxX + 2, pxY + 2, 20, 20, '#78350f', '#09090b');
    // Striped market awning
    px(ctx, pxX + 2, pxY + 2, 20, 7, isFair ? '#b91c1c' : '#dc2626');
    px(ctx, pxX + 6, pxY + 2, 4, 7, '#fef3c7');
    px(ctx, pxX + 14, pxY + 2, 4, 7, '#fef3c7');
    // Fairy string lights along awning edge!
    const twinkle = Math.floor(timeMs / 250 + gx) % 2 === 0;
    px(ctx, pxX + 4, pxY + 8, 2, 2, twinkle ? '#facc15' : '#38bdf8');
    px(ctx, pxX + 11, pxY + 8, 2, 2, twinkle ? '#ef4444' : '#22c55e');
    px(ctx, pxX + 18, pxY + 8, 2, 2, twinkle ? '#22c55e' : '#facc15');
    px(ctx, pxX + 5, pxY + 12, 14, 6, '#fde047');
    return;
  }

  if (kind === 'car') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 10, 2.5, 0.4);
    outlinedRect(ctx, pxX + 1, pxY + 6, 22, 13, '#dc2626', '#09090b');
    outlinedRect(ctx, pxX + 5, pxY + 2, 14, 8, '#ef4444', '#09090b');
    px(ctx, pxX + 7, pxY + 4, 10, 4, '#bae6fd');
    px(ctx, pxX + 2, pxY + 11, 3, 3, '#fef08a');
    px(ctx, pxX + 19, pxY + 11, 3, 3, '#fef08a');
    outlinedRect(ctx, pxX + 3, pxY + 17, 5, 5, '#1e293b', '#000000');
    outlinedRect(ctx, pxX + 16, pxY + 17, 5, 5, '#1e293b', '#000000');
    return;
  }
}

// ============================================================================
// COHESIVE MULTI-TILE OBJECTS RENDERER (ZERO TILED CARPET / SEAMLESS PROPS!)
// ============================================================================
function drawMultiTileObjects(
  ctx: CanvasRenderingContext2D,
  map: RpgMapDefinition,
  camX: number,
  camY: number,
  timeMs: number
) {
  const s = TILE_SIZE;
  const visited = new Set<string>();

  const findRectCluster = (startX: number, startY: number, targetChar: string) => {
    let w = 0;
    while (
      startX + w < map.width &&
      map.grid[startY]?.[startX + w] === targetChar &&
      !visited.has(`${startX + w},${startY}`)
    ) {
      w++;
    }
    let h = 1;
    outer: while (startY + h < map.height) {
      for (let dx = 0; dx < w; dx++) {
        if (
          map.grid[startY + h]?.[startX + dx] !== targetChar ||
          visited.has(`${startX + dx},${startY + h}`)
        ) {
          break outer;
        }
      }
      h++;
    }
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        visited.add(`${startX + dx},${startY + dy}`);
      }
    }
    return { x: startX, y: startY, w, h };
  };

  for (let gy = 0; gy < map.height; gy++) {
    for (let gx = 0; gx < map.width; gx++) {
      const ch = map.grid[gy]?.[gx] ?? '#';
      const key = `${gx},${gy}`;
      if (visited.has(key)) continue;

      if (ch === 'R') {
        // Unified Ornate Woven Tapestry Rug with Fringe!
        const r = findRectCluster(gx, gy, 'R');
        const rx = r.x * s - camX + 3;
        const ry = r.y * s - camY + 3;
        const rw = r.w * s - 6;
        const rh = r.h * s - 6;

        // Soft drop shadow
        px(ctx, rx + 2, ry + 2, rw, rh, 'rgba(0,0,0,0.28)');
        // Fringe tassels along left & right (or top/bottom)
        for (let fy = ry + 3; fy < ry + rh - 3; fy += 4) {
          px(ctx, rx - 3, fy, 3, 2, '#f8fafc');
          px(ctx, rx + rw, fy, 3, 2, '#f8fafc');
        }
        outlinedRect(ctx, rx, ry, rw, rh, '#7b1fa2', '#2e083f');
        outlinedRect(ctx, rx + 4, ry + 4, rw - 8, rh - 8, '#ad1457', '#f59e0b');
        // Central woven cream/gold diamond motif
        const cx = rx + Math.round(rw / 2);
        const cy = ry + Math.round(rh / 2);
        outlinedRect(ctx, cx - 18, cy - 10, 36, 20, '#f48fb1', '#fde047');
        outlinedRect(ctx, cx - 8, cy - 5, 16, 10, '#ffe082', '#7b1fa2');
      } else if (ch === 'Z') {
        // Unified Cybernetic Dark Room Rug with Neon Circuit Trim & Fringe
        const r = findRectCluster(gx, gy, 'Z');
        const rx = r.x * s - camX + 3;
        const ry = r.y * s - camY + 3;
        const rw = r.w * s - 6;
        const rh = r.h * s - 6;
        for (let fx = rx + 4; fx < rx + rw - 4; fx += 5) {
          px(ctx, fx, ry - 3, 2, 3, '#38bdf8');
          px(ctx, fx, ry + rh, 2, 3, '#38bdf8');
        }
        outlinedRect(ctx, rx, ry, rw, rh, '#1a0b33', '#09090b');
        outlinedRect(ctx, rx + 4, ry + 4, rw - 8, rh - 8, '#28114d', '#7e22ce');
        const cx = rx + Math.round(rw / 2);
        const cy = ry + Math.round(rh / 2);
        outlinedRect(ctx, cx - 16, cy - 10, 32, 20, '#0f172a', '#38bdf8');
        px(ctx, cx - 6, cy - 2, 12, 4, '#a855f7');
      } else if (ch === 'v') {
        // 2-Tile Cohesive Plush Velvet Sofa
        const r = findRectCluster(gx, gy, 'v');
        const rx = r.x * s - camX + 2;
        const ry = r.y * s - camY + 4;
        const rw = r.w * s - 4;
        const rh = r.h * s - 5;
        drawOvalShadow(ctx, rx + rw / 2, ry + rh, rw / 2, 3, 0.38);
        outlinedRect(ctx, rx, ry, rw, rh, '#991b1b', '#09090b');
        outlinedRect(ctx, rx + 4, ry + 2, rw - 8, 7, '#ef4444', '#450a0a'); // backrest
        // Cushions & side armrests
        outlinedRect(ctx, rx + 4, ry + 9, rw - 8, rh - 11, '#dc2626', '#450a0a');
        px(ctx, rx + Math.round(rw / 2), ry + 9, 1, rh - 11, '#7f1d1d');
        outlinedRect(ctx, rx + 1, ry + 5, 5, rh - 6, '#b91c1c', '#09090b');
        outlinedRect(ctx, rx + rw - 6, ry + 5, 5, rh - 6, '#b91c1c', '#09090b');
        // Cozy accent throw pillow
        outlinedRect(ctx, rx + 7, ry + 8, 6, 5, '#fef08a', '#92400e');
      } else if (ch === 'b') {
        // 1x2 Cohesive Bed with Headboard, Pillow & Folded Blanket
        const r = findRectCluster(gx, gy, 'b');
        const rx = r.x * s - camX + 2;
        const ry = r.y * s - camY + 2;
        const rw = r.w * s - 4;
        const rh = r.h * s - 4;
        drawOvalShadow(ctx, rx + rw / 2, ry + rh, rw / 2, 3, 0.4);
        outlinedRect(ctx, rx, ry, rw, rh, '#78350f', '#09090b'); // wood frame
        outlinedRect(ctx, rx + 2, ry + 2, rw - 4, 4, '#92400e', '#09090b'); // headboard
        outlinedRect(ctx, rx + 3, ry + 7, rw - 6, 9, '#f8fafc', '#1e3a8a'); // pillow
        outlinedRect(ctx, rx + 2, ry + 16, rw - 4, rh - 18, '#2563eb', '#09090b'); // duvet
        px(ctx, rx + 2, ry + 16, rw - 4, 4, '#93c5fd'); // folded top blanket
      } else if (ch === 'a') {
        // Unified 2-Tile Bathtub with Faucet & Rippling Water
        const r = findRectCluster(gx, gy, 'a');
        const rx = r.x * s - camX + 2;
        const ry = r.y * s - camY + 2;
        const rw = r.w * s - 4;
        const rh = r.h * s - 4;
        outlinedRect(ctx, rx, ry, rw, rh, '#f8fafc', '#0f172a');
        outlinedRect(ctx, rx + 3, ry + 3, rw - 6, rh - 6, '#38bdf8', '#0284c7');
        const shimmer = Math.floor(timeMs / 280) % 2 === 0;
        px(ctx, rx + 7, ry + 7, 8, 3, shimmer ? '#e0f2fe' : '#bae6fd');
        px(ctx, rx + 24, ry + 11, 10, 3, shimmer ? '#bae6fd' : '#e0f2fe');
        outlinedRect(ctx, rx + rw - 7, ry + 7, 5, 4, '#facc15', '#78350f'); // brass faucet
      } else if (ch === 'S') {
        // Unified Multi-Tile Library Bookcase (Zero individual box breaks!)
        const r = findRectCluster(gx, gy, 'S');
        const rx = r.x * s - camX + 1;
        const ry = r.y * s - camY + 1;
        const rw = r.w * s - 2;
        const rh = r.h * s - 2;
        drawOvalShadow(ctx, rx + rw / 2, ry + rh, rw / 2, 2.5, 0.35);
        outlinedRect(ctx, rx, ry, rw, rh, '#9c5a2c', '#1a0f07');
        px(ctx, rx + 2, ry + 4, rw - 4, 7, '#1a0f07');
        px(ctx, rx + 2, ry + 13, rw - 4, 7, '#1a0f07');
        const cols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f97316', '#ec4899'];
        for (let bx = rx + 3, i = 0; bx < rx + rw - 5; bx += 3, i++) {
          if (i % 7 === 0) continue; // divider gap
          px(ctx, bx, ry + 5, 2, 6, cols[(i + gx) % cols.length]);
          px(ctx, bx, ry + 14, 2, 6, cols[(i + gy + 2) % cols.length]);
        }
      } else if (ch === 'X') {
        // GRAND 2x2 CHRISTMAS TREE IN FREIBERG CENTER (48x48px!)
        const r = findRectCluster(gx, gy, 'X');
        const rx = r.x * s - camX;
        const ry = r.y * s - camY;
        const rw = r.w * s;
        const rh = r.h * s;
        const cx = rx + Math.round(rw / 2);

        drawOvalShadow(ctx, cx, ry + rh - 2, 20, 5, 0.45);
        // Trunk & colorful gift boxes under tree
        outlinedRect(ctx, cx - 4, ry + rh - 10, 8, 9, '#6b4226', '#09090b');
        outlinedRect(ctx, cx - 16, ry + rh - 9, 9, 8, '#ef4444', '#09090b');
        px(ctx, cx - 12, ry + rh - 9, 2, 8, '#facc15');
        outlinedRect(ctx, cx + 7, ry + rh - 9, 9, 8, '#3b82f6', '#09090b');
        px(ctx, cx + 10, ry + rh - 9, 2, 8, '#f8fafc');

        // 4 layered pine tiers with black contour & snow dusting
        outlinedRect(ctx, cx - 21, ry + rh - 18, 42, 10, '#14532d', '#09090b');
        px(ctx, cx - 19, ry + rh - 17, 38, 3, '#d6e6ff');
        outlinedRect(ctx, cx - 17, ry + rh - 27, 34, 10, '#166534', '#09090b');
        px(ctx, cx - 15, ry + rh - 26, 30, 3, '#edf4ff');
        outlinedRect(ctx, cx - 12, ry + rh - 36, 24, 10, '#15803d', '#09090b');
        px(ctx, cx - 10, ry + rh - 35, 20, 2, '#ffffff');
        outlinedRect(ctx, cx - 7, ry + 2, 14, 10, '#16a34a', '#09090b');

        // Glowing Golden Star at top!
        const starPulse = Math.floor(timeMs / 220) % 2 === 0;
        outlinedRect(ctx, cx - 3, ry - 4, 6, 7, starPulse ? '#fde047' : '#facc15', '#78350f');
        px(ctx, cx - 5, ry - 2, 10, 2, '#fef08a');

        // Twinkling multicolor Christmas baubles!
        const lights: Array<[number, number, string]> = [
          [-10, 33, '#ef4444'],
          [8, 34, '#38bdf8'],
          [-14, 24, '#facc15'],
          [11, 25, '#ec4899'],
          [-4, 16, '#38bdf8'],
          [6, 17, '#ef4444'],
          [0, 29, '#facc15'],
        ];
        lights.forEach(([ox, oy, col], idx) => {
          const on = Math.floor(timeMs / 280 + idx) % 2 === 0;
          px(ctx, cx + ox, ry + oy, 3, 3, on ? col : '#fef9c3');
        });
      } else if (ch === 'F') {
        // Unified 2-Tile Stone Fountain
        const r = findRectCluster(gx, gy, 'F');
        const rx = r.x * s - camX + 2;
        const ry = r.y * s - camY + 2;
        const rw = r.w * s - 4;
        const rh = r.h * s - 4;
        drawOvalShadow(ctx, rx + rw / 2, ry + rh, rw / 2, 3, 0.4);
        outlinedRect(ctx, rx, ry, rw, rh, '#64748b', '#09090b');
        outlinedRect(ctx, rx + 3, ry + 3, rw - 6, rh - 6, '#0284c7', '#0c4a6e');
        const ripple = Math.floor(timeMs / 220) % 2 === 0;
        px(ctx, rx + 7, ry + 6, rw - 14, rh - 12, ripple ? '#38bdf8' : '#7dd3fc');
        px(ctx, rx + rw / 2 - 4, ry + 6, 8, 8, '#e0f2fe');
      } else if (ch === 'G') {
        // Unified Green Fachwerk House (Tschaikowsky 6 exterior)
        const r = findRectCluster(gx, gy, 'G');
        const rx = r.x * s - camX;
        const ry = r.y * s - camY;
        const rw = r.w * s;
        px(ctx, rx, ry, rw, 10, '#8b3a2b'); // red roof
        px(ctx, rx + 1, ry + 1, rw - 2, 3, '#e2e8f0'); // snow cap
        outlinedRect(ctx, rx + 1, ry + 10, rw - 2, 13, '#166534', '#09090b'); // RICH GREEN FACADE!
        px(ctx, rx + rw / 2 - 1, ry + 10, 2, 13, '#052e16');
        // Warm glowing amber windows
        for (let wx = rx + 5; wx < rx + rw - 8; wx += 14) {
          outlinedRect(ctx, wx, ry + 13, 8, 6, '#f59e0b', '#052e16');
          px(ctx, wx + 1, ry + 14, 6, 4, '#fde047');
        }
      } else if (ch === 'k') {
        // Unified Kebab Haus Exterior Facade on Freiberg Center
        const r = findRectCluster(gx, gy, 'k');
        const rx = r.x * s - camX;
        const ry = r.y * s - camY;
        const rw = r.w * s;
        px(ctx, rx, ry, rw, 9, '#991b1b'); // red awning roof
        px(ctx, rx + 2, ry + 1, rw - 4, 2, '#e2e8f0'); // snow rim
        outlinedRect(ctx, rx + 1, ry + 9, rw - 2, 14, '#7f1d1d', '#09090b');
        const neonOn = Math.floor(timeMs / 320) % 2 === 0;
        outlinedRect(ctx, rx + 3, ry + 3, rw - 6, 5, '#09090b', '#facc15');
        px(ctx, rx + 5, ry + 4, rw - 10, 3, neonOn ? '#fde047' : '#ef4444');
        for (let wx = rx + 4; wx < rx + rw - 8; wx += 14) {
          outlinedRect(ctx, wx, ry + 12, 9, 8, '#fb923c', '#09090b');
          px(ctx, wx + 1, ry + 13, 7, 6, '#fef08a');
        }
      } else if (ch === 'N') {
        // Glowing Neon "KEBAB HAUS" Wall Sign inside Kebab Haus
        const r = findRectCluster(gx, gy, 'N');
        const rx = r.x * s - camX;
        const ry = r.y * s - camY;
        const rw = r.w * s;
        px(ctx, rx, ry, rw, s, '#3d281a');
        outlinedRect(ctx, rx + 4, ry + 3, rw - 8, s - 6, '#09090b', '#facc15');
        const pulse = Math.floor(timeMs / 260) % 2 === 0;
        px(ctx, rx + 8, ry + 6, rw - 16, s - 12, '#450a0a');
        // Pixel letters "KEBAB HAUS" neon glow blocks
        for (let bx = rx + 12; bx < rx + rw - 14; bx += 10) {
          px(ctx, bx, ry + 8, 6, 8, pulse ? '#fde047' : '#f97316');
          px(ctx, bx + 2, ry + 10, 2, 4, '#ef4444');
        }
      } else if (ch === 'Q') {
        // Sleek Stainless Steel & Glass Kebab Display Counter
        const r = findRectCluster(gx, gy, 'Q');
        const rx = r.x * s - camX + 1;
        const ry = r.y * s - camY + 1;
        const rw = r.w * s - 2;
        const rh = r.h * s - 2;
        drawOvalShadow(ctx, rx + rw / 2, ry + rh, rw / 2, 2.5, 0.35);
        outlinedRect(ctx, rx, ry, rw, rh, '#475569', '#09090b');
        outlinedRect(ctx, rx + 2, ry + 2, rw - 4, rh - 6, '#bae6fd', '#1e293b');
        // Fresh veggies & sauce trays inside display
        for (let tx = rx + 4; tx < rx + rw - 8; tx += 12) {
          px(ctx, tx, ry + 4, 8, 5, tx % 24 === 0 ? '#22c55e' : '#ef4444');
          px(ctx, tx + 2, ry + 11, 6, 4, '#fde047');
        }
      } else if (ch === 'U') {
        // Cozy Wooden Cafe Table with Turkish Tea Glasses
        const r = findRectCluster(gx, gy, 'U');
        const rx = r.x * s - camX + 2;
        const ry = r.y * s - camY + 2;
        const rw = r.w * s - 4;
        const rh = r.h * s - 4;
        drawOvalShadow(ctx, rx + rw / 2, ry + rh, rw / 2, 3, 0.38);
        outlinedRect(ctx, rx, ry, rw, rh, '#78350f', '#09090b');
        outlinedRect(ctx, rx + 3, ry + 3, rw - 6, rh - 8, '#92400e', '#451a03');
        px(ctx, rx + 6, ry + Math.round(rh / 2) - 4, rw - 12, 6, '#b91c1c'); // red runner
        // Tulip tea glasses
        px(ctx, rx + 10, ry + 8, 4, 5, '#fef08a');
        px(ctx, rx + 11, ry + 10, 2, 2, '#991b1b');
        px(ctx, rx + rw - 14, ry + rh - 14, 4, 5, '#fef08a');
        px(ctx, rx + rw - 13, ry + rh - 12, 2, 2, '#991b1b');
      }
    }
  }
}

// ============================================================================
// OVERWORLD INTERACTABLE NPC & BOSS SPRITES
// ============================================================================
export function drawInteractableSprite(
  ctx: CanvasRenderingContext2D,
  item: RpgInteractable,
  pxX: number,
  pxY: number,
  timeMs: number
) {
  if (item.spriteVariant === 'puffer') {
    drawPufferNpcSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'gamer') {
    drawGamerNpcSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'mateo') {
    drawMateoNpcSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'artem_friend') {
    drawArtemFriendSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'timofey') {
    drawTimofeyNpcSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'recep') {
    drawRecepNpcSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'mehmed') {
    drawMehmedNpcSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.spriteVariant === 'kurd_worker') {
    drawKurdWorkerSprite(ctx, pxX, pxY, timeMs);
    return;
  }
  if (item.bossId === 'boss_zhenya') {
    const bob = Math.round(Math.sin(timeMs / 340) * 1);
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 7.5, 2.5, 0.48);
    drawZhenyaSpriteRect(ctx, pxX - 1, pxY - 12 + bob, 26, 36, false);
    return;
  }
  if (drawExpansionNpcSprite(ctx, item.spriteVariant, item.spriteColor, pxX, pxY, timeMs)) {
    return;
  }

  if (item.kind === 'car') {
    drawOvalShadow(ctx, pxX + 12, pxY + 21, 10, 2.5, 0.42);
    outlinedRect(ctx, pxX + 1, pxY + 6, 22, 13, item.spriteColor, '#09090b');
    outlinedRect(ctx, pxX + 5, pxY + 2, 14, 8, item.spriteColor, '#09090b');
    px(ctx, pxX + 7, pxY + 4, 10, 4, '#bae6fd');
    px(ctx, pxX + 2, pxY + 11, 3, 3, '#fef08a');
    px(ctx, pxX + 19, pxY + 11, 3, 3, '#fef08a');
    outlinedRect(ctx, pxX + 3, pxY + 17, 5, 5, '#1e293b', '#000000');
    outlinedRect(ctx, pxX + 16, pxY + 17, 5, 5, '#1e293b', '#000000');
    return;
  }

  if (
    item.kind === 'bed' ||
    item.kind === 'bath' ||
    item.kind === 'stove' ||
    item.kind === 'fridge' ||
    item.kind === 'tv' ||
    item.kind === 'pc' ||
    item.kind === 'console' ||
    item.kind === 'mirror' ||
    item.kind === 'fountain' ||
    item.kind === 'xmas_tree' ||
    item.kind === 'snowman' ||
    item.kind === 'bin' ||
    item.kind === 'shop' ||
    item.kind === 'bus_stop' ||
    item.kind === 'intercom' ||
    item.kind === 'launcher' ||
    item.kind === 'skate_rail' ||
    item.kind === 'chalkboard'
  ) {
    return;
  }

  const bob = item.kind === 'boss' ? Math.round(Math.sin(timeMs / 240) * 1.5) : 0;
  const y = pxY - 4 + bob;
  drawOvalShadow(ctx, pxX + 12, pxY + 21, 6.5, 2.2, 0.44);

  if (item.bossId === 'oretm_final') {
    outlinedRect(ctx, pxX + 4, y + 1, 16, 5, '#facc15', '#000000');
    outlinedRect(ctx, pxX + 3, y + 6, 18, 16, '#0f172a', '#000000');
    px(ctx, pxX + 5, y + 8, 14, 12, '#1e1b4b');
    px(ctx, pxX + 7, y + 11, 3, 3, '#ef4444');
    px(ctx, pxX + 14, y + 11, 3, 3, '#ef4444');
    px(ctx, pxX + 8, y + 17, 8, 2, '#38bdf8');
    return;
  }

  if (item.bossId === 'overheated_server') {
    const hot = Math.floor(timeMs / 150) % 2 === 0;
    outlinedRect(ctx, pxX + 4, y + 2, 16, 22, '#334155', '#000000');
    px(ctx, pxX + 6, y + 5, 12, 5, hot ? '#f43f5e' : '#fb923c');
    px(ctx, pxX + 6, y + 13, 12, 4, '#090d16');
    px(ctx, pxX + 8, y + 14, 3, 2, '#facc15');
    px(ctx, pxX + 13, y + 14, 3, 2, '#38bdf8');
    return;
  }

  if (item.bossId === 'sparring_drone') {
    outlinedRect(ctx, pxX + 4, y + 4, 16, 14, '#7e22ce', '#000000');
    px(ctx, pxX + 7, y + 8, 10, 5, '#090d16');
    px(ctx, pxX + 10, y + 9, 4, 3, '#e879f9');
    return;
  }

  const coat =
    item.bossId === 'office_chief'
      ? '#1e293b'
      : item.bossId === 'obermarkt_warden'
      ? '#0f766e'
      : item.spriteColor;
  const hair =
    item.bossId === 'obermarkt_warden'
      ? '#14b8a6'
      : item.bossId === 'office_chief'
      ? '#475569'
      : item.spriteVariant === 'oldman'
      ? '#cbd5e1'
      : '#451a03';

  outlinedRect(ctx, pxX + 6, y + 2, 12, 5, hair, '#000000');
  outlinedRect(ctx, pxX + 6, y + 6, 12, 8, '#fde68a', '#000000');
  px(ctx, pxX + 8, y + 9, 2, 2, '#09090b');
  px(ctx, pxX + 14, y + 9, 2, 2, '#09090b');
  outlinedRect(ctx, pxX + 5, y + 14, 14, 9, coat, '#000000');
  if (item.bossId === 'office_chief') {
    px(ctx, pxX + 11, y + 15, 2, 6, '#ef4444');
  }
  outlinedRect(ctx, pxX + 7, y + 23, 4, 4, '#1e293b', '#000000');
  outlinedRect(ctx, pxX + 13, y + 23, 4, 4, '#1e293b', '#000000');
}

// ============================================================================
// ONESHOT ATMOSPHERIC DYNAMIC LIGHTING, SHADOWS & FLOATING PARTICLES
// ============================================================================
function drawOneShotAtmosphere(
  ctx: CanvasRenderingContext2D,
  map: RpgMapDefinition,
  camX: number,
  camY: number,
  heroX: number,
  heroY: number,
  timeMs: number,
  timeOfDay: RpgTimeOfDay = 'evening'
) {
  const lightCanvas = getLightCanvas();
  const s = TILE_SIZE;
  const heroScreenX = heroX * s - camX + 12;
  const heroScreenY = heroY * s - camY + 8;
  const isNightNeon = timeOfDay === 'night_neon';

  type LightSource = { x: number; y: number; r: number; tint: string; alpha: number };
  const lights: LightSource[] = [
    // Subtle personal aura around hero so exploration stays readable
    {
      x: heroScreenX,
      y: heroScreenY,
      r: isNightNeon ? 64 : 58,
      tint: isNightNeon ? 'rgba(196, 181, 253, 0.12)' : 'rgba(255, 232, 190, 0.08)',
      alpha: 0.92,
    },
  ];

  // Scan visible tiles for lights (windows, street lamps, Christmas Tree, fair stalls, TV, dark room PC)
  const startCol = Math.max(0, Math.floor(camX / s));
  const endCol = Math.min(map.width - 1, Math.ceil((camX + CANVAS_W) / s));
  const startRow = Math.max(0, Math.floor(camY / s));
  const endRow = Math.min(map.height - 1, Math.ceil((camY + CANVAS_H) / s));

  for (let gy = startRow; gy <= endRow; gy++) {
    for (let gx = startCol; gx <= endCol; gx++) {
      const ch = map.grid[gy]?.[gx] ?? '#';
      const lx = gx * s - camX + 12;
      const ly = gy * s - camY + 12;

      if (ch === 'l') {
        const lampPulse = 0.94 + Math.sin(timeMs / 420 + gx) * 0.06;
        lights.push({
          x: lx,
          y: ly,
          r: (isNightNeon ? 74 : 64) * lampPulse,
          tint: isNightNeon ? 'rgba(253, 210, 98, 0.30)' : 'rgba(253, 210, 98, 0.24)',
          alpha: 1,
        });
      } else if (ch === 'H' || ch === 'G') {
        lights.push({
          x: lx,
          y: ly + 6,
          r: isNightNeon ? 52 : 44,
          tint: isNightNeon ? 'rgba(251, 191, 36, 0.22)' : 'rgba(251, 191, 36, 0.16)',
          alpha: isNightNeon ? 0.88 : 0.78,
        });
      } else if (ch === 'k') {
        const signFlicker = 0.9 + Math.sin(timeMs / 170 + gx) * 0.1;
        lights.push({
          x: lx,
          y: ly + 6,
          r: (isNightNeon ? 62 : 54) * signFlicker,
          tint: isNightNeon ? 'rgba(249, 115, 22, 0.30)' : 'rgba(249, 115, 22, 0.22)',
          alpha: 0.95,
        });
      } else if (ch === 'N') {
        const neonSignPulse = 0.92 + Math.sin(timeMs / 160 + gx) * 0.08;
        lights.push({
          x: lx,
          y: ly + 12,
          r: (isNightNeon ? 72 : 64) * neonSignPulse,
          tint: isNightNeon ? 'rgba(239, 68, 68, 0.32)' : 'rgba(239, 68, 68, 0.24)',
          alpha: 0.98,
        });
      } else if (ch === 'Y') {
        const grillPulse = 0.88 + Math.sin(timeMs / 190) * 0.12;
        lights.push({
          x: lx,
          y: ly,
          r: (isNightNeon ? 70 : 62) * grillPulse,
          tint: isNightNeon ? 'rgba(251, 146, 60, 0.32)' : 'rgba(251, 146, 60, 0.26)',
          alpha: 1,
        });
      } else if (ch === 'M' || ch === '$') {
        lights.push({
          x: lx,
          y: ly,
          r: isNightNeon ? 56 : 50,
          tint: isNightNeon ? 'rgba(251, 146, 60, 0.25)' : 'rgba(251, 146, 60, 0.20)',
          alpha: 0.92,
        });
      } else if (ch === 'X') {
        const pulse = 0.85 + Math.sin(timeMs / 280) * 0.15;
        lights.push({
          x: lx,
          y: ly,
          r: (isNightNeon ? 72 : 62) * pulse,
          tint: isNightNeon ? 'rgba(250, 204, 21, 0.26)' : 'rgba(250, 204, 21, 0.18)',
          alpha: 0.98,
        });
      } else if (ch === 't' || ch === 'C') {
        lights.push({
          x: lx,
          y: ly,
          r: isNightNeon ? 52 : 44,
          tint: isNightNeon ? 'rgba(56, 189, 248, 0.24)' : 'rgba(56, 189, 248, 0.16)',
          alpha: 0.88,
        });
      } else if (ch === 'p') {
        // Blue-violet neon PC monitor glow (Dark Room signature OneShot vibe)
        const neonPulse = 0.9 + Math.sin(timeMs / 320) * 0.1;
        lights.push({
          x: lx,
          y: ly,
          r: (isNightNeon ? 88 : 78) * neonPulse,
          tint: isNightNeon ? 'rgba(139, 92, 246, 0.36)' : 'rgba(139, 92, 246, 0.28)',
          alpha: 1,
        });
      } else if (ch === 'K') {
        lights.push({
          x: lx,
          y: ly,
          r: isNightNeon ? 48 : 42,
          tint: isNightNeon ? 'rgba(56, 189, 248, 0.22)' : 'rgba(56, 189, 248, 0.16)',
          alpha: 0.84,
        });
      } else if (ch === '8') {
        lights.push({
          x: lx,
          y: ly - 2,
          r: 68,
          tint: 'rgba(239, 68, 68, 0.28)',
          alpha: 0.96,
        });
      } else if (ch === '5') {
        lights.push({
          x: lx,
          y: ly,
          r: 72,
          tint: 'rgba(250, 204, 21, 0.28)',
          alpha: 0.96,
        });
      } else if (map.theme === 'interior_warm' && gy === 0 && (gx === 3 || gx === 8 || gx === 11)) {
        // Warm light beam from apartment windows
        lights.push({
          x: lx,
          y: ly + 22,
          r: isNightNeon ? 64 : 58,
          tint: isNightNeon ? 'rgba(147, 197, 253, 0.22)' : 'rgba(254, 240, 138, 0.18)',
          alpha: 0.95,
        });
      }
    }
  }

  // Oretm Boss eerie cyan-violet aura in Dark Room
  if (map.id === 'tschaikowsky') {
    const oretmX = 17 * s - camX + 12;
    const oretmY = 4 * s - camY + 12;
    lights.push({
      x: oretmX,
      y: oretmY,
      r: isNightNeon ? 82 : 72,
      tint: isNightNeon ? 'rgba(56, 189, 248, 0.30)' : 'rgba(56, 189, 248, 0.22)',
      alpha: 0.96,
    });
  }

  // Darkness mask layer with soft light cutouts (OneShot atmosphere)
  if (lightCanvas) {
    const lctx = lightCanvas.getContext('2d');
    if (lctx) {
      lctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      const baseDarkAlpha = isNightNeon
        ? map.theme === 'winter_town' || map.theme === 'zhenya_yard' || map.theme === 'skate_park'
          ? 0.50
          : map.theme === 'kaufland' || map.theme === 'school' || map.theme === 'pool'
          ? 0.24
          : 0.44
        : map.theme === 'winter_town' || map.theme === 'zhenya_yard' || map.theme === 'skate_park'
        ? 0.26
        : map.theme === 'kaufland' || map.theme === 'school' || map.theme === 'pool'
        ? 0.12
        : 0.24;

      lctx.globalCompositeOperation = 'source-over';
      lctx.fillStyle = isNightNeon
        ? `rgba(8, 7, 28, ${baseDarkAlpha})`
        : `rgba(8, 11, 26, ${baseDarkAlpha})`;
      lctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Deepen shadow inside Dark Room of Чайковского 6
      if (map.darkZone) {
        const dz = map.darkZone;
        const dx1 = dz.x1 * s - camX;
        const dy1 = dz.y1 * s - camY;
        const dw = (dz.x2 - dz.x1 + 1) * s;
        const dh = (dz.y2 - dz.y1 + 1) * s;
        lctx.fillStyle = isNightNeon ? 'rgba(3, 2, 18, 0.54)' : 'rgba(2, 3, 12, 0.45)';
        lctx.fillRect(dx1, dy1, dw, dh);
      }

      // Soft radial cutouts for every light source
      lctx.globalCompositeOperation = 'destination-out';
      for (const ls of lights) {
        const g = lctx.createRadialGradient(ls.x, ls.y, 4, ls.x, ls.y, ls.r);
        g.addColorStop(0, `rgba(0,0,0,${ls.alpha})`);
        g.addColorStop(0.55, `rgba(0,0,0,${ls.alpha * 0.48})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = g;
        lctx.beginPath();
        lctx.arc(ls.x, ls.y, ls.r, 0, Math.PI * 2);
        lctx.fill();
      }

      ctx.drawImage(lightCanvas, 0, 0);
    }
  }

  // Soft additive warm/neon glow blooms on top
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const ls of lights) {
    const g = ctx.createRadialGradient(ls.x, ls.y, 2, ls.x, ls.y, ls.r * 0.88);
    g.addColorStop(0, ls.tint);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ls.x, ls.y, ls.r * 0.88, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Floating particles: Snowflakes outside, gentle dust/light motes indoors
  if (map.theme === 'winter_town' || map.theme === 'zhenya_yard' || map.theme === 'skate_park') {
    for (let i = 0; i < 46; i++) {
      const speed = 18 + (i % 4) * 7;
      const sx = ((i * 59 + timeMs * (0.012 + (i % 3) * 0.004) + Math.sin(timeMs / 900 + i) * 14) % (CANVAS_W + 16)) - 8;
      const sy = ((i * 37 + (timeMs / 1000) * speed) % (CANVAS_H + 12)) - 6;
      const sz = i % 5 === 0 ? 2 : 1;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(203, 213, 225, 0.74)';
      ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const pxPos = ((i * 67 + Math.sin(timeMs / 1400 + i * 2) * 18) % (CANVAS_W - 8)) + 4;
      const pyPos = ((i * 41 - (timeMs / 1000) * (7 + (i % 3) * 3)) % CANVAS_H + CANVAS_H) % CANVAS_H;
      const inDark = map.darkZone && (pxPos + camX) / s >= map.darkZone.x1;
      const pulse = 0.32 + Math.abs(Math.sin(timeMs / 650 + i)) * 0.45;
      ctx.fillStyle = inDark || isNightNeon
        ? `rgba(139, 92, 246, ${pulse})`
        : `rgba(254, 240, 138, ${pulse * 0.85})`;
      ctx.fillRect(Math.round(pxPos), Math.round(pyPos), i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }
  }
}

// ============================================================================
// OVERWORLD FULL SCENE RENDERER
// ============================================================================
export interface OverworldExtraFx {
  camOverride?: { x: number; y: number } | null;
  drivingCar?: { x: number; y: number; dir: RpgDirection; color: string } | null;
  polizeiCar?: { active: boolean; x: number; y: number } | null;
  rocketAnim?: {
    active: boolean;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    progress: number;
  } | null;
}

export function drawOverworldScene(
  ctx: CanvasRenderingContext2D,
  map: RpgMapDefinition,
  heroX: number,
  heroY: number,
  facing: RpgDirection,
  walkPhase: number,
  isMoving: boolean,
  defeatedBosses: RpgBossId[],
  timeMs: number,
  timeOfDay: RpgTimeOfDay = 'evening',
  extra?: OverworldExtraFx
) {
  ensureZhenyaSpriteLoaded();
  ctx.imageSmoothingEnabled = false;
  px(ctx, 0, 0, CANVAS_W, CANVAS_H, '#07090e');

  const worldW = map.width * TILE_SIZE;
  const worldH = map.height * TILE_SIZE;
  const focusX = extra?.camOverride ? extra.camOverride.x * TILE_SIZE : heroX * TILE_SIZE;
  const focusY = extra?.camOverride ? extra.camOverride.y * TILE_SIZE : heroY * TILE_SIZE;
  const heroPxX = heroX * TILE_SIZE;
  const heroPxY = heroY * TILE_SIZE;

  const camX = Math.round(
    Math.max(0, Math.min(worldW - CANVAS_W, focusX + TILE_SIZE / 2 - CANVAS_W / 2))
  );
  const camY = Math.round(
    Math.max(0, Math.min(worldH - CANVAS_H, focusY + TILE_SIZE / 2 - CANVAS_H / 2))
  );

  const startCol = Math.max(0, Math.floor(camX / TILE_SIZE));
  const endCol = Math.min(map.width - 1, Math.ceil((camX + CANVAS_W) / TILE_SIZE));
  const startRow = Math.max(0, Math.floor(camY / TILE_SIZE));
  const endRow = Math.min(map.height - 1, Math.ceil((camY + CANVAS_H) / TILE_SIZE));

  for (let gy = startRow; gy <= endRow; gy++) {
    const row = map.grid[gy] ?? '';
    for (let gx = startCol; gx <= endCol; gx++) {
      const ch = row[gx] ?? '#';
      const tile = CHAR_TO_TILE[ch] ?? 'floor';
      const isDark =
        Boolean(map.darkZone) &&
        gx >= map.darkZone!.x1 &&
        gx <= map.darkZone!.x2 &&
        gy >= map.darkZone!.y1 &&
        gy <= map.darkZone!.y2;

      drawTile(
        ctx,
        tile,
        gx,
        gy,
        gx * TILE_SIZE - camX,
        gy * TILE_SIZE - camY,
        timeMs,
        map.theme,
        isDark
      );
    }
  }

  // Cohesive Multi-Tile Furniture, Rugs with Fringe, Christmas Tree, Green House
  drawMultiTileObjects(ctx, map, camX, camY, timeMs);

  // Depth-sorted Entities + Hero
  const visibleEntities = map.interactables.filter((item) => {
    if (item.bossId) {
      const bSpec = RPG_BOSSES[item.bossId];
      if (!bSpec.isRepeatable && defeatedBosses.includes(item.bossId)) {
        return false;
      }
    }
    return true;
  });

  type RenderSpriteItem =
    | { type: 'hero'; ySort: number }
    | { type: 'entity'; ySort: number; entity: RpgInteractable };

  const queue: RenderSpriteItem[] = [
    { type: 'hero', ySort: heroY },
    ...visibleEntities.map((entity) => ({
      type: 'entity' as const,
      ySort: entity.y,
      entity,
    })),
  ];
  queue.sort((a, b) => a.ySort - b.ySort);

  for (const entry of queue) {
    if (entry.type === 'hero') {
      if (extra?.drivingCar) {
        drawDrivingCarSprite(
          ctx,
          extra.drivingCar.x * TILE_SIZE - camX,
          extra.drivingCar.y * TILE_SIZE - camY,
          extra.drivingCar.dir,
          extra.drivingCar.color
        );
      } else {
        drawHeroSprite(ctx, heroPxX - camX, heroPxY - camY, facing, walkPhase, isMoving);
      }
    } else {
      const e = entry.entity;
      drawInteractableSprite(ctx, e, e.x * TILE_SIZE - camX, e.y * TILE_SIZE - camY, timeMs);
    }
  }

  if (extra?.polizeiCar?.active) {
    drawPolizeiCruiser(
      ctx,
      extra.polizeiCar.x * TILE_SIZE - camX,
      extra.polizeiCar.y * TILE_SIZE - camY,
      timeMs
    );
  }

  // OneShot dynamic lighting, shadows & snow/dust motes
  drawOneShotAtmosphere(ctx, map, camX, camY, heroX, heroY, timeMs, timeOfDay);

  if (extra?.rocketAnim?.active) {
    drawRocketLaunchEffect(
      ctx,
      extra.rocketAnim.startX * TILE_SIZE - camX + 12,
      extra.rocketAnim.startY * TILE_SIZE - camY + 8,
      extra.rocketAnim.targetX * TILE_SIZE - camX + 12,
      extra.rocketAnim.targetY * TILE_SIZE - camY + 12,
      extra.rocketAnim.progress,
      timeMs
    );
  }
}

// ============================================================================
// CRISP PIXEL MINIMAP RENDERER
// ============================================================================
export function drawRpgMinimapToCanvas(
  canvas: HTMLCanvasElement,
  map: RpgMapDefinition,
  heroX: number,
  heroY: number,
  defeatedBosses: RpgBossId[]
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const cell = Math.max(
    4,
    Math.floor(Math.min(canvas.width / map.width, canvas.height / map.height))
  );
  const offX = Math.floor((canvas.width - map.width * cell) / 2);
  const offY = Math.floor((canvas.height - map.height * cell) / 2);

  ctx.fillStyle = '#05070e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let gy = 0; gy < map.height; gy++) {
    const row = map.grid[gy] ?? '';
    for (let gx = 0; gx < map.width; gx++) {
      const ch = row[gx] ?? '#';
      const tile = CHAR_TO_TILE[ch] ?? 'floor';
      const inDark =
        Boolean(map.darkZone) &&
        gx >= map.darkZone!.x1 &&
        gx <= map.darkZone!.x2 &&
        gy >= map.darkZone!.y1 &&
        gy <= map.darkZone!.y2;

      let color = '#243047';
      if (tile === 'wall' || tile === 'dark_wall' || tile === 'brick') color = '#334155';
      else if (tile === 'house' || tile === 'green_house' || tile === 'kebab_facade') color = '#166534';
      else if (tile === 'kebab_sign' || tile === 'kebab_spit') color = '#b91c1c';
      else if (tile === 'tree' || tile === 'xmas_tree') color = '#15803d';
      else if (tile === 'snow') color = '#cbd5e1';
      else if (tile === 'cobble' || tile === 'road') color = '#475569';
      else if (tile === 'rail') color = '#64748b';
      else if (tile === 'water' || tile === 'fountain') color = '#0284c7';
      else if (tile === 'carpet' || tile === 'dark_carpet') color = inDark ? '#4c1d95' : '#9a3412';
      else if (inDark) color = '#1e1b4b';
      else if (SOLID_TILES.has(tile)) color = '#4b5563';
      else color = '#1e293b';

      ctx.fillStyle = color;
      ctx.fillRect(offX + gx * cell, offY + gy * cell, cell, cell);
    }
  }

  // Portals (cyan)
  for (const portal of map.portals) {
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(offX + portal.x * cell + 1, offY + portal.y * cell + 1, Math.max(2, cell - 2), Math.max(2, cell - 2));
  }

  // NPCs, shops, bosses
  for (const item of map.interactables) {
    if (item.bossId) {
      const spec = RPG_BOSSES[item.bossId];
      if (!spec.isRepeatable && defeatedBosses.includes(item.bossId)) continue;
      ctx.fillStyle = '#f43f5e';
    } else if (item.kind === 'shop') {
      ctx.fillStyle = '#34d399';
    } else if (item.kind === 'npc') {
      ctx.fillStyle = '#fbbf24';
    } else {
      continue;
    }
    ctx.fillRect(offX + item.x * cell + 1, offY + item.y * cell + 1, Math.max(2, cell - 2), Math.max(2, cell - 2));
  }

  // Hero position marker (bright white outline + emerald core)
  const hx = Math.round(offX + heroX * cell);
  const hy = Math.round(offY + heroY * cell);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(hx - 1, hy - 1, cell + 2, cell + 2);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(hx, hy, cell, cell);
}

// ============================================================================
// 16-BIT BOSS SPRITES & UNDERTALE BATTLE STAGE RENDERER
// ============================================================================
function drawBattleBossSprite(
  ctx: CanvasRenderingContext2D,
  bossId: RpgBossId,
  cx: number,
  cy: number,
  timeMs: number,
  hitFlash: boolean,
  oretmPhase: 1 | 2 | 3
) {
  const floatY = Math.round(Math.sin(timeMs / 260) * 3);
  const shakeX = hitFlash ? Math.round(Math.sin(timeMs * 0.4) * 5) : 0;
  const x = cx - 32 + shakeX;
  const y = cy - 32 + floatY;

  if (bossId === 'oretm_final') {
    const wingCol =
      oretmPhase === 3 ? '#f43f5e' : oretmPhase === 2 ? '#a855f7' : '#38bdf8';
    const spread = Math.round(Math.sin(timeMs / 190) * 3);
    outlinedRect(ctx, x - 12 - spread, y + 18, 12, 28, wingCol, '#000000');
    outlinedRect(ctx, x - 18 - spread, y + 24, 6, 16, '#facc15', '#000000');
    outlinedRect(ctx, x + 64 + spread, y + 18, 12, 28, wingCol, '#000000');
    outlinedRect(ctx, x + 76 + spread, y + 24, 6, 16, '#facc15', '#000000');

    outlinedRect(ctx, x + 14, y + 2, 8, 10, '#facc15', '#000000');
    outlinedRect(ctx, x + 28, y + 0, 8, 12, '#facc15', '#000000');
    outlinedRect(ctx, x + 42, y + 2, 8, 10, '#facc15', '#000000');
    outlinedRect(ctx, x + 14, y + 10, 36, 6, '#eab308', '#000000');

    outlinedRect(ctx, x + 10, y + 16, 44, 42, hitFlash ? '#ffffff' : '#1e293b', '#000000');
    px(ctx, x + 14, y + 20, 36, 34, hitFlash ? '#cbd5e1' : '#090d16');
    const eyeCol = oretmPhase === 3 ? '#fb7185' : '#ef4444';
    px(ctx, x + 18, y + 26, 10, 8, eyeCol);
    px(ctx, x + 21, y + 28, 4, 4, '#fef08a');
    px(ctx, x + 36, y + 26, 10, 8, eyeCol);
    px(ctx, x + 39, y + 28, 4, 4, '#fef08a');
    px(ctx, x + 20, y + 42, 24, 5, '#38bdf8');
    px(ctx, x + 24, y + 43, 16, 3, '#facc15');
    return;
  }

  if (bossId === 'office_chief') {
    outlinedRect(ctx, x + 18, y + 4, 28, 12, '#475569', '#000000');
    outlinedRect(ctx, x + 18, y + 14, 28, 22, hitFlash ? '#ffffff' : '#fde68a', '#000000');
    px(ctx, x + 21, y + 19, 8, 3, '#09090b');
    px(ctx, x + 35, y + 19, 8, 3, '#09090b');
    px(ctx, x + 23, y + 23, 5, 4, '#09090b');
    px(ctx, x + 36, y + 23, 5, 4, '#09090b');
    px(ctx, x + 26, y + 31, 12, 2, '#92400e');
    outlinedRect(ctx, x + 10, y + 36, 44, 24, '#1e293b', '#000000');
    px(ctx, x + 29, y + 36, 6, 18, '#ef4444');
    outlinedRect(ctx, x + 48, y + 28, 14, 10, '#dc2626', '#000000');
    px(ctx, x + 52, y + 22, 6, 6, '#92400e');
    return;
  }

  if (bossId === 'overheated_server') {
    const heat = Math.floor(timeMs / 120) % 2 === 0;
    outlinedRect(ctx, x + 12, y + 4, 40, 56, hitFlash ? '#ffffff' : '#334155', '#000000');
    px(ctx, x + 16, y + 8, 32, 22, '#090d16');
    px(ctx, x + 18, y + 12, 28, 4, heat ? '#f43f5e' : '#fb923c');
    px(ctx, x + 18, y + 19, 20, 4, '#facc15');
    px(ctx, x + 16, y + 34, 32, 20, '#1e293b');
    px(ctx, x + 20, y + 38, 8, 8, heat ? '#38bdf8' : '#f43f5e');
    px(ctx, x + 36, y + 38, 8, 8, heat ? '#f43f5e' : '#38bdf8');
    return;
  }

  if (bossId === 'obermarkt_warden') {
    outlinedRect(ctx, x + 16, y + 4, 32, 10, '#0d9488', '#000000');
    px(ctx, x + 14, y + 12, 36, 4, '#09090b');
    px(ctx, x + 28, y + 6, 8, 4, '#facc15');
    outlinedRect(ctx, x + 18, y + 16, 28, 20, hitFlash ? '#ffffff' : '#fed7aa', '#000000');
    px(ctx, x + 22, y + 21, 5, 4, '#09090b');
    px(ctx, x + 37, y + 21, 5, 4, '#09090b');
    px(ctx, x + 22, y + 29, 20, 3, '#475569');
    outlinedRect(ctx, x + 10, y + 36, 44, 24, '#134e4a', '#000000');
    px(ctx, x + 46, y + 40, 12, 8, '#fef08a');
    return;
  }

  if (bossId === 'boss_zhenya') {
    drawZhenyaSpriteRect(ctx, cx - 23 + shakeX, cy - 30 + floatY, 46, 62, hitFlash);
    return;
  }

  outlinedRect(ctx, x + 14, y + 12, 36, 36, hitFlash ? '#ffffff' : '#7e22ce', '#000000');
  px(ctx, x + 20, y + 20, 24, 16, '#090d16');
  px(ctx, x + 26, y + 24, 12, 8, '#e879f9');
  outlinedRect(ctx, x + 6, y + 22, 8, 16, '#a855f7', '#000000');
  outlinedRect(ctx, x + 50, y + 22, 8, 16, '#a855f7', '#000000');
}

function drawProjectile(
  ctx: CanvasRenderingContext2D,
  b: BattleProjectile,
  timeMs: number
) {
  const bx = BATTLE_BOX.x + b.x;
  const by = BATTLE_BOX.y + b.y;

  switch (b.kind) {
    case 'report': {
      outlinedRect(ctx, bx - 7, by - 9, 14, 18, '#f8fafc', '#0f172a');
      px(ctx, bx - 4, by - 5, 8, 2, '#94a3b8');
      px(ctx, bx - 4, by - 1, 7, 2, '#ef4444');
      px(ctx, bx - 4, by + 3, 8, 2, '#94a3b8');
      break;
    }
    case 'stapler': {
      outlinedRect(ctx, bx - 8, by - 4, 16, 8, '#cbd5e1', '#09090b');
      px(ctx, bx - 6, by - 2, 12, 3, '#ef4444');
      break;
    }
    case 'stamp': {
      outlinedRect(ctx, bx - 12, by - 7, 24, 14, '#dc2626', '#000000');
      px(ctx, bx - 9, by - 4, 18, 8, '#fecaca');
      px(ctx, bx - 6, by - 2, 12, 4, '#dc2626');
      break;
    }
    case 'laser_warn': {
      const blink = Math.floor(timeMs / 90) % 2 === 0;
      const col = blink ? 'rgba(244, 63, 94, 0.75)' : 'rgba(250, 204, 21, 0.7)';
      if (b.horizontal) {
        px(ctx, BATTLE_BOX.x + 2, by - 1, BATTLE_BOX.w - 4, 2, col);
      } else {
        px(ctx, bx - 1, BATTLE_BOX.y + 2, 2, BATTLE_BOX.h - 4, col);
      }
      break;
    }
    case 'laser_beam': {
      if (b.horizontal) {
        px(ctx, BATTLE_BOX.x + 2, by - 7, BATTLE_BOX.w - 4, 14, '#f43f5e');
        px(ctx, BATTLE_BOX.x + 2, by - 4, BATTLE_BOX.w - 4, 8, '#fef08a');
        px(ctx, BATTLE_BOX.x + 2, by - 2, BATTLE_BOX.w - 4, 4, '#ffffff');
      } else {
        px(ctx, bx - 7, BATTLE_BOX.y + 2, 14, BATTLE_BOX.h - 4, '#f43f5e');
        px(ctx, bx - 4, BATTLE_BOX.y + 2, 8, BATTLE_BOX.h - 4, '#fef08a');
        px(ctx, bx - 2, BATTLE_BOX.y + 2, 4, BATTLE_BOX.h - 4, '#ffffff');
      }
      break;
    }
    case 'spark': {
      outlinedRect(ctx, bx - 5, by - 5, 10, 10, '#facc15', '#09090b');
      px(ctx, bx - 2, by - 2, 4, 4, '#ffffff');
      break;
    }
    case 'packet': {
      outlinedRect(ctx, bx - 7, by - 7, 14, 14, '#38bdf8', '#09090b');
      px(ctx, bx - 4, by - 2, 8, 4, '#e0f2fe');
      break;
    }
    case 'ticket': {
      outlinedRect(ctx, bx - 8, by - 5, 16, 10, '#fef08a', '#09090b');
      px(ctx, bx - 5, by - 2, 10, 2, '#dc2626');
      px(ctx, bx - 5, by + 1, 6, 2, '#0f172a');
      break;
    }
    case 'rail_warn': {
      const warnFlash = Math.floor(timeMs / 100) % 2 === 0;
      px(
        ctx,
        BATTLE_BOX.x + 2,
        by - 9,
        BATTLE_BOX.w - 4,
        18,
        warnFlash ? 'rgba(239, 68, 68, 0.34)' : 'rgba(245, 158, 11, 0.25)'
      );
      px(ctx, BATTLE_BOX.x + 2, by - 1, BATTLE_BOX.w - 4, 2, '#f59e0b');
      break;
    }
    case 'tram': {
      outlinedRect(ctx, bx - 24, by - 10, 48, 20, '#0d9488', '#000000');
      px(ctx, bx - 20, by - 7, 40, 6, '#facc15');
      for (let wIdx = 0; wIdx < 4; wIdx++) {
        px(ctx, bx - 18 + wIdx * 10, by - 5, 7, 5, '#bae6fd');
      }
      px(ctx, bx - 22, by + 2, 44, 4, '#f8fafc');
      break;
    }
    case 'neon_wave': {
      outlinedRect(ctx, bx - 9, by - 4, 18, 8, '#a855f7', '#000000');
      px(ctx, bx - 6, by - 2, 12, 4, '#38bdf8');
      break;
    }
    case 'heal_spark': {
      outlinedRect(ctx, bx - 5, by - 5, 10, 10, '#22c55e', '#000000');
      px(ctx, bx - 1, by - 3, 2, 6, '#ffffff');
      px(ctx, bx - 3, by - 1, 6, 2, '#ffffff');
      break;
    }
    case 'sock': {
      outlinedRect(ctx, bx - 5, by - 6, 10, 11, '#111827', '#000000');
      px(ctx, bx - 3, by - 3, 4, 2, '#f8fafc');
      px(ctx, bx - 2, by + 2, 7, 3, '#1e293b');
      break;
    }
    case 'skateboard': {
      outlinedRect(ctx, bx - 11, by - 4, 22, 8, '#f97316', '#000000');
      px(ctx, bx - 8, by - 2, 16, 4, '#facc15');
      px(ctx, bx - 7, by + 3, 3, 2, '#cbd5e1');
      px(ctx, bx + 4, by + 3, 3, 2, '#cbd5e1');
      break;
    }
    case 'neon_orb':
    default: {
      outlinedRect(ctx, bx - 5, by - 5, 10, 10, '#f43f5e', '#000000');
      px(ctx, bx - 2, by - 2, 4, 4, '#fef08a');
      break;
    }
  }
}

export function drawSoulHeart(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  invulnerable: boolean,
  timeMs: number
) {
  if (invulnerable && Math.floor(timeMs / 75) % 2 === 0) {
    return;
  }
  const x = Math.round(BATTLE_BOX.x + hx);
  const y = Math.round(BATTLE_BOX.y + hy);
  const col = invulnerable ? '#fef08a' : '#ef4444';
  px(ctx, x - 5, y - 4, 4, 4, '#000000');
  px(ctx, x + 1, y - 4, 4, 4, '#000000');
  px(ctx, x - 6, y - 3, 12, 5, '#000000');
  px(ctx, x - 4, y + 2, 8, 2, '#000000');
  px(ctx, x - 2, y + 4, 4, 2, '#000000');

  px(ctx, x - 4, y - 3, 3, 3, col);
  px(ctx, x + 1, y - 3, 3, 3, col);
  px(ctx, x - 5, y - 1, 10, 3, col);
  px(ctx, x - 3, y + 2, 6, 2, col);
  px(ctx, x - 1, y + 4, 2, 1, col);
  px(ctx, x - 3, y - 2, 1, 1, '#fecaca');
}

export interface BattleCanvasState {
  bossId: RpgBossId;
  enemyHp: number;
  enemyMaxHp: number;
  phase: string;
  hitFlash: boolean;
  oretmPhase: 1 | 2 | 3;
  heartX: number;
  heartY: number;
  invulnerable: boolean;
  projectiles: BattleProjectile[];
  attackBarPos: number;
  waveRemainingMs: number;
  waveTotalMs: number;
}

export function drawBossBattleScene(
  ctx: CanvasRenderingContext2D,
  state: BattleCanvasState,
  timeMs: number
) {
  ctx.imageSmoothingEnabled = false;
  px(ctx, 0, 0, CANVAS_W, CANVAS_H, '#05060b');

  const gridCol =
    state.bossId === 'oretm_final'
      ? state.oretmPhase === 3
        ? '#3f0f26'
        : state.oretmPhase === 2
        ? '#2e1065'
        : '#0c2438'
      : state.bossId === 'overheated_server'
      ? '#2f0a12'
      : state.bossId === 'obermarkt_warden'
      ? '#0a2926'
      : '#1e1b2e';

  const scroll = Math.floor(timeMs / 80) % 24;
  for (let x = 0; x < CANVAS_W; x += 24) {
    px(ctx, x, 0, 1, 104, gridCol);
  }
  for (let y = scroll; y < 104; y += 24) {
    px(ctx, 0, y, CANVAS_W, 1, gridCol);
  }

  // Subtle OneShot battle stage vignette glow behind boss
  const glowCol =
    state.bossId === 'oretm_final'
      ? 'rgba(139, 92, 246, 0.24)'
      : state.bossId === 'overheated_server'
      ? 'rgba(244, 63, 94, 0.22)'
      : 'rgba(56, 189, 248, 0.16)';
  const g = ctx.createRadialGradient(CANVAS_W / 2, 56, 6, CANVAS_W / 2, 56, 86);
  g.addColorStop(0, glowCol);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 110);

  drawBattleBossSprite(
    ctx,
    state.bossId,
    CANVAS_W / 2,
    56,
    timeMs,
    state.hitFlash,
    state.oretmPhase
  );

  const hpRatio = Math.max(0, Math.min(1, state.enemyHp / Math.max(1, state.enemyMaxHp)));
  outlinedRect(ctx, 92, 6, 200, 10, '#1e293b', '#ffffff');
  if (hpRatio > 0) {
    px(
      ctx,
      94,
      8,
      Math.max(2, Math.round(196 * hpRatio)),
      6,
      state.bossId === 'oretm_final' ? '#facc15' : '#22c55e'
    );
  }

  if (state.phase === 'enemy_turn' && state.waveTotalMs > 0) {
    const tRatio = Math.max(0, Math.min(1, state.waveRemainingMs / state.waveTotalMs));
    outlinedRect(ctx, BATTLE_BOX.x, BATTLE_BOX.y - 8, BATTLE_BOX.w, 4, '#0f172a', '#475569');
    px(
      ctx,
      BATTLE_BOX.x + 1,
      BATTLE_BOX.y - 7,
      Math.round((BATTLE_BOX.w - 2) * tRatio),
      2,
      '#38bdf8'
    );
  }

  px(ctx, BATTLE_BOX.x - 3, BATTLE_BOX.y - 3, BATTLE_BOX.w + 6, BATTLE_BOX.h + 6, '#ffffff');
  px(ctx, BATTLE_BOX.x, BATTLE_BOX.y, BATTLE_BOX.w, BATTLE_BOX.h, '#05070e');

  if (state.phase === 'enemy_turn') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(BATTLE_BOX.x, BATTLE_BOX.y, BATTLE_BOX.w, BATTLE_BOX.h);
    ctx.clip();

    for (const proj of state.projectiles) {
      drawProjectile(ctx, proj, timeMs);
    }
    drawSoulHeart(ctx, state.heartX, state.heartY, state.invulnerable, timeMs);
    ctx.restore();
  } else if (state.phase === 'attack_bar') {
    const barX = BATTLE_BOX.x + 20;
    const barY = BATTLE_BOX.y + 32;
    const barW = BATTLE_BOX.w - 40;
    const barH = 56;
    outlinedRect(ctx, barX, barY, barW, barH, '#0f172a', '#475569');
    px(ctx, barX + Math.round(barW * 0.25), barY + 6, Math.round(barW * 0.5), barH - 12, '#1e293b');
    px(ctx, barX + Math.round(barW * 0.42), barY + 4, Math.round(barW * 0.16), barH - 8, '#065f46');
    px(ctx, barX + Math.round(barW * 0.48), barY + 2, Math.round(barW * 0.04), barH - 4, '#facc15');
    const cursorX = barX + Math.round((Math.min(100, Math.max(0, state.attackBarPos)) / 100) * (barW - 6));
    outlinedRect(ctx, cursorX, barY - 4, 6, barH + 8, '#ffffff', '#000000');
  }

  if (state.bossId === 'oretm_final' && state.oretmPhase >= 2) {
    const intensity = state.oretmPhase === 3 ? 4 : 2;
    const tick = Math.floor(timeMs / 95);
    for (let gIdx = 0; gIdx < intensity; gIdx++) {
      if ((tick + gIdx * 3) % 5 === 0) {
        const sliceY = ((tick * 47 + gIdx * 59) % (CANVAS_H - 12)) + 2;
        const sliceW = 40 + ((tick * 31 + gIdx * 19) % 120);
        const sliceX = (tick * 67 + gIdx * 83) % (CANVAS_W - sliceW);
        ctx.fillStyle = gIdx % 2 === 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(244, 63, 94, 0.26)';
        ctx.fillRect(sliceX, sliceY, sliceW, 3);
      }
    }
  }
}

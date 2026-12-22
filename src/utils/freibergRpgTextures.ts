// Modular texture & sprite config registry for ORETM: Freiberg Quest
// Designed for effortless drop-in custom PNG/spritesheet overrides with crisp pixel rendering.

import type { RpgSpriteVariant, RpgTileKind } from './freibergRpgData';

export interface RpgCustomTileTextureSpec {
  tile: RpgTileKind;
  src: string;
  /** Native pixel dimensions per tile (default 24x24 or 48x48) */
  width?: number;
  height?: number;
  /** Whether to draw base ground underneath transparent parts */
  transparent?: boolean;
}

export interface RpgCustomSpriteTextureSpec {
  variant: RpgSpriteVariant;
  src: string;
  /** Optional sprite sheet frame rect */
  sx?: number;
  sy?: number;
  sw?: number;
  sh?: number;
  /** Target draw size in 24px world coordinates (default 24x28) */
  drawW?: number;
  drawH?: number;
  offsetY?: number;
}

export interface RpgTexturePackConfig {
  id: string;
  name: string;
  tiles?: Partial<Record<RpgTileKind, RpgCustomTileTextureSpec>>;
  sprites?: Partial<Record<RpgSpriteVariant, RpgCustomSpriteTextureSpec>>;
}

interface CachedTextureEntry {
  src: string;
  img: HTMLImageElement;
  loaded: boolean;
  errored: boolean;
}

const tileTextureRegistry = new Map<RpgTileKind, RpgCustomTileTextureSpec>();
const spriteTextureRegistry = new Map<RpgSpriteVariant, RpgCustomSpriteTextureSpec>();
const imageCache = new Map<string, CachedTextureEntry>();

function getOrLoadTextureImage(src: string): HTMLImageElement | null {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return null;
  let entry = imageCache.get(src);
  if (!entry) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    entry = { src, img, loaded: false, errored: false };
    img.onload = () => {
      if (entry) entry.loaded = true;
    };
    img.onerror = () => {
      if (entry) entry.errored = true;
    };
    img.src = src;
    imageCache.set(src, entry);
  }
  if (entry.errored) return null;
  if (entry.loaded || (entry.img.complete && entry.img.naturalWidth > 0)) {
    entry.loaded = true;
    return entry.img;
  }
  return null;
}

export function registerRpgTileTexture(spec: RpgCustomTileTextureSpec): void {
  tileTextureRegistry.set(spec.tile, spec);
  getOrLoadTextureImage(spec.src);
}

export function registerRpgSpriteTexture(spec: RpgCustomSpriteTextureSpec): void {
  spriteTextureRegistry.set(spec.variant, spec);
  getOrLoadTextureImage(spec.src);
}

export function registerRpgTexturePack(pack: RpgTexturePackConfig): void {
  if (pack.tiles) {
    for (const key of Object.keys(pack.tiles) as RpgTileKind[]) {
      const spec = pack.tiles[key];
      if (spec) registerRpgTileTexture(spec);
    }
  }
  if (pack.sprites) {
    for (const key of Object.keys(pack.sprites) as RpgSpriteVariant[]) {
      const spec = pack.sprites[key];
      if (spec) registerRpgSpriteTexture(spec);
    }
  }
}

export function clearRpgCustomTextures(): void {
  tileTextureRegistry.clear();
  spriteTextureRegistry.clear();
}

export function getRegisteredRpgTextureStats(): {
  tiles: number;
  sprites: number;
} {
  return {
    tiles: tileTextureRegistry.size,
    sprites: spriteTextureRegistry.size,
  };
}

export function drawCustomTileTexture(
  ctx: CanvasRenderingContext2D,
  kind: RpgTileKind,
  pxX: number,
  pxY: number,
  tileSize: number
): boolean {
  const spec = tileTextureRegistry.get(kind);
  if (!spec) return false;
  const img = getOrLoadTextureImage(spec.src);
  if (!img) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    img,
    0,
    0,
    spec.width ?? img.naturalWidth,
    spec.height ?? img.naturalHeight,
    pxX,
    pxY,
    tileSize,
    tileSize
  );
  ctx.restore();
  return true;
}

export function drawCustomSpriteTexture(
  ctx: CanvasRenderingContext2D,
  variant: RpgSpriteVariant | undefined,
  pxX: number,
  pxY: number
): boolean {
  if (!variant) return false;
  const spec = spriteTextureRegistry.get(variant);
  if (!spec) return false;
  const img = getOrLoadTextureImage(spec.src);
  if (!img) return false;

  const drawW = spec.drawW ?? 24;
  const drawH = spec.drawH ?? 28;
  const offsetY = spec.offsetY ?? -6;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // Crisp soft ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(pxX + 12, pxY + 21, 7.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.drawImage(
    img,
    spec.sx ?? 0,
    spec.sy ?? 0,
    spec.sw ?? img.naturalWidth,
    spec.sh ?? img.naturalHeight,
    Math.round(pxX + (24 - drawW) / 2),
    Math.round(pxY + offsetY),
    drawW,
    drawH
  );
  ctx.restore();
  return true;
}

/**
 * Draws crisp 2.5D ambient occlusion shadows on walkable floor tiles immediately
 * below solid walls, roofs, houses, and elevated props at native 48x48 HD resolution.
 */
export function drawTile25dElevationShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tileSize48: number,
  northIsWallOrHouse: boolean,
  westIsWallOrHouse: boolean
): void {
  if (northIsWallOrHouse) {
    const grad = ctx.createLinearGradient(x, y, x, y + 14);
    grad.addColorStop(0, 'rgba(3, 6, 16, 0.42)');
    grad.addColorStop(0.55, 'rgba(3, 6, 16, 0.16)');
    grad.addColorStop(1, 'rgba(3, 6, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, tileSize48, 14);
    // Crisp 1px top contact seam
    ctx.fillStyle = 'rgba(2, 4, 12, 0.48)';
    ctx.fillRect(x, y, tileSize48, 1);
  }
  if (westIsWallOrHouse) {
    const wGrad = ctx.createLinearGradient(x, y, x + 8, y);
    wGrad.addColorStop(0, 'rgba(3, 6, 16, 0.24)');
    wGrad.addColorStop(1, 'rgba(3, 6, 16, 0)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(x, y, 8, tileSize48);
  }
}

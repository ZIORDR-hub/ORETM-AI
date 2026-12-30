import { useId } from 'react';
import type { LogoShapeOption } from '../types/chat';

interface OretmLogoProps {
  className?: string;
  size?: number;
  withBadgeBackground?: boolean;
  shape?: LogoShapeOption;
}

/**
 * Generates an Android 13/14 Material You 9-petal scalloped flower path
 * centered at (128, 128) within a 256x256 viewBox using smooth quadratic Bezier splines.
 */
function buildNinePetalFlowerPath(): string {
  const cx = 128;
  const cy = 128;
  const steps = 54;
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const phase = theta + Math.PI / 2;
    const r = 109 + 13 * Math.cos(9 * phase) - 2.4 * Math.cos(18 * phase);
    pts.push({
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
    });
  }

  const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  });

  const start = mid(pts[steps - 1], pts[0]);
  const parts: string[] = [`M ${start.x.toFixed(2)} ${start.y.toFixed(2)}`];

  for (let i = 0; i < steps; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % steps];
    const m = mid(curr, next);
    parts.push(`Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${m.x.toFixed(2)} ${m.y.toFixed(2)}`);
  }

  parts.push('Z');
  return parts.join(' ');
}

const MATERIAL_YOU_FLOWER_PATH_9 = buildNinePetalFlowerPath();

// Crisp 8-pointed blue star centered at (128, 128)
const STAR_OUTER_PATH =
  'M128.00 48.60 L139.48 100.28 L176.08 79.92 L155.72 116.52 L207.40 128.00 L155.72 139.48 L176.08 176.08 L139.48 155.72 L128.00 207.40 L116.52 155.72 L79.92 176.08 L100.28 139.48 L48.60 128.00 L100.28 116.52 L79.92 79.92 L116.52 100.28 Z';
const STAR_FACET_PATH =
  'M128.00 66.00 L136.40 107.70 L163.00 93.00 L148.30 119.60 L190.00 128.00 L148.30 136.40 L163.00 163.00 L136.40 148.30 L128.00 190.00 L119.60 148.30 L93.00 163.00 L107.70 136.40 L66.00 128.00 L107.70 119.60 L93.00 93.00 L119.60 107.70 Z';
const STAR_CORE_PATH =
  'M128.00 96.00 L135.40 120.60 L160.00 128.00 L135.40 135.40 L128.00 160.00 L120.60 135.40 L96.00 128.00 L120.60 120.60 Z';

/**
 * Main ORETM AI brand emblem: 8-pointed royal-to-azure blue star
 * on a soft sky-blue (#B5DCFF) rounded badge or Material You 9-petal flower container.
 */
export function OretmLogo({
  className = '',
  size = 32,
  withBadgeBackground = false,
  shape,
}: OretmLogoProps) {
  const uid = useId().replace(/:/g, '');

  const bgId = `oretm-star-bg-${uid}`;
  const flowerBgId = `oretm-star-flower-${uid}`;
  const starMainId = `oretm-star-main-${uid}`;
  const starFacetId = `oretm-star-facet-${uid}`;
  const starCoreId = `oretm-star-core-${uid}`;
  const shadowId = `oretm-star-drop-${uid}`;

  const isExplicitStandard = shape === 'standard';
  const isExplicitFlower = shape === 'flower';

  const emblemScale = !withBadgeBackground && !isExplicitFlower ? 1.18 : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4E3FF" />
          <stop offset="55%" stopColor="#B5DCFF" />
          <stop offset="100%" stopColor="#9ED0FF" />
        </linearGradient>

        <linearGradient id={flowerBgId} x1="24" y1="18" x2="232" y2="238" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--m3-logo-flower-start, #CBE6FF)" />
          <stop offset="100%" stopColor="var(--m3-logo-flower-end, #B5DCFF)" />
        </linearGradient>

        <linearGradient id={starMainId} x1="48" y1="48" x2="208" y2="208" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3BA4FF" />
          <stop offset="52%" stopColor="#1772F5" />
          <stop offset="100%" stopColor="#0744C8" />
        </linearGradient>

        <linearGradient id={starFacetId} x1="128" y1="48" x2="128" y2="208" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7CD0FF" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#2286FA" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#052E96" stopOpacity="0.38" />
        </linearGradient>

        <linearGradient id={starCoreId} x1="100" y1="96" x2="156" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDF2FF" />
          <stop offset="55%" stopColor="#6DBEFF" />
          <stop offset="100%" stopColor="#1D7AF7" />
        </linearGradient>

        <filter id={shadowId} x="-16%" y="-16%" width="132%" height="136%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0B47B8" floodOpacity="0.26" />
        </filter>
      </defs>

      {/* Standard Rounded Square Container */}
      {withBadgeBackground && !isExplicitFlower && (
        <rect
          x="0"
          y="0"
          width="256"
          height="256"
          rx="58"
          fill={`url(#${bgId})`}
          className={isExplicitStandard ? undefined : 'oretm-auto-standard'}
        />
      )}

      {/* Material You 9-Petal Scalloped Flower Container */}
      {!isExplicitStandard && (
        <path
          d={MATERIAL_YOU_FLOWER_PATH_9}
          fill={`url(#${flowerBgId})`}
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="2.5"
          className={isExplicitFlower ? undefined : 'oretm-auto-flower'}
        />
      )}

      {/* 8-Pointed Blue Star Emblem */}
      <g
        filter={`url(#${shadowId})`}
        transform={
          emblemScale !== 1
            ? `translate(128 128) scale(${emblemScale}) translate(-128 -128)`
            : isExplicitFlower
            ? 'translate(128 128) scale(0.92) translate(-128 -128)'
            : undefined
        }
        className={
          !isExplicitStandard && !isExplicitFlower ? 'oretm-emblem-group' : undefined
        }
      >
        <path
          d={STAR_OUTER_PATH}
          fill={`url(#${starMainId})`}
          stroke="#0D55D6"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d={STAR_FACET_PATH} fill={`url(#${starFacetId})`} />
        <path d={STAR_CORE_PATH} fill={`url(#${starCoreId})`} fillOpacity="0.92" />
      </g>
    </svg>
  );
}

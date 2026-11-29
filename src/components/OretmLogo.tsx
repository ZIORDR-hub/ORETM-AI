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
  const steps = 54; // 6 segments per petal * 9 petals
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

/**
 * Pure SVG recreation of the ORETM AI 3D isometric chat icon:
 * extruded cobalt-azure speech bubble behind a frosted matte-white front bubble.
 * Supports Standard (rounded square) and Android 13/14 Material You 9-petal Flower containers.
 */
export function OretmLogo({
  className = '',
  size = 32,
  withBadgeBackground = false,
  shape,
}: OretmLogoProps) {
  const uid = useId().replace(/:/g, '');

  const bgId = `oretm-bg-${uid}`;
  const flowerBgId = `oretm-flower-${uid}`;
  const blueSideId = `oretm-blue-side-${uid}`;
  const blueFaceId = `oretm-blue-face-${uid}`;
  const blueTailId = `oretm-blue-tail-${uid}`;
  const whiteRimId = `oretm-white-rim-${uid}`;
  const whiteFaceId = `oretm-white-face-${uid}`;
  const shadowId = `oretm-drop-${uid}`;

  const isExplicitStandard = shape === 'standard';
  const isExplicitFlower = shape === 'flower';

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
        <linearGradient id={bgId} x1="20" y1="16" x2="236" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6AA8FA" />
          <stop offset="100%" stopColor="#5D9DF5" />
        </linearGradient>

        <linearGradient id={flowerBgId} x1="24" y1="18" x2="232" y2="238" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--m3-logo-flower-start, #C9DFFF)" />
          <stop offset="100%" stopColor="var(--m3-logo-flower-end, #9EC5FF)" />
        </linearGradient>

        <linearGradient id={blueSideId} x1="66" y1="62" x2="112" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5CB3FF" />
          <stop offset="45%" stopColor="#1B7BFF" />
          <stop offset="100%" stopColor="#0044EA" />
        </linearGradient>

        <linearGradient id={blueFaceId} x1="158" y1="68" x2="86" y2="178" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E82FF" />
          <stop offset="55%" stopColor="#0E64F2" />
          <stop offset="100%" stopColor="#0447DB" />
        </linearGradient>

        <linearGradient id={blueTailId} x1="92" y1="166" x2="124" y2="202" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0048EC" />
          <stop offset="100%" stopColor="#126EFF" />
        </linearGradient>

        <linearGradient id={whiteRimId} x1="108" y1="88" x2="172" y2="176" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#E6F0FF" />
          <stop offset="100%" stopColor="#C4DBFE" />
        </linearGradient>

        <linearGradient id={whiteFaceId} x1="178" y1="90" x2="118" y2="174" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#EDF4FF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#D3E4FF" stopOpacity="0.92" />
        </linearGradient>

        <filter id={shadowId} x="-18%" y="-18%" width="142%" height="145%">
          <feDropShadow dx="-4" dy="8" stdDeviation="7" floodColor="#002D9C" floodOpacity="0.34" />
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
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="2.5"
          className={isExplicitFlower ? undefined : 'oretm-auto-flower'}
        />
      )}

      {/* Isometric 3D Speech Bubble Group */}
      <g
        transform={
          isExplicitFlower
            ? 'translate(128 128) scale(0.82) translate(-128 -128)'
            : undefined
        }
        className={
          !isExplicitStandard && !isExplicitFlower ? 'oretm-emblem-group' : undefined
        }
      >
        {/* Back Speech Tail (3D depth + side) */}
        <path
          d="M86 164 L86 184 C86 190 90 194 96 196 L112 203 C117 205 123 203 127 198 L142 180 L110 162 Z"
          fill={`url(#${blueTailId})`}
        />

        {/* Back Extruded 3D Blue Body (Top & Left Bevel) */}
        <path
          d="M62 114 C62 96 71 83 84 76 L124 55 C135 49 147 50 156 56 L172 67 L170 144 L108 181 L81 174 C69 169 62 157 62 141 Z"
          fill={`url(#${blueSideId})`}
        />

        {/* Blue Bubble Front Face */}
        <path
          d="M85 113 C85 98 94 87 107 81 L147 64 C162 58 178 68 178 85 L178 126 C178 140 169 152 156 158 L115 177 C99 184 85 173 85 156 Z"
          fill={`url(#${blueFaceId})`}
        />

        {/* Subtle Inner Specular Highlight on Top Edge of Blue Bubble */}
        <path
          d="M89 80 L127 59 C136 54 146 54 155 59"
          stroke="#89CAFF"
          strokeOpacity="0.55"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Front Frosted White Cloud/Bubble (3D Extruded Side + Matte Face) */}
        <g filter={`url(#${shadowId})`}>
          {/* Frosted 3D Side/Bottom Edge */}
          <path
            d="M104 128 C104 114 112 103 124 98 L161 81 C170 77 180 78 187 83 L194 88 L192 152 L134 182 L117 177 C109 173 104 164 104 153 Z"
            fill={`url(#${whiteRimId})`}
          />

          {/* Frosted Matte Front Face */}
          <path
            d="M116 130 C116 116 124 106 137 100 L174 84 C188 78 202 87 202 103 L202 136 C202 149 194 160 181 166 L144 183 C129 190 116 180 116 164 Z"
            fill={`url(#${whiteFaceId})`}
            stroke="#FFFFFF"
            strokeOpacity="0.85"
            strokeWidth="2.2"
          />

          {/* Soft Frosted Inner Glow */}
          <path
            d="M126 117 C131 110 138 106 146 102 L175 90 C183 87 190 90 193 96"
            stroke="#FFFFFF"
            strokeOpacity="0.9"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}

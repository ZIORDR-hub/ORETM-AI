import React, { useEffect, useRef, useState } from 'react';
import {
  playBrokenCubeBounceSfx,
  playBrokenGlitchAlarmSfx,
  playBrokenSystemRepairSfx,
} from '../utils/brokenEasterEggAudio';

type BrokenPhase = 'glitch' | 'shattered' | 'reassembling';

interface PhysicsCube {
  id: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  mass: number;
  fillColor: string;
  sideColor: string;
  bottomColor: string;
  borderColor: string;
  textColor: string;
  label: string;
  kind: 'card' | 'button' | 'icon' | 'input' | 'badge';
  radius: number;
  startReassembleX: number;
  startReassembleY: number;
  startReassembleAngle: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface BrokenSystemOverlayProps {
  isOpen: boolean;
  soundEnabled?: boolean;
  onShatteredChange?: (shattered: boolean) => void;
  onComplete: () => void;
}

const GLITCH_DURATION_MS = 950;
const SHATTER_AUTO_REPAIR_SEC = 8;
const REASSEMBLE_DURATION_MS = 920;

function parseRgbString(raw: string): [number, number, number, number] | null {
  const m = raw.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i
  );
  if (!m) return null;
  return [
    Number(m[1]),
    Number(m[2]),
    Number(m[3]),
    m[4] !== undefined ? Number(m[4]) : 1,
  ];
}

function shadeRgb(
  r: number,
  g: number,
  b: number,
  factor: number
): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

function extractFirstHexOrRgb(bgImage: string): [number, number, number] | null {
  const rgbMatch = bgImage.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i
  );
  if (rgbMatch) {
    return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
  }
  const hexMatch = bgImage.match(/#([0-9a-f]{6})/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  return null;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function captureUiCubes(vw: number, vh: number): PhysicsCube[] {
  const root =
    document.querySelector('[data-app-shell="true"]') ?? document.body;
  const isDark = document.documentElement.classList.contains('dark');
  const candidates = Array.from(
    root.querySelectorAll(
      'button, input, textarea, h1, h2, h3, [role="tab"], section, svg, img, span'
    )
  );

  const selectedRects: Array<{
    cx: number;
    cy: number;
    w: number;
    h: number;
    fillRgb: [number, number, number];
    borderColor: string;
    textColor: string;
    label: string;
    kind: PhysicsCube['kind'];
    radius: number;
    priority: number;
  }> = [];

  for (const el of candidates) {
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) continue;
    if (el.closest('[data-broken-overlay="true"]')) continue;

    const rect = el.getBoundingClientRect();
    if (
      rect.width < 18 ||
      rect.height < 16 ||
      rect.bottom < 8 ||
      rect.top > vh - 8 ||
      rect.right < 8 ||
      rect.left > vw - 8
    ) {
      continue;
    }

    // Skip full-page containers
    if (rect.width > vw * 0.86 && rect.height > vh * 0.55) continue;
    if (rect.width > 340 && rect.height > 260) continue;

    const style = window.getComputedStyle(el);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      parseFloat(style.opacity || '1') < 0.12
    ) {
      continue;
    }

    const tag = el.tagName.toLowerCase();
    const isInteractive =
      tag === 'button' ||
      tag === 'input' ||
      tag === 'textarea' ||
      el.getAttribute('role') === 'tab';
    const isMedia = tag === 'svg' || tag === 'img';
    const isHeading = tag === 'h1' || tag === 'h2' || tag === 'h3';

    let rawText = '';
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      rawText = el.value || el.placeholder || 'INPUT';
    } else if (el instanceof HTMLElement) {
      rawText =
        el.innerText?.replace(/\s+/g, ' ').trim() ||
        el.getAttribute('aria-label') ||
        '';
    } else {
      rawText = el.getAttribute('aria-label') || '';
    }

    const parsedBg = parseRgbString(style.backgroundColor || '');
    const gradientRgb = extractFirstHexOrRgb(style.backgroundImage || '');
    const hasVisibleBg =
      (parsedBg && parsedBg[3] > 0.12) || gradientRgb !== null;

    if (!isInteractive && !isMedia && !isHeading && !hasVisibleBg) {
      continue;
    }

    // Clamp dimensions so every element becomes a crisp physical block or cube
    const clampedW = Math.max(26, Math.min(156, rect.width));
    const clampedH = Math.max(24, Math.min(92, rect.height));
    const cx = Math.max(
      clampedW / 2 + 6,
      Math.min(vw - clampedW / 2 - 6, rect.left + rect.width / 2)
    );
    const cy = Math.max(
      clampedH / 2 + 6,
      Math.min(vh - clampedH / 2 - 6, rect.top + rect.height / 2)
    );

    // Avoid crowding exact duplicates
    const tooClose = selectedRects.some(
      (other) =>
        Math.hypot(other.cx - cx, other.cy - cy) <
        Math.min(other.w, clampedW) * 0.48
    );
    if (tooClose) continue;

    let fillRgb: [number, number, number];
    if (gradientRgb) {
      fillRgb = gradientRgb;
    } else if (parsedBg && parsedBg[3] > 0.15) {
      fillRgb = [parsedBg[0], parsedBg[1], parsedBg[2]];
    } else if (isMedia) {
      const accentPalette: Array<[number, number, number]> = [
        [99, 102, 241],
        [236, 72, 153],
        [245, 158, 11],
        [16, 185, 129],
        [59, 130, 246],
      ];
      fillRgb = accentPalette[selectedRects.length % accentPalette.length];
    } else {
      fillRgb = isDark ? [35, 38, 52] : [236, 240, 250];
    }

    const parsedText = parseRgbString(style.color || '');
    const lum = (fillRgb[0] * 299 + fillRgb[1] * 587 + fillRgb[2] * 114) / 1000;
    const textColor =
      parsedText && parsedText[3] > 0.35 && Math.abs(lum - 128) > 20
        ? `rgb(${Math.round(parsedText[0])}, ${Math.round(parsedText[1])}, ${Math.round(parsedText[2])})`
        : lum > 145
          ? '#111318'
          : '#F8FAFC';

    const borderColor =
      lum > 145 ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.24)';

    const kind: PhysicsCube['kind'] =
      tag === 'input' || tag === 'textarea'
        ? 'input'
        : isMedia
          ? 'icon'
          : isInteractive
            ? 'button'
            : tag === 'section'
              ? 'card'
              : 'badge';

    const priority =
      (isInteractive ? 5 : 0) +
      (isHeading ? 4 : 0) +
      (isMedia ? 3 : 0) +
      (hasVisibleBg ? 2 : 0);

    selectedRects.push({
      cx,
      cy,
      w: clampedW,
      h: clampedH,
      fillRgb,
      borderColor,
      textColor,
      label: rawText.slice(0, 16),
      kind,
      radius: Math.min(14, clampedW * 0.22, clampedH * 0.24),
      priority,
    });

    if (selectedRects.length >= 64) break;
  }

  // Sort by priority and ensure at least 40 cubes so it looks dramatic on any screen
  selectedRects.sort((a, b) => b.priority - a.priority);
  const baseCubes = selectedRects.slice(0, 56);

  const fallbackPalette: Array<{
    rgb: [number, number, number];
    label: string;
    text: string;
  }> = [
    { rgb: [239, 68, 68], label: 'ERR_SYS', text: '#FFFFFF' },
    { rgb: [99, 102, 241], label: 'ORETM', text: '#FFFFFF' },
    { rgb: [245, 158, 11], label: 'CUBE_3D', text: '#111318' },
    { rgb: [16, 185, 129], label: 'KERNEL', text: '#FFFFFF' },
    { rgb: [236, 72, 153], label: '/broken', text: '#FFFFFF' },
    { rgb: [59, 130, 246], label: 'UI_BLK', text: '#FFFFFF' },
    { rgb: [35, 38, 52], label: 'NODE', text: '#E2E8F0' },
  ];

  while (baseCubes.length < 40) {
    const idx = baseCubes.length;
    const preset = fallbackPalette[idx % fallbackPalette.length];
    const size = 34 + (idx % 4) * 10;
    const cols = Math.max(4, Math.floor((vw - 60) / 68));
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = Math.min(
      vw - size,
      Math.max(size, 42 + col * ((vw - 84) / Math.max(1, cols - 1)))
    );
    const cy = Math.min(
      vh * 0.72,
      Math.max(76, 84 + row * 66 + (idx % 2) * 14)
    );

    baseCubes.push({
      cx,
      cy,
      w: size + (idx % 2 === 0 ? 14 : 0),
      h: size,
      fillRgb: preset.rgb,
      borderColor: 'rgba(255,255,255,0.28)',
      textColor: preset.text,
      label: preset.label,
      kind: idx % 3 === 0 ? 'icon' : 'badge',
      radius: 10,
      priority: 1,
    });
  }

  return baseCubes.map((item, idx) => {
    const [r, g, b] = item.fillRgb;
    const depth = Math.max(9, Math.min(18, Math.round(Math.min(item.w, item.h) * 0.28)));
    return {
      id: idx,
      originX: item.cx,
      originY: item.cy,
      x: item.cx,
      y: item.cy,
      w: item.w,
      h: item.h,
      depth,
      vx: (Math.random() - 0.5) * 260,
      vy: -60 - Math.random() * 190,
      angle: 0,
      angVel: (Math.random() - 0.5) * 5.2,
      mass: Math.max(1, (item.w * item.h) / 2200),
      fillColor: `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`,
      sideColor: shadeRgb(r, g, b, 0.68),
      bottomColor: shadeRgb(r, g, b, 0.46),
      borderColor: item.borderColor,
      textColor: item.textColor,
      label: item.label,
      kind: item.kind,
      radius: item.radius,
      startReassembleX: item.cx,
      startReassembleY: item.cy,
      startReassembleAngle: 0,
    };
  });
}

function easeOutBack(t: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function normalizeAngle(rad: number): number {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function BrokenSystemOverlay({
  isOpen,
  soundEnabled = true,
  onShatteredChange,
  onComplete,
}: BrokenSystemOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<BrokenPhase>('glitch');
  const [secondsLeft, setSecondsLeft] = useState<number>(SHATTER_AUTO_REPAIR_SEC);

  const phaseRef = useRef<BrokenPhase>('glitch');
  const cubesRef = useRef<PhysicsCube[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const pointerRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    lastTime: number;
  }>({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lastTime: 0,
  });
  const reassembleStartRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  const onShatteredChangeRef = useRef(onShatteredChange);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onShatteredChangeRef.current = onShatteredChange;
  }, [onShatteredChange]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const startReassembly = () => {
    if (phaseRef.current !== 'shattered') return;
    phaseRef.current = 'reassembling';
    setPhase('reassembling');
    reassembleStartRef.current = performance.now();
    for (const c of cubesRef.current) {
      c.startReassembleX = c.x;
      c.startReassembleY = c.y;
      c.startReassembleAngle = normalizeAngle(c.angle);
    }
    playBrokenSystemRepairSfx(soundEnabledRef.current);
  };

  useEffect(() => {
    if (!isOpen) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // 1. Snapshot real visible UI elements before hiding shell
    cubesRef.current = captureUiCubes(vw, vh);
    shockwavesRef.current = [];
    phaseRef.current = 'glitch';
    setPhase('glitch');
    setSecondsLeft(SHATTER_AUTO_REPAIR_SEC);
    onShatteredChangeRef.current?.(false);

    // 2. Play alarming glitch sound immediately
    playBrokenGlitchAlarmSfx(soundEnabledRef.current);

    let rafId = 0;
    let countdownTimer: number | null = null;
    let shatterAtMs = 0;
    let finished = false;

    const glitchTimer = window.setTimeout(() => {
      if (finished) return;
      phaseRef.current = 'shattered';
      setPhase('shattered');
      shatterAtMs = performance.now();
      onShatteredChangeRef.current?.(true);

      countdownTimer = window.setInterval(() => {
        if (phaseRef.current !== 'shattered') return;
        const elapsed = performance.now() - shatterAtMs;
        const rem = Math.max(
          0,
          Math.ceil((SHATTER_AUTO_REPAIR_SEC * 1000 - elapsed) / 1000)
        );
        setSecondsLeft(rem);
        if (elapsed >= SHATTER_AUTO_REPAIR_SEC * 1000) {
          startReassembly();
        }
      }, 150);
    }, GLITCH_DURATION_MS);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phaseRef.current === 'shattered') {
        e.preventDefault();
        startReassembly();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Physics + 3D/2.5D Render loop
    let lastTs = performance.now();
    const GRAVITY = 1620;

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const curVw = window.innerWidth;
        const curVh = window.innerHeight;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const targetW = Math.floor(curVw * dpr);
        const targetH = Math.floor(curVh * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, curVw, curVh);

          const curPhase = phaseRef.current;

          if (curPhase === 'shattered' || curPhase === 'reassembling') {
            // Cyber-void background while app shell is shattered
            const bgAlpha =
              curPhase === 'reassembling'
                ? Math.max(
                    0,
                    1 -
                      Math.max(
                        0,
                        (now - reassembleStartRef.current) /
                          REASSEMBLE_DURATION_MS -
                          0.35
                      ) /
                        0.65
                  )
                : 1;

            if (bgAlpha > 0.01) {
              ctx.save();
              ctx.globalAlpha = bgAlpha;
              const grad = ctx.createRadialGradient(
                curVw * 0.5,
                curVh * 0.35,
                40,
                curVw * 0.5,
                curVh * 0.5,
                Math.max(curVw, curVh) * 0.85
              );
              grad.addColorStop(0, '#141827');
              grad.addColorStop(1, '#07090F');
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, curVw, curVh);

              // Subtle blueprint cyber grid
              ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
              ctx.lineWidth = 1;
              const gridStep = 44;
              ctx.beginPath();
              for (let gx = 0; gx < curVw; gx += gridStep) {
                ctx.moveTo(gx, 0);
                ctx.lineTo(gx, curVh);
              }
              for (let gy = 0; gy < curVh; gy += gridStep) {
                ctx.moveTo(0, gy);
                ctx.lineTo(curVw, gy);
              }
              ctx.stroke();
              ctx.restore();
            }

            const cubes = cubesRef.current;

            if (curPhase === 'shattered') {
              // Step 1: Integrate velocities + gravity + pointer forces
              const ptr = pointerRef.current;
              for (const c of cubes) {
                c.vy += GRAVITY * dt;

                // Continuous cursor/touch push & lift
                if (ptr.active) {
                  const dx = c.x - ptr.x;
                  const dy = c.y - ptr.y;
                  const dist = Math.hypot(dx, dy);
                  const pushRadius = 78 + Math.min(c.w, c.h) * 0.35;
                  if (dist < pushRadius && dist > 0.001) {
                    const strength = 1 - dist / pushRadius;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    c.vx +=
                      (nx * 920 * strength + ptr.vx * 0.42 * strength) * dt * 6;
                    c.vy +=
                      (ny * 860 * strength -
                        340 * strength +
                        ptr.vy * 0.42 * strength) *
                      dt *
                      6;
                    c.angVel += (nx * 4.5 - ny * 2.5) * strength * dt * 6;
                  }
                }

                // Air drag
                c.vx *= Math.pow(0.985, dt * 60);
                c.angVel *= Math.pow(0.985, dt * 60);

                c.x += c.vx * dt;
                c.y += c.vy * dt;
                c.angle += c.angVel * dt;
              }

              // Step 2: Cube-to-cube collisions (2 iterations for firm stacking/bouncing)
              for (let iter = 0; iter < 2; iter++) {
                for (let i = 0; i < cubes.length; i++) {
                  const a = cubes[i];
                  const ra =
                    Math.min(a.w, a.h) * 0.4 + Math.max(a.w, a.h) * 0.16;
                  for (let j = i + 1; j < cubes.length; j++) {
                    const b = cubes[j];
                    const rb =
                      Math.min(b.w, b.h) * 0.4 + Math.max(b.w, b.h) * 0.16;
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const minDist = ra + rb;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < minDist * minDist) {
                      const dist = Math.sqrt(distSq) || 0.01;
                      const nx = dx / dist;
                      const ny = dy / dist;
                      const overlap = minDist - dist;

                      const totalMass = a.mass + b.mass;
                      const ratioA = b.mass / totalMass;
                      const ratioB = a.mass / totalMass;

                      a.x -= nx * overlap * ratioA;
                      a.y -= ny * overlap * ratioA;
                      b.x += nx * overlap * ratioB;
                      b.y += ny * overlap * ratioB;

                      if (iter === 0) {
                        const rvx = b.vx - a.vx;
                        const rvy = b.vy - a.vy;
                        const velAlongNormal = rvx * nx + rvy * ny;

                        if (velAlongNormal < 0) {
                          const restitution = 0.7;
                          const impulse =
                            (-(1 + restitution) * velAlongNormal) /
                            (1 / a.mass + 1 / b.mass);

                          const ix = impulse * nx;
                          const iy = impulse * ny;
                          a.vx -= ix / a.mass;
                          a.vy -= iy / a.mass;
                          b.vx += ix / b.mass;
                          b.vy += iy / b.mass;

                          // Spin on glancing hit
                          const tangentVel = -rvx * ny + rvy * nx;
                          a.angVel += tangentVel * 0.008;
                          b.angVel -= tangentVel * 0.008;

                          if (Math.abs(velAlongNormal) > 220) {
                            playBrokenCubeBounceSfx(
                              Math.abs(velAlongNormal),
                              soundEnabledRef.current
                            );
                          }
                        }
                      }
                    }
                  }
                }
              }

              // Step 3: Viewport wall & floor boundaries
              for (const c of cubes) {
                const cos = Math.abs(Math.cos(c.angle));
                const sin = Math.abs(Math.sin(c.angle));
                const halfW = (c.w * cos + c.h * sin) * 0.5;
                const halfH = (c.w * sin + c.h * cos) * 0.5;

                const minX = halfW + 6;
                const maxX = curVw - halfW - 6;
                const minY = halfH + 6;
                const maxY = curVh - halfH - 8;

                if (c.x < minX) {
                  c.x = minX;
                  if (c.vx < 0) {
                    playBrokenCubeBounceSfx(-c.vx, soundEnabledRef.current);
                    c.vx = -c.vx * 0.68;
                    c.angVel += c.vy * 0.006;
                  }
                } else if (c.x > maxX) {
                  c.x = maxX;
                  if (c.vx > 0) {
                    playBrokenCubeBounceSfx(c.vx, soundEnabledRef.current);
                    c.vx = -c.vx * 0.68;
                    c.angVel -= c.vy * 0.006;
                  }
                }

                if (c.y < minY) {
                  c.y = minY;
                  if (c.vy < 0) {
                    c.vy = -c.vy * 0.62;
                  }
                } else if (c.y > maxY) {
                  c.y = maxY;
                  if (c.vy > 0) {
                    if (c.vy > 190) {
                      playBrokenCubeBounceSfx(c.vy, soundEnabledRef.current);
                    }
                    c.vy = -c.vy * 0.56;
                    if (Math.abs(c.vy) < 42) {
                      c.vy = 0;
                    }
                    c.vx *= 0.92;
                    c.angVel = c.angVel * 0.8 + c.vx * 0.004;
                  }
                }
              }

              // Decay pointer impulse velocity slightly each frame
              ptr.vx *= 0.82;
              ptr.vy *= 0.82;
            } else if (curPhase === 'reassembling') {
              const rawT = Math.min(
                1,
                (now - reassembleStartRef.current) / REASSEMBLE_DURATION_MS
              );
              const eased = easeOutBack(rawT);

              if (rawT >= 0.55) {
                onShatteredChangeRef.current?.(false);
              }

              for (const c of cubes) {
                c.x = c.startReassembleX + (c.originX - c.startReassembleX) * eased;
                c.y = c.startReassembleY + (c.originY - c.startReassembleY) * eased;
                c.angle = c.startReassembleAngle * (1 - Math.min(1, rawT * 1.15));
              }

              if (rawT >= 1 && !finished) {
                finished = true;
                onShatteredChangeRef.current?.(false);
                onCompleteRef.current();
                return;
              }
            }

            // Step 4: Render 2.5D / 3D extruded cubes
            const reassembleAlpha =
              curPhase === 'reassembling'
                ? Math.max(
                    0,
                    1 -
                      Math.max(
                        0,
                        (now - reassembleStartRef.current) /
                          REASSEMBLE_DURATION_MS -
                          0.68
                      ) /
                        0.32
                  )
                : 1;

            for (const c of cubes) {
              ctx.save();
              ctx.globalAlpha = reassembleAlpha;

              // Pseudo-3D perspective extrusion vector
              const perspX = Math.max(
                -14,
                Math.min(14, ((c.x - curVw * 0.5) / (curVw * 0.5)) * 10)
              );
              const perspY = Math.max(
                4,
                Math.min(18, c.depth * 0.72 + ((c.y - curVh * 0.5) / curVh) * 6)
              );

              // Draw 3D extruded back block first
              ctx.save();
              ctx.translate(c.x + perspX, c.y + perspY);
              ctx.rotate(c.angle);
              roundRectPath(ctx, -c.w / 2, -c.h / 2, c.w, c.h, c.radius);
              ctx.fillStyle = c.bottomColor;
              ctx.fill();
              ctx.restore();

              // Draw mid-bevel extrusion step for smoother 3D cube depth
              ctx.save();
              ctx.translate(c.x + perspX * 0.5, c.y + perspY * 0.5);
              ctx.rotate(c.angle);
              roundRectPath(ctx, -c.w / 2, -c.h / 2, c.w, c.h, c.radius);
              ctx.fillStyle = c.sideColor;
              ctx.fill();
              ctx.restore();

              // Draw main front cube face
              ctx.save();
              ctx.translate(c.x, c.y);
              ctx.rotate(c.angle);

              ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
              ctx.shadowBlur = 12;
              ctx.shadowOffsetY = 5;

              roundRectPath(ctx, -c.w / 2, -c.h / 2, c.w, c.h, c.radius);
              ctx.fillStyle = c.fillColor;
              ctx.fill();

              ctx.shadowColor = 'transparent';
              ctx.lineWidth = 1.25;
              ctx.strokeStyle = c.borderColor;
              ctx.stroke();

              // Crisp top specular highlight line
              ctx.beginPath();
              ctx.moveTo(-c.w / 2 + c.radius, -c.h / 2 + 1.5);
              ctx.lineTo(c.w / 2 - c.radius, -c.h / 2 + 1.5);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
              ctx.lineWidth = 1;
              ctx.stroke();

              // Content preview inside cube
              ctx.fillStyle = c.textColor;
              if (c.kind === 'icon' && !c.label) {
                // Draw stylized pixel cube emblem
                ctx.fillRect(-5, -5, 10, 10);
              } else if (c.label) {
                const fontSize = Math.max(
                  9.5,
                  Math.min(13, Math.floor(c.h * 0.34))
                );
                ctx.font = `700 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(c.label, 0, 0.5, Math.max(18, c.w - 12));
              }

              ctx.restore();
              ctx.restore();
            }

            // Step 5: Render interactive shockwave rings
            const nextRings: ShockwaveRing[] = [];
            for (const ring of shockwavesRef.current) {
              ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 11);
              ring.alpha -= dt * 2.4;
              if (ring.alpha > 0.02) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
                ctx.strokeStyle = ring.color;
                ctx.globalAlpha = Math.max(0, ring.alpha);
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.restore();
                nextRings.push(ring);
              }
            }
            shockwavesRef.current = nextRings;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      finished = true;
      window.clearTimeout(glitchTimer);
      if (countdownTimer !== null) window.clearInterval(countdownTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      onShatteredChangeRef.current?.(false);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const updatePointer = (clientX: number, clientY: number, burst = false) => {
    const now = performance.now();
    const prev = pointerRef.current;
    const dtMs = Math.max(8, now - (prev.lastTime || now));
    const vx = prev.active ? ((clientX - prev.x) / dtMs) * 1000 : 0;
    const vy = prev.active ? ((clientY - prev.y) / dtMs) * 1000 : 0;

    pointerRef.current = {
      active: true,
      x: clientX,
      y: clientY,
      vx: Math.max(-1800, Math.min(1800, vx)),
      vy: Math.max(-1800, Math.min(1800, vy)),
      lastTime: now,
    };

    if (burst && phaseRef.current === 'shattered') {
      shockwavesRef.current.push({
        x: clientX,
        y: clientY,
        radius: 12,
        maxRadius: 155,
        alpha: 0.85,
        color: '#38BDF8',
      });

      const burstRadius = 185;
      let hitAny = false;
      for (const c of cubesRef.current) {
        const dx = c.x - clientX;
        const dy = c.y - clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < burstRadius) {
          hitAny = true;
          const factor = 1 - dist / burstRadius;
          const nx = dist > 1 ? dx / dist : Math.random() - 0.5;
          c.vx += nx * (520 + 420 * factor);
          c.vy -= 540 + 480 * factor;
          c.angVel += (nx >= 0 ? 1 : -1) * (4 + 6 * factor);
        }
      }
      if (hitAny) {
        playBrokenCubeBounceSfx(520, soundEnabledRef.current);
      }
    }
  };

  return (
    <div
      data-broken-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-label="Сбой системы /broken"
      className="fixed inset-0 z-[240] select-none overflow-hidden"
    >
      {/* Phase 1: 1-second Red Glitch Flash */}
      {phase === 'glitch' && (
        <div className="fixed inset-0 pointer-events-auto flex items-center justify-center bg-red-600/45 backdrop-blur-[1.5px] animate-pulse">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[18%] h-12 bg-red-500/45 -skew-x-12 translate-x-2 mix-blend-screen"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[54%] h-8 bg-rose-400/40 skew-x-12 -translate-x-3 mix-blend-screen"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[20%] h-14 bg-red-700/50 -translate-x-1"
          />
          <div className="relative z-10 px-6 py-4 rounded-2xl bg-black/80 border-2 border-red-400 shadow-[0_0_45px_rgba(239,68,68,0.85)] text-center space-y-1">
            <div className="text-[11px] font-mono font-bold tracking-[0.22em] text-red-400 uppercase">
              ERR_CORE_INTEGRITY // 0x00BROKEN
            </div>
            <div className="font-mono text-lg sm:text-2xl font-black text-white tracking-wider">
              CRITICAL UI FAILURE
            </div>
          </div>
        </div>
      )}

      {/* Phase 2 & 3: Interactive 2.5D/3D Physics Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          updatePointer(e.clientX, e.clientY, true);
        }}
        onPointerMove={(e) => {
          updatePointer(e.clientX, e.clientY, false);
        }}
        onPointerUp={() => {
          pointerRef.current.active = false;
        }}
        onPointerCancel={() => {
          pointerRef.current.active = false;
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) updatePointer(t.clientX, t.clientY, true);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updatePointer(t.clientX, t.clientY, false);
        }}
        onTouchEnd={() => {
          pointerRef.current.active = false;
        }}
        className={`fixed inset-0 w-full h-full touch-none ${
          phase === 'glitch' ? 'pointer-events-none' : 'pointer-events-auto cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* Floating Repair Button + Countdown */}
      {phase === 'shattered' && (
        <div className="fixed top-[max(0.9rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[250] flex flex-col items-center gap-2 pointer-events-none w-[calc(100%-2rem)] max-w-sm">
          <button
            type="button"
            onClick={startReassembly}
            className="pointer-events-auto min-h-[48px] px-5 py-2.5 rounded-full bg-white text-[#111318] hover:bg-slate-100 border-2 border-indigo-400/70 shadow-[0_10px_32px_rgba(0,0,0,0.55)] font-bold text-sm inline-flex items-center gap-2.5 active:scale-[0.96] transition-transform"
          >
            <span>🔧 Починить систему</span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-mono font-extrabold tabular-nums">
              {secondsLeft}с
            </span>
          </button>
          <div className="px-3 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-[11px] font-medium text-slate-200 text-center">
            Расталкивайте и подбрасывайте кубы курсором или пальцем
          </div>
        </div>
      )}
    </div>
  );
}

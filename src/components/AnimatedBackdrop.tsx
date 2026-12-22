import { useEffect, useRef } from 'react';
import type { AnimatedBgId } from '../types/chat';

export interface AnimatedBackgroundMeta {
  id: AnimatedBgId;
  name: string;
  subtitle: string;
  badge: string;
  gradientCss: string;
  previewAccent: string;
  priceTokens: number;
  priceOretmiki: number;
  priceEur: number;
}

export const ANIMATED_BACKGROUNDS: AnimatedBackgroundMeta[] = [
  {
    id: 'aurora-live',
    name: 'Северное сияние',
    subtitle: 'Переливающиеся ленты авроры и мягкое дыхание света',
    badge: 'Live Glass',
    gradientCss:
      'radial-gradient(640px circle at 18% 20%, rgba(16, 185, 129, 0.24), transparent 62%), radial-gradient(680px circle at 82% 76%, rgba(56, 189, 248, 0.22), transparent 60%)',
    previewAccent: '#10b981',
    priceTokens: 55,
    priceOretmiki: 2,
    priceEur: 2.49,
  },
  {
    id: 'oneshot-rain',
    name: 'Дождь OneShot',
    subtitle: 'Неоновые капли за стеклом и сиреневое свечение фосфора',
    badge: 'OneShot',
    gradientCss:
      'radial-gradient(580px circle at 24% 18%, rgba(139, 92, 246, 0.24), transparent 60%), radial-gradient(620px circle at 80% 82%, rgba(59, 130, 246, 0.20), transparent 62%)',
    previewAccent: '#8b5cf6',
    priceTokens: 70,
    priceOretmiki: 3,
    priceEur: 3.29,
  },
  {
    id: 'hyperos-liquid',
    name: 'Жидкое стекло HyperOS 4',
    subtitle: 'Радужные преломления и стеклянные орбы iOS 26 / HyperOS',
    badge: 'iOS 26',
    gradientCss:
      'radial-gradient(620px circle at 20% 25%, rgba(56, 189, 248, 0.22), transparent 60%), radial-gradient(600px circle at 78% 74%, rgba(236, 72, 153, 0.18), transparent 60%)',
    previewAccent: '#38bdf8',
    priceTokens: 95,
    priceOretmiki: 4,
    priceEur: 4.49,
  },
  {
    id: 'space-particles',
    name: 'Космос и частицы',
    subtitle: 'Плавный дрейф звёздной пыли и глубокий звёздный параллакс',
    badge: 'Cosmos',
    gradientCss:
      'radial-gradient(660px circle at 76% 18%, rgba(99, 102, 241, 0.22), transparent 62%), radial-gradient(560px circle at 22% 84%, rgba(14, 165, 233, 0.18), transparent 60%)',
    previewAccent: '#6366f1',
    priceTokens: 115,
    priceOretmiki: 4,
    priceEur: 5.29,
  },
  {
    id: 'freiberg-snow',
    name: 'Ночной снег Фрайберга',
    subtitle: 'Тёплые огни фонарей и тихий зимний снегопад Саксонии',
    badge: 'RPG Vibe',
    gradientCss:
      'radial-gradient(580px circle at 22% 20%, rgba(245, 158, 11, 0.18), transparent 58%), radial-gradient(640px circle at 80% 78%, rgba(56, 189, 248, 0.18), transparent 60%)',
    previewAccent: '#f59e0b',
    priceTokens: 125,
    priceOretmiki: 5,
    priceEur: 5.79,
  },
  {
    id: 'cyber-grid-live',
    name: 'Неоновая матрица ZIORDR',
    subtitle: 'Пульсирующий кибер-горизонт и скользящие импульсы данных',
    badge: 'ZIORDR Lab',
    gradientCss:
      'radial-gradient(600px circle at 20% 22%, rgba(217, 70, 239, 0.20), transparent 60%), radial-gradient(620px circle at 82% 80%, rgba(34, 211, 238, 0.20), transparent 60%)',
    previewAccent: '#22d3ee',
    priceTokens: 145,
    priceOretmiki: 6,
    priceEur: 6.49,
  },
  {
    id: 'new-year-snow',
    name: 'Новогодний снегопад',
    subtitle: 'Хрустальные снежинки и тёплые огни праздничных гирлянд',
    badge: 'New Year',
    gradientCss:
      'radial-gradient(620px circle at 18% 20%, rgba(16, 185, 129, 0.20), transparent 60%), radial-gradient(640px circle at 84% 26%, rgba(245, 158, 11, 0.18), transparent 58%), radial-gradient(580px circle at 50% 84%, rgba(225, 29, 72, 0.14), transparent 60%)',
    previewAccent: '#10b981',
    priceTokens: 90,
    priceOretmiki: 3,
    priceEur: 3.99,
  },
  {
    id: 'season1-neon-grid',
    name: 'Неон Сезона 1',
    subtitle: 'Эксклюзивная золотисто-неоновая перспектива финала 30 уровня Battle Pass',
    badge: 'Season 1 Finale',
    gradientCss:
      'radial-gradient(660px circle at 22% 18%, rgba(245, 158, 11, 0.24), transparent 60%), radial-gradient(640px circle at 78% 76%, rgba(236, 72, 153, 0.22), transparent 60%), radial-gradient(520px circle at 50% 50%, rgba(34, 211, 238, 0.14), transparent 62%)',
    previewAccent: '#f59e0b',
    priceTokens: 0,
    priceOretmiki: 0,
    priceEur: 0,
  },
  {
    id: 'gemini-mesh',
    name: 'Волны Gemini Mesh',
    subtitle: 'Плавные интеллектуальные ауры синего, аметистового и кораллового света',
    badge: 'Gemini 2.5',
    gradientCss:
      'radial-gradient(640px circle at 18% 22%, rgba(66, 133, 244, 0.24), transparent 60%), radial-gradient(620px circle at 82% 76%, rgba(155, 114, 203, 0.22), transparent 60%), radial-gradient(540px circle at 52% 48%, rgba(217, 101, 112, 0.14), transparent 64%)',
    previewAccent: '#4285F4',
    priceTokens: 120,
    priceOretmiki: 4,
    priceEur: 5.29,
  },
  {
    id: 'cyberpunk-synth-rain',
    name: 'Синтвейв-Дождь 2099',
    subtitle: 'Маджента-циановый ливень ночного мегаполиса будущего',
    badge: 'Synthwave',
    gradientCss:
      'radial-gradient(620px circle at 22% 18%, rgba(236, 72, 153, 0.22), transparent 60%), radial-gradient(640px circle at 80% 80%, rgba(34, 211, 238, 0.20), transparent 60%)',
    previewAccent: '#EC4899',
    priceTokens: 135,
    priceOretmiki: 5,
    priceEur: 5.99,
  },
  {
    id: 'golden-stardust',
    name: 'Золотая Звёздная Пыль',
    subtitle: 'Мерцающие янтарные искры, поднимающиеся сквозь ночное небо',
    badge: 'Prestige Gold',
    gradientCss:
      'radial-gradient(620px circle at 24% 20%, rgba(245, 158, 11, 0.22), transparent 60%), radial-gradient(640px circle at 78% 78%, rgba(250, 204, 21, 0.16), transparent 60%)',
    previewAccent: '#F59E0B',
    priceTokens: 160,
    priceOretmiki: 6,
    priceEur: 7.29,
  },
  {
    id: 'emerald-pulse',
    name: 'Изумрудный Пульс',
    subtitle: 'Чистые волны бирюзово-изумрудной энергии с мягким свечением',
    badge: 'Emerald Flow',
    gradientCss:
      'radial-gradient(620px circle at 20% 24%, rgba(16, 185, 129, 0.22), transparent 60%), radial-gradient(620px circle at 80% 76%, rgba(6, 182, 212, 0.18), transparent 60%)',
    previewAccent: '#10B981',
    priceTokens: 95,
    priceOretmiki: 3,
    priceEur: 4.29,
  },
];

interface AnimatedBackdropProps {
  id: AnimatedBgId;
  className?: string;
  opacity?: number;
  paused?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  hue: number;
  phase: number;
}

export function AnimatedBackdrop({
  id,
  className = '',
  opacity = 1,
  paused = false,
}: AnimatedBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta =
    ANIMATED_BACKGROUNDS.find((item) => item.id === id) ?? ANIMATED_BACKGROUNDS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || prefersReduced) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const parent = canvas.parentElement;
      width = Math.max(240, parent?.clientWidth || window.innerWidth);
      height = Math.max(160, parent?.clientHeight || window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count =
      id === 'oneshot-rain' || id === 'cyberpunk-synth-rain'
        ? 44
        : id === 'freiberg-snow' || id === 'new-year-snow' || id === 'golden-stardust'
        ? 46
        : id === 'space-particles'
        ? 44
        : 18;

    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        id === 'oneshot-rain' || id === 'cyberpunk-synth-rain'
          ? -0.5
          : id === 'freiberg-snow' || id === 'new-year-snow'
          ? (Math.random() - 0.5) * 0.45
          : id === 'golden-stardust'
          ? (Math.random() - 0.5) * 0.25
          : (Math.random() - 0.5) * 0.35,
      vy:
        id === 'oneshot-rain' || id === 'cyberpunk-synth-rain'
          ? 4.4 + Math.random() * 2.8
          : id === 'freiberg-snow' || id === 'new-year-snow'
          ? 0.65 + Math.random() * 0.9
          : id === 'golden-stardust'
          ? -(0.45 + Math.random() * 0.75)
          : (Math.random() - 0.5) * 0.3,
      r:
        id === 'hyperos-liquid' ||
        id === 'aurora-live' ||
        id === 'gemini-mesh' ||
        id === 'emerald-pulse'
          ? 45 + (idx % 5) * 28
          : 1.2 + Math.random() * 2.4,
      alpha: 0.25 + Math.random() * 0.45,
      hue: idx % 2 === 0 ? 195 : 272,
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!document.hidden) {
        t += dt;
        ctx.clearRect(0, 0, width, height);

        if (id === 'aurora-live') {
          for (let i = 0; i < 3; i += 1) {
            const cx = width * (0.25 + i * 0.26) + Math.sin(t * 0.45 + i) * 70;
            const cy = height * (0.28 + i * 0.2) + Math.cos(t * 0.35 + i) * 48;
            const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
            const col =
              i === 0
                ? 'rgba(16, 185, 129, 0.19)'
                : i === 1
                ? 'rgba(56, 189, 248, 0.18)'
                : 'rgba(139, 92, 246, 0.14)';
            grad.addColorStop(0, col);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, 240, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'hyperos-liquid') {
          for (let i = 0; i < 4; i += 1) {
            const p = particles[i];
            p.x += Math.sin(t * 0.4 + p.phase) * 0.55;
            p.y += Math.cos(t * 0.32 + p.phase) * 0.45;
            const radius = 140 + i * 28;
            const grad = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, radius);
            const color =
              i % 2 === 0
                ? 'rgba(56, 189, 248, 0.20)'
                : 'rgba(236, 72, 153, 0.15)';
            grad.addColorStop(0, color);
            grad.addColorStop(0.65, 'rgba(99, 102, 241, 0.08)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'oneshot-rain') {
          ctx.lineWidth = 1.25;
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            if (p.x < -10) p.x = width + 10;
            ctx.strokeStyle =
              p.hue > 230
                ? `rgba(167, 139, 250, ${p.alpha * 0.65})`
                : `rgba(56, 189, 248, ${p.alpha * 0.55})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 2.2, p.y - 12);
            ctx.stroke();
          }
        } else if (id === 'freiberg-snow' || id === 'new-year-snow') {
          for (let idx = 0; idx < particles.length; idx += 1) {
            const p = particles[idx];
            p.x += Math.sin(t * 1.1 + p.phase) * 0.45 + p.vx;
            p.y += p.vy;
            if (p.y > height + 8) {
              p.y = -8;
              p.x = Math.random() * width;
            }
            if (id === 'new-year-snow' && idx % 6 === 0) {
              const twinkle = 0.45 + 0.55 * Math.sin(t * 2.1 + p.phase);
              ctx.fillStyle =
                idx % 12 === 0
                  ? `rgba(251, 191, 36, ${p.alpha * twinkle})`
                  : `rgba(52, 211, 153, ${p.alpha * twinkle})`;
            } else {
              ctx.fillStyle = `rgba(226, 232, 240, ${p.alpha * 0.78})`;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'space-particles') {
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;
            const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + p.phase));
            ctx.fillStyle = `rgba(186, 230, 253, ${p.alpha * twinkle})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'cyber-grid-live') {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.10)';
          ctx.lineWidth = 1;
          const step = 42;
          const offsetY = (t * 18) % step;
          for (let gx = 0; gx < width; gx += step) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, height);
            ctx.stroke();
          }
          for (let gy = offsetY; gy < height; gy += step) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(width, gy);
            ctx.stroke();
          }
          for (let i = 0; i < 8; i += 1) {
            const p = particles[i];
            p.y = (p.y + 1.4) % height;
            ctx.fillStyle = 'rgba(217, 70, 239, 0.45)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'season1-neon-grid') {
          const horizonY = height * 0.56;
          ctx.lineWidth = 1;
          const cols = 10;
          for (let c = -cols; c <= cols; c += 1) {
            const topX = width * 0.5 + c * (width * 0.045);
            const botX = width * 0.5 + c * (width * 0.14);
            ctx.strokeStyle =
              Math.abs(c) % 2 === 0
                ? 'rgba(245, 158, 11, 0.14)'
                : 'rgba(236, 72, 153, 0.12)';
            ctx.beginPath();
            ctx.moveTo(topX, horizonY);
            ctx.lineTo(botX, height);
            ctx.stroke();
          }
          for (let r = 0; r < 8; r += 1) {
            const prog = ((r / 8) + t * 0.18) % 1;
            const y = horizonY + prog * prog * (height - horizonY);
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.06 + prog * 0.16})`;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }
          for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.y -= 0.55 + (i % 3) * 0.25;
            p.x += Math.sin(t * 1.4 + p.phase) * 0.35;
            if (p.y < -12) {
              p.y = height + 12;
              p.x = Math.random() * width;
            }
            const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p.phase));
            ctx.fillStyle =
              i % 3 === 0
                ? `rgba(251, 191, 36, ${0.55 * glow})`
                : i % 3 === 1
                ? `rgba(236, 72, 153, ${0.48 * glow})`
                : `rgba(34, 211, 238, ${0.52 * glow})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.8 + (i % 2), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'gemini-mesh') {
          const orbColors = [
            'rgba(66, 133, 244, 0.20)',
            'rgba(155, 114, 203, 0.18)',
            'rgba(217, 101, 112, 0.15)',
          ];
          for (let i = 0; i < 3; i += 1) {
            const cx = width * (0.24 + i * 0.26) + Math.cos(t * 0.4 + i * 1.3) * 72;
            const cy = height * (0.3 + (i % 2) * 0.34) + Math.sin(t * 0.36 + i) * 52;
            const radius = 210 + i * 35;
            const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, radius);
            grad.addColorStop(0, orbColors[i]);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'cyberpunk-synth-rain') {
          ctx.lineWidth = 1.35;
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            if (p.x < -10) p.x = width + 10;
            ctx.strokeStyle =
              p.hue > 230
                ? `rgba(236, 72, 153, ${p.alpha * 0.72})`
                : `rgba(34, 211, 238, ${p.alpha * 0.65})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 2.5, p.y - 14);
            ctx.stroke();
          }
        } else if (id === 'golden-stardust') {
          for (const p of particles) {
            p.x += Math.sin(t * 1.2 + p.phase) * 0.4 + p.vx;
            p.y += p.vy;
            if (p.y < -10) {
              p.y = height + 10;
              p.x = Math.random() * width;
            }
            const twinkle = 0.45 + 0.55 * Math.sin(t * 2.4 + p.phase);
            ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha * twinkle})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (id === 'emerald-pulse') {
          for (let i = 0; i < 4; i += 1) {
            const cx = width * (0.2 + i * 0.2) + Math.sin(t * 0.35 + i) * 58;
            const cy = height * (0.28 + (i % 2) * 0.35) + Math.cos(t * 0.3 + i) * 44;
            const radius = 165 + Math.sin(t + i) * 24;
            const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius);
            grad.addColorStop(
              0,
              i % 2 === 0 ? 'rgba(16, 185, 129, 0.20)' : 'rgba(6, 182, 212, 0.17)'
            );
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [id, paused]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${className}`}
      style={{
        backgroundImage: meta.gradientCss,
        opacity,
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

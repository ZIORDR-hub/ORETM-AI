import type { CSSProperties } from 'react';

interface ZiordrLogoProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Crisp SVG recreation of the ZIORDR Studio emblem inside a rounded dark frame:
 * geometric Z monogram, broken compass ring with horizontal spikes,
 * top-right sparkle stars, and bottom-left crescent moon + tiny stars.
 */
export function ZiordrLogo({ size = 40, className = '', style }: ZiordrLogoProps) {
  return (
    <span
      style={{ width: size, height: size, ...style }}
      className={`inline-flex items-center justify-center rounded-[22%] bg-[#07080C] border border-white/[0.14] shadow-[0_6px_18px_rgba(0,0,0,0.28)] overflow-hidden shrink-0 select-none ${className}`}
      aria-label="ZIORDR Studio"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        <rect width="100" height="100" fill="#07080C" />

        {/* Left & Right Broken Ring Arcs + Horizontal Compass Spikes */}
        <path
          d="M 33.4 36.2 A 22.8 22.8 0 0 0 33.4 63.8"
          stroke="#FFFFFF"
          strokeWidth="3.9"
          strokeLinecap="butt"
        />
        <path
          d="M 66.6 36.2 A 22.8 22.8 0 0 1 66.6 63.8"
          stroke="#FFFFFF"
          strokeWidth="3.9"
          strokeLinecap="butt"
        />
        {/* Left & Right Compass Needles */}
        <polygon points="27.5,47.5 16.5,50 27.5,52.5" fill="#FFFFFF" />
        <polygon points="72.5,47.5 83.5,50 72.5,52.5" fill="#FFFFFF" />

        {/* Main Z Monogram */}
        {/* Top bar + left inward spur */}
        <path
          d="M 27 29.2 L 73.5 29.2 L 69.2 32.3 L 36.4 32.3 L 46.8 43 L 34.4 32.3 L 27 29.2 Z"
          fill="#FFFFFF"
        />
        {/* Diagonal spine */}
        <polygon points="67.2,30.5 72.8,30.5 33.8,69.5 28.2,69.5" fill="#FFFFFF" />
        {/* Bottom bar + upward inner serif */}
        <path
          d="M 27.2 69.8 L 74.2 69.8 L 62.6 67.4 C 58.6 66.5 57.8 64.8 61.5 59.5 L 55.2 65.4 C 53.3 67.1 51.3 67.8 48.2 67.8 L 32.4 67.8 Z"
          fill="#FFFFFF"
        />

        {/* Top-Right 4-Point Sparkles */}
        <path
          d="M 73.5 16.2 L 74.5 21.8 L 79.4 22.7 L 74.5 23.6 L 73.5 29.2 L 72.5 23.6 L 67.6 22.7 L 72.5 21.8 Z"
          fill="#FFFFFF"
        />
        <path
          d="M 80.2 23.8 L 80.9 27.1 L 84 27.7 L 80.9 28.3 L 80.2 31.6 L 79.5 28.3 L 76.4 27.7 L 79.5 27.1 Z"
          fill="#FFFFFF"
        />

        {/* Bottom-Left Crescent Moon */}
        <path
          d="M 25.4 67.8 A 6 6 0 1 0 26.8 77.9 A 4.8 4.8 0 1 1 25.4 67.8 Z"
          fill="#FFFFFF"
        />
        {/* Bottom-Left Tiny 4-Point Stars */}
        <path
          d="M 28.6 70.6 L 29.1 72.8 L 31.1 73.3 L 29.1 73.8 L 28.6 76 L 28.1 73.8 L 26.1 73.3 L 28.1 72.8 Z"
          fill="#FFFFFF"
        />
        <path
          d="M 31.6 75.8 L 32 77.3 L 33.4 77.7 L 32 78.1 L 31.6 79.6 L 31.2 78.1 L 29.8 77.7 L 31.2 77.3 Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );
}

export function TelegramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21.2 4.4L2.9 11.45C1.65 11.95 1.66 12.65 2.67 12.96L7.37 14.43L18.24 7.57C18.75 7.26 19.22 7.43 18.84 7.77L10.03 15.72L9.7 20.6C10.18 20.6 10.39 20.38 10.66 20.12L12.96 17.88L17.75 21.42C18.63 21.91 19.26 21.66 19.48 20.6L22.62 5.81C22.94 4.52 22.13 4.03 21.2 4.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

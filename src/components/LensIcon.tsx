import React from 'react';

interface LensIconProps {
  className?: string;
  style?: React.CSSProperties;
}

export function LensIcon({ className = 'w-4 h-4', style }: LensIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d="M8.5 3.75H6.5A2.75 2.75 0 0 0 3.75 6.5v2" />
      <path d="M15.5 3.75h2a2.75 2.75 0 0 1 2.75 2.75v2" />
      <path d="M3.75 15.5v2a2.75 2.75 0 0 0 2.75 2.75h2" />
      <circle cx="12" cy="12" r="3.4" />
      <circle cx="17.6" cy="17.6" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

import type { CSSProperties } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  Brain,
  Brush,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Compass,
  Cpu,
  Crown,
  Droplets,
  FileText,
  Film,
  Flame,
  Gamepad2,
  Gem,
  Gift,
  Globe,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Landmark,
  Layers,
  Lock,
  MapPin,
  MessageSquare,
  Mic,
  Moon,
  Music,
  Palette,
  PenTool,
  Pencil,
  Puzzle,
  Rocket,
  ScrollText,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Snowflake,
  Sparkles,
  Star,
  Tag,
  Terminal,
  Trophy,
  User,
  Users,
  Volume2,
  Wallet,
  Wand2,
  XCircle,
  Zap,
} from 'lucide-react';
import type { JarTierId } from '../types/chat';
import type { ChestTierId } from '../utils/winterEventPass';

export const BRAND_ICON_PATHS = {
  token: '/assets/icons/token.png',
  socialCredit: '/assets/icons/social_credit.png',
  frame: '/assets/icons/frame.png',
  title: '/assets/icons/title.png',
  chestBronze: '/assets/icons/chest_bronze.png',
  chestSilver: '/assets/icons/chest_silver.png',
  chestLegendary: '/assets/icons/chest_legendary.png',
  vip: '/assets/icons/vip.png',
  crown: '/assets/icons/crown.png',
  plans: '/assets/icons/plans.png',
} as const;

export interface BrandIconProps {
  size?: number;
  className?: string;
  alt?: string;
  style?: CSSProperties;
}

function BaseBrandIcon({
  src,
  alt = '',
  size,
  className = 'w-5 h-5',
  style,
}: BrandIconProps & { src: string }) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      style={dimensionStyle}
      className={`inline-block object-contain select-none shrink-0 align-middle rounded-xl ${className}`}
    />
  );
}

export function TokenBrandIcon({
  alt = 'Жетон ORETM',
  ...props
}: BrandIconProps) {
  return <BaseBrandIcon src={BRAND_ICON_PATHS.token} alt={alt} {...props} />;
}

export function SocialCreditBrandIcon({
  alt = 'Социальный Кредит',
  ...props
}: BrandIconProps) {
  return (
    <BaseBrandIcon src={BRAND_ICON_PATHS.socialCredit} alt={alt} {...props} />
  );
}

export function FrameBrandIcon({
  alt = 'Рамка аватара',
  ...props
}: BrandIconProps) {
  return <BaseBrandIcon src={BRAND_ICON_PATHS.frame} alt={alt} {...props} />;
}

export function TitleBrandIcon({
  alt = 'Титул профиля',
  ...props
}: BrandIconProps) {
  return <BaseBrandIcon src={BRAND_ICON_PATHS.title} alt={alt} {...props} />;
}

export function VipBrandIcon({
  alt = 'VIP статус',
  ...props
}: BrandIconProps) {
  return <BaseBrandIcon src={BRAND_ICON_PATHS.vip} alt={alt} {...props} />;
}

export function CrownBrandIcon({
  alt = 'Корона профиля',
  ...props
}: BrandIconProps) {
  return <BaseBrandIcon src={BRAND_ICON_PATHS.crown} alt={alt} {...props} />;
}

export function PlansBrandIcon({
  alt = 'Планы',
  ...props
}: BrandIconProps) {
  return <BaseBrandIcon src={BRAND_ICON_PATHS.plans} alt={alt} {...props} />;
}

export function BananaChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Банановый сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      {/* Chest Body */}
      <rect
        x="4"
        y="12"
        width="24"
        height="14"
        rx="4"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="1.6"
      />
      {/* Chest Lid */}
      <path
        d="M4.8 12.2C5.2 7.9 8.6 6 16 6C23.4 6 26.8 7.9 27.2 12.2H4.8Z"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Side Straps */}
      <rect x="8" y="6.8" width="2.6" height="19" rx="1.2" fill="#D97706" />
      <rect x="21.4" y="6.8" width="2.6" height="19" rx="1.2" fill="#D97706" />
      {/* Banana Crescent Crest */}
      <path
        d="M12.8 18.8C14.7 21.4 18.6 20.6 20 17.3C18.5 19.1 15.6 19.3 13.7 17.5C13.3 17.1 12.4 18.1 12.8 18.8Z"
        fill="#FEF9C3"
        stroke="#92400E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Lock Clasp */}
      <rect
        x="13.5"
        y="10.2"
        width="5"
        height="4.4"
        rx="1.4"
        fill="#FEF08A"
        stroke="#92400E"
        strokeWidth="1.4"
      />
    </svg>
  );
}

/**
 * Material 3 Expressive / iOS multi-facet Oretmik crystal emblem
 */
export function OretmikBrandIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Оретмик',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <defs>
        <linearGradient id="oretmikFacetOuter" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id="oretmikFacetInner" x1="8" y1="7" x2="24" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="55%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <polygon
        points="16,2 29.4,11.6 24.4,27.8 7.6,27.8 2.6,11.6"
        fill="url(#oretmikFacetOuter)"
        stroke="#60A5FA"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <polygon
        points="16,5.2 26.2,12.5 22.3,24.8 9.7,24.8 5.8,12.5"
        fill="#1D4ED8"
        fillOpacity="0.65"
      />
      <polygon
        points="16,7.6 23,13 20.4,21.8 11.6,21.8 9,13"
        fill="url(#oretmikFacetInner)"
        fillOpacity="0.34"
        stroke="#A5F3FC"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M16 7.6L16 21.8M9 13L23 13"
        stroke="#E0F2FE"
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />
      <path
        d="M16 10.2L17.9 14.3L22 16L17.9 17.7L16 21.8L14.1 17.7L10 16L14.1 14.3Z"
        fill="#ECFEFF"
      />
    </svg>
  );
}

export function ChineseChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Китайский сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#DC2626" stroke="#991B1B" strokeWidth="1.6" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F59E0B" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F59E0B" />
      <rect x="13" y="10" width="6" height="4.8" rx="1.5" fill="#FDE047" stroke="#92400E" strokeWidth="1.2" />
      {/* Gold star crest */}
      <polygon
        points="16,16.8 17,19 19.3,19.2 17.5,20.7 18.1,23 16,21.7 13.9,23 14.5,20.7 12.7,19.2 15,19"
        fill="#FDE047"
      />
    </svg>
  );
}

export function TurkishChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Турецкий сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#E11D48" stroke="#881337" strokeWidth="1.6" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#F43F5E"
        stroke="#881337"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F8FAFC" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F8FAFC" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FFFFFF" stroke="#9F1239" strokeWidth="1.2" />
      {/* White Crescent & Star */}
      <path
        d="M15.4 16.5C13.8 16.5 12.6 17.7 12.6 19.3C12.6 20.9 13.8 22.1 15.4 22.1C16.1 22.1 16.8 21.8 17.2 21.4C16.5 21.6 15.7 21.5 15.1 21C14.3 20.3 14.3 18.8 15.1 18C15.7 17.4 16.5 17.2 17.2 17.4C16.8 16.8 16.1 16.5 15.4 16.5Z"
        fill="#FFFFFF"
      />
      <polygon points="18.3,18 18.7,18.9 19.6,19 18.9,19.6 19.1,20.5 18.3,20 17.5,20.5 17.7,19.6 17,19 17.9,18.9" fill="#FFFFFF" />
    </svg>
  );
}

export function KazakhChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Казахский сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#0284C7" stroke="#075985" strokeWidth="1.6" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#0EA5E9"
        stroke="#075985"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#FACC15" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#FACC15" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FDE047" stroke="#92400E" strokeWidth="1.2" />
      {/* Golden Sun & Steppe Emblem */}
      <circle cx="16" cy="19.3" r="2.7" fill="#FDE047" />
      <path d="M12.5 22.8C14.2 21.8 17.8 21.8 19.5 22.8" stroke="#FDE047" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function SpanishChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Испанский сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.6" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#DC2626"
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="4.5" y="15.5" width="23" height="4.8" fill="#FACC15" />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F59E0B" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F59E0B" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FEF08A" stroke="#92400E" strokeWidth="1.2" />
      <circle cx="16" cy="18" r="1.6" fill="#B91C1C" />
    </svg>
  );
}

export function ItalianChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Итальянский сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#15803D" stroke="#14532D" strokeWidth="1.6" />
      <rect x="12" y="12" width="8" height="14" fill="#F8FAFC" />
      <rect x="20" y="12" width="8" height="14" rx="3" fill="#DC2626" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#16A34A"
        stroke="#14532D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 6.2H20V12.2H12V6.2Z" fill="#F8FAFC" />
      <path d="M20 6.8C24.5 7.4 26.8 9.2 27.1 12.2H20V6.8Z" fill="#DC2626" />
      <rect x="7.8" y="6.8" width="2.2" height="19" rx="1.1" fill="#FBBF24" />
      <rect x="22" y="6.8" width="2.2" height="19" rx="1.1" fill="#FBBF24" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FDE047" stroke="#92400E" strokeWidth="1.2" />
    </svg>
  );
}

export function PolishChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Польский сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#DC2626" stroke="#881337" strokeWidth="1.6" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#F8FAFC"
        stroke="#881337"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F59E0B" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#F59E0B" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FDE047" stroke="#92400E" strokeWidth="1.2" />
      {/* Baltic Amber & Crown Crest */}
      <polygon points="16,17 18.8,19.8 16,22.6 13.2,19.8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="0.9" />
    </svg>
  );
}

export function GermanChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Немецкий сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
      <rect x="4" y="12" width="24" height="5.5" fill="#DC2626" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#94A3B8" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#94A3B8" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FDE047" stroke="#78350F" strokeWidth="1.2" />
      <circle cx="16" cy="21" r="2.2" fill="#1E293B" />
    </svg>
  );
}

export function GreekChestSvg({
  size,
  className = 'w-8 h-8',
  alt = 'Греческий сундук',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="4" y="12" width="24" height="14" rx="4" fill="#0284C7" stroke="#075985" strokeWidth="1.6" />
      <rect x="4.5" y="16" width="23" height="2.8" fill="#FFFFFF" fillOpacity="0.92" />
      <rect x="4.5" y="21" width="23" height="2.4" fill="#FFFFFF" fillOpacity="0.92" />
      <path
        d="M4.8 12.2C5.2 7.8 8.6 6 16 6C23.4 6 26.8 7.8 27.2 12.2H4.8Z"
        fill="#0EA5E9"
        stroke="#075985"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="7.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#FACC15" />
      <rect x="21.8" y="6.8" width="2.4" height="19" rx="1.1" fill="#FACC15" />
      <rect x="13.2" y="10" width="5.6" height="4.4" rx="1.4" fill="#FEF08A" stroke="#92400E" strokeWidth="1.2" />
      <path d="M12.5 14.5H19.5" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IronCrateBrandIcon({
  size,
  className = 'w-8 h-8',
  alt = 'Железный Ящик',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect x="3.5" y="5" width="25" height="22" rx="4" fill="#475569" stroke="#1E293B" strokeWidth="1.7" />
      <rect x="6" y="7.5" width="20" height="17" rx="2.2" fill="#334155" stroke="#64748B" strokeWidth="1.1" />
      <path d="M6.5 8L25.5 24M25.5 8L6.5 24" stroke="#64748B" strokeWidth="2.1" strokeLinecap="round" />
      <rect x="12" y="12.5" width="8" height="7" rx="1.8" fill="#0EA5E9" fillOpacity="0.25" stroke="#38BDF8" strokeWidth="1.4" />
      <circle cx="7.5" cy="9" r="1" fill="#CBD5E1" />
      <circle cx="24.5" cy="9" r="1" fill="#CBD5E1" />
      <circle cx="7.5" cy="23" r="1" fill="#CBD5E1" />
      <circle cx="24.5" cy="23" r="1" fill="#CBD5E1" />
    </svg>
  );
}

function PortugueseChestSvg({ size, className = 'w-8 h-8', alt = 'Португальский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#15803D" stroke="#FACC15" strokeWidth="1.6" />
      <rect x="13" y="6" width="16" height="20" rx="3" fill="#DC2626" fillOpacity="0.92" />
      <path d="M3 13H29" stroke="#FACC15" strokeWidth="1.6" />
      <circle cx="13" cy="14" r="4.2" fill="#FACC15" stroke="#1E3A8A" strokeWidth="1.1" />
      <circle cx="13" cy="14" r="1.7" fill="#FFFFFF" />
    </svg>
  );
}

function RomanianChestSvg({ size, className = 'w-8 h-8', alt = 'Румынский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#1D4ED8" stroke="#FACC15" strokeWidth="1.6" />
      <rect x="11.5" y="6.8" width="9" height="18.4" fill="#FACC15" />
      <rect x="20.5" y="6.8" width="7.7" height="18.4" rx="2.5" fill="#DC2626" />
      <path d="M3 13.5H29" stroke="#1E293B" strokeWidth="1.3" strokeOpacity="0.4" />
      <path d="M16 10.5L19 14L17.5 18.5H14.5L13 14L16 10.5Z" fill="#1E293B" stroke="#FDE047" strokeWidth="1" />
    </svg>
  );
}

function MongolianChestSvg({ size, className = 'w-8 h-8', alt = 'Монгольский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#B91C1C" stroke="#FACC15" strokeWidth="1.6" />
      <rect x="11.5" y="6.8" width="9" height="18.4" fill="#2563EB" />
      <path d="M7.5 11.2L8.7 13H6.3L7.5 11.2Z" fill="#FACC15" />
      <circle cx="7.5" cy="15.2" r="1.5" fill="#FACC15" />
      <rect x="6" y="17.4" width="3" height="3.2" rx="0.6" fill="#FACC15" />
      <rect x="13.5" y="13.5" width="5" height="4.5" rx="1.2" fill="#FACC15" stroke="#1E3A8A" strokeWidth="1.1" />
    </svg>
  );
}

function UzbekChestSvg({ size, className = 'w-8 h-8', alt = 'Узбекский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#0284C7" stroke="#FACC15" strokeWidth="1.6" />
      <rect x="3.8" y="12.8" width="24.4" height="6.4" fill="#F8FAFC" />
      <rect x="3.8" y="19.2" width="24.4" height="6" rx="2" fill="#16A34A" />
      <path d="M3.8 12.6H28.2M3.8 19.2H28.2" stroke="#DC2626" strokeWidth="1.1" />
      <path d="M9.5 8C8 8 7.5 9.8 8.8 11C7.3 10.7 6.8 8.7 8 7.8C8.5 7.5 9 7.6 9.5 8Z" fill="#FFFFFF" />
      <circle cx="13" cy="9.5" r="0.9" fill="#FFFFFF" />
      <circle cx="15.5" cy="9.5" r="0.9" fill="#FFFFFF" />
    </svg>
  );
}

function JapaneseChestSvg({ size, className = 'w-8 h-8', alt = 'Японский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.7" />
      <circle cx="16" cy="16" r="5.4" fill="#E11D48" />
      <circle cx="8" cy="10.5" r="1.4" fill="#F472B6" />
      <circle cx="24" cy="21.5" r="1.4" fill="#F472B6" />
      <path d="M4 16H9.5M22.5 16H28" stroke="#FDA4AF" strokeWidth="1.2" />
    </svg>
  );
}

function MalaysianChestSvg({ size, className = 'w-8 h-8', alt = 'Малайский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.6" />
      <path d="M4 10H28M4 16H28M4 22H28" stroke="#DC2626" strokeWidth="2.4" />
      <rect x="3.5" y="6.5" width="13.5" height="10.5" rx="2.5" fill="#1E3A8A" />
      <path d="M9.5 9.2C7.8 9.2 6.8 10.6 6.8 12C6.8 13.4 7.8 14.8 9.5 14.8C8.6 14.3 8.2 13.2 8.2 12C8.2 10.8 8.6 9.7 9.5 9.2Z" fill="#FACC15" />
      <circle cx="12.2" cy="12" r="1.6" fill="#FACC15" />
    </svg>
  );
}

function IndonesianChestSvg({ size, className = 'w-8 h-8', alt = 'Индонезийский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.7" />
      <path d="M3.8 10.5C3.8 8.2 5.4 6.8 7.5 6.8H24.5C26.6 6.8 28.2 8.2 28.2 10.5V16H3.8V10.5Z" fill="#DC2626" />
      <path d="M3.8 16H28.2" stroke="#F59E0B" strokeWidth="1.5" />
      <rect x="13" y="13" width="6" height="5.5" rx="1.6" fill="#FACC15" stroke="#991B1B" strokeWidth="1.1" />
    </svg>
  );
}

function PanamanianChestSvg({ size, className = 'w-8 h-8', alt = 'Панамский сундук', style }: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number' ? { width: size, height: size, ...style } : style;
  return (
    <svg viewBox="0 0 32 32" fill="none" role="img" aria-label={alt} style={dimensionStyle} className={`inline-block shrink-0 align-middle select-none ${className}`}>
      <rect x="3" y="6" width="26" height="20" rx="4.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
      <rect x="16" y="6.8" width="12.2" height="9.2" rx="2" fill="#DC2626" />
      <rect x="3.8" y="16" width="12.2" height="9.2" rx="2" fill="#2563EB" />
      <path d="M9.8 9.2L10.6 11L12.5 11.2L11 12.4L11.4 14.3L9.8 13.3L8.2 14.3L8.6 12.4L7.1 11.2L9 11L9.8 9.2Z" fill="#2563EB" />
      <path d="M22.2 17.8L23 19.6L24.9 19.8L23.4 21L23.8 22.9L22.2 21.9L20.6 22.9L21 21L19.5 19.8L21.4 19.6L22.2 17.8Z" fill="#DC2626" />
    </svg>
  );
}

export function ChestBrandIcon({
  tier = 'bronze',
  alt,
  ...props
}: BrandIconProps & { tier?: ChestTierId }) {
  if (tier === 'banana') {
    return <BananaChestSvg alt={alt ?? 'Банановый сундук'} {...props} />;
  }
  if (tier === 'chinese') {
    return <ChineseChestSvg alt={alt ?? 'Китайский сундук'} {...props} />;
  }
  if (tier === 'turkish') {
    return <TurkishChestSvg alt={alt ?? 'Турецкий сундук'} {...props} />;
  }
  if (tier === 'kazakh') {
    return <KazakhChestSvg alt={alt ?? 'Казахский сундук'} {...props} />;
  }
  if (tier === 'spanish') {
    return <SpanishChestSvg alt={alt ?? 'Испанский сундук'} {...props} />;
  }
  if (tier === 'italian') {
    return <ItalianChestSvg alt={alt ?? 'Итальянский сундук'} {...props} />;
  }
  if (tier === 'polish') {
    return <PolishChestSvg alt={alt ?? 'Польский сундук'} {...props} />;
  }
  if (tier === 'german') {
    return <GermanChestSvg alt={alt ?? 'Немецкий сундук'} {...props} />;
  }
  if (tier === 'greek') {
    return <GreekChestSvg alt={alt ?? 'Греческий сундук'} {...props} />;
  }
  if (tier === 'portuguese') {
    return <PortugueseChestSvg alt={alt ?? 'Португальский сундук'} {...props} />;
  }
  if (tier === 'romanian') {
    return <RomanianChestSvg alt={alt ?? 'Румынский сундук'} {...props} />;
  }
  if (tier === 'mongolian') {
    return <MongolianChestSvg alt={alt ?? 'Монгольский сундук'} {...props} />;
  }
  if (tier === 'uzbek') {
    return <UzbekChestSvg alt={alt ?? 'Узбекский сундук'} {...props} />;
  }
  if (tier === 'japanese') {
    return <JapaneseChestSvg alt={alt ?? 'Японский сундук'} {...props} />;
  }
  if (tier === 'malaysian') {
    return <MalaysianChestSvg alt={alt ?? 'Малайский сундук'} {...props} />;
  }
  if (tier === 'indonesian') {
    return <IndonesianChestSvg alt={alt ?? 'Индонезийский сундук'} {...props} />;
  }
  if (tier === 'panamanian') {
    return <PanamanianChestSvg alt={alt ?? 'Панамский сундук'} {...props} />;
  }
  const src =
    tier === 'legendary'
      ? BRAND_ICON_PATHS.chestLegendary
      : tier === 'silver'
      ? BRAND_ICON_PATHS.chestSilver
      : BRAND_ICON_PATHS.chestBronze;

  const defaultAlt =
    tier === 'legendary'
      ? 'Легендарный сундук'
      : tier === 'silver'
      ? 'Серебряный сундук'
      : 'Бронзовый сундук';

  return <BaseBrandIcon src={src} alt={alt ?? defaultAlt} {...props} />;
}

export function TokenPackBrandIcon({
  iconPath,
  alt = 'Пакет жетонов',
  ...props
}: BrandIconProps & { iconPath: string }) {
  return <BaseBrandIcon src={iconPath} alt={alt} {...props} />;
}

export function StoreBrandIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Магазин ORETM AI',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <path
        d="M5 8.6C5.2 7.15 6.42 6 7.9 6H16.1C17.58 6 18.8 7.15 19 8.6L19.8 17C20.02 19.15 18.35 21 16.2 21H7.8C5.65 21 3.98 19.15 4.2 17L5 8.6Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 10.5H17.8L18.4 16.8C18.55 18.3 17.35 19.6 15.85 19.6H8.15C6.65 19.6 5.45 18.3 5.6 16.8L6.2 10.5Z"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M8.8 7.4V5.7C8.8 3.93 10.23 2.5 12 2.5C13.77 2.5 15.2 3.93 15.2 5.7V7.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M12 12.2L13.15 14.3L15.4 14.65L13.78 16.2L14.15 18.4L12 17.28L9.85 18.4L10.22 16.2L8.6 14.65L10.85 14.3L12 12.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Material 3 / iOS layered 4-petal clover emblem for Luck Level
 */
export function CloverLuckIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Уровень Удачи',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <path
        d="M12 10.6C9.5 10.6 7.8 8.7 7.8 6.4C7.8 4.4 9.5 2.8 12 2.8C14.5 2.8 16.2 4.4 16.2 6.4C16.2 8.7 14.5 10.6 12 10.6Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M10.7 11.9C10.7 14.3 8.8 16 6.5 16C4.4 16 2.8 14.4 2.8 11.9C2.8 9.4 4.4 7.8 6.5 7.8C8.8 7.8 10.7 9.5 10.7 11.9Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M13.3 11.9C13.3 9.5 15.2 7.8 17.5 7.8C19.6 7.8 21.2 9.4 21.2 11.9C21.2 14.4 19.6 16 17.5 16C15.2 16 13.3 14.3 13.3 11.9Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M12 12.6C12 15.8 12.8 18.8 15.5 21.1"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
      />
      <circle cx="12" cy="11.6" r="1.4" fill="currentColor" />
    </svg>
  );
}

/**
 * Crisp Material 3 / iOS Glass Jar icon with volumetric shading, liquid gloss & progressive SVG cracks
 */
export function GlassJarBrandIcon({
  tier = 'plain',
  crackProgress = 0,
  size,
  className = 'w-8 h-8',
  alt,
  style,
}: BrandIconProps & {
  tier?: JarTierId;
  crackProgress?: number;
}) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  const palette =
    tier === 'titanium'
      ? {
          glass: '#1E1B4B',
          glassOpacity: 0.88,
          stroke: '#6366F1',
          lid: '#312E81',
          highlight: '#67E8F9',
          core: '#818CF8',
          crackStroke: '#22D3EE',
          label: 'Титановая банка',
        }
      : tier === 'tinted'
      ? {
          glass: '#1E293B',
          glassOpacity: 0.76,
          stroke: '#F59E0B',
          lid: '#D97706',
          highlight: '#FEF08A',
          core: '#F59E0B',
          crackStroke: '#FFFFFF',
          label: 'Тонированная банка',
        }
      : tier === 'dense'
      ? {
          glass: '#0F766E',
          glassOpacity: 0.34,
          stroke: '#14B8A6',
          lid: '#115E59',
          highlight: '#CCFBF1',
          core: '#2DD4BF',
          crackStroke: '#FFFFFF',
          label: 'Плотная банка',
        }
      : {
          glass: '#0284C7',
          glassOpacity: 0.2,
          stroke: '#38BDF8',
          lid: '#475569',
          highlight: '#F0F9FF',
          core: '#7DD3FC',
          crackStroke: '#FFFFFF',
          label: 'Обычная банка',
        };

  const c = Math.max(0, Math.min(1, crackProgress));

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={alt ?? palette.label}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect
        x="9.2"
        y="3.2"
        width="13.6"
        height="3.8"
        rx="1.6"
        fill={palette.lid}
        stroke={palette.stroke}
        strokeWidth="1.25"
      />
      <path d="M11 4.8H21" stroke={palette.highlight} strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
      <path
        d="M10.4 7H21.6V9.1C21.6 9.5 22.1 9.9 22.9 10.4C24.3 11.2 25.1 12.6 25.1 14.3V24.7C25.1 26.9 23.3 28.6 21.1 28.6H10.9C8.7 28.6 6.9 26.9 6.9 24.7V14.3C6.9 12.6 7.7 11.2 9.1 10.4C9.9 9.9 10.4 9.5 10.4 9.1V7Z"
        fill={palette.glass}
        fillOpacity={palette.glassOpacity}
        stroke={palette.stroke}
        strokeWidth={tier === 'titanium' ? '2.3' : tier === 'dense' ? '2.05' : '1.7'}
        strokeLinejoin="round"
      />
      {tier === 'titanium' && (
        <>
          <path
            d="M7.6 15H24.4M7.6 22H24.4"
            stroke="#22D3EE"
            strokeOpacity="0.52"
            strokeWidth="1.15"
          />
          <circle cx="9.6" cy="12.2" r="0.95" fill="#22D3EE" />
          <circle cx="22.4" cy="12.2" r="0.95" fill="#22D3EE" />
          <path
            d="M16 11.8L18.5 15.2L16 18.8L13.5 15.2Z"
            fill="#22D3EE"
            fillOpacity="0.38"
            stroke="#67E8F9"
            strokeWidth="0.95"
          />
        </>
      )}
      <path
        d="M9.2 17.5C11.6 16.4 14.3 18.2 16.8 17.4C19 16.6 20.8 17.2 22.8 18V24.4C22.8 25.5 21.8 26.4 20.7 26.4H11.3C10.2 26.4 9.2 25.5 9.2 24.4V17.5Z"
        fill={palette.core}
        fillOpacity={tier === 'titanium' ? 0.36 : tier === 'tinted' ? 0.38 : 0.3}
      />
      <path
        d="M10.1 13V22.8"
        stroke={palette.highlight}
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
      <circle cx="19.6" cy="13.8" r="1.2" fill={palette.highlight} fillOpacity="0.9" />
      {c > 0.08 && (
        <path
          d="M16 11.2L14.4 15.1L16.9 17.8L15.1 21"
          stroke={palette.crackStroke}
          strokeOpacity="0.94"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {c >= 0.42 && (
        <path
          d="M14.4 15.1L10.4 16.9M16.9 17.8L21.8 15.8"
          stroke={palette.crackStroke}
          strokeOpacity="0.94"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      )}
      {c >= 0.72 && (
        <path
          d="M15.1 21L18.8 24.8M15.1 21L11.2 24.2M18.6 11.8L21.5 14.3"
          stroke={palette.crackStroke}
          strokeOpacity="0.98"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/**
 * Minimalist Google Material You Anthropic emblem (clean terracotta prism spark)
 */
export function AnthropicBrandIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Антропик',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="6"
        fill="#EA580C"
        fillOpacity="0.16"
        stroke="#EA580C"
        strokeWidth="1.5"
      />
      <path
        d="M12 5.4L17.4 12L12 18.6L6.6 12L12 5.4Z"
        fill="#F97316"
        fillOpacity="0.32"
        stroke="#EA580C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.1" fill="#EA580C" />
    </svg>
  );
}

/**
 * Minimalist Google Material You Advent Evergreen / Gift vector icon
 */
export function AdventBrandIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Адвент-календарь',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="16"
        rx="4"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M3.5 9.2H20.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 2.8V5.5M16 2.8V5.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M12 11.4L13.2 13.7L15.7 14.1L13.9 15.8L14.3 18.3L12 17.1L9.7 18.3L10.1 15.8L8.3 14.1L10.8 13.7L12 11.4Z"
        fill="currentColor"
        fillOpacity="0.35"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Material 3 / iOS Banana vector icon with sculpted curve & highlight
 */
export function BananaBrandIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Банановый бонус',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <path
        d="M18 4.4C19.2 8 18.2 14.1 13.8 17.5C10.2 20.3 5.5 19.7 3.8 17.5C7.6 17.5 11.3 15.3 13.6 12C15.4 9.5 16 6.7 15.9 4.5L18 4.4Z"
        fill="#FACC15"
        fillOpacity="0.48"
        stroke="#CA8A04"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M16.2 6.8C15.7 10.1 13.5 13.7 9.6 16.4"
        stroke="#FEF9C3"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M16.2 4.2L17.8 2.9"
        stroke="#854D0E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Season 1 Battle Pass Shield & Gold Star Emblem (Brawl Stars / Fortnite inspired)
 */
export function Season1PassIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Боевой пропуск Сезон 1',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <path
        d="M12 2.4L19.6 5.4V11.3C19.6 16.1 16.4 19.9 12 21.6C7.6 19.9 4.4 16.1 4.4 11.3V5.4L12 2.4Z"
        fill="#F59E0B"
        fillOpacity="0.22"
        stroke="#F59E0B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 4.8L17.4 7V11.4C17.4 15 15.1 17.9 12 19.3C8.9 17.9 6.6 15 6.6 11.4V7L12 4.8Z"
        fill="#EA580C"
        fillOpacity="0.24"
      />
      <path
        d="M12 7.5L13.3 10.2L16.2 10.6L14.1 12.6L14.6 15.5L12 14.1L9.4 15.5L9.9 12.6L7.8 10.6L10.7 10.2L12 7.5Z"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Secret /depnut Casino 777 Slot Emblem
 */
export function Casino777Icon({
  size,
  className = 'w-5 h-5',
  alt = 'Казино ORETM 777',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <rect
        x="2.8"
        y="4.5"
        width="18.4"
        height="15"
        rx="4"
        fill="#7F1D1D"
        fillOpacity="0.26"
        stroke="#F59E0B"
        strokeWidth="1.75"
      />
      <rect x="5.4" y="8" width="3.8" height="8" rx="1.2" fill="#FEF08A" fillOpacity="0.25" stroke="#FDE047" strokeWidth="1" />
      <rect x="10.1" y="8" width="3.8" height="8" rx="1.2" fill="#FEF08A" fillOpacity="0.25" stroke="#FDE047" strokeWidth="1" />
      <rect x="14.8" y="8" width="3.8" height="8" rx="1.2" fill="#FEF08A" fillOpacity="0.25" stroke="#FDE047" strokeWidth="1" />
      <path d="M6.4 10.2H8.3L7 13.8M11.1 10.2H13L11.7 13.8M15.8 10.2H17.7L16.4 13.8" stroke="#FDE047" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Minimalist Google Material You Crescent & Star emblem (for Turkey theme & Turkish Beat)
 */
export function TurkeyCrescentIcon({
  size,
  className = 'w-5 h-5',
  alt = 'Турция',
  style,
}: BrandIconProps) {
  const dimensionStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: size, height: size, ...style }
      : style;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={alt}
      style={dimensionStyle}
      className={`inline-block shrink-0 align-middle select-none ${className}`}
    >
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill="#E11D48"
        fillOpacity="0.16"
        stroke="#E11D48"
        strokeWidth="1.5"
      />
      <path
        d="M12.6 7.4C10.1 7.4 8.2 9.4 8.2 12C8.2 14.6 10.1 16.6 12.6 16.6C13.7 16.6 14.7 16.2 15.5 15.5C14.8 15.8 14.1 15.9 13.3 15.7C11.4 15.2 10.4 13.4 10.8 11.4C11.2 9.6 12.8 8.4 14.7 8.4C15 8.4 15.3 8.4 15.5 8.5C14.7 7.8 13.7 7.4 12.6 7.4Z"
        fill="#F43F5E"
      />
      <path
        d="M16.2 10.2L16.7 11.4L18 11.5L17 12.4L17.3 13.6L16.2 12.9L15.1 13.6L15.4 12.4L14.4 11.5L15.7 11.4L16.2 10.2Z"
        fill="#F43F5E"
      />
    </svg>
  );
}

/**
 * Unified Google Material You SVG Icon Resolver — zero emojis anywhere
 */
export function MaterialFeatureIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey?: string;
  className?: string;
}) {
  switch (iconKey) {
    case 'tokens':
      return <TokenBrandIcon className={className} />;
    case 'oretmik':
      return <OretmikBrandIcon className={className} />;
    case 'social-credit':
      return <SocialCreditBrandIcon className={className} />;
    case 'frame':
      return <FrameBrandIcon className={className} />;
    case 'title':
      return <TitleBrandIcon className={className} />;
    case 'vip':
      return <VipBrandIcon className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'clover':
    case 'clover-gold':
    case 'elixir':
      return <CloverLuckIcon className={className} />;
    case 'jar-plain':
      return <GlassJarBrandIcon tier="plain" className={className} />;
    case 'jar-dense':
      return <GlassJarBrandIcon tier="dense" className={className} />;
    case 'jar-tinted':
      return <GlassJarBrandIcon tier="tinted" className={className} />;
    case 'jar-titanium':
      return <GlassJarBrandIcon tier="titanium" className={className} />;
    case 'chest-bronze':
      return <ChestBrandIcon tier="bronze" className={className} />;
    case 'chest-silver':
      return <ChestBrandIcon tier="silver" className={className} />;
    case 'chest-legendary':
      return <ChestBrandIcon tier="legendary" className={className} />;
    case 'chest-banana':
      return <ChestBrandIcon tier="banana" className={className} />;
    case 'chest-chinese':
      return <ChestBrandIcon tier="chinese" className={className} />;
    case 'chest-turkish':
      return <ChestBrandIcon tier="turkish" className={className} />;
    case 'chest-kazakh':
      return <ChestBrandIcon tier="kazakh" className={className} />;
    case 'chest-spanish':
      return <ChestBrandIcon tier="spanish" className={className} />;
    case 'chest-italian':
      return <ChestBrandIcon tier="italian" className={className} />;
    case 'chest-polish':
      return <ChestBrandIcon tier="polish" className={className} />;
    case 'chest-german':
      return <ChestBrandIcon tier="german" className={className} />;
    case 'chest-greek':
      return <ChestBrandIcon tier="greek" className={className} />;
    case 'chest-portuguese':
      return <ChestBrandIcon tier="portuguese" className={className} />;
    case 'chest-romanian':
      return <ChestBrandIcon tier="romanian" className={className} />;
    case 'chest-mongolian':
      return <ChestBrandIcon tier="mongolian" className={className} />;
    case 'chest-uzbek':
      return <ChestBrandIcon tier="uzbek" className={className} />;
    case 'chest-japanese':
      return <ChestBrandIcon tier="japanese" className={className} />;
    case 'chest-malaysian':
      return <ChestBrandIcon tier="malaysian" className={className} />;
    case 'chest-indonesian':
      return <ChestBrandIcon tier="indonesian" className={className} />;
    case 'chest-panamanian':
      return <ChestBrandIcon tier="panamanian" className={className} />;
    case 'iron-crate':
      return <IronCrateBrandIcon className={className} />;
    case 'banana':
      return <BananaBrandIcon className={className} />;
    case 'anthropic':
      return <AnthropicBrandIcon className={className} />;
    case 'advent':
      return <AdventBrandIcon className={className} />;
    case 'store':
      return <StoreBrandIcon className={className} />;
    case 'plans':
      return <PlansBrandIcon className={className} />;
    case 'turkey':
      return <TurkeyCrescentIcon className={className} />;
    case 'frost':
      return <Snowflake className={className} />;
    case 'fire':
      return <Flame className={className} />;
    case 'gem':
    case 'emerald':
    case 'ruby':
      return <Gem className={className} />;
    case 'cosmos':
    case 'star':
      return <Star className={className} />;
    case 'cyber':
    case 'cpu':
      return <Cpu className={className} />;
    case 'dragon':
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'crescent':
      return <Moon className={className} />;
    case 'rainbow':
    case 'style':
      return <Palette className={className} />;
    case 'zap':
    case 'glasses':
      return <Zap className={className} />;
    case 'wings':
    case 'halo':
    case 'sparkle':
      return <Sparkles className={className} />;
    case 'cat-ears':
      return <Award className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'puzzle':
      return <Puzzle className={className} />;
    case 'game':
      return <Gamepad2 className={className} />;
    case 'chat':
      return <MessageSquare className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'lock':
      return <Lock className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'volume':
      return <Volume2 className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'wand':
      return <Wand2 className={className} />;
    case 'mic':
      return <Mic className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'user':
      return <User className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'smile':
      return <Smile className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'pen':
      return <PenTool className={className} />;
    case 'pencil':
      return <Pencil className={className} />;
    case 'brush':
      return <Brush className={className} />;
    case 'image':
      return <ImageIcon className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'check':
      return <CheckCircle2 className={className} />;
    case 'x-circle':
      return <XCircle className={className} />;
    case 'backdrop':
    case 'liquid-glass':
      return <Droplets className={className} />;
    case 'minimap':
      return <MapPin className={className} />;
    case 'quest':
      return <ScrollText className={className} />;
    case 'depth':
      return <SlidersHorizontal className={className} />;
    case 'diagnostics':
      return <Activity className={className} />;
    case 'tag':
    default:
      return <Tag className={className} />;
  }
}

const LEGACY_AVATAR_MAP: Record<string, string> = {
  aurora: 'prism-synth',
  cosmos: 'astronaut',
  mint: 'jade-panda',
  flame: 'chinese-dragon',
  berry: 'lotus-zen',
  cyber: 'cyber-cat',
};

/**
 * 16 Illustrated Google Material You SVG Avatars
 */
export function PresetAvatarArtwork({
  id,
  className = 'w-full h-full',
}: {
  id: string;
  className?: string;
}) {
  const resolved = LEGACY_AVATAR_MAP[id] ?? id;

  switch (resolved) {
    case 'cyber-cat':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#1E1B4B" />
          <circle cx="32" cy="34" r="22" fill="#312E81" fillOpacity="0.65" />
          <path d="M16 26L20 13L29 21H35L44 13L48 26C50 32 48 47 32 47C16 47 14 32 16 26Z" fill="#4F46E5" stroke="#818CF8" strokeWidth="1.8" />
          <path d="M19 23L21 16.5L26.5 21.5H19Z" fill="#22D3EE" fillOpacity="0.55" />
          <path d="M45 23L43 16.5L37.5 21.5H45Z" fill="#22D3EE" fillOpacity="0.55" />
          <rect x="20" y="28" width="24" height="8" rx="4" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.6" />
          <circle cx="26.5" cy="32" r="2.1" fill="#22D3EE" />
          <circle cx="37.5" cy="32" r="2.1" fill="#22D3EE" />
          <path d="M30 39L32 41L34 39" stroke="#F472B6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'samurai':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#450A0A" />
          <circle cx="32" cy="32" r="20" fill="#DC2626" fillOpacity="0.28" />
          <path d="M14 34C14 23 22 17 32 17C42 17 50 23 50 34L47 46H17L14 34Z" fill="#1E293B" stroke="#F87171" strokeWidth="1.6" />
          <path d="M22 16L32 23L42 16L39 10L32 16L25 10L22 16Z" fill="#FACC15" stroke="#F59E0B" strokeWidth="1.2" />
          <path d="M21 31H43V38C43 43 38 47 32 47C26 47 21 43 21 38V31Z" fill="#991B1B" />
          <path d="M23 29L29 31M41 29L35 31" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 41H38" stroke="#FCA5A5" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'astronaut':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#0F172A" />
          <circle cx="14" cy="18" r="1.4" fill="#E0F2FE" />
          <circle cx="49" cy="15" r="1.8" fill="#BAE6FD" />
          <circle cx="51" cy="43" r="1.2" fill="#FDE047" />
          <circle cx="32" cy="34" r="18" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
          <rect x="20" y="23" width="24" height="17" rx="8.5" fill="#0284C7" stroke="#38BDF8" strokeWidth="1.6" />
          <path d="M24 27C26 25 30 24.5 34 25" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
          <circle cx="28" cy="31.5" r="1.6" fill="#0F172A" />
          <circle cx="36" cy="31.5" r="1.6" fill="#0F172A" />
          <rect x="24" y="45" width="16" height="9" rx="4.5" fill="#38BDF8" />
        </svg>
      );
    case 'turkish-tea':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#4C0519" />
          <ellipse cx="32" cy="49" rx="17" ry="4" fill="#FDA4AF" fillOpacity="0.45" stroke="#FB7185" strokeWidth="1.5" />
          <path d="M24 22H40C38 28 38.5 31 40 36C41.2 40.5 38 46 32 46C26 46 22.8 40.5 24 36C25.5 31 26 28 24 22Z" fill="#E11D48" stroke="#FECDD3" strokeWidth="1.7" />
          <path d="M25.5 28H38.5C37.8 31 38.5 33 39.2 36C40 39.5 37.3 44 32 44C26.7 44 24 39.5 24.8 36C25.5 33 26.2 31 25.5 28Z" fill="#9F1239" />
          <path d="M27 17C27 14 29 13 29 10M33 16C33 13 35 12 35 9M38 17C38 15 39.5 14 39.5 11.5" stroke="#FFE4E6" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'chinese-dragon':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#7F1D1D" />
          <circle cx="32" cy="32" r="22" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.7" />
          <path d="M18 39C18 27 24 20 32 20C40 20 46 27 46 39C46 44 40 48 32 48C24 48 18 44 18 39Z" fill="#DC2626" stroke="#FDE047" strokeWidth="1.8" />
          <path d="M21 21L16 12L25 18M43 21L48 12L39 18" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26" cy="31" r="2.6" fill="#FEF08A" />
          <circle cx="38" cy="31" r="2.6" fill="#FEF08A" />
          <circle cx="26" cy="31" r="1.1" fill="#7F1D1D" />
          <circle cx="38" cy="31" r="1.1" fill="#7F1D1D" />
          <path d="M23 39C26 42 38 42 41 39" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'neon-fox':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#2E1065" />
          <path d="M16 16L27 25H37L48 16L49 34L32 49L15 34L16 16Z" fill="#F97316" stroke="#FDBA74" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M15 34L32 49L49 34L40 36L32 45L24 36L15 34Z" fill="#FFF7ED" />
          <path d="M23 31L27 33M41 31L37 33" stroke="#1E1B4B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="40" r="2.2" fill="#1E1B4B" />
        </svg>
      );
    case 'minimal-robot':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#0C4A6E" />
          <line x1="32" y1="12" x2="32" y2="19" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="11" r="3" fill="#34D399" />
          <rect x="16" y="19" width="32" height="27" rx="9" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.8" />
          <rect x="20" y="25" width="24" height="12" rx="6" fill="#0F172A" />
          <circle cx="27" cy="31" r="2.4" fill="#38BDF8" />
          <circle cx="37" cy="31" r="2.4" fill="#34D399" />
          <path d="M28 41H36" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cosmic-whale':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#172554" />
          <circle cx="18" cy="18" r="1.5" fill="#FDE047" />
          <circle cx="47" cy="19" r="1.3" fill="#93C5FD" />
          <path d="M14 36C14 27 23 22 33 22C42 22 48 28 48 36C48 42 42 45 31 45C22 45 14 42 14 36Z" fill="#3B82F6" stroke="#93C5FD" strokeWidth="1.7" />
          <path d="M46 37L54 31L52 38L55 43L45 40Z" fill="#60A5FA" />
          <path d="M17 39C23 38 29 41 37 41" stroke="#DBEAFE" strokeWidth="2" strokeLinecap="round" />
          <circle cx="23" cy="32" r="2" fill="#EFF6FF" />
        </svg>
      );
    case 'retro-arcade':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#18181B" />
          <rect x="14" y="21" width="36" height="24" rx="10" fill="#6366F1" stroke="#A5B4FC" strokeWidth="1.8" />
          <path d="M23 28V38M18 33H28" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          <circle cx="39" cy="30" r="2.4" fill="#F43F5E" />
          <circle cx="44" cy="35" r="2.4" fill="#FACC15" />
          <circle cx="34" cy="35" r="2.4" fill="#34D399" />
        </svg>
      );
    case 'alchemist-owl':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#3B0764" />
          <circle cx="32" cy="35" r="17" fill="#7E22CE" stroke="#C084FC" strokeWidth="1.7" />
          <path d="M19 23L25 27M45 23L39 27" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="25.5" cy="33" r="5.5" fill="#FAF5FF" stroke="#A855F7" strokeWidth="1.5" />
          <circle cx="38.5" cy="33" r="5.5" fill="#FAF5FF" stroke="#A855F7" strokeWidth="1.5" />
          <circle cx="25.5" cy="33" r="2.2" fill="#1E1B4B" />
          <circle cx="38.5" cy="33" r="2.2" fill="#1E1B4B" />
          <path d="M30 37L32 41L34 37Z" fill="#FACC15" />
        </svg>
      );
    case 'jade-panda':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#064E3B" />
          <circle cx="19" cy="21" r="6" fill="#0F172A" />
          <circle cx="45" cy="21" r="6" fill="#0F172A" />
          <circle cx="32" cy="35" r="16" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.8" />
          <ellipse cx="25.5" cy="33" rx="4.2" ry="5" transform="rotate(-14 25.5 33)" fill="#0F172A" />
          <ellipse cx="38.5" cy="33" rx="4.2" ry="5" transform="rotate(14 38.5 33)" fill="#0F172A" />
          <circle cx="25.5" cy="32.5" r="1.5" fill="#34D399" />
          <circle cx="38.5" cy="32.5" r="1.5" fill="#34D399" />
          <ellipse cx="32" cy="39" rx="2.8" ry="1.8" fill="#0F172A" />
        </svg>
      );
    case 'pixel-knight':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#1E293B" />
          <path d="M27 12H37V19H27Z" fill="#38BDF8" />
          <rect x="18" y="19" width="28" height="28" rx="6" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="1.8" />
          <rect x="22" y="28" width="20" height="7" rx="2" fill="#0F172A" />
          <rect x="25" y="30" width="4" height="3" fill="#38BDF8" />
          <rect x="35" y="30" width="4" height="3" fill="#38BDF8" />
          <path d="M26 40H38" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'alpine-summit':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#0369A1" />
          <circle cx="46" cy="18" r="5" fill="#FDE047" />
          <path d="M10 47L26 22L38 38L44 29L54 47H10Z" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M26 22L31 30L26 28L21 30L26 22Z" fill="#F8FAFC" />
          <path d="M44 29L47.5 35L44 33.5L40.5 35L44 29Z" fill="#F8FAFC" />
        </svg>
      );
    case 'aegean-temple':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#1D4ED8" />
          <path d="M16 25L32 15L48 25H16Z" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="18" y="26" width="28" height="3" fill="#DBEAFE" />
          <rect x="20" y="30" width="4" height="14" rx="1" fill="#EFF6FF" />
          <rect x="30" y="30" width="4" height="14" rx="1" fill="#EFF6FF" />
          <rect x="40" y="30" width="4" height="14" rx="1" fill="#EFF6FF" />
          <rect x="16" y="45" width="32" height="4" rx="1.5" fill="#93C5FD" />
        </svg>
      );
    case 'lotus-zen':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#500724" />
          <path d="M32 15C36 22 37 31 32 41C27 31 28 22 32 15Z" fill="#F472B6" stroke="#FBCFE8" strokeWidth="1.4" />
          <path d="M20 23C27 25 31 32 32 41C24 39 19 32 20 23Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="1.4" />
          <path d="M44 23C37 25 33 32 32 41C40 39 45 32 44 23Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="1.4" />
          <path d="M16 44C24 44 29 45 32 46C35 45 40 44 48 44" stroke="#F9A8D4" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'prism-synth':
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <rect width="64" height="64" rx="32" fill="#0F172A" />
          <circle cx="32" cy="32" r="22" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1.5" />
          <path d="M32 13L49 44H15L32 13Z" fill="#6366F1" fillOpacity="0.35" stroke="#22D3EE" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 13L38 44M32 13L26 44" stroke="#A855F7" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="4" fill="#FDE047" />
        </svg>
      );
  }
}

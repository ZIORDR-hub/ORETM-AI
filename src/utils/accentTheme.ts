import type {
  AccentPalette,
  IconStyleOption,
  LogoShapeOption,
} from '../types/chat';

export interface AccentColorTokens {
  accent: string;
  accentHover: string;
  accentContainer: string;
  onAccent: string;
  onAccentContainer: string;
  accentInk: string;
  accentSoft: string;
  flowerStart: string;
  flowerEnd: string;
}

export interface AccentTokenSet {
  id: AccentPalette;
  label: string;
  subtitle: string;
  swatchHex: string;
  light: AccentColorTokens;
  dark: AccentColorTokens;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [43, 89, 195];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function channelToLinear(c: number): number {
  const srgb = c / 255;
  return srgb <= 0.03928
    ? srgb / 12.92
    : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

/**
 * Automatically chooses high-contrast text color (#181A1F dark graphite for bright/pastel tones,
 * #FFFFFF white for deep tones) using WCAG relative luminance comparison.
 */
export function getContrastTextColor(bgHex: string): '#181A1F' | '#FFFFFF' {
  const bgLum = getRelativeLuminance(bgHex);
  const darkLum = getRelativeLuminance('#181A1F');
  const whiteLum = 1;
  const contrastWithDark = (Math.max(bgLum, darkLum) + 0.05) / (Math.min(bgLum, darkLum) + 0.05);
  const contrastWithWhite = (Math.max(bgLum, whiteLum) + 0.05) / (Math.min(bgLum, whiteLum) + 0.05);
  return contrastWithDark >= contrastWithWhite || bgLum > 0.22 ? '#181A1F' : '#FFFFFF';
}

function adjustHexBrightness(hex: string, amount: number): string {
  const [r, g, b] = parseHexRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const nr = clamp(r + amount);
  const ng = clamp(g + amount);
  const nb = clamp(b + amount);
  return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function mixHexWithWhite(hex: string, weightWhite: number): string {
  const [r, g, b] = parseHexRgb(hex);
  const mix = (v: number) => Math.round(v * (1 - weightWhite) + 255 * weightWhite);
  return `#${[mix(r), mix(g), mix(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

function hexWithAlpha(hex: string, alpha: number): string {
  const [r, g, b] = parseHexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createPastelPalette(
  id: Exclude<AccentPalette, 'blue'>,
  label: string,
  hex: string,
  lightInk: string
): AccentTokenSet {
  const onColor = getContrastTextColor(hex);
  const hoverHex = adjustHexBrightness(hex, -14);
  const flowerStart = mixHexWithWhite(hex, 0.25);
  const flowerEnd = hex;
  return {
    id,
    label,
    subtitle: hex,
    swatchHex: hex,
    light: {
      accent: hex,
      accentHover: hoverHex,
      accentContainer: hex,
      onAccent: onColor,
      onAccentContainer: onColor,
      accentInk: lightInk,
      accentSoft: hexWithAlpha(hex, 0.3),
      flowerStart,
      flowerEnd,
    },
    dark: {
      accent: hex,
      accentHover: adjustHexBrightness(hex, 10),
      accentContainer: hex,
      onAccent: onColor,
      onAccentContainer: onColor,
      accentInk: hex,
      accentSoft: hexWithAlpha(hex, 0.16),
      flowerStart,
      flowerEnd,
    },
  };
}

export const ACCENT_PALETTES: AccentTokenSet[] = [
  {
    id: 'blue',
    label: 'Классический Синий',
    subtitle: 'Базовый цвет',
    swatchHex: '#2B59C3',
    light: {
      accent: '#2B59C3',
      accentHover: '#2349A6',
      accentContainer: '#D8E2FF',
      onAccent: getContrastTextColor('#2B59C3'),
      onAccentContainer: '#0D214D',
      accentInk: '#2B59C3',
      accentSoft: 'rgba(43, 89, 195, 0.12)',
      flowerStart: '#C9DFFF',
      flowerEnd: '#9EC5FF',
    },
    dark: {
      accent: '#5D9DF5',
      accentHover: '#77AEF8',
      accentContainer: '#26447D',
      onAccent: getContrastTextColor('#5D9DF5'),
      onAccentContainer: '#E8F0FE',
      accentInk: '#8AB4F8',
      accentSoft: 'rgba(93, 157, 245, 0.16)',
      flowerStart: '#BBD6FF',
      flowerEnd: '#85B6FF',
    },
  },
  createPastelPalette('green', 'Зелёный', '#85FFBC', '#0C7B43'),
  createPastelPalette('purple', 'Фиолетовый', '#CA85FF', '#7326B8'),
  createPastelPalette('pink', 'Розовый', '#FF9FEA', '#A32178'),
  createPastelPalette('orange', 'Оранжевый', '#FFC39F', '#AC4912'),
  createPastelPalette('banana', 'Банановый', '#FFEB9F', '#8E6A00'),
  createPastelPalette('frost', 'Ледяной неон', '#8FE8FF', '#0C5D7A'),
  createPastelPalette('crimson', 'Новогодний рубин', '#FF9EB0', '#9E1F3F'),
];

export function normalizeAccentPalette(raw: unknown): AccentPalette {
  if (
    raw === 'blue' ||
    raw === 'green' ||
    raw === 'purple' ||
    raw === 'pink' ||
    raw === 'orange' ||
    raw === 'banana' ||
    raw === 'frost' ||
    raw === 'crimson'
  ) {
    return raw;
  }
  if (raw === 'emerald') return 'green';
  if (raw === 'lavender') return 'purple';
  if (raw === 'terracotta') return 'orange';
  return 'blue';
}

export function normalizeIconStyle(raw: unknown): IconStyleOption {
  if (raw === 'tonal' || raw === 'outlined') return raw;
  return 'material-you';
}

export function normalizeLogoShape(raw: unknown): LogoShapeOption {
  if (raw === 'flower') return 'flower';
  return 'standard';
}

export interface CulturalThemeMeta {
  language: Extract<
    import('../types/chat').ResponseLanguage,
    | 'ru'
    | 'zh'
    | 'ja'
    | 'tr'
    | 'ar'
    | 'pt'
    | 'kk'
    | 'es'
    | 'ms'
    | 'mn'
    | 'uk'
    | 'en'
    | 'el'
    | 'fr'
    | 'de'
    | 'ka'
    | 'az'
    | 'be'
    | 'bg'
    | 'bs'
    | 'it'
    | 'ky'
    | 'nl'
    | 'ne'
    | 'hi'
  >;
  title: string;
  subtitle: string;
  badgeText: string;
  secondaryHex: string;
  swatchHex: string;
  light: AccentColorTokens;
  dark: AccentColorTokens;
}

export const CULTURAL_COUNTRY_THEMES: Record<
  CulturalThemeMeta['language'],
  CulturalThemeMeta
> = {
  ru: {
    language: 'ru',
    title: 'Русский (Гжель)',
    subtitle: 'Кобальтовый синий, морозный белый и славянская вязь',
    badgeText: 'Гжель',
    secondaryHex: '#E8F0FF',
    swatchHex: '#18479E',
    light: {
      accent: '#18479E',
      accentHover: '#12377C',
      accentContainer: '#E3ECFF',
      onAccent: '#FFFFFF',
      onAccentContainer: '#0C2457',
      accentInk: '#18479E',
      accentSoft: 'rgba(24, 71, 158, 0.12)',
      flowerStart: '#E8F1FF',
      flowerEnd: '#7BA8F0',
    },
    dark: {
      accent: '#7CB3FF',
      accentHover: '#9AC6FF',
      accentContainer: '#17346B',
      onAccent: '#0E1A33',
      onAccentContainer: '#EDF4FF',
      accentInk: '#9CC7FF',
      accentSoft: 'rgba(124, 179, 255, 0.16)',
      flowerStart: '#E8F2FF',
      flowerEnd: '#689CF0',
    },
  },
  zh: {
    language: 'zh',
    title: 'Китайский стиль',
    subtitle: 'Императорский золотой и киноварь',
    badgeText: 'Киноварь',
    secondaryHex: '#C83E37',
    swatchHex: '#D4A017',
    light: {
      accent: '#C83E37',
      accentHover: '#A9322B',
      accentContainer: '#FCE6C4',
      onAccent: '#FFFFFF',
      onAccentContainer: '#5A2B04',
      accentInk: '#B6322B',
      accentSoft: 'rgba(212, 160, 23, 0.16)',
      flowerStart: '#FFE08A',
      flowerEnd: '#E77B6F',
    },
    dark: {
      accent: '#F5C451',
      accentHover: '#FFD36B',
      accentContainer: '#5E2421',
      onAccent: '#181A1F',
      onAccentContainer: '#FFE9B3',
      accentInk: '#F5C451',
      accentSoft: 'rgba(245, 196, 81, 0.18)',
      flowerStart: '#F8D46B',
      flowerEnd: '#E05B52',
    },
  },
  ja: {
    language: 'ja',
    title: 'Японский дзен',
    subtitle: 'Сакура #FFB7C5 и минимализм',
    badgeText: 'Сакура',
    secondaryHex: '#E58FA2',
    swatchHex: '#FFB7C5',
    light: {
      accent: '#FFB7C5',
      accentHover: '#F59CAE',
      accentContainer: '#FFE6EC',
      onAccent: '#181A1F',
      onAccentContainer: '#571A29',
      accentInk: '#B04661',
      accentSoft: 'rgba(255, 183, 197, 0.34)',
      flowerStart: '#FFDCE4',
      flowerEnd: '#FFB7C5',
    },
    dark: {
      accent: '#FFB7C5',
      accentHover: '#FFC8D3',
      accentContainer: '#5A2835',
      onAccent: '#181A1F',
      onAccentContainer: '#FFE8ED',
      accentInk: '#FFB7C5',
      accentSoft: 'rgba(255, 183, 197, 0.2)',
      flowerStart: '#FFD6DF',
      flowerEnd: '#F29EB1',
    },
  },
  tr: {
    language: 'tr',
    title: 'Турецкий изник',
    subtitle: 'Бирюзовый и глубокий синий',
    badgeText: 'Изник',
    secondaryHex: '#1E3A8A',
    swatchHex: '#0EA5A4',
    light: {
      accent: '#0D9488',
      accentHover: '#0F766E',
      accentContainer: '#CCFBF1',
      onAccent: '#FFFFFF',
      onAccentContainer: '#0C3B4E',
      accentInk: '#0D7F7B',
      accentSoft: 'rgba(13, 148, 136, 0.14)',
      flowerStart: '#7FE3DB',
      flowerEnd: '#3B6FD8',
    },
    dark: {
      accent: '#2DD4BF',
      accentHover: '#5EEAD4',
      accentContainer: '#143963',
      onAccent: '#181A1F',
      onAccentContainer: '#CCFBF1',
      accentInk: '#2DD4BF',
      accentSoft: 'rgba(45, 212, 191, 0.18)',
      flowerStart: '#5EEAD4',
      flowerEnd: '#4B7AE6',
    },
  },
  ar: {
    language: 'ar',
    title: 'Арабский стиль (RTL)',
    subtitle: 'Изумрудный и песочно-золотой',
    badgeText: 'Арабеска',
    secondaryHex: '#D4A853',
    swatchHex: '#107A57',
    light: {
      accent: '#107A57',
      accentHover: '#0C6145',
      accentContainer: '#F4E6C3',
      onAccent: '#FFFFFF',
      onAccentContainer: '#123828',
      accentInk: '#0F7251',
      accentSoft: 'rgba(212, 168, 83, 0.18)',
      flowerStart: '#A7E8CE',
      flowerEnd: '#E6C275',
    },
    dark: {
      accent: '#34D399',
      accentHover: '#6EE7B7',
      accentContainer: '#154736',
      onAccent: '#181A1F',
      onAccentContainer: '#F5E4BA',
      accentInk: '#34D399',
      accentSoft: 'rgba(52, 211, 153, 0.18)',
      flowerStart: '#6EE7B7',
      flowerEnd: '#E2BA68',
    },
  },
  pt: {
    language: 'pt',
    title: 'Португальский азулежу',
    subtitle: 'Океанический синий и терракота',
    badgeText: 'Азулежу',
    secondaryHex: '#C75B39',
    swatchHex: '#1D63B8',
    light: {
      accent: '#1D63B8',
      accentHover: '#175197',
      accentContainer: '#DBEAFE',
      onAccent: '#FFFFFF',
      onAccentContainer: '#142F57',
      accentInk: '#1D63B8',
      accentSoft: 'rgba(199, 91, 57, 0.12)',
      flowerStart: '#93C5FD',
      flowerEnd: '#DF7F5D',
    },
    dark: {
      accent: '#60A5FA',
      accentHover: '#93C5FD',
      accentContainer: '#1E3A63',
      onAccent: '#181A1F',
      onAccentContainer: '#E0EEFF',
      accentInk: '#78B4FC',
      accentSoft: 'rgba(96, 165, 250, 0.18)',
      flowerStart: '#93C5FD',
      flowerEnd: '#E38462',
    },
  },
  kk: {
    language: 'kk',
    title: 'Казахский стиль',
    subtitle: 'Небесно-голубой, золото и орнамент',
    badgeText: 'Ою-өрнек',
    secondaryHex: '#E8B931',
    swatchHex: '#00AFCA',
    light: {
      accent: '#0099BA',
      accentHover: '#007E9A',
      accentContainer: '#D7F4FC',
      onAccent: '#FFFFFF',
      onAccentContainer: '#093B4A',
      accentInk: '#0087A8',
      accentSoft: 'rgba(232, 185, 49, 0.17)',
      flowerStart: '#7ADAF0',
      flowerEnd: '#F2CA52',
    },
    dark: {
      accent: '#38BDF8',
      accentHover: '#7DD3FC',
      accentContainer: '#134157',
      onAccent: '#181A1F',
      onAccentContainer: '#E0F5FE',
      accentInk: '#38BDF8',
      accentSoft: 'rgba(232, 185, 49, 0.18)',
      flowerStart: '#67D4F5',
      flowerEnd: '#F3C84B',
    },
  },
  es: {
    language: 'es',
    title: 'Испанский стиль',
    subtitle: 'Солнечный янтарь и терракота',
    badgeText: 'Янтарь',
    secondaryHex: '#C2410C',
    swatchHex: '#F59E0B',
    light: {
      accent: '#F59E0B',
      accentHover: '#D97706',
      accentContainer: '#FEF0C7',
      onAccent: '#181A1F',
      onAccentContainer: '#62270A',
      accentInk: '#B84B14',
      accentSoft: 'rgba(245, 158, 11, 0.16)',
      flowerStart: '#FCD34D',
      flowerEnd: '#E06C43',
    },
    dark: {
      accent: '#FBBF24',
      accentHover: '#FCD34D',
      accentContainer: '#5E2813',
      onAccent: '#181A1F',
      onAccentContainer: '#FEF3C7',
      accentInk: '#FBBF24',
      accentSoft: 'rgba(251, 191, 36, 0.18)',
      flowerStart: '#FDE68A',
      flowerEnd: '#E8734A',
    },
  },
  ms: {
    language: 'ms',
    title: 'Малайский батик',
    subtitle: 'Тропический изумруд и золотой узор',
    badgeText: 'Батик',
    secondaryHex: '#D4A017',
    swatchHex: '#0F8B6D',
    light: {
      accent: '#0F8B6D',
      accentHover: '#0B6F57',
      accentContainer: '#D7F5EA',
      onAccent: '#FFFFFF',
      onAccentContainer: '#083B2E',
      accentInk: '#0B745B',
      accentSoft: 'rgba(15, 139, 109, 0.14)',
      flowerStart: '#9CEAD1',
      flowerEnd: '#E8C15A',
    },
    dark: {
      accent: '#34D399',
      accentHover: '#6EE7B7',
      accentContainer: '#114235',
      onAccent: '#10241C',
      onAccentContainer: '#DCFCE7',
      accentInk: '#34D399',
      accentSoft: 'rgba(212, 160, 23, 0.18)',
      flowerStart: '#6EE7B7',
      flowerEnd: '#E5BC54',
    },
  },
  mn: {
    language: 'mn',
    title: 'Монгольская степь',
    subtitle: 'Степное небо, бронза и традиционный меандр',
    badgeText: 'Хээ',
    secondaryHex: '#B87333',
    swatchHex: '#2C7BB6',
    light: {
      accent: '#2C7BB6',
      accentHover: '#226191',
      accentContainer: '#F5E6D3',
      onAccent: '#FFFFFF',
      onAccentContainer: '#4A2B11',
      accentInk: '#236598',
      accentSoft: 'rgba(184, 115, 51, 0.14)',
      flowerStart: '#A8D8FA',
      flowerEnd: '#CD8B4E',
    },
    dark: {
      accent: '#63B3ED',
      accentHover: '#90CDF4',
      accentContainer: '#1B3B59',
      onAccent: '#102133',
      onAccentContainer: '#FBE9D7',
      accentInk: '#7DC2F5',
      accentSoft: 'rgba(205, 139, 78, 0.18)',
      flowerStart: '#90CDF4',
      flowerEnd: '#D6975B',
    },
  },
  uk: {
    language: 'uk',
    title: 'Украинский стиль',
    subtitle: 'Лазурно-небесный, пшенично-золотой и вышиванка',
    badgeText: 'Вышиванка',
    secondaryHex: '#EAB308',
    swatchHex: '#0066CC',
    light: {
      accent: '#0066CC',
      accentHover: '#0052A3',
      accentContainer: '#FEF3C7',
      onAccent: '#FFFFFF',
      onAccentContainer: '#422006',
      accentInk: '#0057B7',
      accentSoft: 'rgba(234, 179, 8, 0.16)',
      flowerStart: '#93C5FD',
      flowerEnd: '#FACC15',
    },
    dark: {
      accent: '#60A5FA',
      accentHover: '#93C5FD',
      accentContainer: '#1E3A8A',
      onAccent: '#0F172A',
      onAccentContainer: '#FEF08A',
      accentInk: '#FACC15',
      accentSoft: 'rgba(250, 204, 21, 0.16)',
      flowerStart: '#60A5FA',
      flowerEnd: '#FDE047',
    },
  },
  en: {
    language: 'en',
    title: 'Королевский стиль',
    subtitle: 'Королевский тёмно-синий и алый акцент',
    badgeText: 'Royal',
    secondaryHex: '#C8102E',
    swatchHex: '#1B3B82',
    light: {
      accent: '#1B3B82',
      accentHover: '#152E66',
      accentContainer: '#FCE7EA',
      onAccent: '#FFFFFF',
      onAccentContainer: '#690818',
      accentInk: '#1B3B82',
      accentSoft: 'rgba(200, 16, 46, 0.12)',
      flowerStart: '#9FB8F5',
      flowerEnd: '#E56B7F',
    },
    dark: {
      accent: '#6B9BFF',
      accentHover: '#8EB3FF',
      accentContainer: '#1D2F5E',
      onAccent: '#0F172A',
      onAccentContainer: '#FFE4E8',
      accentInk: '#93B8FF',
      accentSoft: 'rgba(244, 63, 94, 0.18)',
      flowerStart: '#8EB3FF',
      flowerEnd: '#FB7185',
    },
  },
  el: {
    language: 'el',
    title: 'Греческий меандр',
    subtitle: 'Эгейский синий и мраморно-белый орнамент',
    badgeText: 'Эгея',
    secondaryHex: '#E2E8F0',
    swatchHex: '#0D5EAF',
    light: {
      accent: '#0D5EAF',
      accentHover: '#0A4B8C',
      accentContainer: '#E0F0FF',
      onAccent: '#FFFFFF',
      onAccentContainer: '#082F59',
      accentInk: '#0D5EAF',
      accentSoft: 'rgba(13, 94, 175, 0.12)',
      flowerStart: '#E2EEFF',
      flowerEnd: '#7CC0F5',
    },
    dark: {
      accent: '#5EB1FF',
      accentHover: '#87C6FF',
      accentContainer: '#153B66',
      onAccent: '#0A192F',
      onAccentContainer: '#EBF5FF',
      accentInk: '#7CC2FF',
      accentSoft: 'rgba(94, 177, 255, 0.16)',
      flowerStart: '#E6F2FF',
      flowerEnd: '#5EB1FF',
    },
  },
  fr: {
    language: 'fr',
    title: 'Парижский шарм',
    subtitle: 'Парижский индиго и нежно-лавандовый',
    badgeText: 'Париж',
    secondaryHex: '#C4B5FD',
    swatchHex: '#3B499B',
    light: {
      accent: '#3B499B',
      accentHover: '#2E3A7D',
      accentContainer: '#EDE9FE',
      onAccent: '#FFFFFF',
      onAccentContainer: '#2E1065',
      accentInk: '#4338CA',
      accentSoft: 'rgba(167, 139, 250, 0.16)',
      flowerStart: '#DDD6FE',
      flowerEnd: '#818CF8',
    },
    dark: {
      accent: '#A78BFA',
      accentHover: '#C4B5FD',
      accentContainer: '#312E81',
      onAccent: '#1E1B4B',
      onAccentContainer: '#F5F3FF',
      accentInk: '#C4B5FD',
      accentSoft: 'rgba(167, 139, 250, 0.18)',
      flowerStart: '#C4B5FD',
      flowerEnd: '#818CF8',
    },
  },
  de: {
    language: 'de',
    title: 'Немецкий Баухаус',
    subtitle: 'Строгий графит, тёплый янтарь и минимализм',
    badgeText: 'Bauhaus',
    secondaryHex: '#D97706',
    swatchHex: '#334155',
    light: {
      accent: '#334155',
      accentHover: '#1E293B',
      accentContainer: '#FEF3C7',
      onAccent: '#FFFFFF',
      onAccentContainer: '#451A03',
      accentInk: '#B45309',
      accentSoft: 'rgba(217, 119, 6, 0.14)',
      flowerStart: '#CBD5E1',
      flowerEnd: '#F59E0B',
    },
    dark: {
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentContainer: '#292D36',
      onAccent: '#181A1F',
      onAccentContainer: '#FEF3C7',
      accentInk: '#FBBF24',
      accentSoft: 'rgba(245, 158, 11, 0.16)',
      flowerStart: '#94A3B8',
      flowerEnd: '#F59E0B',
    },
  },
  ka: {
    language: 'ka',
    title: 'Грузинский стиль',
    subtitle: 'Бордово-винный и тёплый терракотовый',
    badgeText: 'Саперави',
    secondaryHex: '#D96B43',
    swatchHex: '#8C1D3A',
    light: {
      accent: '#8C1D3A',
      accentHover: '#70152D',
      accentContainer: '#FCE7DF',
      onAccent: '#FFFFFF',
      onAccentContainer: '#5C190B',
      accentInk: '#8C1D3A',
      accentSoft: 'rgba(217, 107, 67, 0.15)',
      flowerStart: '#F5B8C6',
      flowerEnd: '#E58F6E',
    },
    dark: {
      accent: '#FB7185',
      accentHover: '#FDA4AF',
      accentContainer: '#5A1629',
      onAccent: '#2A0912',
      onAccentContainer: '#FFE4E6',
      accentInk: '#FDA4AF',
      accentSoft: 'rgba(217, 107, 67, 0.18)',
      flowerStart: '#FB7185',
      flowerEnd: '#FDBA74',
    },
  },
  az: {
    language: 'az',
    title: 'Азербайджанский стиль',
    subtitle: 'Каспийский бирюзовый, алый и изумрудный',
    badgeText: 'Бута',
    secondaryHex: '#E11D48',
    swatchHex: '#0097A7',
    light: {
      accent: '#0097A7',
      accentHover: '#007C8A',
      accentContainer: '#D1FAE5',
      onAccent: '#FFFFFF',
      onAccentContainer: '#064E3B',
      accentInk: '#007C8A',
      accentSoft: 'rgba(225, 29, 72, 0.13)',
      flowerStart: '#67E8F9',
      flowerEnd: '#34D399',
    },
    dark: {
      accent: '#22D3EE',
      accentHover: '#67E8F9',
      accentContainer: '#0F4C5C',
      onAccent: '#0B1E24',
      onAccentContainer: '#CFFAFE',
      accentInk: '#34D399',
      accentSoft: 'rgba(244, 63, 94, 0.16)',
      flowerStart: '#22D3EE',
      flowerEnd: '#34D399',
    },
  },
  be: {
    language: 'be',
    title: 'Белорусский стиль',
    subtitle: 'Васильковый и льняной белый с орнаментом',
    badgeText: 'Василёк',
    secondaryHex: '#DC2626',
    swatchHex: '#2563EB',
    light: {
      accent: '#2563EB',
      accentHover: '#1D4ED8',
      accentContainer: '#EFF6FF',
      onAccent: '#FFFFFF',
      onAccentContainer: '#1E3A8A',
      accentInk: '#2563EB',
      accentSoft: 'rgba(37, 99, 235, 0.12)',
      flowerStart: '#E2E8F0',
      flowerEnd: '#60A5FA',
    },
    dark: {
      accent: '#60A5FA',
      accentHover: '#93C5FD',
      accentContainer: '#1E3A8A',
      onAccent: '#0F172A',
      onAccentContainer: '#EFF6FF',
      accentInk: '#93C5FD',
      accentSoft: 'rgba(96, 165, 250, 0.16)',
      flowerStart: '#E2E8F0',
      flowerEnd: '#60A5FA',
    },
  },
  bg: {
    language: 'bg',
    title: 'Болгарская долина',
    subtitle: 'Розовый и изумрудный акцент',
    badgeText: 'Роза',
    secondaryHex: '#059669',
    swatchHex: '#D81B60',
    light: {
      accent: '#D81B60',
      accentHover: '#B3144F',
      accentContainer: '#D1FAE5',
      onAccent: '#FFFFFF',
      onAccentContainer: '#064E3B',
      accentInk: '#059669',
      accentSoft: 'rgba(216, 27, 96, 0.12)',
      flowerStart: '#F9A8D4',
      flowerEnd: '#34D399',
    },
    dark: {
      accent: '#F472B6',
      accentHover: '#F9A8D4',
      accentContainer: '#114232',
      onAccent: '#230916',
      onAccentContainer: '#D1FAE5',
      accentInk: '#34D399',
      accentSoft: 'rgba(244, 114, 182, 0.17)',
      flowerStart: '#F472B6',
      flowerEnd: '#34D399',
    },
  },
  bs: {
    language: 'bs',
    title: 'Боснийский стиль',
    subtitle: 'Глубокий сапфировый и золотой',
    badgeText: 'Сапфир',
    secondaryHex: '#EAB308',
    swatchHex: '#1E40AF',
    light: {
      accent: '#1E40AF',
      accentHover: '#1E3A8A',
      accentContainer: '#FEF3C7',
      onAccent: '#FFFFFF',
      onAccentContainer: '#451A03',
      accentInk: '#1E40AF',
      accentSoft: 'rgba(234, 179, 8, 0.16)',
      flowerStart: '#93C5FD',
      flowerEnd: '#FACC15',
    },
    dark: {
      accent: '#60A5FA',
      accentHover: '#93C5FD',
      accentContainer: '#1E3A8A',
      onAccent: '#0F172A',
      onAccentContainer: '#FEF3C7',
      accentInk: '#FBBF24',
      accentSoft: 'rgba(250, 204, 21, 0.16)',
      flowerStart: '#60A5FA',
      flowerEnd: '#FBBF24',
    },
  },
  it: {
    language: 'it',
    title: 'Итальянская Тоскана',
    subtitle: 'Оливковый, терракотовый и кремовый',
    badgeText: 'Тоскана',
    secondaryHex: '#C2410C',
    swatchHex: '#4D7C0F',
    light: {
      accent: '#4D7C0F',
      accentHover: '#3F6212',
      accentContainer: '#FEF3E2',
      onAccent: '#FFFFFF',
      onAccentContainer: '#6C2710',
      accentInk: '#4D7C0F',
      accentSoft: 'rgba(194, 65, 12, 0.13)',
      flowerStart: '#BEF264',
      flowerEnd: '#EA580C',
    },
    dark: {
      accent: '#A3E635',
      accentHover: '#BEF264',
      accentContainer: '#2E4713',
      onAccent: '#1A240B',
      onAccentContainer: '#FEF3E2',
      accentInk: '#BEF264',
      accentSoft: 'rgba(234, 88, 12, 0.18)',
      flowerStart: '#A3E635',
      flowerEnd: '#FB923C',
    },
  },
  ky: {
    language: 'ky',
    title: 'Киргизский Тянь-Шань',
    subtitle: 'Небесно-бирюзовый и солнечный золотой',
    badgeText: 'Түндүк',
    secondaryHex: '#EAB308',
    swatchHex: '#0284C7',
    light: {
      accent: '#0284C7',
      accentHover: '#0369A1',
      accentContainer: '#FEF3C7',
      onAccent: '#FFFFFF',
      onAccentContainer: '#451A03',
      accentInk: '#0284C7',
      accentSoft: 'rgba(234, 179, 8, 0.16)',
      flowerStart: '#7DD3FC',
      flowerEnd: '#FBBF24',
    },
    dark: {
      accent: '#38BDF8',
      accentHover: '#7DD3FC',
      accentContainer: '#0C4A6E',
      onAccent: '#0B1E29',
      onAccentContainer: '#FEF3C7',
      accentInk: '#FCD34D',
      accentSoft: 'rgba(251, 191, 36, 0.17)',
      flowerStart: '#38BDF8',
      flowerEnd: '#FCD34D',
    },
  },
  nl: {
    language: 'nl',
    title: 'Нидерландский стиль',
    subtitle: 'Ярко-оранжевый и морской синий',
    badgeText: 'Оранж',
    secondaryHex: '#1D4ED8',
    swatchHex: '#EA580C',
    light: {
      accent: '#EA580C',
      accentHover: '#C2410C',
      accentContainer: '#DBEAFE',
      onAccent: '#FFFFFF',
      onAccentContainer: '#1E3A8A',
      accentInk: '#C2410C',
      accentSoft: 'rgba(234, 88, 12, 0.14)',
      flowerStart: '#FDBA74',
      flowerEnd: '#60A5FA',
    },
    dark: {
      accent: '#FB923C',
      accentHover: '#FDBA74',
      accentContainer: '#1E3A8A',
      onAccent: '#231308',
      onAccentContainer: '#FFEDD5',
      accentInk: '#FDBA74',
      accentSoft: 'rgba(251, 146, 60, 0.18)',
      flowerStart: '#FB923C',
      flowerEnd: '#60A5FA',
    },
  },
  ne: {
    language: 'ne',
    title: 'Непальские Гималаи',
    subtitle: 'Гималайский синий и малиновый',
    badgeText: 'Гималаи',
    secondaryHex: '#DC143C',
    swatchHex: '#1E3A8A',
    light: {
      accent: '#1E3A8A',
      accentHover: '#172E6E',
      accentContainer: '#FFE4E8',
      onAccent: '#FFFFFF',
      onAccentContainer: '#7F1D1D',
      accentInk: '#1E3A8A',
      accentSoft: 'rgba(220, 20, 60, 0.13)',
      flowerStart: '#93C5FD',
      flowerEnd: '#F43F5E',
    },
    dark: {
      accent: '#F43F5E',
      accentHover: '#FB7185',
      accentContainer: '#1E3A8A',
      onAccent: '#2A0912',
      onAccentContainer: '#FFE4E6',
      accentInk: '#FDA4AF',
      accentSoft: 'rgba(244, 63, 94, 0.18)',
      flowerStart: '#60A5FA',
      flowerEnd: '#F43F5E',
    },
  },
  hi: {
    language: 'hi',
    title: 'Индийская мандала',
    subtitle: 'Шафрановый, золотой и бирюзовый',
    badgeText: 'Мандала',
    secondaryHex: '#0D9488',
    swatchHex: '#EA580C',
    light: {
      accent: '#EA580C',
      accentHover: '#C2410C',
      accentContainer: '#CCFBF1',
      onAccent: '#FFFFFF',
      onAccentContainer: '#134E4A',
      accentInk: '#0F766E',
      accentSoft: 'rgba(245, 158, 11, 0.16)',
      flowerStart: '#FCD34D',
      flowerEnd: '#14B8A6',
    },
    dark: {
      accent: '#F59E0B',
      accentHover: '#FBBF24',
      accentContainer: '#134E4A',
      onAccent: '#231807',
      onAccentContainer: '#CCFBF1',
      accentInk: '#2DD4BF',
      accentSoft: 'rgba(245, 158, 11, 0.18)',
      flowerStart: '#FBBF24',
      flowerEnd: '#2DD4BF',
    },
  },
};

export function getActiveCulturalTheme(
  responseLanguage: import('../types/chat').ResponseLanguage | undefined,
  autoCountryStyle: boolean | undefined
): CulturalThemeMeta | null {
  if (!autoCountryStyle || !responseLanguage) return null;
  if (responseLanguage === 'zh-TW') {
    return CULTURAL_COUNTRY_THEMES.zh;
  }
  if (responseLanguage in CULTURAL_COUNTRY_THEMES) {
    return CULTURAL_COUNTRY_THEMES[
      responseLanguage as CulturalThemeMeta['language']
    ];
  }
  return null;
}

export const KEBAB_TEA_THEME = {
  id: 'kebab-tea' as const,
  title: 'Кебаб с Чаем',
  subtitle: 'Эксклюзивная пряная янтарно-чайная тема',
  badgeText: 'Кебаб с Чаем',
  secondaryHex: '#D97706',
  swatchHex: '#C2591C',
  light: {
    accent: '#C2591C',
    accentHover: '#9A4312',
    accentContainer: '#FFE4C4',
    onAccent: '#FFFFFF',
    onAccentContainer: '#4A1E04',
    accentInk: '#B44B10',
    accentSoft: 'rgba(194, 89, 28, 0.14)',
    flowerStart: '#FCD34D',
    flowerEnd: '#C2591C',
  },
  dark: {
    accent: '#F59E0B',
    accentHover: '#FBBF24',
    accentContainer: '#5C2A0E',
    onAccent: '#291304',
    onAccentContainer: '#FFE8CC',
    accentInk: '#FBBF24',
    accentSoft: 'rgba(245, 158, 11, 0.18)',
    flowerStart: '#F59E0B',
    flowerEnd: '#D97706',
  },
};

export const NEW_YEAR_THEME = {
  id: 'new-year' as const,
  title: 'Новогодняя тема',
  subtitle: 'Зимний хвойно-сапфировый глянец, мягкий снег и тёплые золотые гирлянды',
  badgeText: 'Новый Год',
  secondaryHex: '#E11D48',
  swatchHex: '#0F766E',
  light: {
    accent: '#0F766E',
    accentHover: '#115E59',
    accentContainer: '#CCFBF1',
    onAccent: '#FFFFFF',
    onAccentContainer: '#042F2E',
    accentInk: '#0D9488',
    accentSoft: 'rgba(15, 118, 110, 0.14)',
    flowerStart: '#F59E0B',
    flowerEnd: '#0F766E',
  },
  dark: {
    accent: '#34D399',
    accentHover: '#6EE7B7',
    accentContainer: '#0B3B36',
    onAccent: '#04231F',
    onAccentContainer: '#D1FAE5',
    accentInk: '#5EEAD4',
    accentSoft: 'rgba(52, 211, 153, 0.18)',
    flowerStart: '#FBBF24',
    flowerEnd: '#10B981',
  },
};

export function applyAccentCssVariables(
  paletteId: AccentPalette,
  isDark: boolean,
  responseLanguage?: import('../types/chat').ResponseLanguage,
  autoCountryStyle?: boolean,
  incognitoMode?: boolean,
  specialChatTheme?: 'kebab-tea' | 'new-year' | null
) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (incognitoMode) {
    root.style.setProperty('--accent-color', '#8E96A4');
    root.style.setProperty('--m3-accent', '#8E96A4');
    root.style.setProperty('--m3-accent-hover', '#A4ACB9');
    root.style.setProperty('--m3-accent-container', '#2B2F37');
    root.style.setProperty('--m3-on-accent', '#111317');
    root.style.setProperty('--m3-on-accent-container', '#ECEEF2');
    root.style.setProperty('--m3-accent-ink', '#B4BAC6');
    root.style.setProperty('--m3-accent-soft', 'rgba(160, 168, 182, 0.14)');
    root.style.setProperty('--m3-logo-flower-start', '#5C626E');
    root.style.setProperty('--m3-logo-flower-end', '#3F444E');
    root.style.setProperty('--m3-cultural-secondary', '#7D8594');
    root.dataset.accentPalette = 'graphite';
    delete root.dataset.culturalTheme;
    return;
  }

  if (specialChatTheme === 'new-year') {
    const tokens = isDark ? NEW_YEAR_THEME.dark : NEW_YEAR_THEME.light;
    root.style.setProperty('--accent-color', tokens.accent);
    root.style.setProperty('--m3-accent', tokens.accent);
    root.style.setProperty('--m3-accent-hover', tokens.accentHover);
    root.style.setProperty('--m3-accent-container', tokens.accentContainer);
    root.style.setProperty('--m3-on-accent', tokens.onAccent);
    root.style.setProperty('--m3-on-accent-container', tokens.onAccentContainer);
    root.style.setProperty('--m3-accent-ink', tokens.accentInk);
    root.style.setProperty('--m3-accent-soft', tokens.accentSoft);
    root.style.setProperty('--m3-logo-flower-start', tokens.flowerStart);
    root.style.setProperty('--m3-logo-flower-end', tokens.flowerEnd);
    root.style.setProperty('--m3-cultural-secondary', NEW_YEAR_THEME.secondaryHex);
    root.dataset.accentPalette = 'emerald';
    root.dataset.culturalTheme = 'new-year';
    return;
  }

  if (specialChatTheme === 'kebab-tea') {
    const tokens = isDark ? KEBAB_TEA_THEME.dark : KEBAB_TEA_THEME.light;
    root.style.setProperty('--accent-color', tokens.accent);
    root.style.setProperty('--m3-accent', tokens.accent);
    root.style.setProperty('--m3-accent-hover', tokens.accentHover);
    root.style.setProperty('--m3-accent-container', tokens.accentContainer);
    root.style.setProperty('--m3-on-accent', tokens.onAccent);
    root.style.setProperty('--m3-on-accent-container', tokens.onAccentContainer);
    root.style.setProperty('--m3-accent-ink', tokens.accentInk);
    root.style.setProperty('--m3-accent-soft', tokens.accentSoft);
    root.style.setProperty('--m3-logo-flower-start', tokens.flowerStart);
    root.style.setProperty('--m3-logo-flower-end', tokens.flowerEnd);
    root.style.setProperty('--m3-cultural-secondary', KEBAB_TEA_THEME.secondaryHex);
    root.dataset.accentPalette = 'orange';
    root.dataset.culturalTheme = 'kebab-tea';
    return;
  }

  const cultural = getActiveCulturalTheme(responseLanguage, autoCountryStyle);
  const normalized = normalizeAccentPalette(paletteId);
  const palette =
    ACCENT_PALETTES.find((p) => p.id === normalized) ?? ACCENT_PALETTES[0];
  const tokens = cultural
    ? isDark
      ? cultural.dark
      : cultural.light
    : isDark
    ? palette.dark
    : palette.light;
  root.style.setProperty('--accent-color', tokens.accent);
  root.style.setProperty('--m3-accent', tokens.accent);
  root.style.setProperty('--m3-accent-hover', tokens.accentHover);
  root.style.setProperty('--m3-accent-container', tokens.accentContainer);
  root.style.setProperty('--m3-on-accent', tokens.onAccent);
  root.style.setProperty('--m3-on-accent-container', tokens.onAccentContainer);
  root.style.setProperty('--m3-accent-ink', tokens.accentInk);
  root.style.setProperty('--m3-accent-soft', tokens.accentSoft);
  root.style.setProperty('--m3-logo-flower-start', tokens.flowerStart);
  root.style.setProperty('--m3-logo-flower-end', tokens.flowerEnd);
  root.style.setProperty(
    '--m3-cultural-secondary',
    cultural ? cultural.secondaryHex : tokens.accent
  );
  root.dataset.accentPalette = palette.id;
  if (cultural) {
    root.dataset.culturalTheme = cultural.language;
  } else {
    delete root.dataset.culturalTheme;
  }
}

export function applyIconStyleAttribute(iconStyle: IconStyleOption) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.iconStyle = normalizeIconStyle(iconStyle);
}

export function applyLogoShapeAttribute(logoShape: LogoShapeOption) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.logoShape = normalizeLogoShape(logoShape);
}

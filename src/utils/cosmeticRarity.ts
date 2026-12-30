export type CosmeticRarityId =
  | 'common'
  | 'rare'
  | 'epic'
  | 'mythic'
  | 'legendary'
  | 'exclusive';

export interface CosmeticRarityMeta {
  id: CosmeticRarityId;
  label: string;
  shortLabel: string;
  score: number;
  hex: string;
  badgeClass: string;
  cardGlowClass: string;
  filterActiveClass: string;
}

export const COSMETIC_RARITY_ORDER: CosmeticRarityId[] = [
  'common',
  'rare',
  'epic',
  'mythic',
  'legendary',
  'exclusive',
];

export const COSMETIC_RARITY_META: Record<CosmeticRarityId, CosmeticRarityMeta> = {
  common: {
    id: 'common',
    label: 'Обычный',
    shortLabel: 'Обычный',
    score: 1,
    hex: '#94A3B8',
    badgeClass:
      'bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-400/35',
    cardGlowClass: 'rarity-card-common',
    filterActiveClass:
      'bg-slate-600 text-white border-slate-500 shadow-[0_2px_10px_rgba(148,163,184,0.3)]',
  },
  rare: {
    id: 'rare',
    label: 'Редкий',
    shortLabel: 'Редкий',
    score: 2,
    hex: '#3B82F6',
    badgeClass:
      'bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-400/45 shadow-[0_0_10px_rgba(59,130,246,0.2)]',
    cardGlowClass: 'rarity-card-rare',
    filterActiveClass:
      'bg-blue-600 text-white border-blue-500 shadow-[0_2px_12px_rgba(59,130,246,0.38)]',
  },
  epic: {
    id: 'epic',
    label: 'Эпический',
    shortLabel: 'Эпический',
    score: 3,
    hex: '#A855F7',
    badgeClass:
      'bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-400/45 shadow-[0_0_10px_rgba(168,85,247,0.24)]',
    cardGlowClass: 'rarity-card-epic',
    filterActiveClass:
      'bg-purple-600 text-white border-purple-500 shadow-[0_2px_12px_rgba(168,85,247,0.4)]',
  },
  mythic: {
    id: 'mythic',
    label: 'Мифический',
    shortLabel: 'Мифический',
    score: 4,
    hex: '#EF4444',
    badgeClass:
      'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-400/50 shadow-[0_0_12px_rgba(239,68,68,0.26)]',
    cardGlowClass: 'rarity-card-mythic',
    filterActiveClass:
      'bg-rose-600 text-white border-rose-500 shadow-[0_2px_12px_rgba(239,68,68,0.42)]',
  },
  legendary: {
    id: 'legendary',
    label: 'Легендарный',
    shortLabel: 'Легендарный',
    score: 5,
    hex: '#F59E0B',
    badgeClass:
      'bg-amber-500/18 text-amber-700 dark:text-amber-300 border border-amber-400/55 shadow-[0_0_14px_rgba(245,158,11,0.3)]',
    cardGlowClass: 'rarity-card-legendary',
    filterActiveClass:
      'bg-amber-500 text-[#1A1204] border-amber-400 shadow-[0_2px_14px_rgba(245,158,11,0.46)]',
  },
  exclusive: {
    id: 'exclusive',
    label: 'Эксклюзивный',
    shortLabel: 'Эксклюзив',
    score: 6,
    hex: '#EC4899',
    badgeClass: 'rarity-exclusive-badge text-white border border-white/40',
    cardGlowClass: 'rarity-card-exclusive',
    filterActiveClass:
      'rarity-exclusive-badge text-white border-white/50 shadow-[0_2px_16px_rgba(236,72,153,0.45)]',
  },
};

export function getCosmeticRarityScore(rarity: CosmeticRarityId): number {
  return COSMETIC_RARITY_META[rarity]?.score ?? 1;
}

export function normalizeLegacyRarity(
  raw?: string | null,
  priceHint = 0
): CosmeticRarityId {
  const s = (raw || '').toLowerCase();
  if (s.includes('эксклюз') || s === 'exclusive') return 'exclusive';
  if (s.includes('легенд') || s === 'legendary') return 'legendary';
  if (s.includes('миф') || s === 'mythic') return 'mythic';
  if (s.includes('эпич') || s === 'epic') return 'epic';
  if (s.includes('редк') || s === 'rare') return 'rare';
  if (s.includes('обыч') || s === 'common') return 'common';
  if (priceHint >= 200) return 'exclusive';
  if (priceHint >= 110) return 'legendary';
  if (priceHint >= 75) return 'mythic';
  if (priceHint >= 45) return 'epic';
  if (priceHint >= 20) return 'rare';
  return 'common';
}

const FRAME_RARITY_MAP: Record<string, CosmeticRarityId> = {
  'frost-crystal': 'common',
  'snowy-pine': 'rare',
  'midnight-emerald': 'rare',
  'cocoa-steam': 'common',
  'aurora-crown': 'epic',
  'neon-cyber': 'epic',
  'ruby-ember': 'mythic',
  'solar-eclipse': 'mythic',
  'dragon-gold': 'legendary',
  'cosmic-void': 'legendary',
  'diamond-vip': 'exclusive',
  'titanium-jar': 'exclusive',
  'pixel-8bit-freiberg': 'exclusive',
  'pixel-denis-exe': 'mythic',
  'season1-vanguard': 'epic',
  'season1-champion': 'exclusive',
  'gemini-nova': 'exclusive',
  'cyber-aurora-frame': 'epic',
  'golden-halo-frame': 'legendary',
  'pixel-prism-frame': 'rare',
  'toxic-neon-frame': 'mythic',
  'starlight-2027-frame': 'legendary',
  'frost-crystal-frame': 'epic',
  'champagne-aura-frame': 'legendary',
  'ruby-garland-frame': 'epic',
};

export function getFrameRarity(frameId: string, legacyRarity?: string): CosmeticRarityId {
  if (FRAME_RARITY_MAP[frameId]) return FRAME_RARITY_MAP[frameId];
  return normalizeLegacyRarity(legacyRarity);
}

const PROFILE_THEME_RARITY_MAP: Record<string, CosmeticRarityId> = {
  'freiberg-midnight': 'common',
  'cyber-berlin': 'rare',
  'sakura-gold': 'epic',
  'emerald-matrix': 'epic',
  'sunset-istanbul': 'mythic',
  'arctic-neon': 'mythic',
  'obsidian-dragon': 'legendary',
  'cosmic-titanium': 'exclusive',
};

export function getProfileThemeRarity(
  themeId: string,
  legacyRarity?: string,
  priceHint = 0
): CosmeticRarityId {
  if (PROFILE_THEME_RARITY_MAP[themeId]) return PROFILE_THEME_RARITY_MAP[themeId];
  return normalizeLegacyRarity(legacyRarity, priceHint);
}

const ANIMATED_BG_RARITY_MAP: Record<string, CosmeticRarityId> = {
  'aurora-live': 'rare',
  'freiberg-snow': 'epic',
  'space-particles': 'mythic',
  'hyperos-liquid': 'mythic',
  'cyber-grid-live': 'legendary',
  'oneshot-rain': 'exclusive',
  'new-year-snow': 'exclusive',
  'season1-neon-grid': 'exclusive',
  'gemini-mesh': 'mythic',
  'cyberpunk-synth-rain': 'legendary',
  'golden-stardust': 'exclusive',
  'emerald-pulse': 'rare',
};

export function getAnimatedBgRarity(bgId: string, priceHint = 0): CosmeticRarityId {
  if (ANIMATED_BG_RARITY_MAP[bgId]) return ANIMATED_BG_RARITY_MAP[bgId];
  return normalizeLegacyRarity(undefined, priceHint);
}

const CHAT_BG_RARITY_MAP: Record<string, CosmeticRarityId> = {
  'midnight-grid': 'common',
  'paper-dots': 'common',
  'forest-mist': 'rare',
  'freiberg-dusk': 'rare',
  'sunset-amber': 'epic',
  'emerald-night': 'epic',
  'royal-indigo': 'mythic',
  'neon-matrix': 'mythic',
  'cyberpunk-grid': 'legendary',
  'cosmic-prism': 'legendary',
  'stellar-obsidian': 'exclusive',
};

export function getChatBgRarity(bgId: string, priceHint = 0): CosmeticRarityId {
  if (CHAT_BG_RARITY_MAP[bgId]) return CHAT_BG_RARITY_MAP[bgId];
  return normalizeLegacyRarity(undefined, priceHint);
}

const BUBBLE_RARITY_MAP: Record<string, CosmeticRarityId> = {
  'material-you': 'common',
  minimal: 'common',
  soft: 'common',
  classic: 'rare',
  sharp: 'rare',
  messenger: 'epic',
  glass: 'epic',
  gradient: 'mythic',
  neon: 'legendary',
  cyberpunk: 'exclusive',
};

export function getBubbleRarity(bubbleId: string, priceHint = 0): CosmeticRarityId {
  if (BUBBLE_RARITY_MAP[bubbleId]) return BUBBLE_RARITY_MAP[bubbleId];
  return normalizeLegacyRarity(undefined, priceHint);
}

const ORNAMENT_RARITY_MAP: Record<string, CosmeticRarityId> = {
  clover: 'common',
  snowflake: 'rare',
  headphones: 'rare',
  cat: 'epic',
  fire: 'mythic',
  katana: 'mythic',
  diamond: 'legendary',
  rocket: 'legendary',
  crown: 'exclusive',
  'pixel-8bit-crown': 'exclusive',
  'cyber-visor-pro': 'epic',
  'gemini-crown-orb': 'exclusive',
  'golden-aura-ring': 'legendary',
  'pixel-shades-retro': 'common',
  'emerald-clover-pin': 'common',
  'neon-cat-headphones': 'mythic',
  'hologram-halo-pro': 'legendary',
  'toxic-flame-crest': 'mythic',
};

export function getOrnamentRarity(ornamentId: string, priceHint = 0): CosmeticRarityId {
  if (ORNAMENT_RARITY_MAP[ornamentId]) return ORNAMENT_RARITY_MAP[ornamentId];
  return normalizeLegacyRarity(undefined, priceHint);
}

const TITLE_RARITY_MAP: Record<string, CosmeticRarityId> = {
  'Любитель ОРЕТМ': 'common',
  'Повелитель Чата': 'rare',
  'Друг Оретма': 'rare',
  'VIP-исследователь': 'epic',
  'Легенда Фрайберга': 'mythic',
  'Император Оретмиков': 'legendary',
  'Мастер ZIORDR': 'legendary',
  'Покоритель Титановой Банки': 'exclusive',
  GEOGRAPHY_SURVIVOR: 'mythic',
  THISISNOTTHEENDYET: 'exclusive',
  SYSTEM_BREAKER: 'exclusive',
  'Враг Партии №1': 'exclusive',
  'Ветеран Сезона 1': 'epic',
  'Чемпион Сезона 1': 'exclusive',
  'Властелин Артефактов': 'legendary',
  'Тень Фрайберга': 'exclusive',
  'Магистр Глубокого Анализа': 'mythic',
  'Пиксельный Магнат €': 'legendary',
};

export function getTitleRarity(titleValue: string, priceHint = 0): CosmeticRarityId {
  if (TITLE_RARITY_MAP[titleValue]) return TITLE_RARITY_MAP[titleValue];
  if (priceHint >= 200) return 'exclusive';
  if (priceHint >= 120) return 'legendary';
  if (priceHint >= 75) return 'mythic';
  if (priceHint >= 45) return 'epic';
  if (priceHint >= 20) return 'rare';
  return 'common';
}

const NICKNAME_RARITY_MAP: Record<string, CosmeticRarityId> = {
  standard: 'common',
  gold: 'epic',
  emerald: 'rare',
  diamond: 'mythic',
  ruby: 'epic',
  neon: 'mythic',
  aurora: 'legendary',
  plasma: 'legendary',
  'cyber-blue': 'rare',
  gemini: 'exclusive',
  rainbow: 'exclusive',
  titanium: 'exclusive',
};

export function getNicknameColorRarity(colorId: string, priceHint = 0): CosmeticRarityId {
  if (NICKNAME_RARITY_MAP[colorId]) return NICKNAME_RARITY_MAP[colorId];
  return normalizeLegacyRarity(undefined, priceHint);
}

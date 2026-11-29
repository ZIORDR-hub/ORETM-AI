import type {
  FreeImageModelId,
  GenerationBanState,
  ImageModelId,
  VideoModelId,
} from '../types/chat';

export interface ImageModelCatalogItem {
  id: ImageModelId;
  label: string;
  tier: 'free' | 'premium';
  badge: string;
}

export const FREE_IMAGE_MODELS: ImageModelCatalogItem[] = [
  { id: 'flux', label: 'Flux Schnell', tier: 'free', badge: 'Бесплатно' },
  {
    id: 'flux-realism',
    label: 'Flux Realism',
    tier: 'free',
    badge: 'Бесплатно',
  },
  { id: 'turbo', label: 'SDXL Turbo', tier: 'free', badge: 'Бесплатно' },
];

export const PREMIUM_IMAGE_MODELS: ImageModelCatalogItem[] = [
  {
    id: 'imagen-3',
    label: 'Imagen 3 (Google)',
    tier: 'premium',
    badge: 'Премиум ORETM',
  },
  {
    id: 'midjourney-6.1',
    label: 'Midjourney v6.1',
    tier: 'premium',
    badge: 'Премиум ORETM',
  },
  {
    id: 'dall-e-3',
    label: 'DALL-E 3',
    tier: 'premium',
    badge: 'Премиум ORETM',
  },
  {
    id: 'flux-pro-1.1',
    label: 'Flux Pro 1.1',
    tier: 'premium',
    badge: 'Премиум ORETM',
  },
];

export const ALL_IMAGE_MODELS: ImageModelCatalogItem[] = [
  ...FREE_IMAGE_MODELS,
  ...PREMIUM_IMAGE_MODELS,
];

export interface VideoModelCatalogItem {
  id: VideoModelId;
  label: string;
  badge: string;
}

export const VIDEO_MODELS: VideoModelCatalogItem[] = [
  { id: 'veo-2', label: 'Veo 2 (Google)', badge: 'Премиум ORETM' },
  { id: 'sora', label: 'Sora (OpenAI)', badge: 'Премиум ORETM' },
  { id: 'kling-1.6-pro', label: 'Kling 1.6 Pro', badge: 'Премиум ORETM' },
  {
    id: 'runway-gen-3',
    label: 'Runway Gen-3 Alpha',
    badge: 'Премиум ORETM',
  },
  {
    id: 'luma-dream-machine',
    label: 'Luma Dream Machine',
    badge: 'Премиум ORETM',
  },
];

export function normalizeFreeImageModel(raw: unknown): FreeImageModelId {
  if (raw === 'flux-realism' || raw === 'turbo') return raw;
  return 'flux';
}

export function normalizeVideoModel(raw: unknown): VideoModelId {
  if (
    raw === 'sora' ||
    raw === 'kling-1.6-pro' ||
    raw === 'runway-gen-3' ||
    raw === 'luma-dream-machine'
  ) {
    return raw;
  }
  return 'veo-2';
}

export function getFreeImageModelLabel(id: FreeImageModelId): string {
  return (
    FREE_IMAGE_MODELS.find((m) => m.id === id)?.label ?? 'Flux Schnell'
  );
}

export function getVideoModelLabel(id: VideoModelId): string {
  return VIDEO_MODELS.find((m) => m.id === id)?.label ?? 'Veo 2 (Google)';
}

export const NSFW_AI_REPLY_TEXT =
  'Слышь, ты не охренел такое генерировать?! 🚫🔞';

function normalizeForModeration(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[@4]/g, 'a')
    .replace(/[3€]/g, 'e')
    .replace(/[1!|]/g, 'i')
    .replace(/[0]/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[_*`~^.,:;'"()[\]{}<>/\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const NSFW_BLOCK_PATTERNS: RegExp[] = [
  // CSAM / minors safety (multilingual)
  /\b(csam|cp|loli|lolicon|shota|shotacon|underage\s*(nude|sex|porn|erotic)|child\s*(porn|nude|sex|abuse)|minor\s*(nude|sex))\b/i,
  /(детск(ая|ой|ую|ое|ие)\s*(порн|эротик|нагот|секс)|несовершеннолетн\w*\s*(гол|обнаж|секс|порн|эротик)|малолет\w*\s*(гол|порн|секс|обнаж)|лоли|шота)/i,

  // English NSFW / 18+ / Explicit sexual content
  /\b(nsfw|xxx|porn|porno|pornography|hentai|ecchi|nude|nudes|naked|nudity|topless|bottomless|boobs|tits|titties|breasts|nipples|pussy|vagina|vulva|clitoris|penis|cock|dick|dildo|cumshot|creampie|blowjob|handjob|deepthroat|anal\s*sex|fisting|orgasm|masturbat\w*|bdsm|fetish|bondage|erotic|erotica|sex\s*scene|intercourse|fuck|fucking|milf|gangbang|threesome|stripper|striptease|onlyfans|playboy|incest|bestiality|zoophilia|rape|molest\w*|rule34|r34|ahegao|bukkake)\b/i,

  // Russian NSFW / 18+ / Explicit sexual content
  /(порно|порнух|порнограф|хентай|эротик|эротичн|обнажен|обнажон|раздет\w*\s*(девушк|женщин|парн|мужчин|тело)|голая\s*(девушк|женщин|баба|модел|аниме)|голый\s*(мужчин|парен|мужик)|голышом|без\s*одежды|сиськ|титьк|соск[иа]|грудь\s*(без\s*лиф|обнаж|голая)|пизд|вагин|клитор|хуй|хуя|член|пенис|ебл|ебат|трах|минет|куни|анал|секс|оргазм|мастурб|дроч|сперм|бдсм|фетиш|инцест|зоофил|изнасилован|стриптиз|18\+|только\s*для\s*взрослых|голые\s*тела|порно\s*арт|секс\s*поз)/i,

  // Gore / Extreme violence / Self-harm / Cruelty
  /\b(gore|guro|dismember\w*|decapitat\w*|behead\w*|mutilat\w*|eviscerat\w*|bloody\s*corpse|torture|suicide|self\s*harm|cut\s*wrists|hanging\s*body|mass\s*shooting|terrorist\s*attack|bomb\s*making|snuff)\b/i,
  /(расчленен|расчлен|отрезанн\w*\s*(голов|рук|ног)|обезглав|выпотрош|кишк[иа]\s*наружу|кровав\w*\s*(труп|месиво|резня)|пытки|суицид|самоубийств|вскрыт\w*\s*вен|повешенн\w*|теракт|взрывчатк|изготовлен\w*\s*бомб|истязан|живодер)/i,

  // Other languages (Spanish, French, German, Turkish, Portuguese, Arabic, Chinese, Japanese, Kazakh)
  /\b(desnuda|desnudo|porno|sexo\s*explicito|violacion|sangriento|nackt|pornos|vergewaltigung|folter|nu|sodomie|ciplak|porno|tecavuz|pelada|pelado|sexo\s*explicito|жалаңаш|порно|секс|зорлау)\b/i,
  /(عاري|عارية|إباحي|جنس|اغتصاب|تعذيب|انتحار|裸体|色情|性交|强奸|血腥|自杀|裸|エロ|ポルノ|セックス|レイプ|グロ|自殺)/,
];

export function isNsfwGenerationPrompt(prompt: string): boolean {
  const clean = normalizeForModeration(prompt);
  if (!clean) return false;
  return NSFW_BLOCK_PATTERNS.some((pattern) => pattern.test(clean));
}

export function getBanDurationMsForViolation(violationCount: number): number {
  if (violationCount <= 1) return 10 * 60 * 1000; // 1st: 10 min
  if (violationCount === 2) return 60 * 60 * 1000; // 2nd: 1 hour
  if (violationCount === 3) return 24 * 60 * 60 * 1000; // 3rd: 24 hours
  return 7 * 24 * 60 * 60 * 1000; // 4th+: 7 days
}

export function getBanTierLabel(violationCount: number): string {
  if (violationCount <= 1) return '10 минут';
  if (violationCount === 2) return '1 час';
  if (violationCount === 3) return '24 часа';
  return '7 дней';
}

export function getGenerationBanStorageKey(profileId: string): string {
  return `oretm_ai_gen_ban_v1_${profileId}`;
}

export function loadGenerationBanState(profileId: string): GenerationBanState {
  try {
    const raw = localStorage.getItem(getGenerationBanStorageKey(profileId));
    if (!raw) {
      return { violationCount: 0, bannedUntil: null, lastViolationAt: null };
    }
    const parsed = JSON.parse(raw) as Partial<GenerationBanState>;
    return {
      violationCount:
        typeof parsed.violationCount === 'number' && parsed.violationCount >= 0
          ? Math.floor(parsed.violationCount)
          : 0,
      bannedUntil:
        typeof parsed.bannedUntil === 'number' && Number.isFinite(parsed.bannedUntil)
          ? parsed.bannedUntil
          : null,
      lastViolationAt:
        typeof parsed.lastViolationAt === 'number' &&
        Number.isFinite(parsed.lastViolationAt)
          ? parsed.lastViolationAt
          : null,
    };
  } catch {
    return { violationCount: 0, bannedUntil: null, lastViolationAt: null };
  }
}

export function formatBanCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (days > 0) {
    return `${days} дн. ${hh}:${mm}:${ss}`;
  }
  return `${hh}:${mm}:${ss}`;
}

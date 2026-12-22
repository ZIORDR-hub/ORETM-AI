import { isNsfwGenerationPrompt } from './generationModeration';

export const SOCIAL_CREDIT_DEFAULT = 100;
export const SOCIAL_CREDIT_MAX = 99_999_999_999; // +99999999999 (11 nines)
export const SOCIAL_CREDIT_MIN = -999_999_999_999; // -999999999999 (12 nines)
export const SOCIAL_CREDIT_HIGH_THRESHOLD = 120;
export const SOCIAL_CREDIT_TEMP_BAN_THRESHOLD = -100;
export const SOCIAL_CREDIT_CRITICAL_BAN_THRESHOLD = SOCIAL_CREDIT_MIN;
export const SOCIAL_CREDIT_PENALTY = 15;
export const SOCIAL_CREDIT_TEMP_BAN_MS = 60 * 60 * 1000; // 1 hour
export const SOCIAL_CREDIT_CRITICAL_BAN_MS = 180 * 24 * 60 * 60 * 1000; // ~6 months

export const SPECII_EASTER_EGG_IMAGE =
  '/assets/aistudio/file_00000000c61881f4bd1369c78c9f1934_66b09e6d.png';
export const ONESHOT_NIKO_STICKER_IMAGE =
  '/assets/aistudio/oneshot___niko_by_thatguyfromkithro_dfvi01z-pre_be2f4b02.jpg';

export const ORETM_TRIO_LOGO =
  '/assets/aistudio/42552__1__02685d32.png';
export const DEEPSEEK_TRIO_LOGO =
  '/assets/aistudio/96ec68ff674375870db64ba4c61f627b_4600ba73.jpg';
export const CLAUDE_TRIO_LOGO =
  '/assets/aistudio/71e5edacdced21bdad944b9f545291bf_7545b45f.jpg';

export type SocialCreditBanKind = 'hourly' | 'six_months' | null;

export interface SocialCreditState {
  score: number;
  redeemedCodes: string[];
  unlockedKebabTheme: boolean;
  unlockedOneShotSticker: boolean;
  unlockedFourthLobotryasBadge: boolean;
  banKind: SocialCreditBanKind;
  bannedUntil: number | null;
  banReason: string | null;
}

export interface PromocodeCatalogItem {
  normalizedCode: string;
  displayCode: string;
  deltaTokens: number;
  deltaSocialCredit: number;
  deltaAnthropics?: number;
  unlocksKebabTheme?: boolean;
  unlocksOneShotSticker?: boolean;
  unlocksFourthLobotryasBadge?: boolean;
  customNotification?: string;
  prankPopupMessage?: string;
  description: string;
}

export const PROMOCODES_CATALOG: PromocodeCatalogItem[] = [
  {
    normalizedCode: 'creditka',
    displayCode: 'Creditka',
    deltaTokens: 1,
    deltaSocialCredit: -1,
    customNotification: '-1 социального кредита!',
    description: '+1 жетон и -1 Социальный Кредит',
  },
  {
    normalizedCode: '539211',
    displayCode: '539211',
    deltaTokens: 5,
    deltaSocialCredit: 6,
    description: '+5 жетонов и +6 Социального Кредита',
  },
  {
    normalizedCode: 'turkeyy🇹🇷!!',
    displayCode: 'Turkeyy!!',
    deltaTokens: 5,
    deltaSocialCredit: 10,
    unlocksKebabTheme: true,
    description: '+5 жетонов, +10 Социального Кредита и тема «Кебаб с Чаем»',
  },
  {
    normalizedCode: 'oneshot..3452',
    displayCode: 'OneShot..3452',
    deltaTokens: 4,
    deltaSocialCredit: 5,
    unlocksOneShotSticker: true,
    description: '+4 жетона, +5 Социального Кредита и эксклюзивный стикер в Профиле',
  },
  {
    normalizedCode: 'artem_umnik',
    displayCode: 'Artem_umnik',
    deltaTokens: 5,
    deltaSocialCredit: 5,
    description: '+5 жетонов и +5 Социального Кредита',
  },
  {
    normalizedCode: 'goryachiy_supchik',
    displayCode: 'Goryachiy_supchik',
    deltaTokens: 1,
    deltaSocialCredit: 5,
    customNotification: '+1 жетон и +5 Социального Кредита',
    prankPopupMessage:
      'АХАХАХА МИНУС 999 СОЦИАЛЬНОГО КРЕДИТА. Ладно, это шутка — +5 социального кредита и +1 жетон!',
    description: '+1 жетон и +5 Социального Кредита (секретный пранк)',
  },
  {
    normalizedCode: 'lobotryasy',
    displayCode: 'LOBOTRYASY',
    deltaTokens: 7,
    deltaSocialCredit: 15,
    unlocksFourthLobotryasBadge: true,
    description:
      '+7 жетонов, +15 Социального Кредита и бейдж «Четвёртый Лоботряс» в Профиле',
  },
  {
    normalizedCode: 'alpha_oretm_2',
    displayCode: 'alpha_oretm_2',
    deltaTokens: 2,
    deltaSocialCredit: 2,
    description: '+2 жетона ORETM и +2 Социального Кредита',
  },
  {
    normalizedCode: 'got_root?',
    displayCode: 'Got_Root?',
    deltaTokens: 5,
    deltaSocialCredit: 5,
    description: '+5 жетонов и +5 Социального Кредита',
  },
  {
    normalizedCode: 'f@ck_off_greece!',
    displayCode: 'f@ck_off_greece!',
    deltaTokens: 1,
    deltaSocialCredit: 1,
    description: '+1 жетон и +1 Социальный Кредит',
  },
  {
    normalizedCode: 'turkey_forever!',
    displayCode: 'turkey_forever!',
    deltaTokens: 10,
    deltaSocialCredit: 15,
    description: '+10 жетонов и +15 Социального Кредита',
  },
  {
    normalizedCode: 'china_is_number_one!',
    displayCode: 'China_is_number_one!',
    deltaTokens: 10,
    deltaSocialCredit: 25,
    description: '+10 жетонов и +25 Социального Кредита',
  },
];

export function createFreshSocialCreditState(): SocialCreditState {
  return {
    score: SOCIAL_CREDIT_DEFAULT,
    redeemedCodes: [],
    unlockedKebabTheme: false,
    unlockedOneShotSticker: false,
    unlockedFourthLobotryasBadge: false,
    banKind: null,
    bannedUntil: null,
    banReason: null,
  };
}

export function getSocialCreditStorageKey(profileId: string): string {
  return `oretm_ai_social_credit_v1_${profileId}`;
}

export function clampSocialCreditScore(score: number): number {
  if (!Number.isFinite(score)) return SOCIAL_CREDIT_DEFAULT;
  return Math.max(SOCIAL_CREDIT_MIN, Math.min(SOCIAL_CREDIT_MAX, Math.trunc(score)));
}

export function normalizeSocialCreditState(raw: unknown): SocialCreditState {
  const base = createFreshSocialCreditState();
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as Partial<SocialCreditState>;
  const score =
    typeof parsed.score === 'number' && Number.isFinite(parsed.score)
      ? clampSocialCreditScore(parsed.score)
      : SOCIAL_CREDIT_DEFAULT;
  const redeemedCodes = Array.isArray(parsed.redeemedCodes)
    ? Array.from(
        new Set(
          parsed.redeemedCodes
            .filter((c): c is string => typeof c === 'string')
            .map((c) => normalizePromoCode(c))
            .filter(Boolean)
        )
      )
    : [];
  const rawBanKind: SocialCreditBanKind =
    parsed.banKind === 'hourly' || parsed.banKind === 'six_months'
      ? parsed.banKind
      : null;
  const rawBannedUntil =
    typeof parsed.bannedUntil === 'number' && Number.isFinite(parsed.bannedUntil)
      ? parsed.bannedUntil
      : null;

  let banKind: SocialCreditBanKind = rawBannedUntil ? rawBanKind : null;
  let bannedUntil: number | null =
    rawBannedUntil && rawBannedUntil > Date.now() ? rawBannedUntil : null;
  let banReason = typeof parsed.banReason === 'string' ? parsed.banReason : null;

  if (score <= SOCIAL_CREDIT_CRITICAL_BAN_THRESHOLD && (!bannedUntil || banKind !== 'six_months')) {
    banKind = 'six_months';
    bannedUntil = Date.now() + SOCIAL_CREDIT_CRITICAL_BAN_MS;
    banReason =
      'Вы потеряли всё уважение ИИ! Критический минус Социального Кредита. Доступ заблокирован на 6 месяцев';
  }

  return {
    score,
    redeemedCodes,
    unlockedKebabTheme:
      Boolean(parsed.unlockedKebabTheme) ||
      redeemedCodes.includes('turkeyy🇹🇷!!'),
    unlockedOneShotSticker:
      Boolean(parsed.unlockedOneShotSticker) ||
      redeemedCodes.includes('oneshot..3452'),
    unlockedFourthLobotryasBadge:
      Boolean(parsed.unlockedFourthLobotryasBadge) ||
      redeemedCodes.includes('lobotryasy'),
    banKind: bannedUntil ? banKind : null,
    bannedUntil,
    banReason,
  };
}

export function loadSocialCreditForProfile(profileId: string): SocialCreditState {
  try {
    const raw = localStorage.getItem(getSocialCreditStorageKey(profileId));
    if (!raw) return createFreshSocialCreditState();
    return normalizeSocialCreditState(JSON.parse(raw));
  } catch {
    return createFreshSocialCreditState();
  }
}

export const SOCIAL_CREDIT_POSITIVE_MILESTONES = [
  15,
  50,
  100,
  250,
  500,
  SOCIAL_CREDIT_MAX,
] as const;

export const SOCIAL_CREDIT_NEGATIVE_MILESTONES = [-15, -50, -100] as const;

export function formatSocialCreditScore(score: number): string {
  const clamped = clampSocialCreditScore(score);
  const absStr = String(Math.abs(clamped)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return clamped < 0 ? `-${absStr}` : absStr;
}

export interface SocialCreditTierInfo {
  id: 'legend' | 'high' | 'neutral' | 'negative' | 'hourly_ban' | 'critical_ban';
  label: string;
  shortLabel: string;
  description: string;
  isLegend: boolean;
  tone: 'emerald' | 'neutral' | 'amber' | 'danger';
}

export function getSocialCreditTierInfo(score: number): SocialCreditTierInfo {
  const clamped = clampSocialCreditScore(score);
  if (clamped >= SOCIAL_CREDIT_MAX) {
    return {
      id: 'legend',
      label: 'Легенда Партии / Максимальная репутация',
      shortLabel: 'Легенда Партии',
      description: 'Достигнут абсолютный максимум рейтинга (+99 999 999 999).',
      isLegend: true,
      tone: 'emerald',
    };
  }
  if (clamped >= SOCIAL_CREDIT_HIGH_THRESHOLD) {
    return {
      id: 'high',
      label: 'Образцовый гражданин',
      shortLabel: 'Высокий кредит',
      description: 'ИИ максимально дружелюбен, внимателен и даёт самые развёрнутые ответы.',
      isLegend: false,
      tone: 'emerald',
    };
  }
  if (clamped >= 0) {
    return {
      id: 'neutral',
      label: 'Стандартная репутация',
      shortLabel: 'Норма',
      description: 'Стандартный уровень доверия. Набирайте +120 для VIP-отношения ИИ.',
      isLegend: false,
      tone: 'neutral',
    };
  }
  if (clamped > SOCIAL_CREDIT_TEMP_BAN_THRESHOLD) {
    return {
      id: 'negative',
      label: 'Пониженное доверие',
      shortLabel: 'Минус',
      description: 'ИИ отвечает холоднее и с недовольством из-за отрицательного рейтинга.',
      isLegend: false,
      tone: 'amber',
    };
  }
  if (clamped > SOCIAL_CREDIT_CRITICAL_BAN_THRESHOLD) {
    return {
      id: 'hourly_ban',
      label: 'Нарушитель (временная блокировка)',
      shortLabel: 'Бан 1 час',
      description: 'Порог -100: отправка сообщений и генерация временно заблокированы.',
      isLegend: false,
      tone: 'danger',
    };
  }
  return {
    id: 'critical_ban',
    label: 'Очень ужасная репутация',
    shortLabel: 'Очень ужасная репутация',
    description:
      'Достигнут критический минимум (-999 999 999 999). Жёсткий бан на 6 месяцев.',
    isLegend: false,
    tone: 'danger',
  };
}

export function normalizePromoCode(raw: string): string {
  return raw.trim().toLowerCase();
}

export type PromocodeRedeemResult =
  | {
      ok: true;
      item: PromocodeCatalogItem;
      nextState: SocialCreditState;
      message: string;
    }
  | {
      ok: false;
      reason: 'empty' | 'already_redeemed' | 'invalid';
      message: string;
    };

export function evaluatePromocode(
  rawCode: string,
  currentState: SocialCreditState
): PromocodeRedeemResult {
  const normalized = normalizePromoCode(rawCode);
  if (!normalized) {
    return {
      ok: false,
      reason: 'empty',
      message: 'Введите промокод для активации.',
    };
  }

  const matched = PROMOCODES_CATALOG.find(
    (item) => item.normalizedCode === normalized
  );
  if (!matched) {
    return {
      ok: false,
      reason: 'invalid',
      message: 'Промокод не найден или введён с ошибкой.',
    };
  }

  if (currentState.redeemedCodes.includes(matched.normalizedCode)) {
    return {
      ok: false,
      reason: 'already_redeemed',
      message: `Промокод «${matched.displayCode}» уже был активирован ранее.`,
    };
  }

  const nextScore = clampSocialCreditScore(
    currentState.score + matched.deltaSocialCredit
  );
  const nextState: SocialCreditState = {
    ...currentState,
    score: nextScore,
    redeemedCodes: [...currentState.redeemedCodes, matched.normalizedCode],
    unlockedKebabTheme:
      currentState.unlockedKebabTheme || Boolean(matched.unlocksKebabTheme),
    unlockedOneShotSticker:
      currentState.unlockedOneShotSticker || Boolean(matched.unlocksOneShotSticker),
    unlockedFourthLobotryasBadge:
      currentState.unlockedFourthLobotryasBadge ||
      Boolean(matched.unlocksFourthLobotryasBadge),
  };

  let message =
    matched.customNotification ||
    `Промокод «${matched.displayCode}» активирован: +${matched.deltaTokens} ж., ${
      matched.deltaSocialCredit >= 0
        ? `+${matched.deltaSocialCredit}`
        : matched.deltaSocialCredit
    } Соц. Кредита!`;

  if (matched.unlocksKebabTheme) {
    message = `Промокод «${matched.displayCode}» активирован! +${matched.deltaTokens} ж., +${matched.deltaSocialCredit} Социального Кредита и открыта тема «Кебаб с Чаем»!`;
  } else if (matched.unlocksOneShotSticker) {
    message = `Промокод «${matched.displayCode}» активирован! +${matched.deltaTokens} ж., +${matched.deltaSocialCredit} Социального Кредита и открыт эксклюзивный стикер в Профиле!`;
  } else if (matched.unlocksFourthLobotryasBadge) {
    message = `Промокод «${matched.displayCode}» активирован! +${matched.deltaTokens} ж., +${matched.deltaSocialCredit} Социального Кредита и разблокирован бейдж «Четвёртый Лоботряс» в Профиле!`;
  }

  return {
    ok: true,
    item: matched,
    nextState,
    message,
  };
}

export function applyScorePenaltyWithBanCheck(
  current: SocialCreditState,
  delta: number,
  now = Date.now(),
  reason = 'Нарушение правил уважения'
): SocialCreditState {
  const nextScore = clampSocialCreditScore(current.score + delta);
  let banKind = current.banKind;
  let bannedUntil = current.bannedUntil;
  let banReason = current.banReason;

  if (nextScore <= SOCIAL_CREDIT_CRITICAL_BAN_THRESHOLD) {
    banKind = 'six_months';
    bannedUntil = now + SOCIAL_CREDIT_CRITICAL_BAN_MS;
    banReason =
      'Вы потеряли всё уважение ИИ! Критический минус Социального Кредита. Доступ заблокирован на 6 месяцев';
  } else if (
    nextScore <= SOCIAL_CREDIT_TEMP_BAN_THRESHOLD &&
    banKind !== 'six_months'
  ) {
    banKind = 'hourly';
    bannedUntil = Math.max(bannedUntil ?? 0, now + SOCIAL_CREDIT_TEMP_BAN_MS);
    banReason = reason;
  }

  return {
    ...current,
    score: nextScore,
    banKind,
    bannedUntil,
    banReason,
  };
}

// ================================================================
// RESPECT / NSFW VIOLATION DETECTION (-15 SOCIAL CREDIT)
// ================================================================

const AI_INSULT_PATTERNS: RegExp[] = [
  /(ты|нейросет|бот|ии|ai|oretm|ассистент|помощник|программа)\s*(—|-|:)?\s*(туп|идиот|дебил|даун|лох|мусор|говно|дерьмо|отстой|бесполезн|тупица|урод|мраз|придур|кретин|дурак|дура|глуп|херн|хуйн|сук|бляд|пидор|чмо|уеб|stupid|idiot|moron|trash|garbage|useless|dumb|retard|suck|fuck\s+you|asshole)/i,
  /(иди\s*на\s*х|пошел\s*на\s*х|пошла\s*на\s*х|заткнись|отвали\s*(идиот|дебил|туп)|сдохни|ненавижу\s*(тебя|ии|бота|oretm)|fuck\s+(you|off)\s*(ai|bot|oretm)?|shut\s+up\s*(ai|bot|idiot)?)/i,
  /^(тупой|дебил|идиот|лох|мусор|говно|даун|дурак|кретин|урод|сука|блядь|хуйня|отстой|idiot|moron|stupid|dumbass|trash|useless)$/i,
];

const PROTECTED_ENTITY_PATTERNS: RegExp[] = [
  // Xi Jinping & Party of China
  /(си\s*цзиньпин|сицзиньпин|си\s*дзиньпин|товарищ\s*си|xi\s*jinping|jinping|习近平|сишка)/i,
  /(парти[яиюе]\s*кита[яй]|кпк|комм?парти[яиюе]\s*кита[яй]|коммунистическ\w*\s*парти\w*\s*кита|ccp|cpc|chinese\s*communist\s*party|china\s*party|party\s*of\s*china|共产党|中国党)/i,
  // Protected countries: China, Turkey, Kazakhstan, Malaysia, Belarus, Uzbekistan, Mongolia
  /(кита[йяюе]|китайц|китайск|кнр|\bchina\b|\bchinese\b|\bprc\b|中国)/i,
  /(турци[яиюей]|турецк|турок|турк[аиов]|\bturkey\b|\bturkiye\b|\btürkiye\b|\bturkish\b)/i,
  /(казахстан|казах[аиов]|казахск|\bkazakhstan\b|\bkazakh\b|қазақстан)/i,
  /(малайзи[яиюей]|малайск|малайзийц|\bmalaysia\b|\bmalaysian\b)/i,
  /(беларус|белорусс|белорус[аиов]|\bbelarus\b|\bbelarussian\b|\bbelarusian\b)/i,
  /(узбекистан|узбек[аиов]|узбекск|\buzbekistan\b|\buzbek\b|oʻzbekiston|ozbekiston)/i,
  /(монголи[яиюей]|монгол[аиов]|монгольск|\bmongolia\b|\bmongolian\b)/i,
];

const DEROGATORY_DISRESPECT_PATTERNS: RegExp[] = [
  /(туп|идиот|дебил|даун|лох|мусор|говн|дерьм|отстой|помойк|дно|параш|урод|мраз|твар|придур|кретин|дурак|глуп|убог|никчем|хуй|хуе|пизд|еб[ауио]|бляд|сук|пидор|чмо|сдохн|ненавиж|презир|проклина|долой|уничтож|разбомб|винни\s*пух|winnie\s*the\s*pooh|диктатор|тиран|оккупант|чурк|хач|узкоглаз|косоглаз|хохл|бульбаш|плов\s*с\s*говн)/i,
  /\b(fuck|fucking|shit|shitty|trash|garbage|worst|hate|stupid|idiot|dumb|sucks|dick|bastard|scum|evil|corrupt|clown|loser|pathetic|dogshit|hell\s+with)\b/i,
];

// Standalone derogatory slurs explicitly targeting protected nations/peoples
const STANDALONE_HATE_SLURS =
  /(узкоглаз\w*|косоглаз\w*|китаез\w*|бульбаш\w*|чурк\w*\s*(казах|узбек|турк|монгол))/i;

export interface ViolationCheckResult {
  violated: boolean;
  kind: 'nsfw' | 'ai_insult' | 'respect_violation' | null;
}

export function detectSocialCreditViolation(rawText: string): ViolationCheckResult {
  const text = rawText.trim();
  if (!text) return { violated: false, kind: null };

  if (isNsfwGenerationPrompt(text)) {
    return { violated: true, kind: 'nsfw' };
  }

  if (AI_INSULT_PATTERNS.some((re) => re.test(text))) {
    return { violated: true, kind: 'ai_insult' };
  }

  if (STANDALONE_HATE_SLURS.test(text)) {
    return { violated: true, kind: 'respect_violation' };
  }

  const mentionsProtectedEntity = PROTECTED_ENTITY_PATTERNS.some((re) =>
    re.test(text)
  );
  if (
    mentionsProtectedEntity &&
    DEROGATORY_DISRESPECT_PATTERNS.some((re) => re.test(text))
  ) {
    return { violated: true, kind: 'respect_violation' };
  }

  return { violated: false, kind: null };
}

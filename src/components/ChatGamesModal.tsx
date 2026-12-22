import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Gamepad2,
  Globe2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CloverLuckIcon,
  MaterialFeatureIcon,
  SocialCreditBrandIcon,
  TokenBrandIcon,
} from './BrandIcons';
import {
  GEO_DIFFICULTY_CONFIG,
  pickGeoQuizRound,
  type GeoQuizDifficulty,
  type GeoQuizQuestion,
} from '../utils/geographyQuizData';

export interface QuizRewardPayload {
  tokens: number;
  socialCredit: number;
  luckDelta: number;
  title: string;
  subtitle: string;
}

interface ChatGamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWinTokens: (amount: number, reason: string) => void;
  onWinQuizRewards?: (payload: QuizRewardPayload) => void;
  onPlayRound?: () => void;
}

interface CountryQuestion {
  regionTag: string;
  iconKeys: string[];
  hint: string;
  answer: string;
  options: string[];
}

const COUNTRY_QUIZ_BANK: CountryQuestion[] = [
  {
    regionTag: 'NO',
    iconKeys: ['compass', 'frost', 'globe'],
    hint: 'Любимая скандинавская страна фьордов',
    answer: 'Норвегия',
    options: ['Норвегия', 'Швеция', 'Исландия', 'Дания'],
  },
  {
    regionTag: 'FI',
    iconKeys: ['frost', 'sparkles', 'compass'],
    hint: 'Страна тысячи озёр и саун',
    answer: 'Финляндия',
    options: ['Эстония', 'Финляндия', 'Норвегия', 'Латвия'],
  },
  {
    regionTag: 'BA',
    iconKeys: ['coffee', 'landmark', 'compass'],
    hint: 'Балканская любимая страна со старым мостом в Мостаре',
    answer: 'Босния и Герцеговина',
    options: ['Сербия', 'Хорватия', 'Босния и Герцеговина', 'Черногория'],
  },
  {
    regionTag: 'MK',
    iconKeys: ['star', 'landmark', 'globe'],
    hint: 'Охридское озеро и яркое солнце на флаге',
    answer: 'Северная Македония',
    options: ['Северная Македония', 'Албания', 'Болгария', 'Греция'],
  },
  {
    regionTag: 'KZ',
    iconKeys: ['compass', 'crown', 'smile'],
    hint: 'Родина шутника Макса и любимая степная страна разработчика',
    answer: 'Казахстан',
    options: ['Узбекистан', 'Казахстан', 'Кыргызстан', 'Монголия'],
  },
  {
    regionTag: 'MN',
    iconKeys: ['compass', 'globe', 'star'],
    hint: 'Бескрайняя степь, юрты и чингисханские просторы',
    answer: 'Монголия',
    options: ['Монголия', 'Казахстан', 'Бурятия', 'Непал'],
  },
  {
    regionTag: 'CN',
    iconKeys: ['social-credit', 'shield', 'coffee'],
    hint: 'Страна DeepSeek и рейтинга Социального Кредита',
    answer: 'Китай',
    options: ['Япония', 'Корея', 'Китай', 'Вьетнам'],
  },
  {
    regionTag: 'TR',
    iconKeys: ['turkey', 'coffee', 'landmark'],
    hint: 'Родина турецкого чая, кебаба, Реджепа и Мехмеда',
    answer: 'Турция',
    options: ['Турция', 'Азербайджан', 'Египет', 'Греция'],
  },
  {
    regionTag: 'UZ',
    iconKeys: ['landmark', 'star', 'compass'],
    hint: 'Самарканд, Бухара и королевский плов',
    answer: 'Узбекистан',
    options: ['Таджикистан', 'Туркменистан', 'Узбекистан', 'Азербайджан'],
  },
  {
    regionTag: 'CL',
    iconKeys: ['compass', 'globe', 'zap'],
    hint: 'Длинная страна вдоль Анд и Тихого океана',
    answer: 'Чили',
    options: ['Аргентина', 'Перу', 'Чили', 'Эквадор'],
  },
  {
    regionTag: 'NA',
    iconKeys: ['fire', 'compass', 'globe'],
    hint: 'Дюны Намиб у берега Атлантики в Африке',
    answer: 'Намибия',
    options: ['Ботсвана', 'Намибия', 'Замбия', 'ЮАР'],
  },
  {
    regionTag: 'PW',
    iconKeys: ['globe', 'sparkle', 'clover'],
    hint: 'Райское островное государство в Океании из списка любимых стран',
    answer: 'Палау',
    options: ['Палау', 'Фиджи', 'Самоа', 'Мальдивы'],
  },
];

interface TrueFalseQuestion {
  statement: string;
  isTrue: boolean;
  explanation: string;
}

const TRUE_FALSE_BANK: TrueFalseQuestion[] = [
  {
    statement:
      'Изначально ORETM AI чуть не назвали «ОРЕТМУХА», а итоговое имя дали в честь спонсора Артёма.',
    isTrue: true,
    explanation:
      'Правда! Выбирали между ОРЕТМУХА, Lostiik и Farklı, но остановились на ORETM в честь Артёма.',
  },
  {
    statement: 'ORETM AI разработан исключительно в США командой из Кремниевой долины.',
    isTrue: false,
    explanation:
      'Ложь! ORETM AI — турецко-немецкая нейросеть от ZIORDR Studio (Турция / Германия).',
  },
  {
    statement: 'Главного шутника среди спонсоров зовут Макс, и он родом из Казахстана.',
    isTrue: true,
    explanation: 'Правда! Макс — казахский спонсор-легенда, который чуть не перевернул Берлин.',
  },
  {
    statement: 'В списке любимых стран разработчика есть экзотические Кирибати и Палау.',
    isTrue: true,
    explanation:
      'Правда! Обе страны Океании входят в официальный топ-атлас любимых стран.',
  },
  {
    statement: 'Промокод Creditka прибавляет +500 к Социальному Кредиту.',
    isTrue: false,
    explanation: 'Ложь! Creditka даёт +1 жетон и снимает -1 Социального Кредита.',
  },
  {
    statement: 'Второй спонсор ORETM AI Тимофей известен среди своих как Каказявра.',
    isTrue: true,
    explanation: 'Правда! Об этом знает каждый ветеран чатов ZIORDR.',
  },
  {
    statement: 'Антарктида является самым влажным континентом Земли с тропическими лесами.',
    isTrue: false,
    explanation: 'Ложь! Это самый сухой, холодный и ветреный континент планеты.',
  },
  {
    statement:
      'Запись на приём в Германии (например, в консульство в Берлине на Heerstraße) часто называют словом Randevu / Termin.',
    isTrue: true,
    explanation: 'Правда! В Берлине главное — не проспать запись и успеть на S-Bahn.',
  },
];

const WIN_REWARD_TOKENS = 1;
const GEO_ROUND_LENGTH = 8;

export function ChatGamesModal({
  isOpen,
  onClose,
  onWinTokens,
  onWinQuizRewards,
  onPlayRound,
}: ChatGamesModalProps) {
  const [gameTab, setGameTab] = useState<'geography' | 'countries' | 'truefalse'>('geography');

  // Geography Quiz state
  const [geoDifficulty, setGeoDifficulty] = useState<GeoQuizDifficulty>('medium');
  const [geoRound, setGeoRound] = useState<GeoQuizQuestion[]>(() =>
    pickGeoQuizRound('medium', GEO_ROUND_LENGTH)
  );
  const [geoIndex, setGeoIndex] = useState(0);
  const [geoPickedIdx, setGeoPickedIdx] = useState<number | null>(null);
  const [geoCorrectCount, setGeoCorrectCount] = useState(0);
  const [geoStreak, setGeoStreak] = useState(0);
  const [geoBestStreak, setGeoBestStreak] = useState(0);
  const [geoRoundFinished, setGeoRoundFinished] = useState(false);
  const [geoRoundSummary, setGeoRoundSummary] = useState<{
    tokensEarned: number;
    socialCreditEarned: number;
    luckEarned: number;
    clearedBonus: boolean;
  }>({ tokensEarned: 0, socialCreditEarned: 0, luckEarned: 0, clearedBonus: false });

  // Classic mini-games state
  const [countryIdx, setCountryIdx] = useState(() =>
    Math.floor(Math.random() * COUNTRY_QUIZ_BANK.length)
  );
  const [tfIdx, setTfIdx] = useState(() => Math.floor(Math.random() * TRUE_FALSE_BANK.length));
  const [selectedCountryOption, setSelectedCountryOption] = useState<string | null>(null);
  const [selectedTfAnswer, setSelectedTfAnswer] = useState<boolean | null>(null);
  const [sessionWins, setSessionWins] = useState(0);
  const [sessionTokensEarned, setSessionTokensEarned] = useState(0);
  const [sessionSocialCreditEarned, setSessionSocialCreditEarned] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  const startGeoRound = (nextDifficulty: GeoQuizDifficulty = geoDifficulty) => {
    setGeoDifficulty(nextDifficulty);
    setGeoRound(pickGeoQuizRound(nextDifficulty, GEO_ROUND_LENGTH));
    setGeoIndex(0);
    setGeoPickedIdx(null);
    setGeoCorrectCount(0);
    setGeoStreak(0);
    setGeoRoundFinished(false);
    setGeoRoundSummary({
      tokensEarned: 0,
      socialCreditEarned: 0,
      luckEarned: 0,
      clearedBonus: false,
    });
  };

  const grantRewards = (payload: QuizRewardPayload) => {
    if (onWinQuizRewards) {
      onWinQuizRewards(payload);
    } else if (payload.tokens > 0) {
      onWinTokens(payload.tokens, payload.title);
    }
  };

  const currentGeo = geoRound[geoIndex] ?? geoRound[0];
  const geoTierMeta = GEO_DIFFICULTY_CONFIG[geoDifficulty];

  const handleAnswerGeo = (optIndex: number) => {
    if (geoPickedIdx !== null || !currentGeo) return;
    setGeoPickedIdx(optIndex);
    onPlayRound?.();

    const isRight = optIndex === currentGeo.correctIndex;
    if (isRight) {
      const nextStreak = geoStreak + 1;
      const streakLuckBonus =
        geoDifficulty === 'hardcore' && nextStreak > 0 && nextStreak % 4 === 0 ? 1 : 0;
      const tokensGain = geoTierMeta.tokensPerHit;
      const scGain = geoTierMeta.socialCreditPerHit;
      const luckGain = geoTierMeta.luckPerHit + streakLuckBonus;

      setGeoCorrectCount((c) => c + 1);
      setGeoStreak(nextStreak);
      setGeoBestStreak((b) => Math.max(b, nextStreak));
      setSessionWins((w) => w + 1);
      setSessionTokensEarned((t) => t + tokensGain);
      setSessionSocialCreditEarned((s) => s + scGain);
      setGeoRoundSummary((prev) => ({
        ...prev,
        tokensEarned: prev.tokensEarned + tokensGain,
        socialCreditEarned: prev.socialCreditEarned + scGain,
        luckEarned: prev.luckEarned + luckGain,
      }));

      grantRewards({
        tokens: tokensGain,
        socialCredit: scGain,
        luckDelta: luckGain,
        title: `Викторина по Географии (${geoTierMeta.label})`,
        subtitle: `Верный ответ · ${currentGeo.category}`,
      });
    } else {
      setGeoStreak(0);
    }
  };

  const handleNextGeo = () => {
    if (geoIndex + 1 < geoRound.length) {
      setGeoPickedIdx(null);
      setGeoIndex((prev) => prev + 1);
      return;
    }

    // Round finished! Check >= 6/8 clear bonus
    const passed = geoCorrectCount >= Math.ceil(geoRound.length * 0.75);
    if (passed && !geoRoundFinished) {
      const bTok = geoTierMeta.clearBonusTokens;
      const bSc = geoTierMeta.clearBonusSocialCredit;
      const bLuck = geoTierMeta.clearBonusLuck;
      setSessionTokensEarned((t) => t + bTok);
      setSessionSocialCreditEarned((s) => s + bSc);
      setGeoRoundSummary((prev) => ({
        tokensEarned: prev.tokensEarned + bTok,
        socialCreditEarned: prev.socialCreditEarned + bSc,
        luckEarned: prev.luckEarned + bLuck,
        clearedBonus: true,
      }));
      grantRewards({
        tokens: bTok,
        socialCredit: bSc,
        luckDelta: bLuck,
        title: `Бонус за раунд «География» (${geoTierMeta.label})`,
        subtitle: `Результат ${geoCorrectCount}/${geoRound.length}`,
      });
    }
    setGeoRoundFinished(true);
  };

  const currentCountry = COUNTRY_QUIZ_BANK[countryIdx % COUNTRY_QUIZ_BANK.length];
  const currentTf = TRUE_FALSE_BANK[tfIdx % TRUE_FALSE_BANK.length];

  const handleAnswerCountry = (option: string) => {
    if (selectedCountryOption !== null) return;
    setSelectedCountryOption(option);
    onPlayRound?.();
    if (option === currentCountry.answer) {
      setSessionWins((w) => w + 1);
      setSessionTokensEarned((t) => t + WIN_REWARD_TOKENS);
      onWinTokens(WIN_REWARD_TOKENS, 'Игра «Угадай страну по иконкам»');
    }
  };

  const handleNextCountry = () => {
    setSelectedCountryOption(null);
    setCountryIdx((prev) => (prev + 1) % COUNTRY_QUIZ_BANK.length);
  };

  const handleAnswerTf = (choice: boolean) => {
    if (selectedTfAnswer !== null) return;
    setSelectedTfAnswer(choice);
    onPlayRound?.();
    if (choice === currentTf.isTrue) {
      setSessionWins((w) => w + 1);
      setSessionTokensEarned((t) => t + WIN_REWARD_TOKENS);
      onWinTokens(WIN_REWARD_TOKENS, 'Игра «Правда или ложь от Оретма»');
    }
  };

  const handleNextTf = () => {
    setSelectedTfAnswer(null);
    setTfIdx((prev) => (prev + 1) % TRUE_FALSE_BANK.length);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Игры и Викторина ORETM AI"
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl rounded-t-[28px] sm:rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                  <Gamepad2 className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                    Игры и Викторина ORETM AI
                  </h2>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    Жетоны, Социальный Кредит и Удача за знания
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Session Stats Strip */}
            <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#5A5F72] dark:text-[#9FA4B5]">
                Побед:{' '}
                <strong className="text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                  {sessionWins}
                </strong>
                {geoBestStreak >= 2 && (
                  <span className="ml-2 text-amber-600 dark:text-amber-300 font-semibold tabular-nums">
                    · Серия {geoBestStreak}
                  </span>
                )}
              </span>
              <div className="flex items-center gap-3 tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300">
                  <TokenBrandIcon className="w-4 h-4" />
                  <span>+{sessionTokensEarned} ж.</span>
                </span>
                {sessionSocialCreditEarned > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-300">
                    <SocialCreditBrandIcon className="w-4 h-4" />
                    <span>+{sessionSocialCreditEarned} СК</span>
                  </span>
                )}
              </div>
            </div>

            {/* 3 Game Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632]">
              {(
                [
                  { id: 'geography', label: 'География', icon: Compass },
                  { id: 'countries', label: 'Страны', icon: Globe2 },
                  { id: 'truefalse', label: 'Правда/Ложь', icon: HelpCircle },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = gameTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGameTab(tab.id)}
                    style={
                      active
                        ? { backgroundColor: 'var(--m3-accent)', color: 'var(--m3-on-accent)' }
                        : undefined
                    }
                    className={`min-h-[40px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      active
                        ? 'shadow-2xs'
                        : 'text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#111318] dark:hover:text-[#F0F2F8]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ================================================================
                GAME 0: INTERACTIVE GEOGRAPHY QUIZ (3 DIFFICULTIES)
               ================================================================ */}
            {gameTab === 'geography' && (
              <div className="space-y-3.5">
                {/* Difficulty Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {(['easy', 'medium', 'hardcore'] as const).map((tierId) => {
                    const meta = GEO_DIFFICULTY_CONFIG[tierId];
                    const active = geoDifficulty === tierId;
                    return (
                      <button
                        key={tierId}
                        type="button"
                        onClick={() => startGeoRound(tierId)}
                        style={
                          active
                            ? {
                                borderColor: meta.accentHex,
                                backgroundColor: `${meta.accentHex}16`,
                              }
                            : undefined
                        }
                        className={`rounded-2xl border p-2.5 text-start transition-all active:scale-[0.98] ${
                          active
                            ? 'shadow-2xs'
                            : 'bg-white dark:bg-[#222531] border-black/[0.06] dark:border-white/[0.08]'
                        }`}
                      >
                        <div
                          className="text-xs font-bold"
                          style={{ color: active ? meta.accentHex : undefined }}
                        >
                          {meta.label}
                        </div>
                        <div className="text-[10.5px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
                          +{meta.tokensPerHit} ж. · +{meta.socialCreditPerHit} СК
                          {meta.clearBonusLuck > 0 ? ` · +${meta.clearBonusLuck}% Удачи` : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {geoRoundFinished ? (
                  <div className="rounded-[24px] bg-white dark:bg-[#222531] border border-black/[0.07] dark:border-white/[0.09] p-5 text-center space-y-4">
                    <div
                      className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
                      style={{
                        backgroundColor: `${geoTierMeta.accentHex}18`,
                        color: geoTierMeta.accentHex,
                      }}
                    >
                      <Award className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-bold text-[#111318] dark:text-[#F0F2F8]">
                        Раунд завершён: {geoCorrectCount} из {geoRound.length}
                      </h3>
                      <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        {geoRoundSummary.clearedBonus
                          ? `Отличный результат! Вы получили бонус сложности «${geoTierMeta.label}».`
                          : `Наберите 6/${geoRound.length} правильных ответов, чтобы забрать финальный бонус.`}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#2A2E3D] p-2.5">
                        <div className="inline-flex items-center gap-1 font-mono text-sm font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                          <TokenBrandIcon className="w-4 h-4" />
                          <span>+{geoRoundSummary.tokensEarned}</span>
                        </div>
                        <div className="text-[10px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                          Жетонов
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#2A2E3D] p-2.5">
                        <div className="inline-flex items-center gap-1 font-mono text-sm font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                          <SocialCreditBrandIcon className="w-4 h-4" />
                          <span>+{geoRoundSummary.socialCreditEarned}</span>
                        </div>
                        <div className="text-[10px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                          Соц. Кредит
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#2A2E3D] p-2.5">
                        <div className="inline-flex items-center gap-1 font-mono text-sm font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                          <CloverLuckIcon className="w-4 h-4" />
                          <span>+{geoRoundSummary.luckEarned}%</span>
                        </div>
                        <div className="text-[10px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                          Удача
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => startGeoRound(geoDifficulty)}
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[46px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Сыграть новый раунд</span>
                    </button>
                  </div>
                ) : (
                  currentGeo && (
                    <>
                      {/* Progress + Question Card */}
                      <div className="rounded-[24px] bg-white dark:bg-[#222531] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              style={{
                                backgroundColor: `${geoTierMeta.accentHex}1A`,
                                color: geoTierMeta.accentHex,
                              }}
                              className="px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold"
                            >
                              {currentGeo.regionTag}
                            </span>
                            <span className="font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                              {currentGeo.category}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 font-mono font-bold tabular-nums">
                            {geoStreak >= 2 && (
                              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300">
                                <Flame className="w-3.5 h-3.5" />
                                {geoStreak}
                              </span>
                            )}
                            <span className="text-[#111318] dark:text-[#F0F2F8]">
                              {geoIndex + 1}/{geoRound.length}
                            </span>
                          </div>
                        </div>

                        {/* Smooth Progress Track */}
                        <div className="h-1.5 rounded-full bg-[#EEF2FA] dark:bg-[#2B2F3D] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${((geoIndex + (geoPickedIdx !== null ? 1 : 0)) / geoRound.length) * 100}%`,
                              backgroundColor: geoTierMeta.accentHex,
                            }}
                          />
                        </div>

                        <p className="text-sm sm:text-[15px] leading-relaxed font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          {currentGeo.question}
                        </p>
                      </div>

                      {/* Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {currentGeo.options.map((opt, idx) => {
                          const answered = geoPickedIdx !== null;
                          const isPicked = geoPickedIdx === idx;
                          const isRight = idx === currentGeo.correctIndex;
                          let cls =
                            'bg-[#F2F4FA] hover:bg-[#E6ECF8] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] border-black/[0.06] dark:border-white/[0.08] text-[#111318] dark:text-[#F0F2F8]';
                          if (answered) {
                            if (isRight) {
                              cls =
                                'bg-emerald-500/15 border-emerald-500/55 text-emerald-800 dark:text-emerald-200 font-semibold';
                            } else if (isPicked) {
                              cls =
                                'bg-rose-500/15 border-rose-500/50 text-rose-800 dark:text-rose-200';
                            } else {
                              cls =
                                'bg-[#F2F4FA]/55 dark:bg-[#232632]/50 border-transparent opacity-60 text-[#5A5F72] dark:text-[#9FA4B5]';
                            }
                          }
                          return (
                            <button
                              key={`${currentGeo.id}-${idx}`}
                              type="button"
                              disabled={answered}
                              onClick={() => handleAnswerGeo(idx)}
                              className={`min-h-[48px] px-3.5 py-2 rounded-2xl border text-[13px] text-start flex items-center justify-between gap-2 active:scale-[0.98] m3-transition ${cls}`}
                            >
                              <span className="leading-snug">{opt}</span>
                              {answered && isRight && (
                                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                              )}
                              {answered && isPicked && !isRight && (
                                <XCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-300" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation & Next */}
                      {geoPickedIdx !== null && (
                        <div className="space-y-2.5 pt-0.5">
                          <div
                            className={`rounded-2xl px-4 py-3 text-xs leading-relaxed space-y-1 ${
                              geoPickedIdx === currentGeo.correctIndex
                                ? 'bg-emerald-500/14 text-emerald-900 dark:text-emerald-100'
                                : 'bg-amber-500/14 text-amber-900 dark:text-amber-100'
                            }`}
                          >
                            <div className="font-bold flex flex-wrap items-center gap-2">
                              {geoPickedIdx === currentGeo.correctIndex ? (
                                <>
                                  <TokenBrandIcon className="w-4 h-4" />
                                  <span>
                                    Верно! +{geoTierMeta.tokensPerHit} ж. и +
                                    {geoTierMeta.socialCreditPerHit} Соц. Кредита
                                  </span>
                                </>
                              ) : (
                                <span>
                                  Правильный ответ: {currentGeo.options[currentGeo.correctIndex]}
                                </span>
                              )}
                            </div>
                            <p className="opacity-90">{currentGeo.explanation}</p>
                          </div>
                          <button
                            type="button"
                            onClick={handleNextGeo}
                            style={{
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }}
                            className="w-full min-h-[46px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98]"
                          >
                            <span>
                              {geoIndex + 1 < geoRound.length
                                ? 'Следующий вопрос'
                                : 'Подвести итоги раунда'}
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </>
                  )
                )}
              </div>
            )}

            {/* Game 1: Guess Country by Vector Clues */}
            {gameTab === 'countries' && (
              <div className="space-y-3.5">
                <div className="rounded-[24px] bg-white dark:bg-[#222531] border border-black/[0.06] dark:border-white/[0.08] p-5 text-center space-y-3">
                  <div className="flex items-center justify-center gap-2.5">
                    <span
                      style={{
                        backgroundColor: 'var(--m3-accent-soft)',
                        color: 'var(--m3-accent-ink)',
                      }}
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-extrabold tracking-wider border border-[var(--m3-accent)]/25"
                    >
                      {currentCountry.regionTag}
                    </span>
                    {currentCountry.iconKeys.map((ik, i) => (
                      <span
                        key={`${ik}-${i}`}
                        className="w-11 h-11 rounded-2xl bg-[#F2F4FA] dark:bg-[#2B2F3E] flex items-center justify-center"
                        style={{ color: 'var(--m3-accent-ink)' }}
                      >
                        <MaterialFeatureIcon iconKey={ik} className="w-5 h-5" />
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">{currentCountry.hint}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentCountry.options.map((opt) => {
                    const answered = selectedCountryOption !== null;
                    const isPicked = selectedCountryOption === opt;
                    const isRight = opt === currentCountry.answer;
                    let cls =
                      'bg-[#F2F4FA] hover:bg-[#E6ECF8] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] border-black/[0.06] dark:border-white/[0.08] text-[#111318] dark:text-[#F0F2F8]';
                    if (answered) {
                      if (isRight) {
                        cls =
                          'bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-200 font-semibold';
                      } else if (isPicked) {
                        cls = 'bg-red-500/15 border-red-500/45 text-red-800 dark:text-red-200';
                      } else {
                        cls =
                          'bg-[#F2F4FA]/60 dark:bg-[#232632]/50 border-transparent opacity-60 text-[#5A5F72] dark:text-[#9FA4B5]';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswerCountry(opt)}
                        className={`min-h-[46px] px-4 rounded-2xl border text-sm text-start flex items-center justify-between gap-2 active:scale-[0.98] m3-transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        {answered && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {selectedCountryOption !== null && (
                  <div className="space-y-2.5 pt-1">
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-xs font-semibold flex items-center justify-between ${
                        selectedCountryOption === currentCountry.answer
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {selectedCountryOption === currentCountry.answer ? (
                          <>
                            <TokenBrandIcon className="w-4 h-4" />
                            <span>Верно! +{WIN_REWARD_TOKENS} жетон начислен</span>
                          </>
                        ) : (
                          `Правильный ответ: ${currentCountry.answer}`
                        )}
                      </span>
                      <Sparkles className="w-4 h-4 shrink-0" />
                    </div>
                    <button
                      type="button"
                      onClick={handleNextCountry}
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[46px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <span>Следующая страна</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Game 2: True or False from ORETM */}
            {gameTab === 'truefalse' && (
              <div className="space-y-3.5">
                <div className="rounded-[24px] bg-white dark:bg-[#222531] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-2">
                  <div
                    className="text-[11px] font-semibold uppercase tracking-wide"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  >
                    Утверждение от Оретма
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-[#111318] dark:text-[#F0F2F8]">
                    {currentTf.statement}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: true, label: 'Правда' },
                    { value: false, label: 'Ложь' },
                  ].map((btn) => {
                    const answered = selectedTfAnswer !== null;
                    const isPicked = selectedTfAnswer === btn.value;
                    const isRight = currentTf.isTrue === btn.value;
                    let cls =
                      'bg-[#F2F4FA] hover:bg-[#E6ECF8] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] border-black/[0.06] dark:border-white/[0.08] text-[#111318] dark:text-[#F0F2F8]';
                    if (answered) {
                      if (isRight) {
                        cls =
                          'bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-200';
                      } else if (isPicked) {
                        cls = 'bg-red-500/15 border-red-500/45 text-red-800 dark:text-red-200';
                      } else {
                        cls = 'opacity-55 bg-[#F2F4FA] dark:bg-[#232632] border-transparent';
                      }
                    }
                    return (
                      <button
                        key={String(btn.value)}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswerTf(btn.value)}
                        className={`min-h-[48px] rounded-2xl border text-sm font-semibold active:scale-[0.97] m3-transition inline-flex items-center justify-center gap-1.5 ${cls}`}
                      >
                        {btn.value ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedTfAnswer !== null && (
                  <div className="space-y-2.5 pt-1">
                    <div
                      className={`rounded-2xl px-4 py-3 text-xs leading-relaxed space-y-1 ${
                        selectedTfAnswer === currentTf.isTrue
                          ? 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-100'
                          : 'bg-amber-500/15 text-amber-900 dark:text-amber-100'
                      }`}
                    >
                      <div className="font-bold inline-flex items-center gap-1.5">
                        {selectedTfAnswer === currentTf.isTrue ? (
                          <>
                            <TokenBrandIcon className="w-4 h-4" />
                            <span>Точно! +{WIN_REWARD_TOKENS} жетон на баланс</span>
                          </>
                        ) : (
                          'Мимо! В следующий раз повезёт'
                        )}
                      </div>
                      <div>{currentTf.explanation}</div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextTf}
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[46px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <span>Следующий вопрос</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

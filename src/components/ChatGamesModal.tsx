import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Gamepad2, Globe2, HelpCircle, Sparkles, X, XCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TokenBrandIcon, MaterialFeatureIcon } from './BrandIcons';

interface ChatGamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWinTokens: (amount: number, reason: string) => void;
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
    statement: 'Изначально ORETM AI чуть не назвали «ОРЕТМУХА», а итоговое имя дали в честь спонсора Артёма.',
    isTrue: true,
    explanation: 'Правда! Выбирали между ОРЕТМУХА, Lostiik и Farklı, но остановились на ORETM в честь Артёма.',
  },
  {
    statement: 'ORETM AI разработан исключительно в США командой из Кремниевой долины.',
    isTrue: false,
    explanation: 'Ложь! ORETM AI — турецко-немецкая нейросеть от ZIORDR Studio (Турция / Германия).',
  },
  {
    statement: 'Главного шутника среди спонсоров зовут Макс, и он родом из Казахстана.',
    isTrue: true,
    explanation: 'Правда! Макс — казахский спонсор-легенда, который чуть не перевернул Берлин.',
  },
  {
    statement: 'В списке любимых стран разработчика есть экзотические Кирибати и Палау.',
    isTrue: true,
    explanation: 'Правда! Обе страны Океании входят в официальный топ-атлас любимых стран.',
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
    statement: 'Запись на приём в Германии (например, в консульство в Берлине на Heerstraße) часто называют словом Randevu / Termin.',
    isTrue: true,
    explanation: 'Правда! В Берлине главное — не проспать запись и успеть на S-Bahn.',
  },
];

const WIN_REWARD_TOKENS = 1;

export function ChatGamesModal({
  isOpen,
  onClose,
  onWinTokens,
  onPlayRound,
}: ChatGamesModalProps) {
  const [gameTab, setGameTab] = useState<'countries' | 'truefalse'>('countries');
  const [countryIdx, setCountryIdx] = useState(() => Math.floor(Math.random() * COUNTRY_QUIZ_BANK.length));
  const [tfIdx, setTfIdx] = useState(() => Math.floor(Math.random() * TRUE_FALSE_BANK.length));

  const [selectedCountryOption, setSelectedCountryOption] = useState<string | null>(null);
  const [selectedTfAnswer, setSelectedTfAnswer] = useState<boolean | null>(null);
  const [sessionWins, setSessionWins] = useState(0);
  const [sessionTokensEarned, setSessionTokensEarned] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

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
          aria-label="Мини-игры ORETM AI"
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                  <Gamepad2 className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                    Мини-игры чата
                  </h2>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] inline-flex items-center gap-1">
                    <span>За каждый правильный ответ: +{WIN_REWARD_TOKENS}</span>
                    <TokenBrandIcon className="w-4 h-4" />
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Earned Banner */}
            <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="text-[#5A5F72] dark:text-[#9FA4B5]">
                Побед за сессию: <strong className="text-[#111318] dark:text-[#F0F2F8]">{sessionWins}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
                <TokenBrandIcon className="w-4 h-4" />
                <span>+{sessionTokensEarned} ж. получено</span>
              </span>
            </div>

            {/* Game Selector Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#F2F4FA] dark:bg-[#232632]">
              <button
                type="button"
                onClick={() => setGameTab('countries')}
                style={
                  gameTab === 'countries'
                    ? { backgroundColor: 'var(--m3-accent)', color: 'var(--m3-on-accent)' }
                    : undefined
                }
                className="min-h-[40px] px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span className="truncate">Угадай страну</span>
              </button>
              <button
                type="button"
                onClick={() => setGameTab('truefalse')}
                style={
                  gameTab === 'truefalse'
                    ? { backgroundColor: 'var(--m3-accent)', color: 'var(--m3-on-accent)' }
                    : undefined
                }
                className="min-h-[40px] px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="truncate">Правда или ложь</span>
              </button>
            </div>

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
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    {currentCountry.hint}
                  </p>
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
                        cls =
                          'bg-red-500/15 border-red-500/45 text-red-800 dark:text-red-200';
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
                            <span>Верно! +{WIN_REWARD_TOKENS} жетона начислено</span>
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
                  <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--m3-accent-ink)' }}>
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
                            <span>Точно! +{WIN_REWARD_TOKENS} жетона на баланс</span>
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

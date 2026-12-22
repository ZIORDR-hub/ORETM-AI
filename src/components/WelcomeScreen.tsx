import { Brain, Code2, Gamepad2, Ghost, Sparkles, X, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { formatTemplate, useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import type { OretmPersonaId } from '../types/chat';
import { resolveHeaderPersonaMeta } from '../utils/deepThinking';
import { OretmLogo } from './OretmLogo';

interface WelcomeScreenProps {
  onSelectPrompt: (
    prompt: string,
    options?: { deepAnalysis?: boolean; artifactMode?: boolean }
  ) => void;
  activePersona?: OretmPersonaId;
  nickname?: string;
  projectName?: string;
  isEphemeralMode?: boolean;
  incognitoMode?: boolean;
  desktopMode?: boolean;
  topicMemoryNote?: string;
  onClearTopicMemory?: () => void;
}

export function WelcomeScreen({
  onSelectPrompt,
  activePersona = 'classic',
  nickname,
  projectName,
  isEphemeralMode,
  incognitoMode = false,
  desktopMode = false,
  topicMemoryNote,
  onClearTopicMemory,
}: WelcomeScreenProps) {
  const { language, t } = useI18n();
  const f = getFeatureI18n(language);
  const personaMeta = resolveHeaderPersonaMeta(activePersona);

  const suggestionCards = [
    {
      id: 'deep-analysis',
      title: 'Глубокий анализ темы',
      subtitle: 'Сравнение, таблицы, плюсы/минусы и шаг размышлений',
      prompt:
        'Сделай глубокий сравнительный анализ темы: ключевые подходы, плюсы и минусы в таблице, скрытые риски и практические выводы (на примере выбора архитектуры современного веб-приложения).',
      badge: '🧠 Deep Research',
      icon: Brain,
      options: { deepAnalysis: true },
    },
    {
      id: 'live-artifact',
      title: 'Создать интерактивный Артефакт',
      subtitle: 'Готовый HTML/JS виджет с живым предпросмотром',
      prompt:
        'Создай красивый интерактивный веб-артефакт: трекер задач и таймер Фокуса (Pomodoro) с прогресс-баром, тёмной темой и звуковым сигналом.',
      badge: '⚡ Живой Артефакт',
      icon: Zap,
      options: { artifactMode: true },
    },
    {
      id: 'code-help',
      title: 'Помощь с кодом',
      subtitle: 'Отладка, рефакторинг и чистые паттерны',
      prompt:
        'Помоги разобрать лучшие практики чистого TypeScript и React: как избегать лишних рендеров, правильно типизировать состояние и делать надёжную обработку ошибок.',
      badge: 'Dev Studio',
      icon: Code2,
      options: undefined,
    },
    {
      id: 'quiz-game',
      title: 'Викторина или игра',
      subtitle: 'Интерактивный квиз или мини-аркада прямо в чате',
      prompt:
        'Создай интерактивный веб-квиз на 5 интересных вопросов (космос, география и технологии) с подсчётом очков, подсказками и финальным рейтингом.',
      badge: '🎮 Интерактив',
      icon: Gamepad2,
      options: { artifactMode: true },
    },
  ];

  const greeting = nickname?.trim()
    ? formatTemplate(t.welcomeGreetingNamed, { name: nickname.trim() })
    : t.welcomeGreeting;

  return (
    <div className="flex flex-col items-center justify-center min-h-full px-4 py-8 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
        className={`w-full flex flex-col items-center text-center ${
          desktopMode ? 'max-w-2xl' : 'max-w-xl'
        }`}
      >
        <div className="mb-4 drop-shadow-[0_12px_30px_rgba(66,133,244,0.22)] dark:drop-shadow-[0_12px_32px_rgba(66,133,244,0.25)]">
          <OretmLogo size={64} withBadgeBackground />
        </div>

        {personaMeta.id !== 'standard' && (
          <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--m3-accent-container)] text-[var(--m3-on-accent-container)] border border-[var(--m3-accent)]/25 text-xs font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Личность: {personaMeta.label}</span>
          </div>
        )}

        {incognitoMode && (
          <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2B2F37] border border-white/[0.12] text-xs font-semibold text-[#ECEEF2]">
            <Ghost className="w-3.5 h-3.5 text-[#AEB5C2]" />
            <span>{f.incognitoActiveBadge}</span>
          </div>
        )}

        {topicMemoryNote && !incognitoMode && !isEphemeralMode && (
          <div
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
              borderColor: 'var(--m3-accent)',
            }}
            className="mb-5 w-full rounded-[24px] border px-4 py-3.5 text-start flex items-start justify-between gap-3 shadow-xs"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5"
              >
                <Brain className="w-4 h-4" />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="text-[13.5px] font-semibold leading-snug">
                  Память о прошлой беседе сохранена — можно продолжать тему в чистом чате.
                </div>
                <p className="text-xs opacity-85 leading-relaxed line-clamp-3">
                  {topicMemoryNote}
                </p>
              </div>
            </div>
            {onClearTopicMemory && (
              <button
                type="button"
                onClick={onClearTopicMemory}
                aria-label="Сбросить сохранённую память темы"
                title="Сбросить память темы"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <h1 className="font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.02em] text-balance leading-[1.16] mb-2.5 gemini-greeting-gradient">
          {greeting}
        </h1>

        <p className="text-[15px] text-[#5A5F72] dark:text-[#A8B0C2] max-w-md leading-relaxed mb-7">
          {incognitoMode
            ? f.incognitoActiveHint
            : isEphemeralMode
              ? t.welcomeEphemeralSubtitle
              : projectName
                ? formatTemplate(t.welcomeProjectSubtitle, { project: projectName })
                : t.welcomeSubtitle}
        </p>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          {suggestionCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.24,
                  delay: 0.03 + idx * 0.03,
                  ease: [0.2, 0, 0, 1],
                }}
                onClick={() => onSelectPrompt(item.prompt, item.options)}
                className="group m3-glass-surface flex items-start gap-3.5 text-start min-h-[82px] px-4 py-3.5 rounded-[24px] bg-[#FFFFFF]/90 dark:bg-[#1B1D26]/90 hover:bg-[#EDF3FC] dark:hover:bg-[#232734] active:scale-[0.985] border border-black/[0.06] dark:border-white/[0.07] hover:border-[var(--m3-accent)]/35 m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shadow-[0_2px_12px_rgba(15,23,42,0.035)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.2)]"
              >
                <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold leading-snug text-[#1A1C22] dark:text-[#E8ECF4]">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11.5px] leading-snug text-[#5A5F72] dark:text-[#9AA2B8] line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

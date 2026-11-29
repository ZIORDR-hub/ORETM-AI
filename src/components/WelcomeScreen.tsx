import { Brain, Code2, Compass, Ghost, Image, Mail, X } from 'lucide-react';
import { motion } from 'motion/react';
import { formatTemplate, useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import { OretmLogo } from './OretmLogo';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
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

  const suggestionPrompts = [
    {
      id: 'explain',
      title: t.promptExplain,
      icon: Compass,
    },
    {
      id: 'code',
      title: t.promptCode,
      icon: Code2,
    },
    {
      id: 'image',
      title: t.promptImage,
      icon: Image,
    },
    {
      id: 'letter',
      title: t.promptLetter,
      icon: Mail,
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
        transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
        className={`w-full flex flex-col items-center text-center ${
          desktopMode ? 'max-w-2xl' : 'max-w-xl'
        }`}
      >
        <div className="mb-5 drop-shadow-[0_12px_28px_rgba(37,99,235,0.18)] dark:drop-shadow-[0_12px_28px_rgba(0,0,0,0.38)]">
          <OretmLogo size={62} withBadgeBackground />
        </div>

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

        <h1 className="font-display text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#111318] dark:text-[#F0F2F8] text-balance leading-[1.2] mb-2.5">
          {greeting}
        </h1>

        <p className="text-[15px] text-[#5A5F72] dark:text-[#B5B8C5] max-w-md leading-relaxed mb-8">
          {incognitoMode
            ? f.incognitoActiveHint
            : isEphemeralMode
              ? t.welcomeEphemeralSubtitle
              : projectName
                ? formatTemplate(t.welcomeProjectSubtitle, { project: projectName })
                : t.welcomeSubtitle}
        </p>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {suggestionPrompts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: 0.03 + idx * 0.035,
                  ease: [0.2, 0, 0, 1],
                }}
                onClick={() => onSelectPrompt(item.title)}
                className="group flex items-center gap-3.5 text-start min-h-[62px] px-4 py-3.5 rounded-[24px] bg-[#FFFFFF] dark:bg-[#1B1D26] hover:bg-[#EFF3FA] dark:hover:bg-[#242836] active:scale-[0.98] border border-black/[0.07] dark:border-white/[0.08] hover:border-[var(--m3-accent)]/40 m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shadow-[0_4px_16px_rgba(15,23,42,0.045)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.2)]"
              >
                <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[14px] font-medium leading-[1.35] text-[#1A1C22] dark:text-[#E3E5EC]">
                  {item.title}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

import { useEffect } from 'react';
import { Pencil, Send, X, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MaterialFeatureIcon } from './BrandIcons';

export interface QuickPromptTemplateItem {
  id: string;
  iconKey: string;
  title: string;
  subtitle: string;
  prompt: string;
}

const QUICK_PROMPT_TEMPLATES: QuickPromptTemplateItem[] = [
  {
    id: 'tg-post',
    iconKey: 'file-text',
    title: 'Пост для Telegram',
    subtitle: 'Яркий цепляющий пост с заголовком и призывом к действию',
    prompt: 'Напиши цепляющий пост для Telegram-канала с классным заголовком, структурой и вопросом для обсуждения в комментариях на тему: ',
  },
  {
    id: 'homework-steps',
    iconKey: 'graduation',
    title: 'Решить домашку по шагам',
    subtitle: 'Дано, правило/формула, подробный разбор и проверка',
    prompt: 'Разбери домашнее задание максимально понятно по шагам (Дано -> Правило/Формула -> Подробное решение -> Проверка): ',
  },
  {
    id: 'tr-de-en',
    iconKey: 'globe',
    title: 'Перевести на турецкий / немецкий / английский',
    subtitle: 'Живой перевод сразу на три языка с произношением',
    prompt: 'Переведи естественно и по смыслу сразу на турецкий, немецкий и английский с краткими пояснениями нюансов: ',
  },
  {
    id: 'video-idea',
    iconKey: 'film',
    title: 'Идея для видео',
    subtitle: 'Хук на 3 секунды, сценарий и монтаж для Shorts/Reels/TikTok',
    prompt: 'Придумай вирусную идею и готовый сценарий для короткого видео (хук в первые 3 секунды, сцены, озвучка и финал) на тему: ',
  },
  {
    id: 'sponsor-council',
    iconKey: 'crown',
    title: 'Совет Спонсоров (/совет)',
    subtitle: 'ORETM, Артём, Тимофей, Реджеп, Мехмед и Макс разберут вопрос',
    prompt: '/совет Стоит ли изучать программирование в 2026–2027 году и с чего лучше начать?',
  },
  {
    id: 'code-audit',
    iconKey: 'terminal',
    title: 'Найти баги и улучшить код',
    subtitle: 'Проверка логики, безопасности и оптимизация',
    prompt: 'Проверь мой код, найди потенциальные баги, утечки и предложи чистую оптимизированную версию:\n',
  },
];

interface QuickPromptsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendPrompt: (prompt: string) => void;
  onInsertPrompt: (prompt: string) => void;
}

export function QuickPromptsModal({
  isOpen,
  onClose,
  onSendPrompt,
  onInsertPrompt,
}: QuickPromptsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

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
          aria-label="Библиотека быстрых промптов"
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-2xl max-h-[86dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                    Шаблоны промптов
                  </h2>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    Нажмите на карточку для вставки или отправьте сразу в 1 клик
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

            <div className="space-y-2">
              {QUICK_PROMPT_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-[22px] bg-white dark:bg-[#222531] border border-black/[0.06] dark:border-white/[0.08] p-3.5 flex items-center justify-between gap-2.5 shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onInsertPrompt(tpl.prompt);
                      onClose();
                    }}
                    className="flex-1 min-w-0 flex items-start gap-3 text-start active:scale-[0.99] transition-transform"
                  >
                    <span
                      className="w-10 h-10 rounded-2xl bg-[#F2F4FA] dark:bg-[#2B2F3E] flex items-center justify-center shrink-0"
                      style={{ color: 'var(--m3-accent-ink)' }}
                    >
                      <MaterialFeatureIcon iconKey={tpl.iconKey} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] leading-snug">
                        {tpl.title}
                      </div>
                      <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] line-clamp-2 mt-0.5">
                        {tpl.subtitle}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onInsertPrompt(tpl.prompt);
                        onClose();
                      }}
                      aria-label={`Подставить ${tpl.title}`}
                      title="В поле ввода"
                      className="w-9 h-9 rounded-full bg-[#F2F4FA] hover:bg-[#E4EAF6] dark:bg-[#2A2E3C] dark:hover:bg-[#34394A] text-[#323746] dark:text-[#D5D9E6] flex items-center justify-center active:scale-[0.93]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSendPrompt(tpl.prompt);
                        onClose();
                      }}
                      aria-label={`Отправить ${tpl.title}`}
                      title="Отправить сразу"
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-9 h-9 rounded-full flex items-center justify-center shadow-xs active:scale-[0.93]"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

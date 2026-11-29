import { useEffect } from 'react';
import { MessageSquare, Plus, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChatMessage, ChatSession } from '../types/chat';

interface ForwardChatSheetProps {
  message: ChatMessage | null;
  sessions: ChatSession[];
  activeSessionId: string;
  isEphemeralMode: boolean;
  onClose: () => void;
  onForwardToSession: (targetSessionId: string | 'new', msg: ChatMessage) => void;
}

export function ForwardChatSheet({
  message,
  sessions,
  activeSessionId,
  isEphemeralMode,
  onClose,
  onForwardToSession,
}: ForwardChatSheetProps) {
  useEffect(() => {
    if (!message) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [message, onClose]);

  const availableSessions = sessions
    .filter((s) => (isEphemeralMode ? true : s.id !== activeSessionId))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <AnimatePresence>
      {message && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Переслать сообщение в другой чат"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] bg-[#F7F9FD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.09] shadow-[0_18px_46px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.58)] overflow-hidden flex flex-col max-h-[82dvh]"
          >
            <div className="px-5 pt-4 pb-3 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Переслать в другой чат
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                  {message.text.trim() || message.attachments?.[0]?.name || 'Сообщение'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto space-y-2 chat-scroll">
              <button
                type="button"
                onClick={() => {
                  onForwardToSession('new', message);
                  onClose();
                }}
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-full min-h-[50px] px-4 rounded-2xl flex items-center justify-between gap-3 text-left font-medium text-sm active:scale-[0.98] m3-transition"
              >
                <span className="flex items-center gap-3">
                  <Plus className="w-5 h-5 shrink-0" />
                  <span>Новый чат</span>
                </span>
                <Send className="w-4 h-4 opacity-80 shrink-0" />
              </button>

              {availableSessions.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <div className="px-2 text-[11px] font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                    Существующие чаты
                  </div>
                  {availableSessions.map((session) => (
                    <button
                      key={session.id}
                      type="button"
                      onClick={() => {
                        onForwardToSession(session.id, message);
                        onClose();
                      }}
                      className="w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#232633] hover:bg-[#EDF2FA] dark:hover:bg-[#2B2F3E] border border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3 text-left active:scale-[0.98] m3-transition"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <MessageSquare
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--m3-accent)' }}
                        />
                        <span className="min-w-0">
                          <span className="block text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                            {session.title || 'Новый чат'}
                          </span>
                          <span className="block text-[11px] text-[#6B7185] dark:text-[#8E93A6]">
                            Сообщений: {session.messages.length}
                          </span>
                        </span>
                      </span>
                      <Send className="w-4 h-4 text-[#6B7185] dark:text-[#9FA4B5] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

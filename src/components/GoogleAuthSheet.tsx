import React, { useEffect, useState } from 'react';
import { Check, Trash2, UserPlus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { UserProfile } from '../types/chat';

interface GoogleAuthSheetProps {
  isOpen: boolean;
  onClose: () => void;
  savedProfiles: UserProfile[];
  activeProfile: UserProfile | null;
  onSelectProfile: (profile: UserProfile) => void;
  onSignInNew: (profile: UserProfile) => void;
  onRemoveProfile: (profileId: string) => void;
}

export function GoogleLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function ProfileAvatar({
  profile,
  sizeClass = 'w-9 h-9 text-xs',
}: {
  profile: UserProfile;
  sizeClass?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (profile.avatarUrl && !imgError) {
    return (
      <img
        src={profile.avatarUrl}
        alt={profile.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-full object-cover border border-black/10 dark:border-white/15 shrink-0`}
      />
    );
  }

  const initial = (profile.name || profile.email || 'U').trim().charAt(0).toUpperCase();
  return (
    <span
      style={{
        backgroundColor: 'var(--m3-accent)',
        color: 'var(--m3-on-accent)',
      }}
      className={`${sizeClass} rounded-full font-display font-semibold flex items-center justify-center shrink-0`}
    >
      {initial}
    </span>
  );
}

export function GoogleAuthSheet({
  isOpen,
  onClose,
  savedProfiles,
  activeProfile,
  onSelectProfile,
  onSignInNew,
  onRemoveProfile,
}: GoogleAuthSheetProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanName) {
      setError('Введите ваше имя.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Введите корректный адрес электронной почты Google.');
      return;
    }

    const cleanAvatar = avatarUrl.trim();
    if (cleanAvatar && !/^https?:\/\//i.test(cleanAvatar)) {
      setError('Ссылка на аватар должна начинаться с https://');
      return;
    }

    const profile: UserProfile = {
      id: `google:${cleanEmail}`,
      name: cleanName,
      email: cleanEmail,
      avatarUrl: cleanAvatar || undefined,
    };

    onSignInNew(profile);
    setName('');
    setEmail('');
    setAvatarUrl('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-auth-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] bg-[#FFFFFF] dark:bg-[#1B1D24] border-t sm:border border-black/[0.08] dark:border-white/[0.09] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.16)] dark:shadow-[0_-12px_48px_rgba(0,0,0,0.52)] max-h-[88dvh] overflow-y-auto chat-scroll"
          >
            <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#F2F4FA] dark:bg-[#252834] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center shrink-0">
                  <GoogleLogo className="w-5 h-5" />
                </span>
                <div>
                  <h2
                    id="google-auth-title"
                    className="font-display text-lg font-semibold text-[#1A1C22] dark:text-[#F0F2F8] leading-tight"
                  >
                    Вход через Google
                  </h2>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    Чаты и настройки привязываются к профилю
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно входа"
                className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Saved Google Profiles */}
            {savedProfiles.length > 0 && (
              <div className="mb-5 space-y-2">
                <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                  Сохранённые аккаунты
                </p>
                {savedProfiles.map((profile) => {
                  const isActive = activeProfile?.id === profile.id;
                  return (
                    <div
                      key={profile.id}
                      style={
                        isActive
                          ? {
                              backgroundColor: 'var(--m3-accent-soft)',
                              borderColor: 'var(--accent-color)',
                            }
                          : undefined
                      }
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-[20px] border transition-colors ${
                        isActive
                          ? ''
                          : 'bg-[#F5F7FC] dark:bg-[#222530] border-black/[0.06] dark:border-white/[0.07]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProfile(profile);
                          onClose();
                        }}
                        className="flex-1 flex items-center gap-3 text-left min-w-0 py-0.5"
                      >
                        <ProfileAvatar profile={profile} sizeClass="w-10 h-10 text-sm" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1A1C22] dark:text-[#F0F2F8] truncate">
                            {profile.name}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                            {profile.email}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {isActive && (
                          <span
                            style={{
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }}
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                          >
                            <Check className="w-4 h-4" />
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveProfile(profile.id)}
                          aria-label={`Удалить профиль ${profile.name}`}
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#D93025] dark:hover:text-[#F2B8B5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add / Sign In Google Profile Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                <UserPlus className="w-3.5 h-3.5" />
                <span>Добавить или войти в аккаунт</span>
              </div>

              {error && (
                <div className="px-3.5 py-2.5 rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/80 border border-[#D93025]/25 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] mb-1">
                  Имя
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Например, Алексей"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] text-[15px] text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] mb-1">
                  Google Почта (Gmail)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] text-[15px] text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] mb-1">
                  Ссылка на фото профиля (необязательно)
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] text-[15px] text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[48px] mt-2 rounded-full font-semibold text-[15px] flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shadow-xs"
              >
                <GoogleLogo className="w-4 h-4 bg-white rounded-full p-0.5" />
                <span>Продолжить с Google</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

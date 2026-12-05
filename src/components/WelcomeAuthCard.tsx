import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Info,
  Mail,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SUPPORTED_LANGUAGES,
  getLanguageMeta,
  useI18n,
} from '../i18n';
import type { LogoShapeOption, ResponseLanguage, UserProfile } from '../types/chat';
import { GoogleLogo, ProfileAvatar } from './GoogleAuthSheet';
import { OretmLogo } from './OretmLogo';

interface WelcomeAuthCardProps {
  isOpen: boolean;
  logoShape?: LogoShapeOption;
  currentLanguage: ResponseLanguage;
  onSelectLanguage: (lang: ResponseLanguage) => void;
  savedProfiles: UserProfile[];
  onSignInProfile: (profile: UserProfile) => void;
  onContinueAsGuest: () => void;
}

function AppleLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  );
}

export function WelcomeAuthCard({
  isOpen,
  logoShape = 'standard',
  currentLanguage,
  onSelectLanguage,
  savedProfiles,
  onSignInProfile,
  onContinueAsGuest,
}: WelcomeAuthCardProps) {
  const { language, t, isRtl } = useI18n();
  const [step, setStep] = useState<'menu' | 'google' | 'email'>('menu');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [appleNotice, setAppleNotice] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [langSearch, setLangSearch] = useState('');

  const activeLangMeta = getLanguageMeta(currentLanguage);

  const filteredLanguages = useMemo(() => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (item) =>
        item.nativeName.toLowerCase().includes(q) ||
        item.russianName.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }, [langSearch]);

  useEffect(() => {
    if (isOpen) {
      setStep('menu');
      setName('');
      setEmail('');
      setError('');
      setAppleNotice(false);
      setIsLangModalOpen(false);
      setLangSearch('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isLangModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLangModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLangModalOpen]);

  const isRu = language === 'ru';

  const handleSubmitForm = (e: React.FormEvent, provider: 'google' | 'email') => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setError(isRu ? 'Введите ваше имя.' : 'Please enter your name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(
        isRu
          ? 'Введите корректный адрес электронной почты.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    onSignInProfile({
      id: `${provider}:${cleanEmail}`,
      name: cleanName,
      email: cleanEmail,
      authProvider: provider,
      signedInAt: Date.now(),
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          className="fixed inset-0 z-[72] flex flex-col items-center justify-between p-4 sm:p-6 bg-gradient-to-b from-[#DFF0FE] via-[#EEF5FF] to-[#F7F9FD] dark:from-[#121520] dark:via-[#141722] dark:to-[#121318] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-auth-title"
        >
          <div aria-hidden="true" className="h-2 shrink-0" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
            className="w-full max-w-[420px] rounded-[30px] bg-white/95 dark:bg-[#1B1D26]/95 backdrop-blur-xl border border-black/[0.07] dark:border-white/[0.1] p-6 sm:p-7 shadow-[0_20px_54px_rgba(25,118,210,0.14)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] space-y-5 my-auto"
          >
            {/* Header */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-3.5 drop-shadow-[0_10px_22px_rgba(25,118,210,0.18)]">
                <OretmLogo
                  size={logoShape === 'flower' ? 68 : 60}
                  shape={logoShape}
                  withBadgeBackground
                />
              </div>
              <h2
                id="welcome-auth-title"
                className="font-display text-[22px] font-semibold tracking-tight text-[#111318] dark:text-[#F0F2F8] leading-snug text-balance"
              >
                {step === 'google'
                  ? isRu
                    ? 'Вход через Google'
                    : t.signInGoogle
                  : step === 'email'
                  ? isRu
                    ? 'Вход по почте'
                    : 'Sign in with Email'
                  : isRu
                  ? 'Добро пожаловать в ORETM AI'
                  : t.splashWelcome}
              </h2>

              {/* Starting Language Pill directly under heading */}
              <button
                type="button"
                onClick={() => {
                  setLangSearch('');
                  setIsLangModalOpen(true);
                }}
                style={{
                  backgroundColor: 'var(--m3-accent-soft)',
                  color: 'var(--m3-accent-ink)',
                }}
                className="mt-3 min-h-[40px] max-w-full px-4 py-1.5 rounded-full border border-[var(--m3-accent)]/25 hover:brightness-95 dark:hover:brightness-110 inline-flex items-center justify-center gap-2 text-xs font-semibold active:scale-[0.97] m3-transition shadow-xs"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {isRu ? 'Начать с языка...' : 'Start in language...'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-[#1B1D26]/85 text-[#111318] dark:text-[#F0F2F8] text-[11px] font-medium shrink-0">
                  {activeLangMeta.nativeName}
                </span>
              </button>

              <p className="text-[13px] text-[#5A5F72] dark:text-[#9FA4B5] mt-2.5 leading-relaxed">
                {step === 'menu'
                  ? isRu
                    ? 'Выберите способ входа для сохранения чатов, памяти и настроек'
                    : 'Choose a sign-in method to save your chats, memory, and settings'
                  : step === 'google'
                  ? isRu
                    ? 'Укажите профиль Google для синхронизации чатов и памяти'
                    : 'Enter your Google profile to sync chats and memory'
                  : isRu
                  ? 'Введите имя и почту для создания или входа в профиль'
                  : 'Enter your name and email to create or access your profile'}
              </p>
            </div>

            {step === 'menu' ? (
              <div className="space-y-3">
                {/* Saved profiles quick 1-tap restore if present */}
                {savedProfiles.length > 0 && (
                  <div className="space-y-1.5 pb-1">
                    <div className="text-[11px] font-semibold text-[#5A5F72] dark:text-[#9FA4B5] px-1">
                      {isRu ? 'Сохранённые профили' : 'Saved profiles'}
                    </div>
                    {savedProfiles.slice(0, 2).map((profile) => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => onSignInProfile(profile)}
                        className="w-full min-h-[54px] px-3.5 py-2 rounded-[20px] bg-[#EEF3FC] hover:bg-[#E2EBFB] dark:bg-[#242938] dark:hover:bg-[#2C3244] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 text-start active:scale-[0.98] m3-transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ProfileAvatar profile={profile} sizeClass="w-9 h-9 text-xs" />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                              {profile.name}
                            </div>
                            <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                              {profile.email}
                            </div>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 text-[#5A5F72] dark:text-[#9FA4B5] ${
                            isRtl ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* 1. Войти через Google */}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAppleNotice(false);
                    setStep('google');
                  }}
                  className="w-full min-h-[52px] px-4 rounded-full bg-white hover:bg-[#F3F6FC] dark:bg-[#242733] dark:hover:bg-[#2D3140] border border-black/[0.1] dark:border-white/[0.12] text-[14.5px] font-semibold text-[#1A1C22] dark:text-[#F0F2F8] flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] m3-transition"
                >
                  <GoogleLogo className="w-[18px] h-[18px] shrink-0" />
                  <span>{isRu ? 'Войти через Google' : t.signInGoogle}</span>
                </button>

                {/* 2. Зарегистрироваться / Войти по почте */}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAppleNotice(false);
                    setStep('email');
                  }}
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="w-full min-h-[52px] px-4 rounded-full border border-[var(--m3-accent)]/25 hover:brightness-95 dark:hover:brightness-110 text-[14.5px] font-semibold flex items-center justify-center gap-2.5 active:scale-[0.98] m3-transition"
                >
                  <Mail className="w-[18px] h-[18px] shrink-0" />
                  <span>
                    {isRu
                      ? 'Зарегистрироваться / Войти по почте'
                      : 'Sign up / Sign in with Email'}
                  </span>
                </button>

                {/* 3. Продолжить через учетную запись Apple */}
                <button
                  type="button"
                  onClick={() => setAppleNotice((v) => !v)}
                  className="w-full min-h-[52px] px-4 rounded-full bg-[#111318] hover:bg-[#1E222B] dark:bg-[#F4F6FB] dark:hover:bg-white text-white dark:text-[#111318] text-[14.5px] font-semibold flex items-center justify-center gap-2.5 active:scale-[0.98] m3-transition"
                >
                  <AppleLogo className="w-[18px] h-[18px] shrink-0" />
                  <span>
                    {isRu
                      ? 'Продолжить через учетную запись Apple'
                      : 'Continue with Apple'}
                  </span>
                </button>

                <AnimatePresence>
                  {appleNotice && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -4, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-[20px] bg-[#EEF3FC] dark:bg-[#232736] border border-[var(--m3-accent)]/25 px-3.5 py-2.5 flex items-start gap-2.5 text-start">
                        <Info
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: 'var(--m3-accent-ink)' }}
                        />
                        <span className="text-xs font-medium text-[#1F293D] dark:text-[#DCE4F7] leading-relaxed">
                          {isRu
                            ? 'Вход и регистрация через учетную запись Apple появятся скоро в будущем'
                            : 'Sign in and registration with Apple ID will arrive in a future update'}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.09]" />
                  <span className="text-[11px] font-medium text-[#6B7185] dark:text-[#8E93A6]">
                    {isRu ? 'или' : 'or'}
                  </span>
                  <div className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.09]" />
                </div>

                {/* 4. Войти как гость */}
                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  className="w-full min-h-[48px] px-4 rounded-full bg-[#F2F4FA] hover:bg-[#E7ECF7] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] border border-black/[0.06] dark:border-white/[0.07] text-[14px] font-medium text-[#323746] dark:text-[#D5D9E6] flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
                >
                  <User className="w-4 h-4 shrink-0 opacity-80" />
                  <span>{isRu ? 'Войти как гость' : t.guestProfile}</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => handleSubmitForm(e, step)}
                className="space-y-3.5"
              >
                {error && (
                  <div className="px-3.5 py-2.5 rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/85 border border-[#D93025]/25 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6]">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] mb-1">
                    {isRu ? 'Имя' : 'Name'}
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError('');
                    }}
                    placeholder={isRu ? 'Например, Алексей' : 'e.g. Alex'}
                    className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] text-[15px] text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] mb-1">
                    {step === 'google'
                      ? isRu
                        ? 'Google Почта (Gmail)'
                        : 'Google Email (Gmail)'
                      : isRu
                      ? 'Электронная почта'
                      : 'Email address'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder={step === 'google' ? 'name@gmail.com' : 'name@example.com'}
                    className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] text-[15px] text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep('menu');
                    }}
                    className="min-h-[48px] px-4 rounded-full bg-[#F2F4FA] hover:bg-[#E7ECF7] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] text-sm font-medium text-[#323746] dark:text-[#D5D9E6] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition shrink-0"
                  >
                    <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                    <span>{t.back}</span>
                  </button>

                  <button
                    type="submit"
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="flex-1 min-h-[48px] px-4 rounded-full font-semibold text-[14.5px] inline-flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] m3-transition"
                  >
                    {step === 'google' ? (
                      <GoogleLogo className="w-4 h-4 bg-white rounded-full p-0.5 shrink-0" />
                    ) : (
                      <Sparkles className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {step === 'google'
                        ? isRu
                          ? 'Продолжить'
                          : 'Continue'
                        : t.signIn}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>

          {/* Bottom 3-line Footer */}
          <footer className="w-full max-w-md text-center space-y-0.5 text-[11px] leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5] shrink-0 pt-4 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
            <p className="font-semibold text-[#3C4257] dark:text-[#C8CDDC]">
              ZIORDR Studio © 2026
            </p>
            <p className="font-medium">Версия 2.0 (Android 15 Edition)</p>
            <p className="text-[10.5px] opacity-90 text-balance">
              Умный ИИ-ассистент нового поколения. Все данные и ключи хранятся локально на вашем устройстве
            </p>
          </footer>

          {/* Searchable 50+ Languages Modal Sheet */}
          <AnimatePresence>
            {isLangModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => setIsLangModalOpen(false)}
                className="fixed inset-0 z-[78] bg-black/50 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-label={t.languageLabel}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 shadow-2xl flex flex-col max-h-[82dvh] space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    <div className="min-w-0">
                      <h3 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                        {t.languageLabel} ({SUPPORTED_LANGUAGES.length})
                      </h3>
                      <p className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                        {t.languageAiHint}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsLangModalOpen(false)}
                      aria-label={t.cancel}
                      className="w-10 h-10 rounded-full bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] flex items-center justify-center shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="relative shrink-0">
                    <Search
                      className={`w-4 h-4 text-[#7B8194] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                        isRtl ? 'right-3.5' : 'left-3.5'
                      }`}
                    />
                    <input
                      type="search"
                      autoFocus
                      value={langSearch}
                      onChange={(e) => setLangSearch(e.target.value)}
                      placeholder={t.languageSearchPlaceholder}
                      aria-label={t.languageSearchPlaceholder}
                      className={`w-full h-11 rounded-full bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] text-sm text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)] ${
                        isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                      }`}
                    />
                  </div>

                  <div className="flex-1 overflow-y-auto chat-scroll rounded-[20px] bg-white dark:bg-[#14161E] border border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {filteredLanguages.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        {t.nothingFound}
                      </div>
                    ) : (
                      filteredLanguages.map((item) => {
                        const isSelected = item.id === currentLanguage;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onSelectLanguage(item.id);
                              setIsLangModalOpen(false);
                            }}
                            className={`w-full min-h-[52px] px-4 py-2.5 flex items-center justify-between gap-3 text-start transition-colors ${
                              isSelected
                                ? 'bg-[var(--m3-accent-soft)]'
                                : 'hover:bg-[#F5F7FC] dark:hover:bg-[#1E212D]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                                {item.nativeName}
                              </div>
                              <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                                {item.russianName} · {item.englishName}
                                {item.rtl ? ' · RTL' : ''}
                              </div>
                            </div>
                            {isSelected && (
                              <span
                                style={{
                                  backgroundColor: 'var(--m3-accent)',
                                  color: 'var(--m3-on-accent)',
                                }}
                                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

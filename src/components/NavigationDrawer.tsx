import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CalendarClock,
  ChevronDown,
  Code2,
  Crown,
  Eraser,
  Film,
  Flame,
  FolderKanban,
  Ghost,
  Gift,
  Languages,
  ListChecks,
  Lock,
  LockOpen,
  MapPin,
  MessageSquare,
  Music,
  Newspaper,
  Palette,
  PenTool,
  Puzzle,
  Search,
  Settings,
  ShoppingBag,
  Sliders,
  Sparkles,
  SquarePen,
  StickyNote,
  Store,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../i18n';
import { getFeatureI18n, getPolishedUiI18n } from '../i18n/featureTranslations';
import type {
  AnimationEffectOption,
  ChatSession,
  InputMode,
  MainView,
  RefreshRateOption,
  UserExtendedProfile,
  UserProfile,
} from '../types/chat';
import {
  getMotionDurationSeconds,
  getMotionEaseTuple,
} from '../utils/appearanceEngine';
import { getPlanMeta, type SubscriptionTierId } from '../utils/tokenEconomy';
import {
  ONESHOT_NIKO_STICKER_IMAGE,
  formatSocialCreditScore,
} from '../utils/socialCredit';
import {
  type AvatarFrameId,
} from '../utils/winterEventPass';
import { getNicknameRenderProps } from '../utils/storeCatalog';
import { UserAvatarDisplay } from './ProfileView';
import { LensIcon } from './LensIcon';
import { OretmLogo } from './OretmLogo';
import { PWAInstallButton } from './PWAInstallBanner';
import {
  IronCrateBrandIcon,
  OretmikBrandIcon,
  PlansBrandIcon,
  Season1PassIcon,
  SocialCreditBrandIcon,
  StoreBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './BrandIcons';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: MainView;
  onSelectView: (view: MainView) => void;
  activeInputMode?: InputMode;
  onActivateSmartMode?: (mode: InputMode) => void;
  onOpenImageStyles?: () => void;
  onOpenAnimations?: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
  onDeleteSession: (sessionId: string) => void;
  onClearAllChats: () => void;
  onOpenCustomize: () => void;
  onOpenNews: () => void;
  onOpenWhatsNew: () => void;
  onOpenSettings: () => void;
  onOpenGoogleAuth: () => void;
  activeProfile: UserProfile | null;
  extendedProfile?: UserExtendedProfile;
  libraryTotalCount: number;
  scheduledCount: number;
  projectsCount: number;
  notesCount: number;
  shoppingListCount?: number;
  onRequestClearChat?: (sessionId: string) => void;
  refreshRateHz?: RefreshRateOption;
  animationEffect?: AnimationEffectOption;
  docked?: boolean;
  hasSecurityPin?: boolean;
  unlockedSessionIds?: string[];
  onToggleLockSession?: (sessionId: string) => void;
  integrationMapsEnabled?: boolean;
  integrationMusicEnabled?: boolean;
  integrationShoppingEnabled?: boolean;
  integrationCodeStudioEnabled?: boolean;
  integrationNotesEnabled?: boolean;
  incognitoMode?: boolean;
  onToggleIncognito?: () => void;
  tokenBalance?: number;
  oretmikBalance?: number;
  subscriptionTier?: SubscriptionTierId;
  socialCreditScore?: number;
  unlockedOneShotSticker?: boolean;
  unlockedFourthLobotryasBadge?: boolean;
  dailyGiftAvailable?: boolean;
  dailyGiftReward?: number;
  onClaimDailyGift?: () => void;
  onOpenAiCamera?: () => void;
  season1Level?: number;
  season1Actions?: number;
  onOpenSeason1Pass?: () => void;
  onOpenStoreOretmiki?: () => void;
  onOpenIronCrateTeaser?: () => void;
  activeAvatarFrameId?: AvatarFrameId | null;
  showCrown?: boolean;
  focusSearchSignal?: number;
}

function formatSessionDate(ts: number, locale = 'ru-RU'): string {
  try {
    const date = new Date(ts);
    const now = new Date();
    const sameDay =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();
    if (sameDay) {
      return date.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
}

export function NavigationDrawer({
  isOpen,
  onClose,
  activeView,
  onSelectView,
  activeInputMode = 'chat',
  onActivateSmartMode,
  onOpenImageStyles,
  onOpenAnimations,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearAllChats,
  onOpenCustomize,
  onOpenNews,
  onOpenWhatsNew,
  onOpenSettings,
  onOpenGoogleAuth: _onOpenGoogleAuth,
  activeProfile,
  extendedProfile,
  libraryTotalCount,
  scheduledCount,
  projectsCount,
  notesCount,
  shoppingListCount = 0,
  onRequestClearChat,
  refreshRateHz = 60,
  animationEffect = 'soft',
  docked = false,
  hasSecurityPin = false,
  unlockedSessionIds = [],
  onToggleLockSession,
  integrationMapsEnabled = true,
  integrationMusicEnabled = true,
  integrationShoppingEnabled = true,
  integrationCodeStudioEnabled = true,
  integrationNotesEnabled = true,
  incognitoMode = false,
  onToggleIncognito,
  tokenBalance = 0,
  oretmikBalance = 0,
  subscriptionTier = 'basic',
  socialCreditScore = 100,
  unlockedOneShotSticker = false,
  unlockedFourthLobotryasBadge = false,
  dailyGiftAvailable = false,
  dailyGiftReward = 5,
  onClaimDailyGift,
  onOpenAiCamera,
  season1Level = 1,
  season1Actions = 0,
  onOpenSeason1Pass,
  onOpenStoreOretmiki,
  onOpenIronCrateTeaser,
  activeAvatarFrameId = null,
  showCrown = false,
  focusSearchSignal = 0,
}: NavigationDrawerProps) {
  const { language, t, isRtl, languageMeta } = useI18n();
  const f = getFeatureI18n(language);
  const uiTexts = getPolishedUiI18n(language);
  const drawerDuration = getMotionDurationSeconds(refreshRateHz, animationEffect);
  const drawerEase = getMotionEaseTuple(animationEffect, refreshRateHz);
  const activePlan = getPlanMeta(subscriptionTier);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [eventsExpanded, setEventsExpanded] = useState(false);
  const [toolsExpanded, setToolsExpanded] = useState(false);
  const [smartExpanded, setSmartExpanded] = useState(false);
  const [navExpanded, setNavExpanded] = useState(true);

  useEffect(() => {
    if (!focusSearchSignal) return;
    setToolsExpanded(false);
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusSearchSignal]);

  const closeIfOverlay = () => {
    if (!docked) onClose();
  };

  useEffect(() => {
    if (docked || !isOpen) {
      if (!isOpen) setConfirmClearAll(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [docked, isOpen, onClose]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const nonEmpty = sessions.filter(
      (s) => s.messages.length > 0 || s.id === activeSessionId
    );
    const sorted = [...nonEmpty].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [sessions, searchQuery, activeSessionId]);

  const toolsItems: Array<{
    id: MainView;
    label: string;
    icon: typeof Wand2;
    count?: number;
  }> = [
    {
      id: 'media-studio',
      label: t.mediaStudio,
      icon: Wand2,
    },
    ...(integrationCodeStudioEnabled
      ? [
          {
            id: 'code-studio' as MainView,
            label: 'Code Studio',
            icon: Code2,
          },
        ]
      : []),
    ...(integrationNotesEnabled
      ? [
          {
            id: 'notes' as MainView,
            label: t.notes,
            icon: StickyNote,
            count: notesCount > 0 ? notesCount : undefined,
          },
        ]
      : []),
    {
      id: 'shopping-list' as MainView,
      label: 'Список покупок',
      icon: ListChecks,
      count: shoppingListCount > 0 ? shoppingListCount : undefined,
    },
    {
      id: 'translator' as MainView,
      label: 'Переводчик',
      icon: Languages,
    },
    {
      id: 'writer-studio' as MainView,
      label: 'Сочинение текстов',
      icon: PenTool,
    },
    {
      id: 'plugins' as MainView,
      label: 'Плагины',
      icon: Puzzle,
    },
    {
      id: 'music-studio' as MainView,
      label: 'Студия Музыки',
      icon: Music,
    },
  ];

  const navItems: Array<{
    id: string;
    label: string;
    icon: typeof Bookmark;
    customIcon?: typeof VipBrandIcon;
    count?: number;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'library',
      label: t.library,
      icon: Bookmark,
      count: libraryTotalCount > 0 ? libraryTotalCount : undefined,
      active: activeView === 'library',
      onClick: () => {
        onSelectView('library');
        onClose();
      },
    },
    {
      id: 'plans',
      label: uiTexts.navPlans,
      icon: Crown,
      customIcon: PlansBrandIcon,
      active: activeView === 'plans',
      onClick: () => {
        onSelectView('plans');
        onClose();
      },
    },
    {
      id: 'store',
      label: uiTexts.navShop,
      icon: Store,
      customIcon: StoreBrandIcon,
      count: tokenBalance,
      active: activeView === 'store',
      onClick: () => {
        onSelectView('store');
        onClose();
      },
    },
    {
      id: 'scheduled',
      label: t.scheduled,
      icon: CalendarClock,
      count: scheduledCount > 0 ? scheduledCount : undefined,
      active: activeView === 'scheduled',
      onClick: () => {
        onSelectView('scheduled');
        onClose();
      },
    },
    {
      id: 'customize',
      label: t.customizeOretm,
      icon: Sliders,
      active: false,
      onClick: () => {
        onClose();
        onOpenCustomize();
      },
    },
    {
      id: 'projects',
      label: t.projects,
      icon: FolderKanban,
      count: projectsCount > 0 ? projectsCount : undefined,
      active: activeView === 'projects',
      onClick: () => {
        onSelectView('projects');
        onClose();
      },
    },
    {
      id: 'news',
      label: t.news,
      icon: Newspaper,
      active: false,
      onClick: () => {
        onClose();
        onOpenNews();
      },
    },
    {
      id: 'whats-new',
      label: t.whatsNew,
      icon: Sparkles,
      active: false,
      onClick: () => {
        onClose();
        onOpenWhatsNew();
      },
    },
  ];

  const smartModeItems: Array<{
    mode: InputMode;
    label: string;
    icon: typeof MapPin;
  }> = [
    ...(integrationMapsEnabled ? [{ mode: 'map' as InputMode, label: f.mapMode, icon: MapPin }] : []),
    ...(integrationMusicEnabled ? [{ mode: 'music' as InputMode, label: f.musicMode, icon: Music }] : []),
    ...(integrationShoppingEnabled ? [{ mode: 'shopping' as InputMode, label: f.shoppingMode, icon: ShoppingBag }] : []),
    { mode: 'gif', label: f.gifMode, icon: Film },
  ];

  const drawerInner = (
    <>
      {/* Top Header with 3D Logo & Search */}
      <div className="shrink-0 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 px-0.5">
            <OretmLogo size={30} withBadgeBackground />
            <span className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
              ORETM AI
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onNewChat();
                closeIfOverlay();
              }}
              aria-label={t.newChat}
              title={t.newChat}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] m3-transition"
            >
              <SquarePen className="w-[18px] h-[18px]" style={{ color: 'var(--m3-accent-ink)' }} />
            </button>
            {!docked && (
              <button
                type="button"
                onClick={onClose}
                aria-label={t.back}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] m3-transition"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Prominent New Chat Pill Button */}
        <button
          type="button"
          onClick={() => {
            onNewChat();
            closeIfOverlay();
          }}
          style={{
            backgroundColor: 'var(--m3-accent-container)',
            color: 'var(--m3-on-accent-container)',
          }}
          className="w-full min-h-[44px] px-4 rounded-full flex items-center justify-center gap-2 text-[13.5px] font-semibold border border-black/[0.05] dark:border-white/[0.08] active:scale-[0.98] m3-transition shadow-xs"
        >
          <SquarePen className="w-4 h-4 shrink-0" />
          <span>{t.newChat}</span>
        </button>

        {/* Subscription Badge + Token Balance + Daily Gift Quick Strip */}
        <div className="rounded-2xl bg-white/85 dark:bg-[#222530] border border-black/[0.06] dark:border-white/[0.08] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectView('plans');
                closeIfOverlay();
              }}
              style={{
                backgroundColor: 'var(--m3-accent-soft)',
                color: 'var(--m3-accent-ink)',
              }}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 truncate max-w-[165px]"
            >
              {activePlan.vipBadge ? (
                <VipBrandIcon className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sparkles className="w-3 h-3 shrink-0" />
              )}
              <span className="truncate">{activePlan.name}</span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <motion.button
                key={`ort-${oretmikBalance}`}
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                type="button"
                title="Оретмики — для ИИ-генераций"
                onClick={() => {
                  if (onOpenStoreOretmiki) {
                    onOpenStoreOretmiki();
                  } else {
                    onSelectView('store');
                  }
                  closeIfOverlay();
                }}
                className="px-2 py-1 rounded-full bg-sky-500/12 dark:bg-sky-500/18 border border-sky-500/25 text-[11.5px] font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1 shrink-0 tabular-nums active:scale-[0.95] m3-transition"
              >
                <OretmikBrandIcon className="w-3.5 h-3.5" />
                <span>{oretmikBalance}</span>
              </motion.button>

              <motion.button
                key={tokenBalance}
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                type="button"
                title="Жетоны ORETM"
                onClick={() => {
                  onSelectView('store');
                  closeIfOverlay();
                }}
                className="px-2 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#2B2F3D] text-[11.5px] font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1 shrink-0 tabular-nums active:scale-[0.95] m3-transition"
              >
                <TokenBrandIcon className="w-3.5 h-3.5" />
                <span>{tokenBalance}</span>
              </motion.button>
            </div>
          </div>

          {(dailyGiftAvailable || onOpenSeason1Pass || onOpenIronCrateTeaser) && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setEventsExpanded((v) => !v)}
                className="w-full min-h-[34px] px-2.5 py-1 rounded-xl bg-[#F4F7FC] hover:bg-[#EAF0FA] dark:bg-[#1B1E28] dark:hover:bg-[#242836] flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#1A1C22] dark:text-[#E6E1E5] m3-transition"
              >
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <Gift className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span className="truncate">События и бонусы</span>
                  {(dailyGiftAvailable || season1Actions > 0) && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  )}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 shrink-0 ${
                    eventsExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {eventsExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                    className="overflow-hidden pt-1.5 space-y-1.5"
                  >
                    {onOpenSeason1Pass && (
                      <button
                        type="button"
                        onClick={() => {
                          closeIfOverlay();
                          onOpenSeason1Pass();
                        }}
                        className="w-full min-h-[42px] px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#312E81] via-[#7C3AED] to-[#DB2777] text-white flex items-center justify-between gap-2 text-start shadow-sm active:scale-[0.98] m3-transition"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                            <Season1PassIcon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[11.5px] font-bold leading-tight truncate">
                              СЕЗОН 1 · БП {season1Actions > 0 ? `(${season1Actions})` : ''}
                            </span>
                            <span className="block text-[10px] text-white/90 leading-tight truncate">
                              Пробуждение ORETM · 30 уровней
                            </span>
                          </span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-black/30 text-[11px] font-mono font-bold tabular-nums shrink-0">
                          Ур. {season1Level}
                        </span>
                      </button>
                    )}

                    {dailyGiftAvailable && onClaimDailyGift && (
                      <button
                        type="button"
                        onClick={onClaimDailyGift}
                        style={{
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }}
                        className="w-full min-h-[34px] px-3 rounded-xl text-[11.5px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                      >
                        <TokenBrandIcon className="w-4 h-4" />
                        <span>Ежедневный подарок: +{dailyGiftReward} ж. и +1 Ор.</span>
                      </button>
                    )}

                    {onOpenIronCrateTeaser && (
                      <button
                        type="button"
                        onClick={() => {
                          closeIfOverlay();
                          onOpenIronCrateTeaser();
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#2A2D37] via-[#3A352E] to-[#1C212C] border border-amber-400/25 text-white flex items-center justify-between gap-2 text-start shadow-2xs active:scale-[0.98] m3-transition"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <IronCrateBrandIcon className="w-6 h-6 shrink-0" />
                          <span className="min-w-0">
                            <span className="block text-[11.5px] font-bold leading-tight truncate">
                              Железный Ящик (15 000 HP)
                            </span>
                            <span className="block text-[10px] text-amber-200/85 leading-tight truncate">
                              Тизер события · через ~1 месяц
                            </span>
                          </span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/35 text-[10px] font-bold text-amber-200 shrink-0">
                          Скоро
                        </span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {onToggleIncognito && (
          <button
            type="button"
            role="switch"
            aria-checked={incognitoMode}
            onClick={() => {
              onToggleIncognito();
              closeIfOverlay();
            }}
            style={
              incognitoMode
                ? {
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                    borderColor: 'var(--m3-accent)',
                  }
                : undefined
            }
            className={`w-full min-h-[46px] px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-2.5 text-start m3-transition active:scale-[0.98] ${
              incognitoMode
                ? 'shadow-xs'
                : 'bg-white/80 dark:bg-[#222530] border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-white dark:hover:bg-[#272B38]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Ghost
                className="w-4 h-4 shrink-0"
                style={!incognitoMode ? { color: 'var(--m3-accent-ink)' } : undefined}
              />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold leading-tight truncate">
                  {f.incognitoToggleLabel}
                </div>
                <div className="text-[11px] opacity-75 leading-tight truncate mt-0.5">
                  {f.incognitoDrawerDesc}
                </div>
              </div>
            </div>
            <span
              className={`w-10 h-6 rounded-full p-0.5 flex items-center m3-transition shrink-0 ${
                incognitoMode
                  ? 'justify-end bg-[#8E96A4]'
                  : 'justify-start bg-black/[0.12] dark:bg-white/[0.16]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full shadow-xs ${
                  incognitoMode ? 'bg-[#111317]' : 'bg-white dark:bg-[#D5D9E6]'
                }`}
              />
            </span>
          </button>
        )}

              {/* Search Bar */}
              <div className="relative flex items-center">
                <Search
                  className={`w-4 h-4 text-[#6B7185] dark:text-[#8E93A6] absolute pointer-events-none ${
                    isRtl ? 'right-3.5' : 'left-3.5'
                  }`}
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchChats}
                  aria-label={t.searchChats}
                  className={`w-full h-11 rounded-full bg-white dark:bg-[#222530] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#7B8194] dark:placeholder:text-[#8E93A6] focus:outline-none focus:border-[var(--m3-accent)] ${
                    isRtl ? 'pr-10 pl-9' : 'pl-10 pr-9'
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.clear}
                    className={`absolute w-7 h-7 rounded-full flex items-center justify-center text-[#6B7185] hover:bg-black/5 dark:hover:bg-white/10 ${
                      isRtl ? 'left-2' : 'right-2'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Compact Gemini Sidebar: History first, collapsible Sections */}
            <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-2.5 chat-scroll">
              {/* Collapsible Workspace Studios & Tools */}
              <div className="rounded-[20px] bg-white/60 dark:bg-[#1E212B]/70 border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setToolsExpanded((v) => !v)}
                  aria-expanded={toolsExpanded}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[#3C4152] dark:text-[#C8CDD9] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] m3-transition"
                >
                  <span>{t.toolsSection}</span>
                  <ChevronDown
                    className={`w-4 h-4 opacity-70 transition-transform duration-200 ${
                      toolsExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {toolsExpanded && (
                    <motion.nav
                      aria-label={t.toolsSection}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className="overflow-hidden px-1.5 pb-2 space-y-0.5"
                    >
                      {toolsItems.map((tool) => {
                        const Icon = tool.icon;
                        const isActive = activeView === tool.id;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            onClick={() => {
                              onSelectView(tool.id);
                              closeIfOverlay();
                            }}
                            style={
                              isActive
                                ? {
                                    backgroundColor: 'var(--m3-accent)',
                                    color: 'var(--m3-on-accent)',
                                  }
                                : undefined
                            }
                            className={`w-full min-h-[40px] px-3 rounded-full flex items-center justify-between gap-3 text-start text-[13.5px] font-medium m3-transition active:scale-[0.98] ${
                              isActive
                                ? 'shadow-xs font-semibold'
                                : 'text-[#1A1C22] dark:text-[#E3E5EC] hover:bg-black/[0.045] dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className="w-4 h-4 shrink-0"
                                style={!isActive ? { color: 'var(--m3-accent-ink)' } : undefined}
                              />
                              <span className="truncate">{tool.label}</span>
                            </span>
                            {typeof tool.count === 'number' && (
                              <span className="text-xs font-mono tabular-nums opacity-70 shrink-0">
                                {tool.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.nav>
                  )}
                </AnimatePresence>
              </div>

              {onActivateSmartMode && (
                <div className="rounded-[20px] bg-white/60 dark:bg-[#1E212B]/70 border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSmartExpanded((v) => !v)}
                    aria-expanded={smartExpanded}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[#3C4152] dark:text-[#C8CDD9] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] m3-transition"
                  >
                    <span>{f.smartToolsHeader}</span>
                    <ChevronDown
                      className={`w-4 h-4 opacity-70 transition-transform duration-200 ${
                        smartExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {smartExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                        className="overflow-hidden px-2 pb-2.5 space-y-1.5"
                      >
                        <div className="grid grid-cols-2 gap-1.5">
                          {onOpenAiCamera && (
                            <button
                              type="button"
                              onClick={() => {
                                closeIfOverlay();
                                onOpenAiCamera();
                              }}
                              className="min-h-[40px] px-2.5 rounded-2xl flex items-center gap-2 text-start text-[12.5px] font-medium border bg-white/80 dark:bg-[#242836] border-black/[0.06] dark:border-white/[0.07] text-[#1A1C22] dark:text-[#E3E5EC] hover:bg-white dark:hover:bg-[#2B3040] m3-transition active:scale-[0.97]"
                            >
                              <LensIcon
                                className="w-4 h-4 shrink-0"
                                style={{ color: 'var(--m3-accent-ink)' }}
                              />
                              <span className="truncate">{f.aiCameraBtnLabel}</span>
                            </button>
                          )}
                          {smartModeItems.map((item) => {
                            const Icon = item.icon;
                            const active =
                              activeView === 'chat' && activeInputMode === item.mode;
                            return (
                              <button
                                key={item.mode}
                                type="button"
                                onClick={() => {
                                  onActivateSmartMode(item.mode);
                                  closeIfOverlay();
                                }}
                                style={
                                  active
                                    ? {
                                        backgroundColor: 'var(--m3-accent-container)',
                                        color: 'var(--m3-on-accent-container)',
                                      }
                                    : undefined
                                }
                                className={`min-h-[40px] px-2.5 rounded-2xl flex items-center gap-2 text-start text-[12.5px] font-medium border m3-transition active:scale-[0.97] ${
                                  active
                                    ? 'border-[var(--m3-accent)]/40 font-semibold shadow-2xs'
                                    : 'bg-white/80 dark:bg-[#242836] border-black/[0.06] dark:border-white/[0.07] text-[#1A1C22] dark:text-[#E3E5EC] hover:bg-white dark:hover:bg-[#2B3040]'
                                }`}
                              >
                                <Icon
                                  className="w-4 h-4 shrink-0"
                                  style={!active ? { color: 'var(--m3-accent-ink)' } : undefined}
                                />
                                <span className="truncate">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        {(onOpenImageStyles || onOpenAnimations) && (
                          <div className="grid grid-cols-2 gap-1.5">
                            {onOpenImageStyles && (
                              <button
                                type="button"
                                onClick={() => {
                                  closeIfOverlay();
                                  onOpenImageStyles();
                                }}
                                className="min-h-[40px] px-2.5 rounded-2xl flex items-center gap-2 text-start text-[12px] font-medium bg-white/80 dark:bg-[#242836] border border-black/[0.06] dark:border-white/[0.07] text-[#1A1C22] dark:text-[#E3E5EC] hover:bg-white dark:hover:bg-[#2B3040] active:scale-[0.97] m3-transition"
                              >
                                <Palette
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: 'var(--m3-accent-ink)' }}
                                />
                                <span className="truncate">{f.imageStylesNavTitle}</span>
                              </button>
                            )}
                            {onOpenAnimations && (
                              <button
                                type="button"
                                onClick={() => {
                                  closeIfOverlay();
                                  onOpenAnimations();
                                }}
                                className="min-h-[40px] px-2.5 rounded-2xl flex items-center gap-2 text-start text-[12px] font-medium bg-white/80 dark:bg-[#242836] border border-black/[0.06] dark:border-white/[0.07] text-[#1A1C22] dark:text-[#E3E5EC] hover:bg-white dark:hover:bg-[#2B3040] active:scale-[0.97] m3-transition"
                              >
                                <Sparkles
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: 'var(--m3-accent-ink)' }}
                                />
                                <span className="truncate">{f.animationsNavTitle}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Collapsible Main Sections */}
              <div className="rounded-[20px] bg-white/60 dark:bg-[#1E212B]/70 border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setNavExpanded((v) => !v)}
                  aria-expanded={navExpanded}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[#3C4152] dark:text-[#C8CDD9] hover:bg-black/[0.03] dark:hover:bg-white/[0.04] m3-transition"
                >
                  <span>Навигация и Магазин</span>
                  <ChevronDown
                    className={`w-4 h-4 opacity-70 transition-transform duration-200 ${
                      navExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {navExpanded && (
                    <motion.nav
                      aria-label={t.settings}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className="overflow-hidden px-1.5 pb-2 space-y-0.5"
                    >
                      {navItems.map((item) => {
                        const Icon = item.icon;
                        const CustomBrandIcon = item.customIcon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={item.onClick}
                            style={
                              item.active
                                ? {
                                    backgroundColor: 'var(--m3-accent)',
                                    color: 'var(--m3-on-accent)',
                                  }
                                : undefined
                            }
                            className={`w-full min-h-[40px] px-3 rounded-full flex items-center justify-between gap-3 text-start text-[13.5px] font-medium m3-transition active:scale-[0.98] ${
                              item.active
                                ? 'shadow-xs font-semibold'
                                : 'text-[#1A1C22] dark:text-[#E3E5EC] hover:bg-black/[0.045] dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              {CustomBrandIcon ? (
                                <CustomBrandIcon className="w-[18px] h-[18px] shrink-0" />
                              ) : (
                                <Icon
                                  className="w-[18px] h-[18px] shrink-0"
                                  style={!item.active ? { color: 'var(--m3-accent-ink)' } : undefined}
                                />
                              )}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {typeof item.count === 'number' && (
                              <span className="text-xs font-mono tabular-nums opacity-70 shrink-0">
                                {item.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.nav>
                  )}
                </AnimatePresence>
              </div>

              <div className="h-px bg-black/[0.06] dark:bg-white/[0.07] mx-2" />

              {/* Chat History */}
              <div>
                <div className="px-3 mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    {t.chatHistory}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#7B8194] dark:text-[#8E93A6]">
                    {filteredSessions.length}
                  </span>
                </div>

                {filteredSessions.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-[#7B8194] dark:text-[#8E93A6] text-center">
                    {searchQuery.trim()
                      ? t.nothingFound
                      : t.chatsAppearHere}
                  </p>
                ) : (
                  <div className="space-y-1">
                    {filteredSessions.map((session) => {
                      const isCurrent =
                        activeView === 'chat' && session.id === activeSessionId;
                      return (
                        <div
                          key={session.id}
                          style={
                            isCurrent
                              ? {
                                  backgroundColor: 'var(--m3-accent-container)',
                                  color: 'var(--m3-on-accent-container)',
                                }
                              : undefined
                          }
                          className={`group flex items-center gap-1 rounded-full pe-1.5 m3-transition ${
                            isCurrent
                              ? ''
                              : 'hover:bg-black/[0.045] dark:hover:bg-white/[0.06] text-[#1A1C22] dark:text-[#E3E5EC]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSession(session.id);
                              onSelectView('chat');
                              closeIfOverlay();
                            }}
                            className="flex-1 min-w-0 min-h-[44px] ps-3.5 pe-1 flex items-center justify-between gap-2 text-start"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              {session.isLocked && (
                                <Lock
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: 'var(--m3-accent-ink)' }}
                                  aria-label={f.securityLockedBadge}
                                />
                              )}
                              <span className="text-[13.5px] font-medium truncate">
                                {session.title || t.newChat}
                              </span>
                            </span>
                            <span className="text-[11px] opacity-60 shrink-0 tabular-nums">
                              {formatSessionDate(session.updatedAt, languageMeta.bcp47)}
                            </span>
                          </button>

                          {onToggleLockSession && (hasSecurityPin || session.isLocked) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleLockSession(session.id);
                              }}
                              aria-label={
                                session.isLocked
                                  ? f.securityUnlockChatBtn
                                  : f.securityLockChatBtn
                              }
                              title={
                                session.isLocked
                                  ? f.securityUnlockChatBtn
                                  : f.securityLockChatBtn
                              }
                              className="w-8 h-8 rounded-full flex items-center justify-center opacity-75 hover:opacity-100 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-all shrink-0"
                            >
                              {session.isLocked && unlockedSessionIds.includes(session.id) ? (
                                <LockOpen className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                              ) : (
                                <Lock
                                  className="w-3.5 h-3.5"
                                  style={
                                    session.isLocked
                                      ? { color: 'var(--m3-accent-ink)' }
                                      : undefined
                                  }
                                />
                              )}
                            </button>
                          )}

                          {onRequestClearChat && session.messages.length > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                closeIfOverlay();
                                onRequestClearChat(session.id);
                              }}
                              aria-label={`Очистить этот чат: ${session.title || t.newChat}`}
                              title="Очистить этот чат"
                              className="w-8 h-8 rounded-full flex items-center justify-center opacity-75 hover:opacity-100 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-all shrink-0"
                            >
                              <Eraser className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {(sessions.length > 1 || session.messages.length > 0) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteSession(session.id);
                              }}
                              aria-label={`${t.deleteChat}: ${session.title || t.newChat}`}
                              title={t.deleteChat}
                              className="w-8 h-8 rounded-full flex items-center justify-center opacity-75 hover:opacity-100 hover:bg-[#D93025]/12 hover:text-[#B3261E] dark:hover:bg-[#F2B8B5]/15 dark:hover:text-[#F2B8B5] transition-all shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {(sessions.length > 1 || sessions.some((s) => s.messages.length > 0)) && (
                  <div className="pt-2.5">
                    {!confirmClearAll ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(true)}
                        className="w-full min-h-[40px] px-3 rounded-full bg-[#FDECEA]/85 hover:bg-[#FDECEA] dark:bg-[#49181C]/60 dark:hover:bg-[#49181C]/85 text-[#8C1D18] dark:text-[#FFDAD6] text-xs font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] m3-transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.clearAllChats}</span>
                      </button>
                    ) : (
                      <div className="rounded-[20px] bg-[#FDECEA] dark:bg-[#49181C]/85 border border-[#D93025]/25 p-3 space-y-2">
                        <p className="text-[11.5px] font-medium text-[#8C1D18] dark:text-[#FFDAD6] text-center">
                          {t.clearAllConfirm}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmClearAll(false)}
                            className="min-h-[36px] rounded-full bg-white/85 dark:bg-black/30 text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5]"
                          >
                            {t.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClearAllChats();
                              setConfirmClearAll(false);
                              onClose();
                            }}
                            className="min-h-[36px] rounded-full bg-[#D93025] text-xs font-semibold text-white"
                          >
                            {t.clear}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Pinned Footer: PWA Install + "Чат" Pill + Google Profile & Settings */}
            <div className="shrink-0 p-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] bg-[#EAEFF8]/85 dark:bg-[#13151B]/90 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
              <PWAInstallButton />

              <button
                type="button"
                onClick={() => {
                  onSelectView('chat');
                  onClose();
                }}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="m3-accent-btn w-full min-h-[44px] rounded-full font-display text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] m3-transition"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{t.chatTab}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectView('profile');
                    closeIfOverlay();
                  }}
                  style={
                    activeView === 'profile'
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`flex-1 min-w-0 min-h-[46px] px-2.5 py-1.5 rounded-full border flex items-center gap-2.5 text-start active:scale-[0.98] m3-transition ${
                    activeView === 'profile'
                      ? 'shadow-xs'
                      : 'bg-white dark:bg-[#222530] border-black/[0.06] dark:border-white/[0.08] hover:bg-[#F7F9FD] dark:hover:bg-[#2A2E3B]'
                  }`}
                >
                  <UserAvatarDisplay
                    name={
                      extendedProfile?.profilePrivate
                        ? 'П'
                        : extendedProfile?.displayName || activeProfile?.name || 'Гость'
                    }
                    avatarUrl={extendedProfile?.avatarUrl || activeProfile?.avatarUrl}
                    presetAvatarId={extendedProfile?.presetAvatarId}
                    frameId={activeAvatarFrameId}
                    ornamentId={extendedProfile?.activeOrnamentId}
                    showCrown={showCrown}
                    crownSizeClass="w-4 h-4 -top-2"
                    sizeClass="w-8 h-8 text-xs"
                    iconSizeClass="w-4 h-4"
                  />
                  {unlockedOneShotSticker && (
                    <img
                      src={ONESHOT_NIKO_STICKER_IMAGE}
                      alt="OneShot"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-lg object-cover border border-amber-400/70 shrink-0 select-none"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1A1C22] dark:text-[#F0F2F8] truncate leading-tight flex items-center gap-1.5">
                      {(() => {
                        const drawerName = extendedProfile?.profilePrivate
                          ? 'Скрытый профиль'
                          : extendedProfile?.displayName || activeProfile?.name || 'Профиль ORETM';
                        const nickProps = extendedProfile?.profilePrivate
                          ? { className: 'truncate' }
                          : getNicknameRenderProps(extendedProfile?.nicknameColorId, 'truncate');
                        return (
                          <span className={nickProps.className} style={nickProps.style}>
                            {drawerName}
                          </span>
                        );
                      })()}
                      {unlockedFourthLobotryasBadge && (
                        <span
                          title="Четвёртый Лоботряс"
                          className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 inline-flex items-center gap-0.5"
                        >
                          <span>4-й</span>
                          <Flame className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <motion.div
                      key={`${tokenBalance}-${oretmikBalance}-${socialCreditScore}`}
                      initial={{ opacity: 0.75, y: 1 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate leading-tight tabular-nums flex items-center gap-1"
                    >
                      <span className="truncate">{activePlan.name}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 shrink-0">
                        <OretmikBrandIcon className="w-3.5 h-3.5" />
                        <span>{oretmikBalance}</span>
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 shrink-0">
                        <TokenBrandIcon className="w-3.5 h-3.5" />
                        <span>{tokenBalance}</span>
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 shrink-0">
                        <SocialCreditBrandIcon className="w-3.5 h-3.5" />
                        <span>{formatSocialCreditScore(socialCreditScore)}</span>
                      </span>
                    </motion.div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeIfOverlay();
                    onOpenSettings();
                  }}
                  aria-label={t.settings}
                  title={t.settings}
                  className="w-11 h-11 rounded-full bg-white dark:bg-[#222530] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#323746] dark:text-[#D5D9E6] hover:bg-[#F7F9FD] dark:hover:bg-[#2A2E3B] active:scale-[0.94] m3-transition shrink-0"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>
    </>
  );

  if (docked) {
    return (
      <aside
        aria-label="ORETM AI"
        className="hidden md:flex w-[296px] xl:w-[320px] shrink-0 h-[100dvh] flex-col m3-glass-surface bg-[#F3F6FC] dark:bg-[#171920] border-e border-black/[0.06] dark:border-white/[0.08] overflow-hidden relative z-20"
      >
        {drawerInner}
      </aside>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="ORETM AI"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: drawerDuration, ease: drawerEase }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-[2px]"
          />

          {/* Slide-over Material You Drawer */}
          <motion.aside
            initial={{ x: isRtl ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '100%' : '-100%' }}
            transition={{ duration: drawerDuration, ease: drawerEase }}
            className={`m3-gpu relative z-10 w-[85vw] max-w-[340px] h-[100dvh] flex flex-col m3-glass-surface bg-[#F3F6FC] dark:bg-[#171920] border-black/[0.06] dark:border-white/[0.08] overflow-hidden ${
              isRtl
                ? 'border-l rounded-l-[24px] shadow-[-12px_0_40px_rgba(0,0,0,0.16)] dark:shadow-[-12px_0_48px_rgba(0,0,0,0.52)]'
                : 'border-r rounded-r-[24px] shadow-[12px_0_40px_rgba(0,0,0,0.16)] dark:shadow-[12px_0_48px_rgba(0,0,0,0.52)]'
            }`}
          >
            {drawerInner}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

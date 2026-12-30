import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Check,
  Clock,
  Coins,
  CreditCard,
  Eye,
  Flame,
  Globe,
  Lock,
  MessageSquare,
  Minus,
  Package,
  Palette,
  Plus,
  Receipt,
  RotateCw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Tag,
  TreePine,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AnimatedBgId,
  AppSettings,
  JarTierId,
  UserExtendedProfile,
  UserProfile,
} from '../types/chat';
import {
  ORETMIK_COSTS,
  ORETMIK_DAILY_BONUS,
  ORETMIK_PACKS,
  PAID_DAILY_TOKENS,
  PROMO_DAILY_TOKENS,
  PROMO_DAYS_TOTAL,
  SUBSCRIPTION_PLANS,
  TOKEN_PACKS,
  formatConvertedEurPrice,
  formatGiftCountdown,
  getDailyGiftStatus,
  getPlanMeta,
  getRegionCurrencyMeta,
  type SubscriptionTierId,
  type TokenEconomyState,
  type TokenPackMeta,
  type TokenTransactionRecord,
} from '../utils/tokenEconomy';
import type { SocialCreditState } from '../utils/socialCredit';
import {
  ALL_CHEST_TIERS,
  AVATAR_FRAMES,
  CHEST_TIER_SHORT_LABELS,
  type AvatarFrameId,
  type AvatarFrameMeta,
  type ChestTierId,
  type WinterEventPassState,
} from '../utils/winterEventPass';
import type { FortuneWheelState } from '../utils/fortuneWheel';
import {
  GLASS_JARS,
  LUCK_BOOSTERS,
  SOCIAL_CREDIT_LUCK_EXCHANGE,
  formatLuck,
  getLuckStatusMeta,
  type LootInventoryState,
} from '../utils/luckAndJars';
import {
  NEW_YEAR_STORE_BUNDLE,
  PRANK_OFFER_DURATION_MS,
  STORE_ANIMATED_BACKGROUNDS,
  STORE_BUBBLE_OFFERS,
  STORE_BUNDLE_OFFERS,
  STORE_CHAT_BACKGROUNDS,
  STORE_CHEST_OFFERS,
  STORE_FEATURED_BUNDLE,
  STORE_FRAME_PRICES,
  STORE_NICKNAME_COLORS,
  STORE_ORNAMENTS,
  STORE_PRANK_OFFER,
  STORE_PROFILE_THEMES,
  STORE_PROMO_BANANA_CHEST,
  STORE_PROMO_FREE_CHEST_LUCK_MINUS,
  STORE_PROMO_TOKENS_ORETMIKI,
  STORE_TITLES,
  STORE_VIP_PASS_PROMO,
  formatDaysCountdown,
  getMsUntilNextWeeklyRotation,
  getNicknameRenderProps,
  getStoreProfileTheme,
  getWeeklyRotatingOffers,
  type StoreAnimatedBgMeta,
  type StoreBubbleOfferMeta,
  type StoreBundleOfferMeta,
  type StoreOrnamentMeta,
  type StoreProfileThemeMeta,
  type StoreTitleOfferMeta,
  type WeeklyRotatingOffer,
} from '../utils/storeCatalog';
import { getPolishedUiI18n } from '../i18n/featureTranslations';
import type { CheckoutSelection } from './PremiumSheet';
import {
  PromocodeRedeemPanel,
  type PromocodeRedeemHandlerResult,
} from './PromocodeRedeemPanel';
import { UserAvatarDisplay } from './ProfileView';
import { AnimatedBackdrop } from './AnimatedBackdrop';
import { RegionCurrencyModal } from './RegionCurrencyPicker';
import { SocialCreditCounterBadge } from './SocialCreditBadge';
import { ZiordrLogo } from './ZiordrLogo';
import {
  ChestBrandIcon,
  CloverLuckIcon,
  CrownBrandIcon,
  FrameBrandIcon,
  GlassJarBrandIcon,
  IronCrateBrandIcon,
  MaterialFeatureIcon,
  OretmikBrandIcon,
  PlansBrandIcon,
  SocialCreditBrandIcon,
  StoreBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  TokenPackBrandIcon,
  VipBrandIcon,
} from './BrandIcons';
import { playAppSound } from '../utils/soundEngine';
import {
  NewYearEventBanner,
  type NewYearDailyGift,
} from './NewYearEventBanner';
import { RarityBadge } from './RarityBadge';
import {
  COSMETIC_RARITY_META,
  COSMETIC_RARITY_ORDER,
  getAnimatedBgRarity,
  getBubbleRarity,
  getChatBgRarity,
  getCosmeticRarityScore,
  getFrameRarity,
  getNicknameColorRarity,
  getOrnamentRarity,
  getProfileThemeRarity,
  getTitleRarity,
  normalizeLegacyRarity,
  type CosmeticRarityId,
} from '../utils/cosmeticRarity';

export type StoreDepartmentTab =
  | 'promos'
  | 'chests'
  | 'jars'
  | 'luck'
  | 'currency'
  | 'style'
  | 'billing';

export type StoreInitialTab =
  | 'plans'
  | 'store'
  | 'promocodes'
  | 'receipts'
  | 'featured'
  | 'tokens'
  | 'oretmiki'
  | 'wallet'
  | StoreDepartmentTab;

export type StoreSortMode = 'popular' | 'price-asc' | 'price-desc' | 'rarity';

export type StorePurchaseItemPayload =
  | {
      kind: 'profile-theme';
      themeId: string;
      itemId: string;
      name: string;
      tokenPrice: number;
    }
  | {
      kind: 'chat-bg';
      bgId: string;
      itemId: string;
      name: string;
      tokenPrice: number;
    }
  | {
      kind: 'bubble-style';
      styleId: AppSettings['bubbleStyle'];
      itemId: string;
      name: string;
      tokenPrice: number;
    }
  | {
      kind: 'ornament';
      ornamentId: string;
      itemId: string;
      name: string;
      tokenPrice: number;
      isCrown?: boolean;
    }
  | {
      kind: 'frame';
      frameId: AvatarFrameId;
      itemId: string;
      name: string;
      tokenPrice: number;
    }
  | {
      kind: 'title';
      titleValue: string;
      itemId: string;
      name: string;
      tokenPrice: number;
    }
  | {
      kind: 'nickname-color';
      colorId: string;
      itemId: string;
      name: string;
      tokenPrice: number;
    }
  | {
      kind: 'animated-bg';
      bgId: AnimatedBgId;
      itemId: string;
      name: string;
      tokenPrice: number;
      oretmikPrice?: number;
      payWith?: 'tokens' | 'oretmiki';
    };

interface PlansAndStoreViewProps {
  initialTab?: StoreInitialTab;
  tokenEconomy: TokenEconomyState;
  socialCredit?: SocialCreditState;
  winterEventState?: WinterEventPassState;
  fortuneWheelState?: FortuneWheelState;
  lootInventory?: LootInventoryState;
  extendedProfile?: UserExtendedProfile;
  activeGoogleProfile?: UserProfile | null;
  settings?: AppSettings;
  activeAvatarFrameId?: AvatarFrameId | null;
  isVipActive?: boolean;
  isCrownUnlocked?: boolean;
  isKebabThemeActive?: boolean;
  isNewYearThemeActive?: boolean;
  onBackToChat: () => void;
  onTabChange?: (tab: 'plans' | 'store' | 'promocodes' | 'receipts') => void;
  onClaimDailyGift: () => { claimed: boolean; reward: number };
  onSelectRegion: (regionId: string) => void;
  onCheckoutPlan: (tierId: SubscriptionTierId) => void;
  onCheckoutPack: (pack: TokenPackMeta) => void;
  onCheckoutSelection?: (selection: CheckoutSelection) => void;
  onBuyChestWithTokens?: (tier: ChestTierId, quantity?: number) => void;
  onBuyJarWithTokens?: (tier: JarTierId, quantity?: number) => void;
  onOpenStoredChest?: (tier: ChestTierId) => void;
  onOpenStoredJar?: (tier: JarTierId) => void;
  onBuyOretmikPackWithTokens?: (packId: string) => void;
  onOpenIronCrateTeaser?: () => void;
  onBuyLuckBoosterWithTokens?: (boosterId: string) => void;
  onExchangeSocialCreditForLuck?: (optionId: string) => void;
  onClaimFreeLuckMinusPromo?: () => void;
  onBuyBananaPromoWithTokens?: () => void;
  onBuyStoreBundle?: (bundle: StoreBundleOfferMeta) => void;
  onBuyOrEquipStoreItem?: (payload: StorePurchaseItemPayload) => void;
  onRedeemPromocode?: (code: string) => PromocodeRedeemHandlerResult;
  onToggleKebabTheme?: () => void;
  onToggleNewYearTheme?: () => void;
  profileKey?: string;
  isNewYearPlusActive?: boolean;
  onClaimNewYearGift?: (gift: NewYearDailyGift) => void;
}

type StyleCategoryFilter =
  | 'new-year'
  | 'themes'
  | 'live-bg'
  | 'chats'
  | 'decor'
  | 'nicknames'
  | 'titles';

type LivePreviewTarget =
  | { kind: 'profile-theme'; theme: StoreProfileThemeMeta }
  | { kind: 'animated-bg'; bg: StoreAnimatedBgMeta }
  | { kind: 'bubble-style'; bubble: StoreBubbleOfferMeta }
  | { kind: 'ornament'; orn: StoreOrnamentMeta }
  | { kind: 'frame'; frame: AvatarFrameMeta; itemId: string; tokenPrice: number }
  | { kind: 'title'; title: StoreTitleOfferMeta };

type WalletSubTab = 'plans' | 'history' | 'promocodes';

function JarTabIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return <GlassJarBrandIcon tier="titanium" className={className} />;
}

function resolveInitialDepartments(initialTab: StoreInitialTab): {
  dept: StoreDepartmentTab;
  walletSub: WalletSubTab;
} {
  if (initialTab === 'plans') return { dept: 'billing', walletSub: 'plans' };
  if (initialTab === 'promocodes') return { dept: 'billing', walletSub: 'promocodes' };
  if (initialTab === 'receipts' || initialTab === 'wallet') {
    return { dept: 'billing', walletSub: 'history' };
  }
  if (initialTab === 'tokens' || initialTab === 'oretmiki' || initialTab === 'currency') {
    return { dept: 'currency', walletSub: 'plans' };
  }
  if (initialTab === 'chests') return { dept: 'chests', walletSub: 'plans' };
  if (initialTab === 'jars') return { dept: 'jars', walletSub: 'plans' };
  if (initialTab === 'luck') return { dept: 'luck', walletSub: 'plans' };
  if (initialTab === 'style') return { dept: 'style', walletSub: 'plans' };
  if (initialTab === 'billing') return { dept: 'billing', walletSub: 'plans' };
  return { dept: 'promos', walletSub: 'plans' };
}

function getRarityScore(label?: string): number {
  return getCosmeticRarityScore(normalizeLegacyRarity(label));
}

function sortByStoreMode<T>(
  items: readonly T[],
  mode: StoreSortMode,
  getPrice: (item: T) => number,
  getRarity?: (item: T) => string | undefined
): T[] {
  const list = [...items];
  if (mode === 'price-asc') {
    return list.sort((a, b) => getPrice(a) - getPrice(b));
  }
  if (mode === 'price-desc') {
    return list.sort((a, b) => getPrice(b) - getPrice(a));
  }
  if (mode === 'rarity' && getRarity) {
    return list.sort((a, b) => getRarityScore(getRarity(b)) - getRarityScore(getRarity(a)));
  }
  return list;
}

const SORT_OPTIONS: { id: StoreSortMode; label: string }[] = [
  { id: 'popular', label: 'По популярности' },
  { id: 'price-asc', label: 'Сначала дешевле' },
  { id: 'price-desc', label: 'Сначала дороже' },
  { id: 'rarity', label: 'По редкости' },
];

export function PlansAndStoreView({
  initialTab = 'promos',
  tokenEconomy,
  socialCredit,
  winterEventState,
  fortuneWheelState,
  lootInventory,
  extendedProfile,
  activeGoogleProfile,
  settings,
  activeAvatarFrameId,
  isVipActive = false,
  isCrownUnlocked = false,
  isKebabThemeActive = false,
  isNewYearThemeActive = false,
  onBackToChat,
  onTabChange,
  onClaimDailyGift,
  onSelectRegion,
  onCheckoutPlan,
  onCheckoutPack,
  onCheckoutSelection,
  onBuyChestWithTokens,
  onBuyJarWithTokens,
  onOpenStoredChest,
  onOpenStoredJar,
  onBuyOretmikPackWithTokens,
  onOpenIronCrateTeaser,
  onBuyLuckBoosterWithTokens,
  onExchangeSocialCreditForLuck,
  onClaimFreeLuckMinusPromo,
  onBuyBananaPromoWithTokens,
  onBuyStoreBundle,
  onBuyOrEquipStoreItem,
  onRedeemPromocode,
  onToggleKebabTheme,
  onToggleNewYearTheme,
  profileKey,
  isNewYearPlusActive = false,
  onClaimNewYearGift,
}: PlansAndStoreViewProps) {
  const resolvedInit = resolveInitialDepartments(initialTab);
  const [activeDept, setActiveDept] = useState<StoreDepartmentTab>(resolvedInit.dept);
  const [walletSubTab, setWalletSubTab] = useState<WalletSubTab>(resolvedInit.walletSub);
  const [styleFilter, setStyleFilter] = useState<StyleCategoryFilter>(() =>
    isNewYearThemeActive ? 'new-year' : 'themes'
  );
  const [rarityFilter, setRarityFilter] = useState<'all' | CosmeticRarityId>('all');
  const [sortMode, setSortMode] = useState<StoreSortMode>('popular');
  const [currencySegment, setCurrencySegment] = useState<'all' | 'tokens' | 'oretmiki'>(
    initialTab === 'oretmiki' ? 'oretmiki' : 'all'
  );

  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] =
    useState<TokenTransactionRecord | null>(null);
  const [livePreview, setLivePreview] = useState<LivePreviewTarget | null>(null);
  const [isPrankModalOpen, setIsPrankModalOpen] = useState(false);
  const [chestQtyByTier, setChestQtyByTier] = useState<Record<ChestTierId, number>>({
    bronze: 1,
    silver: 1,
    legendary: 1,
    banana: 1,
    chinese: 1,
    turkish: 1,
    kazakh: 1,
    spanish: 1,
    italian: 1,
    polish: 1,
    german: 1,
    greek: 1,
    portuguese: 1,
    romanian: 1,
    mongolian: 1,
    uzbek: 1,
    japanese: 1,
    malaysian: 1,
    indonesian: 1,
    panamanian: 1,
  });
  const [jarQtyByTier, setJarQtyByTier] = useState<Record<JarTierId, number>>({
    plain: 1,
    dense: 1,
    tinted: 1,
    titanium: 1,
  });

  const [nowTs, setNowTs] = useState(() => Date.now());
  const [justClaimedAmount, setJustClaimedAmount] = useState<number | null>(null);
  const [quickPromoInput, setQuickPromoInput] = useState('');
  const [quickPromoFeedback, setQuickPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [flashAnchorTs] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('oretm_store_flash_anchor_v1') || '0');
      if (Number.isFinite(saved) && saved > 0) return saved;
      const anchor = Date.now();
      localStorage.setItem('oretm_store_flash_anchor_v1', String(anchor));
      return anchor;
    } catch {
      return Date.now();
    }
  });

  useEffect(() => {
    const next = resolveInitialDepartments(initialTab);
    setActiveDept(next.dept);
    if (
      initialTab === 'plans' ||
      initialTab === 'promocodes' ||
      initialTab === 'receipts'
    ) {
      setWalletSubTab(next.walletSub);
    }
    if (initialTab === 'oretmiki') {
      setCurrencySegment('oretmiki');
    } else if (initialTab === 'tokens') {
      setCurrencySegment('tokens');
    }
  }, [initialTab]);

  const giftStatus = getDailyGiftStatus(tokenEconomy, nowTs);
  const prankDeadline =
    (tokenEconomy.prankOfferStartedAt || tokenEconomy.firstLaunchAt) +
    PRANK_OFFER_DURATION_MS;
  const prankRemainingMs = Math.max(0, prankDeadline - nowTs);

  useEffect(() => {
    const needsLiveTimer = !giftStatus.available || activeDept === 'promos';
    if (!needsLiveTimer) return;
    const id = window.setInterval(() => {
      setNowTs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [giftStatus.available, activeDept]);

  useEffect(() => {
    if (!selectedReceipt && !livePreview && !isPrankModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedReceipt(null);
        setLivePreview(null);
        setIsPrankModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedReceipt, livePreview, isPrankModalOpen]);

  const region = getRegionCurrencyMeta(tokenEconomy.regionId);
  const activePlan = getPlanMeta(tokenEconomy.subscriptionTier);
  const ownedSet = useMemo(
    () => new Set(tokenEconomy.ownedItemIds ?? []),
    [tokenEconomy.ownedItemIds]
  );

  const handleSelectDept = (dept: StoreDepartmentTab, subFocus?: 'oretmiki' | 'tokens') => {
    playAppSound('tab');
    setActiveDept(dept);
    if (dept === 'currency' && subFocus) {
      setCurrencySegment(subFocus);
    } else if (dept === 'currency') {
      setCurrencySegment('all');
    }
    if (dept === 'billing') {
      if (walletSubTab === 'plans') onTabChange?.('plans');
      else if (walletSubTab === 'promocodes') onTabChange?.('promocodes');
      else onTabChange?.('receipts');
    } else {
      onTabChange?.('store');
    }
  };

  const handleClaimClick = () => {
    const res = onClaimDailyGift();
    if (res.claimed) {
      setNowTs(Date.now());
      setJustClaimedAmount(res.reward);
      window.setTimeout(() => setJustClaimedAmount(null), 3200);
    }
  };

  const openEurCheckout = (sel: CheckoutSelection) => {
    if (onCheckoutSelection) {
      onCheckoutSelection(sel);
      return;
    }
    if (sel.kind === 'plan') {
      onCheckoutPlan(sel.tierId);
    } else if (sel.kind === 'pack') {
      onCheckoutPack(sel.pack);
    }
  };

  const previewUserName = extendedProfile?.profilePrivate
    ? 'Скрытый профиль'
    : extendedProfile?.displayName ||
      activeGoogleProfile?.name ||
      'Пользователь ORETM';
  const previewAvatarUrl =
    extendedProfile?.avatarUrl || activeGoogleProfile?.avatarUrl;
  const previewCrownVisible = Boolean(
    (isCrownUnlocked ||
      isVipActive ||
      winterEventState?.vipPassUnlocked ||
      winterEventState?.crownUnlocked ||
      ownedSet.has('ornament:crown')) &&
      (extendedProfile?.crownEquipped ?? isVipActive)
  );

  const isPlansHeader = activeDept === 'billing' && walletSubTab === 'plans';
  const uiTexts = useMemo(
    () => getPolishedUiI18n(settings?.responseLanguage ?? 'ru'),
    [settings?.responseLanguage]
  );

  const weeklyOffers = useMemo(() => getWeeklyRotatingOffers(nowTs), [nowTs]);
  const weeklyRemainingMs = getMsUntilNextWeeklyRotation(nowTs);
  const prankPriceFormatted = formatConvertedEurPrice(
    STORE_PRANK_OFFER.eurPrice,
    region
  );

  const handleSelectWeeklyOffer = (offer: WeeklyRotatingOffer) => {
    if (!onBuyOrEquipStoreItem) return;
    if (offer.itemType === 'frame') {
      onBuyOrEquipStoreItem({
        kind: 'frame',
        frameId: offer.targetId as AvatarFrameId,
        itemId: offer.itemId,
        name: offer.name,
        tokenPrice: offer.tokenPrice,
      });
    } else if (offer.itemType === 'title') {
      onBuyOrEquipStoreItem({
        kind: 'title',
        titleValue: offer.targetId,
        itemId: offer.itemId,
        name: offer.name,
        tokenPrice: offer.tokenPrice,
      });
    } else if (offer.itemType === 'ornament') {
      onBuyOrEquipStoreItem({
        kind: 'ornament',
        ornamentId: offer.targetId,
        itemId: offer.itemId,
        name: offer.name,
        tokenPrice: offer.tokenPrice,
      });
    } else if (offer.itemType === 'profile-theme') {
      onBuyOrEquipStoreItem({
        kind: 'profile-theme',
        themeId: offer.targetId,
        itemId: offer.itemId,
        name: offer.name,
        tokenPrice: offer.tokenPrice,
      });
    } else if (offer.itemType === 'nickname-color') {
      onBuyOrEquipStoreItem({
        kind: 'nickname-color',
        colorId: offer.targetId,
        itemId: offer.itemId,
        name: offer.name,
        tokenPrice: offer.tokenPrice,
      });
    }
  };

  const previewNicknameRender = getNicknameRenderProps(
    extendedProfile?.nicknameColorId,
    'font-display text-xl font-bold text-[#111318] dark:text-[#F0F2F8]'
  );

  const sortedChests = useMemo(
    () =>
      sortByStoreMode(
        STORE_CHEST_OFFERS,
        sortMode,
        (c) => c.tokenPrice,
        (c) => c.rarityLabel
      ),
    [sortMode]
  );

  const sortedJars = useMemo(
    () =>
      sortByStoreMode(
        GLASS_JARS,
        sortMode,
        (j) => j.tokenPrice,
        (j) => j.badgeText
      ),
    [sortMode]
  );

  const sortedLuckBoosters = useMemo(
    () =>
      sortByStoreMode(
        LUCK_BOOSTERS,
        sortMode,
        (b) => b.tokenPrice,
        (b) => b.badgeText
      ),
    [sortMode]
  );

  const sortedTokenPacks = useMemo(
    () =>
      sortByStoreMode(
        TOKEN_PACKS,
        sortMode,
        (p) => p.baseEur,
        (p) => p.bonusLabel || (p.popular ? 'Хит' : 'Стандарт')
      ),
    [sortMode]
  );

  const sortedOretmikPacks = useMemo(
    () =>
      sortByStoreMode(
        ORETMIK_PACKS,
        sortMode,
        (p) => p.tokenExchangePrice,
        (p) => p.bonusLabel || (p.popular ? 'Хит' : 'Стандарт')
      ),
    [sortMode]
  );

  const sortedThemes = useMemo(() => {
    const base =
      styleFilter === 'new-year'
        ? STORE_PROFILE_THEMES.filter((t) => t.id === 'nitro-new-year-festive')
        : STORE_PROFILE_THEMES;
    const filtered =
      rarityFilter === 'all'
        ? base
        : base.filter(
            (t) => getProfileThemeRarity(t.id, t.rarity, t.tokenPrice) === rarityFilter
          );
    return sortByStoreMode(
      filtered,
      sortMode,
      (t) => t.tokenPrice,
      (t) => getProfileThemeRarity(t.id, t.rarity, t.tokenPrice)
    );
  }, [sortMode, styleFilter, rarityFilter]);

  const sortedAnimatedBgs = useMemo(() => {
    const base =
      styleFilter === 'new-year'
        ? STORE_ANIMATED_BACKGROUNDS.filter((b) => b.id === 'new-year-snow')
        : STORE_ANIMATED_BACKGROUNDS;
    const filtered =
      rarityFilter === 'all'
        ? base
        : base.filter((b) => getAnimatedBgRarity(b.id, b.tokenPrice) === rarityFilter);
    return sortByStoreMode(
      filtered,
      sortMode,
      (b) => b.tokenPrice,
      (b) => getAnimatedBgRarity(b.id, b.tokenPrice)
    );
  }, [sortMode, styleFilter, rarityFilter]);

  const sortedChatBgs = useMemo(() => {
    const base =
      styleFilter === 'new-year'
        ? STORE_CHAT_BACKGROUNDS.filter((b) => b.id === 'new-year-night')
        : STORE_CHAT_BACKGROUNDS;
    const filtered =
      rarityFilter === 'all'
        ? base
        : base.filter((b) => getChatBgRarity(b.id, b.tokenPrice) === rarityFilter);
    return sortByStoreMode(
      filtered,
      sortMode,
      (b) => b.tokenPrice,
      (b) => getChatBgRarity(b.id, b.tokenPrice)
    );
  }, [sortMode, styleFilter, rarityFilter]);

  const sortedBubbles = useMemo(() => {
    const filtered =
      rarityFilter === 'all'
        ? STORE_BUBBLE_OFFERS
        : STORE_BUBBLE_OFFERS.filter(
            (b) => getBubbleRarity(b.styleId, b.tokenPrice) === rarityFilter
          );
    return sortByStoreMode(
      filtered,
      sortMode,
      (b) => b.tokenPrice,
      (b) => getBubbleRarity(b.styleId, b.tokenPrice)
    );
  }, [sortMode, rarityFilter]);

  const sortedOrnaments = useMemo(() => {
    const base = STORE_ORNAMENTS.filter((o) => !o.exclusiveOnly);
    const filtered =
      rarityFilter === 'all'
        ? base
        : base.filter((o) => getOrnamentRarity(o.id, o.tokenPrice) === rarityFilter);
    return sortByStoreMode(
      filtered,
      sortMode,
      (o) => o.tokenPrice,
      (o) => getOrnamentRarity(o.id, o.tokenPrice)
    );
  }, [sortMode, rarityFilter]);

  const sortedFrames = useMemo(() => {
    const raw = AVATAR_FRAMES.filter((f) => {
      if (styleFilter === 'new-year') return f.id === 'new-year-wreath';
      return STORE_FRAME_PRICES.some((p) => p.frameId === f.id);
    });
    const filtered =
      rarityFilter === 'all'
        ? raw
        : raw.filter((f) => getFrameRarity(f.id, f.rarity) === rarityFilter);
    return sortByStoreMode(
      filtered,
      sortMode,
      (f) =>
        STORE_FRAME_PRICES.find((p) => p.frameId === f.id)?.tokenPrice ?? 90,
      (f) => getFrameRarity(f.id, f.rarity)
    );
  }, [sortMode, styleFilter, rarityFilter]);

  const sortedGradientNicks = useMemo(() => {
    const base = STORE_NICKNAME_COLORS.filter((c) => c.kind === 'gradient');
    const filtered =
      rarityFilter === 'all'
        ? base
        : base.filter(
            (c) => getNicknameColorRarity(c.id, c.tokenPrice) === rarityFilter
          );
    return sortByStoreMode(
      filtered,
      sortMode,
      (c) => c.tokenPrice,
      (c) => getNicknameColorRarity(c.id, c.tokenPrice)
    );
  }, [sortMode, rarityFilter]);

  const sortedTitles = useMemo(() => {
    const filtered =
      rarityFilter === 'all'
        ? STORE_TITLES
        : STORE_TITLES.filter(
            (t) => getTitleRarity(t.titleValue, t.tokenPrice) === rarityFilter
          );
    return sortByStoreMode(
      filtered,
      sortMode,
      (t) => t.tokenPrice,
      (t) => getTitleRarity(t.titleValue, t.tokenPrice)
    );
  }, [sortMode, rarityFilter]);

  const showSortBar =
    activeDept === 'chests' ||
    activeDept === 'jars' ||
    activeDept === 'luck' ||
    activeDept === 'currency' ||
    activeDept === 'style';

  const luckPercent = lootInventory?.luckPercent ?? 0;
  const luckMeta = getLuckStatusMeta(luckPercent);
  const currentSc = socialCredit?.score ?? 100;

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-5 pt-[max(16px,env(safe-area-inset-top))] py-4 sm:py-5 space-y-4 pb-[max(2rem,env(safe-area-inset-bottom))] overflow-x-hidden">
      {/* Material You Top Header + 7 Category Tabs */}
      <div className="rounded-[28px] m3-glass-surface bg-white/92 dark:bg-[#1A1C24]/92 border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToChat}
              aria-label="Назад к чату"
              className="w-11 h-11 rounded-full bg-[#F2F5FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <span
              style={
                isPlansHeader
                  ? undefined
                  : {
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }
              }
              className={`w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0 shadow-xs ${
                isPlansHeader
                  ? 'bg-[#E8F1FF] dark:bg-[#1E2A40] border border-sky-400/25'
                  : ''
              }`}
            >
              {isPlansHeader ? (
                <PlansBrandIcon className="w-7 h-7" />
              ) : (
                <StoreBrandIcon className="w-6 h-6" />
              )}
            </span>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-lg sm:text-xl font-bold text-[#111318] dark:text-[#F0F2F8] break-words">
                  {isPlansHeader ? uiTexts.plansHeader : uiTexts.storeHeader}
                </h1>
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  {activePlan.vipBadge && <VipBrandIcon className="w-3.5 h-3.5" />}
                  <span>{activePlan.name}</span>
                </span>
              </div>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug break-words">
                Сундуки, Банки, Удача, стили профиля, Новогодняя коллекция и чеки
              </p>
            </div>
          </div>

          {/* Balances + Region */}
          <div className="flex flex-wrap items-center gap-2">
            {socialCredit && (
              <SocialCreditCounterBadge score={socialCredit.score} compact />
            )}

            <button
              type="button"
              onClick={() => handleSelectDept('luck')}
              title="Уровень Удачи"
              className="min-h-[38px] px-3 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-1.5 active:scale-[0.96] m3-transition"
            >
              <CloverLuckIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  luckPercent >= 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-600 dark:text-rose-300'
                }`}
              >
                {formatLuck(luckPercent)}
              </span>
            </button>

            <motion.button
              type="button"
              onClick={() => handleSelectDept('currency', 'oretmiki')}
              key={`ort-${tokenEconomy.oretmiki ?? 0}`}
              initial={{ scale: 0.92, y: -2 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              title="Оретмики — валюта для ИИ-генераций"
              className="min-h-[38px] px-3 rounded-full bg-sky-500/12 border border-sky-500/30 flex items-center gap-1.5 active:scale-[0.96] m3-transition"
            >
              <OretmikBrandIcon className="w-4 h-4" />
              <span className="font-mono text-xs font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                {tokenEconomy.oretmiki ?? 0}
              </span>
              <span className="text-[11px] text-sky-700 dark:text-sky-300 font-semibold">
                Ор.
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => handleSelectDept('currency', 'tokens')}
              key={tokenEconomy.balance}
              initial={{ scale: 0.92, y: -2 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              className="min-h-[38px] px-3 rounded-full bg-[#F5F7FC] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.09] flex items-center gap-1.5 active:scale-[0.96] m3-transition"
            >
              <TokenBrandIcon className="w-4 h-4" />
              <span className="font-mono text-xs font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                {tokenEconomy.balance}
              </span>
              <span className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">ж.</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setIsRegionOpen(true)}
              className="min-h-[38px] px-3 rounded-full bg-[#F5F7FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2A2E3D] border border-black/[0.07] dark:border-white/[0.08] flex items-center gap-1.5 text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.96] m3-transition"
            >
              <Globe className="w-3.5 h-3.5 opacity-80" />
              <span>{region.currencyCode}</span>
            </button>
          </div>
        </div>

        {/* 7 Compact Horizontally Scrollable Category Tabs */}
        <div
          role="tablist"
          aria-label="Категории магазина ORETM AI"
          className="flex gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-[22px] bg-[#E8EDF7] dark:bg-[#13151C] border border-black/[0.05] dark:border-white/[0.07]"
        >
          {(
            [
              { id: 'promos', label: 'Акции', icon: Flame },
              { id: 'chests', label: 'Сундуки', icon: Package },
              { id: 'jars', label: 'Банки', icon: JarTabIcon },
              { id: 'luck', label: 'Удача', icon: CloverLuckIcon },
              { id: 'currency', label: 'Валюта', icon: Coins },
              { id: 'style', label: 'Стиль и Фоны', icon: Palette },
              { id: 'billing', label: 'Подписки и Чеки', icon: CreditCard },
            ] as const
          ).map((tab) => {
            const active = activeDept === tab.id;
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectDept(tab.id)}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }
                    : undefined
                }
                className={`min-h-[42px] px-3.5 rounded-[16px] text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 m3-transition ${
                  active
                    ? 'shadow-xs'
                    : 'text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#111318] dark:hover:text-[#F0F2F8]'
                }`}
              >
                <IconComp className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Working Sort Bar for Shop Categories */}
        {showSortBar && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Сортировка:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SORT_OPTIONS.map((opt) => {
                const selected = sortMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playAppSound('tap');
                      setSortMode(opt.id);
                    }}
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                            borderColor: 'var(--m3-accent)',
                          }
                        : undefined
                    }
                    className={`min-h-[32px] px-3 rounded-full border text-[11.5px] font-semibold transition-all ${
                      selected
                        ? 'shadow-2xs'
                        : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Live New Year 2027 Countdown, Dec 27-31 Daily Gifts & Holiday Sound Pack */}
      <NewYearEventBanner
        profileKey={profileKey ?? activeGoogleProfile?.id ?? 'guest'}
        isNewYearPlusActive={isNewYearPlusActive}
        onClaimNewYearGift={onClaimNewYearGift}
      />

      {/* Category Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDept}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          className="space-y-4"
        >
          {/* ================================================================
              1. АКЦИИ (Promos, New Year Bundle, Timed Offers, Bundles & Weekly)
             ================================================================ */}
          {activeDept === 'promos' && (
            <div className="space-y-4">
              {/* New Year Exclusive Store Bundle */}
              <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#071A2F] via-[#0F4C4C] to-[#7F1D1D] text-white border border-emerald-400/35 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_12px_30px_rgba(16,185,129,0.18)]">
                <div className="space-y-2.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1">
                      <Snowflake className="w-3.5 h-3.5" />
                      <span>{NEW_YEAR_STORE_BUNDLE.badgeText}</span>
                    </span>
                    <span className="font-mono text-xs text-white/65 line-through tabular-nums">
                      {NEW_YEAR_STORE_BUNDLE.oldTokenPrice} ж.
                    </span>
                  </div>

                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <TreePine className="w-7 h-7 text-emerald-300" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-lg font-bold leading-snug">
                        {NEW_YEAR_STORE_BUNDLE.title}
                      </h2>
                      <p className="text-xs text-white/80 leading-snug mt-0.5">
                        {NEW_YEAR_STORE_BUNDLE.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {NEW_YEAR_STORE_BUNDLE.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-2.5 py-1 rounded-full bg-black/25 border border-white/15 text-[11px] font-medium inline-flex items-center gap-1"
                      >
                        <Check className="w-3 h-3 text-emerald-300 shrink-0" />
                        <span>{h}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onBuyStoreBundle?.(NEW_YEAR_STORE_BUNDLE)}
                    className={`min-h-[44px] px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-all tabular-nums ${
                      tokenEconomy.balance >= NEW_YEAR_STORE_BUNDLE.tokenPrice
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-sm'
                        : 'bg-white/15 text-white/80'
                    }`}
                  >
                    <TokenBrandIcon className="w-4 h-4 shrink-0" />
                    <span>
                      {tokenEconomy.balance >= NEW_YEAR_STORE_BUNDLE.tokenPrice
                        ? `Забрать за ${NEW_YEAR_STORE_BUNDLE.tokenPrice} ж.`
                        : `Нужно ${NEW_YEAR_STORE_BUNDLE.tokenPrice} ж.`}
                    </span>
                  </button>
                  {onToggleNewYearTheme && (
                    <button
                      type="button"
                      onClick={onToggleNewYearTheme}
                      className="min-h-[38px] px-4 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Snowflake className="w-3.5 h-3.5" />
                      <span>
                        {isNewYearThemeActive
                          ? 'Новогодняя тема вкл.'
                          : 'Включить тему праздника'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Main EUR Promos Grid (2 Columns) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Main Real Promo Bundle */}
                <div className="relative overflow-hidden rounded-[26px] m3-store-card-hover bg-gradient-to-br from-[#1D2B53] via-[#273B7A] to-[#4F2D7F] text-white border border-white/15 p-5 flex flex-col justify-between gap-4 shadow-sm min-w-0">
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-[11px] font-extrabold tracking-wide uppercase tabular-nums">
                        {STORE_FEATURED_BUNDLE.discountBadge} · -
                        {Math.round(
                          (1 -
                            STORE_FEATURED_BUNDLE.eurPrice /
                              STORE_FEATURED_BUNDLE.oldEurPrice) *
                            100
                        )}
                        %
                      </span>
                      <span className="text-[11px] font-semibold text-sky-100/85">
                        Выгодный старт
                      </span>
                    </div>

                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center">
                          <TokenPackBrandIcon
                            iconPath="/assets/icons/tokens_jar_100.png"
                            alt="100 Жетонов"
                            className="w-full h-full object-contain rounded-lg"
                          />
                        </span>
                        <span className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center">
                          <ChestBrandIcon tier="bronze" className="w-full h-full object-contain rounded-lg" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base font-bold leading-snug break-words">
                          {STORE_FEATURED_BUNDLE.title}
                        </h3>
                        <p className="text-xs text-white/80 mt-0.5 break-words">
                          {STORE_FEATURED_BUNDLE.subtitle}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1 text-xs text-white/90">
                      {STORE_FEATURED_BUNDLE.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                          <span className="min-w-0 break-words">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15">
                    <div className="tabular-nums">
                      <div className="text-xs text-white/60 line-through">
                        {formatConvertedEurPrice(STORE_FEATURED_BUNDLE.oldEurPrice, region)}
                      </div>
                      <div className="font-display text-xl font-extrabold text-amber-300">
                        {formatConvertedEurPrice(STORE_FEATURED_BUNDLE.eurPrice, region)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openEurCheckout({
                          kind: 'bundle',
                          title: STORE_FEATURED_BUNDLE.title,
                          subtitle: STORE_FEATURED_BUNDLE.subtitle,
                          baseEur: STORE_FEATURED_BUNDLE.eurPrice,
                          oldEur: STORE_FEATURED_BUNDLE.oldEurPrice,
                          features: STORE_FEATURED_BUNDLE.features,
                        })
                      }
                      className="min-h-[42px] px-4 rounded-full bg-white text-[#151E3F] hover:bg-sky-50 text-xs font-bold shadow-sm active:scale-[0.97]"
                    >
                      Забрать по скидке
                    </button>
                  </div>
                </div>

                {/* VIP Pass Promo */}
                <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#3A2206] via-[#5C330A] to-[#1F2442] text-white border border-amber-400/35 p-5 flex flex-col justify-between gap-4 shadow-sm min-w-0">
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-amber-400 text-[#111318] text-[11px] font-extrabold tracking-wide uppercase">
                        {STORE_VIP_PASS_PROMO.discountBadge}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-amber-100 inline-flex items-center gap-1">
                        <CrownBrandIcon className="w-3.5 h-3.5" />
                        <span>VIP-Предложение</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center shrink-0">
                        <VipBrandIcon className="w-full h-full object-contain rounded-lg" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base font-bold leading-snug break-words">
                          {STORE_VIP_PASS_PROMO.title}
                        </h3>
                        <p className="text-xs text-white/80 mt-0.5 break-words">
                          {STORE_VIP_PASS_PROMO.subtitle}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1 text-xs text-white/90">
                      {STORE_VIP_PASS_PROMO.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                          <span className="min-w-0 break-words">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15">
                    <div className="tabular-nums">
                      <div className="text-xs text-white/60 line-through">
                        {formatConvertedEurPrice(STORE_VIP_PASS_PROMO.oldEurPrice, region)}
                      </div>
                      <div className="font-display text-xl font-extrabold text-amber-300">
                        {formatConvertedEurPrice(STORE_VIP_PASS_PROMO.eurPrice, region)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openEurCheckout({
                          kind: 'bundle',
                          title: STORE_VIP_PASS_PROMO.title,
                          subtitle: STORE_VIP_PASS_PROMO.subtitle,
                          baseEur: STORE_VIP_PASS_PROMO.eurPrice,
                          oldEur: STORE_VIP_PASS_PROMO.oldEurPrice,
                          features: STORE_VIP_PASS_PROMO.features,
                        })
                      }
                      className="min-h-[42px] px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-[#111318] text-xs font-bold shadow-sm active:scale-[0.97]"
                    >
                      Оформить VIP-Пропуск
                    </button>
                  </div>
                </div>

                {/* Tokens + Oretmiki Bundle */}
                <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0F2447] via-[#133A73] to-[#0C4A6E] text-white border border-sky-400/35 p-5 flex flex-col justify-between gap-4 shadow-sm min-w-0">
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-sky-400 text-slate-950 text-[11px] font-extrabold tracking-wide uppercase">
                        {STORE_PROMO_TOKENS_ORETMIKI.discountBadge}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-sky-100">
                        ИИ-генерации + Чат
                      </span>
                    </div>

                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-12 h-12 rounded-2xl bg-slate-900/70 border border-white/15 p-2 flex items-center justify-center">
                          <TokenBrandIcon className="w-8 h-8" />
                        </span>
                        <span className="w-12 h-12 rounded-2xl bg-slate-900/70 border border-sky-400/30 p-2 flex items-center justify-center">
                          <OretmikBrandIcon className="w-8 h-8" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base font-bold leading-snug break-words">
                          {STORE_PROMO_TOKENS_ORETMIKI.title}
                        </h3>
                        <p className="text-xs text-white/80 mt-0.5 break-words">
                          {STORE_PROMO_TOKENS_ORETMIKI.subtitle}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-1 text-xs text-white/90">
                      {STORE_PROMO_TOKENS_ORETMIKI.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                          <span className="min-w-0 break-words">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15">
                    <div className="tabular-nums">
                      <div className="text-xs text-white/60 line-through">
                        {formatConvertedEurPrice(STORE_PROMO_TOKENS_ORETMIKI.oldEurPrice, region)}
                      </div>
                      <div className="font-display text-xl font-extrabold text-sky-300">
                        {formatConvertedEurPrice(STORE_PROMO_TOKENS_ORETMIKI.eurPrice, region)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openEurCheckout({
                          kind: 'bundle',
                          title: STORE_PROMO_TOKENS_ORETMIKI.title,
                          subtitle: STORE_PROMO_TOKENS_ORETMIKI.subtitle,
                          baseEur: STORE_PROMO_TOKENS_ORETMIKI.eurPrice,
                          oldEur: STORE_PROMO_TOKENS_ORETMIKI.oldEurPrice,
                          features: STORE_PROMO_TOKENS_ORETMIKI.features,
                        })
                      }
                      className="min-h-[42px] px-4 rounded-full bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold shadow-sm active:scale-[0.97]"
                    >
                      Купить набор
                    </button>
                  </div>
                </div>

                {/* Iron Crate Future Teaser */}
                {onOpenIronCrateTeaser && (
                  <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#232732] via-[#2C2822] to-[#171A22] text-white border border-amber-400/35 p-5 flex flex-col justify-between gap-4 shadow-sm min-w-0">
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-extrabold uppercase tracking-wide">
                          Тизер события
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-mono font-bold text-amber-200">
                          15 000 HP
                        </span>
                      </div>

                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-14 h-14 rounded-2xl bg-slate-900/75 border border-amber-400/30 p-2 flex items-center justify-center shrink-0">
                          <IronCrateBrandIcon className="w-10 h-10" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base font-bold leading-snug break-words">
                            Событие «Железный Ящик»
                          </h3>
                          <p className="text-xs text-white/75 mt-0.5 break-words">
                            Пробейте броню ящика на 15 000 HP с помощью заданий, бомб и топоров — предпросмотр наград.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15">
                      <span className="text-xs text-amber-200/85 font-semibold">
                        Деревянная баррикада — скоро
                      </span>
                      <button
                        type="button"
                        onClick={onOpenIronCrateTeaser}
                        className="min-h-[42px] px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-sm active:scale-[0.97]"
                      >
                        Смотреть тизер
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Timed Promos + Bundles Grid (Clean 2-Column Layout) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Free Bronze Chest -1% Luck */}
                {(() => {
                  const deadline =
                    lootInventory?.promoFreeLuckMinusDeadline ??
                    nowTs + 3 * 24 * 60 * 60 * 1000;
                  const remMs = Math.max(0, deadline - nowTs);
                  const claimed = Boolean(lootInventory?.promoFreeLuckMinusClaimed);
                  const expired = remMs <= 0;
                  return (
                    <div className="rounded-[24px] bg-gradient-to-br from-[#1C2333] via-[#1E293B] to-[#3B1F2B] text-white border border-rose-400/35 p-4 flex flex-col justify-between gap-3 shadow-sm min-w-0">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10.5px] font-extrabold uppercase">
                            {STORE_PROMO_FREE_CHEST_LUCK_MINUS.badgeText}
                          </span>
                          <span className="text-[11px] font-mono text-rose-200 inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            <span>{formatDaysCountdown(remMs)}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center shrink-0">
                            <ChestBrandIcon tier="bronze" className="w-full h-full object-contain" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-display text-sm font-bold break-words">
                              {STORE_PROMO_FREE_CHEST_LUCK_MINUS.title}
                            </h3>
                            <p className="text-[11px] text-white/75 mt-0.5 break-words">
                              {STORE_PROMO_FREE_CHEST_LUCK_MINUS.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={claimed || expired}
                        onClick={() => onClaimFreeLuckMinusPromo?.()}
                        className={`w-full min-h-[42px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 ${
                          claimed
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 cursor-default'
                            : expired
                            ? 'bg-white/10 text-white/40 cursor-not-allowed'
                            : 'bg-white text-slate-900 hover:bg-rose-50 active:scale-[0.97]'
                        }`}
                      >
                        {claimed ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Получено</span>
                          </>
                        ) : expired ? (
                          <span>Акция завершена</span>
                        ) : (
                          <span>Забрать бесплатно (-1% Удачи)</span>
                        )}
                      </button>
                    </div>
                  );
                })()}

                {/* Banana Chest 24h Promo */}
                {(() => {
                  const deadline =
                    lootInventory?.promoBananaDeadline ??
                    nowTs + 24 * 60 * 60 * 1000;
                  const remMs = Math.max(0, deadline - nowTs);
                  const canAffordTokens =
                    tokenEconomy.balance >= STORE_PROMO_BANANA_CHEST.tokenPrice;
                  return (
                    <div className="rounded-[24px] bg-gradient-to-br from-[#422D04] via-[#5C3D07] to-[#262010] text-white border border-yellow-400/45 p-4 flex flex-col justify-between gap-3 shadow-sm min-w-0">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-yellow-400 text-slate-950 text-[10.5px] font-extrabold uppercase">
                            {STORE_PROMO_BANANA_CHEST.badgeText}
                          </span>
                          <span className="text-[11px] font-mono text-yellow-200 inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            <span>{formatDaysCountdown(remMs)}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-yellow-400/25 p-2 flex items-center justify-center shrink-0">
                            <ChestBrandIcon tier="banana" className="w-full h-full object-contain" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-display text-sm font-bold text-yellow-100 break-words">
                              {STORE_PROMO_BANANA_CHEST.title}
                            </h3>
                            <p className="text-[11px] text-white/80 mt-0.5 break-words">
                              {STORE_PROMO_BANANA_CHEST.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={remMs <= 0}
                          onClick={() => onBuyBananaPromoWithTokens?.()}
                          className={`flex-1 min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums ${
                            canAffordTokens && remMs > 0
                              ? 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 active:scale-[0.97]'
                              : 'bg-white/10 text-yellow-100/75'
                          }`}
                        >
                          <TokenBrandIcon className="w-4 h-4" />
                          <span>{STORE_PROMO_BANANA_CHEST.tokenPrice} ж.</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openEurCheckout({
                              kind: 'chest',
                              name: STORE_PROMO_BANANA_CHEST.title,
                              tier: 'banana',
                              baseEur: STORE_PROMO_BANANA_CHEST.eurPrice,
                              features: STORE_PROMO_BANANA_CHEST.features,
                            })
                          }
                          className="min-h-[42px] px-3.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white tabular-nums active:scale-[0.97]"
                        >
                          {formatConvertedEurPrice(STORE_PROMO_BANANA_CHEST.eurPrice, region)}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Joke -9999 EUR Card */}
                <div className="rounded-[24px] bg-gradient-to-br from-[#2B1622] via-[#261829] to-[#1D1B2A] text-white border border-rose-500/35 p-4 flex flex-col justify-between gap-3 shadow-sm min-w-0">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/40 text-[10.5px] font-bold text-rose-200 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Спец-аномалия</span>
                      </span>
                      <span className="text-[11px] font-mono text-amber-200 tabular-nums">
                        {formatDaysCountdown(prankRemainingMs)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-rose-100 break-words">
                        {STORE_PRANK_OFFER.title}
                      </h3>
                      <p className="text-[11px] text-white/75 mt-0.5 break-words">
                        Загадочный лот по отрицательной цене {prankPriceFormatted} — проверьте, что скажет система.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPrankModalOpen(true)}
                    className="w-full min-h-[42px] px-4 rounded-full bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/50 text-rose-100 text-xs font-bold active:scale-[0.97] tabular-nums"
                  >
                    Купить за {prankPriceFormatted}
                  </button>
                </div>
              </div>

              {/* Token Combo Bundles (2 Columns) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-2">
                    <Package className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                    <span>{uiTexts.bundlesTitle}</span>
                  </h2>
                  <span className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    Сундуки · Банки · Оретмики и Удача
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {STORE_BUNDLE_OFFERS.map((bundle) => {
                    const canAfford = tokenEconomy.balance >= bundle.tokenPrice;
                    const cycleMs = bundle.flashDurationHours
                      ? bundle.flashDurationHours * 60 * 60 * 1000
                      : 0;
                    const bundleRemainingMs =
                      cycleMs > 0
                        ? cycleMs - ((Math.max(0, nowTs - flashAnchorTs)) % cycleMs)
                        : null;
                    return (
                      <div
                        key={bundle.id}
                        className="rounded-[24px] m3-glass-surface m3-store-card-hover bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.09] p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-xs min-w-0 h-full"
                      >
                        <div className="space-y-3 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span
                              style={{ backgroundColor: bundle.accentHex }}
                              className="px-2.5 py-0.5 rounded-full text-white text-[10.5px] font-extrabold uppercase tracking-wide"
                            >
                              {bundle.badgeText}
                            </span>
                            <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                              {bundleRemainingMs !== null && (
                                <span className="text-amber-600 dark:text-amber-300 font-semibold inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{formatDaysCountdown(bundleRemainingMs)}</span>
                                </span>
                              )}
                              <span className="text-[#7B8194] line-through">
                                {bundle.oldTokenPrice} ж.
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              style={{
                                backgroundColor: `${bundle.accentHex}1F`,
                                color: bundle.accentHex,
                              }}
                              className="w-12 h-12 rounded-2xl p-2 flex items-center justify-center shrink-0"
                            >
                              <MaterialFeatureIcon iconKey={bundle.iconKey} className="w-7 h-7" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#111318] dark:text-[#F0F2F8] break-words leading-snug">
                                {bundle.title}
                              </h3>
                              <p className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] break-words leading-snug mt-0.5">
                                {bundle.subtitle}
                              </p>
                            </div>
                          </div>
                          <ul className="space-y-1.5 text-[11.5px] text-[#323746] dark:text-[#D5D9E6] rounded-2xl bg-[#F4F7FC] dark:bg-[#222634] p-3">
                            {bundle.highlights.map((line) => (
                              <li key={line} className="flex items-start gap-2 min-w-0">
                                <Check
                                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                  style={{ color: bundle.accentHex }}
                                />
                                <span className="min-w-0 flex-1 break-words">{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={() => onBuyStoreBundle?.(bundle)}
                          style={
                            canAfford
                              ? { backgroundColor: bundle.accentHex, color: '#FFFFFF' }
                              : undefined
                          }
                          className={`w-full min-h-[44px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-all tabular-nums ${
                            canAfford
                              ? 'shadow-xs hover:brightness-105'
                              : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]'
                          }`}
                        >
                          <TokenBrandIcon className="w-4 h-4 shrink-0" />
                          <span>
                            {canAfford
                              ? `Купить набор за ${bundle.tokenPrice} ж.`
                              : `Нужно ${bundle.tokenPrice} ж.`}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Inline Promocode Activation Bar */}
              {onRedeemPromocode && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = onRedeemPromocode(quickPromoInput);
                    setQuickPromoFeedback({ ok: res.ok, message: res.message });
                    if (res.ok) setQuickPromoInput('');
                  }}
                  className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.09] p-4 sm:p-5 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                        }}
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      >
                        <Tag className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8]">
                          Активация промокодов
                        </h3>
                        <p className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                          Бонусные жетоны, очки репутации и эксклюзивные награды
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setWalletSubTab('promocodes');
                        handleSelectDept('billing');
                        onTabChange?.('promocodes');
                      }}
                      className="text-xs font-semibold hover:underline shrink-0"
                      style={{ color: 'var(--m3-accent)' }}
                    >
                      Все награды →
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={quickPromoInput}
                      onChange={(e) => {
                        setQuickPromoInput(e.target.value);
                        if (quickPromoFeedback) setQuickPromoFeedback(null);
                      }}
                      placeholder="Введите промокод..."
                      aria-label="Быстрый ввод промокода"
                      className="flex-1 min-w-0 h-11 px-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.1] text-sm font-medium text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)] transition-colors"
                    />
                    <button
                      type="submit"
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="min-h-[44px] px-5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-all shrink-0"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Активировать</span>
                    </button>
                  </div>

                  {quickPromoFeedback && (
                    <div
                      role="status"
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-2 border ${
                        quickPromoFeedback.ok
                          ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                          : 'bg-[#FDECEA] dark:bg-[#49181C]/85 border-[#D93025]/30 text-[#8C1D18] dark:text-[#FFDAD6]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{quickPromoFeedback.message}</span>
                    </div>
                  )}
                </form>
              )}

              {/* Weekly Rotating Promos (2 Columns) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-2">
                    <Flame className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>Скидки недели</span>
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-rose-500/12 border border-rose-500/30 text-[11px] font-mono font-bold text-rose-600 dark:text-rose-300 inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatDaysCountdown(weeklyRemainingMs)}</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {weeklyOffers.map((offer) => {
                    const owned = ownedSet.has(offer.itemId);
                    return (
                      <div
                        key={offer.id}
                        className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2.5 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[10.5px] font-extrabold">
                              -{offer.discountPercent}%
                            </span>
                            <span className="text-[11px] font-mono text-[#7B8194] line-through tabular-nums">
                              {offer.oldTokenPrice} ж.
                            </span>
                          </div>
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              style={{
                                backgroundColor: `${offer.accentColor}20`,
                                color: offer.accentColor,
                              }}
                              className="w-12 h-12 rounded-2xl p-2 flex items-center justify-center shrink-0"
                            >
                              <MaterialFeatureIcon iconKey={offer.iconKey} className="w-7 h-7" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] break-words">
                                {offer.name}
                              </h3>
                              <p className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words">
                                {offer.subtitle}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectWeeklyOffer(offer)}
                            style={{
                              backgroundColor: owned ? undefined : 'var(--m3-accent)',
                              color: owned ? undefined : 'var(--m3-on-accent)',
                            }}
                            className={`flex-1 min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] tabular-nums ${
                              owned
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                : ''
                            }`}
                          >
                            {owned ? (
                              <span>Надеть / Снять</span>
                            ) : (
                              <>
                                <TokenBrandIcon className="w-4 h-4 shrink-0" />
                                <span>{offer.tokenPrice} ж.</span>
                              </>
                            )}
                          </button>
                          {!owned && (
                            <button
                              type="button"
                              onClick={() =>
                                openEurCheckout({
                                  kind: 'cosmetic',
                                  title: offer.name,
                                  subtitle: offer.subtitle,
                                  baseEur: offer.eurPrice,
                                  oldEur: offer.oldEurPrice,
                                  features: [offer.subtitle, `Скидка -${offer.discountPercent}%`],
                                })
                              }
                              className="min-h-[42px] px-3.5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums shrink-0"
                            >
                              {formatConvertedEurPrice(offer.eurPrice, region)}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              2. СУНДУКИ (Only Chests + Stored Chests Strip)
             ================================================================ */}
          {activeDept === 'chests' && (() => {
            const totalOwnedChests = ALL_CHEST_TIERS.reduce(
              (sum, tier) => sum + (lootInventory?.chests?.[tier] ?? 0),
              0
            );
            return (
              <div className="space-y-4">
                {totalOwnedChests > 0 && (
                  <div className="rounded-[24px] bg-gradient-to-br from-amber-500/12 via-sky-500/10 to-transparent border border-amber-400/30 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-amber-500" />
                        <span>Купленные сундуки в инвентаре</span>
                      </div>
                      <span className="text-xs font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                        {totalOwnedChests} шт.
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {ALL_CHEST_TIERS.map((tier) => {
                        const count = lootInventory?.chests?.[tier] ?? 0;
                        if (count <= 0) return null;
                        const label = CHEST_TIER_SHORT_LABELS[tier] ?? 'Сундук';
                        return (
                          <button
                            key={`inv-chest-${tier}`}
                            type="button"
                            onClick={() => onOpenStoredChest?.(tier)}
                            className="rounded-2xl bg-white dark:bg-[#1C1F2B] border border-black/[0.08] dark:border-white/[0.1] p-3 flex items-center gap-2.5 text-start hover:border-amber-400 active:scale-[0.97] transition-all"
                          >
                            <span className="w-10 h-10 rounded-xl bg-[#F3F6FC] dark:bg-[#252936] p-1.5 flex items-center justify-center shrink-0">
                              <ChestBrandIcon tier={tier} className="w-full h-full object-contain" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] break-words leading-snug">
                                {label}
                              </div>
                              <div className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-300">
                                Открыть · x{count}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sortedChests.map((chest) => {
                    const qty = chestQtyByTier[chest.tier] ?? 1;
                    const totalTokens = chest.tokenPrice * qty;
                    const totalEur = +(chest.eurPrice * qty).toFixed(2);
                    const canAfford = tokenEconomy.balance >= totalTokens;
                    const eurFormatted = formatConvertedEurPrice(totalEur, region);
                    const setQty = (next: number) =>
                      setChestQtyByTier((prev) => ({
                        ...prev,
                        [chest.tier]: Math.max(1, Math.min(25, next)),
                      }));

                    return (
                      <div
                        key={chest.tier}
                        style={{
                          background: chest.cardGradient,
                          borderColor: `${chest.accentHex}59`,
                        }}
                        className="rounded-[26px] m3-glass-surface bg-white dark:bg-[#1A1C24] border p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-xs min-w-0"
                      >
                        <div className="space-y-3 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span
                              style={{ backgroundColor: chest.accentHex }}
                              className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold text-white shrink-0"
                            >
                              {chest.rarityLabel}
                            </span>
                            <span className="text-[11px] font-semibold text-[#5A5F72] dark:text-[#B5B8C5] break-words leading-snug">
                              {chest.badgeText}
                            </span>
                          </div>

                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center shrink-0">
                              <ChestBrandIcon tier={chest.tier} className="w-full h-full object-contain rounded-lg" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] break-words">
                                {chest.name}
                              </h3>
                              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug break-words">
                                {chest.tagline}
                              </p>
                            </div>
                          </div>

                          <ul className="space-y-1 text-xs text-[#323746] dark:text-[#D5D9E6] rounded-2xl bg-white/75 dark:bg-black/20 p-3 border border-black/[0.05] dark:border-white/[0.06]">
                            {(chest.lootHighlights ?? []).map((line) => (
                              <li key={line} className="flex items-start gap-2 min-w-0">
                                <Check
                                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                  style={{ color: chest.accentHex }}
                                />
                                <span className="min-w-0 flex-1 break-words">{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <div className="rounded-2xl bg-white/80 dark:bg-black/25 border border-black/[0.06] dark:border-white/[0.08] p-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setQty(qty - 1)}
                                aria-label="Уменьшить количество"
                                className="w-8 h-8 rounded-xl bg-[#EEF2FA] dark:bg-[#262A38] flex items-center justify-center text-[#111318] dark:text-[#F0F2F8]"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                                x{qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(qty + 1)}
                                aria-label="Увеличить количество"
                                className="w-8 h-8 rounded-xl bg-[#EEF2FA] dark:bg-[#262A38] flex items-center justify-center text-[#111318] dark:text-[#F0F2F8]"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex gap-1">
                              {[1, 3, 5, 10].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setQty(preset)}
                                  className={`h-7 px-2 rounded-lg text-[11px] font-mono font-bold ${
                                    qty === preset
                                      ? 'bg-[#111318] dark:bg-white text-white dark:text-[#111318]'
                                      : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]'
                                  }`}
                                >
                                  x{preset}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onBuyChestWithTokens?.(chest.tier, qty)}
                              style={
                                canAfford
                                  ? { backgroundColor: chest.accentHex, color: '#FFFFFF' }
                                  : undefined
                              }
                              className={`min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] tabular-nums ${
                                canAfford
                                  ? 'shadow-xs hover:brightness-105'
                                  : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]'
                              }`}
                            >
                              <TokenBrandIcon className="w-4 h-4 shrink-0" />
                              <span>{totalTokens} ж.</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openEurCheckout({
                                  kind: 'chest',
                                  name: chest.name,
                                  tier: chest.tier,
                                  quantity: qty,
                                  baseEur: totalEur,
                                  features: chest.lootHighlights,
                                })
                              }
                              className="min-h-[42px] px-3 rounded-full bg-white/90 dark:bg-[#232632] hover:bg-white dark:hover:bg-[#2C3040] border border-black/[0.08] dark:border-white/[0.1] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums"
                            >
                              {eurFormatted}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ================================================================
              3. БАНКИ (Only Glass & Titanium Jars)
             ================================================================ */}
          {activeDept === 'jars' && (() => {
            const totalOwnedJars = GLASS_JARS.reduce(
              (sum, jar) => sum + (lootInventory?.jars?.[jar.tier] ?? 0),
              0
            );
            return (
              <div className="space-y-4">
                {totalOwnedJars > 0 && (
                  <div className="rounded-[24px] bg-gradient-to-br from-sky-500/12 via-cyan-500/8 to-transparent border border-sky-400/30 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5">
                        <GlassJarBrandIcon tier="titanium" className="w-4 h-4" />
                        <span>Банки в вашем инвентаре</span>
                      </div>
                      <span className="text-xs font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                        {totalOwnedJars} шт.
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                      {GLASS_JARS.map((jar) => {
                        const count = lootInventory?.jars[jar.tier] ?? 0;
                        if (count <= 0) return null;
                        return (
                          <button
                            key={`inv-jar-${jar.tier}`}
                            type="button"
                            onClick={() => onOpenStoredJar?.(jar.tier)}
                            className="rounded-2xl bg-white dark:bg-[#1C1F2B] border border-black/[0.08] dark:border-white/[0.1] p-3 flex items-center gap-2.5 text-start hover:border-sky-400 active:scale-[0.97]"
                          >
                            <span className="w-10 h-10 rounded-xl bg-[#F3F6FC] dark:bg-[#252936] p-1.5 flex items-center justify-center shrink-0">
                              <GlassJarBrandIcon tier={jar.tier} className="w-full h-full object-contain" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] break-words leading-snug">
                                {jar.name}
                              </div>
                              <div className="text-[11px] font-mono font-semibold text-sky-600 dark:text-sky-300">
                                Разбить · x{count}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sortedJars.map((jar) => {
                    const qty = jarQtyByTier[jar.tier] ?? 1;
                    const totalTokens = jar.tokenPrice * qty;
                    const totalEur = +(jar.baseEur * qty).toFixed(2);
                    const canAfford = tokenEconomy.balance >= totalTokens;
                    const eurFormatted = formatConvertedEurPrice(totalEur, region);
                    const setQty = (next: number) =>
                      setJarQtyByTier((prev) => ({
                        ...prev,
                        [jar.tier]: Math.max(1, Math.min(25, next)),
                      }));

                    return (
                      <div
                        key={jar.tier}
                        className="rounded-[26px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.08] dark:border-white/[0.09] p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-xs min-w-0"
                      >
                        <div className="space-y-3 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              style={{ backgroundColor: jar.accentHex }}
                              className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold text-white"
                            >
                              {jar.badgeText}
                            </span>
                            <span className="text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                              {jar.tapsRequired} тапов
                            </span>
                          </div>

                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-16 h-16 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] p-2 flex items-center justify-center shrink-0">
                              <GlassJarBrandIcon tier={jar.tier} className="w-12 h-12" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                                {jar.name}
                              </h3>
                              <p className="text-[11.5px] font-semibold text-sky-600 dark:text-sky-300 mt-0.5">
                                {jar.rareHint}
                              </p>
                              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-1 leading-snug">
                                {jar.description}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="rounded-2xl bg-[#F4F7FC] dark:bg-[#222634] border border-black/[0.05] dark:border-white/[0.07] p-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setQty(qty - 1)}
                                aria-label="Уменьшить количество банок"
                                className="w-8 h-8 rounded-xl bg-white dark:bg-[#2B3042] flex items-center justify-center text-[#111318] dark:text-[#F0F2F8]"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                                x{qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(qty + 1)}
                                aria-label="Увеличить количество банок"
                                className="w-8 h-8 rounded-xl bg-white dark:bg-[#2B3042] flex items-center justify-center text-[#111318] dark:text-[#F0F2F8]"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex gap-1">
                              {[1, 3, 5, 10].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setQty(preset)}
                                  className={`h-7 px-2 rounded-lg text-[11px] font-mono font-bold ${
                                    qty === preset
                                      ? 'bg-[#111318] dark:bg-white text-white dark:text-[#111318]'
                                      : 'bg-white/80 dark:bg-[#191C26] text-[#5A5F72] dark:text-[#9FA4B5]'
                                  }`}
                                >
                                  x{preset}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onBuyJarWithTokens?.(jar.tier, qty)}
                              style={
                                canAfford
                                  ? { backgroundColor: jar.accentHex, color: '#FFFFFF' }
                                  : undefined
                              }
                              className={`min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] tabular-nums ${
                                canAfford
                                  ? 'shadow-xs hover:brightness-105'
                                  : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]'
                              }`}
                            >
                              <TokenBrandIcon className="w-4 h-4 shrink-0" />
                              <span>{totalTokens} ж.</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openEurCheckout({
                                  kind: 'jar',
                                  jarTier: jar.tier,
                                  name: jar.name,
                                  quantity: qty,
                                  baseEur: totalEur,
                                  features: [jar.description, jar.rareHint],
                                })
                              }
                              className="min-h-[42px] px-3 rounded-full bg-[#F3F6FC] hover:bg-[#E7ECF8] dark:bg-[#232632] dark:hover:bg-[#2C3040] border border-black/[0.06] dark:border-white/[0.09] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums"
                            >
                              {eurFormatted}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* ================================================================
              4. УДАЧА (Only Luck Status, SC Exchange & Luck Boosters)
             ================================================================ */}
          {activeDept === 'luck' && (
            <div className="space-y-4">
              <div className="rounded-[26px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-emerald-500/25 p-5 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <CloverLuckIcon className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                          Уровень Удачи: {formatLuck(luckPercent)}
                        </h2>
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          · {luckMeta.label} ({luckMeta.bonusMultiplierLabel})
                        </span>
                      </div>
                      <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        Шкала от -999% до +50%. {luckMeta.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {SOCIAL_CREDIT_LUCK_EXCHANGE.map((opt) => {
                      const canExchange =
                        currentSc >= opt.socialCreditCost && luckPercent < 50;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!canExchange}
                          onClick={() => onExchangeSocialCreditForLuck?.(opt.id)}
                          className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all tabular-nums ${
                            canExchange
                              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-800 dark:text-emerald-200 active:scale-[0.97]'
                              : 'bg-[#F2F4FA] dark:bg-[#232632] text-[#8E93A6] cursor-not-allowed'
                          }`}
                        >
                          <SocialCreditBrandIcon className="w-4 h-4 shrink-0" />
                          <span>
                            {opt.socialCreditCost} Кредит → {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sortedLuckBoosters.map((booster) => {
                  const canAfford =
                    tokenEconomy.balance >= booster.tokenPrice && luckPercent < 50;
                  return (
                    <div
                      key={booster.id}
                      className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3.5 shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          <CloverLuckIcon className="w-6 h-6" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-300">
                            {booster.badgeText}
                          </div>
                          <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] leading-snug">
                            {booster.name}
                          </div>
                          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-0.5">
                            {booster.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onBuyLuckBoosterWithTokens?.(booster.id)}
                          disabled={luckPercent >= 50}
                          style={
                            canAfford
                              ? { backgroundColor: '#059669', color: '#FFFFFF' }
                              : undefined
                          }
                          className={`min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums ${
                            canAfford
                              ? 'shadow-xs active:scale-[0.97]'
                              : 'bg-[#EEF2FA] dark:bg-[#232632] text-[#7B8194]'
                          }`}
                        >
                          <TokenBrandIcon className="w-3.5 h-3.5" />
                          <span>
                            {luckPercent >= 50 ? 'Макс. +50%' : `${booster.tokenPrice} ж.`}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openEurCheckout({
                              kind: 'luck-booster',
                              boosterId: booster.id,
                              name: booster.name,
                              luckGain: booster.luckGain,
                              baseEur: booster.baseEur,
                              features: [
                                booster.subtitle,
                                `Повышает ваш Уровень Удачи на +${booster.luckGain}% (до +50%)`,
                              ],
                            })
                          }
                          className="min-h-[42px] px-3 rounded-full bg-[#F5F7FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums"
                        >
                          {formatConvertedEurPrice(booster.baseEur, region)}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================
              5. ВАЛЮТА (Daily Gift + Жетоны & Оретмики Packs + Costs)
             ================================================================ */}
          {activeDept === 'currency' && (
            <div className="space-y-4">
              {/* Sub-filter: Все | Жетоны | Оретмики */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Вся валюта' },
                    { id: 'tokens', label: 'Жетоны ORETM AI' },
                    { id: 'oretmiki', label: 'Оретмики (ИИ-генерации)' },
                  ] as const
                ).map((seg) => {
                  const selected = currencySegment === seg.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => {
                        playAppSound('tab');
                        setCurrencySegment(seg.id);
                      }}
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`min-h-[38px] px-4 rounded-full border text-xs font-semibold transition-all ${
                        selected
                          ? ''
                          : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                      }`}
                    >
                      {seg.label}
                    </button>
                  );
                })}
              </div>

              {/* Daily Gift Banner */}
              <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 sm:p-5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0"
                    >
                      <TokenBrandIcon className="w-7 h-7" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          Ежедневный подарок
                        </h2>
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent-soft)',
                            color: 'var(--m3-accent-ink)',
                          }}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                        >
                          {giftStatus.nextPromoLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                        {giftStatus.isPromoPeriod
                          ? `Стартовый бонус первых ${PROMO_DAYS_TOTAL} дней: +${PROMO_DAILY_TOKENS} жетона и +${ORETMIK_DAILY_BONUS} Оретмик`
                          : tokenEconomy.subscriptionTier !== 'basic'
                          ? `Бонус подписки: +${PAID_DAILY_TOKENS} жетона и +${ORETMIK_DAILY_BONUS} Оретмик каждые 24ч`
                          : `Базовый тариф: +1–2 жетона и +${ORETMIK_DAILY_BONUS} Оретмик каждые 24ч`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!giftStatus.available}
                    onClick={handleClaimClick}
                    style={
                      giftStatus.available
                        ? {
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }
                        : undefined
                    }
                    className={`min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-2 shrink-0 m3-transition ${
                      giftStatus.available
                        ? 'active:scale-[0.96] shadow-xs'
                        : 'bg-[#EEF2FA] dark:bg-[#242836] text-[#5A5F72] dark:text-[#9FA4B5] cursor-default tabular-nums'
                    }`}
                  >
                    {giftStatus.available ? (
                      <>
                        <TokenBrandIcon className="w-4 h-4" />
                        <span>Забрать +{giftStatus.rewardAmount} ж. и +1 Ор.</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>Через {formatGiftCountdown(giftStatus.msRemaining)}</span>
                      </>
                    )}
                  </button>
                </div>

                {justClaimedAmount !== null && (
                  <p
                    className="text-xs font-semibold flex items-center gap-1.5"
                    style={{ color: 'var(--m3-accent)' }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Начислено +{justClaimedAmount} ж. и +{ORETMIK_DAILY_BONUS} Ор.!</span>
                  </p>
                )}
              </div>

              {/* Token Packs Section */}
              {(currencySegment === 'all' || currencySegment === 'tokens') && (
                <div className="space-y-3">
                  <div className="px-1">
                    <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-2">
                      <TokenBrandIcon className="w-4 h-4" />
                      <span>Наборы Жетонов</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedTokenPacks.map((pack) => {
                      const priceLabel = formatConvertedEurPrice(pack.baseEur, region);
                      return (
                        <div
                          key={pack.id}
                          style={pack.popular ? { borderColor: 'var(--m3-accent)' } : undefined}
                          className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] p-4 flex items-center justify-between gap-3.5 min-w-0 ${
                            pack.popular
                              ? 'border-2 shadow-sm'
                              : 'border border-black/[0.07] dark:border-white/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center shrink-0">
                              <TokenPackBrandIcon
                                iconPath={pack.iconPath}
                                alt={pack.title}
                                className="w-full h-full object-contain rounded-lg"
                              />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-display text-base font-extrabold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                                  {pack.tokens} ж.
                                </span>
                                {pack.bonusLabel && (
                                  <span
                                    style={{
                                      backgroundColor: 'var(--m3-accent-soft)',
                                      color: 'var(--m3-accent-ink)',
                                    }}
                                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                  >
                                    {pack.bonusLabel}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] break-words leading-snug">
                                {pack.title}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words leading-snug">
                                {pack.subtitle}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openEurCheckout({ kind: 'pack', pack })}
                            style={{
                              backgroundColor: pack.popular
                                ? 'var(--m3-accent)'
                                : 'var(--m3-accent-container)',
                              color: pack.popular
                                ? 'var(--m3-on-accent)'
                                : 'var(--m3-on-accent-container)',
                            }}
                            className="min-h-[42px] px-4 rounded-full text-xs font-bold tabular-nums shrink-0 active:scale-[0.97]"
                          >
                            {priceLabel}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Oretmiki Section */}
              {(currencySegment === 'all' || currencySegment === 'oretmiki') && (
                <div className="space-y-3">
                  <div className="rounded-[24px] bg-gradient-to-br from-[#0F1E3D] via-[#172B52] to-[#0E3954] text-white border border-sky-400/30 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-11 h-11 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
                        <OretmikBrandIcon className="w-7 h-7" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-bold text-white">
                          Оретмики — валюта ИИ-генераций
                        </h2>
                        <p className="text-xs text-sky-100/80 leading-snug">
                          Текстовый чат бесплатен. Оретмики нужны для картинок, GIF, видео, музыки, ИИ-камеры и Code Studio.
                        </p>
                      </div>
                    </div>
                    <div className="px-3.5 py-2 rounded-2xl bg-black/30 border border-white/15 font-mono text-xs font-bold tabular-nums flex items-center gap-1.5 shrink-0">
                      <OretmikBrandIcon className="w-4 h-4" />
                      <span>{tokenEconomy.oretmiki ?? 0} Ор.</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedOretmikPacks.map((pack) => {
                      const canAffordTokens = tokenEconomy.balance >= pack.tokenExchangePrice;
                      const priceLabel = formatConvertedEurPrice(pack.baseEur, region);
                      return (
                        <div
                          key={pack.id}
                          style={pack.popular ? { borderColor: 'var(--m3-accent)' } : undefined}
                          className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] p-4 flex flex-col justify-between gap-3 min-w-0 ${
                            pack.popular
                              ? 'border-2 shadow-sm'
                              : 'border border-black/[0.07] dark:border-white/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-14 h-14 rounded-2xl bg-[#0F1B33] border border-sky-400/25 p-2 flex items-center justify-center shrink-0">
                              <OretmikBrandIcon className="w-9 h-9" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-display text-lg font-extrabold text-sky-600 dark:text-sky-300 tabular-nums">
                                  {pack.oretmiki} Ор.
                                </span>
                                {pack.bonusLabel && (
                                  <span
                                    style={{
                                      backgroundColor: 'var(--m3-accent-soft)',
                                      color: 'var(--m3-accent-ink)',
                                    }}
                                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                  >
                                    {pack.bonusLabel}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] break-words leading-snug">
                                {pack.title}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words leading-snug">
                                {pack.subtitle}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onBuyOretmikPackWithTokens?.(pack.id)}
                              style={
                                canAffordTokens
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums active:scale-[0.97] ${
                                canAffordTokens
                                  ? 'shadow-xs'
                                  : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]'
                              }`}
                            >
                              <TokenBrandIcon className="w-4 h-4 shrink-0" />
                              <span>{pack.tokenExchangePrice} ж.</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEurCheckout({ kind: 'oretmik-pack', pack })}
                              className="min-h-[42px] px-3 rounded-full bg-[#F3F6FC] hover:bg-[#E8EEF9] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums"
                            >
                              {priceLabel}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Cost Breakdown */}
                  <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        Расход Оретмиков на ИИ-функции
                      </h3>
                      <span className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                        Автовозврат при ошибке
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        { label: 'Обычный чат с ИИ', cost: `${ORETMIK_COSTS.chat} Ор. · Бесплатно` },
                        { label: 'Код в Code Studio', cost: `${ORETMIK_COSTS.codeStudio} Ор.` },
                        { label: 'Улучшение фото (ИИ)', cost: `${ORETMIK_COSTS.photoEnhance} Ор.` },
                        { label: 'Музыкальная студия', cost: `${ORETMIK_COSTS.musicTrack} Ор.` },
                        { label: 'ИИ-Камера', cost: `${ORETMIK_COSTS.aiCamera} Ор.` },
                        { label: 'Создать картинку', cost: `${ORETMIK_COSTS.image} Ор.` },
                        { label: 'Создать GIF', cost: `${ORETMIK_COSTS.gif} Ор.` },
                        { label: 'Видеогенерация', cost: `${ORETMIK_COSTS.video} Ор.` },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl bg-[#F4F7FC] dark:bg-[#232632] px-3.5 py-2.5 flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-[#1A1C22] dark:text-[#E6E1E5]">
                            {item.label}
                          </span>
                          <span className="font-mono font-semibold shrink-0" style={{ color: 'var(--m3-accent)' }}>
                            {item.cost}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              6. СТИЛЬ И ФОНЫ (Includes New Year Section + All Sorted Style Items)
             ================================================================ */}
          {activeDept === 'style' && (
            <div className="space-y-4">
              {/* Sub-filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    { id: 'themes', label: 'Темы Профиля' },
                    { id: 'new-year', label: 'Новогоднее' },
                    { id: 'live-bg', label: 'Живые фоны' },
                    { id: 'chats', label: 'Фоны Чата и Пузыри' },
                    { id: 'decor', label: 'Украшения и Рамки' },
                    { id: 'nicknames', label: 'Цвет ника' },
                    { id: 'titles', label: 'Титулы' },
                  ] as const
                ).map((pill) => {
                  const selected = styleFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        playAppSound('tab');
                        setStyleFilter(pill.id);
                      }}
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`min-h-[40px] px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-all inline-flex items-center gap-1.5 ${
                        selected
                          ? ''
                          : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                      }`}
                    >
                      {pill.id === 'new-year' && <Snowflake className="w-3.5 h-3.5" />}
                      <span>{pill.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 6-Tier Rarity Filter Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    playAppSound('tap');
                    setRarityFilter('all');
                  }}
                  style={
                    rarityFilter === 'all'
                      ? {
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }
                      : undefined
                  }
                  className={`min-h-[32px] px-3 rounded-full border text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                    rarityFilter === 'all'
                      ? 'border-transparent shadow-xs'
                      : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                  }`}
                >
                  Все редкости
                </button>
                {COSMETIC_RARITY_ORDER.map((rid) => {
                  const meta = COSMETIC_RARITY_META[rid];
                  const selected = rarityFilter === rid;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => {
                        playAppSound('tap');
                        setRarityFilter(selected ? 'all' : rid);
                      }}
                      className={`min-h-[32px] px-3 rounded-full border text-[11px] font-bold whitespace-nowrap shrink-0 transition-all inline-flex items-center gap-1.5 ${
                        selected
                          ? meta.filterActiveClass
                          : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#111318] dark:hover:text-[#F0F2F8]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: meta.hex }}
                      />
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 1-Click New Year Global Theme Activator */}
              {styleFilter === 'new-year' &&
                onToggleNewYearTheme && (
                  <div className="rounded-[24px] bg-gradient-to-r from-[#071A2F] via-[#0F4C4C] to-[#1E3A5F] text-white border border-emerald-400/35 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-300/35 flex items-center justify-center shrink-0">
                        <TreePine className="w-5 h-5 text-emerald-300" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold">
                          Новогодняя тема интерфейса
                        </div>
                        <div className="text-xs text-white/80">
                          Праздничная палитра хвои и золота, атмосферный снегопад и новогодние блики Material You
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleNewYearTheme}
                      className={`min-h-[40px] px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shrink-0 active:scale-[0.97] ${
                        isNewYearThemeActive
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
                      }`}
                    >
                      <Snowflake className="w-3.5 h-3.5" />
                      <span>{isNewYearThemeActive ? 'Активна (Выкл)' : 'Включить тему'}</span>
                    </button>
                  </div>
                )}

              {/* A. Discord Nitro Profile Themes */}
              {(styleFilter === 'new-year' || styleFilter === 'themes') &&
                sortedThemes.length > 0 && (
                  <section className="space-y-3">
                    <div className="px-1">
                      <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                        Темы Профиля
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sortedThemes.map((themeItem) => {
                        const owned = ownedSet.has(themeItem.itemId);
                        const equipped =
                          extendedProfile?.activeProfileThemeId === themeItem.id;
                        const rarityId = getProfileThemeRarity(
                          themeItem.id,
                          themeItem.rarity,
                          themeItem.tokenPrice
                        );
                        const rarityMeta = COSMETIC_RARITY_META[rarityId];
                        return (
                          <div
                            key={themeItem.id}
                            style={equipped ? { borderColor: themeItem.accentColor } : undefined}
                            className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] overflow-hidden flex flex-col justify-between ${rarityMeta.cardGlowClass} ${
                              equipped
                                ? 'border-2 shadow-sm'
                                : 'border border-black/[0.07] dark:border-white/[0.08]'
                            }`}
                          >
                            <div>
                              <div
                                style={{ background: themeItem.bannerGradient }}
                                className="h-18 p-3 flex items-start justify-between text-white gap-2"
                              >
                                <RarityBadge rarity={rarityId} compact />
                                <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[10.5px] font-semibold inline-flex items-center gap-1">
                                  <MaterialFeatureIcon iconKey={themeItem.iconKey} className="w-3.5 h-3.5 shrink-0" />
                                  <span>{themeItem.effectLabel}</span>
                                </span>
                              </div>
                              <div className="p-4 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8]">
                                    {themeItem.name}
                                  </h3>
                                  <span className="font-mono text-xs font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                                    {owned ? 'Куплено' : `${themeItem.tokenPrice} ж.`}
                                  </span>
                                </div>
                                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                                  {themeItem.subtitle}
                                </p>
                              </div>
                            </div>

                            <div className="px-4 pb-4 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setLivePreview({ kind: 'profile-theme', theme: themeItem })
                                }
                                aria-label={`Предпросмотр ${themeItem.name}`}
                                className="min-h-[42px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2F3446] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center justify-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onBuyOrEquipStoreItem?.({
                                    kind: 'profile-theme',
                                    themeId: themeItem.id,
                                    itemId: themeItem.itemId,
                                    name: themeItem.name,
                                    tokenPrice: themeItem.tokenPrice,
                                  })
                                }
                                style={
                                  equipped
                                    ? undefined
                                    : {
                                        backgroundColor: 'var(--m3-accent)',
                                        color: 'var(--m3-on-accent)',
                                      }
                                }
                                className={`flex-1 min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums ${
                                  equipped
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                    : ''
                                }`}
                              >
                                {equipped ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Надето</span>
                                  </>
                                ) : owned ? (
                                  <span>Надеть</span>
                                ) : (
                                  <>
                                    <TokenBrandIcon className="w-3.5 h-3.5" />
                                    <span>{themeItem.tokenPrice} ж.</span>
                                  </>
                                )}
                              </button>
                              {!owned && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openEurCheckout({
                                      kind: 'cosmetic',
                                      title: `Тема «${themeItem.name}»`,
                                      subtitle: themeItem.subtitle,
                                      baseEur: themeItem.eurPrice,
                                      features: [themeItem.subtitle],
                                    })
                                  }
                                  className="min-h-[42px] px-3 rounded-full bg-[#F5F7FC] dark:bg-[#232632] text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums shrink-0"
                                >
                                  {formatConvertedEurPrice(themeItem.eurPrice, region)}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {/* B. Live Animated Backgrounds */}
              {(styleFilter === 'new-year' || styleFilter === 'live-bg') &&
                sortedAnimatedBgs.length > 0 && (
                  <section className="space-y-3">
                    <div className="px-1">
                      <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                        Живые анимированные фоны
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sortedAnimatedBgs.map((bg) => {
                        const owned = ownedSet.has(bg.itemId);
                        const active =
                          owned &&
                          settings?.animatedBgId === bg.id &&
                          settings?.animatedBgScope !== 'off';
                        const rarityId = getAnimatedBgRarity(bg.id, bg.tokenPrice);
                        const rarityMeta = COSMETIC_RARITY_META[rarityId];
                        return (
                          <div
                            key={bg.id}
                            style={active ? { borderColor: bg.previewAccent } : undefined}
                            className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] overflow-hidden flex flex-col justify-between ${rarityMeta.cardGlowClass} ${
                              active
                                ? 'border-2 shadow-sm'
                                : 'border border-black/[0.07] dark:border-white/[0.08]'
                            }`}
                          >
                            <div>
                              <div className="relative h-22 w-full bg-[#0F131F] overflow-hidden p-3 flex items-start justify-between gap-2">
                                <AnimatedBackdrop
                                  id={bg.id}
                                  className="absolute inset-0"
                                  opacity={0.95}
                                />
                                <div className="relative z-10 flex items-center gap-1.5 flex-wrap">
                                  <RarityBadge rarity={rarityId} compact />
                                  <span className="px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-[10px] font-bold text-white">
                                    {bg.badge}
                                  </span>
                                </div>
                                <span className="relative z-10 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm font-mono text-[10.5px] font-bold text-white tabular-nums inline-flex items-center gap-1">
                                  {owned ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-300" />
                                      <span>В коллекции</span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="w-3 h-3 text-amber-300" />
                                      <span>{bg.tokenPrice} ж. / {bg.oretmikPrice} Ор.</span>
                                    </>
                                  )}
                                </span>
                              </div>
                              <div className="p-4 space-y-1">
                                <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8]">
                                  {bg.name}
                                </h3>
                                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                                  {bg.subtitle}
                                </p>
                              </div>
                            </div>

                            <div className="px-4 pb-4 space-y-2">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setLivePreview({ kind: 'animated-bg', bg })}
                                  className="min-h-[40px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center justify-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Обзор</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onBuyOrEquipStoreItem?.({
                                      kind: 'animated-bg',
                                      bgId: bg.id,
                                      itemId: bg.itemId,
                                      name: bg.name,
                                      tokenPrice: bg.tokenPrice,
                                      oretmikPrice: bg.oretmikPrice,
                                      payWith: 'tokens',
                                    })
                                  }
                                  style={
                                    active
                                      ? undefined
                                      : {
                                          backgroundColor: 'var(--m3-accent)',
                                          color: 'var(--m3-on-accent)',
                                        }
                                  }
                                  className={`flex-1 min-h-[40px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums ${
                                    active
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                      : ''
                                  }`}
                                >
                                  {active ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Активен</span>
                                    </>
                                  ) : owned ? (
                                    <span>Включить</span>
                                  ) : (
                                    <>
                                      <TokenBrandIcon className="w-3.5 h-3.5" />
                                      <span>{bg.tokenPrice} ж.</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {!owned && (
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onBuyOrEquipStoreItem?.({
                                        kind: 'animated-bg',
                                        bgId: bg.id,
                                        itemId: bg.itemId,
                                        name: bg.name,
                                        tokenPrice: bg.tokenPrice,
                                        oretmikPrice: bg.oretmikPrice,
                                        payWith: 'oretmiki',
                                      })
                                    }
                                    className="min-h-[36px] px-2.5 rounded-full bg-violet-500/12 hover:bg-violet-500/20 border border-violet-500/25 text-[11px] font-bold text-violet-700 dark:text-violet-300 inline-flex items-center justify-center gap-1 tabular-nums"
                                  >
                                    <OretmikBrandIcon className="w-3.5 h-3.5" />
                                    <span>{bg.oretmikPrice} Ор.</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openEurCheckout({
                                        kind: 'cosmetic',
                                        title: bg.name,
                                        subtitle: bg.subtitle,
                                        baseEur: bg.eurPrice,
                                        features: [bg.subtitle],
                                      })
                                    }
                                    className="min-h-[36px] px-2.5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] border border-black/[0.06] dark:border-white/[0.08] text-[11px] font-bold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center justify-center tabular-nums"
                                  >
                                    {formatConvertedEurPrice(bg.eurPrice, region)}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {/* C. Chat Bubbles & Chat Backgrounds */}
              {styleFilter === 'chats' && (
                <section className="space-y-4">
                  <div className="px-1">
                    <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                      Стиль пузырей сообщений
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedBubbles.map((offer) => {
                      const owned = ownedSet.has(offer.itemId);
                      const active = settings?.bubbleStyle === offer.styleId;
                      const rarityId = getBubbleRarity(offer.styleId, offer.tokenPrice);
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];
                      return (
                        <div
                          key={offer.styleId}
                          style={active ? { borderColor: 'var(--m3-accent)' } : undefined}
                          className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] p-4 flex flex-col justify-between gap-3 ${rarityMeta.cardGlowClass} ${
                            active
                              ? 'border-2 shadow-xs'
                              : 'border border-black/[0.07] dark:border-white/[0.08]'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                <span className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5">
                                  <MaterialFeatureIcon iconKey={offer.iconKey} className="w-4 h-4 shrink-0" />
                                  <span>{offer.name}</span>
                                </span>
                                <RarityBadge rarity={rarityId} compact />
                              </div>
                              <span className="font-mono text-xs font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums shrink-0">
                                {owned ? 'Куплено' : `${offer.tokenPrice} ж.`}
                              </span>
                            </div>

                            <div className="rounded-2xl bg-[#F3F6FC] dark:bg-[#13151D] p-2.5 space-y-1.5 border border-black/[0.04] dark:border-white/[0.06]">
                              <div className="flex justify-end">
                                <span className={`px-3 py-1 text-[11px] font-medium ${offer.swatchClass}`}>
                                  Привет, ORETM!
                                </span>
                              </div>
                              <div className="flex justify-start">
                                <span className="px-3 py-1 rounded-2xl bg-white dark:bg-[#232633] text-[11px] text-[#323746] dark:text-[#D5D9E6] border border-black/[0.05] dark:border-white/[0.08] inline-flex items-center gap-1">
                                  <MessageSquare className="w-3 h-3 opacity-60" />
                                  <span>Готов помочь</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setLivePreview({ kind: 'bubble-style', bubble: offer })
                              }
                              aria-label={`Предпросмотр ${offer.name}`}
                              className="min-h-[40px] px-3 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onBuyOrEquipStoreItem?.({
                                  kind: 'bubble-style',
                                  styleId: offer.styleId,
                                  itemId: offer.itemId,
                                  name: offer.name,
                                  tokenPrice: offer.tokenPrice,
                                })
                              }
                              style={
                                active
                                  ? undefined
                                  : {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                              }
                              className={`flex-1 min-h-[40px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums ${
                                active
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                  : ''
                              }`}
                            >
                              {active ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Применено</span>
                                </>
                              ) : owned ? (
                                <span>Применить</span>
                              ) : (
                                <>
                                  <TokenBrandIcon className="w-3.5 h-3.5" />
                                  <span>{offer.tokenPrice} ж.</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {(styleFilter === 'new-year' || styleFilter === 'chats') &&
                sortedChatBgs.length > 0 && (
                  <section className="space-y-3">
                    <div className="px-1">
                      <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                        Фоны для Чата
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sortedChatBgs.map((bg) => {
                        const owned = ownedSet.has(bg.itemId);
                        const active = settings?.chatBackgroundId === bg.id;
                        const rarityId = getChatBgRarity(bg.id, bg.tokenPrice);
                        const rarityMeta = COSMETIC_RARITY_META[rarityId];
                        return (
                          <div
                            key={bg.id}
                            style={active ? { borderColor: 'var(--m3-accent)' } : undefined}
                            className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] overflow-hidden flex flex-col justify-between ${rarityMeta.cardGlowClass} ${
                              active
                                ? 'border-2 shadow-xs'
                                : 'border border-black/[0.07] dark:border-white/[0.08]'
                            }`}
                          >
                            <div>
                              <div
                                style={{ background: bg.previewGradient }}
                                className="h-18 p-3 flex flex-col justify-between text-white"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <RarityBadge rarity={rarityId} compact />
                                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10.5px] font-mono font-bold tabular-nums">
                                    {owned ? 'В коллекции' : `${bg.tokenPrice} ж.`}
                                  </span>
                                </div>
                                <span className="self-start px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-[11px] font-bold inline-flex items-center gap-1.5">
                                  <MaterialFeatureIcon iconKey={bg.iconKey} className="w-3.5 h-3.5 shrink-0" />
                                  <span>{bg.name}</span>
                                </span>
                              </div>
                              <p className="p-4 pb-2 text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                                {bg.subtitle}
                              </p>
                            </div>
                            <div className="p-4 pt-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onBuyOrEquipStoreItem?.({
                                    kind: 'chat-bg',
                                    bgId: bg.id,
                                    itemId: bg.itemId,
                                    name: bg.name,
                                    tokenPrice: bg.tokenPrice,
                                  })
                                }
                                style={
                                  active
                                    ? undefined
                                    : {
                                        backgroundColor: 'var(--m3-accent)',
                                        color: 'var(--m3-on-accent)',
                                      }
                                }
                                className={`w-full min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums ${
                                  active
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                    : ''
                                }`}
                              >
                                {active ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Активен (Снять)</span>
                                  </>
                                ) : owned ? (
                                  <span>Применить фон</span>
                                ) : (
                                  <>
                                    <TokenBrandIcon className="w-3.5 h-3.5" />
                                    <span>Купить за {bg.tokenPrice} ж.</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {/* D. Ornaments & Frames */}
              {styleFilter === 'decor' && (
                <section className="space-y-3">
                  <div className="px-1">
                    <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                      Украшения профиля
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedOrnaments.map((orn) => {
                      const owned = orn.isCrown
                        ? ownedSet.has(orn.itemId) ||
                          isCrownUnlocked ||
                          isVipActive ||
                          Boolean(winterEventState?.crownUnlocked)
                        : ownedSet.has(orn.itemId);
                      const equipped = orn.isCrown
                        ? Boolean(owned && (extendedProfile?.crownEquipped ?? isVipActive))
                        : extendedProfile?.activeOrnamentId === orn.id;
                      const rarityId = getOrnamentRarity(orn.id, orn.tokenPrice);
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];

                      return (
                        <div
                          key={orn.id}
                          className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3 min-w-0 ${rarityMeta.cardGlowClass}`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span
                              style={{ background: orn.pillGradient }}
                              className="w-13 h-13 rounded-2xl p-2 flex items-center justify-center text-white shadow-xs shrink-0"
                            >
                              {orn.isCrown ? (
                                <CrownBrandIcon className="w-full h-full object-contain" />
                              ) : (
                                <MaterialFeatureIcon iconKey={orn.iconKey} className="w-7 h-7" />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1">
                                <RarityBadge rarity={rarityId} compact />
                              </div>
                              <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] break-words">
                                {orn.name}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words mt-0.5">
                                {orn.subtitle}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setLivePreview({ kind: 'ornament', orn })}
                              aria-label={`Предпросмотр ${orn.name}`}
                              className="min-h-[40px] px-3 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onBuyOrEquipStoreItem?.({
                                  kind: 'ornament',
                                  ornamentId: orn.id,
                                  itemId: orn.itemId,
                                  name: orn.name,
                                  tokenPrice: orn.tokenPrice,
                                  isCrown: orn.isCrown,
                                })
                              }
                              style={
                                equipped
                                  ? undefined
                                  : {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                              }
                              className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 tabular-nums ${
                                equipped
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                  : ''
                              }`}
                            >
                              {equipped ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Надето</span>
                                </>
                              ) : owned ? (
                                <span>Надеть</span>
                              ) : (
                                <>
                                  <TokenBrandIcon className="w-3.5 h-3.5" />
                                  <span>{orn.tokenPrice} ж.</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {(styleFilter === 'new-year' || styleFilter === 'decor') &&
                sortedFrames.length > 0 && (
                  <section className="space-y-3">
                    <div className="px-1">
                      <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                        Рамки для аватара
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sortedFrames.map((frame) => {
                        const priceMeta =
                          STORE_FRAME_PRICES.find((p) => p.frameId === frame.id) ??
                          STORE_FRAME_PRICES[0];
                        const owned =
                          ownedSet.has(priceMeta.itemId) ||
                          Boolean(winterEventState?.unlockedFrames.includes(frame.id)) ||
                          isVipActive;
                        const equipped = activeAvatarFrameId === frame.id;
                        const rarityId = getFrameRarity(frame.id, frame.rarity);
                        const rarityMeta = COSMETIC_RARITY_META[rarityId];

                        return (
                          <div
                            key={frame.id}
                            className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3 min-w-0 ${rarityMeta.cardGlowClass}`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <span
                                style={{
                                  background: frame.ringGradient,
                                  boxShadow: `0 0 12px ${frame.glowColor}`,
                                }}
                                className="w-12 h-12 rounded-full p-[3px] flex items-center justify-center shrink-0"
                              >
                                <span className="w-full h-full rounded-full bg-white dark:bg-[#1A1C24] flex items-center justify-center">
                                  <FrameBrandIcon className="w-6 h-6 object-contain" />
                                </span>
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="mb-1">
                                  <RarityBadge rarity={rarityId} compact />
                                </div>
                                <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] break-words inline-flex items-center gap-1.5">
                                  <MaterialFeatureIcon iconKey={frame.iconKey} className="w-4 h-4 shrink-0" />
                                  <span>{frame.name}</span>
                                </div>
                                <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words">
                                  {frame.description}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setLivePreview({
                                    kind: 'frame',
                                    frame,
                                    itemId: priceMeta.itemId,
                                    tokenPrice: priceMeta.tokenPrice,
                                  })
                                }
                                aria-label={`Предпросмотр ${frame.name}`}
                                className="min-h-[40px] px-3 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onBuyOrEquipStoreItem?.({
                                    kind: 'frame',
                                    frameId: frame.id,
                                    itemId: priceMeta.itemId,
                                    name: frame.name,
                                    tokenPrice: priceMeta.tokenPrice,
                                  })
                                }
                                style={
                                  equipped
                                    ? undefined
                                    : {
                                        backgroundColor: 'var(--m3-accent-container)',
                                        color: 'var(--m3-on-accent-container)',
                                      }
                                }
                                className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 tabular-nums ${
                                  equipped
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                    : ''
                                }`}
                              >
                                {equipped ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Надето</span>
                                  </>
                                ) : owned ? (
                                  <span>Надеть</span>
                                ) : (
                                  <>
                                    <TokenBrandIcon className="w-3.5 h-3.5" />
                                    <span>{priceMeta.tokenPrice} ж.</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

              {/* E. Nickname Colors */}
              {styleFilter === 'nicknames' && (
                <section className="space-y-3">
                  <div className="px-1">
                    <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                      Цвета никнейма
                    </h2>
                  </div>

                  <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-2.5">
                    <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8]">
                      Базовые цвета (Бесплатно)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {STORE_NICKNAME_COLORS.filter((c) => c.kind === 'solid').map((col) => {
                        const active =
                          (extendedProfile?.nicknameColorId || 'default') === col.id;
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() =>
                              onBuyOrEquipStoreItem?.({
                                kind: 'nickname-color',
                                colorId: col.id,
                                itemId: col.itemId,
                                name: col.name,
                                tokenPrice: 0,
                              })
                            }
                            className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-2 ${
                              active
                                ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8]'
                                : 'border-black/[0.07] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6]'
                            }`}
                          >
                            <span
                              style={{ background: col.swatchBackground }}
                              className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                            />
                            <span>{col.name}</span>
                            {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedGradientNicks.map((col) => {
                      const owned = ownedSet.has(col.itemId);
                      const equipped = extendedProfile?.nicknameColorId === col.id;
                      const rarityId = getNicknameColorRarity(col.id, col.tokenPrice);
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];
                      const sampleProps = getNicknameRenderProps(
                        col.id,
                        'font-display text-base font-extrabold break-words'
                      );
                      return (
                        <div
                          key={col.id}
                          className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3 min-w-0 ${rarityMeta.cardGlowClass}`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span
                              style={{ background: col.swatchBackground }}
                              className="w-12 h-12 rounded-2xl p-2 flex items-center justify-center text-white shrink-0"
                            >
                              <MaterialFeatureIcon iconKey={col.iconKey} className="w-6 h-6" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1">
                                <RarityBadge rarity={rarityId} compact />
                              </div>
                              <div className={sampleProps.className} style={sampleProps.style}>
                                {previewUserName}
                              </div>
                              <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                                {col.name}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onBuyOrEquipStoreItem?.({
                                  kind: 'nickname-color',
                                  colorId: col.id,
                                  itemId: col.itemId,
                                  name: `Цвет ника «${col.name}»`,
                                  tokenPrice: col.tokenPrice,
                                })
                              }
                              style={
                                equipped
                                  ? undefined
                                  : {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                              }
                              className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 tabular-nums ${
                                equipped
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                  : ''
                              }`}
                            >
                              {equipped ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Надето</span>
                                </>
                              ) : owned ? (
                                <span>Надеть</span>
                              ) : (
                                <>
                                  <TokenBrandIcon className="w-3.5 h-3.5" />
                                  <span>{col.tokenPrice} ж.</span>
                                </>
                              )}
                            </button>
                            {!owned && (
                              <button
                                type="button"
                                onClick={() =>
                                  openEurCheckout({
                                    kind: 'cosmetic',
                                    title: `Цвет ника «${col.name}»`,
                                    subtitle: 'Переливающийся градиент имени',
                                    baseEur: col.eurPrice,
                                    features: ['Анимированный градиент в профиле и меню'],
                                  })
                                }
                                className="min-h-[40px] px-3 rounded-full bg-[#F5F7FC] dark:bg-[#232632] text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums"
                              >
                                {formatConvertedEurPrice(col.eurPrice, region)}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* F. Titles */}
              {styleFilter === 'titles' && (
                <section className="space-y-3">
                  <div className="px-1">
                    <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                      Титулы профиля
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedTitles.map((item) => {
                      const owned =
                        ownedSet.has(item.itemId) ||
                        Boolean(fortuneWheelState?.unlockedTitles.includes(item.titleValue));
                      const equipped = fortuneWheelState?.activeTitle === item.titleValue;
                      const rarityId = getTitleRarity(item.titleValue, item.tokenPrice);
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];

                      return (
                        <div
                          key={item.id}
                          className={`rounded-[24px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 flex items-center justify-between gap-3 min-w-0 ${rarityMeta.cardGlowClass}`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-white/10 p-2 flex items-center justify-center shrink-0">
                              <TitleBrandIcon className="w-full h-full object-contain rounded-lg" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1">
                                <RarityBadge rarity={rarityId} compact />
                              </div>
                              <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] break-words">
                                {item.titleValue}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words mt-0.5">
                                {item.subtitle}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setLivePreview({ kind: 'title', title: item })}
                              aria-label={`Предпросмотр ${item.titleValue}`}
                              className="min-h-[40px] px-3 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onBuyOrEquipStoreItem?.({
                                  kind: 'title',
                                  titleValue: item.titleValue,
                                  itemId: item.itemId,
                                  name: item.titleValue,
                                  tokenPrice: item.tokenPrice,
                                })
                              }
                              style={
                                equipped
                                  ? undefined
                                  : {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                              }
                              className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 tabular-nums ${
                                equipped
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                  : ''
                              }`}
                            >
                              {equipped ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Надето</span>
                                </>
                              ) : owned ? (
                                <span>Надеть</span>
                              ) : (
                                <>
                                  <TokenBrandIcon className="w-3.5 h-3.5" />
                                  <span>{item.tokenPrice} ж.</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {sortedTitles.length === 0 && (
                    <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-6 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      В этой категории нет предметов выбранной редкости.
                    </div>
                  )}
                </section>
              )}

              {rarityFilter !== 'all' &&
                ((styleFilter === 'themes' && sortedThemes.length === 0) ||
                  (styleFilter === 'live-bg' && sortedAnimatedBgs.length === 0) ||
                  (styleFilter === 'chats' &&
                    sortedBubbles.length === 0 &&
                    sortedChatBgs.length === 0) ||
                  (styleFilter === 'decor' &&
                    sortedOrnaments.length === 0 &&
                    sortedFrames.length === 0) ||
                  (styleFilter === 'nicknames' && sortedGradientNicks.length === 0)) && (
                  <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-6 text-center space-y-2">
                    <div className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                      В этой вкладке нет предметов редкости «{COSMETIC_RARITY_META[rarityFilter].label}».
                    </div>
                    <button
                      type="button"
                      onClick={() => setRarityFilter('all')}
                      className="min-h-[34px] px-4 rounded-full bg-[#EEF2FA] dark:bg-[#232632] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                    >
                      Показать все редкости
                    </button>
                  </div>
                )}
            </div>
          )}

          {/* ================================================================
              7. ПОДПИСКИ, КОШЕЛЁК, ЧЕКИ И ПРОМОКОДЫ
             ================================================================ */}
          {activeDept === 'billing' && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    playAppSound('tab');
                    setWalletSubTab('plans');
                    onTabChange?.('plans');
                  }}
                  style={
                    walletSubTab === 'plans'
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`min-h-[42px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-2 ${
                    walletSubTab === 'plans'
                      ? ''
                      : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                  }`}
                >
                  <PlansBrandIcon className="w-4 h-4" />
                  <span>Планы и Подписки</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playAppSound('tab');
                    setWalletSubTab('history');
                    onTabChange?.('receipts');
                  }}
                  style={
                    walletSubTab === 'history'
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`min-h-[42px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-2 ${
                    walletSubTab === 'history'
                      ? ''
                      : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                  }`}
                >
                  <Receipt className="w-4 h-4" />
                  <span>Кошелёк и Чеки ({tokenEconomy.transactions.length})</span>
                </button>

                {socialCredit && onRedeemPromocode && (
                  <button
                    type="button"
                    onClick={() => {
                      playAppSound('tab');
                      setWalletSubTab('promocodes');
                      onTabChange?.('promocodes');
                    }}
                    style={
                      walletSubTab === 'promocodes'
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                            borderColor: 'var(--m3-accent)',
                          }
                        : undefined
                    }
                    className={`min-h-[42px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-2 ${
                      walletSubTab === 'promocodes'
                        ? ''
                        : 'bg-white dark:bg-[#1A1C24] border-black/[0.07] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                    }`}
                  >
                    <Tag className="w-4 h-4" />
                    <span>Промокоды</span>
                  </button>
                )}
              </div>

              {walletSubTab === 'plans' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const isActive = tokenEconomy.subscriptionTier === plan.id;
                    const formattedPrice = formatConvertedEurPrice(
                      plan.baseEurMonthly,
                      region
                    );

                    return (
                      <div
                        key={plan.id}
                        style={
                          plan.highlighted || isActive
                            ? { borderColor: 'var(--m3-accent)' }
                            : undefined
                        }
                        className={`m3-airy-card m3-shell-card rounded-[26px] bg-white dark:bg-[#1A1C24] p-5 flex flex-col justify-between space-y-4 ${
                          plan.highlighted || isActive
                            ? 'border-2 shadow-sm'
                            : 'border border-black/[0.07] dark:border-white/[0.08]'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h2 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8] break-words leading-snug">
                                  {plan.name}
                                </h2>
                                {plan.vipBadge && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7E7B4] text-[#5C4100] inline-flex items-center gap-1">
                                    <VipBrandIcon className="w-3.5 h-3.5" />
                                    <span>VIP</span>
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                                {plan.dailyGiftAfterPromo}
                              </p>
                            </div>
                            <span
                              style={
                                isActive || plan.highlighted
                                  ? {
                                      backgroundColor: 'var(--m3-accent-container)',
                                      color: 'var(--m3-on-accent-container)',
                                    }
                                  : undefined
                              }
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                                isActive || plan.highlighted
                                  ? ''
                                  : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#323746] dark:text-[#D5D9E6]'
                              }`}
                            >
                              {isActive ? 'Текущий' : plan.badge}
                            </span>
                          </div>

                          <div className="font-display text-2xl font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                            {formattedPrice}{' '}
                            <span className="text-xs font-normal text-[#5A5F72] dark:text-[#9FA4B5]">
                              / мес
                            </span>
                          </div>

                          <ul className="space-y-2 text-[13px] text-[#323746] dark:text-[#D5D9E6]">
                            {plan.features.map((feat) => (
                              <li key={feat} className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0 mt-0.5">
                                  <Check className="w-3 h-3" style={{ color: 'var(--m3-accent)' }} />
                                </span>
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {plan.id === 'basic' || isActive ? (
                          <button
                            type="button"
                            disabled
                            className="w-full min-h-[44px] rounded-full bg-[#EEF2FA] dark:bg-[#232632] text-sm font-medium text-[#5A5F72] dark:text-[#9FA4B5] cursor-default"
                          >
                            {isActive ? 'Активный тариф' : 'Базовый тариф'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openEurCheckout({ kind: 'plan', tierId: plan.id })}
                            style={{
                              backgroundColor: plan.highlighted
                                ? 'var(--m3-accent)'
                                : 'var(--m3-accent-container)',
                              color: plan.highlighted
                                ? 'var(--m3-on-accent)'
                                : 'var(--m3-on-accent-container)',
                            }}
                            className="w-full min-h-[44px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] shadow-xs"
                          >
                            <Star className="w-4 h-4 shrink-0" />
                            <span>Выбрать {plan.name}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {walletSubTab === 'history' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-1">
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">Жетоны</div>
                      <div className="font-mono text-xl font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums flex items-center gap-1.5">
                        <TokenBrandIcon className="w-5 h-5" />
                        <span>{tokenEconomy.balance}</span>
                      </div>
                    </div>
                    <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-sky-500/25 p-4 space-y-1">
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">Оретмики</div>
                      <div className="font-mono text-xl font-bold text-sky-600 dark:text-sky-300 tabular-nums flex items-center gap-1.5">
                        <OretmikBrandIcon className="w-5 h-5" />
                        <span>{tokenEconomy.oretmiki ?? 0}</span>
                      </div>
                    </div>
                    <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-1">
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">Кредит</div>
                      <div className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {socialCredit?.score ?? 100}
                      </div>
                    </div>
                    <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-1">
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">Стили</div>
                      <div className="font-mono text-xl font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                        {tokenEconomy.ownedItemIds?.length ?? 0}
                      </div>
                    </div>
                  </div>

                  {tokenEconomy.transactions.length === 0 ? (
                    <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-8 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      История операций пока пуста.
                    </div>
                  ) : (
                    <div className="rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06] shadow-xs">
                      {tokenEconomy.transactions.map((tx) => {
                        const isOretmikOnly =
                          tx.deltaTokens === 0 &&
                          typeof tx.deltaOretmiki === 'number' &&
                          tx.deltaOretmiki !== 0;
                        const mainDelta = isOretmikOnly ? tx.deltaOretmiki ?? 0 : tx.deltaTokens;
                        const isPositive = mainDelta >= 0;
                        const deltaUnit = isOretmikOnly ? 'Ор.' : 'ж.';
                        return (
                          <button
                            key={tx.id}
                            type="button"
                            onClick={() => setSelectedReceipt(tx)}
                            className="w-full px-4 py-3.5 min-h-[64px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#212431] transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                                  tx.type === 'spend' ||
                                  tx.type === 'oretmik_spend' ||
                                  tx.type === 'chest' ||
                                  tx.type === 'store_item'
                                    ? 'bg-[#EEF2FA] dark:bg-[#252836] text-[#323746] dark:text-[#D5D9E6]'
                                    : isOretmikOnly ||
                                      tx.type === 'oretmik_exchange' ||
                                      tx.type === 'oretmik_pack'
                                    ? 'bg-sky-500/12 text-sky-600 dark:text-sky-300'
                                    : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                {tx.type === 'refund' ? (
                                  <RotateCw className="w-4 h-4" />
                                ) : tx.type === 'subscription' ? (
                                  <VipBrandIcon className="w-5 h-5" />
                                ) : tx.type === 'chest' ? (
                                  <Package className="w-4 h-4" />
                                ) : tx.type === 'store_item' ? (
                                  <StoreBrandIcon className="w-5 h-5" />
                                ) : isOretmikOnly ||
                                  tx.type === 'oretmik_exchange' ||
                                  tx.type === 'oretmik_pack' ? (
                                  <OretmikBrandIcon className="w-5 h-5" />
                                ) : tx.type === 'spend' ? (
                                  <Sparkles className="w-4 h-4" />
                                ) : (
                                  <TokenBrandIcon className="w-5 h-5" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                                    {tx.title}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-[10px] font-mono text-[#5A5F72] dark:text-[#9FA4B5]">
                                    #{tx.receiptNumber}
                                  </span>
                                </div>
                                <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                                  {new Date(tx.createdAt).toLocaleString('ru-RU', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}{' '}
                                  · {tx.subtitle}
                                </div>
                              </div>
                            </div>

                            <div className="text-end shrink-0">
                              <div
                                className={`font-mono text-sm font-bold tabular-nums ${
                                  isOretmikOnly
                                    ? isPositive
                                      ? 'text-sky-600 dark:text-sky-300'
                                      : 'text-[#111318] dark:text-[#F0F2F8]'
                                    : isPositive
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-[#111318] dark:text-[#F0F2F8]'
                                }`}
                              >
                                {isPositive ? `+${mainDelta}` : mainDelta} {deltaUnit}
                                {!isOretmikOnly &&
                                  typeof tx.deltaOretmiki === 'number' &&
                                  tx.deltaOretmiki !== 0 && (
                                    <span className="ml-1 text-sky-600 dark:text-sky-300">
                                      {tx.deltaOretmiki > 0
                                        ? `+${tx.deltaOretmiki}`
                                        : tx.deltaOretmiki}{' '}
                                      Ор.
                                    </span>
                                  )}
                              </div>
                              <div className="text-[10.5px] font-medium text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                                {isOretmikOnly && typeof tx.oretmikiAfter === 'number'
                                  ? `Чек · ${tx.oretmikiAfter} Ор.`
                                  : `Чек · ${tx.balanceAfter} ж.`}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {walletSubTab === 'promocodes' && socialCredit && onRedeemPromocode && (
                <PromocodeRedeemPanel
                  socialCredit={socialCredit}
                  tokenBalance={tokenEconomy.balance}
                  isKebabThemeActive={isKebabThemeActive}
                  onRedeemCode={onRedeemPromocode}
                  onToggleKebabTheme={onToggleKebabTheme}
                />
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ================================================================
          MODAL 1: UNIFIED 1-CLICK LIVE COSMETICS PREVIEW
         ================================================================ */}
      <AnimatePresence>
        {livePreview && (() => {
          const activeUserTheme = getStoreProfileTheme(
            extendedProfile?.activeProfileThemeId
          );
          const previewThemeMeta =
            livePreview.kind === 'profile-theme' ? livePreview.theme : activeUserTheme;
          const previewAccent =
            livePreview.kind === 'profile-theme'
              ? livePreview.theme.accentColor
              : livePreview.kind === 'animated-bg'
              ? livePreview.bg.previewAccent
              : previewThemeMeta?.accentColor ?? 'var(--m3-accent)';
          const previewBgId: AnimatedBgId | null =
            livePreview.kind === 'animated-bg'
              ? livePreview.bg.id
              : settings?.animatedBgScope && settings.animatedBgScope !== 'off'
              ? settings.animatedBgId
              : null;
          const previewFrameId =
            livePreview.kind === 'frame' ? livePreview.frame.id : activeAvatarFrameId;
          const previewOrnId =
            livePreview.kind === 'ornament' && !livePreview.orn.isCrown
              ? livePreview.orn.id
              : extendedProfile?.activeOrnamentId;
          const showCrownInPreview =
            livePreview.kind === 'ornament' && livePreview.orn.isCrown
              ? true
              : previewCrownVisible;
          const previewTitleLabel =
            livePreview.kind === 'title'
              ? livePreview.title.titleValue
              : fortuneWheelState?.activeTitle;
          const previewBubbleSwatch =
            livePreview.kind === 'bubble-style'
              ? livePreview.bubble.swatchClass
              : STORE_BUBBLE_OFFERS.find((b) => b.styleId === settings?.bubbleStyle)
                  ?.swatchClass ?? 'bg-[var(--m3-accent)] text-white rounded-2xl';

          const previewItemName =
            livePreview.kind === 'profile-theme'
              ? livePreview.theme.name
              : livePreview.kind === 'animated-bg'
              ? livePreview.bg.name
              : livePreview.kind === 'bubble-style'
              ? livePreview.bubble.name
              : livePreview.kind === 'ornament'
              ? livePreview.orn.name
              : livePreview.kind === 'frame'
              ? livePreview.frame.name
              : livePreview.title.titleValue;

          const previewOwned =
            livePreview.kind === 'profile-theme'
              ? ownedSet.has(livePreview.theme.itemId)
              : livePreview.kind === 'animated-bg'
              ? ownedSet.has(livePreview.bg.itemId)
              : livePreview.kind === 'bubble-style'
              ? ownedSet.has(livePreview.bubble.itemId)
              : livePreview.kind === 'ornament'
              ? livePreview.orn.isCrown
                ? ownedSet.has(livePreview.orn.itemId) ||
                  isCrownUnlocked ||
                  isVipActive ||
                  Boolean(winterEventState?.crownUnlocked)
                : ownedSet.has(livePreview.orn.itemId)
              : livePreview.kind === 'frame'
              ? ownedSet.has(livePreview.itemId) ||
                Boolean(winterEventState?.unlockedFrames.includes(livePreview.frame.id)) ||
                isVipActive
              : ownedSet.has(livePreview.title.itemId) ||
                Boolean(
                  fortuneWheelState?.unlockedTitles.includes(livePreview.title.titleValue)
                );

          const previewPrice =
            livePreview.kind === 'profile-theme'
              ? livePreview.theme.tokenPrice
              : livePreview.kind === 'animated-bg'
              ? livePreview.bg.tokenPrice
              : livePreview.kind === 'bubble-style'
              ? livePreview.bubble.tokenPrice
              : livePreview.kind === 'ornament'
              ? livePreview.orn.tokenPrice
              : livePreview.kind === 'frame'
              ? livePreview.tokenPrice
              : livePreview.title.tokenPrice;

          const handleApplyPreviewItem = () => {
            const target = livePreview;
            setLivePreview(null);
            if (target.kind === 'profile-theme') {
              onBuyOrEquipStoreItem?.({
                kind: 'profile-theme',
                themeId: target.theme.id,
                itemId: target.theme.itemId,
                name: target.theme.name,
                tokenPrice: target.theme.tokenPrice,
              });
            } else if (target.kind === 'animated-bg') {
              onBuyOrEquipStoreItem?.({
                kind: 'animated-bg',
                bgId: target.bg.id,
                itemId: target.bg.itemId,
                name: target.bg.name,
                tokenPrice: target.bg.tokenPrice,
                oretmikPrice: target.bg.oretmikPrice,
                payWith: 'tokens',
              });
            } else if (target.kind === 'bubble-style') {
              onBuyOrEquipStoreItem?.({
                kind: 'bubble-style',
                styleId: target.bubble.styleId,
                itemId: target.bubble.itemId,
                name: target.bubble.name,
                tokenPrice: target.bubble.tokenPrice,
              });
            } else if (target.kind === 'ornament') {
              onBuyOrEquipStoreItem?.({
                kind: 'ornament',
                ornamentId: target.orn.id,
                itemId: target.orn.itemId,
                name: target.orn.name,
                tokenPrice: target.orn.tokenPrice,
                isCrown: target.orn.isCrown,
              });
            } else if (target.kind === 'frame') {
              onBuyOrEquipStoreItem?.({
                kind: 'frame',
                frameId: target.frame.id,
                itemId: target.itemId,
                name: target.frame.name,
                tokenPrice: target.tokenPrice,
              });
            } else {
              onBuyOrEquipStoreItem?.({
                kind: 'title',
                titleValue: target.title.titleValue,
                itemId: target.title.itemId,
                name: target.title.titleValue,
                tokenPrice: target.title.tokenPrice,
              });
            }
          };

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLivePreview(null)}
              className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label={`Живой предпросмотр ${previewItemName}`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 14 }}
                onClick={(e) => e.stopPropagation()}
                style={{ borderColor: previewAccent }}
                className="relative w-full max-w-md rounded-[30px] m3-glass-surface bg-white/95 dark:bg-[#161925]/95 border-2 overflow-hidden shadow-2xl"
              >
                {previewBgId && (
                  <AnimatedBackdrop id={previewBgId} className="absolute inset-0 z-0" opacity={0.75} />
                )}

                <div
                  style={{
                    background:
                      previewThemeMeta?.bannerGradient ??
                      'linear-gradient(125deg, #0F172A 0%, #1E293B 50%, #312E81 100%)',
                  }}
                  className="relative z-10 h-28 p-4 flex items-start justify-between text-white"
                >
                  <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-bold inline-flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-[230px]">
                      Живой пример · {previewItemName}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setLivePreview(null)}
                    aria-label="Закрыть предпросмотр"
                    className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-5 pb-5 -mt-10 relative z-10 space-y-4">
                  <div className="flex items-end justify-between gap-3">
                    <div className="rounded-full p-1 bg-white dark:bg-[#161925] shadow-md">
                      <UserAvatarDisplay
                        name={previewUserName}
                        avatarUrl={previewAvatarUrl}
                        presetAvatarId={extendedProfile?.presetAvatarId}
                        frameId={previewFrameId}
                        ornamentId={previewOrnId}
                        showCrown={showCrownInPreview}
                        crownSizeClass="w-10 h-10 -top-5"
                        sizeClass="w-20 h-20 text-2xl"
                        iconSizeClass="w-8 h-8"
                      />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F5FC]/90 dark:bg-[#232632]/90 backdrop-blur-md text-[11px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      Предпросмотр
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className={previewNicknameRender.className} style={previewNicknameRender.style}>
                      {previewUserName}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        style={{ backgroundColor: previewAccent }}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                      >
                        {activePlan.name}
                      </span>
                      {previewTitleLabel && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/18 border border-amber-500/40 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                          {previewTitleLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F3F6FC]/85 dark:bg-[#0E111B]/80 backdrop-blur-md p-3 space-y-2 border border-black/[0.06] dark:border-white/[0.08]">
                    <div className="flex justify-end">
                      <span className={`px-3 py-1.5 text-[11.5px] font-medium ${previewBubbleSwatch}`}>
                        Как смотрится новый стиль?
                      </span>
                    </div>
                    <div className="flex justify-start">
                      <span className="px-3 py-1.5 rounded-2xl bg-white/90 dark:bg-[#232633]/90 text-[11.5px] text-[#323746] dark:text-[#D5D9E6] border border-black/[0.05] dark:border-white/[0.08]">
                        ORETM AI: чистое искусство Material You и Liquid Glass.
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setLivePreview(null)}
                        className="min-h-[44px] px-4 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                      >
                        Закрыть
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyPreviewItem}
                        style={{
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }}
                        className="flex-1 min-h-[44px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.97]"
                      >
                        {previewOwned ? (
                          <span>Применить на профиль</span>
                        ) : (
                          <>
                            <TokenBrandIcon className="w-4 h-4" />
                            <span>Купить ({previewPrice} ж.)</span>
                          </>
                        )}
                      </button>
                    </div>
                    {!previewOwned && livePreview.kind === 'animated-bg' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const targetBg = livePreview.bg;
                            setLivePreview(null);
                            onBuyOrEquipStoreItem?.({
                              kind: 'animated-bg',
                              bgId: targetBg.id,
                              itemId: targetBg.itemId,
                              name: targetBg.name,
                              tokenPrice: targetBg.tokenPrice,
                              oretmikPrice: targetBg.oretmikPrice,
                              payWith: 'oretmiki',
                            });
                          }}
                          className="min-h-[38px] px-3 rounded-full bg-violet-500/12 border border-violet-500/25 text-xs font-bold text-violet-700 dark:text-violet-300 inline-flex items-center justify-center gap-1.5"
                        >
                          <OretmikBrandIcon className="w-3.5 h-3.5" />
                          <span>За {livePreview.bg.oretmikPrice} Ор.</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const targetBg = livePreview.bg;
                            setLivePreview(null);
                            openEurCheckout({
                              kind: 'cosmetic',
                              title: targetBg.name,
                              subtitle: targetBg.subtitle,
                              baseEur: targetBg.eurPrice,
                              features: [targetBg.subtitle],
                            });
                          }}
                          className="min-h-[38px] px-3 rounded-full bg-[#EEF2FA] dark:bg-[#252836] border border-black/[0.07] dark:border-white/[0.08] text-xs font-bold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center justify-center"
                        >
                          {formatConvertedEurPrice(livePreview.bg.eurPrice, region)}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* MODAL 2: PRANK -9999€ WARNING */}
      <AnimatePresence>
        {isPrankModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsPrankModalOpen(false)}
            className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Предупреждение ORETM AI"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1C1E28] border-2 border-rose-500/45 p-5 sm:p-6 shadow-2xl text-center space-y-4"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                  {STORE_PRANK_OFFER.warningTitle}
                </div>
                <h3 className="font-display text-lg font-bold text-[#111318] dark:text-[#F0F2F8] leading-snug">
                  {STORE_PRANK_OFFER.warningText}
                </h3>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  Ваш баланс и Социальный Кредит в полной безопасности — покупка отменена.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPrankModalOpen(false)}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[44px] rounded-full text-sm font-semibold active:scale-[0.97]"
              >
                Ладно, понял
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL 3: OFFICIAL ZIORDR STUDIO RECEIPT */}
      <AnimatePresence>
        {selectedReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReceipt(null)}
            className="fixed inset-0 z-[75] bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Чек ${selectedReceipt.receiptNumber}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 12 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ZiordrLogo size={42} />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5F72] dark:text-[#9FA4B5]">
                      Электронный чек магазина
                    </div>
                    <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] truncate font-mono">
                      #{selectedReceipt.receiptNumber}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  aria-label="Закрыть чек"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#222531] border border-dashed border-black/[0.14] dark:border-white/[0.16] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Операция</span>
                  <span className="font-semibold text-[#111318] dark:text-[#F0F2F8] text-end">
                    {selectedReceipt.title}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Дата и время</span>
                  <span className="font-mono text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                    {new Date(selectedReceipt.createdAt).toLocaleString('ru-RU')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Тариф</span>
                  <span className="font-medium text-[#111318] dark:text-[#F0F2F8]">
                    {selectedReceipt.planName || activePlan.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Регион / Валюта</span>
                  <span className="font-medium text-[#111318] dark:text-[#F0F2F8]">
                    {region.countryRu} ({region.currencyCode})
                  </span>
                </div>
                <div className="h-px bg-black/[0.07] dark:bg-white/[0.08] my-1" />
                {(selectedReceipt.deltaTokens !== 0 ||
                  typeof selectedReceipt.deltaOretmiki !== 'number') && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Жетоны</span>
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          selectedReceipt.deltaTokens >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#111318] dark:text-[#F0F2F8]'
                        }`}
                      >
                        {selectedReceipt.deltaTokens >= 0
                          ? `+${selectedReceipt.deltaTokens}`
                          : selectedReceipt.deltaTokens}{' '}
                        ж.
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Остаток жетонов</span>
                      <span className="font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                        {selectedReceipt.balanceAfter} ж.
                      </span>
                    </div>
                  </>
                )}
                {typeof selectedReceipt.deltaOretmiki === 'number' &&
                  selectedReceipt.deltaOretmiki !== 0 && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Оретмики</span>
                        <span
                          className={`font-mono text-sm font-bold tabular-nums ${
                            selectedReceipt.deltaOretmiki >= 0
                              ? 'text-sky-600 dark:text-sky-300'
                              : 'text-[#111318] dark:text-[#F0F2F8]'
                          }`}
                        >
                          {selectedReceipt.deltaOretmiki >= 0
                            ? `+${selectedReceipt.deltaOretmiki}`
                            : selectedReceipt.deltaOretmiki}{' '}
                          Ор.
                        </span>
                      </div>
                      {typeof selectedReceipt.oretmikiAfter === 'number' && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#5A5F72] dark:text-[#9FA4B5]">
                            Остаток Оретмиков
                          </span>
                          <span className="font-mono font-semibold text-sky-600 dark:text-sky-300 tabular-nums">
                            {selectedReceipt.oretmikiAfter} Ор.
                          </span>
                        </div>
                      )}
                    </>
                  )}
                {selectedReceipt.amountLabel && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Стоимость</span>
                    <span className="font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      {selectedReceipt.amountLabel}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#EEF3FC] dark:bg-[#232734] border border-black/[0.06] dark:border-white/[0.08] px-4 py-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Подтверждено · ZIORDR Studio</span>
                  </div>
                  <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    {selectedReceipt.subtitle}
                  </div>
                </div>

                <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-[var(--m3-accent)]/65 flex items-center justify-center shrink-0 rotate-[-8deg] bg-white/70 dark:bg-[#171922]/80">
                  <div className="w-12 h-12 rounded-full border border-[var(--m3-accent)]/40 flex flex-col items-center justify-center">
                    <ZiordrLogo size={24} className="rounded-lg" />
                    <span className="text-[7px] font-bold tracking-wider uppercase mt-0.5 text-[#111318] dark:text-[#F0F2F8]">
                      ZIORDR
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[44px] rounded-full text-sm font-semibold active:scale-[0.98] m3-transition"
              >
                Готово
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <RegionCurrencyModal
        isOpen={isRegionOpen}
        onClose={() => setIsRegionOpen(false)}
        selectedRegionId={tokenEconomy.regionId}
        onSelectRegion={onSelectRegion}
      />
    </div>
  );
}

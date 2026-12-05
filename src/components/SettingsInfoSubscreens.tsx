import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Brain,
  Calendar,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  EyeOff,
  FileJson,
  FileText,
  Gauge,
  Globe,
  Headphones,
  HeartHandshake,
  Lock,
  MapPin,
  Megaphone,
  Newspaper,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  StickyNote,
  Tag,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import { getSettingsI18n } from '../i18n/settingsTranslations';
import type { AppSettings } from '../types/chat';
import { OretmLogo } from './OretmLogo';
import { AnthropicBrandIcon, TurkeyCrescentIcon } from './BrandIcons';
import { TelegramIcon, ZiordrLogo } from './ZiordrLogo';

export type InfoSubscreenId =
  | 'news'
  | 'whats-new'
  | 'chat-privacy'
  | 'data-access'
  | 'personalized-ads'
  | 'privacy-policy'
  | 'about';

interface SettingsInfoSubscreensProps {
  subscreen: InfoSubscreenId;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onExportJson: () => void;
  onDeleteAllData: () => void;
  onOpenCustomize: () => void;
  onOpenMemoryImport?: () => void;
  onOpenPrivacyCenter?: () => void;
  onOpenSupport?: () => void;
  onTriggerAtaturkEasterEgg?: () => void;
  onCloseSettings: () => void;
}

const RYZHIK_IMAGE_SRC = '/assets/aistudio/IMG_20260630_135915_066_b39c3d70.jpg';
const MORITZ_IMAGE_SRC = '/assets/aistudio/IMG_20260612_203346_e65befad.jpg';

const FEATURE_ICONS = {
  'media-studio': Wand2,
  'code-studio': Code2,
  notes: StickyNote,
  search: Globe,
  limits: Gauge,
} as const;

function InfoToggle({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className="relative min-h-[44px] min-w-[48px] flex items-center justify-center shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
    >
      <span
        dir="ltr"
        style={checked ? { backgroundColor: 'var(--m3-accent)' } : undefined}
        className={`relative w-12 h-7 rounded-full flex items-center transition-colors duration-200 ${
          checked ? '' : 'bg-[#D3D8E4] dark:bg-[#353947]'
        }`}
      >
        <span
          style={checked ? { backgroundColor: 'var(--m3-on-accent)' } : undefined}
          className={`block w-5 h-5 rounded-full shadow transition-transform duration-200 ${
            checked
              ? 'translate-x-6'
              : 'translate-x-1 bg-white dark:bg-[#121318]'
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsInfoSubscreens({
  subscreen,
  settings,
  onUpdateSettings,
  onExportJson,
  onDeleteAllData,
  onOpenCustomize,
  onOpenMemoryImport,
  onOpenPrivacyCenter,
  onOpenSupport,
  onTriggerAtaturkEasterEgg,
  onCloseSettings,
}: SettingsInfoSubscreensProps) {
  const { language, t, isRtl } = useI18n();
  const s = getSettingsI18n(language);
  const f = getFeatureI18n(language);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  // Secret cat Easter egg state
  const [catEggOpen, setCatEggOpen] = useState(false);
  const [catStage, setCatStage] = useState<'ryzhik' | 'moritz'>('ryzhik');
  const [logoPulseKey, setLogoPulseKey] = useState(0);
  const logoTapTimestampsRef = useRef<number[]>([]);
  const photoTapTimestampsRef = useRef<number[]>([]);
  const turkeyTapTimestampsRef = useRef<number[]>([]);

  const handleTurkeyRowTap = () => {
    const now = Date.now();
    const recent = turkeyTapTimestampsRef.current.filter((ts) => now - ts <= 3500);
    recent.push(now);
    turkeyTapTimestampsRef.current = recent;
    if (recent.length >= 5) {
      turkeyTapTimestampsRef.current = [];
      onTriggerAtaturkEasterEgg?.();
    }
  };

  const handleAboutLogoTap = () => {
    const now = Date.now();
    const recent = logoTapTimestampsRef.current.filter((ts) => now - ts <= 1300);
    recent.push(now);
    logoTapTimestampsRef.current = recent;
    setLogoPulseKey((k) => k + 1);

    if (recent.length >= 3) {
      logoTapTimestampsRef.current = [];
      photoTapTimestampsRef.current = [];
      setCatStage('ryzhik');
      setCatEggOpen(true);
    }
  };

  const handleRyzhikPhotoTap = () => {
    if (catStage !== 'ryzhik') return;
    const now = Date.now();
    const recent = photoTapTimestampsRef.current.filter((ts) => now - ts <= 650);
    recent.push(now);
    photoTapTimestampsRef.current = recent;

    if (recent.length >= 2) {
      photoTapTimestampsRef.current = [];
      setCatStage('moritz');
    }
  };

  const closeCatEgg = () => {
    setCatEggOpen(false);
    photoTapTimestampsRef.current = [];
  };

  const [copiedPromoCode, setCopiedPromoCode] = useState(false);
  const [copiedAlphaPromo, setCopiedAlphaPromo] = useState(false);
  const [supportSheetOpen, setSupportSheetOpen] = useState(false);
  const [supportDraft, setSupportDraft] = useState('');
  const [supportCopied, setSupportCopied] = useState(false);

  const handleCopyNewsPromo = () => {
    try {
      navigator.clipboard?.writeText('Creditka');
      setCopiedPromoCode(true);
      window.setTimeout(() => setCopiedPromoCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyAlphaPromo = () => {
    try {
      navigator.clipboard?.writeText('alpha_oretm_2');
      setCopiedAlphaPromo(true);
      window.setTimeout(() => setCopiedAlphaPromo(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopySupportHandle = (textToCopy: string) => {
    try {
      navigator.clipboard?.writeText(textToCopy);
      setSupportCopied(true);
      window.setTimeout(() => setSupportCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (subscreen === 'news') {
    const alphaNewsItem = s.newsItems.find(
      (item) => item.id === 'alpha-oretm-2-promo'
    ) ?? {
      id: 'alpha-oretm-2-promo',
      date: 'Декабрь 2026',
      badge: 'Промокод',
      title: 'Промокод в Новостях: alpha_oretm_2',
      summary:
        'Для читателей ленты новостей ZIORDR Studio доступен новый промокод alpha_oretm_2. Активируйте его во вкладке «Промокоды» и получите +1 Жетон ORETM, +1 Социальный Кредит и +1 Антропик!',
    };
    const socialCreditNewsItem = s.newsItems.find(
      (item) => item.id === 'social-credit-system'
    ) ?? {
      id: 'social-credit-system',
      date: 'Ноябрь 2026',
      badge: 'Нововведение',
      title: 'Нововведение: Система Социального Кредита',
      summary:
        'В ORETM AI появилась динамическая репутация «Социальный Кредит» (старт: 100, максимум: +99 999 999 999, минимум: -999 999 999 999). Высокий рейтинг делает ответы ассистента максимально дружелюбными и подробными, а нарушения правил уважения или NSFW-запросы снижают баллы вплоть до блокировки.',
    };
    const normalizedNews = [
      alphaNewsItem,
      socialCreditNewsItem,
      ...s.newsItems.filter(
        (item) =>
          item.id !== 'alpha-oretm-2-promo' &&
          item.id !== 'social-credit-system'
      ),
    ];

    return (
      <div className="space-y-3.5">
        <div
          style={{
            backgroundColor: 'var(--m3-accent-soft)',
            borderColor: 'color-mix(in srgb, var(--accent-color) 24%, transparent)',
          }}
          className="rounded-[24px] border p-4 flex items-center gap-3.5"
        >
          <span
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
          >
            <Newspaper className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
              {s.newsBannerTitle}
            </div>
            <p className="text-xs text-[#434A5E] dark:text-[#B8C4DF] mt-0.5 leading-relaxed">
              {s.newsBannerDesc}
            </p>
          </div>
        </div>

        {normalizedNews.map((item) => {
          const isAlphaPromoAnnouncement = item.id === 'alpha-oretm-2-promo';
          const isSocialCreditAnnouncement = item.id === 'social-credit-system';
          return (
            <article
              key={item.id}
              className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                <span style={{ color: 'var(--m3-accent-ink)' }} className="font-semibold">
                  {item.badge}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.date}</span>
              </div>
              <h3 className="text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8] leading-snug">
                {item.title}
              </h3>
              <p className="text-[13px] leading-relaxed text-[#5A5F72] dark:text-[#A5AAB9]">
                {item.summary}
              </p>

              {isAlphaPromoAnnouncement && (
                <div
                  style={{
                    backgroundColor: 'var(--m3-accent-soft)',
                    borderColor: 'color-mix(in srgb, var(--accent-color) 28%, transparent)',
                  }}
                  className="rounded-[18px] border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Tag
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--m3-accent-ink)' }}
                    />
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center flex-wrap gap-1">
                        <span>+1 Жетон · +1 Соц. Кредит · +1 Антропик</span>
                        <AnthropicBrandIcon className="w-3.5 h-3.5 inline-block shrink-0" />
                      </div>
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#A5AAB9]">
                        Промокод: <strong className="font-mono">alpha_oretm_2</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAlphaPromo}
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="min-h-[44px] px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] transition-transform shrink-0"
                  >
                    {copiedAlphaPromo ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Скопировано!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>alpha_oretm_2</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {isSocialCreditAnnouncement && (
                <div
                  style={{
                    backgroundColor: 'var(--m3-accent-soft)',
                    borderColor: 'color-mix(in srgb, var(--accent-color) 28%, transparent)',
                  }}
                  className="rounded-[18px] border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Tag
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--m3-accent-ink)' }}
                    />
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        Свежий промокод для читателей новостей!
                      </div>
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#A5AAB9]">
                        Введите в разделе «Промокоды»: <strong className="font-mono">Creditka</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyNewsPromo}
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="min-h-[44px] px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] transition-transform shrink-0"
                  >
                    {copiedPromoCode ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Скопировано!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Creditka</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    );
  }

  if (subscreen === 'whats-new') {
    return (
      <div className="space-y-3.5">
        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 flex items-center gap-3.5">
          <span
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          >
            <Sparkles className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
              {s.whatsNewBannerTitle}
            </div>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
              {s.whatsNewBannerDesc}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {s.featureCards.map((card) => {
            const Icon = FEATURE_ICONS[card.id];
            return (
              <div
                key={card.id}
                className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                        {card.title}
                      </h3>
                      <div className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                        {card.tag}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[#4A5063] dark:text-[#B4B9C8]">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (subscreen === 'chat-privacy') {
    return (
      <div className="space-y-4">
        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <span
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            >
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                {s.chatPrivacyCardTitle}
              </h3>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                {s.chatPrivacyCardSubtitle}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D0D4E0]">
            {s.chatPrivacyParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                {s.autoDeleteTitle}
              </div>
              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                {s.autoDeleteDesc}
              </div>
            </div>
            <InfoToggle
              checked={settings.autoDeleteHistory}
              label={s.autoDeleteTitle}
              onToggle={() =>
                onUpdateSettings({ autoDeleteHistory: !settings.autoDeleteHistory })
              }
            />
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                {s.incognitoTitle}
              </div>
              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                {s.incognitoShortDesc}
              </div>
            </div>
            <InfoToggle
              checked={settings.incognitoMode}
              label={s.incognitoTitle}
              onToggle={() =>
                onUpdateSettings({ incognitoMode: !settings.incognitoMode })
              }
            />
          </div>

          {onOpenPrivacyCenter && (
            <button
              type="button"
              onClick={onOpenPrivacyCenter}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F5F7FC] dark:hover:bg-[#222531] transition-colors"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                  {s.sendMemoryTitle}
                </div>
                <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                  {s.sendMemoryDesc}
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (subscreen === 'data-access') {
    return (
      <div className="space-y-4">
        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <span
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            >
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                {s.dataAccessCardTitle}
              </h3>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                {s.dataAccessCardSubtitle}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D0D4E0]">
            {s.dataAccessParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3">
          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
            {s.manageDataTitle}
          </div>

          {onOpenMemoryImport && (
            <button
              type="button"
              onClick={onOpenMemoryImport}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3242] flex items-center justify-between text-sm font-medium text-[#111318] dark:text-[#F0F2F8] active:scale-[0.98] m3-transition"
            >
              <span className="flex items-center gap-3">
                <Upload className="w-5 h-5" style={{ color: 'var(--m3-accent)' }} />
                <span>{f.memoryImportTitle}</span>
              </span>
              <span className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                {settings.memoryFacts.length}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onExportJson();
              setExportDone(true);
              window.setTimeout(() => setExportDone(false), 2200);
            }}
            className="w-full min-h-[48px] px-4 rounded-2xl bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3242] flex items-center justify-between text-sm font-medium text-[#111318] dark:text-[#F0F2F8] active:scale-[0.98] m3-transition"
          >
            <span className="flex items-center gap-3">
              <FileJson className="w-5 h-5" style={{ color: 'var(--m3-accent)' }} />
              <span>{exportDone ? s.exportDoneLabel : s.exportMyDataBtn}</span>
            </span>
            <Download className="w-4 h-4 text-[#5A5F72] dark:text-[#9FA4B5]" />
          </button>

          {!confirmDeleteAll ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(true)}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#FDECEA] hover:bg-[#FADBD8] dark:bg-[#49181C]/75 dark:hover:bg-[#5E2026] text-[#8C1D18] dark:text-[#FFDAD6] font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>{s.deleteAllDataBtn}</span>
            </button>
          ) : (
            <div className="rounded-[20px] bg-[#FDECEA] dark:bg-[#49181C]/85 p-3.5 space-y-2.5 border border-[#D93025]/25">
              <p className="text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] text-center leading-relaxed">
                {s.deleteAllDataConfirm}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAll(false)}
                  className="min-h-[44px] rounded-full bg-white/85 dark:bg-black/30 text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
                >
                  {s.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAllData();
                    setConfirmDeleteAll(false);
                    onCloseSettings();
                  }}
                  className="min-h-[44px] rounded-full bg-[#D93025] text-xs font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93025]"
                >
                  {s.deleteAll}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (subscreen === 'personalized-ads') {
    return (
      <div className="space-y-4">
        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0">
                <Brain className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                  {s.adsMemoryTitle}
                </div>
                <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                  {s.adsMemoryDesc}
                </div>
              </div>
            </div>
            <InfoToggle
              checked={settings.memoryEnabled}
              label={s.adsMemoryTitle}
              onToggle={() =>
                onUpdateSettings({ memoryEnabled: !settings.memoryEnabled })
              }
            />
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0">
                <EyeOff className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                  {s.adsPromoTitle}
                </div>
                <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                  {s.adsPromoDesc}
                </div>
              </div>
            </div>
            <InfoToggle
              checked={settings.disablePromoRecommendations}
              label={s.adsPromoTitle}
              onToggle={() =>
                onUpdateSettings({
                  disablePromoRecommendations: !settings.disablePromoRecommendations,
                })
              }
            />
          </div>
        </div>

        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
            <Megaphone className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
            <span>{s.adsPrincipleTitle}</span>
          </div>
          <p className="text-[13px] leading-relaxed text-[#5A5F72] dark:text-[#A5AAB9]">
            {s.adsPrincipleDesc}
          </p>
          <button
            type="button"
            onClick={onOpenCustomize}
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="min-h-[44px] px-4 rounded-full text-xs font-semibold active:scale-[0.96] m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
          >
            {s.openCustomizeBtn}
          </button>
        </div>
      </div>
    );
  }

  if (subscreen === 'privacy-policy') {
    return (
      <article className="space-y-3.5">
        <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              >
                <FileText className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  {s.privacyPolicyDocTitle}
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  {s.privacyPolicyDocSub}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D0D4E0]">
            {s.privacyPolicySections.map((sec) => (
              <section key={sec.title} className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  {sec.title}
                </h3>
                <p>{sec.body}</p>
              </section>
            ))}
          </div>
        </div>
      </article>
    );
  }

  // subscreen === 'about'
  return (
    <div className="space-y-4">
      {/* Hero App Identity Card (clickable ORETM AI logo triggers cat Easter egg on 3 rapid taps) + ZIORDR Studio logo */}
      <div
        style={{
          borderColor: 'color-mix(in srgb, var(--accent-color) 24%, transparent)',
        }}
        className="rounded-[28px] bg-white dark:bg-[#1B1D26] border p-6 flex flex-col items-center text-center space-y-3.5 shadow-[0_6px_24px_rgba(15,23,42,0.06)] dark:shadow-none"
      >
        <div className="flex items-center justify-center gap-3.5">
          <motion.button
            key={logoPulseKey}
            type="button"
            onClick={handleAboutLogoTap}
            aria-label="ORETM AI"
            whileTap={{ scale: 0.9 }}
            animate={logoPulseKey > 0 ? { scale: [0.92, 1.04, 1] } : undefined}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="relative p-1.5 rounded-[26px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
          >
            <OretmLogo size={76} shape={settings.logoShape} withBadgeBackground />
          </motion.button>
          <span className="text-sm font-semibold text-[#6B7185] dark:text-[#8E93A6] select-none">
            ×
          </span>
          <div className="p-1.5 rounded-[26px]">
            <ZiordrLogo size={76} />
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="font-display text-[22px] font-bold tracking-tight text-[#111318] dark:text-[#F0F2F8]">
            ORETM AI
          </h2>
          <p className="text-xs font-semibold" style={{ color: 'var(--m3-accent-ink)' }}>
            {s.aboutVersion}
          </p>
        </div>
        <p className="text-[13.5px] leading-relaxed text-[#434A5E] dark:text-[#B8C2D8] max-w-md">
          {s.aboutHeroDesc}
        </p>
      </div>

      {/* ZIORDR Studio Information Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        className="m3-airy-card rounded-[26px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-[0_6px_24px_rgba(15,23,42,0.045)] dark:shadow-none"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ZiordrLogo size={42} />
            <div className="min-w-0">
              <div className="font-display text-[15.5px] font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                Паспорт проекта · ZIORDR Studio
              </div>
              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                Официальная информация о сборке ORETM AI
              </div>
            </div>
          </div>
          <span
            style={{
              backgroundColor: 'var(--m3-accent-soft)',
              color: 'var(--m3-accent-ink)',
            }}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0"
          >
            v2.0
          </span>
        </div>

        <div className="rounded-[20px] bg-[#F5F7FC] dark:bg-[#232632] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          <button
            type="button"
            onClick={handleTurkeyRowTap}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.99] transition-all"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
              <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>Создано в:</span>
            </span>
            <span className="text-xs sm:text-[13px] font-semibold text-[#111318] dark:text-[#F0F2F8] text-end select-none inline-flex items-center gap-1.5">
              <span>Германия / Турция</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/[0.1] text-[10px] font-bold tracking-wider">
                DE
              </span>
              <TurkeyCrescentIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />
            </span>
          </button>

          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
              <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>Поддержка ОС:</span>
            </span>
            <span className="text-xs sm:text-[13px] font-semibold text-[#111318] dark:text-[#F0F2F8] text-end">
              с Android 10 и выше
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
              <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>Год выпуска:</span>
            </span>
            <span className="text-xs sm:text-[13px] font-semibold text-[#111318] dark:text-[#F0F2F8] text-end tabular-nums">
              2026 / 2027
            </span>
          </div>

          <div className="px-4 py-3 flex items-start justify-between gap-3">
            <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] shrink-0 pt-0.5">
              <HeartHandshake className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>Спонсоры проекта:</span>
            </span>
            <span className="text-xs sm:text-[13px] font-semibold text-[#111318] dark:text-[#F0F2F8] text-end leading-snug">
              Артём (ОРЕТМ), Тимофей, Реджеп, Мехмед и Макс
            </span>
          </div>

          <div className="px-4 py-3 flex items-start justify-between gap-3">
            <span className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] shrink-0">
              Разработчик:
            </span>
            <span className="text-xs font-medium text-[#111318] dark:text-[#F0F2F8] text-end leading-snug">
              Русскоговорящий турок · Названо в честь Артёма (ОРЕТМ)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setSupportSheetOpen(true)}
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="min-h-[48px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 shadow-xs m3-transition"
          >
            <Headphones className="w-4 h-4 shrink-0" />
            <span>Поддержка</span>
          </motion.button>

          <a
            href="https://t.me/ziordr_studio"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="min-h-[48px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.97] m3-transition"
          >
            <TelegramIcon className="w-4 h-4 shrink-0" />
            <span>@ziordr_studio</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
          </a>
        </div>
      </motion.div>

      {/* Capabilities Card */}
      <div className="m3-airy-card rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-5 space-y-3">
        <div className="flex items-center gap-2 text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
          <Database className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
          <span>{s.aboutCapabilitiesTitle}</span>
        </div>
        <ul className="space-y-2 text-[13px] leading-relaxed text-[#4A5063] dark:text-[#B8BDCC]">
          {s.aboutCapabilities.map((cap, idx) => (
            <li key={idx}>{cap}</li>
          ))}
          {s.aboutCapabilities.length < 5 && (
            <li>
              • Встроенная система репутации «Социальный Кредит» в Профиле, отражающая статус пользователя, открывающая бонусы по промокодам и влияющая на стиль общения ИИ.
            </li>
          )}
        </ul>
      </div>

      {/* Branded Telegram Link Button */}
      <a
        href="https://t.me/ziordr_studio"
        target="_blank"
        rel="noopener noreferrer"
        className="m3-airy-card w-full min-h-[60px] rounded-[24px] bg-white dark:bg-[#1B1D26] hover:bg-[#F3F6FC] dark:hover:bg-[#222633] border border-black/[0.07] dark:border-white/[0.08] px-4 py-3 flex items-center justify-between gap-3 active:scale-[0.985] m3-transition shadow-[0_4px_16px_rgba(15,23,42,0.04)] dark:shadow-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <ZiordrLogo size={40} />
          <div className="min-w-0 text-start">
            <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
              Telegram-канал ZIORDR Studio (@ziordr_studio)
            </div>
            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
              Новости, обновления ORETM AI и поддержка студии
            </div>
          </div>
        </div>
        <span
          style={{
            backgroundColor: 'var(--m3-accent-container)',
            color: 'var(--m3-on-accent-container)',
          }}
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
        >
          <TelegramIcon className="w-4 h-4" />
        </span>
      </a>

      {/* Large Branded Developer Footer Plaque */}
      <div
        style={{
          backgroundColor: 'var(--m3-accent-container)',
          color: 'var(--m3-on-accent-container)',
        }}
        className="rounded-[24px] px-5 py-4 flex items-center justify-center gap-3.5 border border-black/[0.06] dark:border-white/[0.08] shadow-xs"
      >
        <ZiordrLogo size={44} />
        <div className="text-start">
          <div className="font-display text-[15px] sm:text-[16px] font-bold tracking-tight">
            {s.aboutFooterTitle}
          </div>
          <div className="text-xs opacity-80 mt-0.5">{s.aboutFooterSub}</div>
        </div>
      </div>

      {/* Quick Support Contact Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {supportSheetOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSupportSheetOpen(false)}
                className="fixed inset-0 z-[115] bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-label="Поддержка ZIORDR Studio"
              >
                <motion.div
                  initial={{ scale: 0.92, y: 16, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.92, y: 12, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-4 shadow-[0_24px_60px_rgba(15,23,42,0.3)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ZiordrLogo size={44} />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                          Поддержка ZIORDR Studio
                        </h3>
                        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                          Быстрая связь с разработчиками · @ziordr_studio
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSupportSheetOpen(false)}
                      aria-label={t.cancel}
                      className="w-9 h-9 rounded-full bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] flex items-center justify-center text-[#323746] dark:text-[#E6E1E5] shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                      Быстрое сообщение или вопрос в поддержку
                    </label>
                    <textarea
                      rows={3}
                      value={supportDraft}
                      onChange={(e) => setSupportDraft(e.target.value)}
                      placeholder="Опишите вопрос, идею или ошибку..."
                      className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] resize-none focus:outline-none focus:border-[var(--m3-accent)]"
                    />
                  </div>

                  <div className="space-y-2">
                    <a
                      href={
                        supportDraft.trim()
                          ? `https://t.me/share/url?url=${encodeURIComponent(
                              'https://t.me/ziordr_studio'
                            )}&text=${encodeURIComponent(supportDraft.trim())}`
                          : 'https://t.me/ziordr_studio'
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[48px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 shadow-xs active:scale-[0.97] m3-transition"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span>
                        {supportDraft.trim()
                          ? 'Открыть Telegram с сообщением'
                          : 'Перейти в Telegram @ziordr_studio'}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
                    </a>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySupportHandle(
                            supportDraft.trim()
                              ? `${supportDraft.trim()}\n— ORETM AI (@ziordr_studio)`
                              : '@ziordr_studio'
                          )
                        }
                        className="min-h-[44px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                      >
                        {supportCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{supportCopied ? 'Скопировано' : 'Копировать'}</span>
                      </button>

                      {onOpenSupport && (
                        <button
                          type="button"
                          onClick={() => {
                            setSupportSheetOpen(false);
                            onOpenSupport();
                          }}
                          className="min-h-[44px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                        >
                          <Headphones className="w-3.5 h-3.5" />
                          <span>FAQ и диагностика</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Secret Cat Easter Egg Modal */}
      <AnimatePresence>
        {catEggOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            onClick={closeCatEgg}
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="ORETM AI Cat Easter Egg"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[360px] rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 shadow-[0_24px_60px_rgba(15,23,42,0.3)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
            >
              <button
                type="button"
                onClick={closeCatEgg}
                aria-label={t.cancel}
                className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-black/[0.06] hover:bg-black/[0.11] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-[#323746] dark:text-[#E6E1E5] flex items-center justify-center active:scale-[0.94] transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <AnimatePresence mode="wait">
                {catStage === 'ryzhik' ? (
                  <motion.div
                    key="ryzhik"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                    className="flex flex-col items-center text-center space-y-4 pt-3"
                  >
                    <button
                      type="button"
                      onClick={handleRyzhikPhotoTap}
                      aria-label="Рыжик"
                      className="w-full aspect-square rounded-[24px] overflow-hidden border border-black/[0.08] dark:border-white/[0.1] shadow-sm active:scale-[0.985] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
                    >
                      <img
                        src={RYZHIK_IMAGE_SRC}
                        alt="Рыжик"
                        className="w-full h-full object-cover select-none"
                      />
                    </button>
                    <p className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8] leading-snug px-1 inline-flex items-center justify-center gap-1.5">
                      <span>О, ты нашел Рыжика!</span>
                      <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="moritz"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
                    className="flex flex-col items-center text-center space-y-4 pt-3"
                  >
                    <div className="w-full aspect-square rounded-[24px] overflow-hidden border border-black/[0.08] dark:border-white/[0.1] shadow-sm">
                      <img
                        src={MORITZ_IMAGE_SRC}
                        alt="Моритц"
                        className="w-full h-full object-cover select-none"
                      />
                    </div>
                    <p className="font-display text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] leading-relaxed px-1">
                      Оуу.. Ты нашел и его тоже. Это же Моритц, только его уже нет в живых…
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

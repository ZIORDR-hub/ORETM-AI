import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { OretmLogo } from './OretmLogo';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useI18n();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[44px] px-3.5 rounded-full bg-white dark:bg-[#222530] border border-black/[0.07] dark:border-white/[0.08] text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-2 hover:bg-[#F7F9FD] dark:hover:bg-[#2A2E3B] active:scale-[0.98] m3-transition"
      >
        <Download className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
        <span>{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[44px] px-3.5 rounded-full bg-white dark:bg-[#222530] border border-black/[0.07] dark:border-white/[0.08] text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
        >
          <Download className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
          <span>{t.installApp} (iOS)</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1B1D24] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <OretmLogo size={32} withBadgeBackground />
                  <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    {t.installApp}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.cancel}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#9FA4B5] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#323746] dark:text-[#D5D9E6]">
                1. Safari → <strong>{t.share}</strong>.
                <br />
                2. <strong>Add to Home Screen / На экран «Домой»</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[44px] rounded-full text-sm font-medium"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { t } = useI18n();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="mx-auto mb-1.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#3A2E14] border border-[#D97706]/30 text-xs font-medium text-[#92400E] dark:text-[#FCD34D]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{t.offlineNotice}</span>
    </div>
  );
}

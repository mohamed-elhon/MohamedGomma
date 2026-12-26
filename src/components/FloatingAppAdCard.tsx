import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight, ExternalLink, Sparkles, X } from 'lucide-react';
import { FloatingAppAdConfig, Language } from '../types';
import { useCms } from '../context/CmsContext';

const DEFAULT_APP_ICON_URL = 'https://store.hea-eg.com/upload/ert0d.png';

interface FloatingAppAdCardProps {
  language: Language;
  activeSection: string;
  onOpenApp: (appId: string) => void;
  onViewAllApps: () => void;
  /** Optional preview config used inside the Admin Dashboard live preview */
  previewConfig?: FloatingAppAdConfig;
}

export const FloatingAppAdCard: React.FC<FloatingAppAdCardProps> = ({
  language,
  activeSection,
  onOpenApp,
  onViewAllApps,
  previewConfig,
}) => {
  const { settings, softwareApps } = useCms();
  const isAr = language === 'ar';
  const isPreview = Boolean(previewConfig);

  const config: FloatingAppAdConfig | undefined = previewConfig ?? settings?.floatingAppAd;

  const dismissKey = `mg_floating_app_ad_dismissed_${config?.updatedAt || 'v1'}`;

  const [dismissed, setDismissed] = useState(false);
  const [isReady, setIsReady] = useState(isPreview);

  useEffect(() => {
    if (isPreview) {
      setDismissed(false);
      setIsReady(true);
      return;
    }
    try {
      setDismissed(sessionStorage.getItem(dismissKey) === 'true');
    } catch {
      setDismissed(false);
    }
  }, [dismissKey, isPreview]);

  useEffect(() => {
    if (isPreview) return;
    if (!config?.enabled) {
      setIsReady(false);
      return;
    }
    const delayMs = Math.max(0, Number(config.delaySeconds ?? 2)) * 1000;
    const timer = window.setTimeout(() => setIsReady(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [config?.enabled, config?.delaySeconds, isPreview]);

  const linkedApp = useMemo(() => {
    if (!config?.appId) return undefined;
    return softwareApps.find((a) => a.id === config.appId);
  }, [config?.appId, softwareApps]);

  const resolvedTitle = useMemo(() => {
    const custom = isAr ? config?.title?.ar : config?.title?.en || config?.title?.ar;
    if (custom?.trim()) return custom.trim();
    if (linkedApp) return isAr ? linkedApp.name.ar : linkedApp.name.en || linkedApp.name.ar;
    return isAr ? 'اكتشف تطبيقنا الجديد' : 'Discover Our Featured App';
  }, [config?.title, linkedApp, isAr]);

  const resolvedDescription = useMemo(() => {
    const custom = isAr
      ? config?.description?.ar
      : config?.description?.en || config?.description?.ar;
    if (custom?.trim()) return custom.trim();
    if (linkedApp) {
      return isAr
        ? linkedApp.shortDescription.ar
        : linkedApp.shortDescription.en || linkedApp.shortDescription.ar;
    }
    return isAr
      ? 'أداة ذكية مصممة لتسهيل أعمالك اليومية بسرعة وكفاءة.'
      : 'A smart tool built to streamline your daily workflow.';
  }, [config?.description, linkedApp, isAr]);

  const resolvedBadge = useMemo(() => {
    const custom = isAr ? config?.badge?.ar : config?.badge?.en || config?.badge?.ar;
    if (custom?.trim()) return custom.trim();
    return isAr ? 'تطبيق مميز' : 'Featured';
  }, [config?.badge, isAr]);

  const resolvedCta = useMemo(() => {
    const custom = isAr ? config?.ctaText?.ar : config?.ctaText?.en || config?.ctaText?.ar;
    if (custom?.trim()) return custom.trim();
    return isAr ? 'اعرف المزيد' : 'Explore App';
  }, [config?.ctaText, isAr]);

  const resolvedIcon =
    config?.iconUrl?.trim() || linkedApp?.iconUrl?.trim() || DEFAULT_APP_ICON_URL;

  const previewScreenshots = useMemo(() => {
    if (config?.showScreenshots === false) return [];
    const list: string[] = [];
    if (config?.customImageUrl?.trim()) list.push(config.customImageUrl.trim());
    if (linkedApp?.coverUrl?.trim()) list.push(linkedApp.coverUrl.trim());
    if (Array.isArray(linkedApp?.gallery)) {
      linkedApp.gallery.forEach((url) => {
        if (url?.trim()) list.push(url.trim());
      });
    }
    return Array.from(new Set(list)).slice(0, 3);
  }, [config?.showScreenshots, config?.customImageUrl, linkedApp]);

  const handleDismiss = () => {
    if (isPreview) return;
    setDismissed(true);
    try {
      sessionStorage.setItem(dismissKey, 'true');
    } catch {
      // ignore
    }
  };

  const handleActionClick = () => {
    if (isPreview) return;
    if (linkedApp) {
      onOpenApp(linkedApp.id);
      return;
    }
    onViewAllApps();
  };

  const customUrl = config?.customUrl?.trim() || '';

  const shouldShow =
    isPreview ||
    (Boolean(config?.enabled) &&
      isReady &&
      !dismissed &&
      (config?.showOnPages !== 'home' || activeSection === 'home'));

  const positionClass =
    config?.position === 'start'
      ? 'start-3 sm:start-5'
      : 'end-3 sm:end-5';

  const cardInner = (
    <div className="relative p-[1.5px] rounded-2xl bg-gradient-to-br from-emerald-400/85 via-teal-400/50 to-emerald-600/80 shadow-2xl shadow-black/30 dark:shadow-[0_22px_55px_-12px_rgba(0,0,0,0.85),0_0_32px_-10px_rgba(16,185,129,0.38)]">
      <div className="relative rounded-[14.5px] bg-white/95 dark:bg-[#071618]/95 backdrop-blur-2xl px-4 pt-5 pb-4 text-center overflow-hidden">
        {/* Subtle ambient emerald top glow */}
        <div className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-44 h-28 bg-emerald-400/20 blur-2xl rounded-full" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={isAr ? 'إغلاق الإعلان' : 'Close ad'}
          className="absolute top-2.5 end-2.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-emerald-400/10 dark:hover:bg-emerald-400/20 text-slate-500 dark:text-emerald-200 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-emerald-400/20 flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Centered App Icon */}
        <div className="relative w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-[#040D0E] border border-slate-200 dark:border-emerald-400/30 p-1.5 shadow-lg flex items-center justify-center">
          <img
            src={resolvedIcon}
            alt={resolvedTitle}
            className="w-full h-full object-contain rounded-xl"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.src !== DEFAULT_APP_ICON_URL) {
                img.src = DEFAULT_APP_ICON_URL;
              }
            }}
          />
        </div>

        {/* Badge */}
        {resolvedBadge && (
          <div className="mt-2.5 flex justify-center">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/35 text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              <span>{resolvedBadge}</span>
            </span>
          </div>
        )}

        {/* Title & Description */}
        <h3 className="text-base font-black text-slate-900 dark:text-white mt-2 leading-snug line-clamp-1 font-arabic">
          {resolvedTitle}
        </h3>
        {resolvedDescription && (
          <p className="text-xs text-slate-600 dark:text-emerald-100/65 mt-1 leading-relaxed line-clamp-2">
            {resolvedDescription}
          </p>
        )}

        {/* Miniature Screenshots Strip */}
        {previewScreenshots.length > 0 && (
          <div className="mt-3 p-2 rounded-xl bg-slate-100/90 dark:bg-[#040D0E]/90 border border-slate-200/80 dark:border-emerald-400/20">
            <div
              className={`grid gap-1.5 ${
                previewScreenshots.length === 1
                  ? 'grid-cols-1'
                  : previewScreenshots.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3'
              }`}
            >
              {previewScreenshots.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="h-14 rounded-lg bg-white dark:bg-[#081A1D] border border-slate-200/70 dark:border-emerald-400/15 overflow-hidden flex items-center justify-center p-0.5"
                >
                  <img
                    src={imgUrl}
                    alt={`${resolvedTitle} ${idx + 1}`}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Primary CTA Button */}
        {customUrl && !isPreview ? (
          <a
            href={customUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full mt-3.5 py-2.5 px-4 rounded-full emerald-cta-btn text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer keep-white"
          >
            <span className="text-white">{resolvedCta}</span>
            <ExternalLink className="w-3.5 h-3.5 text-white" />
          </a>
        ) : (
          <button
            type="button"
            onClick={handleActionClick}
            className="w-full mt-3.5 py-2.5 px-4 rounded-full emerald-cta-btn text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer keep-white"
          >
            <span className="text-white">{resolvedCta}</span>
            {customUrl ? (
              <ExternalLink className="w-3.5 h-3.5 text-white" />
            ) : isAr ? (
              <ArrowUpLeft className="w-3.5 h-3.5 text-white" />
            ) : (
              <ArrowUpRight className="w-3.5 h-3.5 text-white" />
            )}
          </button>
        )}
      </div>
    </div>
  );

  if (isPreview) {
    return <div className="w-full max-w-[320px] mx-auto">{cardInner}</div>;
  }

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.aside
          aria-label={isAr ? 'إعلان تطبيق مميز' : 'Featured App Promotion'}
          initial={{ y: 36, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 28, opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 24, stiffness: 260 }}
          className={`fixed bottom-20 md:bottom-5 ${positionClass} z-40 w-[calc(100vw-1.5rem)] max-w-[315px]`}
        >
          {cardInner}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

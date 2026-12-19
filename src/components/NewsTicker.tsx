import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { Language, NewsTickerItem } from '../types';
import { initialWebsiteSettings } from '../data/seedData';
import {
  Flame,
  Sparkles,
  Megaphone,
  Bell,
  Zap,
  Tag,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  X,
  Radio,
  ShoppingBag,
  Video,
  Code2,
  CheckCircle2,
} from 'lucide-react';

interface NewsTickerProps {
  language: Language;
  onNavigate?: (sectionId: string) => void;
}

const iconMap: Record<string, any> = {
  Flame,
  Sparkles,
  Megaphone,
  Bell,
  Zap,
  Tag,
  ShoppingBag,
  Video,
  Code2,
  CheckCircle2,
  Radio,
};

export const NewsTicker: React.FC<NewsTickerProps> = ({ language, onNavigate }) => {
  const { settings } = useCms();
  const isRtl = language === 'ar';
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Robust fallback to default seed data if settings object from storage lacks newsTicker
  const tickerConfig = settings?.newsTicker || initialWebsiteSettings.newsTicker;

  // If disabled, dismissed, or missing config, keep top offset for the fixed Navbar
  if (!tickerConfig || tickerConfig.enabled === false || isDismissed) {
    return <div className="h-[54px] sm:h-[62px]" aria-hidden="true" />;
  }

  const configuredItems =
    tickerConfig.items && tickerConfig.items.length > 0
      ? tickerConfig.items
      : initialWebsiteSettings.newsTicker?.items || [];

  const activeItems = configuredItems.filter((item) => item.active !== false);

  if (activeItems.length === 0) {
    return <div className="h-[54px] sm:h-[62px]" aria-hidden="true" />;
  }

  const HeaderIcon = iconMap[tickerConfig.icon || 'Flame'] || Flame;
  const labelText =
    tickerConfig.label?.[language] ||
    tickerConfig.label?.ar ||
    tickerConfig.label?.en ||
    (language === 'ar' ? 'آخر الأخبار والإعلانات' : 'Latest Updates & News');

  const handleItemClick = (item: NewsTickerItem) => {
    if (!item.link) return;

    if (item.link.startsWith('#')) {
      const section = item.link.replace('#', '');
      if (onNavigate) {
        onNavigate(section);
      } else {
        const elem = document.getElementById(section);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      window.open(item.link, '_blank', 'noopener,noreferrer');
    }
  };

  // Calculate smooth animation duration based on active items count and chosen speed setting
  const speed = tickerConfig.speed || 'normal';
  // Give generous duration (seconds) so users can easily read the news text comfortably
  const baseTimePerItem = speed === 'slow' ? 24 : speed === 'fast' ? 12 : 18;
  const duration = Math.max(activeItems.length * baseTimePerItem, speed === 'slow' ? 90 : speed === 'fast' ? 45 : 65);

  // Duplicate items 3 times for a seamless infinite marquee across all screen sizes
  const tickerItems = [...activeItems, ...activeItems, ...activeItems];

  return (
    <div
      id="site-news-ticker-bar"
      className="relative z-30 w-full pt-[54px] sm:pt-[62px] bg-slate-50/95 dark:bg-[#07090E]/95 backdrop-blur-md border-b border-slate-200 dark:border-emerald-500/20 text-slate-800 dark:text-white shadow-xs transition-all overflow-hidden"
    >
      {/* Subtle glowing ambient gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 dark:from-emerald-900/30 via-teal-500/5 dark:via-teal-900/20 to-cyan-500/5 dark:to-cyan-900/20 opacity-70 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center h-10 sm:h-11 relative">
        
        {/* Ticker Header Label (Sticky on the leading side) */}
        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-[11px] sm:text-xs shrink-0 shadow-md shadow-emerald-950/40 z-10 font-arabic border border-emerald-400/30 keep-white">
          <HeaderIcon className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
          <span className="whitespace-nowrap font-medium text-white">{labelText}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ms-0.5 hidden sm:inline-block" />
        </div>

        {/* Marquee Track Container */}
        <div
          className="flex-1 overflow-hidden relative mx-2 sm:mx-4 h-full flex items-center"
          onMouseEnter={() => tickerConfig.pauseOnHover !== false && setIsPaused(true)}
          onMouseLeave={() => tickerConfig.pauseOnHover !== false && setIsPaused(false)}
        >
          {/* Left/Right Fade Gradient Masks */}
          <div className="absolute start-0 top-0 bottom-0 w-8 sm:w-12 bg-gradient-to-r from-slate-50 dark:from-[#07090E] to-transparent z-10 pointer-events-none" />
          <div className="absolute end-0 top-0 bottom-0 w-8 sm:w-12 bg-gradient-to-l from-slate-50 dark:from-[#07090E] to-transparent z-10 pointer-events-none" />

          <motion.div
            className="flex items-center gap-6 sm:gap-8 whitespace-nowrap cursor-pointer select-none"
            animate={{
              x: isRtl ? ['0%', '33.333%'] : ['0%', '-33.333%'],
            }}
            transition={{
              repeat: Infinity,
              ease: 'linear',
              duration: isPaused ? 999999 : duration,
            }}
          >
            {tickerItems.map((item, idx) => {
              const ItemIcon = iconMap[item.icon || 'Sparkles'] || Sparkles;
              const textContent = item.text?.[language] || item.text?.ar || item.text?.en || '';
              const badgeContent = item.badge?.[language] || item.badge?.ar || item.badge?.en;

              return (
                <div
                  key={`${item.id}-${idx}`}
                  onClick={() => handleItemClick(item)}
                  className="inline-flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors group/item shrink-0"
                >
                  {/* Badge */}
                  {badgeContent && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 group-hover/item:bg-emerald-500/50 group-hover/item:text-white transition-colors font-arabic">
                      {badgeContent}
                    </span>
                  )}

                  {/* Icon */}
                  <ItemIcon className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 group-hover/item:text-amber-600 dark:group-hover/item:text-amber-300 transition-colors shrink-0" />

                  {/* News Text */}
                  <span className="font-arabic font-medium tracking-wide text-slate-800 dark:text-slate-100 group-hover/item:text-slate-900 dark:group-hover/item:text-white group-hover/item:underline decoration-emerald-500 underline-offset-4">
                    {textContent}
                  </span>

                  {/* Link indicator */}
                  {item.link && (
                    <span className="text-slate-500 dark:text-slate-400 group-hover/item:text-cyan-600 dark:group-hover/item:text-cyan-300 transition-colors text-[11px] flex items-center">
                      {item.link.startsWith('#') ? (
                        isRtl ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />
                      ) : (
                        <ExternalLink className="w-3 h-3" />
                      )}
                    </span>
                  )}

                  {/* Dot separator */}
                  <span className="text-emerald-500/60 mx-1.5 text-xs">✦</span>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Dismiss / Close Button */}
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          aria-label={language === 'ar' ? 'إغلاق الشريط الإخباري' : 'Dismiss news ticker'}
          className="p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors shrink-0 z-10 cursor-pointer"
          title={language === 'ar' ? 'إخفاء الشريط' : 'Hide ticker'}
        >
          <X className="w-3.5 h-3.5" />
        </button>

      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import { AppWindow, ArrowLeft, ArrowRight } from 'lucide-react';
import { Language } from '../types';
import { useCms } from '../context/CmsContext';

const DEFAULT_APP_ICON_URL = 'https://store.hea-eg.com/upload/ert0d.png';

interface HomeAppsDockProps {
  language: Language;
  onOpenApp: (appId: string) => void;
  onViewAllApps: () => void;
}

export const HomeAppsDock: React.FC<HomeAppsDockProps> = ({
  language,
  onOpenApp,
  onViewAllApps,
}) => {
  const { softwareApps, appCategories } = useCms();
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const publishedApps = useMemo(
    () =>
      [...(softwareApps || [])]
        .filter((a) => a.published !== false)
        .sort((a, b) => {
          if (Boolean(b.featured) !== Boolean(a.featured)) {
            return b.featured ? 1 : -1;
          }
          return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
        }),
    [softwareApps]
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    (appCategories || []).forEach((cat) => {
      map.set(cat.id, isAr ? cat.name.ar : cat.name.en || cat.name.ar);
    });
    return map;
  }, [appCategories, isAr]);

  if (publishedApps.length === 0) return null;

  return (
    <section className="pb-10 sm:pb-14 max-w-7xl mx-auto px-4 sm:px-6 relative z-20">
      <div className="relative rounded-3xl emerald-glass-card px-5 py-6 sm:px-8 sm:py-7 overflow-visible flex flex-col items-center text-center">
        {/* Top subtle emerald edge glint */}
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/55 to-transparent" />

        {/* Centered Header */}
        <div className="flex flex-col items-center gap-1.5 mb-6">
          <div className="inline-flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/12 border border-emerald-400/30 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shrink-0">
              <AppWindow className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-arabic">
              {isAr ? 'البرامج والتطبيقات' : 'Software & Apps'}
            </h2>
            <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              ({publishedApps.length})
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-emerald-100/65 max-w-xl">
            {isAr
              ? 'مرّر على أي أيقونة لمعرفة الاسم واضغط لفتح التطبيق وتفاصيله مباشرة'
              : 'Hover over any icon to preview its name and click to view full app details'}
          </p>
        </div>

        {/* Centered Interactive Small App Icons Strip */}
        <div className="w-full flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          {publishedApps.map((app) => {
            const title = isAr ? app.name.ar : app.name.en || app.name.ar;
            const catName = app.categoryId ? categoryMap.get(app.categoryId) : undefined;
            const iconSrc = app.iconUrl?.trim() || DEFAULT_APP_ICON_URL;

            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onOpenApp(app.id)}
                aria-label={title}
                title={title}
                className="group relative w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-slate-100/90 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/25 hover:border-emerald-400/75 hover:-translate-y-1.5 hover:shadow-[0_12px_28px_-8px_rgba(16,185,129,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-all duration-200 flex items-center justify-center p-1.5 cursor-pointer"
              >
                <img
                  src={iconSrc}
                  alt={title}
                  loading="lazy"
                  className="w-full h-full object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== DEFAULT_APP_ICON_URL) {
                      img.src = DEFAULT_APP_ICON_URL;
                    }
                  }}
                />

                {/* Hover / Focus Floating Name Tooltip */}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-40 opacity-0 scale-95 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:scale-100 group-focus-visible:translate-y-0 transition-all duration-150 whitespace-nowrap px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-[#071A1D] text-white shadow-xl border border-emerald-400/35 flex flex-col items-center"
                >
                  <span className="text-xs font-bold leading-tight text-white">{title}</span>
                  {catName && (
                    <span className="text-[10px] text-emerald-300 font-medium mt-0.5 leading-tight">
                      {catName}
                    </span>
                  )}
                  <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 rotate-45 bg-slate-900 dark:bg-[#071A1D] border-b border-e border-emerald-400/35" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered View All Action */}
        <div className="mt-6">
          <button
            type="button"
            onClick={onViewAllApps}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 dark:border-emerald-400/35 text-xs font-bold transition-all hover:shadow-[0_0_20px_-6px_rgba(16,185,129,0.45)] cursor-pointer"
          >
            <span>{isAr ? 'عرض جميع البرامج والتطبيقات' : 'View All Software & Apps'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};

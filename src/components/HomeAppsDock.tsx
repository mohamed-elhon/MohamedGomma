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
    <section className="pb-8 sm:pb-12 max-w-7xl mx-auto px-4 sm:px-6 relative z-20">
      <div className="rounded-2xl bg-white/90 dark:bg-[#111318]/90 backdrop-blur-md border border-slate-200 dark:border-white/[0.08] px-4 py-5 sm:px-6 sm:py-6 shadow-xs dark:shadow-none overflow-visible flex flex-col items-center text-center">
        {/* Centered Header */}
        <div className="flex flex-col items-center gap-1.5 mb-5">
          <div className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <AppWindow className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-arabic">
              {isAr ? 'البرامج والتطبيقات' : 'Software & Apps'}
            </h2>
            <span className="text-[11px] font-mono text-slate-500 dark:text-[#9297A3]">
              ({publishedApps.length})
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-[#9297A3]">
            {isAr
              ? 'مرّر على أي أيقونة لمعرفة الاسم واضغط لفتح التطبيق وتفاصيله مباشرة'
              : 'Hover over any icon to preview its name and click to view full app details'}
          </p>
        </div>

        {/* Centered Interactive Small App Icons Strip */}
        <div className="w-full flex flex-wrap items-center justify-center gap-3 sm:gap-4">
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
                className="group relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-100 dark:bg-[#08090B] border border-slate-200 dark:border-white/10 hover:border-indigo-500/60 dark:hover:border-indigo-400/60 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-all duration-200 flex items-center justify-center p-1.5 cursor-pointer"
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
                  className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-40 opacity-0 scale-95 translate-y-1 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:scale-100 group-focus-visible:translate-y-0 transition-all duration-150 whitespace-nowrap px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xl border border-white/10 dark:border-slate-200 flex flex-col items-center"
                >
                  <span className="text-xs font-bold leading-tight">{title}</span>
                  {catName && (
                    <span className="text-[10px] opacity-75 font-medium mt-0.5 leading-tight">
                      {catName}
                    </span>
                  )}
                  <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 rotate-45 bg-slate-900 dark:bg-white" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered View All Action */}
        <div className="mt-5">
          <button
            type="button"
            onClick={onViewAllApps}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 dark:bg-white/[0.05] dark:hover:bg-indigo-500/15 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-white/10 text-xs font-bold transition-colors cursor-pointer"
          >
            <span>{isAr ? 'عرض جميع البرامج والتطبيقات' : 'View All Software & Apps'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};

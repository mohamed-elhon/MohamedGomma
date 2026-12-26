import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  ExternalLink,
  Smartphone,
  Globe,
  Monitor,
  Layers,
  CheckCircle2,
  X,
  ArrowUpRight,
  AppWindow,
  FolderOpen,
  MessageSquare,
  Images,
} from 'lucide-react';
import { AppCategory, AppPlatform, AppPricingType, Language, SoftwareAppItem } from '../types';
import { useCms } from '../context/CmsContext';
import { ImageGalleryCarousel } from './ImageGalleryCarousel';

const DEFAULT_APP_ICON_URL = 'https://store.hea-eg.com/upload/ert0d.png';

interface AppsCatalogPageProps {
  language: Language;
  onRequestApp?: (appTitle: string) => void;
  initialAppId?: string | null;
  onClearInitialAppId?: () => void;
}

const PLATFORM_LABELS: Record<AppPlatform, { ar: string; en: string }> = {
  android: { ar: 'أندرويد', en: 'Android' },
  web: { ar: 'تطبيق ويب', en: 'Web App' },
  windows: { ar: 'ويندوز', en: 'Windows' },
  ios: { ar: 'iOS', en: 'iOS' },
  cross: { ar: 'متعدد المنصات', en: 'Cross-Platform' },
};

const PRICING_LABELS: Record<AppPricingType, { ar: string; en: string }> = {
  free: { ar: 'مجاني', en: 'Free' },
  paid: { ar: 'مدفوع', en: 'Paid' },
  freemium: { ar: 'مجاني / ترقية', en: 'Freemium' },
};

const getPlatformIcon = (platform: AppPlatform) => {
  switch (platform) {
    case 'android':
    case 'ios':
      return Smartphone;
    case 'web':
      return Globe;
    case 'windows':
      return Monitor;
    default:
      return Layers;
  }
};

export const AppsCatalogPage: React.FC<AppsCatalogPageProps> = ({
  language,
  onRequestApp,
  initialAppId,
  onClearInitialAppId,
}) => {
  const { softwareApps, appCategories, incrementSoftwareAppDownload } = useCms();
  const isAr = language === 'ar';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<AppPlatform | 'all'>('all');
  const [selectedPricing, setSelectedPricing] = useState<AppPricingType | 'all'>('all');
  const [activeApp, setActiveApp] = useState<SoftwareAppItem | null>(null);

  useEffect(() => {
    if (!initialAppId || softwareApps.length === 0) return;
    const matched = softwareApps.find((a) => a.id === initialAppId);
    if (matched) {
      setActiveApp(matched);
      onClearInitialAppId?.();
    }
  }, [initialAppId, softwareApps, onClearInitialAppId]);

  const visibleCategories = useMemo(
    () =>
      [...appCategories]
        .filter((c) => c.published !== false)
        .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)),
    [appCategories]
  );

  const publishedApps = useMemo(
    () =>
      [...softwareApps]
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
    const map = new Map<string, AppCategory>();
    appCategories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [appCategories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishedApps.forEach((app) => {
      if (app.categoryId) {
        counts[app.categoryId] = (counts[app.categoryId] || 0) + 1;
      }
    });
    return counts;
  }, [publishedApps]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedApps.filter((app) => {
      if (selectedCategory !== 'all' && app.categoryId !== selectedCategory) return false;
      if (selectedPlatform !== 'all' && app.platform !== selectedPlatform) return false;
      if (selectedPricing !== 'all' && app.pricingType !== selectedPricing) return false;
      if (!q) return true;
      const cat = categoryMap.get(app.categoryId);
      const haystack = [
        app.name?.ar,
        app.name?.en,
        app.shortDescription?.ar,
        app.shortDescription?.en,
        app.description?.ar,
        app.description?.en,
        app.version,
        cat?.name?.ar,
        cat?.name?.en,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [publishedApps, selectedCategory, selectedPlatform, selectedPricing, searchQuery, categoryMap]);

  const hasActiveFilter =
    selectedCategory !== 'all' ||
    selectedPlatform !== 'all' ||
    selectedPricing !== 'all' ||
    searchQuery.trim().length > 0;

  // Group apps by category sections when viewing the full catalog without active filters
  const groupedSections = useMemo(() => {
    if (hasActiveFilter) return [];
    const sections: Array<{
      id: string;
      title: string;
      description?: string;
      apps: SoftwareAppItem[];
    }> = [];

    const assignedIds = new Set<string>();

    visibleCategories.forEach((cat) => {
      const catApps = publishedApps.filter((a) => a.categoryId === cat.id);
      if (catApps.length > 0) {
        catApps.forEach((a) => assignedIds.add(a.id));
        sections.push({
          id: cat.id,
          title: isAr ? cat.name.ar : cat.name.en || cat.name.ar,
          description: isAr
            ? cat.description?.ar
            : cat.description?.en || cat.description?.ar,
          apps: catApps,
        });
      }
    });

    const uncategorized = publishedApps.filter((a) => !assignedIds.has(a.id));
    if (uncategorized.length > 0) {
      sections.push({
        id: '__other__',
        title: isAr ? 'برامج وتطبيقات أخرى' : 'Other Software & Apps',
        apps: uncategorized,
      });
    }

    return sections;
  }, [hasActiveFilter, visibleCategories, publishedApps, isAr]);

  const formatPricingText = (app: SoftwareAppItem) => {
    if (app.pricingType === 'free') return isAr ? 'مجاني' : 'Free';
    if (app.price && app.price > 0) {
      const curr = app.currency || (isAr ? 'ج.م' : 'EGP');
      return `${app.price.toLocaleString()} ${curr}`;
    }
    return isAr ? PRICING_LABELS[app.pricingType].ar : PRICING_LABELS[app.pricingType].en;
  };

  const handleDownloadClick = (app: SoftwareAppItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    incrementSoftwareAppDownload(app.id);
  };

  const renderAppCard = (app: SoftwareAppItem) => {
    const cat = categoryMap.get(app.categoryId);
    const title = isAr ? app.name.ar : app.name.en || app.name.ar;
    const summary = isAr
      ? app.shortDescription.ar
      : app.shortDescription.en || app.shortDescription.ar;
    const catName = cat ? (isAr ? cat.name.ar : cat.name.en || cat.name.ar) : null;
    const appImages = Array.from(
      new Set([app.coverUrl, ...(app.gallery || [])].map((u) => (u || '').trim()).filter(Boolean))
    );
    const cardPreviewImage = appImages[0];
    const resolvedIconUrl = app.iconUrl?.trim() || DEFAULT_APP_ICON_URL;

    const metaItems = [
      isAr ? PLATFORM_LABELS[app.platform].ar : PLATFORM_LABELS[app.platform].en,
      app.version ? `v${app.version.replace(/^v/i, '')}` : null,
      app.fileSize || null,
      formatPricingText(app),
    ].filter(Boolean);

    return (
      <article
        key={app.id}
        onClick={() => setActiveApp(app)}
        className="group cursor-pointer rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/[0.08] hover:border-indigo-500/40 dark:hover:border-indigo-400/40 transition-all duration-200 overflow-hidden flex flex-col"
      >
        {cardPreviewImage && (
          <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-[#08090B] border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-center p-2">
            <img
              src={cardPreviewImage}
              alt={title}
              loading="lazy"
              className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
            />
            {appImages.length > 1 && (
              <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900/80 dark:bg-black/75 backdrop-blur-md text-white text-[10px] font-bold border border-white/15">
                <Images className="w-3 h-3 text-indigo-300" />
                <span>{appImages.length}</span>
              </span>
            )}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#181B22] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden p-1">
              <img
                src={resolvedIconUrl}
                alt={title}
                className="w-full h-full object-contain"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== DEFAULT_APP_ICON_URL) {
                    img.src = DEFAULT_APP_ICON_URL;
                  }
                }}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                  {title}
                </h3>
                {app.featured && (
                  <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                    {isAr ? 'مميز' : 'Featured'}
                  </span>
                )}
              </div>

              {catName && (
                <p className="text-xs text-slate-500 dark:text-[#9297A3] mt-0.5 truncate">
                  {catName}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-[#A0A5B1] leading-relaxed mt-3.5 line-clamp-2 flex-1">
            {summary}
          </p>

          <p className="text-xs text-slate-500 dark:text-[#8E94A2] mt-4 pt-3.5 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center gap-x-1.5 gap-y-1">
            {metaItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="opacity-50">·</span>}
                <span className={idx === metaItems.length - 1 && app.pricingType === 'free' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}>
                  {item}
                </span>
              </React.Fragment>
            ))}
          </p>

          <div className="mt-4 flex items-center gap-2">
            {app.downloadUrl ? (
              <a
                href={app.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleDownloadClick(app, e)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحميل مباشر' : 'Download'}</span>
              </a>
            ) : app.demoUrl ? (
              <a
                href={app.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isAr ? 'فتح التطبيق' : 'Open App'}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveApp(app);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 text-xs font-bold transition-colors"
              >
                <span>{isAr ? 'عرض التفاصيل' : 'View Details'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveApp(app);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
            >
              {isAr ? 'التفاصيل' : 'Details'}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="py-12 md:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
          {isAr ? 'دليل البرامج والتطبيقات' : 'SOFTWARE & APPS DIRECTORY'}
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          {isAr ? 'برامج وتطبيقات' : 'Software & Apps'}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-[#9297A3] leading-relaxed">
          {isAr
            ? 'تصفح أحدث البرامج وتطبيقات الموبايل وأنظمة الويب المصنفة حسب الأقسام، مع روابط تحميل مباشرة وتفاصيل كاملة لكل إصدار.'
            : 'Explore curated mobile apps, web applications, and desktop software organized by section with direct downloads and release details.'}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-10 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr ? 'ابحث باسم البرنامج أو التطبيق أو القسم...' : 'Search by app name, category, or version...'
              }
              className="w-full ps-11 pe-4 py-3 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value as AppPlatform | 'all')}
              aria-label={isAr ? 'تصفية حسب المنصة' : 'Filter by platform'}
              className="px-3.5 py-3 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{isAr ? 'كل المنصات' : 'All Platforms'}</option>
              {(Object.keys(PLATFORM_LABELS) as AppPlatform[]).map((p) => (
                <option key={p} value={p}>
                  {isAr ? PLATFORM_LABELS[p].ar : PLATFORM_LABELS[p].en}
                </option>
              ))}
            </select>

            <select
              value={selectedPricing}
              onChange={(e) => setSelectedPricing(e.target.value as AppPricingType | 'all')}
              aria-label={isAr ? 'تصفية حسب الترخيص' : 'Filter by pricing'}
              className="px-3.5 py-3 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{isAr ? 'الكل (مجاني ومدفوع)' : 'All Pricing'}</option>
              <option value="free">{isAr ? 'مجاني' : 'Free'}</option>
              <option value="freemium">{isAr ? 'مجاني / ترقية' : 'Freemium'}</option>
              <option value="paid">{isAr ? 'مدفوع' : 'Paid'}</option>
            </select>
          </div>
        </div>

        {/* Category Section Tabs */}
        {visibleCategories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                  : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              {isAr ? 'كل الأقسام' : 'All Sections'} ({publishedApps.length})
            </button>

            {visibleCategories.map((cat) => {
              const count = categoryCounts[cat.id] || 0;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-indigo-500/40'
                  }`}
                >
                  {isAr ? cat.name.ar : cat.name.en || cat.name.ar} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content */}
      {publishedApps.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/[0.08] p-12 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <AppWindow className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {isAr ? 'لا توجد برامج أو تطبيقات منشورة حالياً' : 'No published software or apps yet'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-[#9297A3] mt-2">
            {isAr
              ? 'يمكنك إضافة الأقسام والبرامج والتطبيقات والتحكم بها مباشرة من لوحة التحكم.'
              : 'Software items and sections can be added and managed directly from the Admin Dashboard.'}
          </p>
        </div>
      ) : hasActiveFilter ? (
        filteredApps.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/[0.08] p-10 text-center max-w-lg mx-auto">
            <FolderOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'لا توجد نتائج مطابقة للبحث' : 'No matching apps found'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-[#9297A3] mt-1">
              {isAr ? 'جرب تغيير القسم أو كلمات البحث.' : 'Try adjusting your search query or section filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedPlatform('all');
                setSelectedPricing('all');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
            >
              {isAr ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApps.map(renderAppCard)}
          </div>
        )
      ) : (
        <div className="space-y-12">
          {groupedSections.map((section) => (
            <div key={section.id} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {section.title}
                  </h2>
                  {section.description && (
                    <p className="text-sm text-slate-600 dark:text-[#9297A3] mt-1">
                      {section.description}
                    </p>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-500 dark:text-[#9297A3] shrink-0">
                  {section.apps.length} {isAr ? 'تطبيق / برنامج' : section.apps.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {section.apps.map(renderAppCard)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* App Details Modal */}
      {activeApp && (() => {
        const modalImages = Array.from(
          new Set(
            [activeApp.coverUrl, ...(activeApp.gallery || [])]
              .map((u) => (u || '').trim())
              .filter(Boolean)
          )
        );
        const modalIconUrl = activeApp.iconUrl?.trim() || DEFAULT_APP_ICON_URL;
        const hasModalImages = modalImages.length > 0;

        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setActiveApp(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-2xl"
          >
            {hasModalImages && (
              <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0B0D12]">
                <ImageGalleryCarousel
                  images={modalImages}
                  alt={isAr ? activeApp.name.ar : activeApp.name.en || activeApp.name.ar}
                  language={language}
                  maxHeightClass="max-h-[400px]"
                  topRightOverlay={
                    <button
                      type="button"
                      onClick={() => setActiveApp(null)}
                      className="p-2 rounded-xl bg-black/65 hover:bg-black/85 text-white transition-colors cursor-pointer"
                      aria-label={isAr ? 'إغلاق' : 'Close'}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  }
                />
              </div>
            )}

            <div className="p-6 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#181B22] border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0 overflow-hidden p-1">
                    <img
                      src={modalIconUrl}
                      alt={isAr ? activeApp.name.ar : activeApp.name.en}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== DEFAULT_APP_ICON_URL) {
                          img.src = DEFAULT_APP_ICON_URL;
                        }
                      }}
                    />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">
                      {isAr ? activeApp.name.ar : activeApp.name.en || activeApp.name.ar}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-[#9297A3] mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                      <span>
                        {isAr
                          ? PLATFORM_LABELS[activeApp.platform].ar
                          : PLATFORM_LABELS[activeApp.platform].en}
                      </span>
                      {activeApp.version && (
                        <>
                          <span>·</span>
                          <span>v{activeApp.version.replace(/^v/i, '')}</span>
                        </>
                      )}
                      {activeApp.fileSize && (
                        <>
                          <span>·</span>
                          <span>{activeApp.fileSize}</span>
                        </>
                      )}
                      <span>·</span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {formatPricingText(activeApp)}
                      </span>
                      {typeof activeApp.downloadCount === 'number' && activeApp.downloadCount > 0 && (
                        <>
                          <span>·</span>
                          <span>
                            {activeApp.downloadCount} {isAr ? 'تحميل' : 'downloads'}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {!hasModalImages && (
                  <button
                    type="button"
                    onClick={() => setActiveApp(null)}
                    className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-400 transition-colors"
                    aria-label={isAr ? 'إغلاق' : 'Close'}
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isAr ? 'عن البرنامج / التطبيق' : 'About'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-[#B0B5C0] leading-relaxed whitespace-pre-line">
                  {(isAr
                    ? activeApp.description?.ar || activeApp.shortDescription.ar
                    : activeApp.description?.en || activeApp.shortDescription.en) ||
                    activeApp.shortDescription.ar}
                </p>
              </div>

              {((isAr ? activeApp.features?.ar : activeApp.features?.en) || []).length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr ? 'أبرز المميزات' : 'Key Features'}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {((isAr ? activeApp.features?.ar : activeApp.features?.en) || []).map(
                      (feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

              {(activeApp.requirements?.ar || activeApp.requirements?.en) && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/[0.06]">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? 'متطلبات التشغيل' : 'System Requirements'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#9297A3] leading-relaxed">
                    {isAr
                      ? activeApp.requirements?.ar || activeApp.requirements?.en
                      : activeApp.requirements?.en || activeApp.requirements?.ar}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center gap-3">
                {activeApp.downloadUrl && (
                  <a
                    href={activeApp.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleDownloadClick(activeApp)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isAr ? 'تحميل مباشر الآن' : 'Download Now'}</span>
                  </a>
                )}

                {activeApp.demoUrl && (
                  <a
                    href={activeApp.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 text-sm font-bold transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{isAr ? 'معاينة / فتح الرابط' : 'Open Live Link'}</span>
                  </a>
                )}

                {onRequestApp && (
                  <button
                    type="button"
                    onClick={() => {
                      const appTitle = isAr
                        ? activeApp.name.ar
                        : activeApp.name.en || activeApp.name.ar;
                      setActiveApp(null);
                      onRequestApp(
                        isAr ? `طلب نسخة / استفسار عن: ${appTitle}` : `App Inquiry: ${appTitle}`
                      );
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{isAr ? 'طلب نسخة / تواصل' : 'Request / Contact'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </section>
  );
};

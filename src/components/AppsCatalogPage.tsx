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
        className="group cursor-pointer rounded-3xl emerald-glass-card glass-card-hover overflow-hidden flex flex-col"
      >
        {cardPreviewImage && (
          <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-[#040D0F] border-b border-slate-200/80 dark:border-emerald-400/15 flex items-center justify-center p-2.5">
            <img
              src={cardPreviewImage}
              alt={title}
              loading="lazy"
              className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300 rounded-xl"
            />
            {appImages.length > 1 && (
              <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#051818]/85 backdrop-blur-md text-white text-[10px] font-bold border border-emerald-400/30">
                <Images className="w-3 h-3 text-emerald-300" />
                <span>{appImages.length}</span>
              </span>
            )}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/25 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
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
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors truncate font-arabic">
                  {title}
                </h3>
                {app.featured && (
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {isAr ? 'مميز' : 'Featured'}
                  </span>
                )}
              </div>

              {catName && (
                <p className="text-xs text-slate-500 dark:text-emerald-200/60 mt-0.5 truncate">
                  {catName}
                </p>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-emerald-100/65 leading-relaxed mt-3.5 line-clamp-2 flex-1">
            {summary}
          </p>

          <p className="text-xs text-slate-500 dark:text-emerald-200/60 mt-4 pt-3.5 border-t border-slate-200/70 dark:border-emerald-400/15 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono tabular-nums">
            {metaItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="opacity-45">·</span>}
                <span className={idx === metaItems.length - 1 && app.pricingType === 'free' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''}>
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
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full emerald-cta-btn text-white text-xs font-bold keep-white"
              >
                <Download className="w-3.5 h-3.5 text-white" />
                <span className="text-white">{isAr ? 'تحميل مباشر' : 'Download'}</span>
              </a>
            ) : app.demoUrl ? (
              <a
                href={app.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full emerald-cta-btn text-white text-xs font-bold keep-white"
              >
                <ExternalLink className="w-3.5 h-3.5 text-white" />
                <span className="text-white">{isAr ? 'فتح التطبيق' : 'Open App'}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveApp(app);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full emerald-cta-btn text-white text-xs font-bold cursor-pointer keep-white"
              >
                <span className="text-white">{isAr ? 'عرض التفاصيل' : 'View Details'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white" />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveApp(app);
              }}
              className="px-4 py-2.5 rounded-full bg-slate-100 dark:bg-emerald-400/10 hover:bg-emerald-50 dark:hover:bg-emerald-400/20 text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-400/25 text-xs font-bold transition-colors cursor-pointer"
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
      <div className="max-w-3xl mb-10 space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <AppWindow className="w-3.5 h-3.5" />
          <span>{isAr ? 'دليل البرامج والتطبيقات' : 'SOFTWARE & APPS DIRECTORY'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight font-arabic text-balance">
          {isAr ? 'برامج وتطبيقات' : 'Software & Apps'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-emerald-100/65 leading-relaxed">
          {isAr
            ? 'تصفح أحدث البرامج وتطبيقات الموبايل وأنظمة الويب المصنفة حسب الأقسام، مع روابط تحميل مباشرة وتفاصيل كاملة لكل إصدار.'
            : 'Explore curated mobile apps, web applications, and desktop software organized by section with direct downloads and release details.'}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-10 p-4 sm:p-5 rounded-3xl emerald-glass-card space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-emerald-300/60 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr ? 'ابحث باسم البرنامج أو التطبيق أو القسم...' : 'Search by app name, category, or version...'
              }
              className="w-full ps-11 pe-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-emerald-100/40 focus:outline-none focus:border-emerald-400 transition-colors"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value as AppPlatform | 'all')}
              aria-label={isAr ? 'تصفية حسب المنصة' : 'Filter by platform'}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 text-sm text-slate-800 dark:text-emerald-50 focus:outline-none focus:border-emerald-400"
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
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 text-sm text-slate-800 dark:text-emerald-50 focus:outline-none focus:border-emerald-400"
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
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-slate-200/70 dark:border-emerald-400/15 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all border cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#041312] font-extrabold border-emerald-400/50 shadow-[0_0_18px_-4px_rgba(16,185,129,0.5)] keep-obsidian'
                  : 'bg-slate-100 dark:bg-[#040E10] text-slate-600 dark:text-emerald-100/70 border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/45 font-bold'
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
                  className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all border cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#041312] font-extrabold border-emerald-400/50 shadow-[0_0_18px_-4px_rgba(16,185,129,0.5)] keep-obsidian'
                      : 'bg-slate-100 dark:bg-[#040E10] text-slate-600 dark:text-emerald-100/70 border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/45 font-bold'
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
        <div className="rounded-3xl emerald-glass-card p-12 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <AppWindow className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {isAr ? 'لا توجد برامج أو تطبيقات منشورة حالياً' : 'No published software or apps yet'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-emerald-100/65 mt-2">
            {isAr
              ? 'يمكنك إضافة الأقسام والبرامج والتطبيقات والتحكم بها مباشرة من لوحة التحكم.'
              : 'Software items and sections can be added and managed directly from the Admin Dashboard.'}
          </p>
        </div>
      ) : hasActiveFilter ? (
        filteredApps.length === 0 ? (
          <div className="rounded-3xl emerald-glass-card p-10 text-center max-w-lg mx-auto">
            <FolderOpen className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isAr ? 'لا توجد نتائج مطابقة للبحث' : 'No matching apps found'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-emerald-100/65 mt-1">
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
              className="mt-4 px-5 py-2 rounded-full emerald-cta-btn text-white text-xs font-bold cursor-pointer keep-white"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={() => setActiveApp(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#071618] border border-slate-200 dark:border-emerald-400/25 shadow-2xl"
          >
            {hasModalImages && (
              <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-emerald-400/15 bg-slate-50/70 dark:bg-[#040D0F]">
                <ImageGalleryCarousel
                  images={modalImages}
                  alt={isAr ? activeApp.name.ar : activeApp.name.en || activeApp.name.ar}
                  language={language}
                  maxHeightClass="max-h-[400px]"
                  topRightOverlay={
                    <button
                      type="button"
                      onClick={() => setActiveApp(null)}
                      className="p-2 rounded-full bg-black/65 hover:bg-black/85 text-white transition-colors cursor-pointer"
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
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/25 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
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
                    <h2 className="text-xl font-black text-slate-900 dark:text-white font-arabic">
                      {isAr ? activeApp.name.ar : activeApp.name.en || activeApp.name.ar}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-emerald-100/65 mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono tabular-nums">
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
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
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
                    className="p-2 rounded-full bg-slate-100 dark:bg-emerald-400/10 hover:bg-slate-200 dark:hover:bg-emerald-400/20 text-slate-500 dark:text-emerald-200 transition-colors cursor-pointer"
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
                <p className="text-sm text-slate-600 dark:text-emerald-50/80 leading-relaxed whitespace-pre-line">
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
                          className="flex items-start gap-2 text-sm text-slate-700 dark:text-emerald-50/85"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

              {(activeApp.requirements?.ar || activeApp.requirements?.en) && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20">
                  <p className="text-xs font-bold text-slate-700 dark:text-emerald-300 mb-1">
                    {isAr ? 'متطلبات التشغيل' : 'System Requirements'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/70 leading-relaxed">
                    {isAr
                      ? activeApp.requirements?.ar || activeApp.requirements?.en
                      : activeApp.requirements?.en || activeApp.requirements?.ar}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-emerald-400/15 flex flex-wrap items-center gap-3">
                {activeApp.downloadUrl && (
                  <a
                    href={activeApp.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleDownloadClick(activeApp)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full emerald-cta-btn text-white text-sm font-bold keep-white"
                  >
                    <Download className="w-4 h-4 text-white" />
                    <span className="text-white">{isAr ? 'تحميل مباشر الآن' : 'Download Now'}</span>
                  </a>
                )}

                {activeApp.demoUrl && (
                  <a
                    href={activeApp.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500/12 hover:bg-emerald-500/22 text-emerald-700 dark:text-emerald-200 border border-emerald-400/35 text-sm font-bold transition-colors"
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
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-emerald-400/10 hover:bg-slate-200 dark:hover:bg-emerald-400/20 text-slate-800 dark:text-emerald-100 border border-slate-200 dark:border-emerald-400/25 text-sm font-semibold transition-colors cursor-pointer"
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

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, Language } from '../types';
import { useCms } from '../context/CmsContext';
import { translations } from '../data/translations';
import { initialCategories } from '../data/seedData';
import { CaseStudyModal } from './CaseStudyModal';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  FolderGit2,
  RefreshCw,
  Layers,
  Search,
  X,
  ExternalLink,
  SlidersHorizontal,
  Star,
  Images,
} from 'lucide-react';

interface ProjectExplorerProps {
  language: Language;
  onContactClick: () => void;
  mode?: 'preview' | 'page';
  onViewAllClick?: () => void;
}

const PREVIEW_LIMIT = 6;
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop';

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  language,
  onContactClick,
  mode = 'page',
  onViewAllClick,
}) => {
  const { projects, categories } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const t = translations[language];
  const isRtl = language === 'ar';
  const isPreview = mode === 'preview';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const publishedProjects = useMemo(
    () => (projects ?? []).filter((p) => p.published !== false),
    [projects]
  );

  const effectiveCategories =
    categories && categories.length > 0 ? categories : initialCategories;

  const getCategoryCount = (slug: string) => {
    if (slug === 'all') return publishedProjects.length;
    return publishedProjects.filter(
      (p) => p.category === slug || (p as any).categorySlug === slug
    ).length;
  };

  const filterButtons = useMemo(
    () => [
      { id: 'all', label: t.work.filterAll, count: getCategoryCount('all') },
      ...effectiveCategories.map((c) => ({
        id: c.slug,
        label: c.name?.[language] || c.name?.ar || c.name?.en || c.slug,
        count: getCategoryCount(c.slug),
      })),
    ],
    [effectiveCategories, publishedProjects, language, t.work.filterAll]
  );

  const filteredProjects = useMemo(() => {
    if (isPreview) return publishedProjects;
    const query = searchQuery.trim().toLowerCase();

    return publishedProjects.filter((p) => {
      const categoryMatch =
        selectedCategory === 'all' ||
        p.category === selectedCategory ||
        (p as any).categorySlug === selectedCategory;

      if (!categoryMatch) return false;
      if (!query) return true;

      const haystack = [
        p.title?.ar,
        p.title?.en,
        p.shortDescription?.ar,
        p.shortDescription?.en,
        p.categoryLabel?.ar,
        p.categoryLabel?.en,
        ...(p.technologies || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [publishedProjects, selectedCategory, searchQuery, isPreview]);

  const displayedProjects = isPreview
    ? publishedProjects.slice(0, PREVIEW_LIMIT)
    : filteredProjects;

  const remainingCount = Math.max(0, publishedProjects.length - PREVIEW_LIMIT);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <section
      id="work"
      className={
        isPreview
          ? 'py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 relative'
          : 'pt-8 pb-16 sm:pt-12 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 relative min-h-[70vh]'
      }
    >
      {/* Header Area */}
      {isPreview ? (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 sm:mb-9 gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.work.sectionLabel}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-arabic text-balance">
              {t.work.title}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/65 leading-relaxed">
              {t.work.subtitle}
            </p>
          </div>

          {onViewAllClick && (
            <button
              type="button"
              onClick={onViewAllClick}
              className="self-start sm:self-end inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/85 dark:bg-[#07181A]/85 hover:bg-emerald-500/15 text-slate-800 dark:text-emerald-200 border border-slate-200 dark:border-emerald-400/30 hover:border-emerald-400/70 text-xs font-bold transition-all cursor-pointer shrink-0 shadow-xs hover:shadow-[0_0_20px_-6px_rgba(16,185,129,0.45)]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{isRtl ? 'صفحة المشاريع والفلاتر' : 'All Projects & Filters'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        /* Dedicated Projects Page Header & Filter Toolbar */
        <div className="mb-8 sm:mb-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <Layers className="w-3.5 h-3.5" />
                <span>{isRtl ? 'معرض الأعمال الكامل' : 'Complete Projects Showcase'}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-arabic text-balance">
                {t.work.title}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/65 leading-relaxed">
                {t.work.subtitle}
              </p>
            </div>

            {/* Summary Stats */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-2xl emerald-glass-card text-center">
                <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums leading-none">
                  {publishedProjects.length}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-emerald-100/60 mt-1">
                  {isRtl ? 'إجمالي المشاريع' : 'Total Projects'}
                </div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl emerald-glass-card text-center">
                <div className="text-lg font-black text-slate-900 dark:text-white font-mono tabular-nums leading-none">
                  {effectiveCategories.length}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-emerald-100/60 mt-1">
                  {isRtl ? 'تصنيفات' : 'Categories'}
                </div>
              </div>
            </div>
          </div>

          {/* Search & Category Filter Card */}
          <div className="p-4 sm:p-5 rounded-3xl emerald-glass-card space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-emerald-300/60 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isRtl
                      ? 'ابحث باسم المشروع أو التقنية (مثل: React, CRM, متجر)...'
                      : 'Search by project title, keyword, or tech stack...'
                  }
                  className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-emerald-100/40 focus:outline-none focus:border-emerald-400 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-emerald-400/15 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 px-1">
                <span className="text-[11px] sm:text-xs text-slate-500 dark:text-emerald-100/65 font-mono tabular-nums">
                  {t.work.showingProjects}{' '}
                  <strong className="text-slate-900 dark:text-white font-bold">
                    {filteredProjects.length}
                  </strong>{' '}
                  {t.work.ofProjects}{' '}
                  <strong className="text-slate-900 dark:text-white font-bold">
                    {publishedProjects.length}
                  </strong>
                </span>
                {(selectedCategory !== 'all' || searchQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{isRtl ? 'إعادة ضبط' : 'Reset'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-200/70 dark:border-emerald-400/15">
              {filterButtons.map((btn) => {
                const isActive = selectedCategory === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setSelectedCategory(btn.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#041312] font-extrabold shadow-[0_0_18px_-4px_rgba(16,185,129,0.5)] keep-obsidian'
                        : 'bg-slate-100 dark:bg-[#040E10] text-slate-700 dark:text-emerald-100/70 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/45 font-semibold'
                    }`}
                  >
                    <span>{btn.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono tabular-nums leading-none ${
                        isActive
                          ? 'bg-black/15 text-[#041312]'
                          : 'bg-slate-200/80 dark:bg-emerald-400/10 text-slate-600 dark:text-emerald-300'
                      }`}
                    >
                      {btn.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Projects Grid or Friendly Empty State */}
      {displayedProjects.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-3xl emerald-glass-card text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-400/30 flex items-center justify-center mx-auto">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {isRtl
              ? 'لا توجد مشاريع مطابقة للبحث أو التصنيف المحدد'
              : 'No projects match your current filter'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-emerald-100/65">
            {isRtl
              ? 'يمكنك عرض جميع المشاريع أو تجربة تصنيف آخر للاطلاع على سابقة الأعمال.'
              : 'Reset filters or choose another category to explore all portfolio projects.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-full emerald-cta-btn text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer keep-white"
          >
            <RefreshCw className="w-3.5 h-3.5 text-white" />
            <span className="text-white">{isRtl ? 'عرض كافة المشاريع' : 'Show All Projects'}</span>
          </button>
        </div>
      ) : (
        <>
          {/* 3-Column Obsidian Emerald-Glass Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            <AnimatePresence mode="popLayout">
              {displayedProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.24) }}
                  onClick={() => setActiveProject(project)}
                  className="w-full rounded-3xl emerald-glass-card glass-card-hover overflow-hidden flex flex-col justify-between group cursor-pointer"
                >
                  {/* Card Media Banner (Full Uncropped Image Preserved) */}
                  <div className="relative h-52 sm:h-56 overflow-hidden bg-slate-100 dark:bg-[#040D0F] border-b border-slate-200/70 dark:border-emerald-400/15 flex items-center justify-center p-2.5">
                    <img
                      src={project.image || FALLBACK_IMAGE}
                      alt={
                        project.title?.[language] ||
                        project.title?.ar ||
                        project.title?.en ||
                        ''
                      }
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 protected-image select-none rounded-xl"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onContextMenu={(e) => {
                        e.preventDefault();
                      }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                      }}
                    />

                    {/* Category Badge */}
                    <div className="absolute top-3 start-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#051818]/90 backdrop-blur-md text-emerald-300 border border-emerald-400/35 shadow-md">
                        {project.categoryLabel?.[language] ||
                          project.categoryLabel?.ar ||
                          project.categoryLabel?.en ||
                          ''}
                      </span>
                      {project.featured && (
                        <span
                          className="p-1.5 rounded-full bg-amber-400/95 text-slate-950 shadow-sm"
                          title={isRtl ? 'مشروع مميز' : 'Featured Project'}
                        >
                          <Star className="w-2.5 h-2.5 fill-current" />
                        </span>
                      )}
                    </div>

                    {/* Year */}
                    <div className="absolute top-3 end-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono tabular-nums bg-[#051818]/85 backdrop-blur-md text-emerald-100/85 border border-emerald-400/20">
                        {project.year}
                      </span>
                    </div>

                    {/* Multi-Image Indicator */}
                    {Array.isArray(project.gallery) && project.gallery.filter(Boolean).length > 0 && (
                      <div className="absolute bottom-3 end-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#051818]/85 backdrop-blur-md text-white text-[10px] font-bold border border-emerald-400/30">
                          <Images className="w-3 h-3 text-emerald-300" />
                          <span>{1 + project.gallery.filter((u) => u && u !== project.image).length}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-snug line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors font-arabic">
                        {project.title?.[language] ||
                          project.title?.ar ||
                          project.title?.en ||
                          ''}
                      </h3>

                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-emerald-100/65 mt-2 line-clamp-2 leading-relaxed">
                        {project.shortDescription?.[language] ||
                          project.shortDescription?.ar ||
                          project.shortDescription?.en ||
                          ''}
                      </p>
                    </div>

                    {/* Tech Metadata & Action Row */}
                    <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-emerald-400/15 space-y-3">
                      {(project.technologies || []).length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] font-mono text-slate-500 dark:text-emerald-200/60">
                          {(project.technologies || []).slice(0, 3).map((tech, idx) => (
                            <React.Fragment key={idx}>
                              {idx > 0 && <span className="opacity-45">·</span>}
                              <span>{tech}</span>
                            </React.Fragment>
                          ))}
                          {(project.technologies || []).length > 3 && (
                            <>
                              <span className="opacity-45">·</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                +{project.technologies.length - 3}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveProject(project);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-500 dark:group-hover:text-emerald-300 transition-colors cursor-pointer"
                        >
                          <span>{t.work.viewProject}</span>
                          <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
                        </button>

                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={t.work.liveDemo}
                            className="p-2 rounded-full bg-slate-100 dark:bg-emerald-400/10 hover:bg-emerald-500 text-slate-600 dark:text-emerald-300 hover:text-white border border-slate-200 dark:border-emerald-400/25 transition-colors shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>

          {/* Home Preview Footer CTA -> Dedicated Projects Page */}
          {isPreview && onViewAllClick && (
            <div className="mt-9 sm:mt-11 flex flex-col items-center justify-center gap-3">
              <div className="text-xs text-slate-500 dark:text-emerald-100/60 font-mono tabular-nums">
                {t.work.showingProjects}{' '}
                <strong className="text-slate-900 dark:text-white font-bold">
                  {displayedProjects.length}
                </strong>{' '}
                {t.work.ofProjects}{' '}
                <strong className="text-slate-900 dark:text-white font-bold">
                  {publishedProjects.length}
                </strong>{' '}
                {t.work.projectsCount}
              </div>

              <button
                type="button"
                onClick={onViewAllClick}
                className="group inline-flex items-center gap-2.5 px-7 py-3 rounded-full emerald-cta-btn text-white font-bold text-xs sm:text-sm cursor-pointer keep-white"
              >
                <Layers className="w-4 h-4 text-white" />
                <span className="text-white">
                  {remainingCount > 0
                    ? isRtl
                      ? `المزيد من المشاريع (+${remainingCount})`
                      : `More Projects (+${remainingCount})`
                    : isRtl
                    ? 'عرض صفحة المشاريع والفلاتر'
                    : 'Explore Projects Page & Filters'}
                </span>
                <ArrowIcon className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Case Study Detailed Modal / Bottom Sheet */}
      <CaseStudyModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        language={language}
        onContactClick={onContactClick}
      />
    </section>
  );
};

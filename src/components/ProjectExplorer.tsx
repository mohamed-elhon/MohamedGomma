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

  // Public published projects (ordered by CMS sortOrder)
  const publishedProjects = useMemo(
    () => (projects ?? []).filter((p) => p.published !== false),
    [projects]
  );

  const effectiveCategories =
    categories && categories.length > 0 ? categories : initialCategories;

  // Calculate project counts per category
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.work.sectionLabel}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-arabic">
              {t.work.title}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9297A3] mt-1.5 leading-relaxed">
              {t.work.subtitle}
            </p>
          </div>

          {onViewAllClick && (
            <button
              type="button"
              onClick={onViewAllClick}
              className="self-start sm:self-end inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#111318] hover:bg-emerald-600 text-slate-800 dark:text-zinc-200 hover:text-white border border-slate-200 dark:border-white/10 text-xs font-bold transition-all cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {isRtl ? 'صفحة المشاريع والفلاتر' : 'All Projects & Filters'}
              </span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        /* Dedicated Projects Page Header & Filter Toolbar */
        <div className="mb-8 sm:mb-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-3">
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {isRtl ? 'معرض الأعمال الكامل' : 'Complete Projects Showcase'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-arabic">
                {t.work.title}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9297A3] mt-2 leading-relaxed">
                {t.work.subtitle}
              </p>
            </div>

            {/* Summary Stats Badges */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="px-3.5 py-2 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 text-center shadow-xs">
                <div className="text-base sm:text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono leading-none">
                  {publishedProjects.length}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-[#9297A3] mt-1">
                  {isRtl ? 'إجمالي المشاريع' : 'Total Projects'}
                </div>
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 text-center shadow-xs">
                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono leading-none">
                  {effectiveCategories.length}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-[#9297A3] mt-1">
                  {isRtl ? 'تصنيفات' : 'Categories'}
                </div>
              </div>
            </div>
          </div>

          {/* Search & Category Filter Card */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 shadow-xs space-y-3.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Box */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isRtl
                      ? 'ابحث باسم المشروع أو التقنية (مثل: React, CRM, متجر)...'
                      : 'Search by project title, keyword, or tech stack...'
                  }
                  className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={isRtl ? 'مسح البحث' : 'Clear search'}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Active Result Counter & Reset */}
              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 px-1">
                <span className="text-[11px] sm:text-xs text-slate-500 dark:text-[#9297A3] font-mono">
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
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{isRtl ? 'إعادة ضبط' : 'Reset'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100 dark:border-white/5">
              {filterButtons.map((btn) => {
                const isActive = selectedCategory === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setSelectedCategory(btn.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-600 text-white font-semibold shadow-sm shadow-emerald-950/30 border border-emerald-500/40'
                        : 'bg-slate-100 dark:bg-[#08090B] text-slate-700 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5 hover:border-emerald-500/30'
                    }`}
                  >
                    <span>{btn.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono leading-none ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 dark:bg-white/5 text-slate-600 dark:text-zinc-400'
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
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {isRtl
              ? 'لا توجد مشاريع مطابقة للبحث أو التصنيف المحدد'
              : 'No projects match your current filter'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-[#9297A3]">
            {isRtl
              ? 'يمكنك عرض جميع المشاريع أو تجربة تصنيف آخر للاطلاع على سابقة الأعمال.'
              : 'Reset filters or choose another category to explore all portfolio projects.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isRtl ? 'عرض كافة المشاريع' : 'Show All Projects'}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Compact 3-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            <AnimatePresence mode="popLayout">
              {displayedProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.24) }}
                  onClick={() => setActiveProject(project)}
                  className="w-full rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 hover:border-emerald-500/40 overflow-hidden flex flex-col justify-between glass-card-hover group shadow-xs dark:shadow-none cursor-pointer transition-all"
                >
                  {/* Card Media Banner (Full Image Display) */}
                  <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100 dark:bg-[#08090B] border-b border-slate-200/70 dark:border-white/5 flex items-center justify-center p-2">
                    <img
                      src={project.image || FALLBACK_IMAGE}
                      alt={
                        project.title?.[language] ||
                        project.title?.ar ||
                        project.title?.en ||
                        ''
                      }
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 protected-image select-none"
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
                    <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-900/85 dark:bg-[#08090B]/85 backdrop-blur-md text-emerald-300 border border-white/10">
                        {project.categoryLabel?.[language] ||
                          project.categoryLabel?.ar ||
                          project.categoryLabel?.en ||
                          ''}
                      </span>
                      {project.featured && (
                        <span
                          className="p-1 rounded-lg bg-amber-500/90 text-slate-950 shadow-xs"
                          title={isRtl ? 'مشروع مميز' : 'Featured Project'}
                        >
                          <Star className="w-2.5 h-2.5 fill-current" />
                        </span>
                      )}
                    </div>

                    {/* Year Badge */}
                    <div className="absolute top-2.5 end-2.5">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono bg-slate-900/75 dark:bg-[#08090B]/75 backdrop-blur-md text-slate-200 dark:text-[#9297A3] border border-white/10">
                        {project.year}
                      </span>
                    </div>

                    {/* Multi-Image Indicator */}
                    {Array.isArray(project.gallery) && project.gallery.filter(Boolean).length > 0 && (
                      <div className="absolute bottom-2.5 end-2.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900/80 dark:bg-black/75 backdrop-blur-md text-white text-[10px] font-bold border border-white/15">
                          <Images className="w-3 h-3 text-emerald-300" />
                          <span>{1 + project.gallery.filter((u) => u && u !== project.image).length}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Compact Card Content */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white tracking-tight leading-snug line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors font-arabic">
                        {project.title?.[language] ||
                          project.title?.ar ||
                          project.title?.en ||
                          ''}
                      </h3>

                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-[#9297A3] mt-1.5 line-clamp-2 leading-relaxed">
                        {project.shortDescription?.[language] ||
                          project.shortDescription?.ar ||
                          project.shortDescription?.en ||
                          ''}
                      </p>
                    </div>

                    {/* Tech Stack & Compact Action Row */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/5 space-y-2.5">
                      <div className="flex flex-wrap gap-1">
                        {(project.technologies || []).slice(0, 3).map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#08090B] text-[10px] font-mono text-slate-600 dark:text-[#9297A3] border border-slate-200/80 dark:border-white/5"
                          >
                            {tech}
                          </span>
                        ))}
                        {(project.technologies || []).length > 3 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#08090B] text-[10px] font-mono text-slate-500 dark:text-zinc-500 border border-slate-200/80 dark:border-white/5">
                            +{project.technologies.length - 3}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveProject(project);
                          }}
                          className="flex-1 inline-flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-600/10 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-400 hover:text-white text-[11px] font-bold transition-all border border-emerald-200 dark:border-emerald-500/20 cursor-pointer"
                        >
                          <span>{t.work.viewProject}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </button>

                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={t.work.liveDemo}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-emerald-600 text-slate-600 dark:text-zinc-300 hover:text-white border border-slate-200 dark:border-white/10 transition-colors shrink-0"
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
            <div className="mt-8 sm:mt-10 flex flex-col items-center justify-center gap-3">
              <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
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
                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/30 hover:-translate-y-0.5 active:translate-y-0 transition-all border border-emerald-400/30 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-100 group-hover:rotate-6 transition-transform" />
                <span>
                  {remainingCount > 0
                    ? isRtl
                      ? `المزيد من المشاريع (+${remainingCount})`
                      : `More Projects (+${remainingCount})`
                    : isRtl
                    ? 'عرض صفحة المشاريع والفلاتر'
                    : 'Explore Projects Page & Filters'}
                </span>
                <ArrowIcon className="w-4 h-4 text-emerald-100 group-hover:translate-x-0.5 transition-transform" />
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

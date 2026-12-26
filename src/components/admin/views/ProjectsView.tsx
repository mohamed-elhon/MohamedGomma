import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  EyeOff,
  Star,
  Copy,
  Edit,
  Trash2,
  ExternalLink,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  FolderGit2,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { Project, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface ProjectsViewProps {
  language: Language;
  onEditProject: (project: Project) => void;
  onNewProject: () => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  language,
  onEditProject,
  onNewProject,
}) => {
  const {
    projects,
    categories,
    deleteProject,
    toggleProjectPublished,
    toggleProjectFeatured,
    saveProject,
    reorderProjects,
    showToast,
  } = useCms();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'featured'>('all');
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const isAr = language === 'ar';

  const filteredProjects = projects.filter((p) => {
    const titleMatch =
      (p.title?.ar || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.title?.en || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.technologies || []).some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const categoryMatch = selectedCategory === 'all' || p.category === selectedCategory;

    let statusMatch = true;
    if (statusFilter === 'published') statusMatch = p.published !== false;
    if (statusFilter === 'draft') statusMatch = p.published === false;
    if (statusFilter === 'featured') statusMatch = !!p.featured;

    return titleMatch && categoryMatch && statusMatch;
  });

  const handleTogglePublished = async (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const nextVal = !(project.published !== false);
      await toggleProjectPublished(project.id, nextVal);
      showToast(
        isAr
          ? nextVal
            ? 'تم نشر المشروع بالموقع العام'
            : 'تم تحويل المشروع إلى مسودة'
          : nextVal
          ? 'Project published'
          : 'Project set to draft',
        'success'
      );
    } catch {
      showToast(isAr ? 'فشل تحديث الحالة' : 'Failed to update status', 'error');
    }
  };

  const handleToggleFeatured = async (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const nextVal = !project.featured;
      await toggleProjectFeatured(project.id, nextVal);
      showToast(
        isAr
          ? nextVal
            ? 'تم تمييز المشروع'
            : 'تم إلغاء التمييز'
          : nextVal
          ? 'Project featured'
          : 'Project unfeatured',
        'success'
      );
    } catch {
      showToast(isAr ? 'فشل التحديث' : 'Failed to update', 'error');
    }
  };

  const handleDuplicate = async (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const maxOrder = projects.reduce((max, p) => Math.max(max, p.sortOrder ?? 0), projects.length);
      const duplicated: Project = {
        ...project,
        id: `proj-${Date.now()}`,
        title: {
          ar: `${project.title.ar} (نسخة)`,
          en: `${project.title.en} (Copy)`,
        },
        published: false,
        featured: false,
        sortOrder: maxOrder + 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await saveProject(duplicated);
      showToast(isAr ? 'تم نسخ المشروع بنجاح!' : 'Project duplicated successfully!', 'success');
    } catch {
      showToast(isAr ? 'فشل نسخ المشروع' : 'Failed to duplicate project', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف المشروع' : 'Failed to delete project', 'error');
    }
  };

  const handleMoveOrder = async (project: Project, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReordering) return;

    const visibleIndex = filteredProjects.findIndex((p) => p.id === project.id);
    if (visibleIndex < 0) return;

    const neighborIndex = direction === 'up' ? visibleIndex - 1 : visibleIndex + 1;
    if (neighborIndex < 0 || neighborIndex >= filteredProjects.length) return;

    const neighborProject = filteredProjects[neighborIndex];
    const masterIds = projects.map((p) => p.id);
    const masterIdxA = masterIds.indexOf(project.id);
    const masterIdxB = masterIds.indexOf(neighborProject.id);
    if (masterIdxA < 0 || masterIdxB < 0) return;

    const nextIds = [...masterIds];
    nextIds[masterIdxA] = neighborProject.id;
    nextIds[masterIdxB] = project.id;

    setIsReordering(true);
    try {
      await reorderProjects(nextIds);
      showToast(isAr ? 'تم تحديث وحفظ الترتيب بنجاح' : 'Sort order updated & saved', 'success');
    } catch {
      showToast(isAr ? 'فشل تعديل الترتيب' : 'Failed to reorder', 'error');
    } finally {
      setIsReordering(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'إدارة المشاريع والأعمال' : 'Project Portfolio Management'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? `إجمالي المشاريع: ${projects.length} | المعروض حالياً: ${filteredProjects.length}`
              : `Total projects: ${projects.length} | Displayed: ${filteredProjects.length}`}
          </p>
        </div>

        <button
          onClick={onNewProject}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'مشروع جديد' : 'Add Project'}</span>
        </button>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="p-4 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث بالعنوان، التقنية، الوصف...' : 'Search projects, tech, tools...'}
              className="w-full ps-9 pe-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Status Filters */}
          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
              }`}
            >
              {isAr ? 'الكل' : 'All'}
            </button>
            <button
              onClick={() => setStatusFilter('published')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'published'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
              }`}
            >
              {isAr ? 'المنشورة' : 'Published'}
            </button>
            <button
              onClick={() => setStatusFilter('featured')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'featured'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
              }`}
            >
              {isAr ? 'المميزة ⭐' : 'Featured ⭐'}
            </button>
            <button
              onClick={() => setStatusFilter('draft')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'draft'
                  ? 'bg-zinc-700 text-white'
                  : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
              }`}
            >
              {isAr ? 'المسودات' : 'Drafts'}
            </button>
          </div>
        </div>

        {/* Categories Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-white/10 text-white'
                : 'text-[#9297A3] hover:text-white'
            }`}
          >
            {isAr ? 'جميع التصنيفات' : 'All Categories'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-[#9297A3] hover:text-white'
              }`}
            >
              {isAr ? cat.name.ar : cat.name.en}
            </button>
          ))}
        </div>
      </div>

      {/* Projects List / Table */}
      {filteredProjects.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-[#111318] border border-white/5 space-y-3">
          <FolderGit2 className="w-10 h-10 mx-auto text-[#9297A3] opacity-30" />
          <p className="text-xs text-[#9297A3]">
            {isAr ? 'لم يتم العثور على مشاريع تطابق البحث.' : 'No projects match your filter.'}
          </p>
          <button
            onClick={onNewProject}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
          >
            {isAr ? 'إضافة مشروع جديد' : 'Create First Project'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((project, idx) => {
            const isPublished = project.published !== false;
            const isFeatured = !!project.featured;

            return (
              <div
                key={project.id}
                onClick={() => onEditProject(project)}
                className="p-4 rounded-2xl bg-[#111318] border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Left: Thumbnail & Info */}
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  {/* Reorder buttons + Order number */}
                  <div
                    className="flex items-center gap-1.5 text-[#9297A3] shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="w-6 text-center text-[11px] font-mono font-bold text-indigo-400/90 bg-indigo-500/10 border border-indigo-500/20 rounded-md py-0.5">
                      #{idx + 1}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => handleMoveOrder(project, 'up', e)}
                        disabled={idx === 0 || isReordering}
                        title={isAr ? 'نقل للأعلى' : 'Move up'}
                        className="p-1 rounded hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleMoveOrder(project, 'down', e)}
                        disabled={idx === filteredProjects.length - 1 || isReordering}
                        title={isAr ? 'نقل للأسفل' : 'Move down'}
                        className="p-1 rounded hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail */}
                  <div className="w-16 h-12 rounded-xl bg-[#08090B] border border-white/10 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                    <img
                      src={project.image}
                      alt={project.title?.ar || project.title?.en || ''}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                  </div>

                  {/* Title & Metadata */}
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-400 transition-colors truncate font-arabic">
                        {isAr ? (project.title?.ar || project.title?.en || '') : (project.title?.en || project.title?.ar || '')}
                      </h3>

                      {isFeatured && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-400">
                          ⭐ {isAr ? 'مميز' : 'Featured'}
                        </span>
                      )}

                      {!isPublished && (
                        <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[10px] font-medium text-zinc-400">
                          {isAr ? 'مسودة' : 'Draft'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-[#9297A3] flex-wrap">
                      <span>{isAr ? (project.categoryLabel?.ar || project.categoryLabel?.en || '') : (project.categoryLabel?.en || project.categoryLabel?.ar || '')}</span>
                      <span>•</span>
                      <span className="font-mono">{project.year}</span>
                      <span>•</span>
                      <span className="truncate max-w-[200px]">
                        {(project.technologies || []).slice(0, 3).join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Action Buttons */}
                <div
                  className="flex items-center gap-1.5 self-end sm:self-center shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Publish Switch */}
                  <button
                    onClick={(e) => handleTogglePublished(project, e)}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                      isPublished
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'
                    }`}
                    title={isPublished ? (isAr ? 'إلغاء النشر' : 'Unpublish') : isAr ? 'نشر بالموقع' : 'Publish'}
                  >
                    {isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>

                  {/* Featured Switch */}
                  <button
                    onClick={(e) => handleToggleFeatured(project, e)}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                      isFeatured
                        ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20'
                        : 'bg-[#08090B] border-white/5 text-zinc-500 hover:text-white'
                    }`}
                    title={isAr ? 'تثبيت كمشروع مميز' : 'Toggle Featured'}
                  >
                    <Star className="w-4 h-4" fill={isFeatured ? 'currentColor' : 'none'} />
                  </button>

                  {/* Duplicate */}
                  <button
                    onClick={(e) => handleDuplicate(project, e)}
                    className="p-2 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                    title={isAr ? 'نسخ المشروع' : 'Duplicate'}
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  {/* Live Link */}
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                      title={isAr ? 'فتح الرابط الخارجي' : 'Open Link'}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  {/* Edit */}
                  <button
                    onClick={() => onEditProject(project)}
                    className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-md shadow-indigo-900/20"
                    title={isAr ? 'تعديل كامل' : 'Edit Project'}
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget(project);
                    }}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                    title={isAr ? 'حذف المشروع' : 'Delete Project'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف المشروع نهائياً' : 'Delete Project Permanently'}
        message={
          isAr
            ? `هل أنت متأكد من رغبتك في حذف مشروع "${deleteTarget?.title?.ar || deleteTarget?.title?.en || ''}"؟ لا يمكن التراجع عن هذه العملية.`
            : `Are you sure you want to delete "${deleteTarget?.title?.en || deleteTarget?.title?.ar || ''}"? This action cannot be undone.`
        }
        confirmLabel={isAr ? 'نعم، احذف المشروع' : 'Yes, Delete Project'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

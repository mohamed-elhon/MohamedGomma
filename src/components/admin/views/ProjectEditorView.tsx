import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Trash2,
  Image as ImageIcon,
  Plus,
  X,
  Star,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  Code2,
  Link2,
  FileText,
  Check,
  Upload,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Images,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { uploadFileToPhpHost } from '../../../services/uploaderService';
import { Project, Language, ProjectCategory } from '../../../types';
import { MediaPickerModal } from '../MediaPickerModal';
import { ConfirmDialog } from '../ConfirmDialog';

interface ProjectEditorViewProps {
  project: Project | null;
  language: Language;
  onBack: () => void;
}

export const ProjectEditorView: React.FC<ProjectEditorViewProps> = ({
  project,
  language,
  onBack,
}) => {
  const { projects, categories, settings, showToast } = useCms();
  const isAr = language === 'ar';
  const isEditing = !!project?.id;

  // Form State
  const [formData, setFormData] = useState<Project>(() => {
    if (project) return { ...project, gallery: Array.isArray(project.gallery) ? [...project.gallery] : [] };
    const maxOrder = projects.reduce((max, p) => Math.max(max, p.sortOrder ?? 0), projects.length);
    return {
      id: `proj-${Date.now()}`,
      title: { ar: '', en: '' },
      category: 'web',
      categoryLabel: { ar: 'مواقع وأنظمة CRM', en: 'Web & CRM Systems' },
      shortDescription: { ar: '', en: '' },
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
      gallery: [],
      technologies: ['HTML5 / CSS3', 'JavaScript', 'PHP / MySQL'],
      year: new Date().getFullYear().toString(),
      status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active in Production' },
      metrics: { ar: '', en: '' },
      demoUrl: '',
      githubUrl: '',
      videoUrl: '',
      behanceUrl: '',
      clientName: '',
      caseStudy: {
        challenge: { ar: '', en: '' },
        concept: { ar: '', en: '' },
        design: { ar: '', en: '' },
        development: { ar: '', en: '' },
        result: { ar: '', en: '' },
      },
      featured: false,
      published: true,
      sortOrder: maxOrder + 1,
    };
  });

  const [activeTab, setActiveTab] = useState<'basic' | 'casestudy' | 'media' | 'links'>('basic');
  const [caseStudyStep, setCaseStudyStep] = useState<'challenge' | 'concept' | 'design' | 'development' | 'result'>('challenge');
  const [techInput, setTechInput] = useState('');
  const [galleryInput, setGalleryInput] = useState('');
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'cover' | 'gallery'>('cover');
  const [isSaving, setIsSaving] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  const handleAddGalleryUrl = () => {
    const cleanUrl = galleryInput.trim();
    if (!cleanUrl) return;
    setFormData((prev) => {
      const existing = prev.gallery || [];
      if (existing.includes(cleanUrl)) return prev;
      return { ...prev, gallery: [...existing, cleanUrl] };
    });
    setGalleryInput('');
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setIsUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const result = await uploadFileToPhpHost(file, settings?.uploadServer);
        if (result?.url) uploadedUrls.push(result.url);
      }
      if (uploadedUrls.length > 0) {
        setFormData((prev) => {
          const existing = prev.gallery || [];
          const merged = [...existing];
          uploadedUrls.forEach((url) => {
            if (!merged.includes(url)) merged.push(url);
          });
          return { ...prev, gallery: merged };
        });
        showToast(
          isAr
            ? `تم رفع ${uploadedUrls.length} صورة وإضافتها للمعرض بنجاح`
            : `Uploaded ${uploadedUrls.length} image(s) to gallery`,
          'success'
        );
      }
    } catch {
      showToast(
        isAr ? 'تعذر رفع بعض الصور، يمكنك لصق الروابط مباشرة أو الاختيار من المكتبة' : 'Upload failed, please paste URLs or use Media Picker',
        'error'
      );
    } finally {
      setIsUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleRemoveGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, i) => i !== index),
    }));
  };

  const handleMoveGalleryImage = (index: number, direction: -1 | 1) => {
    setFormData((prev) => {
      const list = [...(prev.gallery || [])];
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= list.length) return prev;
      const temp = list[index];
      list[index] = list[nextIndex];
      list[nextIndex] = temp;
      return { ...prev, gallery: list };
    });
  };

  const handleAddTech = () => {
    if (!techInput.trim()) return;
    if (!formData.technologies.includes(techInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        technologies: [...prev.technologies, techInput.trim()],
      }));
    }
    setTechInput('');
  };

  const handleRemoveTech = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tag),
    }));
  };

  const handleSelectCategory = (catSlug: string) => {
    const matched = categories.find((c) => c.slug === catSlug);
    setFormData((prev) => ({
      ...prev,
      category: catSlug,
      categoryLabel: matched ? { ...matched.name } : prev.categoryLabel,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const titleAr = (formData.title.ar || '').trim();
    const titleEn = (formData.title.en || '').trim();

    if (!titleAr && !titleEn) {
      showToast(isAr ? 'يرجى إدخال عنوان المشروع (بالعربية أو الإنجليزية)' : 'Please enter project title in Arabic or English', 'error');
      return;
    }

    const finalTitleAr = titleAr || titleEn;
    const finalTitleEn = titleEn || titleAr;

    const matchedCat = categories.find((c) => c.slug === formData.category);
    const finalCategoryLabel = formData.categoryLabel?.ar
      ? formData.categoryLabel
      : matchedCat
      ? { ...matchedCat.name }
      : { ar: 'مواقع وأنظمة CRM', en: 'Web & CRM Systems' };

    const finalImage = formData.image?.trim() || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000&auto=format&fit=crop';

    const cleanGallery = Array.from(
      new Set((formData.gallery || []).map((u) => (u || '').trim()).filter((u) => u && u !== finalImage))
    );

    const projectToSave: Project = {
      ...formData,
      title: {
        ar: finalTitleAr,
        en: finalTitleEn,
      },
      category: formData.category || 'web',
      categoryLabel: finalCategoryLabel,
      image: finalImage,
      gallery: cleanGallery,
      year: formData.year || `${new Date().getFullYear()}`,
      status: formData.status?.ar ? formData.status : { ar: 'مكتمل ونشط', en: 'Live & Active' },
    };

    setIsSaving(true);
    try {
      await cmsService.saveProject(projectToSave);
      showToast(
        isAr ? 'تم حفظ وإضافة المشروع بنجاح!' : 'Project saved and added successfully!',
        'success'
      );
      onBack();
    } catch (err: any) {
      console.error('Error saving project:', err);
      showToast(isAr ? `حدث خطأ أثناء الحفظ: ${err?.message || 'حاول مجدداً'}` : `Failed to save project: ${err?.message || 'Please try again'}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Bar with Back, Publish Toggle & Save */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-16 z-20 bg-[#08090B]/90 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowDiscardDialog(true)}
            className="p-2 rounded-xl bg-[#111318] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          </button>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white font-arabic">
              {isEditing
                ? isAr
                  ? `تعديل مشروع: ${formData.title.ar || formData.title.en}`
                  : `Edit Project: ${formData.title.en || formData.title.ar}`
                : isAr
                ? 'إنشاء مشروع جديد'
                : 'Create New Project'}
            </h1>
            <span className="text-[11px] text-[#9297A3]">
              {formData.published ? (isAr ? 'منشور بالموقع' : 'Published') : isAr ? 'مسودة خاصة' : 'Draft'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-center">
          {/* Featured Toggle */}
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, featured: !prev.featured }))}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              formData.featured
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#111318] text-[#9297A3] border-white/5 hover:text-white'
            }`}
          >
            <Star className="w-3.5 h-3.5" fill={formData.featured ? 'currentColor' : 'none'} />
            <span>{isAr ? 'مميز' : 'Featured'}</span>
          </button>

          {/* Published Toggle */}
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, published: !prev.published }))}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              formData.published
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            {formData.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{formData.published ? (isAr ? 'منشور' : 'Published') : isAr ? 'مسودة' : 'Draft'}</span>
          </button>

          {/* Save Button */}
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/40 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ المشروع' : 'Save Project'}</span>
          </button>
        </div>
      </div>

      {/* Editor Sub-Tabs Navigation */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#111318] border border-white/5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('basic')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'basic'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-[#9297A3] hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{isAr ? 'البيانات الأساسية' : 'Basic Info'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('casestudy')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'casestudy'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-[#9297A3] hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{isAr ? 'دراسة الحالة (Case Study)' : 'Case Study (5 Steps)'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('media')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'media'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-[#9297A3] hover:text-white'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>{isAr ? 'الصور والغلاف' : 'Cover & Media'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('links')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'links'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-[#9297A3] hover:text-white'
          }`}
        >
          <Link2 className="w-4 h-4" />
          <span>{isAr ? 'الروابط والمراجع' : 'Links & URLs'}</span>
        </button>
      </div>

      {/* Tab 1: Basic Information */}
      {activeTab === 'basic' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Main Info Columns */}
          <div className="lg:col-span-8 space-y-5">
            
            {/* Arabic & English Titles */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
              <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                {isAr ? 'عنوان المشروع' : 'Project Titles'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">
                    العنوان بالعربية <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: { ...prev.title, ar: e.target.value },
                      }))
                    }
                    placeholder="مثال: موقع ونظام CRM لشركة الإنشاءات"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">
                    Title in English
                  </label>
                  <input
                    type="text"
                    value={formData.title.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: { ...prev.title, en: e.target.value },
                      }))
                    }
                    placeholder="e.g. Construction Corporate Portal & CRM"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Short Descriptions */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
              <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                {isAr ? 'الوصف المختصر (يعرض في بطاقة المعرض)' : 'Short Description (Card Overview)'}
              </h2>

              <div className="space-y-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">الوصف بالعربية</label>
                  <textarea
                    rows={3}
                    value={formData.shortDescription.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        shortDescription: { ...prev.shortDescription, ar: e.target.value },
                      }))
                    }
                    placeholder="نبذة موجزة عن فكرة المشروع والحلول المقدمة فيه..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Description in English</label>
                  <textarea
                    rows={3}
                    value={formData.shortDescription.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        shortDescription: { ...prev.shortDescription, en: e.target.value },
                      }))
                    }
                    placeholder="Concise overview of project objectives and architecture..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Technologies Tags Editor */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
              <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                {isAr ? 'التقنيات المستخدمة (Tech Stack Tags)' : 'Technologies Used'}
              </h2>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTech();
                    }
                  }}
                  placeholder={isAr ? 'أدخل تقنية واضغط Enter (مثال: React, Supabase)...' : 'Type technology & press Enter...'}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddTech}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {formData.technologies.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-xl bg-[#08090B] border border-indigo-500/30 text-xs text-indigo-300 flex items-center gap-2"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTech(tag)}
                      className="hover:text-rose-400 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Sidebar Attributes */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Category & Status Settings */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
              <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                {isAr ? 'التصنيف والبيانات الوصفية' : 'Category & Meta'}
              </h2>

              {/* Category selector */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'التصنيف الرئيسي' : 'Primary Category'}
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleSelectCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {isAr ? c.name.ar : c.name.en}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'سنة التنفيذ' : 'Production Year'}
                </label>
                <input
                  type="text"
                  value={formData.year}
                  onChange={(e) => setFormData((prev) => ({ ...prev, year: e.target.value }))}
                  placeholder="2024"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              {/* Client Name */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'اسم العميل / الشركة' : 'Client / Company Name'}
                </label>
                <input
                  type="text"
                  value={formData.clientName || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, clientName: e.target.value }))}
                  placeholder="e.g. HEA Construction Group"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Status String AR/EN */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'حالة المشروع (عربي)' : 'Status Label (AR)'}
                </label>
                <input
                  type="text"
                  value={formData.status.ar}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      status: { ...prev.status, ar: e.target.value },
                    }))
                  }
                  placeholder="منشور ويعمل بنجاح"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Key Metric / Highlight */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'إنجاز أو رقم مميز' : 'Key Metric / Highlight'}
                </label>
                <input
                  type="text"
                  value={formData.metrics?.ar || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      metrics: {
                        ar: e.target.value,
                        en: prev.metrics?.en || e.target.value,
                      },
                    }))
                  }
                  placeholder="مثال: أتمتة 80% من مهام التوثيق"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

            </div>

            {/* Quick Cover Preview */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-300">{isAr ? 'صورة الغلاف' : 'Cover Image'}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMediaTarget('cover');
                    setIsMediaModalOpen(true);
                  }}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                >
                  {isAr ? 'تغيير' : 'Change'}
                </button>
              </div>
              <div className="aspect-video rounded-2xl bg-[#08090B] border border-white/10 overflow-hidden relative flex items-center justify-center p-1.5">
                <img
                  src={formData.image}
                  alt="Cover"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Tab 2: 5-Pillar Case Study */}
      {activeTab === 'casestudy' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-white font-arabic">
              {isAr ? 'دراسة الحالة المعمارية (5 محاور)' : 'Project Case Study (5 Core Pillars)'}
            </h2>
            <p className="text-xs text-[#9297A3]">
              {isAr
                ? 'تفاصيل التحدي، الفكرة، التصميم، البرمجة والنتائج التي تعرض عند فتح تفاصيل المشروع.'
                : 'The comprehensive deep-dive shown in the project detail modal.'}
            </p>
          </div>

          {/* 5 Step Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { id: 'challenge', labelAr: '1. التحدي', labelEn: '1. Challenge' },
              { id: 'concept', labelAr: '2. الفكرة', labelEn: '2. Concept' },
              { id: 'design', labelAr: '3. التصميم', labelEn: '3. Design' },
              { id: 'development', labelAr: '4. التطوير', labelEn: '4. Code' },
              { id: 'result', labelAr: '5. النتيجة', labelEn: '5. Result' },
            ].map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setCaseStudyStep(step.id as any)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                  caseStudyStep === step.id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
                }`}
              >
                {isAr ? step.labelAr : step.labelEn}
              </button>
            ))}
          </div>

          {/* Active Step Fields (AR & EN) */}
          <div className="p-5 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? `نص المحور (${caseStudyStep}) بالعربية` : `Content for (${caseStudyStep}) in Arabic`}
              </label>
              <textarea
                rows={4}
                value={formData.caseStudy[caseStudyStep].ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    caseStudy: {
                      ...prev.caseStudy,
                      [caseStudyStep]: {
                        ...prev.caseStudy[caseStudyStep],
                        ar: e.target.value,
                      },
                    },
                  }))
                }
                placeholder="اكتب شرحاً مفصلاً لهذا المحور بالعربية..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? `نص المحور (${caseStudyStep}) بالإنجليزية` : `Content for (${caseStudyStep}) in English`}
              </label>
              <textarea
                rows={4}
                value={formData.caseStudy[caseStudyStep].en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    caseStudy: {
                      ...prev.caseStudy,
                      [caseStudyStep]: {
                        ...prev.caseStudy[caseStudyStep],
                        en: e.target.value,
                      },
                    },
                  }))
                }
                placeholder="Detailed case study explanation in English..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Media & Gallery */}
      {activeTab === 'media' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-white font-arabic">
              {isAr ? 'صورة الغلاف ومعرض الصور' : 'Cover Image & Project Gallery'}
            </h2>
            <p className="text-xs text-[#9297A3]">
              {isAr ? 'اختر صورة رئيسية عالية الجودة وأضف صوراً توضيحية إضافية.' : 'Select high-resolution imagery for the project.'}
            </p>
          </div>

          {/* Cover Image URL + Picker */}
          <div className="p-5 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
            <label className="text-xs font-semibold text-zinc-300">{isAr ? 'رابط صورة الغلاف' : 'Cover Image URL'}</label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                required
                value={formData.image}
                onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                placeholder="https://..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('cover');
                  setIsMediaModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-2 shrink-0 shadow-md"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{isAr ? 'المكتبة السحابية' : 'Media Picker'}</span>
              </button>
            </div>

            <div className="aspect-video max-w-md rounded-2xl bg-[#08090B] border border-white/10 overflow-hidden flex items-center justify-center p-1.5">
              <img src={formData.image} alt="Preview" className="w-full h-full object-contain" />
            </div>
          </div>

          {/* Multi-Image Project Gallery */}
          <div className="p-5 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <Images className="w-4 h-4 text-indigo-400" />
                  <span>
                    {isAr
                      ? `صور إضافية للمشروع (${(formData.gallery || []).length})`
                      : `Additional Project Images (${(formData.gallery || []).length})`}
                  </span>
                </h3>
                <p className="text-[11px] text-[#9297A3] mt-0.5">
                  {isAr
                    ? 'يمكن للزائر التقليب بين صورة الغلاف وهذه الصور عند فتح تفاصيل المشروع.'
                    : 'Visitors can browse and flip through the cover image and these gallery screenshots in the project details modal.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0">
                  {isUploadingGallery ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'رفع صور' : 'Upload Images'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleUploadGalleryFiles}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setMediaTarget('gallery');
                    setIsMediaModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{isAr ? 'من المكتبة' : 'From Library'}</span>
                </button>
              </div>
            </div>

            {/* Add by URL */}
            <div className="flex items-center gap-2">
              <input
                type="url"
                dir="ltr"
                value={galleryInput}
                onChange={(e) => setGalleryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddGalleryUrl();
                  }
                }}
                placeholder="https://example.com/screenshot.png"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة رابط' : 'Add URL'}</span>
              </button>
            </div>

            {/* Gallery Grid */}
            {(formData.gallery || []).length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {(formData.gallery || []).map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="rounded-xl bg-[#111318] border border-white/10 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-video bg-[#08090B] flex items-center justify-center p-1.5 relative">
                      <img
                        src={imgUrl}
                        alt={`Gallery ${idx + 1}`}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                      <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-zinc-200">
                        #{idx + 1}
                      </span>
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1 border-t border-white/5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveGalleryImage(idx, -1)}
                          disabled={idx === 0}
                          title={isAr ? 'تحريك للخلف' : 'Move earlier'}
                          className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30 transition-colors"
                        >
                          {isAr ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveGalleryImage(idx, 1)}
                          disabled={idx === (formData.gallery || []).length - 1}
                          title={isAr ? 'تحريك للأمام' : 'Move later'}
                          className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30 transition-colors"
                        >
                          {isAr ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(idx)}
                        title={isAr ? 'حذف الصورة' : 'Remove image'}
                        className="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/10 py-6 px-4 text-center text-xs text-zinc-500">
                {isAr
                  ? 'لم يتم إضافة صور إضافية بعد. أضف روابط صور أو ارفع لقطات شاشة ليتمكن الزائر من التقليب بينها.'
                  : 'No additional images yet. Paste image URLs or upload screenshots to enable gallery browsing.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Links & External URLs */}
      {activeTab === 'links' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-white font-arabic">
              {isAr ? 'الروابط الخارجية والمصادر' : 'External Links & Repositories'}
            </h2>
            <p className="text-xs text-[#9297A3]">
              {isAr ? 'روابط المعاينة الحية، مستودع GitHub، فيديو العرض، ومعرض Behance.' : 'Live demo URLs, GitHub repo, Video demo, and Behance gallery.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Live Demo URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط الموقع الحي (Live Demo URL)' : 'Live Demo URL'}
              </label>
              <input
                type="url"
                value={formData.demoUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, demoUrl: e.target.value }))}
                placeholder="https://myproject.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* GitHub URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط كود GitHub (Repo URL)' : 'GitHub Repository URL'}
              </label>
              <input
                type="url"
                value={formData.githubUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Video Demo URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط فيديو يوتيوب / العرض' : 'YouTube / Video Demo URL'}
              </label>
              <input
                type="url"
                value={formData.videoUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, videoUrl: e.target.value }))}
                placeholder="https://youtube.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Behance URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط المعرض على Behance' : 'Behance Project URL'}
              </label>
              <input
                type="url"
                value={formData.behanceUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, behanceUrl: e.target.value }))}
                placeholder="https://behance.net/gallery/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaModalOpen}
        onClose={() => setIsMediaModalOpen(false)}
        onSelectImage={(url) => {
          if (mediaTarget === 'cover') {
            setFormData((prev) => ({ ...prev, image: url }));
          } else {
            setFormData((prev) => {
              const existing = prev.gallery || [];
              if (existing.includes(url)) return prev;
              return { ...prev, gallery: [...existing, url] };
            });
          }
        }}
        language={language}
      />

      {/* Discard Changes Dialog */}
      <ConfirmDialog
        isOpen={showDiscardDialog}
        title={isAr ? 'تجاهل التعديلات؟' : 'Discard Changes?'}
        message={isAr ? 'هل أنت متأكد من العودة؟ سيتم فقد أي تعديلات غير محفوظة.' : 'Are you sure? Any unsaved changes will be lost.'}
        confirmLabel={isAr ? 'نعم، إلغاء التعديل' : 'Yes, Discard'}
        cancelLabel={isAr ? 'متابعة التحرير' : 'Keep Editing'}
        isDestructive={false}
        onConfirm={onBack}
        onCancel={() => setShowDiscardDialog(false)}
        language={language}
      />
    </form>
  );
};

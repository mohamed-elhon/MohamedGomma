import React, { useState, useRef } from 'react';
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
  Link2,
  FileText,
  Check,
  Upload,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Images,
  Wand2,
  RotateCcw,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { uploadFileToPhpHost } from '../../../services/uploaderService';
import { Project, Language } from '../../../types';
import { MediaPickerModal } from '../MediaPickerModal';
import { ConfirmDialog } from '../ConfirmDialog';
import {
  generateProjectAutoFill,
  SPECIALIZATION_PRESETS,
} from '../../../utils/projectAutoFill';

interface ProjectEditorViewProps {
  project: Project | null;
  language: Language;
  onBack: () => void;
}

type CaseStudyStepKey = 'challenge' | 'concept' | 'design' | 'development' | 'result';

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
    if (project) {
      return {
        ...project,
        gallery: Array.isArray(project.gallery) ? [...project.gallery] : [],
      };
    }
    const maxOrder = projects.reduce((max, p) => Math.max(max, p.sortOrder ?? 0), projects.length);
    return {
      id: `proj-${Date.now()}`,
      title: { ar: '', en: '' },
      category: 'web',
      categoryLabel: { ar: 'مواقع وأنظمة CRM', en: 'Web & CRM Systems' },
      shortDescription: { ar: '', en: '' },
      image:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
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
  const [caseStudyStep, setCaseStudyStep] = useState<CaseStudyStepKey>('challenge');
  const [specialization, setSpecialization] = useState<string>('');
  const [autoFillEnabled, setAutoFillEnabled] = useState<boolean>(!isEditing);
  const [techInput, setTechInput] = useState('');
  const [galleryInput, setGalleryInput] = useState('');
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [galleryDragActive, setGalleryDragActive] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'cover' | 'gallery'>('cover');
  const [isSaving, setIsSaving] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  // Track fields manually edited by the user so live auto-fill never overwrites manual edits
  const manualFieldsRef = useRef<Set<string>>(new Set());

  const markManual = (fieldKey: string) => {
    manualFieldsRef.current.add(fieldKey);
  };

  // Apply smart auto-fill to untouched fields (or force all fields when user clicks Regenerate)
  const applyAutoFill = (
    overrides: Partial<{
      titleAr: string;
      titleEn: string;
      categorySlug: string;
      categoryLabelAr: string;
      categoryLabelEn: string;
      specialization: string;
      clientName: string;
    }> = {},
    options: { forceAll?: boolean; onlyCaseStudy?: boolean; showNotice?: boolean } = {}
  ) => {
    const { forceAll = false, onlyCaseStudy = false, showNotice = false } = options;

    setFormData((prev) => {
      const nextTitleAr = overrides.titleAr !== undefined ? overrides.titleAr : prev.title.ar;
      const nextTitleEn = overrides.titleEn !== undefined ? overrides.titleEn : prev.title.en;
      const nextCat = overrides.categorySlug !== undefined ? overrides.categorySlug : prev.category;
      const nextCatAr =
        overrides.categoryLabelAr !== undefined ? overrides.categoryLabelAr : prev.categoryLabel?.ar;
      const nextCatEn =
        overrides.categoryLabelEn !== undefined ? overrides.categoryLabelEn : prev.categoryLabel?.en;
      const nextSpec =
        overrides.specialization !== undefined ? overrides.specialization : specialization;
      const nextClient =
        overrides.clientName !== undefined ? overrides.clientName : prev.clientName;

      if (!nextTitleAr.trim() && !nextTitleEn.trim() && !forceAll) {
        return prev;
      }

      const generated = generateProjectAutoFill({
        titleAr: nextTitleAr,
        titleEn: nextTitleEn,
        categorySlug: nextCat,
        categoryLabelAr: nextCatAr,
        categoryLabelEn: nextCatEn,
        specialization: nextSpec,
        clientName: nextClient,
      });

      const edited = manualFieldsRef.current;
      const shouldUpdate = (key: string) => forceAll || !edited.has(key);

      if (onlyCaseStudy) {
        return {
          ...prev,
          caseStudy: {
            challenge: {
              ar: shouldUpdate('cs.challenge.ar')
                ? generated.caseStudy.challenge.ar
                : prev.caseStudy.challenge.ar,
              en: shouldUpdate('cs.challenge.en')
                ? generated.caseStudy.challenge.en
                : prev.caseStudy.challenge.en,
            },
            concept: {
              ar: shouldUpdate('cs.concept.ar')
                ? generated.caseStudy.concept.ar
                : prev.caseStudy.concept.ar,
              en: shouldUpdate('cs.concept.en')
                ? generated.caseStudy.concept.en
                : prev.caseStudy.concept.en,
            },
            design: {
              ar: shouldUpdate('cs.design.ar')
                ? generated.caseStudy.design.ar
                : prev.caseStudy.design.ar,
              en: shouldUpdate('cs.design.en')
                ? generated.caseStudy.design.en
                : prev.caseStudy.design.en,
            },
            development: {
              ar: shouldUpdate('cs.development.ar')
                ? generated.caseStudy.development.ar
                : prev.caseStudy.development.ar,
              en: shouldUpdate('cs.development.en')
                ? generated.caseStudy.development.en
                : prev.caseStudy.development.en,
            },
            result: {
              ar: shouldUpdate('cs.result.ar')
                ? generated.caseStudy.result.ar
                : prev.caseStudy.result.ar,
              en: shouldUpdate('cs.result.en')
                ? generated.caseStudy.result.en
                : prev.caseStudy.result.en,
            },
          },
        };
      }

      return {
        ...prev,
        title: {
          ar: nextTitleAr,
          en: shouldUpdate('title.en') ? generated.titleEn : nextTitleEn,
        },
        category: nextCat,
        categoryLabel: {
          ar: nextCatAr || prev.categoryLabel.ar,
          en: nextCatEn || prev.categoryLabel.en,
        },
        clientName: nextClient,
        shortDescription: {
          ar: shouldUpdate('shortDescription.ar')
            ? generated.shortDescription.ar
            : prev.shortDescription.ar,
          en: shouldUpdate('shortDescription.en')
            ? generated.shortDescription.en
            : prev.shortDescription.en,
        },
        technologies: shouldUpdate('technologies')
          ? generated.technologies
          : prev.technologies,
        status: {
          ar: shouldUpdate('status.ar') ? generated.status.ar : prev.status.ar,
          en: shouldUpdate('status.en') ? generated.status.en : prev.status.en,
        },
        metrics: {
          ar: shouldUpdate('metrics.ar') ? generated.metrics.ar : prev.metrics?.ar || '',
          en: shouldUpdate('metrics.en') ? generated.metrics.en : prev.metrics?.en || '',
        },
        caseStudy: {
          challenge: {
            ar: shouldUpdate('cs.challenge.ar')
              ? generated.caseStudy.challenge.ar
              : prev.caseStudy.challenge.ar,
            en: shouldUpdate('cs.challenge.en')
              ? generated.caseStudy.challenge.en
              : prev.caseStudy.challenge.en,
          },
          concept: {
            ar: shouldUpdate('cs.concept.ar')
              ? generated.caseStudy.concept.ar
              : prev.caseStudy.concept.ar,
            en: shouldUpdate('cs.concept.en')
              ? generated.caseStudy.concept.en
              : prev.caseStudy.concept.en,
          },
          design: {
            ar: shouldUpdate('cs.design.ar')
              ? generated.caseStudy.design.ar
              : prev.caseStudy.design.ar,
            en: shouldUpdate('cs.design.en')
              ? generated.caseStudy.design.en
              : prev.caseStudy.design.en,
          },
          development: {
            ar: shouldUpdate('cs.development.ar')
              ? generated.caseStudy.development.ar
              : prev.caseStudy.development.ar,
            en: shouldUpdate('cs.development.en')
              ? generated.caseStudy.development.en
              : prev.caseStudy.development.en,
          },
          result: {
            ar: shouldUpdate('cs.result.ar')
              ? generated.caseStudy.result.ar
              : prev.caseStudy.result.ar,
            en: shouldUpdate('cs.result.en')
              ? generated.caseStudy.result.en
              : prev.caseStudy.result.en,
          },
        },
      };
    });

    if (showNotice) {
      showToast(
        onlyCaseStudy
          ? isAr
            ? 'تمت تعبئة محاور دراسة الحالة الخمسة تلقائياً ويمكنك تعديل أي جزء بحرية.'
            : 'All 5 case study pillars were auto-filled — feel free to edit anything.'
          : isAr
          ? 'تمت تعبئة الوصف والحقول ودراسة الحالة تلقائياً ويمكنك تعديل أي حقل بحرية.'
          : 'Description, fields, and case study auto-filled — you can edit any field freely.',
        'success'
      );
    }
  };

  const handleTitleArChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      title: { ...prev.title, ar: value },
    }));
    if (autoFillEnabled && value.trim().length >= 2) {
      applyAutoFill({ titleAr: value });
    }
  };

  const handleTitleEnChange = (value: string) => {
    markManual('title.en');
    setFormData((prev) => ({
      ...prev,
      title: { ...prev.title, en: value },
    }));
    if (autoFillEnabled && value.trim().length >= 2 && !formData.title.ar.trim()) {
      applyAutoFill({ titleEn: value });
    }
  };

  const handleSelectCategory = (catSlug: string) => {
    const matched = categories.find((c) => c.slug === catSlug);
    const nextLabel = matched ? { ...matched.name } : formData.categoryLabel;
    setFormData((prev) => ({
      ...prev,
      category: catSlug,
      categoryLabel: nextLabel,
    }));
    if (autoFillEnabled && (formData.title.ar.trim() || formData.title.en.trim())) {
      applyAutoFill({
        categorySlug: catSlug,
        categoryLabelAr: nextLabel.ar,
        categoryLabelEn: nextLabel.en,
      });
    }
  };

  const handleSelectSpecialization = (specValue: string) => {
    setSpecialization(specValue);
    const preset = SPECIALIZATION_PRESETS.find((p) => p.id === specValue);
    let nextCat = formData.category;
    let nextLabel = formData.categoryLabel;

    if (preset?.categoryHint) {
      const matched = categories.find((c) => c.slug === preset.categoryHint);
      if (matched) {
        nextCat = matched.slug;
        nextLabel = { ...matched.name };
      }
    }

    setFormData((prev) => ({
      ...prev,
      category: nextCat,
      categoryLabel: nextLabel,
    }));

    if (autoFillEnabled && (formData.title.ar.trim() || formData.title.en.trim())) {
      applyAutoFill({
        specialization: specValue,
        categorySlug: nextCat,
        categoryLabelAr: nextLabel.ar,
        categoryLabelEn: nextLabel.en,
      });
    }
  };

  const handleForceAutoFillAll = () => {
    if (!formData.title.ar.trim() && !formData.title.en.trim()) {
      showToast(
        isAr ? 'اكتب اسم المشروع أولاً ثم اضغط تعبئة تلقائية' : 'Enter the project name first, then click Auto-Fill',
        'error'
      );
      return;
    }
    manualFieldsRef.current.clear();
    applyAutoFill({}, { forceAll: true, showNotice: true });
  };

  const handleForceAutoFillCaseStudy = () => {
    if (!formData.title.ar.trim() && !formData.title.en.trim()) {
      showToast(
        isAr ? 'اكتب اسم المشروع أولاً في البيانات الأساسية' : 'Enter the project name first in Basic Info',
        'error'
      );
      return;
    }
    (['challenge', 'concept', 'design', 'development', 'result'] as CaseStudyStepKey[]).forEach(
      (step) => {
        manualFieldsRef.current.delete(`cs.${step}.ar`);
        manualFieldsRef.current.delete(`cs.${step}.en`);
      }
    );
    applyAutoFill({}, { forceAll: true, onlyCaseStudy: true, showNotice: true });
  };

  const handleAddGalleryUrls = (urls: string[]) => {
    const cleaned = urls.map((u) => u.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    setFormData((prev) => {
      const existing = prev.gallery || [];
      const merged = [...existing];
      cleaned.forEach((url) => {
        if (!merged.includes(url)) merged.push(url);
      });
      return { ...prev, gallery: merged };
    });
  };

  const handleAddGalleryUrlInput = () => {
    const raw = galleryInput.trim();
    if (!raw) return;
    const urls = raw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    handleAddGalleryUrls(urls);
    setGalleryInput('');
  };

  const processGalleryFileUpload = async (files: File[]) => {
    if (files.length === 0) return;
    setIsUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const result = await uploadFileToPhpHost(file, settings?.uploadServer);
        if (result?.url) {
          uploadedUrls.push(result.url);
          try {
            await cmsService.saveMediaAsset({
              name: file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
              url: result.url,
              size: file.size,
              type: file.type,
              createdAt: new Date().toISOString(),
            });
          } catch {
            // non-blocking media catalog registration
          }
        }
      }
      if (uploadedUrls.length > 0) {
        handleAddGalleryUrls(uploadedUrls);
        showToast(
          isAr
            ? `تم رفع ${uploadedUrls.length} صورة وإضافتها لمعرض المشروع بنجاح`
            : `Uploaded ${uploadedUrls.length} image(s) to project gallery`,
          'success'
        );
      }
    } catch {
      showToast(
        isAr
          ? 'تعذر رفع بعض الصور، يمكنك لصق الروابط مباشرة أو الاختيار من المكتبة'
          : 'Upload failed, please paste URLs or use Media Picker',
        'error'
      );
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    await processGalleryFileUpload(files);
    e.target.value = '';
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

  const handlePromoteToCover = (index: number) => {
    setFormData((prev) => {
      const list = [...(prev.gallery || [])];
      const chosen = list[index];
      if (!chosen) return prev;
      const oldCover = prev.image;
      list.splice(index, 1);
      if (oldCover && oldCover !== chosen && !list.includes(oldCover)) {
        list.unshift(oldCover);
      }
      return {
        ...prev,
        image: chosen,
        gallery: list,
      };
    });
    showToast(isAr ? 'تم تعيين الصورة كغلاف رئيسي للمشروع' : 'Image set as project cover', 'success');
  };

  const handleAddTech = () => {
    if (!techInput.trim()) return;
    markManual('technologies');
    if (!formData.technologies.includes(techInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        technologies: [...prev.technologies, techInput.trim()],
      }));
    }
    setTechInput('');
  };

  const handleRemoveTech = (tag: string) => {
    markManual('technologies');
    setFormData((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tag),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const titleAr = (formData.title.ar || '').trim();
    const titleEn = (formData.title.en || '').trim();

    if (!titleAr && !titleEn) {
      showToast(
        isAr
          ? 'يرجى إدخال عنوان المشروع (بالعربية أو الإنجليزية)'
          : 'Please enter project title in Arabic or English',
        'error'
      );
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

    const finalImage =
      formData.image?.trim() ||
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000&auto=format&fit=crop';

    const cleanGallery = Array.from(
      new Set(
        (formData.gallery || [])
          .map((u) => (u || '').trim())
          .filter((u) => u && u !== finalImage)
      )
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
      status: formData.status?.ar
        ? formData.status
        : { ar: 'مكتمل ونشط', en: 'Live & Active' },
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
      showToast(
        isAr
          ? `حدث خطأ أثناء الحفظ: ${err?.message || 'حاول مجدداً'}`
          : `Failed to save project: ${err?.message || 'Please try again'}`,
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const galleryCount = (formData.gallery || []).length;
  const filledCaseStudyStepsCount = (
    ['challenge', 'concept', 'design', 'development', 'result'] as CaseStudyStepKey[]
  ).filter(
    (k) => formData.caseStudy[k]?.ar?.trim() || formData.caseStudy[k]?.en?.trim()
  ).length;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Bar (Non-sticky so it never overlaps or blocks buttons while scrolling) */}
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111318] p-4 rounded-2xl border border-white/10 shadow-lg">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setShowDiscardDialog(true)}
            className="p-2 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors shrink-0"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-white font-arabic truncate">
              {isEditing
                ? isAr
                  ? `تعديل مشروع: ${formData.title.ar || formData.title.en}`
                  : `Edit Project: ${formData.title.en || formData.title.ar}`
                : isAr
                ? 'إنشاء مشروع جديد'
                : 'Create New Project'}
            </h1>
            <span className="text-[11px] text-[#9297A3]">
              {formData.published
                ? isAr
                  ? 'منشور بالموقع'
                  : 'Published'
                : isAr
                ? 'مسودة خاصة'
                : 'Draft'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
          {/* Featured Toggle */}
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, featured: !prev.featured }))}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              formData.featured
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#08090B] text-[#9297A3] border-white/10 hover:text-white'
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
            <span>
              {formData.published
                ? isAr
                  ? 'منشور'
                  : 'Published'
                : isAr
                ? 'مسودة'
                : 'Draft'}
            </span>
          </button>

          {/* Save Button */}
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/40 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>
              {isSaving
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isAr
                ? 'حفظ المشروع'
                : 'Save Project'}
            </span>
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
              ? 'bg-emerald-600 text-white shadow-md'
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
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-[#9297A3] hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{isAr ? 'دراسة الحالة (Case Study)' : 'Case Study (5 Steps)'}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[10px] font-mono">
            {filledCaseStudyStepsCount}/5
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('media')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'media'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-[#9297A3] hover:text-white'
          }`}
        >
          <Images className="w-4 h-4" />
          <span>{isAr ? 'الصور ومعرض المشروع' : 'Cover & Gallery'}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[10px] font-mono">
            {galleryCount + 1}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('links')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'links'
              ? 'bg-emerald-600 text-white shadow-md'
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
            {/* Smart Auto-Fill Assistant Banner + Titles & Specialization */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-emerald-500/20 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
                    <Wand2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xs sm:text-sm font-bold text-white font-arabic">
                      {isAr
                        ? 'اسم المشروع والتخصص (مع التعبئة التلقائية الذكية)'
                        : 'Project Name & Specialization (Smart Auto-Fill)'}
                    </h2>
                    <p className="text-[11px] text-[#9297A3] mt-0.5">
                      {isAr
                        ? 'بمجرد إدخال اسم المشروع واختيار التخصص يتم توليد الوصف والتقنيات ودراسة الحالة تلقائياً ويمكنك تعديل أي صندوق.'
                        : 'Enter the project name & specialization to automatically draft descriptions, stack tags, metrics, and the 5-step case study — all editable.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-zinc-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoFillEnabled}
                      onChange={(e) => setAutoFillEnabled(e.target.checked)}
                      className="accent-emerald-500 rounded"
                    />
                    <span>{isAr ? 'تعبئة تلقائية' : 'Live Auto-Fill'}</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleForceAutoFillAll}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تعبئة تلقائية الآن' : 'Auto-Fill Now'}</span>
                  </button>
                </div>
              </div>

              {/* Project Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">
                    العنوان بالعربية <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title.ar}
                    onChange={(e) => handleTitleArChange(e.target.value)}
                    placeholder="مثال: متجر النخبة الإلكتروني أو نظام إدارة عيادة"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">
                    Title in English
                  </label>
                  <input
                    type="text"
                    value={formData.title.en}
                    onChange={(e) => handleTitleEnChange(e.target.value)}
                    placeholder="e.g. Elite E-Commerce Store & Admin Panel"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Quick Specialization Selector */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-zinc-300">
                    {isAr ? 'تخصص / مجال المشروع (لتخصيص الوصف ودراسة الحالة)' : 'Project Specialization / Niche'}
                  </label>
                  {specialization && (
                    <button
                      type="button"
                      onClick={() => handleSelectSpecialization('')}
                      className="text-[11px] text-zinc-400 hover:text-white"
                    >
                      {isAr ? 'إعادة ضبط' : 'Reset'}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SPECIALIZATION_PRESETS.map((preset) => {
                    const isSelected = specialization === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectSpecialization(preset.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all border ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                            : 'bg-[#08090B] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                        }`}
                      >
                        {isAr ? preset.labelAr : preset.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Short Descriptions */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  {isAr ? 'الوصف المختصر (يعرض في بطاقة المعرض)' : 'Short Description (Card Overview)'}
                </h2>
                <span className="text-[11px] text-[#9297A3]">
                  {isAr ? 'قابل للتعديل بحرية' : 'Freely editable'}
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">الوصف بالعربية</label>
                  <textarea
                    rows={3}
                    value={formData.shortDescription.ar}
                    onChange={(e) => {
                      markManual('shortDescription.ar');
                      setFormData((prev) => ({
                        ...prev,
                        shortDescription: { ...prev.shortDescription, ar: e.target.value },
                      }));
                    }}
                    placeholder="نبذة موجزة عن فكرة المشروع والحلول المقدمة فيه..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Description in English</label>
                  <textarea
                    rows={3}
                    value={formData.shortDescription.en}
                    onChange={(e) => {
                      markManual('shortDescription.en');
                      setFormData((prev) => ({
                        ...prev,
                        shortDescription: { ...prev.shortDescription, en: e.target.value },
                      }));
                    }}
                    placeholder="Concise overview of project objectives and architecture..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Technologies Tags Editor */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
              <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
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
                  placeholder={
                    isAr
                      ? 'أدخل تقنية واضغط Enter (مثال: React, Firebase)...'
                      : 'Type technology & press Enter...'
                  }
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddTech}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {formData.technologies.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-xl bg-[#08090B] border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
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
                  placeholder="2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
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
                  onChange={(e) => {
                    const nextClient = e.target.value;
                    setFormData((prev) => ({ ...prev, clientName: nextClient }));
                    if (autoFillEnabled && (formData.title.ar.trim() || formData.title.en.trim())) {
                      applyAutoFill({ clientName: nextClient });
                    }
                  }}
                  placeholder="e.g. HEA Construction Group"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Status String AR */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'حالة المشروع (عربي)' : 'Status Label (AR)'}
                </label>
                <input
                  type="text"
                  value={formData.status.ar}
                  onChange={(e) => {
                    markManual('status.ar');
                    setFormData((prev) => ({
                      ...prev,
                      status: { ...prev.status, ar: e.target.value },
                    }));
                  }}
                  placeholder="منشور ويعمل بنجاح"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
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
                  onChange={(e) => {
                    markManual('metrics.ar');
                    setFormData((prev) => ({
                      ...prev,
                      metrics: {
                        ar: e.target.value,
                        en: prev.metrics?.en || e.target.value,
                      },
                    }));
                  }}
                  placeholder="مثال: أتمتة 80% من مهام التوثيق"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Quick Cover Preview */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-300">
                  {isAr ? 'صورة الغلاف الرئيسية' : 'Cover Image'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMediaTarget('cover');
                    setIsMediaModalOpen(true);
                  }}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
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

            {/* Quick Multi-Image Gallery Box (Directly accessible from Tab 1) */}
            <div className="p-5 rounded-3xl bg-[#111318] border border-emerald-500/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Images className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isAr ? `صور إضافية (${galleryCount})` : `Gallery Images (${galleryCount})`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('media')}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold"
                >
                  {isAr ? 'إدارة الكل' : 'Manage All'}
                </button>
              </div>

              {galleryCount > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {(formData.gallery || []).slice(0, 6).map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative aspect-video rounded-xl bg-[#08090B] border border-white/10 overflow-hidden p-1 flex items-center justify-center group"
                    >
                      <img
                        src={url}
                        alt={`Extra ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(idx)}
                        className="absolute top-1 end-1 p-0.5 rounded-md bg-black/80 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title={isAr ? 'حذف' : 'Remove'}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="cursor-pointer px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5">
                  {isUploadingGallery ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'رفع صور' : 'Upload'}</span>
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
                  className="px-3 py-2 rounded-xl bg-[#08090B] hover:bg-white/10 border border-white/10 text-zinc-200 text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? 'من المكتبة' : 'Library'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 5-Pillar Case Study */}
      {activeTab === 'casestudy' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white font-arabic">
                {isAr ? 'دراسة الحالة المعمارية (5 محاور)' : 'Project Case Study (5 Core Pillars)'}
              </h2>
              <p className="text-xs text-[#9297A3]">
                {isAr
                  ? 'تفاصيل التحدي، الفكرة، التصميم، البرمجة والنتائج التي تعرض عند فتح تفاصيل المشروع — يمكنك توليدها تلقائياً وتعديل أي محور.'
                  : 'The 5-step deep-dive shown in the project detail modal — auto-generate and customize any section.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleForceAutoFillCaseStudy}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 self-start sm:self-center shadow-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'تعبئة دراسة الحالة تلقائياً' : 'Auto-Fill All 5 Steps'}</span>
            </button>
          </div>

          {/* 5 Step Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(
              [
                { id: 'challenge', labelAr: '1. التحدي', labelEn: '1. Challenge' },
                { id: 'concept', labelAr: '2. الفكرة', labelEn: '2. Concept' },
                { id: 'design', labelAr: '3. التصميم', labelEn: '3. Design' },
                { id: 'development', labelAr: '4. التطوير', labelEn: '4. Code' },
                { id: 'result', labelAr: '5. النتيجة', labelEn: '5. Result' },
              ] as const
            ).map((step) => {
              const isFilled = Boolean(
                formData.caseStudy[step.id]?.ar?.trim() || formData.caseStudy[step.id]?.en?.trim()
              );
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setCaseStudyStep(step.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    caseStudyStep === step.id
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
                  }`}
                >
                  <span>{isAr ? step.labelAr : step.labelEn}</span>
                  {isFilled && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        caseStudyStep === step.id ? 'text-white' : 'text-emerald-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Step Fields (AR & EN) */}
          <div className="p-5 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr
                  ? `نص المحور (${caseStudyStep}) بالعربية`
                  : `Content for (${caseStudyStep}) in Arabic`}
              </label>
              <textarea
                rows={4}
                value={formData.caseStudy[caseStudyStep].ar}
                onChange={(e) => {
                  markManual(`cs.${caseStudyStep}.ar`);
                  setFormData((prev) => ({
                    ...prev,
                    caseStudy: {
                      ...prev.caseStudy,
                      [caseStudyStep]: {
                        ...prev.caseStudy[caseStudyStep],
                        ar: e.target.value,
                      },
                    },
                  }));
                }}
                placeholder="اكتب شرحاً مفصلاً لهذا المحور بالعربية..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr
                  ? `نص المحور (${caseStudyStep}) بالإنجليزية`
                  : `Content for (${caseStudyStep}) in English`}
              </label>
              <textarea
                rows={4}
                value={formData.caseStudy[caseStudyStep].en}
                onChange={(e) => {
                  markManual(`cs.${caseStudyStep}.en`);
                  setFormData((prev) => ({
                    ...prev,
                    caseStudy: {
                      ...prev.caseStudy,
                      [caseStudyStep]: {
                        ...prev.caseStudy[caseStudyStep],
                        en: e.target.value,
                      },
                    },
                  }));
                }}
                placeholder="Detailed case study explanation in English..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 leading-relaxed"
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
              {isAr ? 'صورة الغلاف ومعرض صور المشروع' : 'Cover Image & Project Gallery'}
            </h2>
            <p className="text-xs text-[#9297A3]">
              {isAr
                ? 'أضف صورة الغلاف الرئيسية بالإضافة إلى أي عدد من الصور التوضيحية ليتنقل بينها الزائر داخل نافذة تفاصيل المشروع.'
                : 'Set the main cover image and add multiple gallery screenshots for visitors to flip through in the details modal.'}
            </p>
          </div>

          {/* Cover Image URL + Picker */}
          <div className="p-5 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
            <label className="text-xs font-semibold text-zinc-300">
              {isAr ? 'رابط صورة الغلاف الرئيسية' : 'Cover Image URL'}
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="url"
                dir="ltr"
                value={formData.image}
                onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                placeholder="https://..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('cover');
                  setIsMediaModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 shrink-0 shadow-md"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{isAr ? 'اختيار / رفع غلاف' : 'Pick / Upload Cover'}</span>
              </button>
            </div>

            <div className="aspect-video max-w-md rounded-2xl bg-[#111318] border border-white/10 overflow-hidden flex items-center justify-center p-1.5">
              <img src={formData.image} alt="Preview" className="w-full h-full object-contain" />
            </div>
          </div>

          {/* Multi-Image Project Gallery */}
          <div className="p-5 rounded-2xl bg-[#08090B] border border-emerald-500/20 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <Images className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isAr
                      ? `صور إضافية للمشروع (${galleryCount})`
                      : `Additional Project Images (${galleryCount})`}
                  </span>
                </h3>
                <p className="text-[11px] text-[#9297A3] mt-0.5">
                  {isAr
                    ? 'ارفع عدة صور دفعة واحدة، اختر مجموعة صور من المكتبة، أو الصق عدة روابط مباشرة.'
                    : 'Upload multiple files at once, select a batch from the library, or paste multiple URLs.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 shadow-md">
                  {isUploadingGallery ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'رفع صور متعددة' : 'Upload Multiple'}</span>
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
                  className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isAr ? 'اختيار عدة صور من المكتبة' : 'Multi-Select Library'}</span>
                </button>
              </div>
            </div>

            {/* Drag & Drop Multi-Image Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setGalleryDragActive(true);
              }}
              onDragLeave={() => setGalleryDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setGalleryDragActive(false);
                const files: File[] = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
                if (files.length > 0) processGalleryFileUpload(files);
              }}
              className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                galleryDragActive
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-white/10 hover:border-emerald-500/40 bg-[#111318]/60'
              }`}
            >
              <p className="text-xs font-semibold text-zinc-200">
                {isUploadingGallery
                  ? isAr
                    ? 'جاري رفع الصور وإضافتها للمعرض...'
                    : 'Uploading images to gallery...'
                  : isAr
                  ? 'اسحب وأفلت عدة صور هنا لإضافتها مباشرة إلى معرض المشروع'
                  : 'Drag & drop multiple images here to add them directly to this project'}
              </p>
              <p className="text-[11px] text-[#9297A3] mt-1">
                {isAr
                  ? 'يمكنك تحديد أكثر من صورة معاً من جهازك أو سحبها وإفلاتها هنا'
                  : 'Supports selecting or dropping multiple PNG, JPG, or WEBP files at once'}
              </p>
            </div>

            {/* Add by Single or Multiple URLs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={galleryInput}
                onChange={(e) => setGalleryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddGalleryUrlInput();
                  }
                }}
                placeholder="https://example.com/screen1.png, https://example.com/screen2.png"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrlInput}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة رابط / روابط' : 'Add URL(s)'}</span>
              </button>
            </div>

            {/* Gallery Grid */}
            {galleryCount > 0 ? (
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
                          {isAr ? (
                            <ChevronRight className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronLeft className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveGalleryImage(idx, 1)}
                          disabled={idx === galleryCount - 1}
                          title={isAr ? 'تحريك للأمام' : 'Move later'}
                          className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30 transition-colors"
                        >
                          {isAr ? (
                            <ChevronLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePromoteToCover(idx)}
                          title={isAr ? 'تعيين كصورة غلاف' : 'Set as Cover'}
                          className="px-1.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-[10px] font-semibold transition-colors"
                        >
                          {isAr ? 'غلاف' : 'Cover'}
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
                  ? 'لم يتم إضافة صور إضافية بعد. ارفع صورك أو اخترها من المكتبة ليتمكن الزائر من التقليب بينها.'
                  : 'No additional images yet. Upload images or multi-select from library to enable gallery browsing.'}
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
              {isAr
                ? 'روابط المعاينة الحية، مستودع GitHub، فيديو العرض، ومعرض Behance.'
                : 'Live demo URLs, GitHub repo, Video demo, and Behance gallery.'}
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
                dir="ltr"
                value={formData.demoUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, demoUrl: e.target.value }))}
                placeholder="https://myproject.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* GitHub URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط كود GitHub (Repo URL)' : 'GitHub Repository URL'}
              </label>
              <input
                type="url"
                dir="ltr"
                value={formData.githubUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Video Demo URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط فيديو يوتيوب / العرض' : 'YouTube / Video Demo URL'}
              </label>
              <input
                type="url"
                dir="ltr"
                value={formData.videoUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, videoUrl: e.target.value }))}
                placeholder="https://youtube.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Behance URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط المعرض على Behance' : 'Behance Project URL'}
              </label>
              <input
                type="url"
                dir="ltr"
                value={formData.behanceUrl || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, behanceUrl: e.target.value }))}
                placeholder="https://behance.net/gallery/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save & Cancel Action Bar (Non-blocking, convenient after editing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#111318] border border-white/10">
        <button
          type="button"
          onClick={() => setShowDiscardDialog(true)}
          className="px-4 py-2 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-semibold transition-colors"
        >
          {isAr ? 'إلغاء والعودة' : 'Cancel & Back'}
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/40 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>
            {isSaving
              ? isAr
                ? 'جاري الحفظ...'
                : 'Saving...'
              : isAr
              ? 'حفظ المشروع'
              : 'Save Project'}
          </span>
        </button>
      </div>

      {/* Media Picker Modal (Single for Cover, Multi-select for Gallery) */}
      <MediaPickerModal
        isOpen={isMediaModalOpen}
        onClose={() => setIsMediaModalOpen(false)}
        multiple={mediaTarget === 'gallery'}
        selectedUrls={mediaTarget === 'gallery' ? formData.gallery || [] : [formData.image]}
        onSelectImage={(url) => {
          if (mediaTarget === 'cover') {
            setFormData((prev) => ({ ...prev, image: url }));
          } else {
            handleAddGalleryUrls([url]);
          }
        }}
        onSelectMultiple={(urls) => {
          if (mediaTarget === 'gallery') {
            handleAddGalleryUrls(urls);
          } else if (urls[0]) {
            setFormData((prev) => ({ ...prev, image: urls[0] }));
          }
        }}
        language={language}
      />

      {/* Discard Changes Dialog */}
      <ConfirmDialog
        isOpen={showDiscardDialog}
        title={isAr ? 'تجاهل التعديلات؟' : 'Discard Changes?'}
        message={
          isAr
            ? 'هل أنت متأكد من العودة؟ سيتم فقد أي تعديلات غير محفوظة.'
            : 'Are you sure? Any unsaved changes will be lost.'
        }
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

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Search,
  Eye,
  EyeOff,
  Star,
  Download,
  Upload,
  FolderPlus,
  AppWindow,
  Layers,
  X,
  Save,
  ExternalLink,
  Loader2,
  Sparkles,
  Images,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Megaphone,
} from 'lucide-react';
import {
  AppCategory,
  AppPlatform,
  AppPricingType,
  FloatingAppAdConfig,
  Language,
  SoftwareAppItem,
} from '../../../types';
import { useCms } from '../../../context/CmsContext';
import { uploadFileToPhpHost } from '../../../services/uploaderService';
import { ConfirmDialog } from '../ConfirmDialog';
import { MediaPickerModal } from '../MediaPickerModal';
import { FloatingAppAdCard } from '../../FloatingAppAdCard';

const DEFAULT_APP_ICON_URL = 'https://store.hea-eg.com/upload/ert0d.png';

const createDefaultFloatingAd = (existing?: FloatingAppAdConfig): FloatingAppAdConfig => ({
  enabled: Boolean(existing?.enabled),
  appId: existing?.appId || '',
  badge: {
    ar: existing?.badge?.ar ?? 'تطبيق مميز',
    en: existing?.badge?.en ?? 'Featured',
  },
  title: {
    ar: existing?.title?.ar ?? '',
    en: existing?.title?.en ?? '',
  },
  description: {
    ar: existing?.description?.ar ?? '',
    en: existing?.description?.en ?? '',
  },
  ctaText: {
    ar: existing?.ctaText?.ar ?? 'اعرف المزيد',
    en: existing?.ctaText?.en ?? 'Explore App',
  },
  customUrl: existing?.customUrl || '',
  customImageUrl: existing?.customImageUrl || '',
  iconUrl: existing?.iconUrl || '',
  position: existing?.position === 'start' ? 'start' : 'end',
  showOnPages: existing?.showOnPages === 'home' ? 'home' : 'all',
  delaySeconds: typeof existing?.delaySeconds === 'number' ? existing.delaySeconds : 2,
  showScreenshots: existing?.showScreenshots !== false,
  updatedAt: existing?.updatedAt,
});

interface AppsManagerViewProps {
  language: Language;
}

const DEFAULT_APP_CATEGORIES: Array<Omit<AppCategory, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    slug: 'android-apps',
    name: { ar: 'تطبيقات الأندرويد', en: 'Android Apps' },
    description: {
      ar: 'تطبيقات الهواتف الذكية والأجهزة اللوحية بصيغة APK وتطبيقات المتجر.',
      en: 'Mobile applications and APK releases for Android devices.',
    },
    sortOrder: 1,
    published: true,
  },
  {
    slug: 'web-systems',
    name: { ar: 'تطبيقات الويب والأنظمة السحابية', en: 'Web Apps & Cloud Systems' },
    description: {
      ar: 'منصات إدارية وتطبيقات ويب سريعة تعمل مباشرة عبر المتصفح.',
      en: 'Browser-based SaaS platforms, dashboards, and cloud applications.',
    },
    sortOrder: 2,
    published: true,
  },
  {
    slug: 'desktop-software',
    name: { ar: 'برامج الكمبيوتر وسطح المكتب', en: 'Desktop Software' },
    description: {
      ar: 'برامج متكاملة لأنظمة Windows لإدارة الأعمال والمبيعات.',
      en: 'Windows desktop programs for business operations and management.',
    },
    sortOrder: 3,
    published: true,
  },
  {
    slug: 'tools-utilities',
    name: { ar: 'أدوات وإضافات مساعدة', en: 'Tools & Utilities' },
    description: {
      ar: 'أدوات عملية خفيفة لتسريع المهام اليومية والتقنية.',
      en: 'Lightweight productivity utilities and helper tools.',
    },
    sortOrder: 4,
    published: true,
  },
];

const PLATFORM_LABELS: Record<AppPlatform, { ar: string; en: string }> = {
  android: { ar: 'أندرويد', en: 'Android' },
  web: { ar: 'ويب', en: 'Web App' },
  windows: { ar: 'ويندوز', en: 'Windows' },
  ios: { ar: 'iOS', en: 'iOS' },
  cross: { ar: 'متعدد المنصات', en: 'Cross-Platform' },
};

const createEmptyAppForm = (defaultCategoryId: string): SoftwareAppItem => ({
  id: '',
  name: { ar: '', en: '' },
  shortDescription: { ar: '', en: '' },
  description: { ar: '', en: '' },
  categoryId: defaultCategoryId,
  platform: 'android',
  version: '1.0.0',
  fileSize: '',
  pricingType: 'free',
  price: 0,
  currency: 'EGP',
  iconUrl: '',
  coverUrl: '',
  gallery: [],
  downloadUrl: '',
  demoUrl: '',
  features: { ar: [], en: [] },
  requirements: { ar: '', en: '' },
  downloadCount: 0,
  featured: false,
  published: true,
  sortOrder: 0,
  createdAt: '',
});

const createEmptyCategoryForm = (nextOrder: number): AppCategory => ({
  id: '',
  slug: '',
  name: { ar: '', en: '' },
  description: { ar: '', en: '' },
  sortOrder: nextOrder,
  published: true,
});

export const AppsManagerView: React.FC<AppsManagerViewProps> = ({ language }) => {
  const {
    softwareApps,
    appCategories,
    settings,
    saveSettings,
    saveSoftwareApp,
    deleteSoftwareApp,
    saveAppCategory,
    deleteAppCategory,
    showToast,
  } = useCms();

  const isAr = language === 'ar';
  const [subTab, setSubTab] = useState<'apps' | 'categories' | 'ad'>('apps');

  // Floating App Ad Config State
  const [adForm, setAdForm] = useState<FloatingAppAdConfig>(() =>
    createDefaultFloatingAd(settings?.floatingAppAd)
  );
  const [isSavingAd, setIsSavingAd] = useState(false);
  const [uploadingAdField, setUploadingAdField] = useState<'icon' | 'image' | null>(null);

  React.useEffect(() => {
    if (settings?.floatingAppAd) {
      setAdForm(createDefaultFloatingAd(settings.floatingAppAd));
    }
  }, [settings?.floatingAppAd]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');

  // App Modal State
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [appForm, setAppForm] = useState<SoftwareAppItem>(() => createEmptyAppForm(''));
  const [featuresArText, setFeaturesArText] = useState('');
  const [featuresEnText, setFeaturesEnText] = useState('');
  const [galleryInput, setGalleryInput] = useState('');
  const [isSavingApp, setIsSavingApp] = useState(false);
  const [uploadingField, setUploadingField] = useState<'icon' | 'cover' | 'gallery' | 'file' | null>(null);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    'icon' | 'cover' | 'gallery' | 'ad-icon' | 'ad-image' | null
  >(null);

  // Category Modal State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [catForm, setCatForm] = useState<AppCategory>(() => createEmptyCategoryForm(1));
  const [isSavingCat, setIsSavingCat] = useState(false);
  const [isSeedingCats, setIsSeedingCats] = useState(false);

  // Delete Confirm Dialog
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'app' | 'category';
    id: string;
    label: string;
  } | null>(null);

  const sortedCategories = useMemo(
    () => [...appCategories].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)),
    [appCategories]
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, AppCategory>();
    appCategories.forEach((c) => map.set(c.id, c));
    return map;
  }, [appCategories]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return softwareApps.filter((app) => {
      if (categoryFilter !== 'all' && app.categoryId !== categoryFilter) return false;
      if (platformFilter !== 'all' && app.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        app.name?.ar?.toLowerCase().includes(q) ||
        app.name?.en?.toLowerCase().includes(q) ||
        app.shortDescription?.ar?.toLowerCase().includes(q) ||
        app.version?.toLowerCase().includes(q)
      );
    });
  }, [softwareApps, categoryFilter, platformFilter, searchQuery]);

  const totalDownloads = useMemo(
    () => softwareApps.reduce((acc, a) => acc + (a.downloadCount || 0), 0),
    [softwareApps]
  );

  const openNewAppModal = () => {
    const defaultCat = sortedCategories[0]?.id || '';
    setAppForm(createEmptyAppForm(defaultCat));
    setFeaturesArText('');
    setFeaturesEnText('');
    setGalleryInput('');
    setIsAppModalOpen(true);
  };

  const openEditAppModal = (app: SoftwareAppItem) => {
    setAppForm({
      ...createEmptyAppForm(app.categoryId || sortedCategories[0]?.id || ''),
      ...app,
      gallery: Array.isArray(app.gallery) ? [...app.gallery] : [],
      name: { ar: app.name?.ar || '', en: app.name?.en || '' },
      shortDescription: {
        ar: app.shortDescription?.ar || '',
        en: app.shortDescription?.en || '',
      },
      description: {
        ar: app.description?.ar || '',
        en: app.description?.en || '',
      },
      requirements: {
        ar: app.requirements?.ar || '',
        en: app.requirements?.en || '',
      },
    });
    setFeaturesArText((app.features?.ar || []).join('\n'));
    setFeaturesEnText((app.features?.en || []).join('\n'));
    setGalleryInput('');
    setIsAppModalOpen(true);
  };

  const handleAddGalleryUrl = () => {
    const cleanUrl = galleryInput.trim();
    if (!cleanUrl) return;
    setAppForm((prev) => {
      const existing = prev.gallery || [];
      if (existing.includes(cleanUrl)) return prev;
      return { ...prev, gallery: [...existing, cleanUrl] };
    });
    setGalleryInput('');
  };

  const handleRemoveGalleryImage = (index: number) => {
    setAppForm((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, i) => i !== index),
    }));
  };

  const handleMoveGalleryImage = (index: number, direction: -1 | 1) => {
    setAppForm((prev) => {
      const list = [...(prev.gallery || [])];
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= list.length) return prev;
      const temp = list[index];
      list[index] = list[nextIndex];
      list[nextIndex] = temp;
      return { ...prev, gallery: list };
    });
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setUploadingField('gallery');
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const result = await uploadFileToPhpHost(file, settings?.uploadServer);
        if (result?.url) uploadedUrls.push(result.url);
      }
      if (uploadedUrls.length > 0) {
        setAppForm((prev) => {
          const existing = prev.gallery || [];
          const merged = [...existing];
          uploadedUrls.forEach((url) => {
            if (!merged.includes(url)) merged.push(url);
          });
          return { ...prev, gallery: merged };
        });
        showToast(
          isAr
            ? `تم رفع ${uploadedUrls.length} صورة وإضافتها للمعرض`
            : `Uploaded ${uploadedUrls.length} image(s) to gallery`,
          'success'
        );
      }
    } catch {
      showToast(
        isAr ? 'تعذر رفع الصور، يمكنك لصق الرابط يدوياً' : 'Upload failed, please paste URLs directly',
        'error'
      );
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleUploadAsset = async (
    field: 'icon' | 'cover' | 'file',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const result = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (field === 'icon') {
        setAppForm((prev) => ({ ...prev, iconUrl: result.url }));
      } else if (field === 'cover') {
        setAppForm((prev) => ({ ...prev, coverUrl: result.url }));
      } else {
        setAppForm((prev) => ({
          ...prev,
          downloadUrl: result.url,
          fileSize: prev.fileSize || result.fileSize,
        }));
      }
      showToast(isAr ? 'تم رفع الملف وتعبئة الرابط بنجاح' : 'File uploaded successfully', 'success');
    } catch {
      showToast(
        isAr ? 'تعذر رفع الملف، يمكنك لصق الرابط المباشر يدوياً' : 'Upload failed, please paste URL directly',
        'error'
      );
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleSaveAppSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appForm.name.ar.trim() && !appForm.name.en.trim()) {
      showToast(isAr ? 'يرجى إدخال اسم البرنامج أو التطبيق' : 'Please enter the app name', 'error');
      return;
    }

    setIsSavingApp(true);
    try {
      const parsedFeaturesAr = featuresArText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const parsedFeaturesEn = featuresEnText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const cleanApp: SoftwareAppItem = {
        ...appForm,
        name: {
          ar: appForm.name.ar.trim() || appForm.name.en.trim(),
          en: appForm.name.en.trim() || appForm.name.ar.trim(),
        },
        shortDescription: {
          ar: appForm.shortDescription.ar.trim() || appForm.shortDescription.en.trim(),
          en: appForm.shortDescription.en.trim() || appForm.shortDescription.ar.trim(),
        },
        description: {
          ar: appForm.description?.ar?.trim() || '',
          en: appForm.description?.en?.trim() || '',
        },
        requirements: {
          ar: appForm.requirements?.ar?.trim() || '',
          en: appForm.requirements?.en?.trim() || '',
        },
        features: {
          ar: parsedFeaturesAr,
          en: parsedFeaturesEn.length > 0 ? parsedFeaturesEn : parsedFeaturesAr,
        },
        gallery: Array.from(
          new Set(
            (appForm.gallery || [])
              .map((u) => (u || '').trim())
              .filter((u) => u && u !== (appForm.coverUrl || '').trim())
          )
        ),
        price: appForm.pricingType === 'free' ? 0 : Number(appForm.price || 0),
      };

      await saveSoftwareApp(cleanApp);
      setIsAppModalOpen(false);
    } finally {
      setIsSavingApp(false);
    }
  };

  const openNewCatModal = () => {
    setCatForm(createEmptyCategoryForm(sortedCategories.length + 1));
    setIsCatModalOpen(true);
  };

  const openEditCatModal = (cat: AppCategory) => {
    setCatForm({
      ...cat,
      name: { ar: cat.name?.ar || '', en: cat.name?.en || '' },
      description: { ar: cat.description?.ar || '', en: cat.description?.en || '' },
    });
    setIsCatModalOpen(true);
  };

  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.ar.trim() && !catForm.name.en.trim()) {
      showToast(isAr ? 'يرجى إدخال اسم القسم' : 'Please enter section name', 'error');
      return;
    }

    setIsSavingCat(true);
    try {
      const slugBase =
        catForm.slug.trim() ||
        catForm.name.en.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') ||
        `section-${Date.now()}`;
      await saveAppCategory({
        ...catForm,
        slug: slugBase,
        name: {
          ar: catForm.name.ar.trim() || catForm.name.en.trim(),
          en: catForm.name.en.trim() || catForm.name.ar.trim(),
        },
        description: {
          ar: catForm.description?.ar?.trim() || '',
          en: catForm.description?.en?.trim() || '',
        },
      });
      setIsCatModalOpen(false);
    } finally {
      setIsSavingCat(false);
    }
  };

  const handleSeedDefaultCategories = async () => {
    setIsSeedingCats(true);
    try {
      for (const preset of DEFAULT_APP_CATEGORIES) {
        const exists = appCategories.some((c) => c.slug === preset.slug);
        if (!exists) {
          await saveAppCategory({
            ...preset,
            id: `appcat-${preset.slug}`,
          });
        }
      }
    } finally {
      setIsSeedingCats(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'app') {
      await deleteSoftwareApp(deleteTarget.id);
    } else {
      await deleteAppCategory(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  const handleUploadAdAsset = async (
    field: 'icon' | 'image',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAdField(field);
    try {
      const result = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (field === 'icon') {
        setAdForm((prev) => ({ ...prev, iconUrl: result.url }));
      } else {
        setAdForm((prev) => ({ ...prev, customImageUrl: result.url }));
      }
      showToast(isAr ? 'تم رفع الصورة بنجاح' : 'Image uploaded successfully', 'success');
    } catch {
      showToast(
        isAr ? 'تعذر رفع الصورة، يمكنك لصق الرابط يدوياً' : 'Upload failed, please paste URL directly',
        'error'
      );
    } finally {
      setUploadingAdField(null);
      e.target.value = '';
    }
  };

  const handleSaveFloatingAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingAd(true);
    try {
      const nextAd: FloatingAppAdConfig = {
        ...adForm,
        appId: adForm.appId || '',
        customUrl: adForm.customUrl?.trim() || '',
        customImageUrl: adForm.customImageUrl?.trim() || '',
        iconUrl: adForm.iconUrl?.trim() || '',
        delaySeconds: Math.max(0, Math.min(30, Number(adForm.delaySeconds ?? 2))),
        updatedAt: new Date().toISOString(),
      };
      await saveSettings({
        ...settings,
        floatingAppAd: nextAd,
      });
      setAdForm(nextAd);
      showToast(
        nextAd.enabled
          ? isAr
            ? 'تم حفظ وتفعيل الإعلان العائم في الموقع بنجاح'
            : 'Floating app ad saved and activated!'
          : isAr
            ? 'تم حفظ إعدادات الإعلان العائم (متوقف حالياً)'
            : 'Floating app ad settings saved (currently disabled)',
        'success'
      );
    } finally {
      setIsSavingAd(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <AppWindow className="w-6 h-6 text-indigo-400" />
            <span>{isAr ? 'إدارة البرامج والتطبيقات والأقسام' : 'Software, Apps & Sections'}</span>
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'تحكم كامل في صفحة "برامج وتطبيقات"، الأقسام والتصنيفات، روابط التحميل، وإعدادات الظهور.'
              : 'Manage the public Software & Apps directory, sections, download files, and visibility.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewCatModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-bold transition-colors"
          >
            <FolderPlus className="w-4 h-4 text-cyan-400" />
            <span>{isAr ? 'إضافة قسم جديد' : 'New Section'}</span>
          </button>

          <button
            type="button"
            onClick={openNewAppModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-lg shadow-indigo-900/30"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة برنامج / تطبيق' : 'Add Software / App'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#111318] border border-white/[0.08] p-4">
          <p className="text-xs text-[#9297A3]">{isAr ? 'إجمالي البرامج والتطبيقات' : 'Total Apps'}</p>
          <p className="text-2xl font-black text-white mt-1">{softwareApps.length}</p>
        </div>
        <div className="rounded-2xl bg-[#111318] border border-white/[0.08] p-4">
          <p className="text-xs text-[#9297A3]">{isAr ? 'المنشورة بالموقع' : 'Published'}</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">
            {softwareApps.filter((a) => a.published !== false).length}
          </p>
        </div>
        <div className="rounded-2xl bg-[#111318] border border-white/[0.08] p-4">
          <p className="text-xs text-[#9297A3]">{isAr ? 'الأقسام والتصنيفات' : 'Sections'}</p>
          <p className="text-2xl font-black text-cyan-400 mt-1">{appCategories.length}</p>
        </div>
        <div className="rounded-2xl bg-[#111318] border border-white/[0.08] p-4">
          <p className="text-xs text-[#9297A3]">{isAr ? 'إجمالي التحميلات' : 'Total Downloads'}</p>
          <p className="text-2xl font-black text-indigo-400 mt-1">{totalDownloads}</p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3">
        <button
          type="button"
          onClick={() => setSubTab('apps')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            subTab === 'apps'
              ? 'bg-indigo-600 text-white'
              : 'bg-[#111318] text-zinc-400 hover:text-white border border-white/[0.08]'
          }`}
        >
          <AppWindow className="w-4 h-4" />
          <span>{isAr ? `البرامج والتطبيقات (${softwareApps.length})` : `Apps (${softwareApps.length})`}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('categories')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            subTab === 'categories'
              ? 'bg-indigo-600 text-white'
              : 'bg-[#111318] text-zinc-400 hover:text-white border border-white/[0.08]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>
            {isAr
              ? `الأقسام والتصنيفات (${appCategories.length})`
              : `Sections (${appCategories.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('ad')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            subTab === 'ad'
              ? 'bg-emerald-600 text-white'
              : 'bg-[#111318] text-zinc-400 hover:text-white border border-white/[0.08]'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>{isAr ? 'الإعلان العائم للتطبيق' : 'Floating App Ad'}</span>
          {settings?.floatingAppAd?.enabled && (
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
          )}
        </button>
      </div>

      {/* SUB-TAB 1: APPS LIST */}
      {subTab === 'apps' && (
        <div className="space-y-4">
          {/* Quick prompt if no categories exist yet */}
          {appCategories.length === 0 && (
            <div className="rounded-2xl bg-indigo-500/10 border border-indigo-500/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-white">
                  {isAr ? 'ابدأ بإضافة أقسام البرامج والتطبيقات أولاً' : 'Start by creating app sections'}
                </p>
                <p className="text-xs text-indigo-200/80 mt-0.5">
                  {isAr
                    ? 'يمكنك إضافة 4 أقسام افتراضية جاهزة بضغطة واحدة (تطبيقات أندرويد، تطبيقات ويب، برامج كمبيوتر، أدوات مساعدة).'
                    : 'Create 4 starter sections in one click or add your own custom sections.'}
                </p>
              </div>
              <button
                type="button"
                disabled={isSeedingCats}
                onClick={handleSeedDefaultCategories}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0 transition-colors disabled:opacity-60"
              >
                {isSeedingCats ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{isAr ? 'إضافة الأقسام الافتراضية' : 'Add Starter Sections'}</span>
              </button>
            </div>
          )}

          {/* Filters Row */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'ابحث في البرامج والتطبيقات...' : 'Search apps...'}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{isAr ? 'كل الأقسام' : 'All Sections'}</option>
              {sortedCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isAr ? c.name.ar : c.name.en}
                </option>
              ))}
            </select>

            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">{isAr ? 'كل المنصات' : 'All Platforms'}</option>
              {(Object.keys(PLATFORM_LABELS) as AppPlatform[]).map((p) => (
                <option key={p} value={p}>
                  {isAr ? PLATFORM_LABELS[p].ar : PLATFORM_LABELS[p].en}
                </option>
              ))}
            </select>
          </div>

          {filteredApps.length === 0 ? (
            <div className="rounded-2xl bg-[#111318] border border-white/[0.08] p-12 text-center">
              <AppWindow className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">
                {isAr ? 'لا توجد برامج أو تطبيقات بعد' : 'No software or apps yet'}
              </p>
              <p className="text-xs text-[#9297A3] mt-1">
                {isAr
                  ? 'اضغط على "إضافة برنامج / تطبيق" لإضافة أول منتج في الصفحة العامة.'
                  : 'Click "Add Software / App" to publish your first entry.'}
              </p>
              <button
                type="button"
                onClick={openNewAppModal}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة برنامج / تطبيق' : 'Add Software / App'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredApps.map((app) => {
                const cat = categoryMap.get(app.categoryId);
                const isPublished = app.published !== false;
                return (
                  <div
                    key={app.id}
                    className="rounded-2xl bg-[#111318] border border-white/[0.08] p-4 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#08090B] border border-white/10 flex items-center justify-center shrink-0 overflow-hidden p-1">
                          <img
                            src={app.iconUrl?.trim() || DEFAULT_APP_ICON_URL}
                            alt={app.name.ar}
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
                            <h3 className="text-sm font-bold text-white truncate">
                              {isAr ? app.name.ar : app.name.en || app.name.ar}
                            </h3>
                            <span
                              className={`text-[10px] font-bold shrink-0 ${
                                isPublished ? 'text-emerald-400' : 'text-zinc-500'
                              }`}
                            >
                              {isPublished ? (isAr ? 'منشور' : 'Published') : isAr ? 'مخفي' : 'Hidden'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#9297A3] mt-0.5 truncate">
                            {cat ? (isAr ? cat.name.ar : cat.name.en) : isAr ? 'بدون قسم' : 'Uncategorized'}
                            {' · '}
                            {isAr ? PLATFORM_LABELS[app.platform].ar : PLATFORM_LABELS[app.platform].en}
                            {app.version ? ` · v${app.version.replace(/^v/i, '')}` : ''}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400 mt-3 line-clamp-2 leading-relaxed">
                        {isAr ? app.shortDescription.ar : app.shortDescription.en || app.shortDescription.ar}
                      </p>

                      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
                        <span>
                          {app.pricingType === 'free'
                            ? isAr
                              ? 'مجاني'
                              : 'Free'
                            : app.price
                              ? `${app.price} ${app.currency || 'EGP'}`
                              : isAr
                                ? 'مدفوع'
                                : 'Paid'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Download className="w-3 h-3 text-indigo-400" />
                          {app.downloadCount || 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => saveSoftwareApp({ ...app, published: !isPublished })}
                          title={isPublished ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'نشر' : 'Publish'}
                          className="p-2 rounded-lg bg-[#08090B] hover:bg-white/10 text-zinc-300 transition-colors"
                        >
                          {isPublished ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-zinc-500" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => saveSoftwareApp({ ...app, featured: !app.featured })}
                          title={isAr ? 'تمييز' : 'Toggle Featured'}
                          className="p-2 rounded-lg bg-[#08090B] hover:bg-white/10 text-zinc-300 transition-colors"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              app.featured ? 'text-amber-400 fill-amber-400' : 'text-zinc-500'
                            }`}
                          />
                        </button>
                        {app.downloadUrl && (
                          <a
                            href={app.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={isAr ? 'رابط التحميل' : 'Download link'}
                            className="p-2 rounded-lg bg-[#08090B] hover:bg-white/10 text-cyan-400 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditAppModal(app)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 text-xs font-semibold transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تعديل' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: 'app',
                              id: app.id,
                              label: isAr ? app.name.ar : app.name.en,
                            })
                          }
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                          title={isAr ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: CATEGORIES / SECTIONS */}
      {subTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#9297A3]">
              {isAr
                ? 'رتّب وأنشئ الأقسام التي ستظهر داخل صفحة "برامج وتطبيقات" (مثل: تطبيقات أندرويد، برامج كمبيوتر، أنظمة ويب...).'
                : 'Manage sections displayed inside the Software & Apps page.'}
            </p>
            <div className="flex items-center gap-2">
              {appCategories.length === 0 && (
                <button
                  type="button"
                  disabled={isSeedingCats}
                  onClick={handleSeedDefaultCategories}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-cyan-300 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إضافة أقسام افتراضية' : 'Add Starter Sections'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={openNewCatModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة قسم' : 'Add Section'}</span>
              </button>
            </div>
          </div>

          {sortedCategories.length === 0 ? (
            <div className="rounded-2xl bg-[#111318] border border-white/[0.08] p-10 text-center">
              <Layers className="w-9 h-9 text-zinc-500 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">
                {isAr ? 'لا توجد أقسام مضافة بعد' : 'No sections created yet'}
              </p>
              <p className="text-xs text-[#9297A3] mt-1">
                {isAr
                  ? 'أنشئ أول قسم أو اضغط على "إضافة أقسام افتراضية" للبدء السريع.'
                  : 'Create your first section or seed starter sections.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedCategories.map((cat) => {
                const count = softwareApps.filter((a) => a.categoryId === cat.id).length;
                const isPublished = cat.published !== false;
                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-[#111318] border border-white/[0.08] p-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">
                          {isAr ? cat.name.ar : cat.name.en || cat.name.ar}
                        </h3>
                        <span className="text-[11px] text-zinc-400">
                          · {count} {isAr ? 'تطبيق' : 'items'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 font-mono" dir="ltr">
                        /{cat.slug} · #{cat.sortOrder ?? 0}
                      </p>
                      {(cat.description?.ar || cat.description?.en) && (
                        <p className="text-xs text-[#9297A3] line-clamp-2 pt-1">
                          {isAr ? cat.description?.ar : cat.description?.en || cat.description?.ar}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => saveAppCategory({ ...cat, published: !isPublished })}
                        className="p-2 rounded-lg bg-[#08090B] hover:bg-white/10 text-zinc-300 transition-colors"
                        title={isPublished ? (isAr ? 'إخفاء القسم' : 'Hide') : isAr ? 'إظهار القسم' : 'Show'}
                      >
                        {isPublished ? (
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-zinc-500" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditCatModal(cat)}
                        className="p-2 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 transition-colors"
                        title={isAr ? 'تعديل' : 'Edit'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'category',
                            id: cat.id,
                            label: isAr ? cat.name.ar : cat.name.en,
                          })
                        }
                        className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                        title={isAr ? 'حذف' : 'Delete'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: FLOATING APP AD MANAGER */}
      {subTab === 'ad' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Form */}
          <form
            onSubmit={handleSaveFloatingAd}
            className="lg:col-span-7 rounded-2xl bg-[#111318] border border-white/[0.08] p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-emerald-400" />
                  <span>{isAr ? 'إعدادات الكارت الإعلاني العائم' : 'Floating App Promo Card'}</span>
                </h2>
                <p className="text-xs text-[#9297A3] mt-0.5">
                  {isAr
                    ? 'يظهر كارت إعلاني أنيق في زاوية الشاشة للزوار مع زر إغلاق، ويدعم الربط المباشر بأي تطبيق.'
                    : 'Displays a sleek dismissible corner promo card linked directly to any app or custom URL.'}
                </p>
              </div>

              <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={adForm.enabled}
                  onChange={(e) => setAdForm((prev) => ({ ...prev, enabled: e.target.checked }))}
                  className="rounded border-white/20 bg-[#111318] text-emerald-500 w-4 h-4"
                />
                <span
                  className={`text-xs font-bold ${
                    adForm.enabled ? 'text-emerald-400' : 'text-zinc-400'
                  }`}
                >
                  {adForm.enabled
                    ? isAr
                      ? 'الإعلان مفعّل'
                      : 'Ad Enabled'
                    : isAr
                      ? 'الإعلان متوقف'
                      : 'Ad Disabled'}
                </span>
              </label>
            </div>

            {/* Select Linked App */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                {isAr ? 'اختر التطبيق المُعلن عنه (يسحب الاسم والأيقونة والصور تلقائياً)' : 'Select Featured App'}
              </label>
              <select
                value={adForm.appId || ''}
                onChange={(e) => setAdForm((prev) => ({ ...prev, appId: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">
                  {isAr ? '— إعلان مخصص بدون ربط بتطبيق محدد —' : '— Custom Ad (No Linked App) —'}
                </option>
                {softwareApps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {isAr ? app.name.ar : app.name.en || app.name.ar}
                    {app.version ? ` (v${app.version.replace(/^v/i, '')})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Badge & CTA Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'شارة التمييز (عربي)' : 'Badge Label (AR)'}
                </label>
                <input
                  type="text"
                  value={adForm.badge?.ar || ''}
                  onChange={(e) =>
                    setAdForm((prev) => ({
                      ...prev,
                      badge: { ar: e.target.value, en: prev.badge?.en || 'Featured' },
                    }))
                  }
                  placeholder="تطبيق مميز"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'نص زر الإجراء (عربي)' : 'CTA Button Text (AR)'}
                </label>
                <input
                  type="text"
                  value={adForm.ctaText?.ar || ''}
                  onChange={(e) =>
                    setAdForm((prev) => ({
                      ...prev,
                      ctaText: { ar: e.target.value, en: prev.ctaText?.en || 'Explore App' },
                    }))
                  }
                  placeholder="اعرف المزيد"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Optional Custom Title & Description Overrides */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'عنوان مخصص (اختياري — يترك فارغاً لاستخدام اسم التطبيق)' : 'Custom Title (Optional)'}
                </label>
                <input
                  type="text"
                  value={adForm.title?.ar || ''}
                  onChange={(e) =>
                    setAdForm((prev) => ({
                      ...prev,
                      title: { ar: e.target.value, en: prev.title?.en || e.target.value },
                    }))
                  }
                  placeholder={isAr ? 'مثال: جرّب الإصدار الجديد الآن' : 'e.g. Try our latest release'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'رابط خارجي مخصص (اختياري — يترك فارغاً لفتح تفاصيل التطبيق)' : 'Custom Link URL (Optional)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={adForm.customUrl || ''}
                  onChange={(e) => setAdForm((prev) => ({ ...prev, customUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                {isAr ? 'وصف مختصر مخصص (اختياري)' : 'Custom Short Description (Optional)'}
              </label>
              <textarea
                rows={2}
                value={adForm.description?.ar || ''}
                onChange={(e) =>
                  setAdForm((prev) => ({
                    ...prev,
                    description: { ar: e.target.value, en: prev.description?.en || e.target.value },
                  }))
                }
                placeholder={isAr ? 'أداة ذكية لتنظيم أعمالك بسرعة وكفاءة...' : 'Short promotional line...'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Optional Custom Icon & Image */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'أيقونة مخصصة (اختياري)' : 'Custom Icon URL (Optional)'}
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={adForm.iconUrl || ''}
                    onChange={(e) => setAdForm((prev) => ({ ...prev, iconUrl: e.target.value }))}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <label className="cursor-pointer px-2.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs flex items-center">
                    {uploadingAdField === 'icon' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadAdAsset('icon', e)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setMediaPickerTarget('ad-icon')}
                    className="px-2.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'صورة إعلانية إضافية (اختياري)' : 'Custom Promo Image (Optional)'}
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={adForm.customImageUrl || ''}
                    onChange={(e) =>
                      setAdForm((prev) => ({ ...prev, customImageUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <label className="cursor-pointer px-2.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs flex items-center">
                    {uploadingAdField === 'image' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadAdAsset('image', e)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setMediaPickerTarget('ad-image')}
                    className="px-2.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Position, Pages & Delay */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'موضع الظهور' : 'Corner Position'}
                </label>
                <select
                  value={adForm.position || 'end'}
                  onChange={(e) =>
                    setAdForm((prev) => ({
                      ...prev,
                      position: e.target.value === 'start' ? 'start' : 'end',
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="end">{isAr ? 'أسفل اليسار (مقترح)' : 'Bottom Right (Default)'}</option>
                  <option value="start">{isAr ? 'أسفل اليمين' : 'Bottom Left'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'صفحات الظهور' : 'Show On Pages'}
                </label>
                <select
                  value={adForm.showOnPages || 'all'}
                  onChange={(e) =>
                    setAdForm((prev) => ({
                      ...prev,
                      showOnPages: e.target.value === 'home' ? 'home' : 'all',
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">{isAr ? 'جميع صفحات الموقع' : 'All Site Pages'}</option>
                  <option value="home">{isAr ? 'الشاشة الرئيسية فقط' : 'Home Page Only'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'التأخير قبل الظهور (ثوانٍ)' : 'Delay (Seconds)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={adForm.delaySeconds ?? 2}
                  onChange={(e) =>
                    setAdForm((prev) => ({ ...prev, delaySeconds: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/[0.08]">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adForm.showScreenshots !== false}
                  onChange={(e) =>
                    setAdForm((prev) => ({ ...prev, showScreenshots: e.target.checked }))
                  }
                  className="rounded border-white/20 bg-[#08090B] text-emerald-500"
                />
                <span>{isAr ? 'عرض شريط الصور المصغّرة داخل الإعلان' : 'Show miniature screenshots strip'}</span>
              </label>

              <button
                type="submit"
                disabled={isSavingAd}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-lg shadow-emerald-900/30 disabled:opacity-60 cursor-pointer"
              >
                {isSavingAd ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isAr ? 'حفظ إعدادات الإعلان' : 'Save Ad Settings'}</span>
              </button>
            </div>
          </form>

          {/* Live Preview Stage */}
          <div className="lg:col-span-5 rounded-2xl bg-[#08090B] border border-white/[0.08] p-5 sm:p-6 space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>{isAr ? 'معاينة حية للشكل في الموقع' : 'Live Card Preview'}</span>
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  adForm.enabled
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                }`}
              >
                {adForm.enabled ? (isAr ? 'نشط' : 'Active') : isAr ? 'متوقف' : 'Off'}
              </span>
            </div>

            <div className="rounded-2xl bg-[#111318]/60 border border-dashed border-white/10 p-5 flex items-center justify-center min-h-[340px]">
              <FloatingAppAdCard
                language={language}
                activeSection="home"
                onOpenApp={() => {}}
                onViewAllApps={() => {}}
                previewConfig={adForm}
              />
            </div>

            <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
              {isAr
                ? 'إذا أغلق الزائر الإعلان يختفي خلال نفس الجلسة، ويعود للظهور تلقائياً عند تحديث الإعلان من هنا.'
                : 'When dismissed by a visitor it stays hidden for their session and reappears whenever you update it.'}
            </p>
          </div>
        </div>
      )}

      {/* ADD / EDIT APP MODAL */}
      {isAppModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsAppModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#111318] border border-white/10 shadow-2xl"
          >
            <div className="sticky top-0 z-10 px-6 py-4 bg-[#111318] border-b border-white/10 flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {appForm.id
                  ? isAr
                    ? 'تعديل البرنامج / التطبيق'
                    : 'Edit Software / App'
                  : isAr
                    ? 'إضافة برنامج / تطبيق جديد'
                    : 'Add New Software / App'}
              </h2>
              <button
                type="button"
                onClick={() => setIsAppModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAppSubmit} className="p-6 space-y-5">
              {/* Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'اسم البرنامج / التطبيق (عربي) *' : 'App Name (Arabic) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={appForm.name.ar}
                    onChange={(e) =>
                      setAppForm((prev) => ({ ...prev, name: { ...prev.name, ar: e.target.value } }))
                    }
                    placeholder="مثال: نظام إدارة المبيعات الذكي"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'الاسم بالإنجليزية' : 'App Name (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={appForm.name.en}
                    onChange={(e) =>
                      setAppForm((prev) => ({ ...prev, name: { ...prev.name, en: e.target.value } }))
                    }
                    placeholder="e.g., Smart POS Manager"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Category, Platform, Version, File Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'القسم / التصنيف' : 'Section / Category'}
                  </label>
                  <select
                    value={appForm.categoryId}
                    onChange={(e) => setAppForm((prev) => ({ ...prev, categoryId: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">{isAr ? '-- بدون قسم --' : '-- None --'}</option>
                    {sortedCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isAr ? c.name.ar : c.name.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'المنصة / نظام التشغيل' : 'Platform'}
                  </label>
                  <select
                    value={appForm.platform}
                    onChange={(e) =>
                      setAppForm((prev) => ({ ...prev, platform: e.target.value as AppPlatform }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {(Object.keys(PLATFORM_LABELS) as AppPlatform[]).map((p) => (
                      <option key={p} value={p}>
                        {isAr ? PLATFORM_LABELS[p].ar : PLATFORM_LABELS[p].en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'الإصدار' : 'Version'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={appForm.version || ''}
                    onChange={(e) => setAppForm((prev) => ({ ...prev, version: e.target.value }))}
                    placeholder="1.0.0"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'حجم الملف' : 'File Size'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={appForm.fileSize || ''}
                    onChange={(e) => setAppForm((prev) => ({ ...prev, fileSize: e.target.value }))}
                    placeholder="24 MB"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'نوع الترخيص / السعر' : 'Pricing Type'}
                  </label>
                  <select
                    value={appForm.pricingType}
                    onChange={(e) =>
                      setAppForm((prev) => ({
                        ...prev,
                        pricingType: e.target.value as AppPricingType,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="free">{isAr ? 'مجاني بالكامل' : 'Free'}</option>
                    <option value="freemium">{isAr ? 'مجاني مع ترقية' : 'Freemium'}</option>
                    <option value="paid">{isAr ? 'مدفوع' : 'Paid'}</option>
                  </select>
                </div>

                {appForm.pricingType !== 'free' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        {isAr ? 'السعر (اختياري)' : 'Price (Optional)'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={appForm.price ?? 0}
                        onChange={(e) =>
                          setAppForm((prev) => ({ ...prev, price: Number(e.target.value) }))
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        {isAr ? 'العملة' : 'Currency'}
                      </label>
                      <input
                        type="text"
                        value={appForm.currency || 'EGP'}
                        onChange={(e) =>
                          setAppForm((prev) => ({ ...prev, currency: e.target.value }))
                        }
                        placeholder="EGP / ج.م / USD"
                        className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Short Description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'وصف مختصر (عربي) *' : 'Short Summary (Arabic) *'}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={appForm.shortDescription.ar}
                    onChange={(e) =>
                      setAppForm((prev) => ({
                        ...prev,
                        shortDescription: { ...prev.shortDescription, ar: e.target.value },
                      }))
                    }
                    placeholder="سطر أو سطرين يوضحان وظيفة البرنامج..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'وصف مختصر (إنجليزي)' : 'Short Summary (English)'}
                  </label>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={appForm.shortDescription.en}
                    onChange={(e) =>
                      setAppForm((prev) => ({
                        ...prev,
                        shortDescription: { ...prev.shortDescription, en: e.target.value },
                      }))
                    }
                    placeholder="Concise summary of the app..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Full Description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'الوصف التفصيلي (عربي)' : 'Full Description (Arabic)'}
                  </label>
                  <textarea
                    rows={3}
                    value={appForm.description?.ar || ''}
                    onChange={(e) =>
                      setAppForm((prev) => ({
                        ...prev,
                        description: { ar: e.target.value, en: prev.description?.en || '' },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'الوصف التفصيلي (إنجليزي)' : 'Full Description (English)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={appForm.description?.en || ''}
                    onChange={(e) =>
                      setAppForm((prev) => ({
                        ...prev,
                        description: { ar: prev.description?.ar || '', en: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Download & Demo Links + Direct File Upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'رابط التحميل المباشر (APK / EXE / ZIP أو رابط خارجي)' : 'Direct Download URL'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={appForm.downloadUrl || ''}
                      onChange={(e) =>
                        setAppForm((prev) => ({ ...prev, downloadUrl: e.target.value }))
                      }
                      placeholder="https://..."
                      className="flex-1 px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white shrink-0">
                      {uploadingField === 'file' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isAr ? 'رفع' : 'Upload'}</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleUploadAsset('file', e)}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'رابط المعاينة / المتجر / الويب (اختياري)' : 'Live Demo / Store URL'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={appForm.demoUrl || ''}
                    onChange={(e) => setAppForm((prev) => ({ ...prev, demoUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Icon & Cover Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-300">
                    {isAr ? 'أيقونة التطبيق (رابط أو رفع صورة)' : 'App Icon URL'}
                  </label>
                  <div className="flex gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#08090B] border border-white/10 flex items-center justify-center shrink-0 overflow-hidden p-1">
                      <img
                        src={appForm.iconUrl?.trim() || DEFAULT_APP_ICON_URL}
                        alt="Icon preview"
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.src !== DEFAULT_APP_ICON_URL) img.src = DEFAULT_APP_ICON_URL;
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      dir="ltr"
                      value={appForm.iconUrl || ''}
                      onChange={(e) => setAppForm((prev) => ({ ...prev, iconUrl: e.target.value }))}
                      placeholder={DEFAULT_APP_ICON_URL}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white shrink-0">
                      {uploadingField === 'icon' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isAr ? 'رفع' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadAsset('icon', e)}
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    {isAr
                      ? 'عند تركه فارغاً يتم استخدام الأيقونة الافتراضية تلقائياً.'
                      : 'Default icon is used automatically when left blank.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-300">
                    {isAr ? 'صورة الغلاف الرئيسية (اختياري)' : 'Main Cover Image URL (Optional)'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={appForm.coverUrl || ''}
                      onChange={(e) => setAppForm((prev) => ({ ...prev, coverUrl: e.target.value }))}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white shrink-0">
                      {uploadingField === 'cover' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isAr ? 'رفع' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadAsset('cover', e)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('cover')}
                      title={isAr ? 'اختيار من المكتبة' : 'Pick from library'}
                      className="px-2.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200 shrink-0"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {appForm.coverUrl && (
                    <div className="h-24 rounded-xl bg-[#08090B] border border-white/10 flex items-center justify-center p-1.5 overflow-hidden">
                      <img
                        src={appForm.coverUrl}
                        alt="Cover preview"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Screenshots / Gallery */}
              <div className="p-4 rounded-2xl bg-[#08090B] border border-white/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <Images className="w-4 h-4 text-indigo-400" />
                      <span>
                        {isAr
                          ? `صور إضافية ولقطات شاشة (${(appForm.gallery || []).length})`
                          : `Additional Screenshots (${(appForm.gallery || []).length})`}
                      </span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {isAr
                        ? 'أضف أكثر من صورة ليتمكن المستخدم من التقليب بينها عند فتح تفاصيل البرنامج.'
                        : 'Add multiple images so users can browse and flip through screenshots in app details.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white shrink-0">
                      {uploadingField === 'gallery' ? (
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
                      onClick={() => setMediaPickerTarget('gallery')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 text-xs font-bold text-white shrink-0"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{isAr ? 'المكتبة' : 'Library'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={galleryInput}
                    onChange={(e) => setGalleryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    placeholder="https://example.com/screen-1.png"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إضافة' : 'Add'}</span>
                  </button>
                </div>

                {(appForm.gallery || []).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    {(appForm.gallery || []).map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="rounded-xl bg-[#111318] border border-white/10 overflow-hidden flex flex-col"
                      >
                        <div className="aspect-video bg-[#08090B] flex items-center justify-center p-1 relative">
                          <img
                            src={imgUrl}
                            alt={`Screenshot ${idx + 1}`}
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                          <span className="absolute top-1 start-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-zinc-200">
                            #{idx + 1}
                          </span>
                        </div>
                        <div className="p-1.5 flex items-center justify-between gap-1 border-t border-white/5">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveGalleryImage(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30"
                            >
                              {isAr ? (
                                <ChevronRight className="w-3 h-3" />
                              ) : (
                                <ChevronLeft className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveGalleryImage(idx, 1)}
                              disabled={idx === (appForm.gallery || []).length - 1}
                              className="p-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30"
                            >
                              {isAr ? (
                                <ChevronLeft className="w-3 h-3" />
                              ) : (
                                <ChevronRight className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Features (one per line) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'المميزات (ميزة في كل سطر - عربي)' : 'Features (one per line - Arabic)'}
                  </label>
                  <textarea
                    rows={3}
                    value={featuresArText}
                    onChange={(e) => setFeaturesArText(e.target.value)}
                    placeholder={'يعمل بدون إنترنت\nدعم الطباعة الحرارية\nنسخ احتياطي سحابي'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'المميزات (إنجليزي - سطر لكل ميزة)' : 'Features (one per line - English)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={featuresEnText}
                    onChange={(e) => setFeaturesEnText(e.target.value)}
                    placeholder={'Offline support\nCloud sync'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Requirements & Order / Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'متطلبات التشغيل (اختياري)' : 'System Requirements (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={appForm.requirements?.ar || ''}
                    onChange={(e) =>
                      setAppForm((prev) => ({
                        ...prev,
                        requirements: {
                          ar: e.target.value,
                          en: prev.requirements?.en || e.target.value,
                        },
                      }))
                    }
                    placeholder="مثال: أندرويد 8.0 فأعلى أو ويندوز 10/11"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'ترتيب الظهور' : 'Sort Order'}
                  </label>
                  <input
                    type="number"
                    value={appForm.sortOrder ?? 0}
                    onChange={(e) =>
                      setAppForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appForm.published !== false}
                    onChange={(e) => setAppForm((prev) => ({ ...prev, published: e.target.checked }))}
                    className="rounded border-white/20 bg-[#08090B] text-indigo-600"
                  />
                  <span>{isAr ? 'منشور وظاهر في الموقع العام' : 'Published on Public Site'}</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(appForm.featured)}
                    onChange={(e) => setAppForm((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="rounded border-white/20 bg-[#08090B] text-indigo-600"
                  />
                  <span>{isAr ? 'تمييز التطبيق في الأعلى' : 'Featured Item'}</span>
                </label>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAppModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingApp}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white disabled:opacity-60"
                >
                  {isSavingApp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isAr ? 'حفظ ونشر' : 'Save App'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT CATEGORY MODAL */}
      {isCatModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsCatModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#111318] border border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {catForm.id
                  ? isAr
                    ? 'تعديل القسم'
                    : 'Edit Section'
                  : isAr
                    ? 'إضافة قسم جديد للبرامج والتطبيقات'
                    : 'New Software & Apps Section'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategorySubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'اسم القسم (عربي) *' : 'Section Name (Arabic) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={catForm.name.ar}
                    onChange={(e) =>
                      setCatForm((prev) => ({ ...prev, name: { ...prev.name, ar: e.target.value } }))
                    }
                    placeholder="مثال: تطبيقات الأندرويد"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'اسم القسم (إنجليزي)' : 'Section Name (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={catForm.name.en}
                    onChange={(e) =>
                      setCatForm((prev) => ({ ...prev, name: { ...prev.name, en: e.target.value } }))
                    }
                    placeholder="e.g., Android Apps"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'المعرّف المختصر (Slug)' : 'Slug'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={catForm.slug}
                    onChange={(e) => setCatForm((prev) => ({ ...prev, slug: e.target.value }))}
                    placeholder="android-apps"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {isAr ? 'ترتيب العرض' : 'Sort Order'}
                  </label>
                  <input
                    type="number"
                    value={catForm.sortOrder ?? 0}
                    onChange={(e) =>
                      setCatForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'وصف مختصر للقسم (عربي - اختياري)' : 'Section Description (Arabic)'}
                </label>
                <textarea
                  rows={2}
                  value={catForm.description?.ar || ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      description: { ar: e.target.value, en: prev.description?.en || '' },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {isAr ? 'وصف القسم (إنجليزي - اختياري)' : 'Section Description (English)'}
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={catForm.description?.en || ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      description: { ar: prev.description?.ar || '', en: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={catForm.published !== false}
                  onChange={(e) => setCatForm((prev) => ({ ...prev, published: e.target.checked }))}
                  className="rounded border-white/20 bg-[#08090B] text-indigo-600"
                />
                <span>{isAr ? 'إظهار القسم في الصفحة العامة' : 'Show section on public site'}</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingCat}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white disabled:opacity-60"
                >
                  {isSavingCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isAr ? 'حفظ القسم' : 'Save Section'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={Boolean(mediaPickerTarget)}
        onClose={() => setMediaPickerTarget(null)}
        onSelectImage={(url) => {
          if (mediaPickerTarget === 'icon') {
            setAppForm((prev) => ({ ...prev, iconUrl: url }));
          } else if (mediaPickerTarget === 'cover') {
            setAppForm((prev) => ({ ...prev, coverUrl: url }));
          } else if (mediaPickerTarget === 'gallery') {
            setAppForm((prev) => {
              const existing = prev.gallery || [];
              if (existing.includes(url)) return prev;
              return { ...prev, gallery: [...existing, url] };
            });
          } else if (mediaPickerTarget === 'ad-icon') {
            setAdForm((prev) => ({ ...prev, iconUrl: url }));
          } else if (mediaPickerTarget === 'ad-image') {
            setAdForm((prev) => ({ ...prev, customImageUrl: url }));
          }
        }}
        language={language}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'app'
            ? isAr
              ? 'حذف البرنامج / التطبيق'
              : 'Delete Software / App'
            : isAr
              ? 'حذف القسم'
              : 'Delete Section'
        }
        message={
          deleteTarget?.type === 'app'
            ? isAr
              ? `هل أنت متأكد من حذف "${deleteTarget?.label}" نهائياً؟`
              : `Are you sure you want to permanently delete "${deleteTarget?.label}"?`
            : isAr
              ? `هل أنت متأكد من حذف القسم "${deleteTarget?.label}"؟ ستظل التطبيقات المرتبطة به موجودة ويمكن نقلها لقسم آخر.`
              : `Are you sure you want to delete section "${deleteTarget?.label}"? Linked apps will remain and can be reassigned.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

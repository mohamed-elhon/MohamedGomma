import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Gift,
  Sparkles,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Tag,
  Share2,
  Globe,
  SlidersHorizontal,
  Star,
  Layers,
  Check,
  X,
  Gauge,
  MessageSquareText,
  LayoutDashboard,
  Code2,
  Zap,
  Flame,
  ShieldCheck,
  Wrench,
  Smartphone,
  Server,
  Filter,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { FreeService, FreeServiceStatus, FreeServicePricingType, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface FreeServicesViewProps {
  language: Language;
}

const AVAILABLE_ICONS = [
  { name: 'Gift', label: 'هدية / مجاني', icon: Gift },
  { name: 'Sparkles', label: 'ذكاء اصطناعي وبريق', icon: Sparkles },
  { name: 'Gauge', label: 'سرعة وأداء وسيو', icon: Gauge },
  { name: 'MessageSquareText', label: 'استشارات وتواصل', icon: MessageSquareText },
  { name: 'LayoutDashboard', label: 'لوحة تحكم وتجربة', icon: LayoutDashboard },
  { name: 'Code2', label: 'أكواد ومطورين', icon: Code2 },
  { name: 'Zap', label: 'أدوات فورية وسريعة', icon: Zap },
  { name: 'Flame', label: 'خدمة مميزة وشائعة', icon: Flame },
  { name: 'ShieldCheck', label: 'حماية وأمان', icon: ShieldCheck },
  { name: 'Wrench', label: 'صيانة ودعم فني', icon: Wrench },
  { name: 'Smartphone', label: 'تطبيقات وجوال', icon: Smartphone },
  { name: 'Server', label: 'استضافة وسيرفرات', icon: Server },
];

export const FreeServicesView: React.FC<FreeServicesViewProps> = ({ language }) => {
  const {
    settings,
    saveSettings,
    freeServices,
    saveFreeService,
    deleteFreeService,
    toggleFreeServiceStatus,
    toggleFreeServicePublished,
    toggleFreeServiceFeatured,
    showToast,
  } = useCms();
  const isAr = language === 'ar';

  const isSectionEnabled =
    settings?.freeServicesSection?.enabled !== false &&
    settings?.showFreeServicesSection !== false;

  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);

  const handleToggleSectionVisibility = async () => {
    setIsTogglingVisibility(true);
    const nextState = !isSectionEnabled;
    try {
      await saveSettings({
        ...settings,
        freeServicesSection: {
          ...settings?.freeServicesSection,
          enabled: nextState,
        },
        showFreeServicesSection: nextState,
      });
      showToast(
        nextState
          ? (isAr ? 'تم تفعيل قسم الخدمات المجانية وظهوره في الصفحة الرئيسية بنجاح 🟢' : 'Free services section is now VISIBLE on homepage 🟢')
          : (isAr ? 'تم إخفاء وتعطيل قسم الخدمات المجانية من الصفحة الرئيسية بنجاح 🔴' : 'Free services section is now HIDDEN from homepage 🔴'),
        'success'
      );
    } catch (err) {
      showToast(isAr ? 'تعذر تحديث إعدادات القسم' : 'Failed to update section settings', 'error');
    } finally {
      setIsTogglingVisibility(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPricing, setFilterPricing] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingService, setEditingService] = useState<FreeService | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FreeService | null>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'features' | 'media' | 'seo' | 'preview'>('general');

  // Input states for features & keywords
  const [featureInputAr, setFeatureInputAr] = useState('');
  const [featureInputEn, setFeatureInputEn] = useState('');
  const [keywordInput, setKeywordInput] = useState('');

  // Initial Form Data
  const defaultFormData: FreeService = {
    id: '',
    title: { ar: '', en: '' },
    status: 'active',
    statusNote: { ar: 'تعمل بكفاءة فائقة', en: 'Operational & Instant' },
    description: { ar: '', en: '' },
    pricingType: '100_free',
    badge: { ar: 'خدمة مجانية', en: '100% Free' },
    category: 'tools',
    categoryLabel: { ar: 'أدوات ومميزات', en: 'Tools & Features' },
    iconName: 'Gift',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop',
    actionUrl: '#contact',
    actionButtonText: { ar: 'ابدأ الاستخدام الآن', en: 'Get Started Free' },
    highlightNotice: { ar: 'متاحة بدون أي رسوم أو تسجيل', en: 'No credit card required' },
    features: {
      ar: [],
      en: [],
    },
    seo: {
      metaTitle: { ar: '', en: '' },
      metaDescription: { ar: '', en: '' },
      keywords: [],
      slug: '',
      ogImage: '',
    },
    sortOrder: freeServices.length + 1,
    published: true,
    featured: false,
    viewsCount: 0,
  };

  const [formData, setFormData] = useState<FreeService>(defaultFormData);

  // Filtered Services
  const filteredServices = freeServices.filter((srv) => {
    const matchesSearch =
      srv.title.ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.title.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.description.ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.description.en.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPricing = filterPricing === 'all' || srv.pricingType === filterPricing;
    const matchesStatus = filterStatus === 'all' || srv.status === filterStatus;

    return matchesSearch && matchesPricing && matchesStatus;
  });

  const stats = {
    total: freeServices.length,
    active: freeServices.filter((s) => s.status === 'active').length,
    fullyFree: freeServices.filter((s) => s.pricingType === '100_free').length,
    trials: freeServices.filter((s) => s.pricingType === 'trial').length,
    freemium: freeServices.filter((s) => s.pricingType === 'partially_free').length,
  };

  const handleOpenNew = () => {
    setEditingService(null);
    setFormData({
      ...defaultFormData,
      id: `free-srv-${Date.now()}`,
      sortOrder: freeServices.length + 1,
    });
    setActiveTab('general');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (srv: FreeService) => {
    setEditingService(srv);
    setFormData({
      ...srv,
      features: {
        ar: srv.features?.ar || [],
        en: srv.features?.en || [],
      },
      seo: {
        metaTitle: srv.seo?.metaTitle || { ar: srv.title.ar, en: srv.title.en },
        metaDescription: srv.seo?.metaDescription || { ar: srv.description.ar, en: srv.description.en },
        keywords: srv.seo?.keywords || [],
        slug: srv.seo?.slug || srv.id,
        ogImage: srv.seo?.ogImage || srv.image,
      },
    });
    setActiveTab('general');
    setIsModalOpen(true);
  };

  const handleInsertSampleService = async () => {
    const sampleService: FreeService = {
      id: `free-srv-${Date.now()}`,
      title: {
        ar: 'أداة فحص سرعة الموقع وسيو Google الفوري',
        en: 'Instant Website Speed & Google SEO Audit',
      },
      status: 'active',
      statusNote: { ar: 'تعمل بكفاءة وفحص فوري', en: 'Live & Operational' },
      description: {
        ar: 'أداة تشخيص برمجية تفحص سرعة تحميل صفحات موقعك، تجربة المستخدم Core Web Vitals وتوافق الـ SEO مجاناً وبدون أي تسجيل.',
        en: 'Advanced diagnostic utility analyzing page load speeds, Core Web Vitals UX, and Google SEO compatibility 100% free.',
      },
      pricingType: '100_free',
      badge: { ar: 'مجانية 100%', en: '100% Free' },
      category: 'tools',
      categoryLabel: { ar: 'أدوات وسيو وفحص', en: 'Audit & SEO Tools' },
      iconName: 'Zap',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop',
      actionUrl: '#contact',
      actionButtonText: { ar: 'افحص موقعك الآن مجاناً', en: 'Audit My Site Free' },
      highlightNotice: { ar: 'فحص فوري بدون تسجيل أو بطاقات', en: 'No registration needed' },
      features: {
        ar: [
          'قياس معايير Core Web Vitals الرسمية من Google',
          'كشف أخطاء السيو الداخلي On-Page والميتا تاج',
          'اقتراحات تحسين سرعة الأكواد وضغط الصور',
          'تقرير فوري شامل بنتيجة الفحص',
        ],
        en: [
          'Google Core Web Vitals scoring',
          'On-page SEO & metadata diagnostics',
          'Actionable code & image optimization tips',
          'Instant performance overview report',
        ],
      },
      seo: {
        metaTitle: { ar: 'فحص سرعة الموقع وسيو جوجل مجاناً', en: 'Free Website Speed & SEO Audit' },
        metaDescription: { ar: 'أداة مجانية لفحص وتدقيق أداء موقعك الإلكتروني وسيو جوجل.', en: 'Free audit tool for your website speed and Google SEO.' },
        keywords: ['seo', 'speed test', 'فحص سرعة', 'سيو مجاني'],
        slug: 'free-seo-audit',
        ogImage: '',
      },
      sortOrder: freeServices.length + 1,
      published: true,
      featured: true,
      viewsCount: 0,
    };

    try {
      await saveFreeService(sampleService);
      if (!isSectionEnabled) {
        await saveSettings({
          ...settings,
          showFreeServicesSection: true,
          freeServicesSection: {
            ...settings?.freeServicesSection,
            enabled: true,
          },
        });
      }
      showToast(
        isAr ? 'تمت إضافة خدمة تجريبية بنجاح وتفعيل ظهورها بالصفحة الرئيسية!' : 'Sample service created and active on homepage!',
        'success'
      );
    } catch {
      showToast(isAr ? 'حدث خطأ أثناء إضافة الخدمة' : 'Error adding service', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const titleAr = formData.title?.ar?.trim();
    if (!titleAr) {
      showToast(isAr ? 'يرجى إدخال اسم الخدمة بالعربية' : 'Please enter service name in Arabic', 'warning');
      return;
    }

    const payload: FreeService = {
      ...formData,
      id: formData.id || `free-srv-${Date.now()}`,
      title: {
        ar: titleAr,
        en: formData.title?.en?.trim() || titleAr,
      },
      description: {
        ar: formData.description?.ar?.trim() || '',
        en: formData.description?.en?.trim() || formData.description?.ar?.trim() || '',
      },
      image:
        formData.image?.trim() ||
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop',
      published: formData.published !== false,
      status: formData.status || 'active',
      pricingType: formData.pricingType || '100_free',
      actionUrl: formData.actionUrl?.trim() || '#contact',
      actionButtonText: {
        ar: formData.actionButtonText?.ar?.trim() || (isAr ? 'ابدأ الاستخدام الآن' : 'Get Started Free'),
        en: formData.actionButtonText?.en?.trim() || 'Get Started Free',
      },
      features: {
        ar: formData.features?.ar || [],
        en: formData.features?.en || [],
      },
    };

    try {
      await saveFreeService(payload);

      // Automatically guarantee the section is active and visible on the public homepage!
      if (!isSectionEnabled) {
        await saveSettings({
          ...settings,
          showFreeServicesSection: true,
          freeServicesSection: {
            ...settings?.freeServicesSection,
            enabled: true,
          },
        });
      }

      setIsModalOpen(false);
      showToast(
        isAr ? 'تم حفظ بيانات الخدمة المجانية وظهورها في الصفحة الرئيسية بنجاح!' : 'Free service saved and now active on homepage!',
        'success'
      );
    } catch {
      showToast(isAr ? 'حدث خطأ أثناء الحفظ' : 'Error while saving', 'error');
    }
  };

  const handleAddFeature = () => {
    if (!featureInputAr.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: {
        ar: [...prev.features.ar, featureInputAr.trim()],
        en: [...prev.features.en, featureInputEn.trim() || featureInputAr.trim()],
      },
    }));
    setFeatureInputAr('');
    setFeatureInputEn('');
  };

  const handleRemoveFeature = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      features: {
        ar: prev.features.ar.filter((_, i) => i !== idx),
        en: prev.features.en.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleAddKeyword = () => {
    if (!keywordInput.trim()) return;
    const clean = keywordInput.trim();
    if (formData.seo?.keywords.includes(clean)) return;

    setFormData((prev) => ({
      ...prev,
      seo: {
        ...prev.seo!,
        keywords: [...(prev.seo?.keywords || []), clean],
      },
    }));
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw: string) => {
    setFormData((prev) => ({
      ...prev,
      seo: {
        ...prev.seo!,
        keywords: (prev.seo?.keywords || []).filter((k) => k !== kw),
      },
    }));
  };

  const getStatusBadge = (status: FreeServiceStatus) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {isAr ? 'تعمل الآن' : 'Operational'}
          </span>
        );
      case 'inactive':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            {isAr ? 'متوقفة مؤقتاً' : 'Inactive'}
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            {isAr ? 'قيد الصيانة والتحديث' : 'Maintenance'}
          </span>
        );
    }
  };

  const getPricingBadge = (pricing: FreeServicePricingType) => {
    switch (pricing) {
      case '100_free':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Gift className="w-3 h-3 text-emerald-400" />
            {isAr ? 'مجانية بالكامل' : '100% Free'}
          </span>
        );
      case 'partially_free':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            {isAr ? 'مجاناً جزئياً (Freemium)' : 'Freemium'}
          </span>
        );
      case 'trial':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Clock className="w-3 h-3 text-purple-400" />
            {isAr ? 'نسخة تجريبية (Trial)' : 'Trial Version'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#111318] p-5 rounded-2xl border border-white/5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2">
              <span>{isAr ? 'إدارة قسم الخدمات المجانية' : 'Free Services Management'}</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {freeServices.length} {isAr ? 'خدمات' : 'services'}
              </span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              {isAr
                ? 'تحكم كامل بالاسم، الحالة (تعمل/لا تعمل)، السعر، المميزات، الصور، وإعدادات الـ SEO'
                : 'Manage names, status (active/inactive), pricing tier, additions, images, and SEO'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleInsertSampleService}
            className="px-3.5 py-2.5 rounded-xl bg-[#141720] hover:bg-[#1a1f2c] border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
            title={isAr ? 'إضافة نموذج خدمة فحص سرعة وسيو جاهز فوراً' : 'Add instant sample SEO/Speed audit tool'}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'إضافة نموذج خدمة جاهزة' : 'Add Sample Service'}</span>
          </button>

          <button
            onClick={handleOpenNew}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold transition-all shadow-lg shadow-emerald-950/40 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة خدمة مجانية جديدة' : 'Add Free Service'}</span>
          </button>
        </div>
      </div>

      {/* Section Homepage Visibility Control Banner */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg ${
          isSectionEnabled
            ? 'bg-gradient-to-r from-emerald-950/40 via-[#111318] to-emerald-950/20 border-emerald-500/30'
            : 'bg-gradient-to-r from-rose-950/40 via-[#111318] to-rose-950/20 border-rose-500/30'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border shadow-inner ${
              isSectionEnabled
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
            }`}
          >
            {isSectionEnabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-white">
                {isAr ? 'حالة ظهور قسم الخدمات المجانية بالرئيسية' : 'Homepage Section Visibility'}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  isSectionEnabled
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSectionEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`}
                />
                {isSectionEnabled
                  ? isAr
                    ? 'القسم مفعل ويظهر بالرئيسية 🟢'
                    : 'Section is Active & Visible 🟢'
                  : isAr
                  ? 'القسم مغلق ومخفي من الرئيسية 🔴'
                  : 'Section is Disabled & Hidden 🔴'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              {isSectionEnabled
                ? isAr
                  ? 'القسم يظهر في الصفحة الرئيسية لزوار الموقع عند وجود خدمات مفعلة، ويمكنك إخفاؤه في أي وقت بنقرة واحدة.'
                  : 'The section appears on the homepage when published services exist. You can hide it anytime.'
                : isAr
                ? 'القسم مخفي تماماً من الصفحة الرئيسية وقوائم الموقع ولن يظهر للزوار حتى تقوم بتفعيله.'
                : 'The section is completely hidden from the public homepage and visitors until you enable it.'}
            </p>
          </div>
        </div>

        <button
          onClick={handleToggleSectionVisibility}
          disabled={isTogglingVisibility}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-black border flex items-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50 ${
            isSectionEnabled
              ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/40 hover:border-rose-500/60'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-emerald-900/40'
          }`}
        >
          {isSectionEnabled ? (
            <>
              <EyeOff className="w-4 h-4" />
              <span>{isAr ? 'إغلاق وإخفاء القسم من الرئيسية' : 'Hide Section from Homepage'}</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              <span>{isAr ? 'تفعيل وإظهار القسم في الرئيسية' : 'Show Section on Homepage'}</span>
            </>
          )}
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#111318]/80 p-4 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">{isAr ? 'إجمالي الخدمات' : 'Total Services'}</p>
            <p className="text-2xl font-black text-white mt-1">{stats.total}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111318]/80 p-4 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">{isAr ? 'تعمل بنشاط' : 'Active & Live'}</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{stats.active}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111318]/80 p-4 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">{isAr ? 'مجانية بالكامل' : '100% Free'}</p>
            <p className="text-2xl font-black text-teal-300 mt-1">{stats.fullyFree}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center">
            <Gift className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111318]/80 p-4 rounded-xl border border-white/5 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">{isAr ? 'تجريبية وجزئية' : 'Trials & Freemium'}</p>
            <p className="text-2xl font-black text-amber-300 mt-1">{stats.trials + stats.freemium}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#111318] p-3 rounded-xl border border-white/5">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? 'بحث في الخدمات المجانية...' : 'Search free services...'}
            className="w-full bg-[#08090B] border border-white/10 rounded-lg ps-9 pe-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {/* Pricing Filter */}
          <div className="flex items-center gap-1 bg-[#08090B] p-1 rounded-lg border border-white/10 text-xs">
            <span className="text-zinc-500 px-2 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span className="hidden md:inline">{isAr ? 'السعر:' : 'Price:'}</span>
            </span>
            <button
              onClick={() => setFilterPricing('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPricing === 'all' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isAr ? 'الكل' : 'All'}
            </button>
            <button
              onClick={() => setFilterPricing('100_free')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPricing === '100_free' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isAr ? 'مجانية 100%' : '100% Free'}
            </button>
            <button
              onClick={() => setFilterPricing('partially_free')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPricing === 'partially_free' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isAr ? 'جزئية' : 'Freemium'}
            </button>
            <button
              onClick={() => setFilterPricing('trial')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterPricing === 'trial' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isAr ? 'تجريبية' : 'Trial'}
            </button>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-[#08090B] p-1 rounded-lg border border-white/10 text-xs">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filterStatus === 'all' ? 'bg-zinc-700 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isAr ? 'كافة الحالات' : 'All Status'}
            </button>
            <button
              onClick={() => setFilterStatus('active')}
              className={`px-2 py-1 rounded-md flex items-center gap-1 transition-colors ${
                filterStatus === 'active' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {isAr ? 'تعمل' : 'Active'}
            </button>
            <button
              onClick={() => setFilterStatus('inactive')}
              className={`px-2 py-1 rounded-md flex items-center gap-1 transition-colors ${
                filterStatus === 'inactive' ? 'bg-rose-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              {isAr ? 'لا تعمل' : 'Inactive'}
            </button>
          </div>
        </div>
      </div>

      {/* Services List / Cards */}
      {filteredServices.length === 0 ? (
        <div className="text-center py-20 px-6 bg-[#111318] rounded-2xl border border-white/5 shadow-inner">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-4 shadow-lg shadow-emerald-950/30">
            <Gift className="w-8 h-8" />
          </div>
          <p className="text-lg font-black text-white">
            {freeServices.length === 0
              ? isAr
                ? 'لا توجد خدمات مجانية مضافة حالياً (القائمة فارغة)'
                : 'No free services added yet (List is empty)'
              : isAr
              ? 'لا توجد خدمات مجانية مطابقة للبحث أو الفلتر'
              : 'No free services match your search or filter'}
          </p>
          <p className="text-xs text-zinc-400 mt-2 max-w-md mx-auto leading-relaxed">
            {freeServices.length === 0
              ? isAr
                ? 'قسم الخدمات المجانية جاهز بالكامل وتحت تحكمك. يمكنك إضافة أول خدمة مجانية أو أداة فحص وتحديد حالتها وسعرها وتفاصيل السيو الخاصة بها.'
                : 'The free services section is fully configured. You can start adding your first free tool, diagnostic service, or trial offering.'
              : isAr
              ? 'جرب تغيير معايير البحث أو اختيار "الكل" لعرض جميع الخدمات المضافة.'
              : 'Try clearing the search query or changing filters to view all services.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
            <button
              onClick={handleOpenNew}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-emerald-950/50 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إضافة أول خدمة مجانية الآن' : 'Create First Free Service Now'}</span>
            </button>

            <button
              onClick={handleInsertSampleService}
              className="px-5 py-3 bg-[#141720] hover:bg-[#1a1f2c] border border-emerald-500/30 text-emerald-300 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'إضافة نموذج خدمة جاهزة بنقرة واحدة' : 'Add Ready-Made Sample Service'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((srv) => {
            const IconComponent = AVAILABLE_ICONS.find((i) => i.name === srv.iconName)?.icon || Gift;
            return (
              <div
                key={srv.id}
                className="group relative bg-[#111318] rounded-2xl border border-white/10 hover:border-emerald-500/40 transition-all duration-300 flex flex-col overflow-hidden shadow-lg hover:shadow-emerald-950/20"
              >
                {/* Service Image Banner */}
                <div className="relative h-44 w-full overflow-hidden bg-zinc-900 border-b border-white/10">
                  <img
                    src={srv.image}
                    alt={srv.title[language] || srv.title.ar}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-transparent to-black/40" />

                  {/* Top floating Badges */}
                  <div className="absolute top-3 start-3 flex items-center gap-1.5 flex-wrap">
                    {getPricingBadge(srv.pricingType)}
                    {srv.badge && (srv.badge[language] || srv.badge.ar) && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/20">
                        {srv.badge[language] || srv.badge.ar}
                      </span>
                    )}
                  </div>

                  {/* Status Indicator */}
                  <div className="absolute top-3 end-3">{getStatusBadge(srv.status)}</div>

                  {/* Icon badge floating on edge */}
                  <div className="absolute -bottom-3 start-4 w-9 h-9 rounded-xl bg-[#08090B] border border-white/20 flex items-center justify-center text-emerald-400 shadow-md">
                    <IconComponent className="w-5 h-5" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 pt-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                        {srv.categoryLabel?.[language] || srv.categoryLabel?.ar || srv.category || 'أدوات ومميزات'}
                      </span>
                      {srv.statusNote?.[language] && (
                        <span className="text-[10px] text-zinc-400 bg-white/5 px-2 py-0.5 rounded">
                          {srv.statusNote[language]}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                      {srv.title[language] || srv.title.ar}
                    </h3>

                    <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                      {srv.description[language] || srv.description.ar}
                    </p>

                    {/* Features list count */}
                    {srv.features?.ar?.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-white/5 space-y-1.5">
                        <p className="text-[11px] font-bold text-zinc-300 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>
                            {srv.features.ar.length} {isAr ? 'مميزات وإضافات مدرجة' : 'Features included'}
                          </span>
                        </p>
                        <div className="text-[11px] text-zinc-400 line-clamp-1">
                          • {srv.features[language]?.[0] || srv.features.ar[0]}
                        </div>
                      </div>
                    )}

                    {/* SEO info badge */}
                    {srv.seo?.keywords && srv.seo.keywords.length > 0 && (
                      <div className="mt-3 flex items-center gap-1 flex-wrap">
                        {srv.seo.keywords.slice(0, 3).map((kw, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-zinc-800/80 text-zinc-300 px-1.5 py-0.5 rounded border border-white/5"
                          >
                            #{kw}
                          </span>
                        ))}
                        {srv.seo.keywords.length > 3 && (
                          <span className="text-[10px] text-zinc-500">+{srv.seo.keywords.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions & Toggles */}
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                    {/* Status quick toggle */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          toggleFreeServiceStatus(
                            srv.id,
                            srv.status === 'active' ? 'inactive' : 'active'
                          )
                        }
                        className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all ${
                          srv.status === 'active'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                        }`}
                        title={isAr ? 'تبديل حالة التشغيل (تعمل / لا تعمل)' : 'Toggle Operational Status'}
                      >
                        {srv.status === 'active' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span className="text-[11px] hidden sm:inline">
                          {srv.status === 'active' ? (isAr ? 'تعمل' : 'Active') : (isAr ? 'لا تعمل' : 'Inactive')}
                        </span>
                      </button>

                      {/* Published Toggle */}
                      <button
                        onClick={() => toggleFreeServicePublished(srv.id, !srv.published)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          srv.published
                            ? 'bg-zinc-800 border-white/10 text-zinc-300 hover:text-white'
                            : 'bg-zinc-900 border-white/5 text-zinc-600'
                        }`}
                        title={srv.published ? (isAr ? 'منشور في الموقع' : 'Published') : (isAr ? 'مخفي' : 'Hidden')}
                      >
                        {srv.published ? <Eye className="w-3.5 h-3.5 text-indigo-400" /> : <EyeOff className="w-3.5 h-3.5 text-zinc-600" />}
                      </button>

                      {/* Featured Toggle */}
                      <button
                        onClick={() => toggleFreeServiceFeatured(srv.id, !srv.featured)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          srv.featured
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                            : 'bg-zinc-800 border-white/10 text-zinc-500 hover:text-zinc-300'
                        }`}
                        title={isAr ? 'تمييز الخدمة' : 'Feature Service'}
                      >
                        <Star className={`w-3.5 h-3.5 ${srv.featured ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>

                    {/* Edit & Delete */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(srv)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-colors"
                        title={isAr ? 'تعديل كامل' : 'Edit Service'}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(srv)}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                        title={isAr ? 'حذف الخدمة' : 'Delete Service'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-[#0e1015] rounded-2xl border border-white/10 shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#141720] border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {editingService
                      ? isAr
                        ? 'تعديل بيانات الخدمة المجانية'
                        : 'Edit Free Service'
                      : isAr
                      ? 'إضافة خدمة مجانية جديدة'
                      : 'Create New Free Service'}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {isAr
                      ? 'حدد اسم الخدمة، حالتها، سعرها، إضافاتها، صورتها وبيانات الـ SEO'
                      : 'Configure service title, status, pricing tier, additions, media, and SEO tags'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className="flex items-center gap-2 px-6 py-2.5 bg-[#0a0c10] border-b border-white/5 overflow-x-auto text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('general')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'general'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{isAr ? 'البيانات الأساسية والحالة' : 'General & Status'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('features')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'features'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'الإضافات والمميزات' : 'Features & Additions'} ({formData.features.ar.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'media'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{isAr ? 'صورة الخدمة والروابط' : 'Media & Actions'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('seo')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'seo'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'تهيئة الـ SEO والميتا' : 'SEO & Metadata'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'preview'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isAr ? 'معاينة حية' : 'Live Preview'}</span>
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSave}>
              <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6">
                {/* 1. GENERAL TAB */}
                {activeTab === 'general' && (
                  <div className="space-y-5">
                    {/* Service Titles */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                          {isAr ? 'اسم الخدمة (بالعربية) *' : 'Service Title (Arabic) *'}
                        </label>
                        <input
                          type="text"
                          required
                          dir="rtl"
                          value={formData.title.ar}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              title: { ...formData.title, ar: e.target.value },
                            })
                          }
                          placeholder="مثال: فحص وتحليل أداء وسرعة المواقع وسيو Google"
                          className="w-full bg-[#141720] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                          {isAr ? 'اسم الخدمة (بالإنجليزية)' : 'Service Title (English)'}
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={formData.title.en}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              title: { ...formData.title, en: e.target.value },
                            })
                          }
                          placeholder="e.g., Free Website Performance & SEO Audit"
                          className="w-full bg-[#141720] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    {/* STATUS & PRICING TYPE (Requested Key Fields) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-[#141720] border border-white/5">
                      {/* Status Selection */}
                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-1.5 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isAr ? 'حالة الخدمة (تعمل / لا تعمل) *' : 'Service Status *'}</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: 'active' })}
                            className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                              formData.status === 'active'
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                : 'bg-[#0a0c10] border-white/10 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{isAr ? 'تعمل الآن 🟢' : 'Operational'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: 'inactive' })}
                            className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                              formData.status === 'inactive'
                                ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                                : 'bg-[#0a0c10] border-white/10 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full bg-rose-400" />
                            <span>{isAr ? 'لا تعمل 🔴' : 'Inactive'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: 'maintenance' })}
                            className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                              formData.status === 'maintenance'
                                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                                : 'bg-[#0a0c10] border-white/10 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            <span>{isAr ? 'صيانة 🟡' : 'Maintenance'}</span>
                          </button>
                        </div>

                        {/* Status Note */}
                        <div className="mt-3">
                          <label className="block text-[11px] text-zinc-400 mb-1">
                            {isAr ? 'ملاحظة الحالة المخصصة (تظهر للمستخدم):' : 'Custom Status Note:'}
                          </label>
                          <input
                            type="text"
                            value={formData.statusNote?.ar || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                statusNote: {
                                  ...formData.statusNote,
                                  ar: e.target.value,
                                  en: formData.statusNote?.en || e.target.value,
                                },
                              })
                            }
                            placeholder="مثال: تعمل بكفاءة 100% ومتاحة فوراً"
                            className="w-full bg-[#0a0c10] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Pricing Tier Selection */}
                      <div>
                        <label className="block text-xs font-bold text-teal-400 mb-1.5 flex items-center gap-1.5">
                          <Gift className="w-3.5 h-3.5" />
                          <span>{isAr ? 'سعر الخدمة وخطتها *' : 'Pricing Tier *'}</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, pricingType: '100_free' })}
                            className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                              formData.pricingType === '100_free'
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                : 'bg-[#0a0c10] border-white/10 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Gift className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{isAr ? 'مجانية بالكامل' : '100% Free'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, pricingType: 'partially_free' })}
                            className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                              formData.pricingType === 'partially_free'
                                ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                                : 'bg-[#0a0c10] border-white/10 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{isAr ? 'مجاناً جزئياً' : 'Freemium'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, pricingType: 'trial' })}
                            className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all flex flex-col items-center gap-1 ${
                              formData.pricingType === 'trial'
                                ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                                : 'bg-[#0a0c10] border-white/10 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5 text-purple-400" />
                            <span>{isAr ? 'تجريبية (Trial)' : 'Trial'}</span>
                          </button>
                        </div>

                        {/* Custom Badge Text */}
                        <div className="mt-3">
                          <label className="block text-[11px] text-zinc-400 mb-1">
                            {isAr ? 'شارة مميزة تظهر على البطاقة (Badge):' : 'Custom Badge Text:'}
                          </label>
                          <input
                            type="text"
                            value={formData.badge?.ar || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                badge: {
                                  ...formData.badge,
                                  ar: e.target.value,
                                  en: formData.badge?.en || e.target.value,
                                },
                              })
                            }
                            placeholder="مثال: الأكثر طلباً / هدية مجانية / أداة فورية"
                            className="w-full bg-[#0a0c10] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Descriptions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                          {isAr ? 'وصف الخدمة (بالعربية) *' : 'Description (Arabic) *'}
                        </label>
                        <textarea
                          rows={3}
                          dir="rtl"
                          value={formData.description.ar}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              description: { ...formData.description, ar: e.target.value },
                            })
                          }
                          placeholder="اكتب وصفاً جذاباً وشاملاً لمميزات الخدمة وكيف يستفيد منها الزائر..."
                          className="w-full bg-[#141720] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                          {isAr ? 'وصف الخدمة (بالإنجليزية)' : 'Description (English)'}
                        </label>
                        <textarea
                          rows={3}
                          dir="ltr"
                          value={formData.description.en}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              description: { ...formData.description, en: e.target.value },
                            })
                          }
                          placeholder="A comprehensive overview of what the user receives..."
                          className="w-full bg-[#141720] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Icon & Category Selection */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                          {isAr ? 'أيقونة الخدمة' : 'Service Icon'}
                        </label>
                        <div className="grid grid-cols-6 gap-2 bg-[#141720] p-3 rounded-xl border border-white/10">
                          {AVAILABLE_ICONS.map((ic) => {
                            const IconC = ic.icon;
                            const isSelected = formData.iconName === ic.name;
                            return (
                              <button
                                key={ic.name}
                                type="button"
                                onClick={() => setFormData({ ...formData, iconName: ic.name })}
                                title={ic.label}
                                className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                                  isSelected
                                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/40 scale-105'
                                    : 'bg-[#08090B] text-zinc-400 hover:text-white hover:bg-white/5'
                                }`}
                              >
                                <IconC className="w-4 h-4" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                          {isAr ? 'تصنيف الخدمة' : 'Service Category'}
                        </label>
                        <div className="space-y-2 bg-[#141720] p-3 rounded-xl border border-white/10">
                          <input
                            type="text"
                            value={formData.categoryLabel?.ar || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                category: 'tools',
                                categoryLabel: {
                                  ar: e.target.value,
                                  en: formData.categoryLabel?.en || e.target.value,
                                },
                              })
                            }
                            placeholder="مثال: أدوات وسيو / استشارات برمجية / ذكاء اصطناعي"
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                          <div className="flex items-center gap-2 pt-1">
                            <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.published}
                                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                                className="rounded bg-zinc-800 border-zinc-700 text-emerald-600 focus:ring-emerald-500"
                              />
                              <span>{isAr ? 'نشر في الموقع العام' : 'Publish to website'}</span>
                            </label>

                            <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer ms-4">
                              <input
                                type="checkbox"
                                checked={formData.featured}
                                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                                className="rounded bg-zinc-800 border-zinc-700 text-amber-500 focus:ring-amber-500"
                              />
                              <span>{isAr ? 'خدمة مميزة (Featured)' : 'Featured Service'}</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. FEATURES & ADDITIONS TAB (Requested 'اضافات اخرى') */}
                {activeTab === 'features' && (
                  <div className="space-y-5">
                    <div className="bg-[#141720] p-4 rounded-xl border border-white/10">
                      <h4 className="text-xs font-bold text-white flex items-center gap-2 mb-3">
                        <Plus className="w-4 h-4 text-emerald-400" />
                        <span>{isAr ? 'إضافة ميزة أو إضافة جديدة للخدمة' : 'Add New Feature / Item'}</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <input
                          type="text"
                          dir="rtl"
                          value={featureInputAr}
                          onChange={(e) => setFeatureInputAr(e.target.value)}
                          placeholder="الميزة بالعربية (مثال: فحص شهادة الأمان SSL وسرعة الاستجابة)"
                          className="bg-[#08090B] border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={featureInputEn}
                          onChange={(e) => setFeatureInputEn(e.target.value)}
                          placeholder="Feature in English (e.g. SSL encryption & speed audit)"
                          className="bg-[#08090B] border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleAddFeature}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isAr ? 'إدراج الميزة بالقائمة' : 'Add to Features List'}</span>
                      </button>
                    </div>

                    {/* Features List */}
                    <div>
                      <h4 className="text-xs font-bold text-zinc-300 mb-2">
                        {isAr ? 'المميزات والإضافات الحالية:' : 'Current Features & Deliverables:'}
                      </h4>
                      {formData.features.ar.length === 0 ? (
                        <p className="text-xs text-zinc-500 italic p-4 bg-[#141720] rounded-xl text-center">
                          {isAr ? 'لم تتم إضافة مميزات بعد. أضف بعض المميزات لتعزيز جاذبية الخدمة.' : 'No features added yet.'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {formData.features.ar.map((feat, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-3 p-3 bg-[#141720] rounded-xl border border-white/5"
                            >
                              <div className="flex items-center gap-2.5 text-xs text-zinc-200">
                                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">
                                  {idx + 1}
                                </span>
                                <div>
                                  <p className="font-semibold text-white">{feat}</p>
                                  {formData.features.en?.[idx] && (
                                    <p className="text-[11px] text-zinc-400">{formData.features.en[idx]}</p>
                                  )}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveFeature(idx)}
                                className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Highlight Notice */}
                    <div className="bg-[#141720] p-4 rounded-xl border border-white/10">
                      <label className="block text-xs font-bold text-amber-300 mb-1.5">
                        {isAr ? 'تنويه خاص أو ملحوظة مميزة (Highlight Notice)' : 'Special Highlight Notice'}
                      </label>
                      <input
                        type="text"
                        value={formData.highlightNotice?.ar || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            highlightNotice: {
                              ...formData.highlightNotice,
                              ar: e.target.value,
                              en: formData.highlightNotice?.en || e.target.value,
                            },
                          })
                        }
                        placeholder="مثال: فحص فوري بدون تسجيل أو بطاقة ائتمان"
                        className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {/* 3. MEDIA & ACTION BUTTON TAB (Requested 'صورة للخدمة') */}
                {activeTab === 'media' && (
                  <div className="space-y-5">
                    {/* Image URL & Preview */}
                    <div className="bg-[#141720] p-4 rounded-xl border border-white/10 space-y-4">
                      <h4 className="text-xs font-bold text-white flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-emerald-400" />
                        <span>{isAr ? 'صورة الخدمة الرئيسية (Image URL) *' : 'Service Hero Image URL *'}</span>
                      </h4>

                      <div>
                        <input
                          type="text"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                        <p className="text-[11px] text-zinc-400 mt-1">
                          {isAr
                            ? 'أدخل رابط صورة عالي الدقة يوضح طبيعة الخدمة وأدواتها.'
                            : 'Enter high-resolution direct image URL.'}
                        </p>
                      </div>

                      {/* Live Image Box */}
                      {formData.image && (
                        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-white/10 bg-zinc-900">
                          <img
                            src={formData.image}
                            alt="Service preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop';
                            }}
                          />
                          <div className="absolute top-2 end-2 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-semibold text-white">
                            {isAr ? 'معاينة الصورة' : 'Image Preview'}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Button Link & Text */}
                    <div className="bg-[#141720] p-4 rounded-xl border border-white/10 space-y-3">
                      <h4 className="text-xs font-bold text-white flex items-center gap-2">
                        <ExternalLink className="w-4 h-4 text-cyan-400" />
                        <span>{isAr ? 'زر الإجراء المباشر للخدمة (Call to Action)' : 'Direct CTA Button'}</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-zinc-400 mb-1">
                            {isAr ? 'نص الزر بالعربية:' : 'Button Text (AR):'}
                          </label>
                          <input
                            type="text"
                            value={formData.actionButtonText?.ar || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                actionButtonText: {
                                  ...formData.actionButtonText,
                                  ar: e.target.value,
                                  en: formData.actionButtonText?.en || e.target.value,
                                },
                              })
                            }
                            placeholder="مثال: ابدأ الفحص مجاناً / حجز استشارة"
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-zinc-400 mb-1">
                            {isAr ? 'رابط الزر (داخلي أو خارجي):' : 'Target URL:'}
                          </label>
                          <input
                            type="text"
                            value={formData.actionUrl || ''}
                            onChange={(e) => setFormData({ ...formData, actionUrl: e.target.value })}
                            placeholder="#contact أو رابط أداة خارجية"
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. SEO TAB (Requested 'seo للخدمة') */}
                {activeTab === 'seo' && (
                  <div className="space-y-5">
                    <div className="bg-[#141720] p-4 rounded-xl border border-white/10 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-white flex items-center gap-2">
                          <Globe className="w-4 h-4 text-emerald-400" />
                          <span>{isAr ? 'إعدادات محركات البحث والسيو (SEO)' : 'SEO Configuration'}</span>
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              seo: {
                                metaTitle: {
                                  ar: `${formData.title.ar} — محمد جمعة`,
                                  en: `${formData.title.en || formData.title.ar} — Mohamed Gomaa`,
                                },
                                metaDescription: {
                                  ar: formData.description.ar,
                                  en: formData.description.en || formData.description.ar,
                                },
                                keywords: [
                                  'خدمة مجانية',
                                  'محمد جمعة',
                                  ...(formData.title.ar.split(' ').slice(0, 3)),
                                ],
                                slug: formData.title.en
                                  ? formData.title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                                  : `free-service-${Date.now()}`,
                                ogImage: formData.image,
                              },
                            });
                            showToast(isAr ? 'تم توليد وسوم السيو تلقائياً!' : 'SEO tags generated!', 'info');
                          }}
                          className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{isAr ? 'توليد تلقائي من بيانات الخدمة' : 'Auto-Generate SEO'}</span>
                        </button>
                      </div>

                      {/* Meta Titles */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                            {isAr ? 'عنوان السيو Meta Title (عربي):' : 'Meta Title (AR):'}
                          </label>
                          <input
                            type="text"
                            dir="rtl"
                            value={formData.seo?.metaTitle?.ar || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                seo: {
                                  ...formData.seo!,
                                  metaTitle: { ...formData.seo!.metaTitle, ar: e.target.value },
                                },
                              })
                            }
                            placeholder="مثال: فحص أداء وسرعة المواقع مجاناً — محمد جمعة"
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                            {isAr ? 'عنوان السيو Meta Title (إنجليزي):' : 'Meta Title (EN):'}
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            value={formData.seo?.metaTitle?.en || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                seo: {
                                  ...formData.seo!,
                                  metaTitle: { ...formData.seo!.metaTitle, en: e.target.value },
                                },
                              })
                            }
                            placeholder="e.g. Free Website Performance Audit — Mohamed Gomaa"
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Meta Description */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                            {isAr ? 'وصف الميتا Meta Description (عربي):' : 'Meta Description (AR):'}
                          </label>
                          <textarea
                            rows={2}
                            dir="rtl"
                            value={formData.seo?.metaDescription?.ar || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                seo: {
                                  ...formData.seo!,
                                  metaDescription: { ...formData.seo!.metaDescription, ar: e.target.value },
                                },
                              })
                            }
                            placeholder="وصف مختصر يظهر في محركات البحث جوجل..."
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                            {isAr ? 'وصف الميتا Meta Description (إنجليزي):' : 'Meta Description (EN):'}
                          </label>
                          <textarea
                            rows={2}
                            dir="ltr"
                            value={formData.seo?.metaDescription?.en || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                seo: {
                                  ...formData.seo!,
                                  metaDescription: { ...formData.seo!.metaDescription, en: e.target.value },
                                },
                              })
                            }
                            placeholder="Concise summary snippet for Google Search results..."
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Slug & OG Image */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                            {isAr ? 'الرابط الصديق للسيو (URL Slug):' : 'URL Slug:'}
                          </label>
                          <input
                            type="text"
                            value={formData.seo?.slug || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                seo: { ...formData.seo!, slug: e.target.value },
                              })
                            }
                            placeholder="free-website-audit"
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-zinc-300 font-semibold mb-1">
                            {isAr ? 'صورة المشاركة الاجتماعية (OpenGraph Image):' : 'OG Share Image URL:'}
                          </label>
                          <input
                            type="text"
                            value={formData.seo?.ogImage || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                seo: { ...formData.seo!, ogImage: e.target.value },
                              })
                            }
                            placeholder="https://..."
                            className="w-full bg-[#08090B] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Keywords Manager */}
                      <div className="pt-2 border-t border-white/5">
                        <label className="block text-[11px] text-zinc-300 font-semibold mb-1.5 flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-teal-400" />
                          <span>{isAr ? 'الكلمات المفتاحية (SEO Keywords):' : 'SEO Keywords:'}</span>
                        </label>
                        <div className="flex items-center gap-2 mb-2">
                          <input
                            type="text"
                            value={keywordInput}
                            onChange={(e) => setKeywordInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddKeyword();
                              }
                            }}
                            placeholder={isAr ? 'اكتب الكلمة واضغط إضافة...' : 'Add keyword...'}
                            className="flex-1 bg-[#08090B] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={handleAddKeyword}
                            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg transition-colors"
                          >
                            {isAr ? 'إضافة' : 'Add'}
                          </button>
                        </div>

                        {/* Keyword Tags */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(formData.seo?.keywords || []).map((kw, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                            >
                              <span>{kw}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveKeyword(kw)}
                                className="text-emerald-400 hover:text-rose-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Google Search Snippet Simulation */}
                      <div className="p-3.5 bg-[#0a0c10] rounded-xl border border-white/5">
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-2">
                          {isAr ? 'محاكاة لظهور النتيجة في بحث Google:' : 'Google Search Snippet Preview:'}
                        </p>
                        <div className="space-y-1 font-sans">
                          <p className="text-xs text-zinc-400">
                            https://mohamedgomaa.dev/free-services/{formData.seo?.slug || 'audit'}
                          </p>
                          <p className="text-sm font-bold text-sky-400 hover:underline cursor-pointer">
                            {formData.seo?.metaTitle?.ar || formData.title.ar || 'فحص وتحليل المواقع مجاناً'}
                          </p>
                          <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                            {formData.seo?.metaDescription?.ar ||
                              formData.description.ar ||
                              'وصف الخدمة المجانية وكيفية الاستفادة منها...'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. LIVE PREVIEW TAB */}
                {activeTab === 'preview' && (
                  <div className="p-4 bg-[#08090B] rounded-xl border border-white/10 flex flex-col items-center">
                    <p className="text-xs text-zinc-400 mb-4">
                      {isAr
                        ? 'هكذا ستظهر بطاقة الخدمة المجانية في الواجهة الرئيسية للموقع العام:'
                        : 'Live card rendering as it will appear in the main website section:'}
                    </p>

                    <div className="w-full max-w-md bg-[#111318] rounded-2xl border border-emerald-500/40 overflow-hidden shadow-2xl">
                      {/* Image Banner */}
                      <div className="relative h-44 w-full bg-zinc-900">
                        <img
                          src={
                            formData.image ||
                            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop'
                          }
                          alt="preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-transparent to-black/40" />
                        <div className="absolute top-3 start-3 flex items-center gap-1.5">
                          {getPricingBadge(formData.pricingType)}
                          {formData.badge?.ar && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/20">
                              {formData.badge.ar}
                            </span>
                          )}
                        </div>
                        <div className="absolute top-3 end-3">{getStatusBadge(formData.status)}</div>
                      </div>

                      <div className="p-5">
                        <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                          {formData.categoryLabel?.ar || 'أدوات وسيو'}
                        </span>
                        <h3 className="text-base font-bold text-white mt-1">
                          {formData.title.ar || (isAr ? 'اسم الخدمة التجريبية' : 'Sample Service Name')}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                          {formData.description.ar || (isAr ? 'وصف الخدمة المجانية ومميزاتها...' : 'Description text...')}
                        </p>

                        {formData.features.ar.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-white/5 space-y-1.5">
                            {formData.features.ar.map((f, i) => (
                              <div key={i} className="flex items-center gap-1.5 text-xs text-zinc-300">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span>{f}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                          <button
                            type="button"
                            className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                          >
                            <span>{formData.actionButtonText?.ar || (isAr ? 'ابدأ الآن مجاناً' : 'Start Free')}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between px-6 py-4 bg-[#141720] border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold transition-colors"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-950/40 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>{editingService ? (isAr ? 'حفظ التعديلات' : 'Update Service') : (isAr ? 'إضافة الخدمة' : 'Save Service')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          title={isAr ? 'تأكيد حذف الخدمة المجانية' : 'Confirm Delete'}
          message={
            isAr
              ? `هل أنت متأكد من حذف الخدمة المجانية "${deleteTarget.title.ar}"؟ لا يمكن التراجع عن هذا الإجراء.`
              : `Are you sure you want to delete "${deleteTarget.title.en || deleteTarget.title.ar}"? This cannot be undone.`
          }
          confirmLabel={isAr ? 'نعم، احذف الخدمة' : 'Delete'}
          cancelLabel={isAr ? 'إلغاء' : 'Cancel'}
          isDestructive={true}
          onConfirm={async () => {
            await deleteFreeService(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

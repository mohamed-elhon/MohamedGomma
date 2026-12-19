import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Briefcase,
  Layout,
  Code2,
  Server,
  Sparkles,
  Video,
  Cpu,
  Layers,
  Palette,
  Smartphone,
  Network,
  ShoppingBag,
  Globe,
  Database,
  ShieldCheck,
  QrCode,
  Wrench,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  DollarSign,
  Clock,
  Calendar,
  Tag,
  Percent,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { Service, Language, ServicePricing } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface ServicesViewProps {
  language: Language;
}

const AVAILABLE_ICONS = [
  { name: 'Code2', label: 'Code & CRM', icon: Code2 },
  { name: 'Smartphone', label: 'Mobile / UI/UX', icon: Smartphone },
  { name: 'Palette', label: 'Branding & Palette', icon: Palette },
  { name: 'Sparkles', label: 'Sparkles / AI Video', icon: Sparkles },
  { name: 'Server', label: 'Server / VPS Hosting', icon: Server },
  { name: 'Network', label: 'Networks & CCTV', icon: Network },
  { name: 'ShoppingBag', label: 'E-Commerce / QR', icon: ShoppingBag },
  { name: 'Cpu', label: 'Cpu / Electronics Maintenance', icon: Cpu },
  { name: 'Layers', label: 'Layers & Digital Automation', icon: Layers },
  { name: 'Layout', label: 'Layout / Web Design', icon: Layout },
  { name: 'Video', label: 'Video / Media', icon: Video },
  { name: 'Globe', label: 'Globe / Web Solutions', icon: Globe },
  { name: 'Database', label: 'Database & Systems', icon: Database },
  { name: 'ShieldCheck', label: 'Security & Protection', icon: ShieldCheck },
  { name: 'QrCode', label: 'QR Code Menu & Scanning', icon: QrCode },
  { name: 'Wrench', label: 'Wrench & IT Support', icon: Wrench },
  { name: 'Briefcase', label: 'Corporate Services', icon: Briefcase },
];

const CURRENCY_PRESETS = [
  { label: '$ USD', value: '$' },
  { label: 'ر.س SAR', value: 'SAR' },
  { label: 'ج.م EGP', value: 'EGP' },
  { label: 'د.إ AED', value: 'AED' },
  { label: '€ EUR', value: '€' },
];

export const ServicesView: React.FC<ServicesViewProps> = ({ language }) => {
  const { services, saveService, deleteService, showToast } = useCms();
  const isAr = language === 'ar';

  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [capInputAr, setCapInputAr] = useState('');
  const [capInputEn, setCapInputEn] = useState('');
  const [delivInputAr, setDelivInputAr] = useState('');
  const [delivInputEn, setDelivInputEn] = useState('');

  const [formData, setFormData] = useState<Service>({
    id: '',
    number: '01',
    title: { ar: '', en: '' },
    tagline: { ar: '', en: '' },
    description: { ar: '', en: '' },
    capabilities: { ar: [], en: [] },
    deliverables: { ar: [], en: [] },
    iconName: 'Layout',
    pricing: {
      monthly: 120,
      once: 850,
      annual: 1100,
      currency: '$',
      annualDiscountPercent: 20,
      monthlyDuration: { ar: 'تجديد شهري مرن (30 يوماً)', en: 'Flexible monthly plan (30 days)' },
      onceDuration: { ar: 'تسليم متكامل خلال 7 - 14 يوم عمل', en: 'Delivered in 7-14 business days' },
      annualDuration: { ar: 'اشتراك سنوي كامل (12 شهراً)', en: 'Full 12-month annual subscription' },
      deliveryTime: { ar: 'بدء التنفيذ فوراً خلال 24 ساعة', en: 'Kickoff within 24 hours' },
      billingNote: { ar: 'تشمل الدعم الفني وتحديثات الأمان والفواتير الرسمية', en: 'Includes technical support, updates, and official invoicing' },
    },
    published: true,
    sortOrder: 1,
  });

  const handleOpenNew = () => {
    setEditingService(null);
    setFormData({
      id: `srv-${Date.now()}`,
      number: `0${services.length + 1}`,
      title: { ar: '', en: '' },
      tagline: { ar: '', en: '' },
      description: { ar: '', en: '' },
      capabilities: { ar: [], en: [] },
      deliverables: { ar: [], en: [] },
      iconName: 'Layout',
      pricing: {
        availablePlans: ['monthly', 'once', 'annual'],
        primaryPlan: 'monthly',
        monthly: 120,
        once: 850,
        annual: 1100,
        currency: '$',
        annualDiscountPercent: 20,
        monthlyDuration: { ar: 'تجديد شهري مرن (30 يوماً)', en: 'Flexible monthly plan (30 days)' },
        onceDuration: { ar: 'تسليم متكامل خلال 7 - 14 يوم عمل', en: 'Delivered in 7-14 business days' },
        annualDuration: { ar: 'اشتراك سنوي كامل (12 شهراً)', en: 'Full 12-month annual subscription' },
        deliveryTime: { ar: 'بدء التنفيذ فوراً خلال 24 ساعة', en: 'Kickoff within 24 hours' },
        billingNote: { ar: 'تشمل الدعم الفني وتحديثات الأمان والفواتير الرسمية', en: 'Includes technical support, updates, and official invoicing' },
      },
      published: true,
      sortOrder: services.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (srv: Service) => {
    setEditingService(srv);
    
    // Determine existing available plans
    let defaultPlans: ('monthly' | 'once' | 'annual')[] = srv.pricing?.availablePlans || [];
    if (!defaultPlans.length) {
      if (typeof srv.pricing?.monthly === 'number' && srv.pricing.monthly > 0) defaultPlans.push('monthly');
      if (typeof srv.pricing?.once === 'number' && srv.pricing.once > 0) defaultPlans.push('once');
      if (typeof srv.pricing?.annual === 'number' && srv.pricing.annual > 0) defaultPlans.push('annual');
      if (!defaultPlans.length) defaultPlans = ['monthly', 'once', 'annual'];
    }

    setFormData({
      ...srv,
      pricing: {
        availablePlans: defaultPlans,
        primaryPlan: srv.pricing?.primaryPlan || defaultPlans[0] || 'once',
        monthly: srv.pricing?.monthly ?? 120,
        once: srv.pricing?.once ?? 850,
        annual: srv.pricing?.annual ?? 1100,
        currency: srv.pricing?.currency ?? '$',
        annualDiscountPercent: srv.pricing?.annualDiscountPercent ?? 20,
        monthlyDuration: srv.pricing?.monthlyDuration ?? { ar: 'تجديد شهري مرن (30 يوماً)', en: 'Flexible monthly plan (30 days)' },
        onceDuration: srv.pricing?.onceDuration ?? { ar: 'تسليم متكامل خلال 7 - 14 يوم عمل', en: 'Delivered in 7-14 business days' },
        annualDuration: srv.pricing?.annualDuration ?? { ar: 'اشتراك سنوي كامل (12 شهراً)', en: 'Full 12-month annual subscription' },
        deliveryTime: srv.pricing?.deliveryTime ?? { ar: 'بدء التنفيذ فوراً خلال 24 ساعة', en: 'Kickoff within 24 hours' },
        billingNote: srv.pricing?.billingNote ?? { ar: 'تشمل الدعم الفني وتحديثات الأمان والفواتير الرسمية', en: 'Includes technical support, updates, and official invoicing' },
      },
    });
    setIsModalOpen(true);
  };

  const handleAddCapability = () => {
    if (!capInputAr.trim() && !capInputEn.trim()) return;
    setFormData((prev) => ({
      ...prev,
      capabilities: {
        ar: [...prev.capabilities.ar, capInputAr.trim() || capInputEn.trim()],
        en: [...prev.capabilities.en, capInputEn.trim() || capInputAr.trim()],
      },
    }));
    setCapInputAr('');
    setCapInputEn('');
  };

  const handleRemoveCapability = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      capabilities: {
        ar: prev.capabilities.ar.filter((_, i) => i !== index),
        en: prev.capabilities.en.filter((_, i) => i !== index),
      },
    }));
  };

  const handleAddDeliverable = () => {
    if (!delivInputAr.trim() && !delivInputEn.trim()) return;
    setFormData((prev) => ({
      ...prev,
      deliverables: {
        ar: [...prev.deliverables.ar, delivInputAr.trim() || delivInputEn.trim()],
        en: [...prev.deliverables.en, delivInputEn.trim() || delivInputAr.trim()],
      },
    }));
    setDelivInputAr('');
    setDelivInputEn('');
  };

  const handleRemoveDeliverable = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      deliverables: {
        ar: prev.deliverables.ar.filter((_, i) => i !== index),
        en: prev.deliverables.en.filter((_, i) => i !== index),
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.ar.trim() && !formData.title.en.trim()) {
      showToast(isAr ? 'يرجى كتابة عنوان الخدمة' : 'Please enter service title', 'error');
      return;
    }

    try {
      await saveService(formData);
      setIsModalOpen(false);
    } catch {
      showToast(isAr ? 'فشل حفظ الخدمة' : 'Failed to save service', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteService(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف الخدمة' : 'Failed to delete service', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-indigo-400" />
            <span>{isAr ? 'إدارة الخدمات، الباقات والأسعار الرقمية' : 'Services, Packages & Pricing Hub'}</span>
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'التحكم الكامل في أسعار الاشتراكات الشهرية والسنوية، مدد التسليم، مواعيد التجديد، والقدرات الفنية.'
              : 'Full control over monthly & annual subscription rates, delivery durations, renewal cycles, and deliverables.'}
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة خدمة جديدة' : 'Add Service'}</span>
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((srv) => {
          const matchedIcon = AVAILABLE_ICONS.find((i) => i.name === srv.iconName);
          const IconComponent = matchedIcon ? matchedIcon.icon : Briefcase;
          const isPublished = srv.published !== false;
          const pricing = srv.pricing;
          const currency = pricing?.currency || '$';

          return (
            <div
              key={srv.id}
              className="p-6 rounded-3xl bg-[#111318] border border-white/5 hover:border-indigo-500/30 transition-all flex flex-col justify-between gap-4 group shadow-sm"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-500 font-bold">{srv.number}</span>
                    {!isPublished && (
                      <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-[10px] text-zinc-400">
                        {isAr ? 'مسودة' : 'Draft'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 text-start">
                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-indigo-400 transition-colors font-arabic">
                    {isAr ? (srv.title?.ar || srv.title?.en || '') : (srv.title?.en || srv.title?.ar || '')}
                  </h3>
                  <p className="text-xs text-indigo-300 font-medium">
                    {isAr ? (srv.tagline?.ar || srv.tagline?.en || '') : (srv.tagline?.en || srv.tagline?.ar || '')}
                  </p>
                  <p className="text-xs text-[#9297A3] line-clamp-2 leading-relaxed">
                    {isAr ? (srv.description?.ar || srv.description?.en || '') : (srv.description?.en || srv.description?.ar || '')}
                  </p>
                </div>

                {/* Pricing & Duration Summary Badges */}
                {(() => {
                  let srvPlans: ('monthly' | 'once' | 'annual')[] = [];
                  if (Array.isArray(pricing?.availablePlans) && pricing.availablePlans.length > 0) {
                    srvPlans = pricing.availablePlans;
                  } else {
                    if (typeof pricing?.monthly === 'number' && pricing.monthly > 0) srvPlans.push('monthly');
                    if (typeof pricing?.once === 'number' && pricing.once > 0) srvPlans.push('once');
                    if (typeof pricing?.annual === 'number' && pricing.annual > 0) srvPlans.push('annual');
                    if (!srvPlans.length) srvPlans = ['monthly', 'once', 'annual'];
                  }

                  const isOnlyOnce = srvPlans.length === 1 && srvPlans[0] === 'once';

                  return (
                    <div className="p-3 rounded-2xl bg-[#08090B] border border-white/5 space-y-2">
                      {/* Plan indicator pills */}
                      <div className="flex items-center gap-1.5 flex-wrap pb-1 border-b border-white/5">
                        <span className="text-[10px] text-zinc-500 font-semibold">{isAr ? 'الخيارات المتاحة:' : 'Plans:'}</span>
                        {srvPlans.map((p) => (
                          <span
                            key={p}
                            className={`text-[9px] px-2 py-0.5 rounded-full font-bold font-arabic ${
                              p === 'once'
                                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                                : p === 'monthly'
                                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            {p === 'once' ? (isAr ? 'تنفيذ لمرة واحدة' : 'One-Time') : p === 'monthly' ? (isAr ? 'شهري' : 'Monthly') : (isAr ? 'سنوي' : 'Annual')}
                          </span>
                        ))}
                      </div>

                      {srvPlans.includes('monthly') && (
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-zinc-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-indigo-400" />
                            <span>{isAr ? 'شهري:' : 'Monthly:'}</span>
                          </span>
                          <span className="font-bold text-white">
                            {currency}{pricing?.monthly ?? 120}
                            <span className="text-[10px] text-zinc-500 font-normal ms-1">
                              /{isAr ? 'شهر' : 'mo'}
                            </span>
                          </span>
                        </div>
                      )}

                      {srvPlans.includes('once') && (
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-cyan-400 flex items-center gap-1 font-semibold">
                            <Tag className="w-3 h-3 text-cyan-400" />
                            <span>{isAr ? 'مرة واحدة (مشروع):' : 'One-Time:'}</span>
                          </span>
                          <span className="font-bold text-cyan-300">
                            {currency}{pricing?.once ?? 850}
                          </span>
                        </div>
                      )}

                      {srvPlans.includes('annual') && (
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-zinc-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-emerald-400" />
                            <span>{isAr ? 'سنوي:' : 'Annual:'}</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">
                              -{pricing?.annualDiscountPercent ?? 20}%
                            </span>
                            <span className="font-bold text-emerald-400">
                              {currency}{pricing?.annual ?? 1100}
                              <span className="text-[10px] text-zinc-500 font-normal ms-1">
                                /{isAr ? 'سنة' : 'yr'}
                              </span>
                            </span>
                          </div>
                        </div>
                      )}

                      {isOnlyOnce && (
                        <div className="text-[10px] text-cyan-400/90 font-arabic pt-1">
                          {pricing?.onceDuration?.[isAr ? 'ar' : 'en'] || (isAr ? 'تسليم متكامل بدون اشتراك دوري' : 'Turnkey delivery, no recurring fees')}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Capabilities and Deliverables Count */}
                <div className="pt-1 flex items-center justify-between text-[11px] text-[#9297A3]">
                  <span>{isAr ? `${(srv.capabilities?.ar || []).length} مميزات` : `${(srv.capabilities?.en || []).length} Capabilities`}</span>
                  <span>{isAr ? `${(srv.deliverables?.ar || []).length} مخرجات` : `${(srv.deliverables?.en || []).length} Deliverables`}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button
                  onClick={() => handleOpenEdit(srv)}
                  className="px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isAr ? 'تعديل الخدمة والأسعار' : 'Edit & Pricing'}</span>
                </button>
                <button
                  onClick={() => setDeleteTarget(srv)}
                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                  title={isAr ? 'حذف' : 'Delete'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-4xl max-h-[92vh] bg-[#111318] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col overflow-hidden space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-base font-bold text-white font-arabic flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-indigo-400" />
                <span>
                  {editingService
                    ? isAr
                      ? `تعديل الخدمة وباقات الأسعار: ${formData.title?.ar || formData.title?.en || ''}`
                      : `Edit Service & Pricing: ${formData.title?.en || formData.title?.ar || ''}`
                    : isAr
                    ? 'إضافة خدمة وباقة رقمية جديدة'
                    : 'New Service & Digital Offering'}
                </span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto space-y-6 pe-2">
              {/* Basic Details: Number, Icon & Sort */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">{isAr ? 'رقم الخدمة' : 'Service Number'}</label>
                  <input
                    type="text"
                    value={formData.number}
                    onChange={(e) => setFormData((prev) => ({ ...prev, number: e.target.value }))}
                    placeholder="01"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">{isAr ? 'أيقونة الخدمة' : 'Icon'}</label>
                  <select
                    value={formData.iconName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, iconName: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {AVAILABLE_ICONS.map((i) => (
                      <option key={i.name} value={i.name}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">{isAr ? 'ترتيب الظهور' : 'Sort Order'}</label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sortOrder: parseInt(e.target.value) || 1 }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Title AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">العنوان بالعربية *</label>
                  <input
                    type="text"
                    required
                    value={formData.title.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: { ...prev.title, ar: e.target.value },
                      }))
                    }
                    placeholder="تصميم وتطوير مواقع الويب الحديثة"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Title in English *</label>
                  <input
                    type="text"
                    required
                    value={formData.title.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: { ...prev.title, en: e.target.value },
                      }))
                    }
                    placeholder="Modern Web Design & Development"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Tagline AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">الشعار الترويجي بالعربية</label>
                  <input
                    type="text"
                    value={formData.tagline.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        tagline: { ...prev.tagline, ar: e.target.value },
                      }))
                    }
                    placeholder="واجهات أنيقة وعصرية تصنع خصيصاً لعلامتك"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Tagline in English</label>
                  <input
                    type="text"
                    value={formData.tagline.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        tagline: { ...prev.tagline, en: e.target.value },
                      }))
                    }
                    placeholder="Bespoke, aesthetically refined layouts"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Description AR / EN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">الوصف الشامل بالعربية</label>
                  <textarea
                    rows={3}
                    value={formData.description.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: { ...prev.description, ar: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Full Description in English</label>
                  <textarea
                    rows={3}
                    value={formData.description.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: { ...prev.description, en: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>
              </div>

              {/* ============================================================== */}
              {/* SECTION: PRICING, SUBSCRIPTION PLANS & DURATIONS MANAGEMENT */}
              {/* ============================================================== */}
              <div className="p-5 rounded-3xl bg-[#08090B] border border-indigo-500/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-indigo-400 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      <span>{isAr ? 'إعدادات الأسعار، خطط الاشتراك، والمدد الزمنية' : 'Pricing, Durations & Subscription Settings'}</span>
                    </h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {isAr
                        ? 'تحديد أسعار الباقات الشهرية والسنوية ومدة كل باقة وتفاصيل التجديد والتسليم'
                        : 'Configure monthly and annual rates, duration tags, and delivery timeframes'}
                    </p>
                  </div>

                  {/* Currency Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400 font-semibold">{isAr ? 'العملة:' : 'Currency:'}</span>
                    <div className="flex items-center gap-1 bg-[#111318] p-1 rounded-xl border border-white/10">
                      {CURRENCY_PRESETS.map((curr) => (
                        <button
                          key={curr.value}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              pricing: { ...prev.pricing, currency: curr.value },
                            }))
                          }
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            (formData.pricing?.currency || '$') === curr.value
                              ? 'bg-indigo-600 text-white'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {curr.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Available Plans Selector Header */}
                <div className="p-4 rounded-2xl bg-[#111318] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{isAr ? 'خيارات وأنماط مدد الاشتراك المتاحة لهذه الخدمة:' : 'Active Duration & Subscription Models:'}</span>
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      {isAr ? '(حدد النماذج التي تدعمها الخدمة)' : '(Select supported plan types)'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Toggle Monthly */}
                    {(() => {
                      const currentPlans = formData.pricing?.availablePlans || ['monthly', 'once', 'annual'];
                      const isChecked = currentPlans.includes('monthly');
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            const newPlans = isChecked
                              ? currentPlans.filter((p) => p !== 'monthly')
                              : [...currentPlans, 'monthly' as const];
                            if (newPlans.length === 0) return; // keep at least one
                            setFormData((prev) => ({
                              ...prev,
                              pricing: { ...prev.pricing, availablePlans: newPlans },
                            }));
                          }}
                          className={`p-3 rounded-xl border text-start flex items-center justify-between transition-all ${
                            isChecked
                              ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-200'
                              : 'bg-[#08090B] border-white/5 text-zinc-500 hover:border-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${
                                isChecked ? 'bg-indigo-600 text-white' : 'border border-zinc-600'
                              }`}
                            >
                              {isChecked ? '✓' : ''}
                            </div>
                            <span className="text-xs font-bold font-arabic">
                              {isAr ? 'اشتراك شهري' : 'Monthly Plan'}
                            </span>
                          </div>
                          <Clock className={`w-3.5 h-3.5 ${isChecked ? 'text-indigo-400' : 'text-zinc-600'}`} />
                        </button>
                      );
                    })()}

                    {/* Toggle Once */}
                    {(() => {
                      const currentPlans = formData.pricing?.availablePlans || ['monthly', 'once', 'annual'];
                      const isChecked = currentPlans.includes('once');
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            const newPlans = isChecked
                              ? currentPlans.filter((p) => p !== 'once')
                              : [...currentPlans, 'once' as const];
                            if (newPlans.length === 0) return; // keep at least one
                            setFormData((prev) => ({
                              ...prev,
                              pricing: { ...prev.pricing, availablePlans: newPlans },
                            }));
                          }}
                          className={`p-3 rounded-xl border text-start flex items-center justify-between transition-all ${
                            isChecked
                              ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200'
                              : 'bg-[#08090B] border-white/5 text-zinc-500 hover:border-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${
                                isChecked ? 'bg-cyan-600 text-white' : 'border border-zinc-600'
                              }`}
                            >
                              {isChecked ? '✓' : ''}
                            </div>
                            <span className="text-xs font-bold font-arabic">
                              {isAr ? 'تنفيذ لمرة واحدة (مشروع)' : 'One-Time Project'}
                            </span>
                          </div>
                          <Tag className={`w-3.5 h-3.5 ${isChecked ? 'text-cyan-400' : 'text-zinc-600'}`} />
                        </button>
                      );
                    })()}

                    {/* Toggle Annual */}
                    {(() => {
                      const currentPlans = formData.pricing?.availablePlans || ['monthly', 'once', 'annual'];
                      const isChecked = currentPlans.includes('annual');
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            const newPlans = isChecked
                              ? currentPlans.filter((p) => p !== 'annual')
                              : [...currentPlans, 'annual' as const];
                            if (newPlans.length === 0) return; // keep at least one
                            setFormData((prev) => ({
                              ...prev,
                              pricing: { ...prev.pricing, availablePlans: newPlans },
                            }));
                          }}
                          className={`p-3 rounded-xl border text-start flex items-center justify-between transition-all ${
                            isChecked
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                              : 'bg-[#08090B] border-white/5 text-zinc-500 hover:border-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${
                                isChecked ? 'bg-emerald-600 text-white' : 'border border-zinc-600'
                              }`}
                            >
                              {isChecked ? '✓' : ''}
                            </div>
                            <span className="text-xs font-bold font-arabic">
                              {isAr ? 'اشتراك سنوي' : 'Annual Plan'}
                            </span>
                          </div>
                          <Calendar className={`w-3.5 h-3.5 ${isChecked ? 'text-emerald-400' : 'text-zinc-600'}`} />
                        </button>
                      );
                    })()}
                  </div>
                </div>

                {/* 3 Main Pricing Packages Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* 1. Monthly Subscription Plan */}
                  {(() => {
                    const isMonthlyActive = (formData.pricing?.availablePlans || ['monthly', 'once', 'annual']).includes('monthly');
                    return (
                      <div className={`p-4 rounded-2xl transition-all space-y-3 ${
                        isMonthlyActive 
                          ? 'bg-[#111318] border border-white/10 opacity-100' 
                          : 'bg-[#08090B] border border-white/5 opacity-40'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{isAr ? '1. اشتراك شهري' : '1. Monthly Plan'}</span>
                          </span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            isMonthlyActive ? 'bg-indigo-500/20 text-indigo-300' : 'text-zinc-500'
                          }`}>
                            {isMonthlyActive ? (isAr ? 'مفعل' : 'Active') : (isAr ? 'معطل' : 'Disabled')}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">{isAr ? 'السعر الشهري' : 'Monthly Price'}</label>
                          <div className="relative">
                            <span className="absolute start-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500 font-bold">
                              {formData.pricing?.currency || '$'}
                            </span>
                            <input
                              type="number"
                              min={0}
                              disabled={!isMonthlyActive}
                              value={formData.pricing?.monthly ?? 120}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  pricing: { ...prev.pricing, monthly: Number(e.target.value) },
                                }))
                              }
                              className="w-full ps-8 pe-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">{isAr ? 'مدة ودورة الاشتراك (عربي)' : 'Duration Tag (AR)'}</label>
                          <input
                            type="text"
                            disabled={!isMonthlyActive}
                            value={formData.pricing?.monthlyDuration?.ar || ''}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                pricing: {
                                  ...prev.pricing,
                                  monthlyDuration: {
                                    ar: e.target.value,
                                    en: prev.pricing?.monthlyDuration?.en || 'Flexible monthly plan (30 days)',
                                  },
                                },
                              }))
                            }
                            placeholder="تجديد شهري مرن (30 يوماً)"
                            className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">Duration Tag (EN)</label>
                          <input
                            type="text"
                            disabled={!isMonthlyActive}
                            value={formData.pricing?.monthlyDuration?.en || ''}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                pricing: {
                                  ...prev.pricing,
                                  monthlyDuration: {
                                    ar: prev.pricing?.monthlyDuration?.ar || 'تجديد شهري مرن (30 يوماً)',
                                    en: e.target.value,
                                  },
                                },
                              }))
                            }
                            placeholder="Flexible monthly plan (30 days)"
                            className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* 2. One-Time Project Delivery */}
                  {(() => {
                    const isOnceActive = (formData.pricing?.availablePlans || ['monthly', 'once', 'annual']).includes('once');
                    return (
                      <div className={`p-4 rounded-2xl transition-all space-y-3 ${
                        isOnceActive 
                          ? 'bg-[#111318] border border-cyan-500/30 opacity-100 shadow-sm' 
                          : 'bg-[#08090B] border border-white/5 opacity-40'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{isAr ? '2. تنفيذ لمرة واحدة' : '2. One-Time Project'}</span>
                          </span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            isOnceActive ? 'bg-cyan-500/20 text-cyan-300' : 'text-zinc-500'
                          }`}>
                            {isOnceActive ? (isAr ? 'مفعل' : 'Active') : (isAr ? 'معطل' : 'Disabled')}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">{isAr ? 'سعر التنفيذ الكامل' : 'Project Price'}</label>
                          <div className="relative">
                            <span className="absolute start-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500 font-bold">
                              {formData.pricing?.currency || '$'}
                            </span>
                            <input
                              type="number"
                              min={0}
                              disabled={!isOnceActive}
                              value={formData.pricing?.once ?? 850}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  pricing: { ...prev.pricing, once: Number(e.target.value) },
                                }))
                              }
                              className="w-full ps-8 pe-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500 disabled:opacity-50"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">{isAr ? 'مدة التسليم المتوقعة (عربي)' : 'Delivery Duration (AR)'}</label>
                          <input
                            type="text"
                            disabled={!isOnceActive}
                            value={formData.pricing?.onceDuration?.ar || ''}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                pricing: {
                                  ...prev.pricing,
                                  onceDuration: {
                                    ar: e.target.value,
                                    en: prev.pricing?.onceDuration?.en || 'Delivered in 7-14 business days',
                                  },
                                },
                              }))
                            }
                            placeholder="تسليم كامل خلال 7 - 14 يوم عمل"
                            className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-white focus:outline-none focus:border-cyan-500 disabled:opacity-50"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">Delivery Duration (EN)</label>
                          <input
                            type="text"
                            disabled={!isOnceActive}
                            value={formData.pricing?.onceDuration?.en || ''}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                pricing: {
                                  ...prev.pricing,
                                  onceDuration: {
                                    ar: prev.pricing?.onceDuration?.ar || 'تسليم كامل خلال 7 - 14 يوم عمل',
                                    en: e.target.value,
                                  },
                                },
                              }))
                            }
                            placeholder="Delivered in 7-14 business days"
                            className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-white focus:outline-none focus:border-cyan-500 disabled:opacity-50"
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* 3. Annual Subscription Plan */}
                  {(() => {
                    const isAnnualActive = (formData.pricing?.availablePlans || ['monthly', 'once', 'annual']).includes('annual');
                    return (
                      <div className={`p-4 rounded-2xl transition-all space-y-3 relative overflow-hidden ${
                        isAnnualActive 
                          ? 'bg-[#111318] border border-emerald-500/20 opacity-100' 
                          : 'bg-[#08090B] border border-white/5 opacity-40'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{isAr ? '3. اشتراك سنوي' : '3. Annual Plan'}</span>
                          </span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            isAnnualActive ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-zinc-500'
                          }`}>
                            {isAnnualActive ? (isAr ? 'الأكثر توفيراً' : 'Best Value') : (isAr ? 'معطل' : 'Disabled')}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[11px] text-zinc-400 block">{isAr ? 'السعر السنوي' : 'Annual Price'}</label>
                            <div className="relative">
                              <span className="absolute start-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-500 font-bold">
                                {formData.pricing?.currency || '$'}
                              </span>
                              <input
                                type="number"
                                min={0}
                                disabled={!isAnnualActive}
                                value={formData.pricing?.annual ?? 1100}
                                onChange={(e) =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    pricing: { ...prev.pricing, annual: Number(e.target.value) },
                                  }))
                                }
                                className="w-full ps-6 pe-2 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] text-zinc-400 block">{isAr ? 'نسبة الخصم %' : 'Discount %'}</label>
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                max={90}
                                disabled={!isAnnualActive}
                                value={formData.pricing?.annualDiscountPercent ?? 20}
                                onChange={(e) =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    pricing: { ...prev.pricing, annualDiscountPercent: Number(e.target.value) },
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">{isAr ? 'مدة الاشتراك السنوي (عربي)' : 'Annual Duration Tag (AR)'}</label>
                          <input
                            type="text"
                            disabled={!isAnnualActive}
                            value={formData.pricing?.annualDuration?.ar || ''}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                pricing: {
                                  ...prev.pricing,
                                  annualDuration: {
                                    ar: e.target.value,
                                    en: prev.pricing?.annualDuration?.en || 'Full 12-month annual subscription',
                                  },
                                },
                              }))
                            }
                            placeholder="اشتراك سنوي كامل (12 شهراً)"
                            className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-zinc-400 block">Annual Duration Tag (EN)</label>
                          <input
                            type="text"
                            disabled={!isAnnualActive}
                            value={formData.pricing?.annualDuration?.en || ''}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                pricing: {
                                  ...prev.pricing,
                                  annualDuration: {
                                    ar: prev.pricing?.annualDuration?.ar || 'اشتراك سنوي كامل (12 شهراً)',
                                    en: e.target.value,
                                  },
                                },
                              }))
                            }
                            placeholder="Full 12-month annual subscription"
                            className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-[11px] text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Additional SLA & Delivery Timeframe */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-white/5">
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 block">{isAr ? 'سرعة بدء التنفيذ والتسليم (عربي)' : 'Kickoff & Delivery SLA (AR)'}</label>
                    <input
                      type="text"
                      value={formData.pricing?.deliveryTime?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          pricing: {
                            ...prev.pricing,
                            deliveryTime: {
                              ar: e.target.value,
                              en: prev.pricing?.deliveryTime?.en || 'Kickoff within 24 hours',
                            },
                          },
                        }))
                      }
                      placeholder="بدء التنفيذ فوراً خلال 24 ساعة"
                      className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 block">Kickoff & Delivery SLA (EN)</label>
                    <input
                      type="text"
                      value={formData.pricing?.deliveryTime?.en || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          pricing: {
                            ...prev.pricing,
                            deliveryTime: {
                              ar: prev.pricing?.deliveryTime?.ar || 'بدء التنفيذ فوراً خلال 24 ساعة',
                              en: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="Kickoff within 24 hours"
                      className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Capabilities List Management */}
              <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-indigo-400">
                  {isAr ? 'القدرات والمميزات الفنية' : 'Capabilities List'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={capInputAr}
                    onChange={(e) => setCapInputAr(e.target.value)}
                    placeholder="ميزة بالعربية..."
                    className="px-3 py-1.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={capInputEn}
                      onChange={(e) => setCapInputEn(e.target.value)}
                      placeholder="Feature in English..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddCapability}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  {formData.capabilities.ar.map((capAr, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#111318] border border-white/5 text-xs text-zinc-300"
                    >
                      <div className="truncate">
                        <span>{capAr}</span>
                        {formData.capabilities.en[idx] && (
                          <span className="text-zinc-500 ms-2 font-mono text-[10px]">
                            ({formData.capabilities.en[idx]})
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCapability(idx)}
                        className="text-zinc-500 hover:text-rose-400 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deliverables List Management */}
              <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-cyan-400">
                  {isAr ? 'المخرجات النهائية المستلمة' : 'Deliverables List'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={delivInputAr}
                    onChange={(e) => setDelivInputAr(e.target.value)}
                    placeholder="مخرج بالعربية..."
                    className="px-3 py-1.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={delivInputEn}
                      onChange={(e) => setDelivInputEn(e.target.value)}
                      placeholder="Deliverable in English..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddDeliverable}
                      className="px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-bold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  {formData.deliverables.ar.map((delivAr, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#111318] border border-white/5 text-xs text-zinc-300"
                    >
                      <div className="truncate">
                        <span>{delivAr}</span>
                        {formData.deliverables.en[idx] && (
                          <span className="text-zinc-500 ms-2 font-mono text-[10px]">
                            ({formData.deliverables.en[idx]})
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDeliverable(idx)}
                        className="text-zinc-500 hover:text-rose-400 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Footer */}
              <div className="pt-3 border-t border-white/5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-zinc-300 text-xs font-semibold hover:bg-white/10 transition-colors"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-md shadow-indigo-900/30 flex items-center gap-1.5"
                >
                  <DollarSign className="w-4 h-4" />
                  <span>{isAr ? 'حفظ الخدمة والباقات والأسعار' : 'Save Service & Pricing'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف الخدمة' : 'Delete Service'}
        message={
          isAr
            ? `هل أنت متأكد من حذف خدمة "${deleteTarget?.title?.ar || deleteTarget?.title?.en || ''}"؟`
            : `Are you sure you want to delete service "${deleteTarget?.title?.en || deleteTarget?.title?.ar || ''}"?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

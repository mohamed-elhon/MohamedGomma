import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Gift,
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Zap,
  Flame,
  Check,
  X,
  Share2,
  Gauge,
  MessageSquareText,
  LayoutDashboard,
  Code2,
  Smartphone,
  Server,
  Wrench,
  HelpCircle,
  Tag,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { FreeService, FreeServicePricingType, FreeServiceStatus, Language } from '../types';

interface FreeServicesSectionProps {
  language: Language;
  onSelectService?: (serviceName: string) => void;
  onContactClick?: (serviceName?: string) => void;
}

const iconMap: Record<string, any> = {
  Gift,
  Sparkles,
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
};

export const FreeServicesSection: React.FC<FreeServicesSectionProps> = ({
  language,
  onSelectService,
  onContactClick,
}) => {
  const { freeServices, settings } = useCms();
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [activeFilter, setActiveFilter] = useState<'all' | FreeServicePricingType>('all');
  const [selectedService, setSelectedService] = useState<FreeService | null>(null);

  // Section visibility check controlled by Admin CMS
  const isSectionEnabled =
    settings?.freeServicesSection?.enabled !== false &&
    settings?.showFreeServicesSection !== false;

  // Filter published services only and sort by sortOrder
  const publishedServices = freeServices
    .filter((s) => s.published !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const filteredServices = publishedServices.filter((s) => {
    if (activeFilter === 'all') return true;
    return s.pricingType === activeFilter;
  });

  // If section is toggled off or no published services exist, completely hide from public view
  if (!isSectionEnabled || publishedServices.length === 0) {
    return null;
  }

  const getPricingBadge = (pricing: FreeServicePricingType) => {
    switch (pricing) {
      case '100_free':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm">
            <Gift className="w-3.5 h-3.5 text-emerald-400" />
            {isAr ? 'مجانية بالكامل 100%' : '100% Free'}
          </span>
        );
      case 'partially_free':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            {isAr ? 'مجاناً جزئياً (Freemium)' : 'Freemium Tier'}
          </span>
        );
      case 'trial':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-sm">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            {isAr ? 'نسخة تجريبية (Trial)' : 'Trial Edition'}
          </span>
        );
    }
  };

  const getStatusBadge = (status: FreeServiceStatus, note?: { ar: string; en: string }) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>{isAr ? 'تعمل الآن 🟢' : 'Operational 🟢'}</span>
            {note?.[language] && <span className="text-[10px] text-emerald-400/80 hidden sm:inline">({note[language]})</span>}
          </span>
        );
      case 'inactive':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-950/80 text-rose-300 border border-rose-500/30 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span>{isAr ? 'متوقفة مؤقتاً 🔴' : 'Temporarily Inactive 🔴'}</span>
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-500/30 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{isAr ? 'قيد التحديث والصيانة 🟡' : 'Under Maintenance 🟡'}</span>
          </span>
        );
    }
  };

  const handleAction = (service: FreeService) => {
    if (service.actionUrl && service.actionUrl.startsWith('http')) {
      window.open(service.actionUrl, '_blank', 'noopener,noreferrer');
    } else if (service.actionUrl === '#contact' || !service.actionUrl) {
      if (onContactClick) {
        onContactClick(service.title[language] || service.title.ar);
      } else if (onSelectService) {
        onSelectService(service.title[language] || service.title.ar);
      } else {
        const contactEl = document.getElementById('contact');
        if (contactEl) {
          contactEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      const el = document.getElementById(service.actionUrl.replace('#', ''));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      id="free-services"
      className="pt-10 pb-20 sm:pt-14 sm:pb-24 relative bg-slate-50 dark:bg-[#07080a] text-slate-900 dark:text-white overflow-hidden border-t border-b border-slate-200 dark:border-white/5"
    >
      {/* Glow Effects */}
      <div className="absolute -top-40 start-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 end-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-extrabold mb-4 shadow-inner"
          >
            <Gift className="w-4 h-4 text-emerald-500 dark:text-emerald-400 animate-bounce" />
            <span>{isAr ? 'قسم الخدمات المجانية والأدوات الفورية' : 'Free Services & Instant Tools'}</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight"
          >
            {isAr ? (
              <>
                خدمات وأدوات تقنية <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400">مجانية بالكامل</span> لدعم أعمالك
              </>
            ) : (
              <>
                High-Value <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400">Free Services</span> & Developer Utilities
              </>
            )}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-4 leading-relaxed"
          >
            {isAr
              ? 'مجموعة من الأدوات الفورية، استشارات فحص المواقع، واختبارات الأداء وسيو Google متاحة لك مباشرة وبدون أي تكلفة أو تسجيل معقد.'
              : 'Explore a curated collection of free diagnostic tools, technical audits, and performance utilities designed to help your digital business flourish.'}
          </motion.p>

          {/* Pricing Filter Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center justify-center gap-2 mt-8 flex-wrap"
          >
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/40 scale-105 keep-white'
                  : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm'
              }`}
            >
              {isAr ? 'كافة الخدمات المجانية' : 'All Free Services'} ({publishedServices.length})
            </button>

            <button
              onClick={() => setActiveFilter('100_free')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeFilter === '100_free'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/40 scale-105 keep-white'
                  : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm'
              }`}
            >
              <Gift className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'مجانية بالكامل (100% Free)' : '100% Free'}</span>
            </button>

            <button
              onClick={() => setActiveFilter('partially_free')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeFilter === 'partially_free'
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-950/40 scale-105 keep-white'
                  : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isAr ? 'مجاناً جزئياً (Freemium)' : 'Freemium'}</span>
            </button>

            <button
              onClick={() => setActiveFilter('trial')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeFilter === 'trial'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/40 scale-105 keep-white'
                  : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-sm'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>{isAr ? 'نسخ تجريبية (Trial)' : 'Trial Tier'}</span>
            </button>
          </motion.div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredServices.map((service, index) => {
            const IconComponent = iconMap[service.iconName] || Gift;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative bg-white dark:bg-[#0e1015] rounded-3xl border border-slate-200 dark:border-white/10 hover:border-emerald-500/40 transition-all duration-500 flex flex-col overflow-hidden shadow-sm dark:shadow-xl hover:shadow-xl hover:shadow-emerald-950/20"
              >
                {/* Hero Image & Floating Tags */}
                <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-[#08090B] border-b border-slate-200 dark:border-white/10 flex items-center justify-center p-2">
                  <img
                    src={service.image}
                    alt={service.title[language] || service.title.ar}
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop';
                    }}
                  />

                  {/* Top Floating Badges */}
                  <div className="absolute top-3 start-3 flex items-center gap-2 flex-wrap">
                    {getPricingBadge(service.pricingType)}
                    {service.badge?.[language] && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/80 backdrop-blur-md text-white border border-white/15">
                        {service.badge[language]}
                      </span>
                    )}
                  </div>

                  {/* Status Indicator */}
                  <div className="absolute top-3 end-3">
                    {getStatusBadge(service.status, service.statusNote)}
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Category Label & Service Icon */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider truncate">
                          {service.categoryLabel?.[language] || service.categoryLabel?.ar || 'أدوات مجانية'}
                        </span>
                      </div>
                      {service.highlightNotice?.[language] && (
                        <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-500/20">
                          {service.highlightNotice[language]}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors line-clamp-2">
                      {service.title[language] || service.title.ar}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-2.5 leading-relaxed line-clamp-3">
                      {service.description[language] || service.description.ar}
                    </p>

                    {/* Features List Checkmarks (Requested 'اضافات اخرى') */}
                    {((service.features?.[language]?.length ? service.features[language] : service.features?.ar) || []).length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5 space-y-2">
                        {((service.features?.[language]?.length ? service.features[language] : service.features?.ar) || []).slice(0, 3).map((feat, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="line-clamp-1">{feat}</span>
                          </div>
                        ))}
                        {((service.features?.[language]?.length ? service.features[language] : service.features?.ar) || []).length > 3 && (
                          <button
                            onClick={() => setSelectedService(service)}
                            className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline pt-1 flex items-center gap-1 cursor-pointer"
                          >
                            <span>
                              +{((service.features?.[language]?.length ? service.features[language] : service.features?.ar) || []).length - 3} {isAr ? 'مميزات إضافية أخرى' : 'more additions'}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Action Button & Details */}
                  <div className="mt-6 pt-5 border-t border-slate-100 dark:border-white/10 flex items-center gap-3">
                    <button
                      onClick={() => handleAction(service)}
                      disabled={service.status === 'inactive'}
                      className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer keep-white ${
                        service.status === 'inactive'
                          ? 'bg-slate-200 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 cursor-not-allowed border border-slate-300 dark:border-white/5'
                          : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/40 hover:shadow-emerald-900/50 hover:scale-[1.02]'
                      }`}
                    >
                      <span className="text-white">
                        {service.status === 'inactive'
                          ? isAr
                            ? 'الخدمة متوقفة حالياً'
                            : 'Currently Inactive'
                          : service.actionButtonText?.[language] ||
                            (isAr ? 'ابدأ الاستخدام مجاناً' : 'Get Started Free')}
                      </span>
                      {service.status !== 'inactive' && <ArrowIcon className="w-3.5 h-3.5 text-white" />}
                    </button>

                    <button
                      onClick={() => setSelectedService(service)}
                      className="p-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 transition-colors cursor-pointer"
                      title={isAr ? 'عرض التفاصيل الكاملة' : 'View Full Details'}
                    >
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white dark:bg-[#0e1015] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden my-8 text-slate-900 dark:text-white"
            >
              {/* Modal Image Header (Full Uncropped Image) */}
              <div className="relative w-full bg-slate-100 dark:bg-[#08090B] border-b border-slate-200 dark:border-white/10 flex items-center justify-center p-3">
                <img
                  src={selectedService.image}
                  alt={selectedService.title[language] || selectedService.title.ar}
                  className="w-full max-h-[380px] h-auto object-contain rounded-xl"
                />

                <button
                  onClick={() => setSelectedService(null)}
                  className="absolute top-3 end-3 p-2 rounded-full bg-black/65 text-white hover:bg-black/85 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Modal Title & Badges Header */}
              <div className="px-6 pt-5 pb-2 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {getPricingBadge(selectedService.pricingType)}
                  {getStatusBadge(selectedService.status, selectedService.statusNote)}
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    {selectedService.categoryLabel?.[language] || 'أدوات مجانية'}
                  </span>
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  {selectedService.title[language] || selectedService.title.ar}
                </h3>
              </div>

              {/* Modal Body */}
              <div className="px-6 pb-6 pt-3 space-y-5">
                <div>
                  <h4 className="text-xs font-extrabold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    {isAr ? 'عن الخدمة وكيفية الاستفادة منها:' : 'About this Service:'}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {selectedService.description[language] || selectedService.description.ar}
                  </p>
                </div>

                {/* Features list */}
                {selectedService.features?.[language]?.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-4 h-4" />
                      <span>{isAr ? 'ما الذي ستحصل عليه في هذه الخدمة المجانية:' : 'Included Features & Additions:'}</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {selectedService.features[language].map((f, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-slate-700 dark:text-zinc-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status Notice */}
                {selectedService.highlightNotice?.[language] && (
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{selectedService.highlightNotice[language]}</span>
                  </div>
                )}

                {/* Modal Footer CTA */}
                <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setSelectedService(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isAr ? 'إغلاق' : 'Close'}
                  </button>

                  <button
                    onClick={() => {
                      const srv = selectedService;
                      setSelectedService(null);
                      handleAction(srv);
                    }}
                    disabled={selectedService.status === 'inactive'}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black transition-all shadow-lg shadow-emerald-950/40 flex items-center gap-2 cursor-pointer keep-white"
                  >
                    <span className="text-white">
                      {selectedService.actionButtonText?.[language] ||
                        (isAr ? 'ابدأ الاستخدام الآن مجاناً' : 'Launch Free Service')}
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

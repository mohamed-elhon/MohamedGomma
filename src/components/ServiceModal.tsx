import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, Language } from '../types';
import { translations } from '../data/translations';
import { formatCurrency } from '../utils/pricing';
import {
  X,
  Sparkles,
  CheckCircle2,
  Clock,
  Tag,
  Calendar,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  Layout,
  Code2,
  Smartphone,
  Server,
  Palette,
  Cpu,
  Briefcase,
  Video,
  Network,
  ShoppingBag,
  Globe,
  Database,
  QrCode,
  Wrench,
} from 'lucide-react';

interface ServiceModalProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectService: (serviceTitle: string) => void;
  onSubscribeService?: (service: Service) => void;
}

const iconMap: Record<string, any> = {
  Layout,
  Code2,
  Smartphone,
  Server,
  Palette,
  Sparkles,
  Cpu,
  Briefcase,
  Video,
  Layers,
  Network,
  ShoppingBag,
  Globe,
  Database,
  ShieldCheck,
  QrCode,
  Wrench,
};

export const ServiceModal: React.FC<ServiceModalProps> = ({
  service,
  isOpen,
  onClose,
  language,
  onSelectService,
  onSubscribeService,
}) => {
  const isRtl = language === 'ar';
  const t = translations[language];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!service) return null;

  const IconComponent = iconMap[service.iconName] || Layout;
  const pricing = service.pricing;
  const currency = pricing?.currency || '$';

  let validPlans: ('monthly' | 'once' | 'annual')[] = [];
  if (pricing?.availablePlans && Array.isArray(pricing.availablePlans) && pricing.availablePlans.length > 0) {
    validPlans = pricing.availablePlans.filter((p) => {
      if (p === 'monthly') return typeof pricing.monthly === 'number' && pricing.monthly > 0;
      if (p === 'once') return typeof pricing.once === 'number' && pricing.once > 0;
      if (p === 'annual') return typeof pricing.annual === 'number' && pricing.annual > 0;
      return false;
    });
  } else if (pricing) {
    if (typeof pricing.monthly === 'number' && pricing.monthly > 0) validPlans.push('monthly');
    if (typeof pricing.once === 'number' && pricing.once > 0) validPlans.push('once');
    if (typeof pricing.annual === 'number' && pricing.annual > 0) validPlans.push('annual');
  }

  const isOnlyOnce = validPlans.length === 1 && validPlans[0] === 'once';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="service-details-modal-wrapper"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
          />

          {/* Modal Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-white dark:bg-[#071618] border border-slate-200 dark:border-emerald-400/25 rounded-3xl shadow-2xl overflow-hidden z-10 my-auto flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 dark:border-emerald-400/15 flex items-start justify-between gap-4 bg-slate-50/60 dark:bg-emerald-500/[0.05]">
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <IconComponent className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {service.number}
                    </span>
                    {isOnlyOnce ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-400/30 font-arabic">
                        {language === 'ar' ? 'مشروع لمرة واحدة' : 'One-Time Project'}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/30 font-arabic">
                        {language === 'ar' ? 'اشتراك وخطط دورية' : 'Subscription Plans'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white font-arabic mt-0.5 truncate">
                    {service.title?.[language] || service.title?.ar || service.title?.en || ''}
                  </h3>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                aria-label={t.services.closeDetails}
                className="w-9 h-9 rounded-full bg-slate-100 dark:bg-emerald-400/10 hover:bg-slate-200 dark:hover:bg-emerald-400/20 text-slate-500 dark:text-emerald-200 hover:text-slate-900 dark:hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Full Description */}
              <div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-50/80 leading-relaxed font-arabic">
                  {service.description?.[language] || service.description?.ar || service.description?.en || ''}
                </p>
              </div>

              {/* Capabilities & Deliverables Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Capabilities Box */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5 font-arabic">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.services.capabilities}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-emerald-50/80">
                    {(service.capabilities?.[language] || service.capabilities?.ar || service.capabilities?.en || []).map((cap, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-500 text-xs mt-0.5">•</span>
                        <span className="leading-snug">{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Deliverables Box */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 space-y-2">
                  <h4 className="text-xs font-bold text-teal-600 dark:text-teal-300 flex items-center gap-1.5 font-arabic">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" />
                    <span>{t.services.deliverables}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">
                    {(service.deliverables?.[language] || service.deliverables?.ar || service.deliverables?.en || []).map((del, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-cyan-500 text-xs mt-0.5">✓</span>
                        <span className="leading-snug">{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Pricing Plans Box */}
              {pricing && validPlans.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-white/5 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 font-arabic">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>{language === 'ar' ? 'خيارات وأنماط التسعير والاشتراك:' : 'Pricing & Subscription Options:'}</span>
                  </h4>

                  <div className={`grid grid-cols-1 ${
                    validPlans.length === 1
                      ? 'sm:grid-cols-1'
                      : validPlans.length === 2
                      ? 'sm:grid-cols-2'
                      : 'sm:grid-cols-3'
                  } gap-2.5`}>
                    {/* Monthly Plan */}
                    {validPlans.includes('monthly') && (
                      <div className="p-3.5 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 font-arabic flex items-center gap-1">
                              <Clock className="w-3 h-3 text-teal-500" />
                              <span>{language === 'ar' ? 'اشتراك شهري' : 'Monthly Plan'}</span>
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-300 font-mono font-semibold">
                              {language === 'ar' ? 'شهرياً' : '/ month'}
                            </span>
                          </div>
                          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">
                            {formatCurrency(pricing.monthly, pricing.currency || 'EGP', language)}
                            <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-normal ms-1">
                              {language === 'ar' ? '/ شهر' : '/ mo'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-teal-600 dark:text-teal-400 mt-2 font-arabic line-clamp-1">
                          {pricing.monthlyDuration?.[language] || pricing.monthlyDuration?.ar || (language === 'ar' ? 'تجديد شهري مرن' : 'Flexible monthly renewal')}
                        </span>
                      </div>
                    )}

                    {/* One-Time Project */}
                    {validPlans.includes('once') && (
                      <div className="p-3.5 rounded-2xl bg-cyan-50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-500/25 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold text-cyan-800 dark:text-cyan-300 font-arabic flex items-center gap-1">
                              <Tag className="w-3 h-3 text-cyan-500" />
                              <span>{language === 'ar' ? 'تنفيذ لمرة واحدة' : 'One-Time Project'}</span>
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-mono font-semibold">
                              {language === 'ar' ? 'مشروع كامل' : 'Full Project'}
                            </span>
                          </div>
                          <div className="text-lg font-bold text-cyan-900 dark:text-white font-mono">
                            {formatCurrency(pricing.once, pricing.currency || 'EGP', language)}
                            <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-normal ms-1">
                              {language === 'ar' ? '(تسليم كامل)' : '(Turnkey)'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-cyan-600 dark:text-cyan-400 mt-2 font-arabic line-clamp-1">
                          {pricing.onceDuration?.[language] || pricing.onceDuration?.ar || (language === 'ar' ? 'تسليم متكامل نهائي' : 'Complete Delivery')}
                        </span>
                      </div>
                    )}

                    {/* Annual Plan */}
                    {validPlans.includes('annual') && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/25 flex flex-col justify-between relative overflow-hidden">
                        <span className="absolute top-1.5 end-1.5 px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                          {pricing.annualDiscountPercent
                            ? (language === 'ar' ? `خصم ${pricing.annualDiscountPercent}%` : `-${pricing.annualDiscountPercent}%`)
                            : (language === 'ar' ? 'توفير' : 'Best Value')}
                        </span>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 font-arabic flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-emerald-500" />
                              <span>{language === 'ar' ? 'اشتراك سنوي' : 'Annual Plan'}</span>
                            </span>
                          </div>
                          <div className="text-lg font-bold text-emerald-900 dark:text-emerald-300 font-mono">
                            {formatCurrency(pricing.annual, pricing.currency || 'EGP', language)}
                            <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-normal ms-1">
                              {language === 'ar' ? '/ سنة' : '/ yr'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-2 font-arabic line-clamp-1">
                          {pricing.annualDuration?.[language] || pricing.annualDuration?.ar || (language === 'ar' ? 'دعم فني وصيانة مستمرة' : 'Full Support')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-white/5 bg-slate-50/80 dark:bg-white/[0.02] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                onClick={() => {
                  onClose();
                  onSelectService(service.title?.[language] || service.title?.ar || service.title?.en || '');
                }}
                className="inline-flex items-center justify-center gap-2 bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/15 text-slate-900 dark:text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition-all font-arabic"
              >
                <span>{t.services.discussService}</span>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>

              {onSubscribeService && (
                <button
                  onClick={() => {
                    onClose();
                    onSubscribeService(service);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-emerald-950/40 transition-all hover:scale-[1.02] active:scale-[0.98] font-arabic"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{language === 'ar' ? 'الاشتراك في الخدمة' : 'Subscribe Now'}</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

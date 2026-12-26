import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { translations } from '../data/translations';
import { Language, Service } from '../types';
import { ServiceModal } from './ServiceModal';
import { formatCurrency } from '../utils/pricing';
import {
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
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Info,
  Clock,
  Tag,
} from 'lucide-react';

interface InteractiveServicesProps {
  language: Language;
  onSelectService: (serviceName: string) => void;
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

export const InteractiveServices: React.FC<InteractiveServicesProps> = ({
  language,
  onSelectService,
  onSubscribeService,
}) => {
  const { services } = useCms();
  const publishedServices = services.filter((s) => s.published !== false);
  const [selectedServiceForModal, setSelectedServiceForModal] = useState<Service | null>(null);
  const t = translations[language];
  const isRtl = language === 'ar';

  return (
    <section id="services" className="pt-8 pb-16 sm:pt-12 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 relative">
      {/* Section Header */}
      <div className="text-start mb-9 sm:mb-12 space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.services.sectionLabel}</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-arabic text-balance">
          {t.services.title}
        </h2>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/65 max-w-2xl leading-relaxed font-arabic">
          {t.services.subtitle}
        </p>
      </div>

      {/* 3-Column Obsidian Emerald-Glass Service Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {publishedServices.map((service, index) => {
          const IconComponent = iconMap[service.iconName] || Layout;
          const pricing = service.pricing;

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
          const deliverablesList = service.deliverables?.[language] || service.deliverables?.ar || service.deliverables?.en || [];
          const previewDeliverables = deliverablesList.slice(0, 2);

          return (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
              className="rounded-3xl emerald-glass-card glass-card-hover p-6 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Soft Emerald Ambient Glow */}
              <div className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full bg-emerald-500/12 blur-3xl opacity-60 group-hover:opacity-100 transition-opacity" />

              <div className="relative z-10">
                {/* Top Bar: Luminous Icon + Plan Pill + Number */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/12 border border-emerald-400/35 text-emerald-600 dark:text-emerald-300 flex items-center justify-center group-hover:scale-105 group-hover:bg-gradient-to-br group-hover:from-emerald-500 group-hover:to-teal-400 group-hover:text-[#041312] transition-all shadow-[0_8px_22px_-8px_rgba(16,185,129,0.45)]">
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div className="flex items-center gap-2">
                    {isOnlyOnce ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-400/35 font-arabic flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5" />
                        <span>{language === 'ar' ? 'مشروع لمرة واحدة' : 'One-Time'}</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/35 font-arabic flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{language === 'ar' ? 'اشتراك وخطط' : 'Plans'}</span>
                      </span>
                    )}

                    <span className="font-mono text-xs font-bold text-slate-400 dark:text-emerald-200/45 tabular-nums">
                      {service.number}
                    </span>
                  </div>
                </div>

                {/* Service Title */}
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-arabic group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors leading-snug">
                  {service.title?.[language] || service.title?.ar || service.title?.en || ''}
                </h3>

                {/* Service Tagline */}
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-emerald-100/65 mt-2 line-clamp-2 leading-relaxed font-arabic">
                  {service.tagline?.[language] || service.tagline?.ar || service.tagline?.en || service.description?.[language] || service.description?.ar || ''}
                </p>

                {/* Deliverables snippet */}
                {previewDeliverables.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-emerald-400/15 space-y-1.5">
                    {previewDeliverables.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 dark:text-emerald-50/85 font-arabic truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Section: Pricing Box + Actions */}
              <div className="relative z-10 mt-5 pt-4 border-t border-slate-200/70 dark:border-emerald-400/15 space-y-3">
                {pricing && (
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-slate-100/90 dark:bg-[#040E10]/90 border border-slate-200 dark:border-emerald-400/20">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 dark:text-emerald-100/60 font-arabic">
                        {t.services.startsFrom}:
                      </span>
                      {isOnlyOnce && typeof pricing.once === 'number' ? (
                        <span className="font-mono text-xs sm:text-sm font-bold text-teal-600 dark:text-teal-300 tabular-nums">
                          {formatCurrency(pricing.once, pricing.currency || 'EGP', language)}
                        </span>
                      ) : typeof pricing.monthly === 'number' && pricing.monthly > 0 ? (
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(pricing.monthly, pricing.currency || 'EGP', language)}
                          <span className="text-[10px] text-slate-500 dark:text-emerald-100/55 font-normal ms-0.5">
                            /{language === 'ar' ? 'شهر' : 'mo'}
                          </span>
                        </span>
                      ) : typeof pricing.once === 'number' ? (
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(pricing.once, pricing.currency || 'EGP', language)}
                        </span>
                      ) : null}
                    </div>

                    {validPlans.includes('annual') && pricing.annualDiscountPercent ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold font-mono tabular-nums">
                        -{pricing.annualDiscountPercent}% {language === 'ar' ? 'سنوي' : 'annual'}
                      </span>
                    ) : isOnlyOnce ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 font-bold font-arabic">
                        {language === 'ar' ? 'تسليم كامل' : 'Full'}
                      </span>
                    ) : null}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedServiceForModal(service)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-slate-100 hover:bg-emerald-50 dark:bg-emerald-400/10 dark:hover:bg-emerald-400/20 text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-400/25 text-xs font-bold transition-all font-arabic cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.services.viewDetails}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectService(service.title?.[language] || service.title?.ar || service.title?.en || '')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full emerald-cta-btn text-white text-xs font-bold font-arabic cursor-pointer keep-white"
                  >
                    <span className="text-white">{t.services.orderService}</span>
                    {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-white" /> : <ArrowRight className="w-3.5 h-3.5 text-white" />}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Service Details Modal Popup */}
      <ServiceModal
        service={selectedServiceForModal}
        isOpen={Boolean(selectedServiceForModal)}
        onClose={() => setSelectedServiceForModal(null)}
        language={language}
        onSelectService={onSelectService}
        onSubscribeService={onSubscribeService}
      />
    </section>
  );
};

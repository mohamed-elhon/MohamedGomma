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
  Calendar,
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
      <div className="text-start mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.services.sectionLabel}</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white font-arabic">
          {t.services.title}
        </h2>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#9297A3] mt-2 max-w-2xl leading-relaxed font-arabic">
          {t.services.subtitle}
        </p>
      </div>

      {/* Compact Cards Grid (1 col on mobile, 2 on tablet, 3 on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {publishedServices.map((service, index) => {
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

          // Extract top 2 deliverables for preview
          const deliverablesList = service.deliverables?.[language] || service.deliverables?.ar || service.deliverables?.en || [];
          const previewDeliverables = deliverablesList.slice(0, 2);

          return (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 hover:border-emerald-500/30 p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/5 group shadow-sm dark:shadow-none relative"
            >
              <div>
                {/* Top Bar: Icon + Number + Plan Badge */}
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div className="flex items-center gap-2">
                    {isOnlyOnce ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/20 font-arabic flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5" />
                        <span>{language === 'ar' ? 'مشروع لمرة واحدة' : 'One-Time'}</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 font-arabic flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{language === 'ar' ? 'اشتراك وخطط' : 'Plans'}</span>
                      </span>
                    )}

                    <span className="font-mono text-xs font-bold text-slate-400 dark:text-zinc-500">
                      {service.number}
                    </span>
                  </div>
                </div>

                {/* Service Title */}
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-arabic group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                  {service.title?.[language] || service.title?.ar || service.title?.en || ''}
                </h3>

                {/* Service Tagline */}
                <p className="text-xs text-slate-600 dark:text-[#9297A3] mt-2 line-clamp-2 leading-relaxed font-arabic">
                  {service.tagline?.[language] || service.tagline?.ar || service.tagline?.en || service.description?.[language] || service.description?.ar || ''}
                </p>

                {/* Deliverables snippet (Compact) */}
                {previewDeliverables.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-white/5 space-y-1.5">
                    {previewDeliverables.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-zinc-300 font-arabic truncate">
                        <CheckCircle2 className="w-3 h-3 text-cyan-500 shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Section: Pricing Badge + Quick Actions */}
              <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-white/5 space-y-3">
                {/* Pricing snippet */}
                {pricing && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-arabic">
                        {t.services.startsFrom}:
                      </span>
                      {isOnlyOnce && typeof pricing.once === 'number' ? (
                        <span className="font-mono text-xs sm:text-sm font-bold text-cyan-600 dark:text-cyan-300">
                          {formatCurrency(pricing.once, pricing.currency || 'EGP', language)}
                        </span>
                      ) : typeof pricing.monthly === 'number' && pricing.monthly > 0 ? (
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {formatCurrency(pricing.monthly, pricing.currency || 'EGP', language)}
                          <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-normal ms-0.5">
                            /{language === 'ar' ? 'شهر' : 'mo'}
                          </span>
                        </span>
                      ) : typeof pricing.once === 'number' ? (
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {formatCurrency(pricing.once, pricing.currency || 'EGP', language)}
                        </span>
                      ) : null}
                    </div>

                    {validPlans.includes('annual') && pricing.annualDiscountPercent ? (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                        -{pricing.annualDiscountPercent}% {language === 'ar' ? 'سنوي' : 'annual'}
                      </span>
                    ) : isOnlyOnce ? (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold font-arabic">
                        {language === 'ar' ? 'تسليم كامل' : 'Full'}
                      </span>
                    ) : null}
                  </div>
                )}

                {/* Card Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  {/* View Details Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedServiceForModal(service)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold transition-all font-arabic cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.services.viewDetails}</span>
                  </button>

                  {/* Order / Discuss Service Button */}
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title?.[language] || service.title?.ar || service.title?.en || '')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm shadow-emerald-950/30 font-arabic cursor-pointer"
                  >
                    <span>{t.services.orderService}</span>
                    {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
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

import React from 'react';
import { AppWindow, ArrowLeft, ArrowRight, Briefcase, Gift, Layers, Mail } from 'lucide-react';
import { Language } from '../types';
import { useCms } from '../context/CmsContext';

interface HomeQuickLinksProps {
  language: Language;
  onNavigate: (pageId: string) => void;
}

export const HomeQuickLinks: React.FC<HomeQuickLinksProps> = ({
  language,
  onNavigate,
}) => {
  const { settings, projects, services, freeServices, softwareApps, appCategories } = useCms();
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const isFreeServicesEnabled = settings?.freeServicesSection?.enabled !== false;
  const activeProjectsCount = (projects || []).filter((p) => p.published !== false).length;
  const activeFreeCount = (freeServices || []).filter((s) => s.published !== false).length;
  const activeServicesCount = (services || []).filter((s) => s.published !== false).length;
  const activeAppsCount = (softwareApps || []).filter((a) => a.published !== false).length;
  const activeAppCatsCount = (appCategories || []).filter((c) => c.published !== false).length;

  const cards = [
    {
      id: 'work',
      icon: Layers,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20',
      title: isAr ? 'جميع المشاريع والفلاتر' : 'All Projects & Filters',
      desc: isAr
        ? `تصفح ${activeProjectsCount} مشروعاً مع فلاتر التصنيفات والبحث السريع.`
        : `Browse all ${activeProjectsCount} projects with category filters & search.`,
    },
    {
      id: 'apps',
      icon: AppWindow,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      title: isAr ? 'برامج وتطبيقات' : 'Software & Apps',
      desc: isAr
        ? activeAppsCount > 0
          ? `${activeAppsCount} برنامج وتطبيق موزعة على ${activeAppCatsCount || 1} أقسام مع تحميل مباشر.`
          : 'دليل البرامج والتطبيقات المصنفة حسب الأقسام مع روابط التحميل المباشر.'
        : activeAppsCount > 0
          ? `${activeAppsCount} apps & programs across ${activeAppCatsCount || 1} sections.`
          : 'Browse categorized software and mobile/web apps with direct downloads.',
    },
    {
      id: 'services',
      icon: Briefcase,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      title: isAr ? 'الخدمات والباقات' : 'Services & Packages',
      desc: isAr
        ? `${activeServicesCount} خدمة وحلول رقمية متكاملة مع باقات اشتراك مرنة.`
        : `${activeServicesCount} digital services and tailored subscription plans.`,
    },
    ...(isFreeServicesEnabled
      ? [
          {
            id: 'free-services',
            icon: Gift,
            accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
            title: isAr ? 'الخدمات المجانية' : 'Free Services',
            desc: isAr
              ? `${activeFreeCount} أداة وخدمة مجانية متاحة لمساعدة مشروعك.`
              : `${activeFreeCount} free tools and utilities ready to boost your project.`,
          },
        ]
      : []),
    {
      id: 'contact',
      icon: Mail,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      title: isAr ? 'تواصل والدعم' : 'Contact & Support',
      desc: isAr
        ? 'ابدأ مشروعك الجديد أو تواصل للدعم الفني المباشر لخدماتك.'
        : 'Start a new project or reach out for direct technical support.',
    },
  ];

  return (
    <section className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6">
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          cards.length >= 5 ? 'lg:grid-cols-5' : cards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        } gap-3.5 sm:gap-4`}
      >
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group text-start p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 hover:border-emerald-500/40 transition-all shadow-xs dark:shadow-none flex flex-col justify-between gap-3 cursor-pointer glass-card-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`p-2.5 rounded-xl border ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowIcon className="w-4 h-4 text-slate-400 dark:text-zinc-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors font-arabic">
                  {card.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-[#9297A3] mt-1 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

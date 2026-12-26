import React from 'react';
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Clock,
  Gift,
  Layers,
  Mail,
  Send,
} from 'lucide-react';
import { Language } from '../types';
import { useCms } from '../context/CmsContext';
import { translations } from '../data/translations';

interface HomeQuickLinksProps {
  language: Language;
  onNavigate: (pageId: string) => void;
}

const formatStatValue = (raw: string | undefined, fallback: string): string => {
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  return trimmed.startsWith('+') || trimmed.endsWith('+') || trimmed.endsWith('%')
    ? trimmed
    : `+${trimmed}`;
};

export const HomeQuickLinks: React.FC<HomeQuickLinksProps> = ({
  language,
  onNavigate,
}) => {
  const { settings, about, projects, services, freeServices, softwareApps, appCategories } = useCms();
  const isAr = language === 'ar';
  const t = translations[language];
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const isFreeServicesEnabled = settings?.freeServicesSection?.enabled !== false;
  const activeProjectsCount = (projects || []).filter((p) => p.published !== false).length;
  const activeFreeCount = (freeServices || []).filter((s) => s.published !== false).length;
  const activeServicesCount = (services || []).filter((s) => s.published !== false).length;
  const activeAppsCount = (softwareApps || []).filter((a) => a.published !== false).length;
  const activeAppCatsCount = (appCategories || []).filter((c) => c.published !== false).length;

  const highlightStats = [
    {
      icon: Clock,
      value: formatStatValue(about?.expYears, t.stats.stat4.number),
      label: t.stats.stat4.label,
    },
    {
      icon: Briefcase,
      value: formatStatValue(about?.sitesCount, t.stats.stat1.number),
      label: t.stats.stat1.label,
    },
    {
      icon: Award,
      value: formatStatValue(about?.videosCount, t.stats.stat3.number),
      label: t.stats.stat3.label,
    },
  ];

  const cards = [
    {
      id: 'work',
      icon: Layers,
      accent: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/12 border-emerald-400/25',
      title: isAr ? 'جميع المشاريع والفلاتر' : 'All Projects & Filters',
      desc: isAr
        ? `تصفح ${activeProjectsCount} مشروعاً مع فلاتر التصنيفات والبحث السريع.`
        : `Browse all ${activeProjectsCount} projects with category filters & search.`,
    },
    {
      id: 'apps',
      icon: AppWindow,
      accent: 'text-teal-600 dark:text-teal-300 bg-teal-500/12 border-teal-400/25',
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
      accent: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/12 border-emerald-400/25',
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
            accent: 'text-cyan-600 dark:text-cyan-300 bg-cyan-500/12 border-cyan-400/25',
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
      accent: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/12 border-emerald-400/25',
      title: isAr ? 'تواصل والدعم' : 'Contact & Support',
      desc: isAr
        ? 'ابدأ مشروعك الجديد أو تواصل للدعم الفني المباشر لخدماتك.'
        : 'Start a new project or reach out for direct technical support.',
    },
  ];

  return (
    <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
      {/* Split Stats + Project CTA Banner */}
      <div className="emerald-glass-card rounded-[28px] sm:rounded-[32px] p-4 sm:p-5 lg:p-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-emerald-500/12 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5 lg:gap-6">
          {/* Glowing Emerald CTA Card */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-[22px] sm:rounded-[24px] bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 p-5 sm:p-6 lg:p-7 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between gap-4 shadow-[0_18px_45px_-14px_rgba(16,185,129,0.55)] border border-emerald-300/35">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/15 blur-2xl"
            />

            <div className="relative flex items-start gap-3.5 text-start">
              <div className="w-11 h-11 rounded-2xl bg-white/18 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0 text-white shadow-inner">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-white font-arabic leading-snug">
                  {t.contact.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-emerald-50/95 mt-1 leading-relaxed">
                  {t.contact.formSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="relative shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-emerald-50 text-emerald-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/25 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer keep-obsidian"
            >
              <span>{t.about.contactDirect}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Live CMS Stats Trio */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200/80 dark:divide-emerald-400/15 items-center py-1 sm:py-2">
            {highlightStats.map((stat, idx) => {
              const StatIcon = stat.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-start sm:justify-center gap-3.5 py-3.5 sm:py-2 px-3 sm:px-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/12 dark:bg-emerald-400/12 border border-emerald-500/25 dark:border-emerald-400/25 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shrink-0 shadow-[0_0_24px_-6px_rgba(16,185,129,0.4)]">
                    <StatIcon className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <div
                      className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums leading-none"
                      dir="ltr"
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs font-medium text-slate-600 dark:text-emerald-100/75 mt-1.5 font-arabic">
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Navigation Glass Cards */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          cards.length >= 5
            ? 'lg:grid-cols-5'
            : cards.length === 4
              ? 'lg:grid-cols-4'
              : 'lg:grid-cols-3'
        } gap-3.5 sm:gap-4`}
      >
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group text-start p-4 sm:p-5 rounded-2xl emerald-glass-card glass-card-hover flex flex-col justify-between gap-3.5 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`p-2.5 rounded-xl border ${card.accent} shadow-inner`}>
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowIcon className="w-4 h-4 text-slate-400 dark:text-emerald-300/60 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-transform duration-200 group-hover:ltr:translate-x-0.5 group-hover:rtl:-translate-x-0.5" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors font-arabic">
                  {card.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-[#96A9AC] mt-1 leading-relaxed">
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

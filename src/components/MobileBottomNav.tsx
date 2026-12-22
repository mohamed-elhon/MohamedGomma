import React from 'react';
import { Home, Briefcase, AppWindow, Sparkles, Gift, Send } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { motion } from 'motion/react';

interface MobileBottomNavProps {
  language: Language;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  language,
  activeSection,
  onNavigate,
}) => {
  const t = translations[language];
  const { settings } = useCms();
  const isFreeServicesEnabled =
    settings?.freeServicesSection?.enabled !== false &&
    settings?.showFreeServicesSection !== false;

  const items = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'work', label: t.nav.work, icon: Briefcase },
    { id: 'apps', label: language === 'ar' ? 'التطبيقات' : 'Apps', icon: AppWindow },
    { id: 'services', label: t.nav.services, icon: Sparkles },
    ...(isFreeServicesEnabled
      ? [{ id: 'free-services', label: language === 'ar' ? 'المجانية' : 'Free', icon: Gift }]
      : []),
    { id: 'contact', label: t.nav.contact, icon: Send },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto">
        <nav
          className="relative flex items-center justify-around rounded-2xl p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.4)] border border-white/10 dark:border-white/10 border-slate-200/80 bg-white/85 dark:bg-[#111318]/85 backdrop-blur-2xl transition-colors duration-300"
          role="navigation"
          aria-label="Mobile Navigation"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[46px] select-none ${
                  isActive ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-slate-500 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                {/* Active Tab Ambient Pill Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTab"
                    className="absolute inset-0 bg-emerald-500/15 dark:bg-emerald-500/20 rounded-xl border border-emerald-500/25 dark:border-emerald-500/30"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}

                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive ? 'scale-110 text-emerald-600 dark:text-emerald-400 stroke-[2.3]' : 'stroke-[1.7]'
                    }`}
                  />
                  <span className="text-[10px] tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

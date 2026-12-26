import React from 'react';
import { MGLogo } from './MGLogo';
import { Language } from '../types';
import { translations } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { useAuth } from '../context/AuthContext';
import { HeaderDropdownMenu } from './HeaderDropdownMenu';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  language: Language;
  onToggleLanguage: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onOpenClientDashboard?: () => void;
  onShareSite?: () => void;
  onOpenInstallApp?: () => void;
  onOpenManagerNotif?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  language,
  onToggleLanguage,
  activeSection,
  onNavigate,
  onOpenAdmin,
  onOpenAuth,
  onOpenClientDashboard,
  onShareSite,
  onOpenInstallApp,
  onOpenManagerNotif,
}) => {
  const t = translations[language];
  const { settings, about } = useCms();
  const { isAdmin } = useAuth();

  const isFreeServicesEnabled =
    settings?.freeServicesSection?.enabled !== false &&
    settings?.showFreeServicesSection !== false;

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'work', label: t.nav.work },
    { id: 'apps', label: language === 'ar' ? 'برامج وتطبيقات' : 'Apps & Software' },
    { id: 'services', label: t.nav.services },
    ...(isFreeServicesEnabled
      ? [{ id: 'free-services', label: t.nav.freeServices || (language === 'ar' ? 'الخدمات المجانية' : 'Free Services') }]
      : []),
    { id: 'contact', label: t.nav.contact },
  ];

  const isAvailable = about?.availableStatus !== false;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-2.5 sm:px-6 lg:px-8 py-2 sm:py-3 transition-all duration-300 pointer-events-none bg-white/85 dark:bg-[#050E10]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-emerald-400/15 shadow-xs dark:shadow-[0_10px_35px_-18px_rgba(16,185,129,0.28)]">
      <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto gap-2 sm:gap-4">
        {/* Brand Monogram & Name */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 sm:gap-2.5 p-1 rounded-xl hover:opacity-95 transition-opacity group flex-shrink-0 cursor-pointer"
          aria-label="Mohamed Gomaa Home"
        >
          <MGLogo size="sm" animate />
          <span className="text-xs sm:text-sm md:text-base font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors whitespace-nowrap font-arabic">
            {language === 'ar' ? (settings?.siteName?.ar || 'محمد جمعه') : (settings?.siteName?.en || 'Mohamed Gomaa')}
          </span>
        </button>

        {/* Desktop Glass Navigation Strip */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 dark:bg-[#08191C]/85 backdrop-blur-2xl px-2 py-1.5 rounded-full shadow-sm dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.75)] border border-slate-200/90 dark:border-emerald-400/20">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`relative px-4 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#041312] font-extrabold shadow-[0_0_20px_-2px_rgba(16,185,129,0.55)] keep-obsidian'
                    : 'text-slate-600 dark:text-emerald-50/75 font-medium hover:text-slate-900 dark:hover:text-emerald-200 hover:bg-white/70 dark:hover:bg-emerald-400/10'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Header Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick Contact Pill Action (Desktop) */}
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-400/35 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition-all whitespace-nowrap shrink-0 hover:shadow-[0_0_18px_-4px_rgba(16,185,129,0.45)] cursor-pointer"
          >
            <span>{t.nav.getInTouch}</span>
          </button>

          {/* Circular Language Toggle Button */}
          <button
            onClick={onToggleLanguage}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100/90 dark:bg-[#0A1E21]/90 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 border border-slate-200/80 dark:border-emerald-400/25 text-slate-700 dark:text-emerald-100 flex items-center justify-center transition-all shadow-xs group hover:border-emerald-400/50 active:scale-95 flex-shrink-0 cursor-pointer"
            title={language === 'ar' ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic'}
            aria-label="Toggle Language"
          >
            <span className="text-[11px] sm:text-xs font-bold font-mono tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
              {language === 'ar' ? 'EN' : 'عربي'}
            </span>
          </button>

          {/* Circular Theme Mode Toggle Button (Admin Only) */}
          {isAdmin && <ThemeToggle language={language} />}

          {/* Circular User Profile / Account Menu Trigger */}
          <HeaderDropdownMenu
            language={language}
            onToggleLanguage={onToggleLanguage}
            onOpenAdmin={onOpenAdmin}
            onOpenAuth={onOpenAuth}
            onOpenClientDashboard={onOpenClientDashboard}
            onShareSite={onShareSite}
            onOpenInstallApp={onOpenInstallApp}
            onOpenManagerNotif={onOpenManagerNotif}
            isAvailable={isAvailable}
          />
        </div>
      </div>
    </header>
  );
};

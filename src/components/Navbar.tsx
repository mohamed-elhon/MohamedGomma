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
    <header className="fixed top-0 left-0 right-0 z-40 px-2.5 sm:px-6 lg:px-8 py-2 sm:py-3 transition-all duration-300 pointer-events-none bg-white/85 dark:bg-[#08090B]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-white/5">
      <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto gap-1 sm:gap-3">
        
        {/* Brand Monogram & Name */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 sm:gap-2.5 p-1 rounded-xl hover:opacity-90 transition-opacity group flex-shrink-0"
          aria-label="Mohamed Gomaa Home"
        >
          <MGLogo size="sm" />
          <div className="flex flex-col text-start leading-tight">
            <span className="text-xs sm:text-sm md:text-base font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors whitespace-nowrap">
              {language === 'ar' ? (settings?.siteName?.ar || 'محمد جمعه') : (settings?.siteName?.en || 'Mohamed Gomaa')}
            </span>
            <span className="text-[8px] sm:text-[9px] text-emerald-600 dark:text-emerald-400 tracking-wider uppercase font-semibold hidden xs:inline">
              {language === 'ar' ? 'حلول رقمية متكاملة' : 'Digital Solutions'}
            </span>
          </div>
        </button>

        {/* Desktop Floating Navigation Pills */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/90 dark:bg-[#111318]/80 backdrop-blur-xl px-3 py-1.5 rounded-full shadow-lg shadow-black/5 dark:shadow-black/40 border border-slate-200 dark:border-white/10">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? 'text-white font-semibold bg-emerald-600 shadow-md shadow-emerald-950/40'
                    : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Header Action Controls (Circular Buttons & Availability Indicator) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Availability Status: Glowing Green Dot with Hover Tooltip */}
          {isAvailable && (
            <div className="relative group/avail flex items-center justify-center me-0.5">
              <button
                onClick={() => onNavigate('contact')}
                className="relative p-2 rounded-full hover:bg-emerald-500/10 transition-colors focus:outline-none flex items-center justify-center"
                aria-label={language === 'ar' ? 'متاح الآن للمشاريع' : 'Available for projects now'}
              >
                {/* Ping / Radar effect */}
                <span className="absolute w-3 h-3 rounded-full bg-emerald-500/40 animate-ping" />
                {/* Solid glowing dot */}
                <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.9)] ring-2 ring-emerald-500/20" />
              </button>

              {/* Floating Tooltip on Hover */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 opacity-0 pointer-events-none group-hover/avail:opacity-100 group-hover/avail:pointer-events-auto transition-all duration-200 z-50 transform group-hover/avail:translate-y-0 translate-y-1">
                <div className="relative px-3 py-1.5 rounded-xl bg-slate-900/95 dark:bg-[#121316]/95 backdrop-blur-md text-white border border-emerald-500/30 shadow-xl shadow-emerald-500/10 flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{language === 'ar' ? 'متاح الآن للمشاريع' : 'Available for projects now'}</span>
                </div>
              </div>
            </div>
          )}

          {/* 1. Circular Language Toggle Button */}
          <button
            onClick={onToggleLanguage}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200/90 dark:hover:bg-white/15 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-zinc-200 flex items-center justify-center transition-all shadow-sm group hover:scale-105 active:scale-95 flex-shrink-0"
            title={language === 'ar' ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic'}
            aria-label="Toggle Language"
          >
            <span className="text-[11px] sm:text-xs font-bold font-mono tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {language === 'ar' ? 'EN' : 'عربي'}
            </span>
          </button>

          {/* 2. Circular Theme Mode Toggle Button (Admin Only) */}
          {isAdmin && <ThemeToggle language={language} />}

          {/* 3. Circular User Profile / Account Menu Trigger */}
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


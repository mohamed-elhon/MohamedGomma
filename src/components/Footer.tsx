import React from 'react';
import { MGLogo } from './MGLogo';
import { translations } from '../data/translations';
import { Language } from '../types';
import { useCms } from '../context/CmsContext';
import { ArrowUp, Phone, Mail, Globe } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface FooterProps {
  language: Language;
  onToggleLanguage: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onToggleLanguage,
  onNavigate,
  onOpenAdmin,
}) => {
  const { settings } = useCms();
  const t = translations[language];

  const contactPhone = settings?.contactPhone || '+201096123416';
  const contactEmail = settings?.contactEmail || 'mohamed.elhon@gmail.com';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#08090B] pt-10 pb-28 sm:py-14 px-4 sm:px-6 text-slate-500 dark:text-[#9297A3] text-xs transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Row: Brand + Direct Contacts + Language Switch */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Brand identity */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-start">
            <MGLogo size="sm" />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white font-arabic">
                {language === 'ar' ? (settings?.siteName?.ar || 'محمد جمعه') : (settings?.siteName?.en || 'Mohamed Gomaa')}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#9297A3] mt-0.5">
                Full Stack Web Developer & Digital Solutions Designer
              </div>
            </div>
          </div>

          {/* Direct Contacts Row */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <a
              href={`tel:${contactPhone}`}
              className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-mono"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span dir="ltr">{contactPhone}</span>
            </a>

            <span className="text-slate-300 dark:text-zinc-700 hidden sm:inline">•</span>

            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-1.5 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors font-mono"
            >
              <Mail className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
              <span>{contactEmail}</span>
            </a>
          </div>

          {/* Language switch, Theme Toggle & back to top */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle language={language} size="sm" />

            <button
              onClick={onToggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white transition-all text-xs font-semibold shadow-xs"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span className="font-mono text-[11px]">{language === 'ar' ? 'English' : 'عربي'}</span>
            </button>

            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-zinc-300 transition-all shadow-xs"
              aria-label={t.footer.backToTop}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Quick Page Links */}
        <div className="pt-5 border-t border-slate-200 dark:border-white/5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
          {[
            { id: 'home', label: t.nav.home },
            { id: 'work', label: t.nav.work },
            { id: 'apps', label: language === 'ar' ? 'برامج وتطبيقات' : 'Apps & Software' },
            { id: 'services', label: t.nav.services },
            ...(settings?.freeServicesSection?.enabled !== false
              ? [{ id: 'free-services', label: t.nav.freeServices }]
              : []),
            { id: 'contact', label: t.nav.contact },
          ].map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="text-slate-600 dark:text-[#9297A3] hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Bottom Rights */}
        <div className="pt-5 border-t border-slate-200 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-[#9297A3] text-center">
          <div>© {new Date().getFullYear()} Mohamed Gomaa. All Rights Reserved.</div>
          <div className="text-[11px] text-slate-400 dark:text-zinc-600 font-arabic">
            {language === 'ar' ? (settings?.siteName?.ar || 'محمد جمعه') : (settings?.siteName?.en || 'Mohamed Gomaa')}
          </div>
        </div>

      </div>
    </footer>
  );
};

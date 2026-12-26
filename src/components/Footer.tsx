import React from 'react';
import { MGLogo } from './MGLogo';
import { translations } from '../data/translations';
import { Language } from '../types';
import { useCms } from '../context/CmsContext';
import { ArrowUp, Phone, Mail, Globe } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { SocialIconList } from './SocialLinks';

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
}) => {
  const { settings } = useCms();
  const t = translations[language];

  const contactPhone = settings?.contactPhone || '+201096123416';
  const contactEmail = settings?.contactEmail || 'mohamed.elhon@gmail.com';
  const siteName =
    language === 'ar'
      ? settings?.siteName?.ar || 'محمد جمعه'
      : settings?.siteName?.en || 'Mohamed Gomaa';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'work', label: t.nav.work },
    { id: 'apps', label: language === 'ar' ? 'برامج وتطبيقات' : 'Apps & Software' },
    { id: 'services', label: t.nav.services },
    ...(settings?.freeServicesSection?.enabled !== false
      ? [{ id: 'free-services', label: t.nav.freeServices }]
      : []),
    { id: 'contact', label: t.nav.contact },
  ];

  return (
    <footer className="relative pt-4 pb-28 sm:py-12 px-4 sm:px-6 text-slate-500 dark:text-[#96A9AC] text-xs transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Floating Obsidian Emerald-Glass Footer Bar */}
        <div className="emerald-glass-card rounded-[26px] sm:rounded-[30px] px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-5">
            {/* Brand identity & Copyright */}
            <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-start">
              <MGLogo size="sm" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white font-arabic">
                  {siteName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#96A9AC] mt-0.5">
                  © {new Date().getFullYear()} {t.footer.rights}
                </div>
              </div>
            </div>

            {/* Direct Contacts Row */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
              <a
                href={`tel:${contactPhone}`}
                className="flex items-center gap-1.5 text-slate-700 dark:text-emerald-100/90 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors font-mono"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                <span dir="ltr">{contactPhone}</span>
              </a>

              <span className="text-slate-300 dark:text-emerald-400/25 hidden sm:inline">|</span>

              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-1.5 text-slate-700 dark:text-emerald-100/90 hover:text-teal-600 dark:hover:text-teal-300 transition-colors font-mono"
              >
                <Mail className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400" />
                <span>{contactEmail}</span>
              </a>
            </div>

            {/* Social Icons + Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <SocialIconList settings={settings} size="sm" variant="circular" />

              <div className="h-5 w-px bg-slate-200 dark:bg-emerald-400/20 hidden sm:block" />

              <div className="flex items-center gap-2">
                <ThemeToggle language={language} size="sm" />

                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#07181A] border border-slate-200 dark:border-emerald-400/25 hover:border-emerald-400/60 text-slate-700 dark:text-emerald-100 hover:text-emerald-600 dark:hover:text-emerald-300 transition-all text-xs font-semibold cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span className="font-mono text-[11px]">
                    {language === 'ar' ? 'EN' : 'عربي'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={scrollToTop}
                  className="p-2 rounded-full bg-slate-100 dark:bg-[#07181A] border border-slate-200 dark:border-emerald-400/25 hover:bg-emerald-500 hover:border-emerald-400 hover:text-slate-950 text-slate-700 dark:text-emerald-200 transition-all cursor-pointer"
                  aria-label={t.footer.backToTop}
                  title={t.footer.backToTop}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Minimal Quick Navigation Row */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium pt-1">
          {navLinks.map((link, idx) => (
            <React.Fragment key={link.id}>
              <button
                type="button"
                onClick={() => onNavigate(link.id)}
                className="text-slate-600 dark:text-[#96A9AC] hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer"
              >
                {link.label}
              </button>
              {idx < navLinks.length - 1 && (
                <span className="text-slate-300 dark:text-emerald-400/20 select-none">|</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </footer>
  );
};

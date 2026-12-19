import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Sparkles, CheckCircle2, Phone, Mail, MessageSquare, ShieldCheck, Code2, Layers, Cpu } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { MGLogo } from './MGLogo';
import { SocialIconList } from './SocialLinks';

interface HeroProps {
  language: Language;
  onNavigate: (sectionId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ language, onNavigate }) => {
  const { settings, about } = useCms();
  const t = translations[language];
  const isRtl = language === 'ar';

  const contactPhone = settings?.contactPhone || '+201096123416';
  const heroConfig = settings?.hero;

  const statusBadgeText = heroConfig?.statusBadge?.[language] || t.hero.status;
  const headingPrefix = heroConfig?.headingPrefix?.[language] ?? (language === 'ar' ? 'أصمم وأبني' : 'I design & build');
  const headingHighlight = heroConfig?.headingHighlight?.[language] ?? (language === 'ar' ? 'تجارب رقمية' : 'digital experiences');
  const headingSuffix = heroConfig?.headingSuffix?.[language] ?? (language === 'ar' ? 'تعمل فعلاً.' : 'that actually work.');
  const subheadline = heroConfig?.subheadline?.[language] || settings?.heroSubtitle?.[language] || t.hero.subheadline;
  
  const primaryCtaText = heroConfig?.primaryCtaText?.[language] || t.hero.primaryCta;
  const primaryCtaAction = heroConfig?.primaryCtaAction || 'work';
  const secondaryCtaText = heroConfig?.secondaryCtaText?.[language] || t.hero.secondaryCta;
  const secondaryCtaAction = heroConfig?.secondaryCtaAction || 'contact';
  
  const valueBadge = heroConfig?.valueBadge?.[language] || t.hero.badge;
  const expYears = about?.expYears || 8;
  const sitesCount = about?.sitesCount || 35;
  const whatsappUrl = `https://wa.me/${contactPhone.replace(/[^0-9]/g, '')}`;

  return (
    <section id="home" className="relative pt-6 pb-12 sm:pt-10 sm:pb-16 overflow-hidden">
      
      {/* Background ambient lighting */}
      <div className="absolute -bottom-20 -left-20 w-[450px] h-[450px] bg-emerald-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-teal-600/5 blur-[90px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Main Copy & Intro Column */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-start text-start"
          >
            {/* Status-style identity badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              <span>{statusBadgeText}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-4 font-arabic">
              {headingPrefix}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-300">
                {headingHighlight}
              </span>{' '}
              <br className="hidden sm:inline" />
              {headingSuffix}
            </h1>

            {/* Subheadline summary */}
            <p className="text-sm sm:text-base text-slate-600 dark:text-[#9297A3] leading-relaxed max-w-xl mb-6">
              {subheadline}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto mb-6">
              <button
                onClick={() => onNavigate(primaryCtaAction)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>{primaryCtaText}</span>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>

              <button
                onClick={() => onNavigate(secondaryCtaAction)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-bold text-xs sm:text-sm text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Mail className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                <span>{secondaryCtaText}</span>
              </button>
            </div>

            {/* Social channels row */}
            <div className="flex items-center gap-3 pt-2">
              <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                {language === 'ar' ? 'منصات التواصل:' : 'Social Channels:'}
              </span>
              <SocialIconList settings={settings} size="sm" variant="circular" className="justify-start" />
            </div>
          </motion.div>

          {/* Clean, Streamlined Digital Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-[28px] sm:rounded-[32px] bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 p-6 sm:p-7 shadow-xl dark:shadow-2xl shadow-black/5 dark:shadow-black/70 overflow-hidden transition-colors duration-300">
              
              {/* Subtle ambient accent */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Header profile info */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <MGLogo size="sm" />
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-arabic">
                      {language === 'ar' ? (settings?.siteName?.ar || 'محمد جمعه') : (settings?.siteName?.en || 'Mohamed Gomaa')}
                    </h3>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      Full-Stack Designer & Developer
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Online</span>
                </span>
              </div>

              {/* Core Skill Chips */}
              <div className="space-y-3 mb-5">
                <div className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                  {language === 'ar' ? 'مجالات التخصص الأساسية' : 'Core Capabilities'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { text: language === 'ar' ? 'تطوير مواقع الويب الحديثة' : 'Modern Web Apps', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
                    { text: language === 'ar' ? 'تصميم واجهات UI/UX' : 'UI/UX Prototyping', color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20' },
                    { text: language === 'ar' ? 'أنظمة إدارة وسيرفرات' : 'Custom CRM & Servers', color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20' },
                    { text: language === 'ar' ? 'إعلانات الذكاء الاصطناعي' : 'AI Video & Branding', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
                  ].map((chip, idx) => (
                    <span
                      key={idx}
                      className={`px-2.5 py-1 rounded-xl text-xs font-medium border ${chip.color}`}
                    >
                      {chip.text}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Impact Stats Row */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-[#08090B] border border-slate-100 dark:border-white/5 mb-5 text-center">
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono">
                    +{expYears}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#9297A3]">
                    {language === 'ar' ? 'سنوات خبرة' : 'Years Exp'}
                  </div>
                </div>
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                    {sitesCount}+
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#9297A3]">
                    {language === 'ar' ? 'موقع ومنصة' : 'Live Projects'}
                  </div>
                </div>
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-cyan-600 dark:text-cyan-400 font-mono">
                    100%
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-[#9297A3]">
                    {language === 'ar' ? 'التزام وجودة' : 'Reliability'}
                  </div>
                </div>
              </div>

              {/* Fast Direct Action */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${contactPhone}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/30"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'اتصال سريع' : 'Quick Call'}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xs font-bold border border-slate-200 dark:border-white/10 transition-all"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span>WhatsApp</span>
                </a>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

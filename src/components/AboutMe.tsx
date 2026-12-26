import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { useCms } from '../context/CmsContext';
import { MGLogo } from './MGLogo';
import { SocialIconList } from './SocialLinks';
import {
  User,
  CheckCircle2,
  BadgeCheck,
  Code2,
  Layout,
  Server,
  Sparkles,
  Cpu,
  Phone,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Video,
  Layers,
  MessageCircle,
} from 'lucide-react';

interface AboutMeProps {
  language: Language;
  onContactClick: () => void;
  onWorkClick?: () => void;
  isHomeHero?: boolean;
}

export const AboutMe: React.FC<AboutMeProps> = ({
  language,
  onContactClick,
  onWorkClick,
  isHomeHero = false,
}) => {
  const { about, timeline: dynamicTimeline, settings } = useCms();
  const t = translations[language];
  const isRtl = language === 'ar';

  const avatarUrl =
    about?.avatarUrl ||
    'https://yt3.googleusercontent.com/v3yWwGggO-S0EFZP8HGRtZNSw7QFVSpdDu6YT3wb4hG1zDihHU50DQWCzuvwC66OBFh1JlJ-Rj4=s900-c-k-c0x00ffffff-no-rj';

  const expYears = about?.expYears || 8;
  const sitesCount = about?.sitesCount || 35;
  const videosCount = about?.videosCount || 120;
  const contactPhone = settings?.contactPhone || '+201096123416';
  const isAvailable = about?.availableStatus !== false;

  const domains = [
    { text: t.about.domain1, icon: Code2 },
    { text: t.about.domain2, icon: Layout },
    { text: t.about.domain3, icon: Server },
    { text: t.about.domain4, icon: Sparkles },
    { text: t.about.domain5, icon: Video },
    { text: t.about.domain6, icon: Cpu },
  ];

  const defaultTimeline = [
    {
      period: '2020 - الآن',
      periodEn: '2020 - Present',
      title: 'Full Stack Web Developer & Digital Solutions Designer',
      titleEn: 'Full Stack Web Developer & Digital Solutions Designer',
      desc: 'أتخصص في تطوير المواقع الحديثة، ولوحات التحكم، وأنظمة إدارة الشركات (CRM)، والمتاجر الإلكترونية، وتصميم الهوية البصرية والإعلانات باستخدام تقنيات الذكاء الاصطناعي، مع الاعتماد على HTML, CSS, JavaScript, React, Firebase, Supabase وPHP.',
      descEn: 'Specializing in modern web applications, custom CRM systems, e-commerce storefronts, brand identities, and AI video commercials using React, JavaScript, Firebase, and Supabase.',
      badge: 'الريادة والحلول الذكية',
      badgeEn: 'Modern Stack & AI',
    },
    {
      period: '2011 - 2017',
      periodEn: '2011 - 2017',
      title: 'مهندس شبكات وصيانة إلكترونيات وأنظمة مراقبة',
      titleEn: 'Network Specialist, Electronics & Surveillance Systems',
      desc: 'عملت في تركيب وتأمين شبكات الحاسب، برمجة كاميرات المراقبة، أنظمة الدش، وصيانة الأجهزة والإلكترونيات، مع تقديم حلول تقنية متكاملة تضمن استقرار البنى التحتية.',
      descEn: 'Installed and configured computer network infrastructures, CCTV surveillance security systems, satellite arrays, hardware troubleshooting, and technical solutions.',
      badge: 'بنية تحتية ودعم فني',
      badgeEn: 'Infrastructure & Hardware',
    },
    {
      period: '2006 - 2010',
      periodEn: '2006 - 2010',
      title: 'مطور مواقع ويب ومبرمج PHP وقواعد بيانات MySQL',
      titleEn: 'Web Developer, PHP Programmer & MySQL Database Specialist',
      desc: 'بدأت رحلتي البرمجية في تصميم وتطوير المواقع الإلكترونية بـ HTML, CSS, PHP، مع بناء وتأمين قواعد بيانات MySQL وإنشاء أنظمة إدارة محتوى ولوحات تحكم مخصصة للشركات والأفراد.',
      descEn: 'Began building web solutions with HTML, CSS, PHP, architecting MySQL databases, and developing bespoke CMS engines and admin dashboards for businesses.',
      badge: 'الأساس البرمجي',
      badgeEn: 'Foundational Web & Databases',
    },
  ];

  const timelineItems =
    dynamicTimeline && dynamicTimeline.length > 0
      ? dynamicTimeline.map((tItem) => ({
          period: tItem.period?.ar || '',
          periodEn: tItem.period?.en || tItem.period?.ar || '',
          title: tItem.title?.ar || '',
          titleEn: tItem.title?.en || tItem.title?.ar || '',
          desc: tItem.desc?.ar || (tItem as any).description?.ar || '',
          descEn: tItem.desc?.en || (tItem as any).description?.en || tItem.desc?.ar || '',
          badge: tItem.badge?.ar || 'المسار المهني',
          badgeEn: tItem.badge?.en || 'Career Era',
        }))
      : defaultTimeline;

  const siteDisplayName =
    language === 'ar'
      ? settings?.siteName?.ar || 'محمد جمعه'
      : settings?.siteName?.en || 'Mohamed Gomaa';

  return (
    <section
      id={isHomeHero ? 'home' : 'about'}
      className={
        isHomeHero
          ? 'pt-8 pb-12 sm:pt-12 sm:pb-16 max-w-7xl mx-auto px-4 sm:px-6 relative'
          : 'pt-10 pb-16 sm:pt-14 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 relative'
      }
    >
      {/* Hero & Luxury Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Profile Card / Portrait Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex flex-col items-center lg:items-start"
        >
          <div className="relative w-full max-w-[370px] rounded-[30px] emerald-glass-card p-5 sm:p-6 overflow-hidden transition-all duration-300 hover:border-emerald-400/45 hover:shadow-[0_24px_60px_-18px_rgba(16,185,129,0.28)]">
            {/* Specular emerald top edge */}
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />

            {/* Soft emerald ambient orb behind card */}
            <div className="absolute -top-12 -end-12 w-48 h-48 bg-emerald-500/18 rounded-full blur-3xl pointer-events-none" />

            {/* Profile Avatar Frame (Full Uncropped Image Preserved) */}
            <div className="relative rounded-2xl overflow-hidden aspect-square mb-5 bg-slate-100 dark:bg-[#041012] border border-slate-200 dark:border-emerald-400/25 flex items-center justify-center p-1.5 group shadow-inner">
              <img
                src={avatarUrl}
                alt={siteDisplayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 rounded-xl"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />

              {/* Monogram Badge Overlay */}
              <div className="absolute top-3 end-3 bg-black/35 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
                <MGLogo size="xs" />
              </div>

              {/* Availability Status Badge */}
              {isAvailable && (
                <div className="absolute bottom-3 inset-x-3 flex justify-center">
                  <div className="px-3.5 py-1 rounded-full bg-[#041414]/90 backdrop-blur-md border border-emerald-400/40 text-[11px] font-bold text-emerald-300 shadow-[0_6px_20px_rgba(0,0,0,0.5)]">
                    {language === 'ar' ? 'جاهز للمشاريع الجديدة' : 'Open for Projects'}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Identity Details */}
            <div className="space-y-3 text-center sm:text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white font-arabic truncate">
                    {siteDisplayName}
                  </h3>
                  <BadgeCheck className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                </div>
                <span
                  className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 font-semibold shrink-0"
                  dir="ltr"
                >
                  {contactPhone}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-emerald-200/75 leading-snug font-semibold">
                Full Stack Web Developer & Digital Solutions Designer
              </p>

              {/* Compact Tabular Stats Row */}
              <div className="pt-2.5 pb-1 border-t border-slate-200/80 dark:border-emerald-400/15 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-700 dark:text-emerald-100/85">
                <span className="font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400">+{expYears}</span>{' '}
                  <span className="font-sans font-medium text-slate-500 dark:text-emerald-100/60">
                    {language === 'ar' ? 'سنوات خبرة' : 'Years'}
                  </span>
                </span>
                <span className="text-slate-300 dark:text-emerald-400/30">·</span>
                <span className="font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400">{sitesCount}+</span>{' '}
                  <span className="font-sans font-medium text-slate-500 dark:text-emerald-100/60">
                    {language === 'ar' ? 'موقع ومنصة' : 'Sites'}
                  </span>
                </span>
                <span className="text-slate-300 dark:text-emerald-400/30">·</span>
                <span className="font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400">{videosCount}+</span>{' '}
                  <span className="font-sans font-medium text-slate-500 dark:text-emerald-100/60">
                    {language === 'ar' ? 'فيديو' : 'Videos'}
                  </span>
                </span>
              </div>

              {/* Dual Rounded-Full Contact Buttons */}
              <div className="pt-2 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${contactPhone}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full emerald-cta-btn text-white text-xs font-bold keep-white"
                >
                  <Phone className="w-3.5 h-3.5 text-white" />
                  <span className="text-white">{language === 'ar' ? 'اتصال مباشر' : 'Call Me'}</span>
                </a>

                <a
                  href={`https://wa.me/${contactPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-emerald-500/12 hover:bg-emerald-500/22 border border-emerald-500/35 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-200 text-xs font-bold transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Hero Narrative, Specialties & CTAs Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 flex flex-col items-start text-start space-y-5"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 dark:border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <User className="w-3.5 h-3.5" />
              <span>{t.about.sectionLabel}</span>
            </div>

            {isHomeHero ? (
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 dark:text-white font-arabic leading-[1.2] text-balance">
                {t.about.title}
              </h1>
            ) : (
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-arabic leading-[1.2] text-balance">
                {t.about.title}
              </h2>
            )}

            <p className="text-sm sm:text-base font-bold bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 dark:from-emerald-300 dark:via-teal-300 dark:to-emerald-400 bg-clip-text text-transparent">
              {t.hero.status}
            </p>
          </div>

          {/* Genuine Narrative Paragraphs (From CMS & Translations) */}
          <div className="space-y-3 text-sm text-slate-700 dark:text-emerald-50/85 leading-relaxed">
            <p className="p-4 sm:p-5 rounded-2xl emerald-glass-card font-medium leading-relaxed">
              {about?.p1?.[language] ||
                (about as any)?.bioParagraph1?.[language] ||
                t.about.p1}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/70 leading-relaxed">
              {about?.p2?.[language] ||
                (about as any)?.bioParagraph2?.[language] ||
                t.about.p2}
            </p>
            {about?.p3?.[language] && (
              <p className="text-xs text-slate-500 dark:text-emerald-100/60 leading-relaxed">
                {about.p3[language]}
              </p>
            )}
          </div>

          {/* Specialty Domains Glass Grid */}
          <div className="w-full space-y-2.5 pt-1">
            <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-300/90 tracking-wide">
              {t.about.domainsTitle}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {domains.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl emerald-glass-card glass-card-hover flex items-center gap-2.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-400/30 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-emerald-50/90 leading-snug">
                      {item.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary & Secondary Rounded-Full CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onContactClick}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 emerald-cta-btn text-white font-extrabold px-8 py-3.5 rounded-full text-xs sm:text-sm keep-white cursor-pointer"
            >
              <span className="text-white">{t.about.contactDirect}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4 text-white" /> : <ArrowRight className="w-4 h-4 text-white" />}
            </button>

            {onWorkClick && (
              <button
                type="button"
                onClick={onWorkClick}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/80 dark:bg-[#07181A]/85 backdrop-blur-xl border border-slate-300 dark:border-emerald-400/35 hover:border-emerald-400/75 font-bold text-xs sm:text-sm text-slate-800 dark:text-emerald-50 hover:text-emerald-700 dark:hover:text-emerald-300 transition-all hover:shadow-[0_10px_28px_-10px_rgba(16,185,129,0.35)] cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.hero.primaryCta}</span>
              </button>
            )}
          </div>

          {/* Social channels row when used as Home Hero */}
          {isHomeHero && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="text-xs font-semibold text-slate-500 dark:text-emerald-100/60">
                {language === 'ar' ? 'منصات التواصل:' : 'Social Channels:'}
              </span>
              <SocialIconList settings={settings} size="sm" variant="circular" className="justify-start" />
            </div>
          )}
        </motion.div>
      </div>

      {/* Professional Career Timeline Section */}
      <div className="mt-16 sm:mt-20 pt-12 border-t border-slate-200/80 dark:border-emerald-400/15">
        <div className="text-start mb-8 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 dark:border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Calendar className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'المسار المهني والخبرات' : 'Career Trajectory & Eras'}</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-arabic text-balance">
            {language === 'ar' ? 'رحلة مستمرة من الشغف والتطور التقني' : 'A Continuous Journey of Technical Mastery'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {timelineItems.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.07, duration: 0.4 }}
              className="p-6 rounded-3xl emerald-glass-card glass-card-hover flex flex-col justify-between relative overflow-hidden group"
            >
              {/* Ambient emerald glow in top corner */}
              <div className="pointer-events-none absolute -top-10 -end-10 w-32 h-32 rounded-full bg-emerald-500/12 blur-2xl opacity-70 group-hover:opacity-100 transition-opacity" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/35 tabular-nums">
                    {language === 'ar' ? item.period : item.periodEn}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-emerald-100/65 font-semibold truncate">
                    {language === 'ar' ? item.badge : item.badgeEn}
                  </span>
                </div>

                <h4 className="text-base font-bold text-slate-900 dark:text-white font-arabic mb-2.5 leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                  {language === 'ar' ? item.title : item.titleEn}
                </h4>

                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-emerald-100/70 leading-relaxed">
                  {language === 'ar' ? item.desc : item.descEn}
                </p>
              </div>

              <div className="relative z-10 mt-5 pt-4 border-t border-slate-200/80 dark:border-emerald-400/15 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300/90 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <span>{language === 'ar' ? 'خبرة عملية موثقة ومشاريع منجزة' : 'Proven Track Record'}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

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
  Code2,
  Layout,
  Server,
  Sparkles,
  Cpu,
  Phone,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Award,
  Video,
  Layers,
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
  const { about, timeline: dynamicTimeline, skills: dynamicSkills, settings } = useCms();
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
    { text: t.about.domain1, icon: Code2, color: 'text-emerald-400' },
    { text: t.about.domain2, icon: Layout, color: 'text-cyan-400' },
    { text: t.about.domain3, icon: Server, color: 'text-teal-400' },
    { text: t.about.domain4, icon: Sparkles, color: 'text-emerald-400' },
    { text: t.about.domain5, icon: Video, color: 'text-rose-400' },
    { text: t.about.domain6, icon: Cpu, color: 'text-sky-400' },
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
      color: 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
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
      color: 'border-cyan-500 text-cyan-400 bg-cyan-500/10',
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
      color: 'border-teal-500 text-teal-400 bg-teal-500/10',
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
          color: tItem.color || 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
        }))
      : defaultTimeline;

  const defaultSkills = [
    { name: 'HTML5 & CSS3 / Modern Tailwind', level: 98 },
    { name: 'JavaScript & Modern React', level: 95 },
    { name: 'UI / UX Interface Architecture', level: 92 },
    { name: 'إنتاج إعلانات وفيديوهات الذكاء الاصطناعي', level: 96 },
    { name: 'PHP, MySQL, Firebase & Supabase', level: 94 },
    { name: 'إدارة السيرفرات والاستضافة السحابية', level: 93 },
  ];

  const skillsList =
    about?.skills && about.skills.length > 0
      ? about.skills
      : defaultSkills;

  return (
    <section
      id={isHomeHero ? 'home' : 'about'}
      className={
        isHomeHero
          ? 'pt-6 pb-10 sm:pt-10 sm:pb-14 max-w-7xl mx-auto px-4 sm:px-6 relative'
          : 'pt-8 pb-16 sm:pt-12 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 relative'
      }
    >
      
      {/* Top Profile + Bio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Profile Card / Portrait Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 flex flex-col items-center sm:items-start"
        >
          <div className="relative w-full max-w-sm rounded-[32px] bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 p-5 sm:p-6 shadow-xl dark:shadow-2xl shadow-black/5 dark:shadow-black/80 overflow-hidden transition-colors duration-300">
            
            {/* Ambient emerald glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-600/10 dark:bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />

            {/* Profile Avatar Showcase */}
            <div className="relative rounded-2xl overflow-hidden aspect-square mb-4 bg-slate-100 dark:bg-[#08090B] border border-slate-200 dark:border-white/10 flex items-center justify-center group shadow-inner">
              <img
                src={avatarUrl}
                alt="Mohamed Gomaa"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />

              {/* Monogram Badge Overlay */}
              <div className="absolute top-3 end-3">
                <MGLogo size="sm" />
              </div>

              {/* Status pill overlay */}
              {isAvailable && (
                <div className="absolute bottom-3 start-3 px-3 py-1 rounded-full bg-slate-900/85 dark:bg-[#08090B]/85 backdrop-blur-md border border-white/10 text-[11px] font-medium text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{language === 'ar' ? 'جاهز للمشاريع الجديدة' : 'Open for Projects'}</span>
                </div>
              )}
            </div>

            {/* Profile Details */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-arabic">
                  {language === 'ar' ? (settings?.siteName?.ar || 'محمد جمعه') : (settings?.siteName?.en || 'Mohamed Gomaa')}
                </h3>
                <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-medium" dir="ltr">
                  {contactPhone}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-[#9297A3] leading-normal font-medium">
                Full Stack Web Developer & Digital Solutions Designer
              </p>

              <div className="pt-2 flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-medium border border-emerald-500/20">
                  +{expYears} {language === 'ar' ? 'سنوات خبرة' : 'Years Exp'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-[10px] font-mono font-medium border border-cyan-500/20">
                  {sitesCount}+ {language === 'ar' ? 'موقع ومنصة' : 'Sites'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-600 dark:text-teal-400 text-[10px] font-mono font-medium border border-teal-500/20">
                  {videosCount}+ {language === 'ar' ? 'فيديو إعلاني' : 'AI Videos'}
                </span>
              </div>

              {/* Quick contact buttons on card */}
              <div className="pt-3 border-t border-slate-100 dark:border-white/5 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${contactPhone}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-950/40"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'اتصال مباشر' : 'Call Me'}</span>
                </a>

                <a
                  href={`https://wa.me/${contactPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all shadow-md shadow-teal-950/40"
                >
                  <span>WhatsApp</span>
                </a>
              </div>

            </div>

          </div>
        </motion.div>

        {/* Narrative & Domains Column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-7 flex flex-col items-start text-start space-y-5"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-3">
              <User className="w-3.5 h-3.5" />
              <span>{t.about.sectionLabel}</span>
            </div>

            {isHomeHero ? (
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white font-arabic leading-snug">
                {t.about.title}
              </h1>
            ) : (
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white font-arabic leading-snug">
                {t.about.title}
              </h2>
            )}
          </div>

          {/* Genuine Narrative Paragraphs */}
          <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
            <p className="p-4 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 border-s-2 border-s-emerald-500 font-medium shadow-xs">
              {about?.p1?.[language] ||
                (about as any)?.bioParagraph1?.[language] ||
                (language === 'ar'
                  ? 'أنا محمد جمعة، أعمل في تصميم وبرمجة المواقع الإلكترونية، تطوير لوحات التحكم وأنظمة إدارة الشركات (CRM)، وإنشاء المتاجر الإلكترونية وصفحات الهبوط الاحترافية. أمتلك خبرة واسعة تمتد لأكثر من 18 عاماً في مجال البرمجة والأنظمة الرقمية وشبكات الحاسب والإلكترونيات.'
                  : 'I am Mohamed Gomaa, specializing in modern web design, custom CRM systems, e-commerce platforms, brand identity, and AI video production with over 18 years of technical foundation.')}
            </p>
            <p className="text-slate-600 dark:text-[#9297A3]">
              {about?.p2?.[language] ||
                (about as any)?.bioParagraph2?.[language] ||
                (language === 'ar'
                  ? 'أدمج بين الكفاءة البرمجية (Full-Stack) وأحدث أدوات الذكاء الاصطناعي التوليدي لإنتاج هويات بصرية وإعلانات فيديو سينمائية، بالإضافة إلى تقديم حلول الاستضافة السحابية الآمنة والدعم الفني المتخصص.'
                  : 'I bridge full-stack engineering with generative AI media production, cloud database infrastructure (Supabase & Firebase), and enterprise web hosting.')}
            </p>
            {about?.p3?.[language] && (
              <p className="text-slate-600 dark:text-zinc-400 text-xs">
                {about.p3[language]}
              </p>
            )}
          </div>

          {/* Areas of Expertise Pill Grid */}
          <div className="w-full space-y-2.5 pt-1">
            <h4 className="text-xs font-bold text-slate-500 dark:text-[#9297A3] tracking-wider uppercase">
              {t.about.domainsTitle}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {domains.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 flex items-center gap-3 glass-card-hover shadow-xs"
                  >
                    <div className={`p-2 rounded-xl bg-slate-100 dark:bg-[#08090B] border border-slate-200 dark:border-white/5 ${item.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium text-slate-800 dark:text-zinc-200">
                      {item.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Direct CTA Triggers */}
          <div className="pt-2 flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onContactClick}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-7 py-3.5 rounded-2xl text-xs sm:text-sm shadow-xl shadow-emerald-950/40 transition-all hover:scale-[1.02] active:scale-[0.98] keep-white cursor-pointer"
            >
              <span className="text-white">{t.about.contactDirect}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4 text-white" /> : <ArrowRight className="w-4 h-4 text-white" />}
            </button>

            {onWorkClick && (
              <button
                type="button"
                onClick={onWorkClick}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl font-bold text-xs sm:text-sm text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                <span>{t.hero.primaryCta}</span>
              </button>
            )}
          </div>

          {/* Social channels row when used as Home Hero */}
          {isHomeHero && (
            <div className="flex items-center gap-3 pt-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                {language === 'ar' ? 'منصات التواصل:' : 'Social Channels:'}
              </span>
              <SocialIconList settings={settings} size="sm" variant="circular" className="justify-start" />
            </div>
          )}

        </motion.div>

      </div>

      {/* Professional Career Timeline Section */}
      <div className="mt-16 sm:mt-24 pt-12 border-t border-slate-200 dark:border-white/5">
        <div className="text-start mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'المسار المهني والخبرات' : 'Career Trajectory & Eras'}</span>
          </div>
          <h3 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white font-arabic">
            {language === 'ar' ? 'رحلة مستمرة من الشغف والتطور التقني' : 'A Continuous Journey of Technical Mastery'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {timelineItems.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/5 flex flex-col justify-between glass-card-hover relative overflow-hidden transition-colors duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${item.color}`}>
                    {language === 'ar' ? item.period : item.periodEn}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-[#9297A3] font-medium">
                    {language === 'ar' ? item.badge : item.badgeEn}
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-arabic mb-2 leading-snug">
                  {language === 'ar' ? item.title : item.titleEn}
                </h4>

                <p className="text-xs text-slate-600 dark:text-[#9297A3] leading-relaxed">
                  {language === 'ar' ? item.desc : item.descEn}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <span>{language === 'ar' ? 'خبرة عملية موثقة ومشاريع منجزة' : 'Proven Track Record'}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </section>
  );
};

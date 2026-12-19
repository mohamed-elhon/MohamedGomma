import {
  Project,
  Service,
  FreeService,
  CategoryItem,
  TechItem,
  TimelineMilestone,
  AboutConfig,
  WebsiteSettings,
  SeoSettings,
} from '../types';
import { projectsData } from './projects';
import { servicesData } from './services';
import { initialFreeServicesData } from './freeServices';
import { techStackData } from './techStack';

export const initialCategories: CategoryItem[] = [
  { id: 'web', name: { ar: 'مواقع وأنظمة CRM', en: 'Web & CRM Systems' }, slug: 'web', sortOrder: 1, active: true },
  { id: 'uiux', name: { ar: 'واجهات وتجربة UI/UX', en: 'UI/UX Design' }, slug: 'uiux', sortOrder: 2, active: true },
  { id: 'branding', name: { ar: 'هويات وشعارات', en: 'Branding & Identity' }, slug: 'branding', sortOrder: 3, active: true },
  { id: 'ai', name: { ar: 'إعلانات وفيديوهات AI', en: 'AI Video & Ads' }, slug: 'ai', sortOrder: 4, active: true },
  { id: 'solutions', name: { ar: 'حلول تقنية واستضافة', en: 'Tech Solutions & Hosting' }, slug: 'solutions', sortOrder: 5, active: true },
];

export const initialProjects: Project[] = projectsData.map((p, idx) => ({
  ...p,
  published: true,
  sortOrder: idx + 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

export const initialServices: Service[] = servicesData.map((s, idx) => ({
  ...s,
  published: true,
  sortOrder: idx + 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

export const initialFreeServices: FreeService[] = initialFreeServicesData;

export const initialSkills: TechItem[] = techStackData.map((t, idx) => ({
  id: `skill-${idx + 1}`,
  name: t.name,
  category: t.category,
  categoryLabel: t.categoryLabel,
  experience: t.experience,
  icon: t.icon,
  color: t.color,
  level: 90 + (idx % 8),
  sortOrder: idx + 1,
  published: true,
}));

export const initialTimeline: TimelineMilestone[] = [
  {
    id: 'era-2020',
    period: { ar: '2020 - الآن', en: '2020 - Present' },
    title: {
      ar: 'Full Stack Web Developer & Digital Solutions Designer',
      en: 'Full Stack Web Developer & Digital Solutions Designer',
    },
    desc: {
      ar: 'أتخصص في تطوير المواقع الحديثة، ولوحات التحكم، وأنظمة إدارة الشركات (CRM)، والمتاجر الإلكترونية، وتصميم الهوية البصرية والإعلانات باستخدام تقنيات الذكاء الاصطناعي، مع الاعتماد على HTML, CSS, JavaScript, React, Firebase, Supabase وPHP.',
      en: 'Specializing in modern web applications, custom CRM systems, e-commerce storefronts, brand identities, and AI video commercials using React, JavaScript, Firebase, and Supabase.',
    },
    badge: { ar: 'الريادة والحلول الذكية', en: 'Modern Stack & AI' },
    color: 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
    sortOrder: 1,
  },
  {
    id: 'era-2011',
    period: { ar: '2011 - 2017', en: '2011 - 2017' },
    title: {
      ar: 'مهندس شبكات وصيانة إلكترونيات وأنظمة مراقبة',
      en: 'Network Specialist, Electronics & Surveillance Systems',
    },
    desc: {
      ar: 'عملت في تركيب وتأمين شبكات الحاسب، برمجة كاميرات المراقبة، أنظمة الدش، وصيانة الأجهزة والإلكترونيات، مع تقديم حلول تقنية متكاملة تضمن استقرار البنى التحتية.',
      en: 'Installed and configured computer network infrastructures, CCTV surveillance security systems, satellite arrays, hardware troubleshooting, and technical solutions.',
    },
    badge: { ar: 'بنية تحتية ودعم فني', en: 'Infrastructure & Hardware' },
    color: 'border-cyan-500 text-cyan-400 bg-cyan-500/10',
    sortOrder: 2,
  },
  {
    id: 'era-2006',
    period: { ar: '2006 - 2010', en: '2006 - 2010' },
    title: {
      ar: 'مطور مواقع ويب ومبرمج PHP وقواعد بيانات MySQL',
      en: 'Web Developer, PHP Programmer & MySQL Database Specialist',
    },
    desc: {
      ar: 'بدأت رحلتي البرمجية في تصميم وتطوير المواقع الإلكترونية بـ HTML, CSS, PHP، مع بناء وتأمين قواعد بيانات MySQL وإنشاء أنظمة إدارة محتوى ولوحات تحكم مخصصة للشركات والأفراد.',
      en: 'Began building web solutions with HTML, CSS, PHP, architecting MySQL databases, and developing bespoke CMS engines and admin dashboards for businesses.',
    },
    badge: { ar: 'الأساس البرمجي', en: 'Foundational Web & Databases' },
    color: 'border-teal-500 text-teal-400 bg-teal-500/10',
    sortOrder: 3,
  },
];

export const initialAboutConfig: AboutConfig = {
  headline: {
    ar: 'مصمم ومبرمج يدمج الإبداع بالحلول العملية',
    en: 'A digital craftsman bridging design with practical code',
  },
  subheadline: {
    ar: 'محمد جمعه — Full Stack Developer & Digital Designer',
    en: 'Mohamed Gomaa — Full Stack Developer & Digital Designer',
  },
  p1: {
    ar: 'أنا محمد جمعة، أعمل في تصميم وبرمجة المواقع الإلكترونية، تطوير لوحات التحكم وأنظمة إدارة الشركات (CRM)، وإنشاء المتاجر الإلكترونية وصفحات الهبوط الاحترافية. أمتلك خبرة واسعة تمتد لأكثر من 18 عاماً في مجال البرمجة والأنظمة الرقمية وشبكات الحاسب والإلكترونيات.',
    en: 'I am Mohamed Gomaa, specializing in modern web design, custom CRM systems, e-commerce platforms, brand identity, and AI video production with over 18 years of technical foundation.',
  },
  p2: {
    ar: 'أدمج بين الكفاءة البرمجية (Full-Stack) وأحدث أدوات الذكاء الاصطناعي التوليدي لإنتاج هويات بصرية وإعلانات فيديو سينمائية، بالإضافة إلى تقديم حلول الاستضافة السحابية الآمنة والدعم الفني المتخصص.',
    en: 'I bridge full-stack engineering with generative AI media production, cloud database infrastructure (Supabase & Firebase), and enterprise web hosting.',
  },
  p3: {
    ar: 'هدفي هو تقديم حل تقني متكامل وشامل يغنيك عن تشتت الفرق — من الفكرة الأولية، مروراً بالتصميم والتنفيذ، وصولاً إلى الإطلاق والدعم المستمر.',
    en: 'My mission is to deliver comprehensive, single-source solutions that eliminate team fragmentation — taking your vision from early wireframes to production launch and reliable ongoing support.',
  },
  avatarUrl: 'https://yt3.googleusercontent.com/v3yWwGggO-S0EFZP8HGRtZNSw7QFVSpdDu6YT3wb4hG1zDihHU50DQWCzuvwC66OBFh1JlJ-Rj4=s900-c-k-c0x00ffffff-no-rj',
  availableStatus: true,
  phone: '+201096123416',
  email: 'mohamed.elhon@gmail.com',
  expYears: '+8',
  sitesCount: '+35',
  videosCount: '+120',
  domains: [
    { text: { ar: 'تصميم وبرمجة مواقع الويب الحديثة', en: 'Modern Website Design & Full-Stack Development' }, icon: 'Code2', color: 'text-emerald-400' },
    { text: { ar: 'تصميم واجهات وتجربة المستخدم UI/UX', en: 'UI/UX Interface & Interactive Prototyping' }, icon: 'Layout', color: 'text-cyan-400' },
    { text: { ar: 'إدارة المواقع، السيرفرات والاستضافة', en: 'Website Management, Hosting & Server Deployment' }, icon: 'Server', color: 'text-teal-400' },
    { text: { ar: 'التصميم الإعلاني والهويات البصرية', en: 'Advertising Graphics & Brand Identity Systems' }, icon: 'Sparkles', color: 'text-emerald-400' },
    { text: { ar: 'إنتاج الفيديو المعزز بالذكاء الاصطناعي', en: 'AI-Assisted Video Production & Visual Media' }, icon: 'Video', color: 'text-rose-400' },
    { text: { ar: 'الدعم الفني والحلول الإلكترونية', en: 'Technical Support & Electronic Solutions' }, icon: 'Cpu', color: 'text-sky-400' },
  ],
  skills: [
    { name: 'HTML5 & CSS3 / Modern Tailwind', level: 98 },
    { name: 'JavaScript & Modern React', level: 95 },
    { name: 'UI / UX Interface Architecture', level: 92 },
    { name: 'إنتاج إعلانات وفيديوهات الذكاء الاصطناعي', level: 96 },
    { name: 'PHP, MySQL, Firebase & Supabase', level: 94 },
    { name: 'إدارة السيرفرات والاستضافة السحابية', level: 93 },
  ],
};

export const initialWebsiteSettings: WebsiteSettings = {
  siteName: { ar: 'محمد جمعة', en: 'Mohamed Gomaa' },
  name: { ar: 'محمد جمعة', en: 'Mohamed Gomaa' },
  currency: 'EGP',
  siteUrl: 'https://mohameed-gomaa.web.app',
  title: {
    ar: 'Full Stack Web Developer & Digital Solutions Designer',
    en: 'Full Stack Web Developer & Digital Solutions Designer',
  },
  contactPhone: '+201096123416',
  phone: '+201096123416',
  contactEmail: 'mohamed.elhon@gmail.com',
  email: 'mohamed.elhon@gmail.com',
  whatsappNumber: '+201096123416',
  whatsapp: '+201096123416',
  location: {
    ar: 'مصر — متاح للعمل مع الشركات والأفراد في كافة الدول',
    en: 'Egypt — Available for Global & Local Projects',
  },
  defaultLanguage: 'ar',
  maintenanceMode: false,
  maintenance: {
    enabled: false,
    title: {
      ar: 'الموقع تحت الصيانة والتحديث الدوري',
      en: 'System Maintenance & Upgrades in Progress',
    },
    message: {
      ar: 'نقوم حالياً بإجراء تحديثات دورية وتطويرات لتحسين تجربة المستخدم ورفع كفاءة الخوادم والأمان. سنعود قريباً جداً بكامل طاقتنا.',
      en: 'We are currently performing routine upgrades and performance improvements to deliver the best experience. We will be back online shortly.',
    },
    estimatedEndTime: '',
    allowAdminLogin: true,
    contactEmail: 'mohamed.elhon@gmail.com',
    contactPhone: '+201096123416',
    whatsapp: '+201096123416',
    showSocialLinks: true,
  },
  websiteStatus: 'active',
  socialLinks: {
    behance: 'https://www.behance.net/mohamedelhon1',
    github: 'https://github.com/mohamed-elhon',
    youtube: 'https://www.youtube.com/@mohamedelhon',
    linkedin: 'https://www.linkedin.com/in/mohamed-gomaa-464aa226b/',
    facebook: 'https://www.facebook.com/mohamedghhelhon',
    instagram: 'https://www.instagram.com/mg.sinaidigital',
    twitter: 'https://x.com/MohamedGom34567',
    galleryApp: 'https://galary-mg.web.app/',
    whatsapp: 'https://wa.me/201096123416',
  },
  hero: {
    statusBadge: {
      ar: 'محمد جمعه — Full Stack Developer & Digital Designer',
      en: 'Mohamed Gomaa — Full Stack Developer & Digital Designer',
    },
    headingPrefix: {
      ar: 'أصمم وأبني',
      en: 'I design & build',
    },
    headingHighlight: {
      ar: 'تجارب رقمية',
      en: 'digital experiences',
    },
    headingSuffix: {
      ar: 'تعمل فعلاً.',
      en: 'that actually work.',
    },
    subheadline: {
      ar: 'تصميم مواقع حديثة، برمجة أنظمة ولوحات تحكم CRM، هوية بصرية، فيديوهات بالذكاء الاصطناعي، واستضافة سحابية فائقة الأداء.',
      en: 'Designing modern websites, developing custom CRM systems, visual brand identity, AI cinematic videos, and ultra-fast cloud hosting.',
    },
    primaryCtaText: {
      ar: 'شاهد أعمالي ومشاريعي',
      en: 'View Featured Work',
    },
    primaryCtaAction: 'work',
    secondaryCtaText: {
      ar: 'تواصل معي مباشرة',
      en: 'Get in Touch',
    },
    secondaryCtaAction: 'contact',
    valueBadge: {
      ar: 'خبرة متكاملة في التصميم والبرمجة والإنتاج بالذكاء الاصطناعي',
      en: 'Comprehensive expertise in design, full-stack development & AI production',
    },
    console: {
      filename: 'studio.mg.config.ts',
      comment: {
        ar: '// الهيكلية الرقمية لمحمد جمعة',
        en: '// Mohamed Gomaa Digital Architecture',
      },
      variableName: 'mohamedGomaa',
      role: {
        ar: 'Full-Stack Designer & Developer',
        en: 'Full-Stack Designer & Developer',
      },
      specializations: ['Web Design', 'PHP/MySQL', 'UI/UX', 'Hosting', 'AI Video'],
      statusText: {
        ar: 'Ready for New Challenges',
        en: 'Ready for New Challenges',
      },
      exportStatement: 'export default buildExperiences(mohamedGomaa);',
      studioName: 'MG Digital Studio',
      vitalsScore: 'Core Web Vitals 99%',
      previewBadge: {
        ar: 'Online',
        en: 'Online',
      },
      speedMetricLabel: {
        ar: 'Response Speed',
        en: 'Response Speed',
      },
      speedMetricValue: '24ms',
      securityMetricLabel: {
        ar: 'Security / SSL',
        en: 'Security / SSL',
      },
      securityMetricValue: 'TLS 1.3 Active',
      serverTitle: {
        ar: 'Cloud Engine',
        en: 'Cloud Engine',
      },
      serverStatus: {
        ar: '100% Operational',
        en: '100% Operational',
      },
      serverFeatures: [
        { ar: '✓ PHP 8.3 & MySQL Cluster', en: '✓ PHP 8.3 & MySQL Cluster' },
        { ar: '✓ Cloudflare Edge Shield Active', en: '✓ Cloudflare Edge Shield Active' },
        { ar: '✓ Auto Daily Backup Synchronized', en: '✓ Auto Daily Backup Synchronized' },
      ],
      livePingText: {
        ar: 'زمن الاستجابة: 24ms',
        en: 'Response latency: 24ms',
      },
      quickCallText: {
        ar: 'اتصال سريع',
        en: 'Quick Call',
      },
    },
  },
  heroTitle: {
    ar: 'مهندس ومصمم حلول رقمية وتطبيقات ويب متقدمة',
    en: 'Digital Solutions Engineer & Modern Web Architect',
  },
  heroSubtitle: {
    ar: 'أصمم وأطور مواقع وتطبيقات عالية الأداء، أنظمة CRM مخصصة، وفيديوهات ذكاء اصطناعي سينمائية تنقل أعمالك إلى المستوى التالي.',
    en: 'Building high-performance web applications, custom CRM platforms, and generative AI cinematic media that elevate businesses.',
  },
  metaDescription: {
    ar: 'الموقع الرسمي والستوديو الرقمي لمحمد جمعه — تصميم وتطوير المواقع، واجهات وتجربة المستخدم UI/UX، الاستضافة، والحلول الرقمية.',
    en: 'Official portfolio and digital studio of Mohamed Gomaa — Modern Web Development, CRM Systems, and Digital Solutions.',
  },
  quickStats: {
    sites: '+35',
    clients: '+28',
    videos: '+120',
    years: '+8',
  },
  newsTicker: {
    enabled: true,
    label: {
      ar: 'آخر الأخبار والإعلانات',
      en: 'Latest Updates & News',
    },
    icon: 'Flame',
    speed: 'normal',
    pauseOnHover: true,
    position: 'top-banner',
    theme: 'gradient',
    items: [
      {
        id: 'ticker-1',
        text: {
          ar: 'متاح حالياً لاستقبال مشاريع برمجية جديدة (مواقع، متاجر إلكترونية، وأنظمة CRM مخصصة)',
          en: 'Now accepting new software projects (Custom Websites, Web Apps & CRM Systems)',
        },
        badge: {
          ar: 'متاح للعمل',
          en: 'Available Now',
        },
        link: '#contact',
        icon: 'Sparkles',
        active: true,
      },
      {
        id: 'ticker-2',
        text: {
          ar: 'تم إطلاق باقات تصميم وتطوير المتاجر السريعة وتكامل بوابات الدفع الإلكتروني',
          en: 'Turnkey E-Commerce development and payment gateways integration packages are now live',
        },
        badge: {
          ar: 'باقات جديدة',
          en: 'New Package',
        },
        link: '#services',
        icon: 'ShoppingBag',
        active: true,
      },
      {
        id: 'ticker-3',
        text: {
          ar: 'خدمة إنتاج إعلانات وفيديوهات الذكاء الاصطناعي السينمائية بجودة 4K متاحة الآن',
          en: 'High-definition 4K AI Video & Cinematic Advertising services are now available',
        },
        badge: {
          ar: 'ذكاء اصطناعي',
          en: 'AI Production',
        },
        link: '#work',
        icon: 'Video',
        active: true,
      },
      {
        id: 'ticker-4',
        text: {
          ar: 'استشارة تقنية مجانية لمدة 30 دقيقة لمناقشة أفكار وتطوير مشاريع الشركات ورواد الأعمال',
          en: 'Free 30-minute technical discovery session for startups and business owners',
        },
        badge: {
          ar: 'استشارة مجانية',
          en: 'Free Session',
        },
        link: '#contact',
        icon: 'Zap',
        active: true,
      },
    ],
  },
  uploadServer: {
    endpoint: 'https://store.hea-eg.com/upload/upload.php',
    fieldName: 'file',
    fileBaseUrl: 'https://store.hea-eg.com/upload/',
    maxSizeMB: 20,
    enableDirectUpload: true,
  },
  welcomeSound: {
    enabled: true,
    style: 'zen',
    volume: 0.35,
    playMode: 'once_per_session',
  },
  contentProtection: {
    enabled: true,
    disableRightClick: true,
    disableDragDrop: true,
    disableImageSaving: true,
    disableTextSelection: false,
    disableDevToolsShortcuts: false,
    disablePrint: true,
    enableImageWatermark: true,
    watermarkText: {
      ar: '© محمد جمعة — جميع الحقوق محفوظة',
      en: '© Mohamed Gomaa — All Rights Reserved',
    },
    watermarkOpacity: 0.15,
    allowAdminBypass: true,
    customWarningToast: true,
    warningToastMessage: {
      ar: '🛡️ المحتوى والصور محمية بحقوق الملكية الفكرية لمحمد جمعة',
      en: '🛡️ Content & imagery are protected by copyright — Mohamed Gomaa',
    },
  },
  freeServicesSection: {
    enabled: true,
    title: {
      ar: 'خدمات وأدوات تقنية مجانية بالكامل',
      en: 'High-Value Free Services & Developer Utilities',
    },
    subtitle: {
      ar: 'مجموعة من الأدوات الفورية، استشارات فحص المواقع، واختبارات الأداء وسيو Google متاحة لك مباشرة وبدون أي تكلفة أو تسجيل معقد.',
      en: 'Explore a curated collection of free diagnostic tools, technical audits, and performance utilities designed to help your digital business flourish.',
    },
  },
  showFreeServicesSection: true,
};

export const initialSeoSettings: SeoSettings = {
  title: {
    ar: 'محمد جمعة | مصمم ومبرمج مواقع وحلول رقمية',
    en: 'Mohamed Gomaa | Web Designer, Full Stack Developer & Digital Solutions',
  },
  description: {
    ar: 'الموقع الرسمي والستوديو الرقمي لمحمد جمعة — تصميم وتطوير المواقع، واجهات وتجربة المستخدم UI/UX، الاستضافة، الحلول الرقمية، والإنتاج الإبداعي.',
    en: 'Official portfolio and digital studio of Mohamed Gomaa — Modern Web Development, CRM Systems, UI/UX Design, Cloud Databases, and AI Video Production.',
  },
  keywords: 'Mohamed Gomaa, Full Stack Developer, Web Development Egypt, CRM Systems, UI UX Design, AI Video Ads, React, PHP MySQL, Supabase, Firebase, Sinai Digital',
  ogImage: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/projects/cover_1786413304053_logo300.webp',
  canonicalUrl: 'https://mohameed-gomaa.web.app',
};

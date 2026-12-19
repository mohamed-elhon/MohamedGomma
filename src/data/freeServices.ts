import { FreeService } from '../types';

export const initialFreeServicesData: FreeService[] = [
  {
    id: 'free-speed-seo-audit',
    title: {
      ar: 'أداة فحص سرعة الموقع وسيو Google الفوري',
      en: 'Instant Website Speed & Google SEO Audit',
    },
    status: 'active',
    statusNote: {
      ar: 'فحص فوري وتقارير مباشرة',
      en: 'Instant diagnostics & report',
    },
    description: {
      ar: 'أداة تحليل وتشخيص مجانية بالكامل تفحص سرعة صفحات موقعك وتوافق معايير Google Core Web Vitals ومؤشرات السيو الفنية مع توصيات التحسين الفوري للأكواد والصور.',
      en: 'Comprehensive diagnostic utility analyzing page load speeds, Google Core Web Vitals UX, and on-page SEO compatibility with actionable optimization guidance.',
    },
    pricingType: '100_free',
    badge: {
      ar: 'مجانية بالكامل 100%',
      en: '100% Free Tool',
    },
    category: 'tools',
    categoryLabel: {
      ar: 'أدوات وسيو وفحص',
      en: 'Audit & SEO Tools',
    },
    iconName: 'Zap',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop',
    actionUrl: '#contact',
    actionButtonText: {
      ar: 'افحص موقعك الآن مجاناً',
      en: 'Audit My Site Free',
    },
    highlightNotice: {
      ar: 'بدون بطاقات بنكية أو اشتراكات مخفية',
      en: 'No credit card or registration needed',
    },
    features: {
      ar: [
        'قياس مؤشرات Google Core Web Vitals الرسمية',
        'كشف أخطاء السيو الداخلي On-Page والميتا تاج',
        'اقتراحات تحسين سرعة الأكواد وضغط الصور',
        'تقرير تشخيصي سريع يوضح مكامن الضعف والقوة',
      ],
      en: [
        'Google Core Web Vitals scoring',
        'On-page SEO & metadata diagnostics',
        'Code and image optimization tips',
        'Instant diagnostic performance overview',
      ],
    },
    seo: {
      metaTitle: {
        ar: 'فحص سرعة الموقع وسيو جوجل مجاناً',
        en: 'Free Website Speed & SEO Audit Tool',
      },
      metaDescription: {
        ar: 'أداة مجانية احترافية لفحص وتدقيق أداء موقعك الإلكتروني وسيو جوجل الفوري.',
        en: 'Professional free diagnostic utility for testing site speed and SEO.',
      },
      keywords: ['seo audit', 'speed test', 'فحص سرعة', 'سيو مجاني'],
      slug: 'free-seo-audit',
      ogImage: '',
    },
    sortOrder: 1,
    published: true,
    featured: true,
    viewsCount: 42,
  },
  {
    id: 'free-cost-calculator',
    title: {
      ar: 'حاسبة تقدير تكلفة ومواصفات المشاريع البرمجية',
      en: 'Interactive Software Project Cost Estimator',
    },
    status: 'active',
    statusNote: {
      ar: 'أداة تفاعلية مباشرة',
      en: 'Interactive instant calculator',
    },
    description: {
      ar: 'أداة تفاعلية فورية تساعدك على تحديد التقنيات المناسبة لمشروعك (موقع، متجر، لوحة تحكم CRM) وحساب التكلفة التقديرية والجدول الزمني الموصى به للتنفيذ.',
      en: 'Instant interactive tool helping entrepreneurs and businesses choose their optimal tech stack and obtain realistic budget & timeline estimates.',
    },
    pricingType: '100_free',
    badge: {
      ar: 'أداة تفاعلية 100% مجانية',
      en: 'Free Interactive Tool',
    },
    category: 'tools',
    categoryLabel: {
      ar: 'حاسبة تكلفة وميزانية',
      en: 'Cost Estimator',
    },
    iconName: 'Gauge',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=900&auto=format&fit=crop',
    actionUrl: '#contact',
    actionButtonText: {
      ar: 'احسب تكلفة مشروعك فوراً',
      en: 'Calculate Project Cost',
    },
    highlightNotice: {
      ar: 'تقدير فوري دقيق ومجاني بدون أي التزام',
      en: 'Instant estimate with no commitment',
    },
    features: {
      ar: [
        'تحديد نوع المشروع (موقع تعريفي، متجر، CRM، تطبيق)',
        'اقتراح البنية التحتية السحابية (Hosting / DB)',
        'تحديد المدى الزمني الواقعي لمراحل التطوير',
        'إمكانية إرسال التقدير لمناقشته وتعديله مع المطور',
      ],
      en: [
        'Project type categorization (Web, Store, CRM, App)',
        'Recommended cloud architecture selection',
        'Realistic phase-by-phase timeline projection',
        'Direct inquiry handover for tailored discussion',
      ],
    },
    seo: {
      metaTitle: {
        ar: 'حاسبة تكلفة المواقع والمتاجر البرمجية مجاناً',
        en: 'Free Web & App Cost Estimator Calculator',
      },
      metaDescription: {
        ar: 'احسب تكلفة تطوير موقعك أو متجرك أو نظامك السحابي مجاناً وبدقة.',
        en: 'Accurately estimate software development costs for your next venture.',
      },
      keywords: ['cost calculator', 'حاسبة تكلفة', 'تقدير أسعار البرمجة'],
      slug: 'free-cost-calculator',
      ogImage: '',
    },
    sortOrder: 2,
    published: true,
    featured: true,
    viewsCount: 35,
  },
  {
    id: 'free-tech-consultation',
    title: {
      ar: 'جلسة استشارة تقنية وهندسية مجانية (30 دقيقة)',
      en: '30-Minute Free Technical Architecture Session',
    },
    status: 'active',
    statusNote: {
      ar: 'متاحة للحجز المباشر',
      en: 'Available for direct booking',
    },
    description: {
      ar: 'جلسة مباشرة مجانية لمناقشة فكرة مشروعك، مراجعة الكود القائم، اختيار أفضل بيئة سحابية واستضافة، ووضع خارطة طريق رقمية واضحة وقابلة للتنفيذ.',
      en: 'A one-on-one discovery session to review your digital concept, evaluate current tech stacks, and plan a robust scalable product roadmap.',
    },
    pricingType: '100_free',
    badge: {
      ar: 'استشارة 100% مجانية',
      en: 'Free Consultation',
    },
    category: 'consulting',
    categoryLabel: {
      ar: 'استشارات تقنية',
      en: 'Technical Consulting',
    },
    iconName: 'MessageSquareText',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=900&auto=format&fit=crop',
    actionUrl: '#contact',
    actionButtonText: {
      ar: 'احجز جلستك المجانية الآن',
      en: 'Book Free Session',
    },
    highlightNotice: {
      ar: 'استشارة حقيقية 1-on-1 مع محمد جمعة مباشرة',
      en: 'Direct 1-on-1 technical session with Mohamed Gomaa',
    },
    features: {
      ar: [
        'مناقشة فكرة وتحديات مشروعك البرمجي',
        'مراجعة بنية قواعد البيانات واختيار Stack الأنسب',
        'نصائح أمان وسرعة السيرفرات وضغط التكاليف',
        'خطة عمل واضحة وتوصيات خطية بعد الجلسة',
      ],
      en: [
        'Discuss software architecture challenges',
        'Database & stack evaluation (React, PHP, Firebase, Supabase)',
        'Hosting & cost optimization strategies',
        'Clear action plan and post-meeting summary',
      ],
    },
    seo: {
      metaTitle: {
        ar: 'جلسة استشارة برمجية وتقنية مجانية',
        en: 'Free Technical Discovery Consultation Session',
      },
      metaDescription: {
        ar: 'احجز استشارة برمجية مجانية لمناقشة مشروعك واختيار أفضل الحلول الرقمية.',
        en: 'Book a free technical consultation session with Mohamed Gomaa.',
      },
      keywords: ['free consultation', 'استشارة مجانية', 'استشارة برمجية'],
      slug: 'free-tech-consultation',
      ogImage: '',
    },
    sortOrder: 3,
    published: true,
    featured: false,
    viewsCount: 58,
  },
];

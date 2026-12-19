import { Project } from '../types';

export const projectsData: Project[] = [
  {
    id: 'hea-crm-platform',
    title: {
      ar: 'موقع ونظام CRM لشركة HEA للإنشاءات',
      en: 'HEA Construction Corporate Portal & CRM System',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'موقع تعريفي ونظام إدارة شركات (CRM) متكامل لشركة HEA، يشمل نظام المهام، أرشفة المستندات، توليد ومسح الـ QR Code تلقائياً، ودعم اللغات المتعددة (عربي، إنجليزي، تركي).',
      en: 'Corporate portal and end-to-end CRM management system for HEA Construction, featuring task tracking, document generation, automated QR code generation/scanning, and multi-language support (AR, EN, TR).',
    },
    image: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/projects/cover_1786413304053_logo300.webp',
    technologies: ['HTML5 / CSS3', 'JavaScript', 'PHP / MySQL', 'Supabase', 'QR Engine', 'CRM Automation'],
    year: '2024',
    status: {
      ar: 'منشور ويعمل بنجاح',
      en: 'Live & Active in Production',
    },
    metrics: {
      ar: 'نظام إدارة مهام + مسح ضوئي QR Code',
      en: 'Full CRM Suite + Instant QR Scanner',
    },
    demoUrl: 'https://hea-eg.com',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'حاجة شركة HEA للإنشاءات إلى منصة رقمية مزدوجة تجمع بين الواجهة التعريفية الراقية لجذب العملاء ونظام CRM داخلي لإدارة المهام وتوثيق المستندات الرسمية برمز QR مشفر.',
        en: 'HEA Construction required a dual digital ecosystem: a premium public-facing corporate website and an internal CRM to streamline tasks, archive documents, and verify blueprints via encrypted QR codes.',
      },
      concept: {
        ar: 'هندسة بنية رقمية متكاملة تتيح إدارة علاقات العملاء، إصدار المستندات تلقائياً مع ختم QR Code للتحقق الفوري، وتوفير واجهة متعددة اللغات تلائم العملاء الدوليين.',
        en: 'Architecting an integrated management backend providing automated contract/document generation, dynamic QR verification, and multi-lingual UI (Arabic, English, Turkish).',
      },
      design: {
        ar: 'تصميم واجهة مستخدم احترافية باللون الذهبي والداكن تعكس فخامة مشاريع الإنشاءات، مع لوحة تحكم سريعة الاستجابة على الهواتف والأجهزة اللوحية.',
        en: 'Crafting a high-contrast executive UI with architectural golden accents, clear information hierarchy, and responsive mobile-first administrative views.',
      },
      development: {
        ar: 'تطوير منظومة إدارة قواعد البيانات عبر PHP وMySQL ومزامنة Supabase، وبناء قارئ QR مدمج بالكاميرا للتحقق السريع من صحة الوثائق والمشاريع.',
        en: 'Building optimized PHP/MySQL data models, Supabase syncing, and a direct in-browser camera QR code reader for on-site document verification.',
      },
      result: {
        ar: 'أتمتة أكثر من 80% من مهام التوثيق الداخلي، ورفع سرعة التحقق من المستندات إلى بضع ثوانٍ مع تجربة تصفح سريعة وموثوقة.',
        en: 'Automated 80% of internal paperwork routines and reduced blueprint verification time to under 3 seconds across international project sites.',
      },
    },
  },
  {
    id: 'chocolate-company-portal',
    title: {
      ar: 'شركة شوكولات للاستيراد والتصدير',
      en: 'Chocolate Co. Import & Export Web Platform',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'تصميم وتطوير موقع تعريفي متكامل + بريد إلكتروني رسمي لشركة استيراد وتصدير بأكثر من 10 صفحات ثنائية اللغة (عربي / إنجليزي)، مع تصميم الهوية وبروفايل الشركة PDF.',
      en: 'Comprehensive bilingual web platform (10+ pages AR/EN) with official corporate mail infrastructure, brand identity, business cards, and digital PDF company profile.',
    },
    image: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/projects/cover_1784766755450_chocolate_f2pezc2.webp',
    technologies: ['HTML5 / CSS3', 'JavaScript', 'PHP / MySQL', 'Brand Identity', 'PDF Export'],
    year: '2024',
    status: {
      ar: 'مكتمل ونشط',
      en: 'Live & Active',
    },
    metrics: {
      ar: 'أكثر من 10 صفحات ثنائية اللغة وبريد رسمي',
      en: '10+ Bilingual Pages & Corporate Mail',
    },
    demoUrl: 'https://chocolate-eg.com/',
    behanceUrl: 'https://www.behance.net/gallery/224935523/Chocolate-Company',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'بناء حضور رقمي قوي لشركة تجارية تعمل في الاستيراد والتصدير، يتطلب عرضاً دقيقاً لكتالوج المنتجات ومواصفاتها باللغتين العربية والإنجليزية مع بريد إلكتروني رسمي للمراسلات التجارية الدولية.',
        en: 'Creating a credible digital footprint for an international trade company requiring detailed product catalogs in Arabic and English, along with professional email infrastructure for export deals.',
      },
      concept: {
        ar: 'تصميم موقع تجاري ثري بصرياً مع بنية تصفح سريعة وتوفير بروفايل تعريفي تفاعلي بصيغة PDF قابل للتحميل المباشر للشركاء والموردين.',
        en: 'Designing an aesthetically rich corporate storefront with streamlined product indexing and an interactive downloadable PDF profile for global partners.',
      },
      design: {
        ar: 'ألوان دافئة مستوحاة من المنتجات، مع بطاقات منتجات واضحة وتوزيع متناسق للمحتوى يبرز الجودة والمعايير الصحية العالمية.',
        en: 'Product-inspired palette, high-resolution product showcase cards, and balanced typography highlighting international quality certifications.',
      },
      development: {
        ar: 'هيكلة كود خفيف سريع التحميل، دعم SEO للظهور في محركات البحث العالمية، وتأمين خوادم البريد الإلكتروني ضد الرسائل العشوائية.',
        en: 'Clean semantic markup, international SEO metadata optimization, and secure SPF/DKIM configured business mailboxes.',
      },
      result: {
        ar: 'زيادة التواصل مع المستوردين بنسبة 50% وتوفير مرجع تعريفي موثوق لجميع المعاملات التجارية.',
        en: '50% increase in qualified inbound trade inquiries and established an authoritative digital presence for export negotiations.',
      },
    },
  },
  {
    id: 'eljazzira-construction',
    title: {
      ar: 'شركة الجزيرة العربية للتشييد والتعمير',
      en: 'Eljazzira Construction & Infrastructure Portal',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'موقع تعريفي شامل لشركة الجزيرة العربية للمقاولات العامة ورصف الطرق، مدمج بتصاميم إعلانية وفيديوهات ترحيبية وتغطية متكاملة لمشاريع البنية التحتية.',
      en: 'Corporate portal for Eljazzira General Contracting and Road Paving, integrated with promotional video production, project showcases, and SEO optimization.',
    },
    image: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/projects/cover_1784766902749_eljazzera.webp',
    technologies: ['HTML5 / CSS3', 'JavaScript', 'PHP / SQL', 'Video Production', 'SEO Architecture'],
    year: '2024',
    status: {
      ar: 'مكتمل ونشط',
      en: 'Live & Active',
    },
    metrics: {
      ar: 'تغطية شاملة لمشاريع الطرق والمقاولات',
      en: 'Full Road & Infrastructure Showcase',
    },
    demoUrl: 'https://www.eljazzira-eg.com/',
    videoUrl: 'https://www.youtube.com/watch?v=fu_853n_EqI',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'عرض المشروعات الضخمة لشركة المقاولات ورصف الطرق في بيئة رقمية سريعة التحميل قادرة على تشغيل الفيديوهات الترويجية بسلاسة على الهواتف.',
        en: 'Showcasing massive heavy-construction and road paving achievements with smooth video streaming and fast loading across mobile connections.',
      },
      concept: {
        ar: 'دمج الإنتاج المرئي مع التطوير البرمجي لإنشاء بوابة احترافية تعكس قدرات الشركة ومعداتها ومشاريعها الوطنية الكبرى.',
        en: 'Merging multimedia video production with clean web engineering to reflect company capacity, heavy machinery, and national infrastructure projects.',
      },
      design: {
        ar: 'طابع بصري متين يعكس قوة قطاع الإنشاءات، مع معارض صور وفيديوهات مقسمة حسب القطاعات.',
        en: 'Solid industrial visual styling conveying durability and reliability, with segmented photo galleries and embedded documentary videos.',
      },
      development: {
        ar: 'تحسين سرعة تشغيل الوسائط المتعددة وضغط الصور بتقنيات WebP، مع تحسين محركات البحث المحلي.',
        en: 'Media streaming optimization, modern WebP asset compression, and structured data implementation for local search visibility.',
      },
      result: {
        ar: 'منصة موثوقة تمثل الشركة أمام الجهات الحكومية والخاصة مع تجربة استعراض فيديو متكاملة.',
        en: 'A highly credible corporate portal utilized in institutional tenders, backed by rich project video showcases.',
      },
    },
  },
  {
    id: 'hea-brand-identity',
    title: {
      ar: 'الهوية البصرية المتكاملة لشركة HEA',
      en: 'HEA Construction Full Visual Identity & Branding',
    },
    category: 'branding',
    categoryLabel: {
      ar: 'هويات وشعارات',
      en: 'Branding & Identity',
    },
    shortDescription: {
      ar: 'تصميم هوية بصرية كاملة تشمل الشعار الرئيسي، بروفايل الشركة الفاخر، الكروت الشخصية، الأوراق الرسمية، وأدلة استخدام العلامة التجارية.',
      en: 'End-to-end visual branding suite including primary logo mark, premium company profile publication, business cards, official stationery, and brand guidelines.',
    },
    image: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/projects/cover_1784913177234_439926226631563.6831bd23dc9eb.webp',
    technologies: ['Adobe Illustrator', 'Adobe Photoshop', 'Typography Design', 'Vector Branding', 'Print Layouts'],
    year: '2024',
    status: {
      ar: 'تم التسليم والاعتماد',
      en: 'Delivered & Published',
    },
    metrics: {
      ar: 'هوية بصرية موحدة للطباعة والنشر الرقمي',
      en: 'Unified Print & Digital Guidelines',
    },
    behanceUrl: 'https://www.behance.net/gallery/226631563/HA-Construction',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'ابتكار هوية بصرية هندسية تعكس الصلابة والاحترافية والنمو لشركة تعمل في قطاع التطوير والإنشاءات المعمارية.',
        en: 'Crafting a geometric visual identity communicating structural solidness, modern engineering, and forward-looking growth for construction ventures.',
      },
      concept: {
        ar: 'دمج الحروف الهندسية المترابطة مع كتل البناء لخلق رمز بصري يعلق في الذاكرة ويسهل تطبيقه على كافة المطبوعات واللوحات والمعدات.',
        en: 'Fusing interlocking geometric letterforms with architectural building blocks to create an iconic brand mark scalable across signage, uniforms, and digital media.',
      },
      design: {
        ar: 'اختيار ألوان الفخامة (الذهبي والأسود الملكي)، وتنسيق طباعي دقيق للبروفايل والكروت والأوراق الرسمية.',
        en: 'Curating a signature royal black and gold color palette, precision grid layouts, and typography pairing for executive business stationery.',
      },
      development: {
        ar: 'تجهيز ملفات المصدر بدقة متناهية بصيغ فيكتور قابلة للتكبير اللانهائي مع دليل إرشادي شامل للاستخدام (Brand Manual).',
        en: 'Delivered master vector assets (AI, EPS, SVG, PDF) alongside a comprehensive brand guideline manual covering color codes and safe margins.',
      },
      result: {
        ar: 'إطلاق هوية بصرية متميزة ساعدت الشركة على التموضع ككيان رائد في السوق وجذبت إشادة واسعة على منصة Behance.',
        en: 'Successfully positioned the company as an industry leader, earning wide community acclaim on Behance and partner trust.',
      },
    },
  },
  {
    id: 'ai-commercial-video-production',
    title: {
      ar: 'إنتاج إعلانات وفيديوهات بالذكاء الاصطناعي',
      en: 'AI Commercials & Promotional Video Suite',
    },
    category: 'ai',
    categoryLabel: {
      ar: 'إعلانات وفيديوهات AI',
      en: 'AI Video & Ads',
    },
    shortDescription: {
      ar: 'إنتاج مقاطع فيديو إعلانية وترويجية احترافية للمطاعم والشركات، توليد المشاهد الذكية، كتابة السيناريو، والتعليق الصوتي الذكي فائق الدقة.',
      en: 'High-converting promotional video commercials for restaurants and businesses powered by generative visual models, smart scripting, and hyper-realistic AI voiceovers.',
    },
    image: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/projects/cover_1784913118523_logo.webp',
    technologies: ['Midjourney AI', 'Runway Gen-2', 'CapCut / Premiere', 'AI Voice Synthesis', 'Sound Design'],
    year: '2024',
    status: {
      ar: 'حملات إعلانية منشورة',
      en: 'Live Campaigns',
    },
    metrics: {
      ar: 'إنتاج مرئي سينمائي في وقت قياسي وبأعلى جودة',
      en: 'Cinematic AI Visuals with Rapid Turnaround',
    },
    videoUrl: 'https://www.youtube.com/shorts/8uHD0ApNCHk',
    demoUrl: 'https://www.youtube.com/@mohamedelhon/shorts',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'ارتفاع تكاليف تصوير الإعلانات التجارية التقليدية وصعوبة تصوير مشاهد سينمائية خيالية وسريعة للإعلانات الرقمية.',
        en: 'High budget barriers in traditional commercial shoots and the challenge of staging cinematic fantasy scenes for rapid social marketing campaigns.',
      },
      concept: {
        ar: 'توظيف أدوات الذكاء الاصطناعي التوليدي لإنتاج مشاهد طعام ومنتجات فائقة الجاذبية مع تعليق صوتي سينمائي ومؤثرات صوتية محفزة للشراء.',
        en: 'Deploying advanced generative AI models for appetizing food & product visuals, accompanied by AI voice narration and immersive soundscapes.',
      },
      design: {
        ar: 'تصميم لوحات المشاهد (Storyboards) بدقة، وضبط زوايا الإضاءة والتحريك السلس لتوليد لقطات حركية مشوقة.',
        en: 'Precision storyboarding, prompt engineering for studio lighting, and smooth camera motion trajectories.',
      },
      development: {
        ar: 'المونتاج الزمني الاحترافي، ضبط التدرج اللوني، ومزامنة الصوت مع الصورة بدقة ميلي ثانية.',
        en: 'Timeline post-production, neural voice synthesis mastering, color grading, and micro-second audio beat synchronization.',
      },
      result: {
        ar: 'إنتاج إعلانات عالية التأثير حققت تفاعلاً ممتازاً على YouTube Shorts وFacebook Reels بتكلفة اقتصادية.',
        en: 'Delivered high-impact video ads driving viral engagement on YouTube Shorts and Meta platforms at a fraction of standard costs.',
      },
    },
  },
  {
    id: 'sinai-digital-platform',
    title: {
      ar: 'معرض أعمال واستوديو سيناء الرقمية',
      en: 'Sinai Digital Web & MG Studio Platform',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'منصة الويب واستوديو الحلول الرقمية، تشمل معرض أعمال تفاعلي، نظام طلب المشاريع الذكي، ونظام إدارة عملاء وخدمات متصل بقواعد بيانات سحابية.',
      en: 'Interactive portfolio ecosystem and project wizard engine backed by cloud databases, real-time client management, and PWA capabilities.',
    },
    image: 'https://fuziqlrjxndndsugdhwv.supabase.co/storage/v1/object/public/logos/hero_1784765099913_662350662_122124502485083692_8414078620514757968_n.webp',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Firebase', 'PWA'],
    year: '2024',
    status: {
      ar: 'مكتمل ونشط على السحابة',
      en: 'Live in Production',
    },
    metrics: {
      ar: 'أكثر من 35 موقعاً و 120 فيديو منتج',
      en: '35+ Websites & 120+ Video Productions',
    },
    demoUrl: 'https://galary-mg.web.app/',
    githubUrl: 'https://github.com/mohamed-elhon',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'تصميم منصة جامعة لعرض المشاريع المتنوعة (مواقع، فيديوهات ذكاء اصطناعي، هويات بصرية، حلول تقنية) مع إتاحة طلب المشاريع وحساب التكلفة للعملاء بسهولة.',
        en: 'Creating a unified hub showcasing multidisciplinary creative work (websites, AI video, branding, tech setups) with an interactive project estimation wizard.',
      },
      concept: {
        ar: 'تطبيق تجربة مستخدم سريعة، ثنائية اللغة، مدعومة بقواعد بيانات Supabase وFirebase واستضافة سحابية فائقة الأداء.',
        en: 'Engineering a blazingly fast bilingual Single Page Application with serverless database syncing, instant case studies, and progressive web app capabilities.',
      },
      design: {
        ar: 'مظهر داكن فاخر مع درجات الإنديجو والذهبي، ومؤثرات حركية ناعمة تحافظ على سهولة القراءة والتركيز.',
        en: 'Sophisticated dark canvas accented with indigo and gold, smooth spring transitions, and zero visual clutter.',
      },
      development: {
        ar: 'كود نظيف خفيف الوزن باستخدام React وTailwind CSS، وتحقيق معايير أداء عالمية وتوافق تام مع محركات البحث.',
        en: 'Optimized modular React architecture, zero runtime bloat, and top scores on accessibility and search engine indexing.',
      },
      result: {
        ar: 'منصة متكاملة تخدم العملاء في مصر والوطن العربي وتوفر تجربة رقمية استثنائية.',
        en: 'A premier digital gateway serving enterprise and individual clients across Egypt and the MENA region.',
      },
    },
  },
  {
    id: 'al-safwa-real-estate',
    title: {
      ar: 'بوابة الصفوة للاستثمار والتسويق العقاري',
      en: 'Al-Safwa Real Estate & Property Management Hub',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'منصة عقارية متقدمة لعرض الوحدات والمشاريع السكنية والتجارية، مع نظام بحث وفلترة ذكي بالخريطة التفاعلية، ونموذج حجز ومعاينة مباشر للعملاء.',
      en: 'Advanced real estate web platform featuring smart property filtering, interactive geolocation mapping, schedule inspection bookings, and lead management CRM.',
    },
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000&auto=format&fit=crop',
    technologies: ['React', 'Node.js', 'Tailwind CSS', 'Leaflet Maps', 'PostgreSQL / Supabase'],
    year: '2024',
    status: {
      ar: 'مكتمل ويعمل',
      en: 'Live & Active',
    },
    metrics: {
      ar: 'محرك بحث عقاري دقيق مع خريطة تفاعلية',
      en: 'Interactive Map & Instant Booking Lead Engine',
    },
    demoUrl: 'https://galary-mg.web.app/',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'توفير تجربة تصفح سلسة للوحدات العقارية تتيح للعملاء فرز العقارات حسب المساحة والسعر والموقع مع سرعة استجابة فائقة.',
        en: 'Building an intuitive property browsing UX that allows prospective buyers to filter by square footage, price, and neighborhood with instant response times.',
      },
      concept: {
        ar: 'ربط قاعدة بيانات سريعة مع واجهات مستخدم تفاعلية وخريطة جغرافية لربط الوحدات بأماكنها الحقيقية.',
        en: 'Connecting low-latency cloud databases with interactive UI state and embedded geo-mapping for real-time unit discovery.',
      },
      design: {
        ar: 'طابع عقاري حديث يبرز جودة الصور المعمارية والمخططات الهندسية بدقة عالية.',
        en: 'Sleek architectural visual language highlighting high-resolution imagery and dimensional floor plans.',
      },
      development: {
        ar: 'بناء واجهات قابلة للتوسع مع تحسين محركات البحث المحلي وتضمين نماذج واتساب الفورية.',
        en: 'Modular responsive views, rich schema markup for property listings, and direct WhatsApp lead triggers.',
      },
      result: {
        ar: 'مضاعفة نسبة الحجوزات والمعاينات وتسهيل إدارة الكتالوج العقاري لمسؤولي المبيعات.',
        en: 'Doubled conversion of casual visitors into scheduled site visits and simplified catalog management for sales agents.',
      },
    },
  },
  {
    id: 'ecommerce-multivendor-store',
    title: {
      ar: 'متجر إلكتروني متكامل وبوابة دفع إلكتروني',
      en: 'E-Commerce Storefront & Payment Gateway',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'متجر تسوق إلكتروني متكامل يشمل سلة مشتريات ديناميكية، حساب الشحن تلقائياً، تكامل بوابات الدفع (Visa, Mastercard, Fawry, InstaPay)، وإدارة المخزون والطلبات.',
      en: 'Modern e-commerce platform equipped with dynamic shopping cart, automated geo-shipping calculator, payment gateway integrations, and order lifecycle management.',
    },
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=1000&auto=format&fit=crop',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Payment Gateway API', 'Supabase Realtime'],
    year: '2024',
    status: {
      ar: 'جاهز للاستخدام',
      en: 'Production Ready',
    },
    metrics: {
      ar: 'إتمام الطلب في 3 خطوات مع بوابات دفع آمنة',
      en: '3-Step Checkout with Instant Webhook Notifications',
    },
    demoUrl: 'https://galary-mg.web.app/',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'تسهيل عملية الشراء وتقليل نسبة التخلي عن سلة التسوق (Cart Abandonment) مع توفير وسائل الدفع المحلية والدولية.',
        en: 'Streamlining checkout friction to minimize cart abandonment while ensuring support for regional cards and local wallets.',
      },
      concept: {
        ar: 'واجهة سريعة وخفيفة تتيح تجربة شراء بلمسة واحدة وحساب تكاليف الشحن تلقائياً.',
        en: 'Ultra-lightweight progressive checkout flow with automatic location detection and instant shipping tariff calculation.',
      },
      design: {
        ar: 'تصميم يركز على جاذبية المنتج ووضوح الأسعار والتقييمات مع شارات الأمان والثقة.',
        en: 'Clean layout emphasizing product visuals, clear pricing tiers, client reviews, and verified payment badges.',
      },
      development: {
        ar: 'ربط واجهات برمجة التطبيقات للبنوك وإرسال إشعارات فورية عبر الواتساب والبريد الإلكتروني للعميل وإدارة المتجر.',
        en: 'Integrated secure bank webhook handlers, SMS/WhatsApp order confirmations, and admin stock sync.',
      },
      result: {
        ar: 'رفع معدل إتمام الطلبات بنسبة 35% وتوفير لوحة تحكم سهلة لمتابعة المخزون والمدفوعات.',
        en: '35% boost in checkout completion rates and effortless real-time inventory tracking for store managers.',
      },
    },
  },
  {
    id: 'qr-restaurant-menu-ordering',
    title: {
      ar: 'نظام قائمة الطعام الذكية QR Menu والطلبات المباشرة',
      en: 'Smart QR Restaurant Menu & Live Order System',
    },
    category: 'web',
    categoryLabel: {
      ar: 'مواقع وأنظمة CRM',
      en: 'Web & CRM Systems',
    },
    shortDescription: {
      ar: 'منظومة تفاعلية للمطاعم والكافيهات تتيح للزبائن تصفح المنيو الرقمي برمز QR، تخصيص الوجبات، والطلب المباشر مع لوحة تحكم فورية للمطبخ والكاشير.',
      en: 'Contactless QR digital menu system for restaurants and cafes with meal customization, live kitchen display system (KDS), and direct cashier order printing.',
    },
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop',
    technologies: ['React', 'JavaScript', 'QR Engine', 'WebSocket / Supabase', 'PWA'],
    year: '2024',
    status: {
      ar: 'مكتمل ونشط',
      en: 'Live in Restaurants',
    },
    metrics: {
      ar: 'تحديث الأسعار والأصناف فورياً بدون إعادة طباعة المنيو',
      en: 'Zero Reprinting Costs + Instant Live Menu Updates',
    },
    demoUrl: 'https://galary-mg.web.app/',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'التخلص من تكاليف إعادة طباعة قوائم الطعام الورقية عند تغيير الأسعار وتوفير تجربة طلب سريعة للزبائن من طاولاتهم.',
        en: 'Eliminating recurring paper menu reprinting expenses and speeding up customer ordering directly at restaurant tables.',
      },
      concept: {
        ar: 'رمز QR فريد لكل طاولة يفتح قائمة طعام ذكية تتيح اختيار الإضافات وإرسال الطلب مباشرة إلى شاشة المطبخ.',
        en: 'Unique per-table QR codes launching dynamic menus with add-on modifiers and direct kitchen receipt transmission.',
      },
      design: {
        ar: 'صور طعام شهية وعالية الوضوح مع تقسيم الأقسام (مقبلات، وجبات رئيسية، مشروبات، حلويات) بسلاسة.',
        en: 'Vibrant food photography styling with categorized tab filters and multi-language dish descriptions.',
      },
      development: {
        ar: 'تطبيق ويب تقدمي (PWA) يعمل بدون تثبيت وبسرعة فائقة حتى على شبكات الهاتف الضعيفة.',
        en: 'Zero-install Progressive Web App engineered to load in under 1 second even on congested restaurant Wi-Fi.',
      },
      result: {
        ar: 'توفير 100% من تكاليف طباعة المنيو وتسريع دورة خدمة الطاولات بنسبة 40%.',
        en: '100% elimination of paper menu print costs and a 40% reduction in table turnaround wait times.',
      },
    },
  },
  {
    id: 'executive-financial-dashboard-uiux',
    title: {
      ar: 'لوحة تحكم إدارية ومالية ذكية UI/UX',
      en: 'Executive Financial & CRM Dashboard UI/UX',
    },
    category: 'uiux',
    categoryLabel: {
      ar: 'واجهات وتجربة UI/UX',
      en: 'UI/UX Design',
    },
    shortDescription: {
      ar: 'تصميم تجربة وواجهة مستخدم متقدمة للوحة إدارة الأعمال والتحليلات المالية، تشمل رسوماً بيانية تفاعلية، إدارة الفواتير، ومتابعة الأرباح والتدفق النقدي.',
      en: 'Comprehensive UI/UX design system for business intelligence dashboards, featuring real-time financial charts, invoice lifecycle trackers, and cashflow analytics.',
    },
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Figma', 'UI/UX Architecture', 'Design System', 'Interactive Prototyping', 'Data Viz'],
    year: '2024',
    status: {
      ar: 'تصميم ونموذج معتمد',
      en: 'Prototype & Design System',
    },
    metrics: {
      ar: 'نظام تصميم موحد + أكثر من 40 شاشة تفاعلية',
      en: 'Atomic Design System + 40+ Interactive Screens',
    },
    behanceUrl: 'https://www.behance.net/mohamedelhon1',
    featured: true,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'تبسيط البيانات المالية والتقارير المعقدة للمدراء التنفيذيين في لوحة معلومات بصرية واحدة سهلة القراءة واتخاذ القرار.',
        en: 'Transforming dense multi-currency financial records into intuitive visual widgets for executive decision-makers.',
      },
      concept: {
        ar: 'تطبيق أسس التصميم الذري (Atomic Design) مع التباين اللوني الدقيق وإبراز مؤشرات الأداء الرئيسية (KPIs) بوضوح.',
        en: 'Employing atomic design tokens, high data-ink ratios, and focused visual telemetry for core KPI metrics.',
      },
      design: {
        ar: 'سمة داكنة فاخرة مريحة للعين مع إتاحة الوضع الفاتح، ورسوم بيانية مبسطة ذات تفاعلات ناعمة.',
        en: 'Ultra-modern eye-safe dark theme with light-mode toggle and subtle micro-interactions on hover.',
      },
      development: {
        ar: 'تجهيز ملفات التصميم بمكونات Figma التفاعلية مع دعم Auto-Layout وجاهزية تامة لتسليم المطورين (Dev Mode).',
        en: 'Fully tokenized Figma components with responsive Auto-Layout constraints ready for frontend implementation.',
      },
      result: {
        ar: 'تسريع وقت استخراج التقارير والقرارات الإدارية وحصول التصميم على إشادة مجتمع المصممين.',
        en: 'Streamlined executive workflow productivity and received outstanding peer feedback in design showcases.',
      },
    },
  },
  {
    id: 'medicare-health-clinic-uiux',
    title: {
      ar: 'تطبيق حجز العيادات والمراكز الطبية UI/UX',
      en: 'MediCare Health Clinic & Patient App UI/UX',
    },
    category: 'uiux',
    categoryLabel: {
      ar: 'واجهات وتجربة UI/UX',
      en: 'UI/UX Design',
    },
    shortDescription: {
      ar: 'تصميم تجربة وواجهة مستخدم لتطبيق ومنصة حجز المواعيد الطبية، يشمل الملف الطبي للمريض، حجز الأطباء حسب التخصص، ونتائج التحاليل والروشتات الإلكترونية.',
      en: 'Complete patient & clinic scheduling UX/UI workflow including doctor profile browsing, digital prescription vault, lab result tracker, and appointment reminders.',
    },
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Figma', 'User Journey Mapping', 'Wireframing', 'Accessibility (WCAG)', 'Micro-animations'],
    year: '2024',
    status: {
      ar: 'مكتمل ومعتمد',
      en: 'Completed UI/UX',
    },
    metrics: {
      ar: 'حجز الموعد الطبي في أقل من 60 ثانية',
      en: 'Sub-60-second Appointment Booking Workflow',
    },
    behanceUrl: 'https://www.behance.net/mohamedelhon1',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'بناء واجهة سهلة وبسيطة تناسب جميع الفئات العمرية لحجز المواعيد الطبية وتلقي الاستشارات دون أي تعقيد.',
        en: 'Designing an accessible healthcare interface usable by elderly patients while maintaining comprehensive clinical data entry.',
      },
      concept: {
        ar: 'رحلة مستخدم مبسطة في خطوات مرقمة مع توفير إشعارات تذكيرية وتأكيد فوري عبر الرسائل والواتساب.',
        en: 'Linear step-by-step booking journey with instant SMS/WhatsApp confirmation hooks and doctor availability slots.',
      },
      design: {
        ar: 'ألوان طبية مريحة (الأزرق الفيروزي والأبيض النقي) وخطوط واضحة تحقق أعلى معايير سهولة الوصول WCAG.',
        en: 'Soothing clinical teal and crisp white palette with high contrast typography passing WCAG AAA standards.',
      },
      development: {
        ar: 'بناء النموذج التفاعلي (Interactive Prototype) لاختبار تجربة المستخدم وقياس زمن إتمام الحجز.',
        en: 'Clickable prototype testing validating patient journey velocity and clinic staff scheduling efficiency.',
      },
      result: {
        ar: 'تقليل نسبة إلغاء المواعيد وتوفير تجربة رقمية إنسانية راقية للمرضى والمراكز الطبية.',
        en: 'Drastic reduction in clinic appointment no-shows and simplified daily queue management.',
      },
    },
  },
  {
    id: 'al-bader-logistics-branding',
    title: {
      ar: 'الهوية البصرية لشركة البدر للخدمات اللوجستية والشحن',
      en: 'Al-Bader Logistics & Freight Brand Identity',
    },
    category: 'branding',
    categoryLabel: {
      ar: 'هويات وشعارات',
      en: 'Branding & Identity',
    },
    shortDescription: {
      ar: 'تصميم هوية بصرية كاملة لشركة نقل ولوجستيات دولية، تشمل الشعار الهندسي، تصميم كسوة أسطول الشاحنات، الزي الموحد، والمطبوعات الإدارية وأوراق التخليص الجمركي.',
      en: 'Comprehensive brand identity for an international freight and logistics enterprise, including dynamic logo mark, fleet vehicle wraps, staff apparel, and customs clearance documents.',
    },
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Adobe Illustrator', 'Photoshop', 'Brand Strategy', 'Fleet Wrap Design', 'Vector Assets'],
    year: '2024',
    status: {
      ar: 'تم التسليم والنشر',
      en: 'Delivered & Published',
    },
    metrics: {
      ar: 'تطبيق موحد للهوية على أكثر من 20 أصلاً بصرياً',
      en: 'Unified Brand Across 20+ Physical & Digital Assets',
    },
    behanceUrl: 'https://www.behance.net/mohamedelhon1',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'صياغة هوية بصرية تعبر عن السرعة، الأمان، والتواجد الإقليمي الواسع لأسطول الشحن والخدمات اللوجستية.',
        en: 'Designing a dynamic visual identity communicating transit velocity, cargo security, and regional supply chain authority.',
      },
      concept: {
        ar: 'دمج سهم الانطلاق وحرف العلامة التجارية في أيقونة هندسية موحية بالحركة المستمرة والالتزام بالمواعيد.',
        en: 'Merging forward momentum vectors with typographic monograms to symbolize punctual freight delivery.',
      },
      design: {
        ar: 'درجات الأزرق الداكن والأزرق الكهربائي والبرتقالي الحركي مع خطوط هندسية قوية.',
        en: 'Corporate navy, electric cyan, and kinetic safety orange palette paired with bold industrial typography.',
      },
      development: {
        ar: 'توليد ملفات فيكتور جاهزة للطباعة على الشاحنات الكبيرة واللوحات الإعلانية ومستندات البوليصة.',
        en: 'Delivered full print-ready production files scaled for heavy vehicle liveries and official manifest stationery.',
      },
      result: {
        ar: 'ظهور احترافي موحد عزز من ثقة العملاء التجاريين وسهل تمييز شاحنات الشركة على الطرق السريعة.',
        en: 'Created an unmistakable highway presence and bolstered enterprise client trust during regional expansion.',
      },
    },
  },
  {
    id: 'golden-bean-coffee-branding',
    title: {
      ar: 'هوية وشعار محمصة وكافيه حبوب الذهب',
      en: 'Golden Bean Roastery & Specialty Coffee Brand',
    },
    category: 'branding',
    categoryLabel: {
      ar: 'هويات وشعارات',
      en: 'Branding & Identity',
    },
    shortDescription: {
      ar: 'ابتكار هوية بصرية فاخرة لمحمصة قهوة مختصة، تشمل الشعار الأيقوني، تصميم أكياس القهوة، الأكواب الورقية، قائمة المشروبات، وتغليف المنتجات الفاخرة.',
      en: 'Artisan brand identity for a specialty coffee roastery, featuring minimalist logo, packaging pouch designs, cups, menu boards, and merchandise labeling.',
    },
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Illustrator', 'Packaging Design', 'Typography', 'Color Psychology', 'Print Mockups'],
    year: '2024',
    status: {
      ar: 'تم الإنتاج والطباعة',
      en: 'Printed & Live',
    },
    metrics: {
      ar: 'تصميم عبوات قهوة صديقة للبيئة بهوية فاخرة',
      en: 'Eco-Friendly Luxury Coffee Packaging Suite',
    },
    behanceUrl: 'https://www.behance.net/mohamedelhon1',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'إبراز جودة حبوب القهوة المختصة وطرق التحميص الفريدة في هوية بصرية تميز المقهى عن المنافسين.',
        en: 'Distinguishing an artisanal roastery in a saturated specialty coffee market through handcrafted visual prestige.',
      },
      concept: {
        ar: 'دمج حبة البن مع درجات الذهب والتراب لخلق علامة تجارية تجمع بين الأصالة والرقي المعاصر.',
        en: 'Harmonizing stylized botanical coffee cherries with warm earthy golds and textured craft paper finishes.',
      },
      design: {
        ar: 'مظهر دافئ جذاب مع خطوط كلاسيكية ورسومات توضيحية لدرجات التحميص ومصدر الحبوب.',
        en: 'Rich espresso tones and foil-stamped gold highlights accompanied by origin flavor profile badge icons.',
      },
      development: {
        ar: 'تجهيز ملفات الطباعة وقوالب التغليف (Dielines) بدقة للمصانع والمطابع المحلية.',
        en: 'Engineered precision industrial dielines for valve pouch printing and compostable cup batches.',
      },
      result: {
        ar: 'إطلاق ناجح للمنتجات مع إقبال كبير على أكياس القهوة وتفاعل مميز على منصات التواصل الاجتماعي.',
        en: 'Accelerated retail coffee bean bag sales and created a highly Instagrammable cafe ambiance.',
      },
    },
  },
  {
    id: 'cinematic-ai-restaurant-commercials',
    title: {
      ar: 'إعلانات مطاعم سينمائية وموشن جرافيك بالذكاء الاصطناعي',
      en: 'Cinematic AI Restaurant Commercials & Dynamic Motion',
    },
    category: 'ai',
    categoryLabel: {
      ar: 'إعلانات وفيديوهات AI',
      en: 'AI Video & Ads',
    },
    shortDescription: {
      ar: 'إنتاج إعلانات فيديو ترويجية ساحرة لسلسلة مطاعم باستخدام تقنيات توليد الفيديو بالذكاء الاصطناعي والموشن جرافيك، مع مؤثرات بصرية وصوتية محفزة للشهية.',
      en: 'Dynamic mouthwatering promotional video ads for restaurant franchises using generative AI cinematography, dynamic typography motion, and sound mastering.',
    },
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Runway Gen-2', 'Midjourney', 'After Effects', 'AI Voice Lab', 'Sound Design'],
    year: '2024',
    status: {
      ar: 'حملات ممولة نشطة',
      en: 'Live Ad Campaigns',
    },
    metrics: {
      ar: 'أكثر من 250 ألف مشاهدة وتفاعل استثنائي',
      en: '250K+ Organic & Paid Views on Meta & TikTok',
    },
    videoUrl: 'https://www.youtube.com/@mohamedelhon',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'إنتاج محتوى فيديو إعلاني سريع ومبهر لافتتاح فروع المطاعم وتنشيط المبيعات دون الحاجة إلى أيام تصوير مكلفة.',
        en: 'Generating hyper-realistic appetizing food commercial reels for seasonal branch launches with ultra-fast turnaround.',
      },
      concept: {
        ar: 'توليد لقطات حركية فائقة الدقة للأطباق مع دخان الشواء وتطاير المكونات في الهواء بتقنيات Slow-Motion.',
        en: 'Synthesizing ultra-slow-motion ingredient explosions and steam effects synced to heavy cinematic bass drops.',
      },
      design: {
        ar: 'توزيع لوني غني بالأحمر والبرتقالي المحفز لشهية المشاهد مع نصوص إعلانية خاطفة للأنظار.',
        en: 'High-chroma food color grading, appetizing lighting textures, and punchy promotional callouts.',
      },
      development: {
        ar: 'المونتاج والإخراج ببرامج الميديا المتقدمة ومزامنة الموسيقى والمؤثرات الصوتية بدقة متناهية.',
        en: 'Multi-layer audio design including sizzle Foley effects, punchy transitions, and bilingual voiceover tracks.',
      },
      result: {
        ar: 'تحقيق أعلى معدل تحويل للطلبات ومضاعفة التفاعل على TikTok وInstagram Reels.',
        en: 'Maximized return on ad spend (ROAS) and drove sustained daily table reservation inquiries.',
      },
    },
  },
  {
    id: 'ai-architectural-spatial-visuals',
    title: {
      ar: 'تصاميم معمارية وديكورات ثلاثية الأبعاد بالذكاء الاصطناعي',
      en: 'AI Architectural & Interior Spatial Visuals',
    },
    category: 'ai',
    categoryLabel: {
      ar: 'إعلانات وفيديوهات AI',
      en: 'AI Video & Ads',
    },
    shortDescription: {
      ar: 'توليد وتطوير مفاهيم معمارية وديكورات داخلية وخارجية بتقنيات الذكاء الاصطناعي التوليدي، مع تحويل المخططات الهندسية إلى مشاهد واقعية فائقة الجمال.',
      en: 'Photorealistic architectural rendering and interior design conceptualization powered by generative AI models, turning 2D floorplans into spatial renderings.',
    },
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Stable Diffusion XL', 'ControlNet', 'Midjourney v6', 'Photoshop AI', 'Prompt Crafting'],
    year: '2024',
    status: {
      ar: 'معارض وتصاميم معتمدة',
      en: 'Delivered Visuals',
    },
    metrics: {
      ar: 'توليد مشاهد واقعية بدقة 4K في دقائق معدودة',
      en: 'Instant 4K Photorealistic Spatial Concepts',
    },
    behanceUrl: 'https://www.behance.net/mohamedelhon1',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'تقليل الوقت المستغرق في الريندر المعماري التقليدي ثلاثي الأبعاد وتقديم خيارات ديكور متعددة للعملاء على الفور.',
        en: 'Overcoming lengthy multi-day 3D rendering cycles to present clients with diverse material and lighting variants in minutes.',
      },
      concept: {
        ar: 'استخدام نماذج الذكاء الاصطناعي مع تقنيات ControlNet للتحكم التام في أبعاد الغرف وزوايا الكاميرا ومصادر الإضاءة.',
        en: 'Deploying architectural ControlNet depth-mapping to preserve exact structural geometry while exploring lighting and textures.',
      },
      design: {
        ar: 'إضاءة طبيعية دافئة مع خامات رخامية وخشبية راقية ومساحات خضراء متناسقة.',
        en: 'Sun-drenched natural lighting schemes, authentic marble and timber tactile finishes, and modern luxury furnishings.',
      },
      development: {
        ar: 'تحسين التفاصيل وزيادة الدقة إلى 4K لتصلح للعروض التقديمية والكتالوجات المطبوعة.',
        en: 'Neural upscaling to ultra-sharp 4K print resolutions suitable for real estate exhibition banners.',
      },
      result: {
        ar: 'مساعدة المطورين والملاك على تصور النتيجة النهائية بسرعة فائقة وحسم قرارات التشطيب.',
        en: 'Empowered property developers to secure pre-construction buyer commitments rapidly.',
      },
    },
  },
  {
    id: 'network-infrastructure-cctv-solutions',
    title: {
      ar: 'أنظمة الشبكات والبنية التحتية وكاميرات المراقبة',
      en: 'Enterprise Network Infrastructure & CCTV Solutions',
    },
    category: 'solutions',
    categoryLabel: {
      ar: 'حلول تقنية واستضافة',
      en: 'Tech Solutions & Hosting',
    },
    shortDescription: {
      ar: 'تخطيط وتنفيذ البنى التحتية لشبكات الحاسب، أنظمة السيرفرات المحلية، كاميرات المراقبة الذكية IP، أنظمة الدش المركزي، وحلول الأمن الإلكتروني للمنشآت.',
      en: 'Comprehensive computer network cabling, local server racks, smart IP surveillance cameras, central satellite distribution, and cybersecurity infrastructure for enterprises.',
    },
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Cisco / MikroTik', 'IP CCTV Cameras', 'Server Racks', 'Network Security', 'Structured Cabling'],
    year: '2024',
    status: {
      ar: 'مشاريع منفذة بنجاح',
      en: 'Deployed & Secured',
    },
    metrics: {
      ar: 'تغطية أمنية واستقرار شبكة بنسبة 99.9%',
      en: '99.9% Network Uptime & Realtime Mobile CCTV Monitoring',
    },
    demoUrl: 'https://galary-mg.web.app/',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'بناء شبكة اتصالات ومراقبة مستقرة ومؤمنة في الشركات والمباني التجارية قادرة على العمل المتواصل دون انقطاع.',
        en: 'Establishing a resilient, zero-failure local network and security monitoring environment for commercial facilities.',
      },
      concept: {
        ar: 'تصميم هيكل شبكة متقدم مع عزل حركة البيانات (VLANs)، ومراقبة الكاميرات عن بعد عبر الهواتف الذكية مع تخزين سحابي آمن.',
        en: 'Segmented VLAN network architecture, UPS power backup integration, and encrypted remote NVR mobile viewing.',
      },
      design: {
        ar: 'تنظيم وتنسيق دواليب السيرفرات (Server Racks) وترقيم الكابلات وفق المعايير القياسية العالمية.',
        en: 'Structured cable management, labeled patch panels, and optimal camera placement geometry eliminating blind spots.',
      },
      development: {
        ar: 'برمجة أجهزة الراوتر والجدران النارية (Firewalls)، وضبط إعدادات التسجيل عند الحركة وتنبيهات الأمان.',
        en: 'Custom MikroTik routing, firewall rule enforcement, motion-triggered alerts, and redundant RAID NVR storage.',
      },
      result: {
        ar: 'حماية كاملة للمنشآت واستقرار فائق في سرعة نقل البيانات مع دعم فني مستمر.',
        en: 'Guaranteed 24/7 facility surveillance visibility and lightning-fast internal network file sharing.',
      },
    },
  },
  {
    id: 'cloud-hosting-vps-server-management',
    title: {
      ar: 'خدمات استضافة المواقع وسيرفرات VPS السحابية',
      en: 'High-Performance Web Hosting & Cloud VPS Management',
    },
    category: 'solutions',
    categoryLabel: {
      ar: 'حلول تقنية واستضافة',
      en: 'Tech Solutions & Hosting',
    },
    shortDescription: {
      ar: 'إدارة وتأمين استضافات المواقع السحابية، سيرفرات VPS، شهادات الأمان SSL، خوادم البريد الإلكتروني الرسمي، والنسخ الاحتياطي التلقائي مع حماية ضد هجمات DDoS.',
      en: 'Managed enterprise cloud web hosting, VPS server configuration, free SSL certificates, anti-spam corporate email servers, automated daily backups, and DDoS mitigation.',
    },
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=1000&auto=format&fit=crop',
    technologies: ['Linux / Ubuntu', 'cPanel / CloudPanel', 'Nginx / Apache', 'SSL Encryption', 'DNS & Cloudflare'],
    year: '2024',
    status: {
      ar: 'خدمات نشطة ومدارة',
      en: 'Active & Managed',
    },
    metrics: {
      ar: 'سرعة تحميل فائقة وتوفر بنسبة 99.99%',
      en: '99.99% Server Uptime & High-Speed NVMe Storage',
    },
    demoUrl: 'https://galary-mg.web.app/',
    featured: false,
    published: true,
    caseStudy: {
      challenge: {
        ar: 'معاناة المواقع والشركات من بطء السيرفرات المشتركة وتوقف الخدمة المتكرر ومشاكل وصول البريد الإلكتروني إلى صندوق الوارد.',
        en: 'Businesses experiencing slow load times on shared hosting, frequent downtime, and unreliable email deliverability.',
      },
      concept: {
        ar: 'توفير بنية سحابية مستقلة بأقراص NVMe فائقة السرعة مع شبكة توصيل المحتوى Cloudflare CDN وإعدادات البريد الآمنة.',
        en: 'Deploying high-frequency NVMe cloud VPS instances paired with Cloudflare CDN edge caching and authentic SPF/DKIM email records.',
      },
      design: {
        ar: 'لوحة إدارة مبسطة لمتابعة استهلاك الموارد (المعالج، الذاكرة، التخزين) مع تقارير أداء دورية.',
        en: 'Clean telemetry dashboard for tracking CPU, RAM, and bandwidth metrics with automated alerts.',
      },
      development: {
        ar: 'ضبط خوادم الويب Nginx للتخزين المؤقت، تفعيل بروتوكول HTTP/3، والنسخ الاحتياطي السحابي اليومي.',
        en: 'Tuned Nginx FastCGI microcaching, HTTP/3 protocol activation, and automated off-site encrypted snapshots.',
      },
      result: {
        ar: 'تسريع تحميل المواقع بأكثر من 3 أضعاف وضمان وصول 100% من الرسائل الرسمية لصندوق الوارد.',
        en: 'Achieved 3x faster website page-loads and guaranteed 100% business inbox deliverability.',
      },
    },
  },
];


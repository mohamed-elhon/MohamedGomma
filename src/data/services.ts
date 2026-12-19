import { Service } from '../types';

export const servicesData: Service[] = [
  {
    id: 'web-crm-development',
    number: '01',
    title: {
      ar: 'تصميم وتطوير مواقع الويب وأنظمة CRM',
      en: 'Modern Web Development & Enterprise CRM Systems',
    },
    tagline: {
      ar: 'مواقع تعريفية فاخرة وأنظمة سحابية متكاملة لإدارة الشركات',
      en: 'Bespoke corporate platforms & end-to-end cloud CRM solutions',
    },
    description: {
      ar: 'برمجة مواقع شركات تفاعلية وأنظمة إدارة علاقات العملاء (CRM) مخصصة تشمل متابعة المهام، إدارة الفواتير، أرشفة المستندات المشفرة، توليد ومسح رموز QR، ودعم اللغات المتعددة مع لوحات تحكم سريعة وآمنة.',
      en: 'Building high-converting corporate web portals and custom CRM platforms featuring task workflows, invoicing, encrypted document vaults, instant camera QR scanning/generation, and multi-lingual architecture.',
    },
    capabilities: {
      ar: [
        'برمجة الواجهات الحديثة والتجاوب الكامل مع كافة الشاشات والأجهزة',
        'بناء أنظمة CRM مخصصة لإدارة العملاء والموظفين والمستندات',
        'توليد رموز QR Code ديناميكية والتحقق منها عبر الكاميرا',
        'تأمين قواعد البيانات وحمايتها من الاختراق والنسخ السحابي اليومي',
        'تحقيق أعلى مؤشرات السرعة في محركات البحث Core Web Vitals وSEO'
      ],
      en: [
        'Modern responsive UI architecture across mobile, tablet, and desktop',
        'Custom CRM suites for client lifecycle, staff tasking, and paperwork',
        'Dynamic QR code generation engine and in-browser camera verification',
        'Enterprise database security, role-based access, and automated cloud sync',
        'Top-tier Core Web Vitals optimization and international SEO compliance'
      ],
    },
    deliverables: {
      ar: [
        'موقع ونظام ويب كامل ومبرمج بأعلى معايير الأمان',
        'لوحة تحكم إدارية شاملة مع تقارير وإحصائيات مباشرة',
        'كود مصدري منظم وموثق مع تدريب كامل على الإدارة'
      ],
      en: [
        'Production-grade, hardened full-stack web application',
        'Comprehensive admin control dashboard with live analytics',
        'Documented source repository with administrator onboarding'
      ],
    },
    pricing: {
      availablePlans: ['monthly', 'once', 'annual'],
      primaryPlan: 'monthly',
      monthly: 1500,
      once: 8500,
      annual: 14000,
      currency: 'EGP',
      monthlyDuration: { ar: 'تجديد شهري مرن (30 يوماً)', en: 'Flexible monthly plan (30 days)' },
      onceDuration: { ar: 'تسليم متكامل خلال 14 - 21 يوم عمل', en: 'Delivered in 14-21 business days' },
      annualDuration: { ar: 'اشتراك سنوي كامل (12 شهراً)', en: 'Full 12-month annual subscription' },
    },
    iconName: 'Code2',
  },
  {
    id: 'ui-ux-design',
    number: '02',
    title: {
      ar: 'تصميم واجهات وتجربة المستخدم UI/UX',
      en: 'UI/UX Interface & Interactive Experience Design',
    },
    tagline: {
      ar: 'تجارب تفاعلية تجعل العمليات المعقدة بسيطة وبديهية للمستخدم',
      en: 'Human-centered interfaces turning complex workflows into intuitive journeys',
    },
    description: {
      ar: 'دراسة سلوك المستخدم وبناء النماذج التفاعلية التوجيهية (Wireframes & Prototypes) وتصميم أنظمة الواجهات (Design Systems) لمنصات الويب وتطبيقات الهواتف مع تطبيق أعلى معايير سهولة الوصول والتباين البصري.',
      en: 'Conducting user research, architecting intuitive flowcharts, wireframing, and delivering atomic Figma design systems for web and mobile platforms adhering to strict WCAG accessibility guidelines.',
    },
    capabilities: {
      ar: [
        'رسم الخرائط الهيكلية وتدفق رحلة المستخدم (User Journey Mapping)',
        'بناء النماذج الأولية التفاعلية القابلة للنقر (Interactive Prototypes)',
        'تصميم مكتبات المكونات الموحدة (Design Systems & UI Kits)',
        'مراعاة معايير سهولة الوصول وحماية العين بالوضع الداكن والفاتح',
        'تسليم ملفات التصميم الجاهزة للبرمجة مع المتغيرات (Dev Mode Specs)'
      ],
      en: [
        'User journey mapping and information architecture planning',
        'High-fidelity clickable Figma prototypes and motion choreography',
        'Comprehensive atomic design systems and reusable tokenized components',
        'Contrast-certified dark and light themes passing WCAG standards',
        'Pixel-perfect developer handoff with Auto-Layout and design tokens'
      ],
    },
    deliverables: {
      ar: [
        'ملف Figma تفاعلي كامل ومقسم للشاشات',
        'دليل النمط البصري ومكتبة المكونات والألوان والخطوط',
        'مواصفات الحركة وتوجيهات تجربة الاستخدام'
      ],
      en: [
        'Complete interactive Figma design file and screen inventory',
        'Design system library with color scales, tokens, and typography',
        'Micro-interaction guidelines and developer implementation specs'
      ],
    },
    pricing: {
      availablePlans: ['once', 'monthly'],
      primaryPlan: 'once',
      once: 5500,
      monthly: 1200,
      annual: null,
      currency: 'EGP',
      onceDuration: { ar: 'تسليم متكامل خلال 7 - 10 أيام عمل', en: 'Delivered in 7-10 business days' },
      monthlyDuration: { ar: 'اشتراك شهري لتحديث وتطوير الواجهات', en: 'Monthly UI/UX design retainer' },
    },
    iconName: 'Smartphone',
  },
  {
    id: 'brand-identity-design',
    number: '03',
    title: {
      ar: 'تصميم الهويات البصرية والشعارات المتكاملة',
      en: 'Brand Identity & Corporate Logo Design',
    },
    tagline: {
      ar: 'هويات مميزة تعكس احترافية شركتك وتترك انطباعاً دائماً',
      en: 'Distinctive visual identities built to establish lasting market authority',
    },
    description: {
      ar: 'ابتكار الشعارات الهندسية والأدلة البصرية الكاملة (Brand Manual)، وتصميم بروفايل الشركات التعريفي الفاخر، الكروت الشخصية، الأوراق الرسمية، كسوة السيارات والزي الموحد، والمطبوعات الإعلانية بجودة فيكتور فائقة.',
      en: 'Crafting memorable vector logos, comprehensive corporate brand manuals, luxury company profiles, business cards, official stationery, vehicle fleet wraps, and marketing collateral.',
    },
    capabilities: {
      ar: [
        'تصميم شعارات فريدة قابلة للتكبير اللانهائي بصيغ الفيكتور (Vector)',
        'تصميم بروفايل الشركة الفاخر (Company Profile) بصيغة PDF تفاعلية',
        'تصميم المطبوعات الرسمية (الأوراق، الأظرف، الكروت، الفواتير)',
        'تصميم هوية أسطول الشاحنات والسيارات والزي الموحد للموظفين',
        'إعداد الدليل الإرشادي لاستخدام العلامة التجارية والألوان والخطوط'
      ],
      en: [
        'Infinitely scalable precision vector logo marks (AI, EPS, SVG)',
        'Interactive digital and print-ready executive company profile PDF',
        'Complete corporate stationery (letterheads, envelopes, cards, invoices)',
        'Fleet vehicle livery design, staff apparel, and physical signage',
        'Comprehensive brand guideline manual covering margins and color codes'
      ],
    },
    deliverables: {
      ar: [
        'حزمة ملفات الشعار بجميع الصيغ والألوان والخلفيات (Vector & Raster)',
        'بروفايل الشركة التعريفي الجاهز للطباعة والنشر الإلكتروني',
        'كتيب الهوية البصرية (Brand Guidelines Manual)'
      ],
      en: [
        'Master vector and raster logo packages (CMYK for print, RGB for web)',
        'High-resolution PDF company profile with interactive navigation',
        'Complete brand identity handbook for future media consistency'
      ],
    },
    pricing: {
      availablePlans: ['once'],
      primaryPlan: 'once',
      once: 4000,
      monthly: null,
      annual: null,
      currency: 'EGP',
      onceDuration: { ar: 'تسليم كامل ونهائي خلال 5 - 7 أيام عمل (مرة واحدة)', en: 'Turnkey delivery in 5-7 business days (One-Time)' },
      billingNote: { ar: 'دفع لمرة واحدة وتسليم نهائي - لا يتطلب أي اشتراك دوري', en: 'One-time payment and final delivery - No recurring fees' },
    },
    iconName: 'Palette',
  },
  {
    id: 'ai-video-motion-production',
    number: '04',
    title: {
      ar: 'إنتاج الإعلانات وفيديوهات الذكاء الاصطناعي والموشن',
      en: 'AI Commercials & Motion Video Production',
    },
    tagline: {
      ar: 'إعلانات مرئية سينمائية وسريعة تحفز الشراء وتجذب الملايين',
      en: 'High-converting cinematic video ads engineered with generative AI workflows',
    },
    description: {
      ar: 'إنتاج إعلانات فيديو ترويجية ساحرة للمطاعم والشركات والمنتجات باستخدام أحدث أدوات توليد المشاهد بالذكاء الاصطناعي، المونتاج السينمائي، التعليق الصوتي الذكي، والمؤثرات الصوتية والموشن جرافيك بجودة 4K.',
      en: 'Producing high-impact promotional video commercials and viral reels using advanced generative AI scene synthesis, precision timeline editing, neural voiceovers, sound design, and motion graphics in 4K resolution.',
    },
    capabilities: {
      ar: [
        'توليد المشاهد واللقطات السينمائية الخيالية بالذكاء الاصطناعي (Midjourney / Runway)',
        'مونتاج احترافي متزامن مع الإيقاع الصوتي والموسيقي والمؤثرات Foley',
        'التعليق الصوتي الاحترافي فائق الدقة بعدة لهجات ولغات',
        'تصميم النصوص المتحركة الجذابة (Kinetic Typography) والموشن جرافيك',
        'تنسيق الفيديوهات لجميع المنصات (Reels 9:16, YouTube 16:9, Posts 1:1)'
      ],
      en: [
        'Photorealistic scene and food visual synthesis using generative AI pipelines',
        'Precision multi-track timeline editing with beat synchronization and SFX',
        'Hyper-realistic AI voiceover generation across regional accents and languages',
        'Dynamic kinetic typography, brand badge animations, and motion effects',
        'Optimized aspect ratio exports for Instagram Reels, TikTok, and YouTube'
      ],
    },
    deliverables: {
      ar: [
        'ملفات الفيديو النهائية بدقة 4K / Full HD جاهزة للإطلاق الإعلاني',
        'نسخ بأبعاد متعددة تناسب الستوري والريلز واليوتيوب',
        'ملفات الصوت والموسيقى المرخصة تجارياً'
      ],
      en: [
        'Master 4K / Full HD video ad renders optimized for social platforms',
        'Multi-format campaign package (Vertical 9:16, Horizontal 16:9, Square 1:1)',
        'Full commercial usage rights for audio, voice, and visual assets'
      ],
    },
    pricing: {
      availablePlans: ['once', 'monthly'],
      primaryPlan: 'once',
      once: 3500,
      monthly: 1200,
      annual: 9500,
      currency: 'EGP',
      onceDuration: { ar: 'إنتاج إعلان كامل جاهز خلال 3 - 5 أيام', en: 'Full ad production ready in 3-5 days' },
      monthlyDuration: { ar: 'باقة صناعة محتوى فيديو دورية (شهرياً)', en: 'Monthly recurring video content pack' },
    },
    iconName: 'Sparkles',
  },
  {
    id: 'cloud-hosting-vps-management',
    number: '05',
    title: {
      ar: 'إدارة الخوادم السحابية والاستضافة الآمنة VPS',
      en: 'Cloud Web Hosting, VPS & Server Management',
    },
    tagline: {
      ar: 'أداء فائق السرعة، استقرار بنسبة 99.99%، وحماية متقدمة ضد الهجمات',
      en: 'High-speed NVMe cloud hosting, 99.99% uptime SLA, and robust DDoS mitigation',
    },
    description: {
      ar: 'توفير وإدارة استضافات المواقع السحابية، سيرفرات VPS، شهادات الأمان SSL المجانية، خوادم البريد الإلكتروني الرسمي، شبكات توزيع المحتوى Cloudflare CDN، والنسخ الاحتياطي التلقائي المشفر.',
      en: 'End-to-end management of high-frequency cloud hosting, VPS instances, free SSL certificates, anti-spam corporate email servers, Cloudflare CDN edge caching, and automated encrypted snapshots.',
    },
    capabilities: {
      ar: [
        'إعداد خوادم Linux / Ubuntu وإدارات cPanel وCloudPanel',
        'تفعيل شهادات الأمان SSL وتشفير حركة البيانات بالكامل',
        'ضبط خوادم البريد الإلكتروني الرسمي (SPF, DKIM, DMARC) لضمان وصول الرسائل للـ Inbox',
        'تسريع المواقع عبر شبكة Cloudflare CDN والتخزين المؤقت Nginx Microcaching',
        'جدولة النسخ الاحتياطي السحابي التلقائي اليومي والأسبوعي'
      ],
      en: [
        'Linux/Ubuntu server provisioning with cPanel or lightweight CloudPanel',
        'Automatic SSL issuance and HTTP/3 end-to-end encryption protocols',
        'Enterprise business email configuration guaranteeing 100% inbox delivery',
        'Cloudflare CDN edge caching and Nginx FastCGI acceleration',
        'Automated off-site encrypted backups and real-time uptime monitoring'
      ],
    },
    deliverables: {
      ar: [
        'بيئة استضافة سحابية مهيأة ومؤمنة بالكامل',
        'بيانات الوصول للخوادم ولوحات التحكم والبريد الإلكتروني',
        'تقارير دورية عن أمان وسرعة السيرفر واستقرار الخدمة'
      ],
      en: [
        'Fully configured, hardened cloud hosting environment',
        'Access credentials, cPanel/server access, and business mail accounts',
        'Regular performance audits and server health monitoring logs'
      ],
    },
    pricing: {
      availablePlans: ['monthly', 'annual'],
      primaryPlan: 'annual',
      monthly: 450,
      annual: 4200,
      once: 1800,
      currency: 'EGP',
      monthlyDuration: { ar: 'استضافة ودعم سحابي (تجديد شهري)', en: 'Cloud hosting & support (Monthly renewal)' },
      annualDuration: { ar: 'اشتراك سنوي مع دعم مستمر ودومين مجاناً', en: 'Annual subscription + free domain & SSL' },
      onceDuration: { ar: 'إعداد وتهيئة السيرفر لمرة واحدة', en: 'One-time server setup & configuration' },
    },
    iconName: 'Server',
  },
  {
    id: 'networks-cctv-infrastructure',
    number: '06',
    title: {
      ar: 'أنظمة الشبكات والبنية التحتية وكاميرات المراقبة IP',
      en: 'Enterprise IT Networks & CCTV Security Systems',
    },
    tagline: {
      ar: 'بنية تحتية سلكية ولاسلكية مستقرة وأنظمة مراقبة ذكية على مدار الساعة',
      en: 'Resilient structured cabling, managed networking, and 24/7 smart IP surveillance',
    },
    description: {
      ar: 'تخطيط وتنفيذ تمديدات شبكات الحاسب السلكية واللاسلكية، تنظيم دواليب السيرفرات (Server Racks)، تركيب وبرمجة كاميرات المراقبة الذكية IP مع إمكانية المراقبة عن بعد عبر الهواتف، وأنظمة السنترال والدش المركزي.',
      en: 'Designing and deploying enterprise structured network cabling, server rack management, smart IP CCTV surveillance cameras with remote mobile monitoring, central PBX intercoms, and central satellite distribution.',
    },
    capabilities: {
      ar: [
        'تمديد وتأريض كابلات الشبكات المنظمة وتوصيل Patch Panels',
        'برمجة أجهزة التوجيه والراوترات الاحترافية (Cisco / MikroTik) وتقسيم VLANs',
        'تركيب وبرمجة كاميرات المراقبة IP وأجهزة NVR مع التسجيل عند الحركة',
        'ربط الكاميرات بتطبيقات الهواتف الذكية للمشاهدة المباشرة من أي مكان',
        'تنفيذ وصيانة أنظمة الدش المركزي والسنترالات الداخلية للمباني والشركات'
      ],
      en: [
        'Structured CAT6/CAT7 network cabling, labeling, and rack patching',
        'MikroTik and Cisco managed router configuration with VLAN traffic isolation',
        'IP CCTV installation, NVR setup, motion-detection alerts, and night vision',
        'Encrypted remote live video streaming directly on iOS and Android phones',
        'Central TV satellite distribution and corporate intercom telecommunication'
      ],
    },
    deliverables: {
      ar: [
        'شبكة اتصالات ومراقبة متكاملة ومختبرة بأحدث أجهزة الفحص',
        'تطبيق الهاتف للمراقبة المباشرة مع صلاحيات المستخدمين',
        'مخطط هندسي وتوثيق شامل لتوزيع الكابلات والكاميرات'
      ],
      en: [
        'Turnkey, certified network and surveillance deployment',
        'Configured mobile viewing applications with role-based access',
        'Comprehensive infrastructure blueprint and camera positioning map'
      ],
    },
    pricing: {
      availablePlans: ['once', 'annual'],
      primaryPlan: 'once',
      once: 4500,
      annual: 5500,
      monthly: 600,
      currency: 'EGP',
      onceDuration: { ar: 'توريد وتركيب وبرمجة لمرة واحدة', en: 'One-time supply, setup & programming' },
      annualDuration: { ar: 'عقد صيانة ودعم دوري سنوي شامل', en: 'Annual full maintenance contract' },
    },
    iconName: 'Network',
  },
  {
    id: 'ecommerce-qr-menu-solutions',
    number: '07',
    title: {
      ar: 'المتاجر الإلكترونية وأنظمة الدفع والـ QR Menu',
      en: 'E-Commerce Storefronts, Payment Gateways & QR Menus',
    },
    tagline: {
      ar: 'حلول بيع وطلب رقمية متكاملة تزيد من مبيعاتك وأرباحك',
      en: 'Streamlined online commerce and contactless table ordering systems',
    },
    description: {
      ar: 'بناء متاجر إلكترونية متكاملة مع سلة مشتريات ذكية، تكامل بوابات الدفع الإلكتروني (فيزا، ماستركارد، فوري، إنستاباي)، وتطوير قوائم الطعام الذكية QR Menu للمطاعم والكافيهات مع نظام إرسال الطلبات المباشر للمطبخ.',
      en: 'Developing end-to-end e-commerce stores with dynamic shopping carts, regional payment gateways (Cards, Fawry, InstaPay), and contactless QR restaurant menus with live kitchen receipt routing.',
    },
    capabilities: {
      ar: [
        'تصميم متجر إلكتروني جذاب مع حساب الشحن وتتبع الطلبات تلقائياً',
        'ربط وتفعيل بوابات الدفع الإلكتروني الآمنة مع إشعارات Webhooks فورية',
        'إنشاء قوائم طعام تفاعلية QR Menu بدون أي تكاليف لإعادة الطباعة',
        'لوحة إدارة مبسطة لتعديل الأصناف والأسعار والعروض فورياً',
        'إرسال إشعارات الطلبات المباشرة للعميل والإدارة عبر الواتساب'
      ],
      en: [
        'Conversion-optimized e-commerce storefront with automated shipping calculator',
        'Seamless regional payment gateway integration with instant transaction webhooks',
        'Zero-print dynamic QR menus with item modifier options and instant pricing updates',
        'Intuitive merchant dashboard for real-time inventory and sales tracking',
        'Direct WhatsApp and SMS automated order notification triggers'
      ],
    },
    deliverables: {
      ar: [
        'متجر إلكتروني أو قائمة طعام QR جاهزة لاستقبال الطلبات والمدفوعات',
        'رموز QR عالية الدقة جاهزة للطباعة على الطاولات والستاندات',
        'لوحة تحكم كاملة مع دليل إدارة المنتجات والطلبات'
      ],
      en: [
        'Live e-commerce or QR menu platform ready to accept customer orders',
        'High-resolution print-ready QR codes tailored for table stands and coasters',
        'Merchant management dashboard with inventory and orders handbook'
      ],
    },
    pricing: {
      availablePlans: ['once', 'monthly', 'annual'],
      primaryPlan: 'monthly',
      monthly: 1400,
      once: 8000,
      annual: 13000,
      currency: 'EGP',
      monthlyDuration: { ar: 'اشتراك شهري مرن للدعم والاستضافة', en: 'Monthly hosting & platform support' },
      onceDuration: { ar: 'تسليم وبرمجة المتجر/المنيو خلال 7 - 14 يوم', en: 'Store/QR menu setup in 7-14 days' },
      annualDuration: { ar: 'اشتراك سنوي شامل الدعم والتطوير', en: 'Annual plan with complete maintenance' },
    },
    iconName: 'ShoppingBag',
  },
  {
    id: 'technical-diagnostics-electronics',
    number: '08',
    title: {
      ar: 'الدعم الفني الشامل والحلول الإلكترونية وصيانة العتاد',
      en: 'Technical Diagnostics & Electronics Maintenance',
    },
    tagline: {
      ar: 'تشخيص دقيق، صيانة وقائية، وحلول عتادية متقدمة للأجهزة والأنظمة',
      en: 'Expert hardware troubleshooting, system restoration, and electronics servicing',
    },
    description: {
      ar: 'تشخيص وحل الأعطال البرمجية والعتادية المعقدة لأجهزة الكمبيوتر والمحمول، إعداد وصيانة بيئات العمل السيرفرية، حماية واستعادة البيانات المفقودة، وفحص المكونات الإلكترونية الدقيقة لضمان استمرارية العمل بدون انقطاع.',
      en: 'Diagnosing and repairing intricate hardware and software faults, enterprise workstation setup, data recovery, and electronic component-level repairs to keep your operations running seamlessly.',
    },
    capabilities: {
      ar: [
        'تشخيص وحل مشاكل أنظمة التشغيل والبرمجيات المعقدة',
        'صيانة اللوحات الإلكترونية وتغيير القطع التالفة بدقة عالية',
        'استعادة الملفات والبيانات المفقودة من وحدات التخزين التالفة',
        'إعداد بيئات العمل الرقمية وتهيئة أجهزة الشركات بأحدث البرامج',
        'استشارات تقنية دقيقة لاختيار العتاد والأجهزة الأنسب لطبيعة عملك'
      ],
      en: [
        'In-depth software and OS corruption diagnosis and restoration',
        'Micro-soldering and circuit board hardware repairs',
        'Emergency data recovery from compromised storage drives',
        'Corporate workstation setup, security hardening, and essential software deployment',
        'Professional IT procurement consulting to select optimal hardware specs'
      ],
    },
    deliverables: {
      ar: [
        'تقرير تشخيصي دقيق لحالة الجهاز أو النظام والقطع المستبدلة',
        'إصلاح جذري للعطل مع فترة ضمان للاطمئنان',
        'توصيات وإرشادات وقائية لتفادي تكرار المشكلات الفنية'
      ],
      en: [
        'Detailed diagnostic report outlining system health and repair history',
        'Certified repair with warranty on replaced components',
        'Preventative maintenance checklist to prevent recurring IT bottlenecks'
      ],
    },
    pricing: {
      availablePlans: ['once', 'monthly'],
      primaryPlan: 'once',
      once: 2500,
      monthly: 550,
      annual: 4500,
      currency: 'EGP',
      onceDuration: { ar: 'تشخيص وصيانة فورية للعتاد (مرة واحدة)', en: 'On-demand hardware repair (One-time)' },
      monthlyDuration: { ar: 'عقد دعم فني وصيانة دورية شهري للشركات', en: 'Monthly IT support retainer for businesses' },
    },
    iconName: 'Cpu',
  },
  {
    id: 'digital-transformation-automation',
    number: '09',
    title: {
      ar: 'حلول الأرشفة الرقمية والتحول الرقمي وأتمتة الأعمال',
      en: 'Business Automation & Digital Transformation Solutions',
    },
    tagline: {
      ar: 'تحويل المعاملات الورقية إلى منظومات رقمية ذكية توفر الوقت والمال',
      en: 'Eliminating paper bottlenecks through intelligent automated digital workflows',
    },
    description: {
      ar: 'مساعدة الشركات والمؤسسات على رقمنة مستنداتها وسجلاتها التاريخية، بناء نماذج إدخال البيانات الذكية، أتمتة إرسال التقارير والإشعارات، وتوفير حلول مخصصة ترفع من كفاءة العمل وتقلل الأخطاء البشرية.',
      en: 'Empowering enterprises to digitize physical archives, deploy smart data capture forms, automate cross-platform reporting, and build custom workflow pipelines that save time and reduce errors.',
    },
    capabilities: {
      ar: [
        'رقمنة وأرشفة المستندات والوثائق الورقية مع إمكانية البحث الفوري',
        'أتمتة المهام الروتينية وإرسال الإشعارات والتذكيرات تلقائياً',
        'بناء نماذج إلكترونية ذكية لاستقبال وتدقيق البيانات من العملاء',
        'ربط الأنظمة المختلفة وتوحيد مصادر البيانات في قاعدة واحدة',
        'تقديم استشارات تقنية متخصصة لتطوير بيئة العمل الرقمية'
      ],
      en: [
        'Secure document scanning, indexing, and instantaneous digital search archives',
        'Automated recurring workflow triggers and scheduled reporting notifications',
        'Custom interactive intake forms with validation and cloud dispatch',
        'Cross-platform system synchronization and unified data warehousing',
        'Strategic consulting for institutional digital transformation roadmaps'
      ],
    },
    deliverables: {
      ar: [
        'نظام أرشفة أو أتمتة رقمي متكامل يلائم متطلبات المؤسسة',
        'أدلة استخدام مصورة وتدريب كامل لفريق العمل',
        'دعم فني مستمر وتحديثات دورية للنظام'
      ],
      en: [
        'Turnkey workflow automation and cloud archiving system',
        'Illustrated staff user manuals and team operational training',
        'Ongoing technical support and periodic capability enhancements'
      ],
    },
    pricing: {
      availablePlans: ['once', 'monthly', 'annual'],
      primaryPlan: 'once',
      once: 12000,
      monthly: 2000,
      annual: 18000,
      currency: 'EGP',
      onceDuration: { ar: 'تنفيذ وبناء النظام بالكامل وتدريب الفريق', en: 'Full turnkey system deployment & team training' },
      monthlyDuration: { ar: 'اشتراك شهري للدعم والتحديثات', en: 'Monthly support and continuous upgrades' },
      annualDuration: { ar: 'اشتراك سنوي شامل الاستضافة والدعم المستمر', en: 'Annual plan including cloud maintenance & support' },
    },
    iconName: 'Layers',
  },
];


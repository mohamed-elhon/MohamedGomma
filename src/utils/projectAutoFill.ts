import { Project } from '../types';

export interface ProjectAutoFillInput {
  titleAr: string;
  titleEn?: string;
  categorySlug: string;
  categoryLabelAr?: string;
  categoryLabelEn?: string;
  specialization?: string;
  clientName?: string;
}

export interface ProjectAutoFillResult {
  titleEn: string;
  shortDescription: { ar: string; en: string };
  technologies: string[];
  status: { ar: string; en: string };
  metrics: { ar: string; en: string };
  caseStudy: Project['caseStudy'];
}

export interface SpecializationPreset {
  id: string;
  labelAr: string;
  labelEn: string;
  categoryHint?: string;
}

export const SPECIALIZATION_PRESETS: SpecializationPreset[] = [
  { id: 'ecommerce', labelAr: 'متجر إلكتروني', labelEn: 'E-Commerce Store', categoryHint: 'web' },
  { id: 'crm', labelAr: 'نظام CRM وإدارة أعمال', labelEn: 'CRM & Management System', categoryHint: 'web' },
  { id: 'corporate', labelAr: 'موقع شركة تعريفي', labelEn: 'Corporate Website', categoryHint: 'web' },
  { id: 'mobile', labelAr: 'تطبيق موبايل', labelEn: 'Mobile App', categoryHint: 'web' },
  { id: 'desktop', labelAr: 'برنامج سطح مكتب', labelEn: 'Desktop Application', categoryHint: 'solutions' },
  { id: 'education', labelAr: 'منصة تعليمية / أكاديمية', labelEn: 'E-Learning Platform', categoryHint: 'web' },
  { id: 'medical', labelAr: 'عيادة / مركز طبي', labelEn: 'Medical & Clinic Portal', categoryHint: 'web' },
  { id: 'realestate', labelAr: 'عقارات ومقاولات', labelEn: 'Real Estate & Construction', categoryHint: 'web' },
  { id: 'tourism', labelAr: 'سياحة وحجوزات', labelEn: 'Tourism & Booking', categoryHint: 'web' },
  { id: 'restaurant', labelAr: 'مطعم / كافيه ومنيو رقمي', labelEn: 'Restaurant & Ordering', categoryHint: 'web' },
  { id: 'uiux', labelAr: 'تصميم واجهات UI/UX', labelEn: 'UI/UX Product Design', categoryHint: 'uiux' },
  { id: 'branding', labelAr: 'هوية بصرية وشعارات', labelEn: 'Brand Identity & Visuals', categoryHint: 'branding' },
  { id: 'ai', labelAr: 'إنتاج فيديو وإعلان AI', labelEn: 'AI Video & Commercial', categoryHint: 'ai' },
  { id: 'solutions', labelAr: 'استضافة وسيرفرات وحلول تقنية', labelEn: 'Cloud Hosting & Tech Solutions', categoryHint: 'solutions' },
];

type DomainKey =
  | 'ecommerce'
  | 'crm'
  | 'mobile'
  | 'desktop'
  | 'education'
  | 'medical'
  | 'realestate'
  | 'tourism'
  | 'restaurant'
  | 'uiux'
  | 'branding'
  | 'ai'
  | 'solutions'
  | 'corporate';

interface DomainTemplate {
  enSuffix: string;
  specAr: string;
  specEn: string;
  technologies: string[];
  status: { ar: string; en: string };
  metrics: { ar: string; en: string };
  shortDescriptionAr: (name: string, clientPart: string) => string;
  shortDescriptionEn: (name: string, clientPart: string) => string;
  challengeAr: (name: string, clientPart: string) => string;
  challengeEn: (name: string, clientPart: string) => string;
  conceptAr: (name: string) => string;
  conceptEn: (name: string) => string;
  designAr: (name: string) => string;
  designEn: (name: string) => string;
  developmentAr: (name: string) => string;
  developmentEn: (name: string) => string;
  resultAr: (name: string) => string;
  resultEn: (name: string) => string;
}

const DOMAIN_TEMPLATES: Record<DomainKey, DomainTemplate> = {
  ecommerce: {
    enSuffix: 'E-Commerce Platform',
    specAr: 'التجارة الإلكترونية والبيع أونلاين',
    specEn: 'e-commerce and online retail',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Payment Gateway', 'SEO'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active in Production' },
    metrics: { ar: 'زيادة سرعة إتمام الطلب بنسبة 65%', en: '65% faster checkout conversion flow' },
    shortDescriptionAr: (n, c) =>
      `متجر إلكتروني متكامل لمشروع ${n}${c} يوفر تصفحاً سريعاً للمنتجات، سلة مشتريات ذكية، بوابات دفع مرنة، ولوحة تحكم شاملة لإدارة الطلبات والمخزون.`,
    shortDescriptionEn: (n, c) =>
      `A full-featured e-commerce store for ${n}${c} offering fast product discovery, a streamlined cart and checkout flow, and a complete order & inventory management dashboard.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى منصة بيع إلكترونية سريعة وموثوقة تقلل خطوات الشراء على الهاتف المحمول وتمنح الإدارة تحكماً فورياً في المنتجات والعروض والطلبات دون تعقيد.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a fast, mobile-first e-commerce platform that reduces checkout friction while giving the operations team real-time control over inventory, offers, and orders.`,
    conceptAr: (n) =>
      `بناء تجربة تسوق مترابطة لمشروع ${n} تبدأ بفلترة فورية للمنتجات وتنتهي بطلب سلس في خطوات محدودة، مع إشعارات تلقائية لحالة الطلب وربط مباشر مع لوحة الإدارة.`,
    conceptEn: (n) =>
      `Architected an end-to-end shopping experience for ${n} centered on instant category filtering, minimal checkout steps, automated order alerts, and live inventory synchronization.`,
    designAr: (n) =>
      `تصميم واجهة عصرية لـ ${n} تبرز صور المنتجات بوضوح كامل، مع تدرج بصري مريح للعين وأزرار شراء واضحة وتوافق تام مع مختلف مقاسات الشاشات.`,
    designEn: (n) =>
      `Crafted a high-conversion interface for ${n} showcasing crisp product photography, clear visual hierarchy, prominent call-to-action buttons, and seamless responsive layouts.`,
    developmentAr: (n) =>
      `تطوير الواجهة الأمامية ولوحة التحكم لـ ${n} بأحدث تقنيات الويب مع تحسين سرعة التحميل، دعم كامل للغة العربية (RTL)، وحماية بيانات العملاء والطلبات.`,
    developmentEn: (n) =>
      `Engineered ${n} with modern web architecture, optimized asset loading, full bilingual RTL/LTR support, secure checkout handling, and scalable cloud data persistence.`,
    resultAr: (n) =>
      `إطلاق متجر ${n} بنجاح مع ارتفاع ملحوظ في معدل إتمام الطلبات وسهولة إدارة المنتجات يومياً وتجربة تصفح فائقة السرعة للعملاء.`,
    resultEn: (n) =>
      `Successfully launched ${n}, delivering smoother mobile shopping, higher order completion rates, and effortless day-to-day catalog management.`,
  },
  crm: {
    enSuffix: 'CRM & Management System',
    specAr: 'أنظمة الإدارة و CRM',
    specEn: 'CRM and business operations management',
    technologies: ['React', 'TypeScript', 'Node.js / PHP', 'MySQL / Firestore', 'Tailwind CSS', 'RBAC Auth'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active in Production' },
    metrics: { ar: 'أتمتة أكثر من 75% من المهام الإدارية اليومية', en: 'Automated 75%+ of daily operational workflows' },
    shortDescriptionAr: (n, c) =>
      `نظام إداري ولوحة تحكم CRM متكاملة لمشروع ${n}${c} لتنظيم بيانات العملاء، متابعة الفواتير والاشتراكات، وإصدار التقارير الدورية بدقة وسرعة عالية.`,
    shortDescriptionEn: (n, c) =>
      `An integrated CRM and management platform for ${n}${c} designed to organize client records, track invoices and subscriptions, and deliver real-time operational reporting.`,
    challengeAr: (n, c) =>
      `واجه فريق ${n}${c} صعوبة في متابعة بيانات العملاء والمهام اليومية عبر ملفات متفرقة، مما أدى لبطء الوصول للمعلومات وصعوبة متابعة حالات الطلبات والتقارير.`,
    challengeEn: (n, c) =>
      `The team behind ${n}${c} struggled with fragmented spreadsheets and manual follow-ups, causing delays in tracking client statuses, billing records, and performance metrics.`,
    conceptAr: (n) =>
      `توحيد جميع العمليات داخل لوحة تحكم مركزية لـ ${n} بنظام صلاحيات دقيق للمستخدمين، وتدفقات عمل ذكية تربط بين العملاء والمهام والفواتير في مكان واحد.`,
    conceptEn: (n) =>
      `Unified all core workflows inside a centralized dashboard for ${n} featuring role-based access control, linked client profiles, automated status pipelines, and instant search.`,
    designAr: (n) =>
      `تصميم واجهة إدارية واضحة وعملية لـ ${n} تعتمد على بطاقات إحصائية مركزة وجداول سهلة القراءة والفلترة لتسريع العمل اليومي وتقليل الأخطاء البشرية.`,
    designEn: (n) =>
      `Designed a clean, data-dense administrative UI for ${n} featuring structured KPI cards, quick-filter tables, and intuitive navigation built for daily productivity.`,
    developmentAr: (n) =>
      `بناء بنية برمجية مستقرة وقابلة للتوسع لـ ${n} مع مزامنة فورية لقاعدة البيانات، صلاحيات حماية متقدمة، وتصدير منظم للتقارير والفواتير.`,
    developmentEn: (n) =>
      `Developed a scalable, secure codebase for ${n} with real-time database synchronization, granular permission enforcement, and automated invoice/report generation.`,
    resultAr: (n) =>
      `تحسن كبير في سرعة إنجاز المهام داخل ${n} ورفع دقة البيانات والتقارير مع توفير وقت الفريق الإداري بشكل ملموس.`,
    resultEn: (n) =>
      `Significantly accelerated team turnaround across ${n}, improving data accuracy and giving leadership instant visibility into every operational metric.`,
  },
  mobile: {
    enSuffix: 'Mobile Application',
    specAr: 'تطبيقات الهواتف الذكية',
    specEn: 'mobile application development',
    technologies: ['Flutter / React Native', 'Firebase', 'REST API', 'Push Notifications', 'UI/UX'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Published' },
    metrics: { ar: 'أداء سلس بسرعة 60 إطار/ثانية وتجربة مستخدم عالية التقييم', en: 'Smooth 60fps performance & high user retention' },
    shortDescriptionAr: (n, c) =>
      `تطبيق موبايل احترافي لمشروع ${n}${c} بواجهة حديثة وسريعة الاستجابة، يدعم الإشعارات الفورية والمزامنة السحابية لتقديم تجربة استخدام سلسة على الهواتف الذكية.`,
    shortDescriptionEn: (n, c) =>
      `A modern, responsive mobile application for ${n}${c} featuring real-time cloud sync, instant notifications, and an intuitive touch-first user experience.`,
    challengeAr: (n, c) =>
      `كان الهدف في مشروع ${n}${c} تقديم تطبيق موبايل خفيف وسهل الاستخدام يعمل بكفاءة عالية على مختلف الأجهزة ويمنح المستخدمين وصولاً فورياً للخدمات دون بطء أو تعقيد.`,
    challengeEn: (n, c) =>
      `${n}${c} required a lightweight, dependable mobile app capable of running smoothly across diverse devices while offering instant, friction-free access to core features.`,
    conceptAr: (n) =>
      `تصميم رحلة مستخدم مختصرة ومباشرة داخل تطبيق ${n} مع تنقل سفلي واضح، حفظ محلي للبيانات، وربط فوري مع السحابة لتحديث المحتوى لحظياً.`,
    conceptEn: (n) =>
      `Mapped out a streamlined mobile user journey for ${n} with intuitive bottom navigation, smart local caching, and live cloud synchronization.`,
    designAr: (n) =>
      `ابتكار واجهات موبايل عصرية لتطبيق ${n} تراعي راحة الاستخدام بيد واحدة وتناسق الألوان والأيقونات مع دعم ممتاز للغة العربية والوضع الليلي.`,
    designEn: (n) =>
      `Crafted an ergonomic mobile UI for ${n} optimized for thumb-friendly navigation, cohesive iconography, crisp typography, and full RTL & dark mode support.`,
    developmentAr: (n) =>
      `برمجة تطبيق ${n} ببنية نظيفة وأداء محسّن مع ربط آمن بواجهات البرمجة والإشعارات الفورية واختبار شامل على مقاسات شاشات متعددة.`,
    developmentEn: (n) =>
      `Built ${n} with clean modular architecture, secure API integration, push notifications, and thorough cross-device testing for rock-solid reliability.`,
    resultAr: (n) =>
      `إطلاق تطبيق ${n} باستقرار عالٍ وتفاعل إيجابي من المستخدمين بفضل سرعة الاستجابة وبساطة التنقل بين الشاشات.`,
    resultEn: (n) =>
      `Launched ${n} with high stability and strong user engagement driven by fast response times and intuitive screen transitions.`,
  },
  desktop: {
    enSuffix: 'Desktop Software',
    specAr: 'برامج وتطبيقات سطح المكتب',
    specEn: 'desktop software engineering',
    technologies: ['C# / .NET', 'Electron / TypeScript', 'SQLite / MySQL', 'Automated Backup', 'UI Design'],
    status: { ar: 'مكتمل ومثبت في بيئة العمل', en: 'Deployed & Active in Production' },
    metrics: { ar: 'استقرار تشغيل 99.9% وسرعة معالجة فورية للبيانات', en: '99.9% uptime & instant local data processing' },
    shortDescriptionAr: (n, c) =>
      `برنامج سطح مكتب متطور لمشروع ${n}${c} يجمع بين سرعة الأداء، سهولة الاستخدام اليومي، والعمل الموثوق مع قواعد البيانات والتقارير والنسخ الاحتياطي التلقائي.`,
    shortDescriptionEn: (n, c) =>
      `A reliable desktop software solution for ${n}${c} combining fast native performance, intuitive daily workflows, local/cloud database sync, and automated backups.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى برنامج سطح مكتب قوي يعمل بكفاءة عالية حتى مع ضعف الإنترنت ويوفر واجهة واضحة لإدخال البيانات واستخراج التقارير بسرعة.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a dependable desktop application capable of operating smoothly even offline while enabling rapid data entry and accurate reporting.`,
    conceptAr: (n) =>
      `تطوير نظام سطح مكتب متكامل لـ ${n} بواجهة مبوبة سهلة التعلم، اختصارات لوحة مفاتيح سريعة، وآلية حفظ ونسخ احتياطي تلقائي لحماية البيانات.`,
    conceptEn: (n) =>
      `Designed an organized desktop workspace for ${n} featuring keyboard shortcuts, quick search, structured views, and automated local backup safeguards.`,
    designAr: (n) =>
      `تصميم واجهة سطح مكتب مريحة للعمل لساعات طويلة في ${n} بألوان متوازنة وتوزيع منطقي للأزرار والقوائم يقلل عدد النقرات المطلوبة.`,
    designEn: (n) =>
      `Designed a fatigue-free desktop interface for ${n} with balanced visual contrast, clear toolbar hierarchy, and minimal click paths for repetitive tasks.`,
    developmentAr: (n) =>
      `برمجة ${n} مع قاعدة بيانات محسّنة للاستعلامات السريعة، نظام صلاحيات مستخدمين، وتصدير مرن للتقارير والطباعة المباشرة.`,
    developmentEn: (n) =>
      `Engineered ${n} with an indexed database layer, role-based login permissions, fast print/PDF export templates, and clean installer packaging.`,
    resultAr: (n) =>
      `اعتماد برنامج ${n} في العمل اليومي بكفاءة عالية مع تقليص الأخطاء وتسريع إنجاز العمليات والتقارير.`,
    resultEn: (n) =>
      `Adopted smoothly in daily operations, cutting manual errors and accelerating data processing and reporting workflows.`,
  },
  education: {
    enSuffix: 'E-Learning Platform',
    specAr: 'المنصات التعليمية والأكاديميات',
    specEn: 'e-learning and educational platforms',
    technologies: ['React', 'TypeScript', 'Firebase / MySQL', 'Video Streaming', 'Tailwind CSS', 'LMS'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active' },
    metrics: { ar: 'تنظيم كامل للدورات والاختبارات ومتابعة تقدم الطلاب', en: 'Streamlined course delivery & student progress tracking' },
    shortDescriptionAr: (n, c) =>
      `منصة تعليمية متكاملة لمشروع ${n}${c} لإدارة الدورات والدروس المرئية، متابعة تقدم الطلاب، الاختبارات التفاعلية، ولوحة تحكم للمحاضرين والإدارة.`,
    shortDescriptionEn: (n, c) =>
      `A complete e-learning platform for ${n}${c} enabling structured courses, video lessons, interactive quizzes, student progress tracking, and instructor management.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى منصة تعليمية منظمة تسهل على الطلاب الوصول للمحتوى والدورات من أي جهاز وتمنح الإدارة أدوات فعالة لمتابعة الاشتراكات والنتائج.`,
    challengeEn: (n, c) =>
      `${n}${c} needed an organized digital learning platform giving students seamless multi-device access to lessons while helping administrators monitor enrollments and outcomes.`,
    conceptAr: (n) =>
      `بناء بيئة تعليمية متدرجة لـ ${n} تقسم المحتوى إلى مسارات ووحدات واضحة مع تتبع تلقائي لنسبة الإنجاز وحماية لمحتوى الدروس.`,
    conceptEn: (n) =>
      `Structured ${n} around clear learning paths, modular lessons, automated completion tracking, and protected course media playback.`,
    designAr: (n) =>
      `تصميم واجهة تعليمية هادئة وجذابة لـ ${n} تساعد الطالب على التركيز في المحتوى مع سهولة التنقل بين المحاضرات والملفات المرفقة.`,
    designEn: (n) =>
      `Created a focused, distraction-free learning UI for ${n} with clear lesson navigation, progress indicators, and accessible typography.`,
    developmentAr: (n) =>
      `تطوير منصة ${n} بنظام حسابات للطلاب والمدربين، بث سريع ومستقر للدروس، ولوحة إدارة مرنة لإضافة الدورات والمواد التعليمية.`,
    developmentEn: (n) =>
      `Built ${n} with dedicated student and admin portals, optimized media streaming, enrollment management, and responsive performance across mobile and desktop.`,
    resultAr: (n) =>
      `نجاح إطلاق منصة ${n} وتسهيل العملية التعليمية بشكل كامل مع زيادة تفاعل الطلاب واستمرارية إتمام الدورات.`,
    resultEn: (n) =>
      `Successfully launched ${n}, elevating learner engagement, simplifying course operations, and improving completion rates.`,
  },
  medical: {
    enSuffix: 'Medical & Clinic Platform',
    specAr: 'العيادات والمراكز الطبية',
    specEn: 'healthcare and clinic digital portals',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Appointment Booking', 'Firebase', 'SEO'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active' },
    metrics: { ar: 'تسهيل حجز المواعيد وتنظيم ملفات المرضى إلكترونياً', en: 'Streamlined online bookings & patient scheduling' },
    shortDescriptionAr: (n, c) =>
      `موقع ونظام حجز إلكتروني احترافي لمشروع ${n}${c} لعرض التخصصات الطبية والخدمات، تسهيل حجز المواعيد أونلاين، وتعزيز ثقة المرضى بهوية رقمية راقية.`,
    shortDescriptionEn: (n, c) =>
      `A trustworthy digital portal and appointment booking system for ${n}${c} presenting medical specialties, doctor profiles, and effortless online scheduling.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى حضور رقمي موثوق يسهل على المرضى التعرف على الخدمات الطبية وحجز المواعيد بسرعة دون الحاجة للاتصال المتكرر.`,
    challengeEn: (n, c) =>
      `${n}${c} sought a reliable online presence that lets patients explore medical services and book appointments effortlessly without phone bottlenecks.`,
    conceptAr: (n) =>
      `تقديم بوابة طبية واضحة لـ ${n} تجمع بين عرض التخصصات وفريق الأطباء ونظام حجز مواعيد سريع ومربوط بالتواصل المباشر.`,
    conceptEn: (n) =>
      `Designed a patient-centric portal for ${n} pairing transparent specialty guides with instant appointment scheduling and direct clinic communication.`,
    designAr: (n) =>
      `اعتماد هوية بصرية نظيفة ومريحة نفسياً في ${n} مع وضوح الخطوط وسهولة القراءة والوصول السريع لزر الحجز من أي صفحة.`,
    designEn: (n) =>
      `Applied a calm, reassuring visual design for ${n} with high readability, clear service cards, and always-accessible booking actions.`,
    developmentAr: (n) =>
      `برمجة موقع ${n} بأداء سريع وتوافق كامل مع الهواتف ومحركات البحث SEO مع نموذج حجز ذكي وإشعارات فورية للاستقبال.`,
    developmentEn: (n) =>
      `Developed ${n} for fast mobile performance, local SEO visibility, structured appointment forms, and real-time staff notifications.`,
    resultAr: (n) =>
      `زيادة ملحوظة في الحجوزات الإلكترونية لمشروع ${n} وتحسين تجربة المريض منذ اللحظة الأولى للتواصل.`,
    resultEn: (n) =>
      `Increased online patient bookings for ${n} while delivering a smoother, more professional first impression.`,
  },
  realestate: {
    enSuffix: 'Real Estate & Construction Portal',
    specAr: 'العقارات والمقاولات والإنشاءات',
    specEn: 'real estate and construction portals',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Interactive Gallery', 'SEO'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active in Production' },
    metrics: { ar: 'عرض احترافي للمشاريع وزيادة استفسارات العملاء المؤهلين', en: 'Elevated project showcase & higher qualified leads' },
    shortDescriptionAr: (n, c) =>
      `بوابة رقمية احترافية لمشروع ${n}${c} لاستعراض المشاريع العقارية والهندسية بمعارض صور عالية الجودة، تفاصيل ومواصفات دقيقة، ونماذج تواصل فورية للعملاء.`,
    shortDescriptionEn: (n, c) =>
      `An authoritative digital showcase for ${n}${c} featuring rich project galleries, detailed unit/engineering specifications, and high-converting lead capture forms.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى منصة رقمية تعكس حجم وقوة الأعمال الهندسية والعقارية وتتيح للعملاء والمستثمرين استعراض المشاريع والوحدات بسهولة ووضوح.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a refined digital platform reflecting its engineering credibility while enabling prospective buyers and investors to inspect projects with clarity.`,
    conceptAr: (n) =>
      `بناء معرض أعمال ووحدات تفاعلي لـ ${n} مع فلاتر بحث ذكية، عرض كامل للصور والمخططات، وربط مباشر مع فريق المبيعات عبر الواتساب ونماذج الطلب.`,
    conceptEn: (n) =>
      `Structured an interactive portfolio and listings portal for ${n} with smart filters, full-resolution galleries, and direct sales inquiry channels.`,
    designAr: (n) =>
      `تصميم واجهة فخمة ومتزنة لـ ${n} تبرز الصور المعمارية بمساحات عرض واسعة وتدرج بصري يعزز الثقة والمصداقية.`,
    designEn: (n) =>
      `Created an architectural, trustworthy interface for ${n} giving generous framing to photography and clean specification layouts.`,
    developmentAr: (n) =>
      `تطوير منصة ${n} بلوحة إدارة مرنة لإضافة وتحديث المشاريع والصور بسهولة، مع تحسين كامل لمحركات البحث وسرعة التصفح على الجوال.`,
    developmentEn: (n) =>
      `Built ${n} with a dynamic CMS for effortless project and gallery updates, strong SEO foundations, and responsive mobile speed.`,
    resultAr: (n) =>
      `تعزيز الحضور الرقمي لـ ${n} ورفع جودة استفسارات العملاء والشركات بشكل مستمر.`,
    resultEn: (n) =>
      `Strengthened ${n}'s market presence and delivered a steady increase in qualified client inquiries.`,
  },
  tourism: {
    enSuffix: 'Tourism & Booking Platform',
    specAr: 'السياحة والسفر والحجوزات',
    specEn: 'tourism, travel, and booking platforms',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Booking Engine', 'Multi-Language', 'SEO'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active' },
    metrics: { ar: 'تجربة حجز ثنائية اللغة وزيادة الحجوزات المباشرة', en: 'Bilingual booking flow & higher direct reservations' },
    shortDescriptionAr: (n, c) =>
      `موقع سياحي وحجوزات متكامل لمشروع ${n}${c} يعرض الوجهات والبرامج السياحية بأسلوب بصري جذاب مع دعم متعدد اللغات ونظام طلب وحجز فوري.`,
    shortDescriptionEn: (n, c) =>
      `An inspiring tourism and booking platform for ${n}${c} highlighting destinations and travel packages with multi-language support and instant reservation requests.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى منصة سياحية تعكس جمال الوجهات والبرامج وتسهل على المسافرين من مختلف الدول التصفح والحجز المباشر بسرعة وثقة.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a visually compelling travel portal that showcases destinations authentically and allows local and international travelers to reserve seamlessly.`,
    conceptAr: (n) =>
      `تصميم تجربة اكتشاف ممتعة داخل ${n} تعرض البرامج والرحلات بالصور والأسعار والتفاصيل الواضحة مع إمكانية الحجز أو الاستفسار الفوري في ثوانٍ.`,
    conceptEn: (n) =>
      `Created an engaging discovery flow for ${n} pairing vivid destination stories, transparent itineraries, and frictionless booking inquiries.`,
    designAr: (n) =>
      `واجهة بصرية غنية ومريحة لـ ${n} تركز على الصور السياحية الواضحة مع بطاقات برامج مرتبة وتجربة سلسة باللغتين العربية والإنجليزية.`,
    designEn: (n) =>
      `Designed an inviting, imagery-led interface for ${n} with structured package cards and polished Arabic/English typography.`,
    developmentAr: (n) =>
      `تطوير موقع ${n} بسرعة تحميل عالية للصور، دعم كامل للغتين العربية والإنجليزية، ونماذج حجز متصلة بالإشعارات الفورية والواتساب.`,
    developmentEn: (n) =>
      `Engineered ${n} with optimized media delivery, seamless bilingual switching, SEO metadata, and instant booking notifications.`,
    resultAr: (n) =>
      `نمو واضح في طلبات الحجز المباشر لمشروع ${n} وتقديم صورة احترافية جاذبة للسياح والعملاء.`,
    resultEn: (n) =>
      `Boosted direct reservation requests for ${n} while delivering a memorable, trustworthy travel brand experience.`,
  },
  restaurant: {
    enSuffix: 'Digital Menu & Ordering',
    specAr: 'المطاعم والكافيهات والمنيو الرقمي',
    specEn: 'restaurant digital menus and ordering',
    technologies: ['React', 'Tailwind CSS', 'QR Menu', 'WhatsApp Ordering', 'Firebase'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active' },
    metrics: { ar: 'تصفح فوري للمنيو وتقليل وقت الطلب بشكل ملحوظ', en: 'Instant menu browsing & faster table/delivery ordering' },
    shortDescriptionAr: (n, c) =>
      `منصة ومنيو رقمي تفاعلي لمشروع ${n}${c} لعرض الأصناف والوجبات بصور شهية وتصنيفات واضحة مع إمكانية الطلب المباشر وتحديث الأسعار لحظياً.`,
    shortDescriptionEn: (n, c) =>
      `An interactive digital menu and ordering platform for ${n}${c} showcasing dishes with vibrant imagery, clear categories, live pricing updates, and quick ordering.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى بديل عصري للمنيو الورقي يسهل على الزبائن استعراض الوجبات والعروض من هواتفهم والطلب السريع دون انتظار.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a modern digital menu enabling guests to browse dishes and daily specials effortlessly from their phones and order faster.`,
    conceptAr: (n) =>
      `بناء منيو إلكتروني سريع لـ ${n} مقسم حسب التصنيفات مع سلة طلبات بسيطة وربط مباشر مع الواتساب ولوحة تحكم لتعديل الأصناف في أي وقت.`,
    conceptEn: (n) =>
      `Built a snappy categorized digital menu for ${n} with quick cart assembly, direct order dispatch, and real-time item availability controls.`,
    designAr: (n) =>
      `تصميم واجهة جذابة لـ ${n} تبرز صور الأطباق والأسعار بوضوح تام على شاشات الهواتف الذكية.`,
    designEn: (n) =>
      `Styled a crisp mobile-first menu for ${n} emphasizing appetizing dish photography, clear pricing, and effortless one-thumb navigation.`,
    developmentAr: (n) =>
      `تطوير منصة ${n} بأداء فائق السرعة عند فتح الرابط أو مسح QR Code مع لوحة إدارة مبسطة للأسعار والعروض.`,
    developmentEn: (n) =>
      `Engineered ${n} for near-instant QR load times and easy menu/price updates from any mobile device.`,
    resultAr: (n) =>
      `تجربة طلب أسرع وأكثر أناقة لعملاء ${n} مع مرونة كاملة للإدارة في تحديث المنيو والعروض.`,
    resultEn: (n) =>
      `Delivered a smoother, faster ordering experience for ${n}'s guests while eliminating menu reprinting costs.`,
  },
  uiux: {
    enSuffix: 'UI/UX Product Design',
    specAr: 'تصميم واجهات وتجربة المستخدم UI/UX',
    specEn: 'UI/UX interface and product design',
    technologies: ['Figma', 'Design System', 'Wireframing', 'Interactive Prototyping', 'UX Research'],
    status: { ar: 'مكتمل وجاهز للتطوير', en: 'Completed & Developer-Ready' },
    metrics: { ar: 'نظام تصميم متكامل يقلص وقت التنفيذ البرمجي بنسبة 45%', en: 'Cohesive Design System cutting dev handoff time by 45%' },
    shortDescriptionAr: (n, c) =>
      `تصميم تجربة مستخدم وواجهات تفاعلية متكاملة (UI/UX) لمشروع ${n}${c} تشمل تخطيط رحلة المستخدم، نظام التصميم، والنماذج التفاعلية الجاهزة للتنفيذ.`,
    shortDescriptionEn: (n, c) =>
      `End-to-end UI/UX product design for ${n}${c} covering user flows, wireframes, a scalable design system, and interactive high-fidelity prototypes.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى إعادة هيكلة وتصميم واجهات حديثة تبسط المهام المعقدة على المستخدم وتوحد الهوية البصرية عبر جميع الشاشات.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a cohesive, modern product experience that simplifies complex workflows and establishes visual consistency across every screen.`,
    conceptAr: (n) =>
      `تحليل سلوك المستخدمين وبناء خرائط تدفق واضحة لـ ${n} تضمن الوصول لأهم الوظائف بأقل عدد ممكن من الخطوات.`,
    conceptEn: (n) =>
      `Analyzed user journeys and structured clean information architecture for ${n} so primary tasks require minimal cognitive effort.`,
    designAr: (n) =>
      `تأسيس نظام تصميم (Design System) متكامل لـ ${n} يضم الألوان، الخطوط، المكونات القابلة لإعادة الاستخدام، وتصميم متجاوب للويب والموبايل.`,
    designEn: (n) =>
      `Built a comprehensive Design System for ${n} encompassing tokens, typography scales, reusable components, and responsive screen variants.`,
    developmentAr: (n) =>
      `تجهيز نماذج أولية تفاعلية (Interactive Prototypes) ومواصفات تسليم دقيقة لـ ${n} تسهل على فريق التطوير التنفيذ بدقة متطابقة.`,
    developmentEn: (n) =>
      `Delivered clickable interactive prototypes and pixel-accurate developer handoff specs for ${n} to ensure faithful engineering execution.`,
    resultAr: (n) =>
      `واجهة احترافية متناسقة لمشروع ${n} حسّنت وضوح الاستخدام ووفرت مرجعاً بصرياً قوياً لتطوير المنتج.`,
    resultEn: (n) =>
      `Delivered an intuitive, polished product interface for ${n} that elevated usability and accelerated engineering delivery.`,
  },
  branding: {
    enSuffix: 'Visual Brand Identity',
    specAr: 'الهوية البصرية والتصميم الإعلاني',
    specEn: 'brand identity and visual communication',
    technologies: ['Adobe Illustrator', 'Adobe Photoshop', 'Brand Guidelines', 'Social Media Kit', 'Print Ready'],
    status: { ar: 'مكتمل ومسلّم بالكامل', en: 'Completed & Delivered' },
    metrics: { ar: 'هوية بصرية متكاملة قابلة للتطبيق الرقمي والمطبوع', en: 'Complete print & digital brand identity system' },
    shortDescriptionAr: (n, c) =>
      `تصميم هوية بصرية وشعار احترافي متكامل لمشروع ${n}${c} يعكس شخصية العلامة التجارية ويشمل دليل الألوان والخطوط وتطبيقات السوشيال ميديا والمطبوعات.`,
    shortDescriptionEn: (n, c) =>
      `A distinctive visual brand identity and logo system for ${n}${c} including color palettes, typography rules, social media templates, and print collateral.`,
    challengeAr: (n, c) =>
      `سعى مشروع ${n}${c} لبناء هوية بصرية مميزة وسهلة التذكر تمنحه حضوراً قوياً وتفرق علامته التجارية عن المنافسين في السوق.`,
    challengeEn: (n, c) =>
      `${n}${c} aimed to establish a memorable, cohesive visual identity capable of standing out across digital channels and printed touchpoints.`,
    conceptAr: (n) =>
      `استلهام الفكرة البصرية لـ ${n} من قيم المشروع وتخصصه لابتكار شعار مرن وبسيط يسهل تمييزه في جميع المقاسات.`,
    conceptEn: (n) =>
      `Distilled ${n}'s core values into a timeless, versatile visual mark that stays sharp across icons, banners, and print formats.`,
    designAr: (n) =>
      `تطوير منظومة ألوان متناغمة وخطوط عربية وإنجليزية متناسقة لـ ${n} مع نماذج واقعية (Mockups) وتصاميم إعلانية جاهزة للنشر.`,
    designEn: (n) =>
      `Developed a harmonious color system, bilingual typography pairings, realistic brand mockups, and ready-to-publish campaign assets for ${n}.`,
    developmentAr: (n) =>
      `تجهيز كافة ملفات الهوية لـ ${n} بصيغ متجهية عالية الجودة (Vector / SVG / PDF / PNG) مع دليل استخدام يضمن توحيد المظهر.`,
    developmentEn: (n) =>
      `Prepared production-ready vector and raster asset packs (SVG, PDF, PNG) alongside clear brand usage guidelines for ${n}.`,
    resultAr: (n) =>
      `منح مشروع ${n} هوية بصرية متكاملة واحترافية عززت ثقة العملاء ووحدت ظهوره عبر جميع القنوات.`,
    resultEn: (n) =>
      `Equipped ${n} with a polished, recognizable identity that strengthened audience trust across every channel.`,
  },
  ai: {
    enSuffix: 'AI Video & Creative Campaign',
    specAr: 'إنتاج الفيديو والإعلانات بالذكاء الاصطناعي',
    specEn: 'AI video production and creative commercials',
    technologies: ['Generative AI Video', 'Motion Graphics', 'Sound Design', 'Color Grading', 'Social Reels'],
    status: { ar: 'منشور وحقق تفاعلاً عالياً', en: 'Published & High-Performing' },
    metrics: { ar: 'إنتاج مرئي إبداعي عالي الجذب بأسلوب سينمائي حديث', en: 'High-retention cinematic visual storytelling' },
    shortDescriptionAr: (n, c) =>
      `إنتاج فيديو وإعلان احترافي معزز بتقنيات الذكاء الاصطناعي لمشروع ${n}${c} يجمع بين الإخراج البصري المبتكر، المونتاج الإيقاعي، والرسالة التسويقية الواضحة.`,
    shortDescriptionEn: (n, c) =>
      `An AI-enhanced video production and commercial campaign for ${n}${c} blending striking visual direction, rhythmic editing, and compelling brand storytelling.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى محتوى مرئي وإعلاني خاطف للانتباه يناسب منصات التواصل الاجتماعي ويوصل فكرة العلامة التجارية خلال الثواني الأولى.`,
    challengeEn: (n, c) =>
      `${n}${c} needed scroll-stopping visual content tailored for modern social platforms that communicates its message within the first few seconds.`,
    conceptAr: (n) =>
      `صياغة سيناريو بصري مكثف لـ ${n} يوظف أدوات الذكاء الاصطناعي لتوليد مشاهد إبداعية غير تقليدية تخدم الهوية التسويقية للمشروع.`,
    conceptEn: (n) =>
      `Developed a tight visual storyboard for ${n} leveraging generative AI cinematography to create standout scenes aligned with the brand message.`,
    designAr: (n) =>
      `ضبط التناسق البصري والألوان والمؤثرات الحركية في ${n} مع نصوص دعائية واضحة تناسب العرض العمودي والأفقي.`,
    designEn: (n) =>
      `Refined visual continuity, color grading, kinetic typography, and framing across both vertical and widescreen formats for ${n}.`,
    developmentAr: (n) =>
      `تنفيذ المونتاج الاحترافي، هندسة الصوت والموسيقى الخلفية، وتحسين جودة الإخراج النهائي لـ ${n} ليكون جاهزاً للنشر الإعلاني المباشر.`,
    developmentEn: (n) =>
      `Completed precision editing, layered sound design, pacing optimization, and master rendering for multi-platform campaign delivery.`,
    resultAr: (n) =>
      `تحقيق حضور إعلاني لافت لمشروع ${n} مع ارتفاع نسب المشاهدة والتفاعل وتكلفة إنتاج أكثر كفاءة.`,
    resultEn: (n) =>
      `Delivered standout campaign visibility for ${n} with strong audience retention and streamlined production turnaround.`,
  },
  solutions: {
    enSuffix: 'Cloud & Technical Solution',
    specAr: 'الاستضافة والسيرفرات والحلول التقنية',
    specEn: 'cloud infrastructure and technical solutions',
    technologies: ['Cloud Hosting', 'SSL / Security', 'Performance Tuning', 'Automated Backups', 'DNS & CDN'],
    status: { ar: 'مستقر ويعمل على مدار الساعة', en: 'Stable & Active 24/7' },
    metrics: { ar: 'رفع سرعة الاستجابة واستقرار التشغيل بنسبة 99.9%', en: '99.9% uptime & accelerated server response times' },
    shortDescriptionAr: (n, c) =>
      `حل تقني متكامل لإعداد البنية التحتية والاستضافة والأمان لمشروع ${n}${c} لضمان سرعة تحميل فائقة، حماية مستمرة، ونسخ احتياطي موثوق على مدار الساعة.`,
    shortDescriptionEn: (n, c) =>
      `A turnkey infrastructure, hosting, and security engineering solution for ${n}${c} ensuring rapid response times, hardened protection, and automated backups.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى بيئة استضافة وحلول تقنية مستقرة تعالج مشكلات البطء أو التوقف المفاجئ وتضمن حماية البيانات واستمرارية الخدمة.`,
    challengeEn: (n, c) =>
      `${n}${c} required a resilient hosting and technical architecture to eliminate downtime, accelerate load times, and safeguard critical data.`,
    conceptAr: (n) =>
      `تصميم بنية تشغيل سحابية منظمة لـ ${n} تعتمد على التوزيع الذكي للموارد، شهادات أمان SSL، وخطة نسخ احتياطي واستعادة سريعة.`,
    conceptEn: (n) =>
      `Architected a streamlined cloud setup for ${n} incorporating optimized caching, SSL encryption, DNS routing, and automated disaster recovery.`,
    designAr: (n) =>
      `إعداد مسار تشغيل ومراقبة واضح لـ ${n} يسهل متابعة الأداء وحالة السيرفر والتحديثات الدورية دون التأثير على المستخدمين.`,
    designEn: (n) =>
      `Established clean operational monitoring and deployment workflows for ${n} enabling seamless updates with zero user disruption.`,
    developmentAr: (n) =>
      `تهيئة السيرفر وقواعد البيانات لـ ${n}، تفعيل ضغط الملفات والكاش، وضبط إعدادات الحماية والجدار الناري واختبار التحمل.`,
    developmentEn: (n) =>
      `Configured server runtimes, database tuning, asset caching, firewall hardening, and stress verification for ${n}.`,
    resultAr: (n) =>
      `تحسن كبير في سرعة واستقرار ${n} مع راحة بال تامة بفضل الحماية المستمرة والنسخ الاحتياطي التلقائي.`,
    resultEn: (n) =>
      `Achieved markedly faster load times and rock-solid operational stability for ${n} backed by automated backups.`,
  },
  corporate: {
    enSuffix: 'Digital Web Platform',
    specAr: 'تصميم وتطوير المواقع الإلكترونية',
    specEn: 'modern web design and full-stack development',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Responsive UI', 'SEO'],
    status: { ar: 'منشور ويعمل بنجاح', en: 'Live & Active in Production' },
    metrics: { ar: 'سرعة تحميل عالية وتجربة متجاوبة 100% على جميع الأجهزة', en: 'High-speed performance & 100% responsive UX' },
    shortDescriptionAr: (n, c) =>
      `موقع ومنصة رقمية احترافية لمشروع ${n}${c} بتصميم عصري متجاوب مع جميع الشاشات، يعرض الخدمات والأعمال بوضوح ويدعم سرعة التصفح والتواصل المباشر.`,
    shortDescriptionEn: (n, c) =>
      `A modern, responsive web platform for ${n}${c} built to showcase services and work clearly while delivering fast performance and seamless client engagement.`,
    challengeAr: (n, c) =>
      `احتاج مشروع ${n}${c} إلى موقع إلكتروني احترافي يعكس جودة خدماته ويوفر للزوار تجربة تصفح سريعة وواضحة تسهل التواصل وطلب الخدمات.`,
    challengeEn: (n, c) =>
      `${n}${c} needed a polished, modern website that reflects its brand quality and gives visitors a fast, intuitive path to explore services and get in touch.`,
    conceptAr: (n) =>
      `تنظيم محتوى ${n} في هيكل واضح ومقنع يبرز القيمة المضافة والأعمال والخدمات مع نقاط تواصل ذكية موزعة بعناية في كل قسم.`,
    conceptEn: (n) =>
      `Structured ${n} around clear storytelling, well-organized service sections, and strategically placed contact points to turn visitors into inquiries.`,
    designAr: (n) =>
      `تصميم واجهة بصرية عصرية ومتناسقة لـ ${n} مع تباين مريح للقراءة، حركات سلسة، وتجربة استخدام متقنة على الهواتف والأجهزة اللوحية والكمبيوتر.`,
    designEn: (n) =>
      `Crafted a sleek, cohesive visual design for ${n} featuring balanced typography, subtle motion transitions, and responsive precision across all devices.`,
    developmentAr: (n) =>
      `تطوير موقع ${n} بكود نظيف وسريع، دعم كامل للغتين العربية والإنجليزية، تهيئة لمحركات البحث SEO، ولوحة تحكم مرنة لإدارة المحتوى.`,
    developmentEn: (n) =>
      `Engineered ${n} with clean modular code, bilingual RTL/LTR support, SEO optimization, and an easy-to-manage content architecture.`,
    resultAr: (n) =>
      `إطلاق موقع ${n} بنجاح كواجهة رقمية احترافية تعزز حضور المشروع وتسهّل جذب وتواصل العملاء الجدد.`,
    resultEn: (n) =>
      `Successfully launched ${n} as a high-impact digital presence that strengthens credibility and streamlines client outreach.`,
  },
};

function detectDomain(input: ProjectAutoFillInput): DomainKey {
  const combined = `${input.specialization || ''} ${input.titleAr || ''} ${input.titleEn || ''} ${input.categoryLabelAr || ''} ${input.categoryLabelEn || ''} ${input.categorySlug || ''}`.toLowerCase();

  // Direct preset ID match
  if (input.specialization && input.specialization in DOMAIN_TEMPLATES) {
    return input.specialization as DomainKey;
  }

  // Keyword detection (more specific first)
  if (/متجر|تسوق|مبيعات|منتجات|سلة|تجارة|ecommerce|e-commerce|shop|store|cart/.test(combined)) {
    return 'ecommerce';
  }
  if (/crm|erp|إدارة|نظام|محاسب|مخازن|فواتير|لوحة تحكم|dashboard|management|system|portal/.test(combined)) {
    return 'crm';
  }
  if (/تطبيق|موبايل|أندرويد|اندرويد|ايفون|فلاتر|mobile|android|ios|flutter|app/.test(combined)) {
    return 'mobile';
  }
  if (/سطح مكتب|ويندوز|برنامج|desktop|windows|electron|\.net|c#/.test(combined)) {
    return 'desktop';
  }
  if (/تعليم|أكاديمية|اكاديمية|مدرسة|دورات|كورسات|طلاب|منصة تعليمية|lms|academy|course|education|learning/.test(combined)) {
    return 'education';
  }
  if (/عيادة|طبي|مستشفى|دكتور|صحة|صيدلية|علاج|clinic|medical|hospital|doctor|health|dental/.test(combined)) {
    return 'medical';
  }
  if (/عقار|عقارات|إنشاءات|انشاءات|مقاولات|هندسة|معمار|real estate|construction|property|architecture/.test(combined)) {
    return 'realestate';
  }
  if (/سياحة|سياحي|سفر|فندق|رحلات|حجز|حجوزات|tourism|travel|hotel|booking|tour/.test(combined)) {
    return 'tourism';
  }
  if (/مطعم|كافيه|طعام|منيو|وجبات|restaurant|cafe|coffee|food|menu/.test(combined)) {
    return 'restaurant';
  }
  if (input.categorySlug === 'uiux' || /ui\/ux|uiux|واجهات|تجربة مستخدم|figma|wireframe|prototype/.test(combined)) {
    return 'uiux';
  }
  if (input.categorySlug === 'branding' || /هوية|شعار|لوجو|براند|مطبوعات|logo|brand|identity|graphic/.test(combined)) {
    return 'branding';
  }
  if (input.categorySlug === 'ai' || /ذكاء اصطناعي|فيديو|مونتاج|إعلان|اعلان|ريلز|video|motion|reel|commercial|\bai\b/.test(combined)) {
    return 'ai';
  }
  if (input.categorySlug === 'solutions' || /استضافة|سيرفر|سحابي|حماية|أمان|أتمتة|hosting|server|cloud|devops|security|automation/.test(combined)) {
    return 'solutions';
  }

  return 'corporate';
}

function buildEnglishTitle(input: ProjectAutoFillInput, template: DomainTemplate): string {
  const existingEn = (input.titleEn || '').trim();
  if (existingEn) return existingEn;

  const client = (input.clientName || '').trim();
  if (client && /^[a-zA-Z0-9\s.&-]+$/.test(client)) {
    return `${client} — ${template.enSuffix}`;
  }

  const rawAr = (input.titleAr || '').trim();
  // Extract any Latin brand words from the Arabic title (e.g. "متجر HEA" -> "HEA")
  const latinMatches = rawAr.match(/[A-Za-z0-9][A-Za-z0-9.\-+&]*/g);
  if (latinMatches && latinMatches.length > 0) {
    const brandPart = latinMatches.join(' ');
    if (brandPart.toLowerCase().includes('app') || brandPart.toLowerCase().includes('crm') || brandPart.toLowerCase().includes('store')) {
      return brandPart;
    }
    return `${brandPart} — ${template.enSuffix}`;
  }

  return rawAr ? `${template.enSuffix} (${rawAr})` : template.enSuffix;
}

export function generateProjectAutoFill(input: ProjectAutoFillInput): ProjectAutoFillResult {
  const domain = detectDomain(input);
  const template = DOMAIN_TEMPLATES[domain];

  const displayNameAr = (input.titleAr || input.titleEn || template.specAr).trim();
  const displayNameEn = buildEnglishTitle(input, template);

  const clientClean = (input.clientName || '').trim();
  const clientPartAr = clientClean ? ` لصالح ${clientClean}` : '';
  const clientPartEn = clientClean ? ` for ${clientClean}` : '';

  const customSpec = (input.specialization || '').trim();
  const isPresetId = SPECIALIZATION_PRESETS.some((p) => p.id === customSpec);
  const customSpecNoteAr =
    customSpec && !isPresetId ? ` في مجال ${customSpec}` : '';
  const customSpecNoteEn =
    customSpec && !isPresetId && /^[a-zA-Z0-9\s/&+-]+$/.test(customSpec)
      ? ` specialized in ${customSpec}`
      : '';

  return {
    titleEn: displayNameEn,
    shortDescription: {
      ar: `${template.shortDescriptionAr(displayNameAr, `${clientPartAr}${customSpecNoteAr}`)}`,
      en: `${template.shortDescriptionEn(displayNameEn, `${clientPartEn}${customSpecNoteEn}`)}`,
    },
    technologies: [...template.technologies],
    status: { ...template.status },
    metrics: { ...template.metrics },
    caseStudy: {
      challenge: {
        ar: template.challengeAr(displayNameAr, `${clientPartAr}${customSpecNoteAr}`),
        en: template.challengeEn(displayNameEn, `${clientPartEn}${customSpecNoteEn}`),
      },
      concept: {
        ar: template.conceptAr(displayNameAr),
        en: template.conceptEn(displayNameEn),
      },
      design: {
        ar: template.designAr(displayNameAr),
        en: template.designEn(displayNameEn),
      },
      development: {
        ar: template.developmentAr(displayNameAr),
        en: template.developmentEn(displayNameEn),
      },
      result: {
        ar: template.resultAr(displayNameAr),
        en: template.resultEn(displayNameEn),
      },
    },
  };
}

import { ApproachStep } from '../types';

export const approachSteps: ApproachStep[] = [
  {
    step: '01',
    title: {
      ar: 'فهم الفكرة',
      en: 'Understand Vision',
    },
    description: {
      ar: 'الاستماع لاحتياجاتك، استيعاب هوية نشاطك التجاري، وتحديد الجمهور المستهدف والأهداف الرئيسية للمشروع بوضوح تام.',
      en: 'Deep listening session to clarify your core objectives, brand identity, and target audience expectations.',
    },
    icon: 'Compass',
  },
  {
    step: '02',
    title: {
      ar: 'تحديد المشكلة',
      en: 'Identify Challenge',
    },
    description: {
      ar: 'تحليل العقبات الفنية أو التسويقية القائمة، واختيار أفضل مسار تقني يحقق أعلى عائد وأفضل أداء بدون هدر.',
      en: 'Diagnosing technical and UX bottlenecks to architect the leanest, most effective solution pathway.',
    },
    icon: 'Target',
  },
  {
    step: '03',
    title: {
      ar: 'تصميم التجربة',
      en: 'Design Experience',
    },
    description: {
      ar: 'بناء النماذج التفاعلية وهندسة تجربة المستخدم UI/UX لضمان سهولة التصفح، الأناقة البصرية، وسرعة اتخاذ الإجراء.',
      en: 'Crafting pixel-perfect prototypes and intuitive user flows optimized for ergonomics and thumb-reach navigation.',
    },
    icon: 'Layers',
  },
  {
    step: '04',
    title: {
      ar: 'بناء الحل',
      en: 'Build Solution',
    },
    description: {
      ar: 'برمجة المشروع بكود نظيف، فائق السرعة، ومعياري يتوافق مع كافة الأجهزة ومحركات البحث ومعايير الحماية.',
      en: 'Writing clean, semantic, and secure code with zero dependency bloat, engineered for lightning performance.',
    },
    icon: 'Terminal',
  },
  {
    step: '05',
    title: {
      ar: 'اختبار وتحسين',
      en: 'Test & Refine',
    },
    description: {
      ar: 'فحص الأداء والتوافق على شاشات الهواتف المختلفة، وتجربة كل مسار تفاعلي للتأكد من خلوه التام من الأخطاء.',
      en: 'Rigorous cross-device testing, Core Web Vitals audits, and fine-tuning responsive touch ergonomics.',
    },
    icon: 'CheckCircle2',
  },
  {
    step: '06',
    title: {
      ar: 'إطلاق',
      en: 'Launch & Deploy',
    },
    description: {
      ar: 'إعداد الاستضافة السحابية الآمنة، ربط النطاقات، تفعيل شهادات SSL والحماية، وبدء استقبال الزوار بنجاح.',
      en: 'Provisioning secure cloud infrastructure, DNS propagation, SSL deployment, and production release.',
    },
    icon: 'Rocket',
  },
  {
    step: '07',
    title: {
      ar: 'دعم وتطوير',
      en: 'Support & Evolve',
    },
    description: {
      ar: 'المتابعة الدورية، النسخ الاحتياطي التلقائي، التحديثات المستمرة، وتقديم الدعم الفني لحماية استثماراتك.',
      en: 'Continuous monitoring, automated off-site backups, updates, and reliable on-demand technical support.',
    },
    icon: 'ShieldCheck',
  },
];

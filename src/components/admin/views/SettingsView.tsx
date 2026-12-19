import React, { useState, useEffect } from 'react';
import {
  Save,
  Globe,
  Share2,
  Phone,
  Mail,
  MapPin,
  Shield,
  Download,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Flame,
  Megaphone,
  Bell,
  Zap,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Eye,
  EyeOff,
  Radio,
  Tag,
  ShoppingBag,
  Video,
  Code2,
  Terminal,
  Server,
  Activity,
  Layers,
  Sliders,
  Monitor,
  Layout,
  Volume2,
  Volume1,
  VolumeX,
  Music,
  Play,
  Headphones,
  Disc,
  Wrench,
  Clock,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Camera,
  Copy,
  FileText,
  ToggleLeft,
  ToggleRight,
  Gift,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { SiteSettings, Language, NewsTickerItem, NewsTickerConfig, WelcomeSoundConfig } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';
import { testWelcomeSound } from '../../../utils/welcomeSound';
import { MaintenanceScreen } from '../../MaintenanceScreen';
import { ProtectionSettingsTab } from './ProtectionSettingsTab';
import {
  testUploadEndpoint,
  RECOMMENDED_PHP_UPLOAD_SCRIPT,
  DEFAULT_UPLOAD_ENDPOINT,
  DEFAULT_FILE_BASE_URL,
} from '../../../services/uploaderService';

interface SettingsViewProps {
  language: Language;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ language }) => {
  const { settings, showToast, resetToDefaults, saveSettings, toggleMaintenanceMode } = useCms();
  const isAr = language === 'ar';

  const [formData, setFormData] = useState<SiteSettings>(() => ({
    siteName: settings?.siteName || { ar: 'محمد جمعة | مطور ويب ومصمم أنظمة رقمية', en: 'Mohamed Gomaa | Full-Stack & UI/UX' },
    metaDescription: settings?.metaDescription || { ar: '', en: '' },
    currency: settings?.currency || 'USD',
    siteUrl: settings?.siteUrl || 'https://mohameed-gomaa.web.app',
    contactEmail: settings?.contactEmail || 'mohamed.elhon@gmail.com',
    contactPhone: settings?.contactPhone || '+201096123416',
    whatsappNumber: settings?.whatsappNumber || '+201096123416',
    location: settings?.location || { ar: 'مصر، الإسكندرية / سيناء', en: 'Egypt, Alexandria / Sinai' },
    socialLinks: {
      behance: settings?.socialLinks?.behance || 'https://www.behance.net/mohamedelhon1',
      linkedin: settings?.socialLinks?.linkedin || 'https://www.linkedin.com/in/mohamed-gomaa-464aa226b/',
      github: settings?.socialLinks?.github || 'https://github.com/mohamed-elhon',
      facebook: settings?.socialLinks?.facebook || 'https://www.facebook.com/mohamedghhelhon',
      instagram: settings?.socialLinks?.instagram || 'https://www.instagram.com/mg.sinaidigital',
      twitter: settings?.socialLinks?.twitter || 'https://x.com/MohamedGom34567',
      youtube: settings?.socialLinks?.youtube || 'https://www.youtube.com/@mohamedelhon',
      galleryApp: settings?.socialLinks?.galleryApp || 'https://galary-mg.web.app/',
    },
    hero: settings?.hero || {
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
    heroTitle: settings?.heroTitle || { ar: 'مطور ويب شامل وخبير حلول رقمية', en: 'Full-Stack Developer & Digital Solutions Expert' },
    heroSubtitle: settings?.heroSubtitle || {
      ar: 'تصميم وبرمجة المواقع، لوحات التحكم CRM، المتاجر الإلكترونية، وتطوير الهويات البصرية والذكاء الاصطناعي بخبرة تفوق 18 عاماً.',
      en: 'Crafting high-performance web systems, custom CRMs, e-commerce stores, and generative AI media with 18+ years of expertise.'
    },
    cvUrl: settings?.cvUrl || '',
    newsTicker: settings?.newsTicker || {
      enabled: true,
      label: { ar: 'آخر الأخبار والإعلانات', en: 'Latest Updates & News' },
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
          badge: { ar: 'متاح للعمل', en: 'Available Now' },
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
          badge: { ar: 'باقات جديدة', en: 'New Package' },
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
          badge: { ar: 'ذكاء اصطناعي', en: 'AI Production' },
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
          badge: { ar: 'استشارة مجانية', en: 'Free Session' },
          link: '#contact',
          icon: 'Zap',
          active: true,
        },
      ],
    },
    uploadServer: settings?.uploadServer || {
      endpoint: DEFAULT_UPLOAD_ENDPOINT,
      fieldName: 'file',
      fileBaseUrl: DEFAULT_FILE_BASE_URL,
      maxSizeMB: 20,
      enableDirectUpload: true,
    },
    welcomeSound: settings?.welcomeSound || {
      enabled: true,
      style: 'zen',
      volume: 0.35,
      playMode: 'once_per_session',
      customAudioUrl: '',
    },
    maintenanceMode: settings?.maintenance?.enabled ?? settings?.maintenanceMode ?? false,
    maintenance: {
      ...(settings?.maintenance || {
        enabled: settings?.maintenanceMode ?? false,
        displayMode: 'full_screen',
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
        contactEmail: settings?.contactEmail || 'mohamed.elhon@gmail.com',
        contactPhone: settings?.contactPhone || '+201096123416',
        whatsapp: settings?.whatsappNumber || '+201096123416',
        showSocialLinks: true,
      }),
      displayMode: settings?.maintenance?.displayMode || 'full_screen',
    },
    contentProtection: {
      enabled: settings?.contentProtection?.enabled ?? true,
      disableRightClick: settings?.contentProtection?.disableRightClick ?? true,
      disableDragDrop: settings?.contentProtection?.disableDragDrop ?? true,
      disableImageSaving: settings?.contentProtection?.disableImageSaving ?? true,
      disableTextSelection: settings?.contentProtection?.disableTextSelection ?? false,
      disableDevToolsShortcuts: settings?.contentProtection?.disableDevToolsShortcuts ?? false,
      disablePrint: settings?.contentProtection?.disablePrint ?? true,
      enableImageWatermark: settings?.contentProtection?.enableImageWatermark ?? true,
      watermarkText: settings?.contentProtection?.watermarkText || {
        ar: '© محمد جمعة — جميع الحقوق محفوظة',
        en: '© Mohamed Gomaa — All Rights Reserved',
      },
      watermarkOpacity: settings?.contentProtection?.watermarkOpacity ?? 0.15,
      allowAdminBypass: settings?.contentProtection?.allowAdminBypass ?? true,
      customWarningToast: settings?.contentProtection?.customWarningToast ?? true,
      warningToastMessage: settings?.contentProtection?.warningToastMessage || {
        ar: '🛡️ المحتوى والصور محمية بحقوق الملكية الفكرية لمحمد جمعة',
        en: '🛡️ Content & imagery are protected by copyright — Mohamed Gomaa',
      },
    },
  }));
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'maintenance' | 'protection' | 'ticker' | 'sound' | 'contact' | 'social' | 'hero' | 'uploader' | 'system'>('general');
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [showMaintenancePreview, setShowMaintenancePreview] = useState(false);
  const [heroSubTab, setHeroSubTab] = useState<'headlines' | 'console' | 'liveui' | 'server' | 'dock'>('headlines');
  const [heroPreviewTab, setHeroPreviewTab] = useState<'code' | 'preview' | 'server'>('code');
  const [newSpecTag, setNewSpecTag] = useState('');
  const [newServerFeatAr, setNewServerFeatAr] = useState('');
  const [newServerFeatEn, setNewServerFeatEn] = useState('');

  // Sync state if settings update from remote
  useEffect(() => {
    if (settings) {
      setFormData((prev) => ({
        ...prev,
        ...settings,
        maintenance: {
          ...(prev.maintenance || {}),
          ...(settings.maintenance || {}),
          enabled: settings.maintenance?.enabled !== undefined ? settings.maintenance.enabled : (settings.maintenanceMode ?? false),
          displayMode: settings.maintenance?.displayMode || 'full_screen',
        },
        contentProtection: {
          ...(prev.contentProtection || {}),
          ...(settings.contentProtection || {}),
          enabled: settings.contentProtection?.enabled ?? true,
        },
      }));
    }
  }, [settings]);

  // Instant toggle and direct save for maintenance mode
  const handleInstantToggleMaintenance = async (newEnabled: boolean, displayModeOverride?: 'full_screen' | 'banner') => {
    const targetMode = displayModeOverride || formData.maintenance?.displayMode || 'full_screen';
    const updatedMaintenance = {
      ...(formData.maintenance || {
        title: { ar: 'الموقع تحت الصيانة والتحديث الدوري', en: 'System Maintenance & Upgrades in Progress' },
        message: { ar: 'نقوم حالياً بإجراء تحديثات دورية وتطويرات لتحسين تجربة المستخدم.', en: 'We are performing routine upgrades and performance improvements.' },
        allowAdminLogin: true,
        showSocialLinks: true,
      }),
      enabled: newEnabled,
      displayMode: targetMode,
      updatedAt: new Date().toISOString(),
    };

    setFormData((prev) => ({
      ...prev,
      maintenanceMode: newEnabled,
      maintenance: updatedMaintenance,
    }));

    try {
      await toggleMaintenanceMode(newEnabled, targetMode);
    } catch {
      showToast(isAr ? 'فشل تحديث وضع الصيانة' : 'Failed to update maintenance mode', 'error');
    }
  };

  // Welcome sound preview state
  const [isTestingSound, setIsTestingSound] = useState(false);
  const [playingToneStyle, setPlayingToneStyle] = useState<string | null>(null);

  const handleTestSound = async (styleOverride?: WelcomeSoundConfig['style'], customUrlOverride?: string) => {
    const targetStyle = styleOverride || formData.welcomeSound?.style || 'zen';
    const targetVolume = formData.welcomeSound?.volume ?? 0.35;
    const targetUrl = customUrlOverride !== undefined ? customUrlOverride : formData.welcomeSound?.customAudioUrl;
    setIsTestingSound(true);
    setPlayingToneStyle(targetStyle);
    try {
      await testWelcomeSound(targetStyle, targetVolume, targetUrl);
    } catch {
      showToast(isAr ? 'فشل تشغيل الصوت التجريبي' : 'Failed to play preview sound', 'error');
    } finally {
      setTimeout(() => {
        setIsTestingSound(false);
        setPlayingToneStyle(null);
      }, 2500);
    }
  };

  // Uploader testing state
  const [isTestingEndpoint, setIsTestingEndpoint] = useState(false);
  const [testResult, setTestResult] = useState<{
    success?: boolean;
    message?: string;
    statusCode?: number;
    extractedUrl?: string;
    rawResponse?: string;
  } | null>(null);
  const [copiedPhpScript, setCopiedPhpScript] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await cmsService.saveSettings(formData);
      showToast(
        isAr ? 'تم حفظ وتحديث إعدادات الموقع بنجاح!' : 'Site settings updated successfully!',
        'success'
      );
    } catch {
      showToast(isAr ? 'فشل حفظ الإعدادات' : 'Failed to save settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(formData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `mohamed_gomaa_cms_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast(isAr ? 'تم تحميل ملف النسخة الاحتياطية' : 'Backup downloaded', 'info');
  };

  const handleReset = async () => {
    try {
      await resetToDefaults();
      showToast(isAr ? 'تمت استعادة الإعدادات الافتراضية بنجاح!' : 'Reset to default data completed!', 'success');
      setShowResetDialog(false);
    } catch {
      showToast(isAr ? 'فشل الاستعادة' : 'Reset failed', 'error');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header with Save & Action buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'الإعدادات العامة وهوية الموقع' : 'Global Settings & Identity'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'تخصيص بيانات الاتصال، روابط السوشيال ميديا، نصوص الواجهة، والنسخ الاحتياطي.'
              : 'Configure brand identity, contact points, social profiles, and SEO.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
            title={isAr ? 'تصدير نسخة احتياطية' : 'Export Backup'}
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ التعديلات' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs Bar (Icon-Only with Hover Tooltips for Fast Access) */}
      <div
        id="settings-tabs-navbar"
        className="flex items-center justify-start sm:justify-center flex-wrap gap-2 p-2 sm:p-2.5 rounded-2xl bg-[#111318] border border-white/10 shadow-lg shadow-black/40"
      >
        {[
          { id: 'general', labelAr: 'البيانات الأساسية وSEO', labelEn: 'General & SEO', icon: Globe },
          { id: 'protection', labelAr: 'حماية الصور ومكافحة السرقة', labelEn: 'Content & Image Protection', icon: ShieldAlert },
          { id: 'maintenance', labelAr: 'وضع الصيانة والتحديث', labelEn: 'Maintenance Mode', icon: Wrench },
          { id: 'sound', labelAr: 'نغمة الدخول الهادئة', labelEn: 'Welcome Sound & Chime', icon: Volume2 },
          { id: 'uploader', labelAr: 'خادم الرفع (store.hea-eg.com)', labelEn: 'Upload Server (PHP)', icon: Server },
          { id: 'ticker', labelAr: 'الشريط الإخباري المتحرك', labelEn: 'News Ticker Bar', icon: Flame },
          { id: 'contact', labelAr: 'معلومات التواصل', labelEn: 'Contact Info', icon: Phone },
          { id: 'social', labelAr: 'السوشيال ميديا ومعارض الأعمال', labelEn: 'Social & Profiles', icon: Share2 },
          { id: 'hero', labelAr: 'الواجهة الرئيسية (Hero)', labelEn: 'Hero Header', icon: Sparkles },
          { id: 'system', labelAr: 'النظام والنسخ الاحتياطي', labelEn: 'System & Backup', icon: Shield },
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          const label = isAr ? tab.labelAr : tab.labelEn;

          return (
            <div key={tab.id} className="relative group">
              <button
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                aria-label={label}
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all duration-200 relative ${
                  isActive
                    ? 'bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-105'
                    : 'bg-[#181a20] text-[#9297A3] hover:text-white hover:bg-white/10 border border-white/5 hover:border-white/20 hover:scale-105'
                }`}
              >
                <IconComp className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-[#9297A3] group-hover:text-indigo-400'}`} />
                {isActive && (
                  <span className="absolute -bottom-1 w-2 h-0.5 rounded-full bg-indigo-300 shadow-[0_0_8px_rgba(165,180,252,0.8)]" />
                )}
              </button>

              {/* Hover Tooltip showing Section Name */}
              <div
                role="tooltip"
                className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center pointer-events-none z-50 transition-all duration-200"
              >
                <div className="px-3 py-1.5 rounded-xl bg-zinc-950/95 border border-white/20 text-white text-xs font-semibold whitespace-nowrap shadow-2xl shadow-black/90 backdrop-blur-md">
                  {label}
                </div>
                <div className="w-2 h-1 bg-zinc-950/95 border-b border-r border-white/20 rotate-45 -mt-0.5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tab: Content & Image Protection Anti-Theft */}
      {activeTab === 'protection' && (
        <ProtectionSettingsTab
          formData={formData}
          setFormData={setFormData}
          language={language}
        />
      )}

      {/* Tab: Maintenance Mode Configuration */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          {/* Status & Master Toggle Card */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/5">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl ${formData.maintenance?.enabled ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-arabic">
                      {isAr ? 'التحكم في وضع الصيانة والتحديث' : 'Maintenance & Upgrades Control'}
                    </h2>
                    <p className="text-xs text-[#9297A3]">
                      {isAr
                        ? 'تفعيل صفحة الصيانة الشاملة أو شريط التنبيه العلوي وتحديد موعد الانتهاء وقنوات التواصل.'
                        : 'Enable full-screen maintenance mode or top notice banner with live countdown and contact channels.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Master Switch & Actions */}
              <div className="flex items-center flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowMaintenancePreview(true)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isAr ? 'معاينة صفحة الصيانة' : 'Preview Screen'}</span>
                </button>

                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  formData.maintenance?.enabled
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {formData.maintenance?.enabled
                    ? (isAr ? 'وضع الصيانة مُفعل' : 'Maintenance Active')
                    : (isAr ? 'الموقع متاح (Online)' : 'Site is Online')}
                </span>

                <button
                  type="button"
                  onClick={() => handleInstantToggleMaintenance(!formData.maintenance?.enabled)}
                  className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    formData.maintenance?.enabled ? 'bg-amber-500' : 'bg-zinc-700'
                  }`}
                  title={isAr ? 'تبديل وحفظ فوري' : 'Toggle & Save Instantly'}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      formData.maintenance?.enabled ? (isAr ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Display Mode Selection Cards */}
            <div className="space-y-2 text-start">
              <label className="text-xs font-bold text-zinc-300">
                {isAr ? 'نوع وضع الصيانة المعروض للزوار:' : 'Maintenance Display Type for Visitors:'}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Option 1: Full-Screen Lockout */}
                <div
                  onClick={() => {
                    const newMode = 'full_screen';
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        displayMode: newMode,
                      },
                    }));
                    if (formData.maintenance?.enabled) {
                      handleInstantToggleMaintenance(true, newMode);
                    }
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    (formData.maintenance?.displayMode || 'full_screen') === 'full_screen'
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-950/20'
                      : 'bg-[#08090B] border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-white font-arabic">
                        {isAr ? 'قفل كامل بصفحة صيانة فخمة (مستحسن)' : 'Full-Screen Maintenance Page (Recommended)'}
                      </span>
                    </div>
                    {(formData.maintenance?.displayMode || 'full_screen') === 'full_screen' && (
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-arabic">
                    {isAr
                      ? 'حجب تصفح الموقع بالكامل للزوار وعرض شاشة صيانة عصرية ومؤقت تنازلي وقنوات تواصل مباشر، مع إمكانية دخول الإدارة.'
                      : 'Replaces the entire website for visitors with a dedicated maintenance page, live countdown, and direct contact buttons.'}
                  </p>
                </div>

                {/* Option 2: Top Notification Banner */}
                <div
                  onClick={() => {
                    const newMode = 'banner';
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        displayMode: newMode,
                      },
                    }));
                    if (formData.maintenance?.enabled) {
                      handleInstantToggleMaintenance(true, newMode);
                    }
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    formData.maintenance?.displayMode === 'banner'
                      ? 'bg-indigo-500/10 border-indigo-500/50 shadow-lg shadow-indigo-950/20'
                      : 'bg-[#08090B] border-white/10 hover:border-white/20 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-bold text-white font-arabic">
                        {isAr ? 'شريط تنبيهي أعلى الموقع فقط' : 'Top Notice Banner Only'}
                      </span>
                    </div>
                    {formData.maintenance?.displayMode === 'banner' && (
                      <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-arabic">
                    {isAr
                      ? 'إظهار شريط إشعار بارز في أعلى الموقع مع إبقاء كافة الأقسام والمشاريع متاحة للتصفح كالمعتاد.'
                      : 'Displays an interactive banner at the top while keeping all pages and portfolio projects publicly accessible.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Custom Titles (AR / EN) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'عنوان صفحة الصيانة (عربي)' : 'Maintenance Title (Arabic)'}
                </label>
                <input
                  type="text"
                  value={formData.maintenance?.title?.ar || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        title: {
                          ar: e.target.value,
                          en: prev.maintenance?.title?.en || '',
                        },
                      },
                    }))
                  }
                  placeholder="الموقع تحت الصيانة والتحديث الدوري"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'عنوان صفحة الصيانة (إنجليزي)' : 'Maintenance Title (English)'}
                </label>
                <input
                  type="text"
                  value={formData.maintenance?.title?.en || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        title: {
                          ar: prev.maintenance?.title?.ar || '',
                          en: e.target.value,
                        },
                      },
                    }))
                  }
                  placeholder="System Maintenance & Upgrades in Progress"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Custom Messages (AR / EN) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'نص ورسالة الصيانة التوضيحية (عربي)' : 'Maintenance Message (Arabic)'}
                </label>
                <textarea
                  rows={3}
                  value={formData.maintenance?.message?.ar || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        message: {
                          ar: e.target.value,
                          en: prev.maintenance?.message?.en || '',
                        },
                      },
                    }))
                  }
                  placeholder="نقوم حالياً بإجراء تحديثات دورية وتطويرات لتحسين تجربة المستخدم..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'نص ورسالة الصيانة التوضيحية (إنجليزي)' : 'Maintenance Message (English)'}
                </label>
                <textarea
                  rows={3}
                  value={formData.maintenance?.message?.en || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        message: {
                          ar: prev.maintenance?.message?.ar || '',
                          en: e.target.value,
                        },
                      },
                    }))
                  }
                  placeholder="We are currently performing routine upgrades and performance improvements..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500 leading-relaxed"
                />
              </div>
            </div>

            {/* Estimated End Time & Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isAr ? 'موعد انتهاء الصيانة التقريبي (للعداد التنازلي)' : 'Estimated End Date & Time (Countdown)'}</span>
                  </span>
                  {formData.maintenance?.estimatedEndTime && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          maintenance: {
                            ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                            estimatedEndTime: '',
                          },
                        }))
                      }
                      className="text-[10px] text-rose-400 hover:text-rose-300 font-arabic"
                    >
                      {isAr ? 'مسح الموعد' : 'Clear Date'}
                    </button>
                  )}
                </label>
                <input
                  type="datetime-local"
                  value={formData.maintenance?.estimatedEndTime || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maintenance: {
                        ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                        estimatedEndTime: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
                <p className="text-[10px] text-zinc-400 font-arabic">
                  {isAr
                    ? 'عند تعيين موعد، سيظهر عداد تنازلي تفاعلي أنيق للزوار في صفحة الصيانة.'
                    : 'Setting an end time displays a live interactive countdown timer on the maintenance page.'}
                </p>
              </div>

              {/* Admin Access & Options */}
              <div className="space-y-3 text-start p-4 rounded-2xl bg-[#08090B] border border-white/5">
                <label className="text-xs font-bold text-zinc-200 block font-arabic">
                  {isAr ? 'خيارات إضافية لصفحة الصيانة' : 'Maintenance Page Options'}
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.maintenance?.allowAdminLogin !== false}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maintenance: {
                          ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                          allowAdminLogin: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded border-white/20 bg-[#111318] text-amber-500 focus:ring-amber-400"
                  />
                  <span className="text-xs text-zinc-300 font-arabic">
                    {isAr ? 'إظهار زر تسجيل دخول الإدارة في صفحة الصيانة' : 'Display Admin Login button on maintenance page'}
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.maintenance?.showSocialLinks !== false}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maintenance: {
                          ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                          showSocialLinks: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded border-white/20 bg-[#111318] text-amber-500 focus:ring-amber-400"
                  />
                  <span className="text-xs text-zinc-300 font-arabic">
                    {isAr ? 'عرض روابط شبكات التواصل الاجتماعي في صفحة الصيانة' : 'Display social links on maintenance page'}
                  </span>
                </label>
              </div>
            </div>

            {/* Emergency Contact Overrides */}
            <div className="pt-4 border-t border-white/5 space-y-3 text-start">
              <h3 className="text-xs font-bold text-zinc-300 flex items-center gap-2 font-arabic">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>{isAr ? 'بيانات التواصل المباشر في صفحة الصيانة (واتساب، هاتف، بريد)' : 'Direct Contact Points on Maintenance Page'}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-arabic">{isAr ? 'رقم الواتساب' : 'WhatsApp Number'}</label>
                  <input
                    type="text"
                    value={formData.maintenance?.whatsapp || formData.whatsappNumber || '+201096123416'}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maintenance: {
                          ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                          whatsapp: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-arabic">{isAr ? 'رقم الهاتف' : 'Phone Call'}</label>
                  <input
                    type="text"
                    value={formData.maintenance?.contactPhone || formData.contactPhone || '+201096123416'}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maintenance: {
                          ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                          contactPhone: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-arabic">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</label>
                  <input
                    type="email"
                    value={formData.maintenance?.contactEmail || formData.contactEmail || 'mohamed.elhon@gmail.com'}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maintenance: {
                          ...(prev.maintenance || { enabled: false, title: { ar: '', en: '' }, message: { ar: '', en: '' } }),
                          contactEmail: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Maintenance Screen Live Preview Modal */}
          {showMaintenancePreview && (
            <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4">
              <div className="w-full max-w-5xl h-[85vh] rounded-3xl bg-[#08090B] border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden relative">
                {/* Preview Header */}
                <div className="p-4 bg-[#111318] border-b border-white/10 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                    <span className="text-xs font-bold text-white font-arabic">
                      {isAr ? 'معاينة حية: هكذا تظهر صفحة الصيانة لزوار الموقع' : 'Live Preview: Maintenance Screen as Visitors See It'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMaintenancePreview(false)}
                    className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all text-xs font-bold px-3"
                  >
                    {isAr ? 'إغلاق المعاينة' : 'Close Preview'}
                  </button>
                </div>

                {/* Preview Content */}
                <div className="flex-1 overflow-y-auto">
                  <MaintenanceScreen
                    language={language}
                    onToggleLanguage={() => {}}
                    maintenanceConfig={formData.maintenance}
                    settings={formData as any}
                    onOpenAdminLogin={() => {
                      showToast(isAr ? 'هذا زر تجريبي في المعاينة' : 'Demo button in preview mode', 'info');
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Welcome Sound & Ambient Chime Management */}
      {activeTab === 'sound' && (
        <div className="space-y-6">
          {/* Main Sound Control Card */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-white font-arabic">
                    {isAr ? 'التحكم في النغمة الترحيبية عند الدخول (Welcome Chime)' : 'Welcome Chime & Entrance Sound Controls'}
                  </h2>
                </div>
                <p className="text-xs text-[#9297A3]">
                  {isAr
                    ? 'نغمة صوتية خافتة ومريحة للأذن تصدر بنقاء فائق (Web Audio Synthesizer) فور دخول الزائر للموقع لإضفاء طابع تفاعلي وجمالي هادئ.'
                    : 'A soothing, crystal-clear entrance chime played subtly upon initial website visit using Web Audio Synthesis.'}
                </p>
              </div>

              {/* Master Sound Switch */}
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold ${formData.welcomeSound?.enabled !== false ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {formData.welcomeSound?.enabled !== false
                    ? (isAr ? 'النغمة مفعلة وتعمل' : 'Sound Active')
                    : (isAr ? 'النغمة معطلة ومكتومة' : 'Sound Muted')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      welcomeSound: {
                        ...(prev.welcomeSound || {
                          enabled: true,
                          style: 'zen',
                          volume: 0.35,
                          playMode: 'once_per_session',
                        }),
                        enabled: !(prev.welcomeSound?.enabled !== false),
                      },
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    formData.welcomeSound?.enabled !== false ? 'bg-emerald-500' : 'bg-zinc-800'
                  }`}
                  aria-label="Toggle Welcome Sound"
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      formData.welcomeSound?.enabled !== false ? (isAr ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Sound Style Presets Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-200 font-arabic flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isAr ? 'اختر نمط النغمة الترحيبية (Sound Style):' : 'Select Welcome Chime Style:'}</span>
                </label>
                <span className="text-[11px] text-[#9297A3]">
                  {isAr ? 'انقر على "استمع" لتجربة النغمة فوراً' : 'Click "Preview" to hear each tone'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {[
                  {
                    id: 'zen' as const,
                    titleAr: 'نغمة زين كريستالية (Zen Crystal Bell)',
                    titleEn: 'Zen Crystal Bell (528Hz Solfeggio)',
                    descAr: 'نغمة رنين خافتة بتردد 528Hz متناغمة ومريحة للأعصاب، صُممت خصيصاً للترحيب الهادئ المريح.',
                    descEn: 'Harmonic 528Hz bell chimes with soft exponential decay for a calm, luxury feel.',
                    icon: Sparkles,
                    badge: isAr ? 'موصى به' : 'Recommended',
                    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
                  },
                  {
                    id: 'marimba' as const,
                    titleAr: 'ماريمبا وقيثارة ناعمة (Soft Marimba & Harp)',
                    titleEn: 'Soft Acoustic Marimba & Harp',
                    descAr: 'تدرج نغمي خشبي دافئ يجمع بين الماريمبا وأوتار القيثارة لإحساس ترحيبي عضوي ولطيف.',
                    descEn: 'Warm wooden arpeggio chords with organic resonance and gentle acoustic decay.',
                    icon: Music,
                    badge: isAr ? 'دافئ وطبيعي' : 'Warm Acoustic',
                    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                  },
                  {
                    id: 'modern' as const,
                    titleAr: 'وميض تقني عصري (Modern Tech Shimmer)',
                    titleEn: 'Modern Tech Shimmer',
                    descAr: 'نغمة تقنية عالية النقاء والأناقة تناسب ستوديوهات التصميم والبرمجة الحديثة.',
                    descEn: 'Futuristic crystalline overtone ping designed for sleek modern studios.',
                    icon: Zap,
                    badge: isAr ? 'عصري وذكي' : 'Futuristic',
                    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
                  },
                  {
                    id: 'ambient' as const,
                    titleAr: 'تناغم محيطي دافئ (Ambient Warm Bloom)',
                    titleEn: 'Ambient Warm Bloom Chord',
                    descAr: 'كورد موسيقي محيطي خافت يتصاعد بنعومة بالغة ثم يتلاشى بسلام وأناقة.',
                    descEn: 'Deep cinematic ambient pad swell that gently fades into the background.',
                    icon: Radio,
                    badge: isAr ? 'سينمائي عميق' : 'Cinematic Pad',
                    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
                  },
                  {
                    id: 'custom' as const,
                    titleAr: 'ملف صوتي خارجي مخصص (Custom Audio File)',
                    titleEn: 'Custom Audio File (MP3 / WAV)',
                    descAr: 'تشغيل ملف صوتي خاص بك عبر إدخال رابطه المباشر من سيرفرك أو استضافتك.',
                    descEn: 'Play any custom sound file from your own server URL.',
                    icon: Disc,
                    badge: isAr ? 'مخصص' : 'Custom URL',
                    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
                  },
                ].map((preset) => {
                  const isSelected = (formData.welcomeSound?.style || 'zen') === preset.id;
                  const isThisPlaying = isTestingSound && playingToneStyle === preset.id;
                  const PresetIcon = preset.icon;

                  return (
                    <div
                      key={preset.id}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          welcomeSound: {
                            ...(prev.welcomeSound || {
                              enabled: true,
                              volume: 0.35,
                              playMode: 'once_per_session',
                            }),
                            style: preset.id,
                          },
                        }))
                      }
                      className={`p-4 rounded-2xl cursor-pointer transition-all relative flex flex-col justify-between gap-3 border ${
                        isSelected
                          ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-950/50 ring-1 ring-indigo-500/40'
                          : 'bg-[#08090B] border-white/5 hover:border-white/15 hover:bg-white/[0.02]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                isSelected ? 'bg-indigo-600 text-white' : 'bg-white/5 text-zinc-400'
                              }`}
                            >
                              <PresetIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <h3 className="text-xs font-bold text-white font-arabic">
                                {isAr ? preset.titleAr : preset.titleEn}
                              </h3>
                            </div>
                          </div>

                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${preset.badgeColor}`}>
                            {preset.badge}
                          </span>
                        </div>

                        <p className="text-[11px] text-[#9297A3] leading-relaxed">
                          {isAr ? preset.descAr : preset.descEn}
                        </p>
                      </div>

                      {/* Bottom Action / Preview */}
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          <div
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-indigo-400 bg-indigo-500' : 'border-zinc-600 bg-transparent'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <span className="text-[11px] font-semibold text-zinc-300">
                            {isSelected ? (isAr ? 'النمط المحدد' : 'Selected') : (isAr ? 'تحديد' : 'Select')}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTestSound(preset.id)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                            isThisPlaying
                              ? 'bg-emerald-600 text-white shadow-md animate-pulse'
                              : 'bg-white/10 hover:bg-white/15 text-zinc-200 hover:text-white'
                          }`}
                        >
                          <Play className={`w-3 h-3 ${isThisPlaying ? 'animate-bounce' : ''}`} />
                          <span>{isThisPlaying ? (isAr ? 'جاري العزف...' : 'Playing...') : isAr ? 'استمع' : 'Preview'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom URL Field (Only if 'custom' style is chosen) */}
            {formData.welcomeSound?.style === 'custom' && (
              <div className="p-4 rounded-2xl bg-[#08090B] border border-indigo-500/30 space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <Disc className="w-4 h-4 text-indigo-400" />
                  <label className="text-xs font-bold text-white font-arabic">
                    {isAr ? 'رابط ملف الصوت الخارجي (MP3 / WAV URL):' : 'Custom Audio File URL:'}
                  </label>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={formData.welcomeSound?.customAudioUrl || ''}
                    placeholder="https://store.hea-eg.com/upload/your-welcome-chime.mp3"
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        welcomeSound: {
                          ...(prev.welcomeSound || {
                            enabled: true,
                            style: 'custom',
                            volume: 0.35,
                            playMode: 'once_per_session',
                          }),
                          customAudioUrl: e.target.value,
                        },
                      }))
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono text-left"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => handleTestSound('custom', formData.welcomeSound?.customAudioUrl)}
                    disabled={!formData.welcomeSound?.customAudioUrl}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-md"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isAr ? 'اختبار الرابط الصوتي' : 'Test Audio Link'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-[#9297A3]">
                  {isAr
                    ? 'نصيحة: يمكنك رفع ملف الصوت الخاص بك عبر تبويب "خادم الرفع" ونسخ الرابط المباشر ووضعه هنا.'
                    : 'Tip: You can upload your audio file in the Upload Server tab and paste the direct file link here.'}
                </p>
              </div>
            )}

            {/* Volume & Frequency Controls Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Volume Slider */}
              <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
                    {Number(formData.welcomeSound?.volume ?? 0.35) === 0 ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : Number(formData.welcomeSound?.volume ?? 0.35) < 0.5 ? (
                      <Volume1 className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>{isAr ? 'مستوى الصوت (Volume Level)' : 'Volume Level'}</span>
                  </label>
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold">
                    {Math.round((formData.welcomeSound?.volume ?? 0.35) * 100)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0.05"
                  max="1.0"
                  step="0.05"
                  value={formData.welcomeSound?.volume ?? 0.35}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      welcomeSound: {
                        ...(prev.welcomeSound || {
                          enabled: true,
                          style: 'zen',
                          playMode: 'once_per_session',
                        }),
                        volume: parseFloat(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-indigo-500 cursor-pointer h-2 bg-zinc-800 rounded-lg appearance-none"
                />

                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                  <span>{isAr ? '5% (خافت جداً)' : '5% Very Soft'}</span>
                  <span>{isAr ? '35% (مثالي هادئ)' : '35% Optimal'}</span>
                  <span>{isAr ? '100% (أعلى صوت)' : '100% Max'}</span>
                </div>
              </div>

              {/* Playback Frequency Mode */}
              <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-2.5">
                <label className="text-xs font-semibold text-zinc-300 block text-start">
                  {isAr ? 'تكرار تشغيل النغمة (Playback Frequency)' : 'Playback Frequency Rule'}
                </label>

                <select
                  value={formData.welcomeSound?.playMode || 'once_per_session'}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      welcomeSound: {
                        ...(prev.welcomeSound || {
                          enabled: true,
                          style: 'zen',
                          volume: 0.35,
                        }),
                        playMode: e.target.value as 'once_per_session' | 'always',
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="once_per_session">
                    {isAr
                      ? 'مرة واحدة فقط لكل جلسة تصفح (موصى بها لمنع الإزعاج أثناء التنقل)'
                      : 'Once per browsing session (Recommended to avoid disturbance)'}
                  </option>
                  <option value="always">
                    {isAr
                      ? 'تشغيل مع كل زيارة / تحديث للصفحة (في كل مرة يفتح الزائر الموقع)'
                      : 'Always play on every page refresh or new visit'}
                  </option>
                </select>

                <p className="text-[11px] text-[#9297A3]">
                  {isAr
                    ? 'وضع "مرة واحدة لكل جلسة" يتذكر أن الزائر سمع النغمة بالفعل ولن يكررها عند تحديث التبويب أثناء التصفح.'
                    : 'The session mode ensures visitors enjoy a welcoming tone without repetitive interruptions during navigation.'}
                </p>
              </div>
            </div>

            {/* Live Audio Studio Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/50 via-[#111318] to-purple-950/40 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 h-4">
                    {[...Array(6)].map((_, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-full transition-all duration-300 ${
                          isTestingSound
                            ? 'bg-indigo-400 animate-pulse'
                            : 'bg-zinc-600 h-2'
                        }`}
                        style={{
                          height: isTestingSound ? `${Math.max(4, ((i % 3) + 1) * 6)}px` : '4px',
                          animationDelay: `${i * 120}ms`,
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-white font-arabic">
                    {isAr ? 'استوديو تجربة النغمة بالإعدادات المحددة حالياً' : 'Live Sound Test Studio'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-300">
                  {isAr
                    ? `النمط: ${
                        formData.welcomeSound?.style === 'zen'
                          ? 'زين كريستالي'
                          : formData.welcomeSound?.style === 'marimba'
                          ? 'ماريمبا وقيثارة'
                          : formData.welcomeSound?.style === 'modern'
                          ? 'وميض تقني'
                          : formData.welcomeSound?.style === 'ambient'
                          ? 'تناغم محيطي'
                          : 'ملف خارجي'
                      } | مستوى الصوت: ${Math.round((formData.welcomeSound?.volume ?? 0.35) * 100)}%`
                    : `Style: ${formData.welcomeSound?.style || 'zen'} | Volume: ${Math.round((formData.welcomeSound?.volume ?? 0.35) * 100)}%`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleTestSound()}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
                  isTestingSound
                    ? 'bg-emerald-600 text-white shadow-emerald-900/50 animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/40'
                }`}
              >
                <Play className={`w-4 h-4 ${isTestingSound ? 'animate-spin' : ''}`} />
                <span>
                  {isTestingSound
                    ? (isAr ? 'جاري عزف النغمة الترحيبية...' : 'Playing Welcome Chime...')
                    : isAr
                    ? '🔊 تجربة النغمة الآن'
                    : '🔊 Test Current Sound Now'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab: News Ticker Management */}
      {activeTab === 'ticker' && (
        <div className="space-y-6">
          {/* Main Ticker Control Card */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-bold text-white font-arabic">
                    {isAr ? 'التحكم في الشريط الإخباري (News Ticker Bar)' : 'News Ticker Bar Controls'}
                  </h2>
                </div>
                <p className="text-xs text-[#9297A3]">
                  {isAr
                    ? 'شريط إعلاني وإخباري متحرك يظهر في أعلى الموقع للإعلان عن العروض، التحديثات، والخدمات الجديدة.'
                    : 'Animated marquee news bar at the top of the website for announcements and updates.'}
                </p>
              </div>

              {/* Master Switch */}
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold ${formData.newsTicker?.enabled ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {formData.newsTicker?.enabled
                    ? (isAr ? 'الشريط مفعل ويعمل' : 'Ticker Active')
                    : (isAr ? 'الشريط معطل ومخفي' : 'Ticker Disabled')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      newsTicker: {
                        ...(prev.newsTicker || {
                          enabled: true,
                          label: { ar: 'آخر الأخبار', en: 'Latest News' },
                          items: [],
                        }),
                        enabled: !prev.newsTicker?.enabled,
                      },
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    formData.newsTicker?.enabled ? 'bg-emerald-500' : 'bg-zinc-800'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      formData.newsTicker?.enabled ? (isAr ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* General Ticker Configuration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Header Title (AR) */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'عنوان / ترويسة الشريط (عربي)' : 'Ticker Label (Arabic)'}
                </label>
                <input
                  type="text"
                  value={formData.newsTicker?.label?.ar || ''}
                  placeholder="آخر الأخبار والإعلانات"
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      newsTicker: {
                        ...(prev.newsTicker || { enabled: true, items: [] }),
                        label: {
                          ar: e.target.value,
                          en: prev.newsTicker?.label?.en || 'Latest Updates',
                        },
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Header Title (EN) */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'عنوان الشريط (إنجليزي)' : 'Ticker Label (English)'}
                </label>
                <input
                  type="text"
                  value={formData.newsTicker?.label?.en || ''}
                  placeholder="Latest Updates"
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      newsTicker: {
                        ...(prev.newsTicker || { enabled: true, items: [] }),
                        label: {
                          ar: prev.newsTicker?.label?.ar || 'آخر الأخبار',
                          en: e.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Icon Selector */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'أيقونة ترويسة الشريط' : 'Header Icon'}
                </label>
                <select
                  value={formData.newsTicker?.icon || 'Flame'}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      newsTicker: {
                        ...(prev.newsTicker || { enabled: true, items: [] }),
                        icon: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Flame">🔥 لهب (Flame)</option>
                  <option value="Sparkles">✨ بريق (Sparkles)</option>
                  <option value="Megaphone">📢 مكبر صوت (Megaphone)</option>
                  <option value="Bell">🔔 جرس (Bell)</option>
                  <option value="Zap">⚡ صاعقة (Zap)</option>
                  <option value="Radio">📻 إذاعة (Radio)</option>
                  <option value="Tag">🏷️ وسم (Tag)</option>
                </select>
              </div>

              {/* Speed Selector */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'سرعة حركة الشريط' : 'Scroll Speed'}
                </label>
                <select
                  value={formData.newsTicker?.speed || 'normal'}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      newsTicker: {
                        ...(prev.newsTicker || { enabled: true, items: [] }),
                        speed: e.target.value as 'slow' | 'normal' | 'fast',
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="slow">{isAr ? 'هادئ جداً ومريح للقراءة (بطيء)' : 'Very Calm & Slow'}</option>
                  <option value="normal">{isAr ? 'متوسط ومثالي للقراءة (موصى به)' : 'Normal & Balanced'}</option>
                  <option value="fast">{isAr ? 'سريع وحيوي' : 'Fast & Energetic'}</option>
                </select>
              </div>
            </div>

            {/* Pause on Hover Option */}
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="pauseOnHover"
                checked={formData.newsTicker?.pauseOnHover !== false}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    newsTicker: {
                      ...(prev.newsTicker || { enabled: true, items: [] }),
                      pauseOnHover: e.target.checked,
                    },
                  }))
                }
                className="w-4 h-4 rounded text-indigo-600 bg-[#08090B] border-white/20 focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="pauseOnHover" className="text-xs text-zinc-300 font-medium cursor-pointer">
                {isAr
                  ? 'إيقاف حركة الشريط تلقائياً عند تمرير مؤشر الفأرة (Pause on Hover)'
                  : 'Pause scrolling when user hovers over the ticker'}
              </label>
            </div>

            {/* Live Ticker Preview Inside Admin */}
            <div className="p-4 rounded-2xl bg-[#08090B] border border-indigo-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-indigo-400 flex items-center gap-1.5 font-arabic">
                  <Radio className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
                  {isAr ? 'معاينة حية للشريط الإخباري:' : 'Live Ticker Preview:'}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {formData.newsTicker?.items?.filter(i => i.active !== false).length || 0} {isAr ? 'أخبار نشطة' : 'active items'}
                </span>
              </div>

              {formData.newsTicker?.enabled ? (
                <div className="h-10 rounded-xl bg-slate-900 border border-indigo-500/20 px-3 flex items-center gap-3 overflow-hidden text-xs">
                  <div className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center gap-1 shrink-0">
                    <Flame className="w-3 h-3 text-amber-300" />
                    <span>{formData.newsTicker?.label?.[language] || (isAr ? 'آخر الأخبار' : 'Latest')}</span>
                  </div>
                  <div className="flex-1 overflow-hidden whitespace-nowrap text-zinc-300 text-[11px] font-arabic flex items-center gap-4">
                    {(formData.newsTicker?.items || []).filter(i => i.active !== false).slice(0, 3).map((item, i) => (
                      <span key={item.id || i} className="inline-flex items-center gap-1.5 shrink-0">
                        {item.badge?.[language] && (
                          <span className="px-1.5 py-0.2 rounded bg-indigo-500/30 text-indigo-300 text-[9px]">
                            {item.badge[language]}
                          </span>
                        )}
                        <span>{item.text?.[language] || item.text?.ar}</span>
                        <span className="text-indigo-500/50">✦</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-10 rounded-xl bg-zinc-900/50 border border-white/5 flex items-center justify-center text-xs text-zinc-500">
                  {isAr ? 'الشريط الإخباري معطل حالياً' : 'Ticker is currently disabled'}
                </div>
              )}
            </div>
          </div>

          {/* News Items List & CRUD */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white font-arabic flex items-center gap-2">
                  <Tag className="w-4 h-4 text-cyan-400" />
                  <span>{isAr ? 'قائمة الأخبار والإعلانات المعروضة' : 'News & Announcements Items'}</span>
                </h3>
                <p className="text-xs text-[#9297A3] mt-0.5">
                  {isAr
                    ? 'يمكنك إضافة عدد غير محدود من الأخبار، التحكم في ترتيبها، وتفعيلها أو إخفائها بسهولة.'
                    : 'Add unlimited announcements, reorder, link to sections, and toggle visibility.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const newItem: NewsTickerItem = {
                    id: `ticker-${Date.now()}`,
                    text: {
                      ar: 'خبر جديد: أدخل تفاصيل الإعلان أو التحديث هنا',
                      en: 'New announcement: Enter your update details here',
                    },
                    badge: {
                      ar: 'جديد',
                      en: 'New',
                    },
                    link: '#contact',
                    icon: 'Sparkles',
                    active: true,
                  };
                  setFormData((prev) => ({
                    ...prev,
                    newsTicker: {
                      ...(prev.newsTicker || { enabled: true, label: { ar: 'آخر الأخبار', en: 'Latest News' }, items: [] }),
                      items: [...(prev.newsTicker?.items || []), newItem],
                    },
                  }));
                  showToast(isAr ? 'تمت إضافة خبر جديد إلى الشريط' : 'New ticker item added', 'info');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-indigo-900/30"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة خبر جديد' : 'Add New Item'}</span>
              </button>
            </div>

            {/* Items Stack */}
            <div className="space-y-4">
              {(formData.newsTicker?.items || []).length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#08090B] border border-white/5 text-center space-y-3">
                  <Flame className="w-8 h-8 text-zinc-600 mx-auto" />
                  <p className="text-xs text-zinc-400 font-arabic">
                    {isAr ? 'لا توجد أخبار مضافة حالياً في الشريط الإخباري.' : 'No ticker items configured yet.'}
                  </p>
                </div>
              ) : (
                (formData.newsTicker?.items || []).map((item, index) => {
                  const isItemActive = item.active !== false;

                  const handleUpdateItem = (updates: Partial<NewsTickerItem>) => {
                    setFormData((prev) => {
                      const currentItems = [...(prev.newsTicker?.items || [])];
                      currentItems[index] = { ...currentItems[index], ...updates };
                      return {
                        ...prev,
                        newsTicker: {
                          ...(prev.newsTicker || { enabled: true, items: [] }),
                          items: currentItems,
                        },
                      };
                    });
                  };

                  const handleDeleteItem = () => {
                    setFormData((prev) => {
                      const currentItems = (prev.newsTicker?.items || []).filter((_, idx) => idx !== index);
                      return {
                        ...prev,
                        newsTicker: {
                          ...(prev.newsTicker || { enabled: true, items: [] }),
                          items: currentItems,
                        },
                      };
                    });
                    showToast(isAr ? 'تم حذف الخبر' : 'Item removed', 'info');
                  };

                  const handleMoveUp = () => {
                    if (index === 0) return;
                    setFormData((prev) => {
                      const currentItems = [...(prev.newsTicker?.items || [])];
                      const temp = currentItems[index - 1];
                      currentItems[index - 1] = currentItems[index];
                      currentItems[index] = temp;
                      return {
                        ...prev,
                        newsTicker: {
                          ...(prev.newsTicker || { enabled: true, items: [] }),
                          items: currentItems,
                        },
                      };
                    });
                  };

                  const handleMoveDown = () => {
                    const currentItems = formData.newsTicker?.items || [];
                    if (index === currentItems.length - 1) return;
                    setFormData((prev) => {
                      const list = [...(prev.newsTicker?.items || [])];
                      const temp = list[index + 1];
                      list[index + 1] = list[index];
                      list[index] = temp;
                      return {
                        ...prev,
                        newsTicker: {
                          ...(prev.newsTicker || { enabled: true, items: [] }),
                          items: list,
                        },
                      };
                    });
                  };

                  return (
                    <div
                      key={item.id || index}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                        isItemActive
                          ? 'bg-[#08090B] border-white/10 hover:border-indigo-500/40'
                          : 'bg-[#08090B]/50 border-white/5 opacity-60'
                      }`}
                    >
                      {/* Item Header Controls */}
                      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/5">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-bold flex items-center justify-center">
                            #{index + 1}
                          </span>
                          <span className="text-xs font-semibold text-zinc-300 font-arabic">
                            {isItemActive
                              ? (isAr ? 'خبر نشط ومعروض' : 'Active Announcement')
                              : (isAr ? 'خبر مخفي مؤقتاً' : 'Hidden Item')}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Toggle Active Button */}
                          <button
                            type="button"
                            onClick={() => handleUpdateItem({ active: !isItemActive })}
                            className={`p-1.5 rounded-lg border text-xs transition-colors flex items-center gap-1 ${
                              isItemActive
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                                : 'bg-zinc-800 border-white/10 text-zinc-400 hover:text-white'
                            }`}
                            title={isItemActive ? (isAr ? 'إخفاء الخبر' : 'Hide') : (isAr ? 'تفعيل وإظهار الخبر' : 'Activate')}
                          >
                            {isItemActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>

                          {/* Move Up */}
                          <button
                            type="button"
                            onClick={handleMoveUp}
                            disabled={index === 0}
                            className="p-1.5 rounded-lg bg-zinc-800/80 border border-white/5 text-zinc-400 hover:text-white disabled:opacity-30"
                            title={isAr ? 'تحريك لأعلى' : 'Move up'}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>

                          {/* Move Down */}
                          <button
                            type="button"
                            onClick={handleMoveDown}
                            disabled={index === (formData.newsTicker?.items || []).length - 1}
                            className="p-1.5 rounded-lg bg-zinc-800/80 border border-white/5 text-zinc-400 hover:text-white disabled:opacity-30"
                            title={isAr ? 'تحريك لأسفل' : 'Move down'}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Item */}
                          <button
                            type="button"
                            onClick={handleDeleteItem}
                            className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors"
                            title={isAr ? 'حذف الخبر' : 'Delete item'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Item Fields */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                        {/* Arabic Text (6 cols) */}
                        <div className="lg:col-span-6 space-y-1 text-start">
                          <label className="text-[11px] font-semibold text-zinc-400 font-arabic">
                            {isAr ? 'نص الخبر بالعربية' : 'Announcement Text (Arabic)'}
                          </label>
                          <input
                            type="text"
                            value={item.text?.ar || ''}
                            onChange={(e) =>
                              handleUpdateItem({
                                text: {
                                  ar: e.target.value,
                                  en: item.text?.en || '',
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                            placeholder="أدخل نص الخبر هنا..."
                          />
                        </div>

                        {/* English Text (6 cols) */}
                        <div className="lg:col-span-6 space-y-1 text-start">
                          <label className="text-[11px] font-semibold text-zinc-400">
                            {isAr ? 'نص الخبر بالإنجليزية' : 'Announcement Text (English)'}
                          </label>
                          <input
                            type="text"
                            value={item.text?.en || ''}
                            onChange={(e) =>
                              handleUpdateItem({
                                text: {
                                  ar: item.text?.ar || '',
                                  en: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                            placeholder="Enter announcement text in English..."
                          />
                        </div>

                        {/* Arabic Badge (3 cols) */}
                        <div className="lg:col-span-3 space-y-1 text-start">
                          <label className="text-[11px] font-semibold text-zinc-400 font-arabic">
                            {isAr ? 'الوسام / الشارة (عربي)' : 'Badge Label (AR)'}
                          </label>
                          <input
                            type="text"
                            value={item.badge?.ar || ''}
                            placeholder="مثال: جديد، عرض خاص"
                            onChange={(e) =>
                              handleUpdateItem({
                                badge: {
                                  ar: e.target.value,
                                  en: item.badge?.en || '',
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        {/* English Badge (3 cols) */}
                        <div className="lg:col-span-3 space-y-1 text-start">
                          <label className="text-[11px] font-semibold text-zinc-400">
                            {isAr ? 'الوسام (إنجليزي)' : 'Badge Label (EN)'}
                          </label>
                          <input
                            type="text"
                            value={item.badge?.en || ''}
                            placeholder="e.g. New, 20% OFF"
                            onChange={(e) =>
                              handleUpdateItem({
                                badge: {
                                  ar: item.badge?.ar || '',
                                  en: e.target.value,
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        {/* Link / URL (3 cols) */}
                        <div className="lg:col-span-3 space-y-1 text-start">
                          <label className="text-[11px] font-semibold text-zinc-400">
                            {isAr ? 'الرابط عند النقر (Link)' : 'Target Link'}
                          </label>
                          <input
                            type="text"
                            value={item.link || ''}
                            placeholder="#contact أو #services أو https://..."
                            onChange={(e) => handleUpdateItem({ link: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                          />
                        </div>

                        {/* Icon (3 cols) */}
                        <div className="lg:col-span-3 space-y-1 text-start">
                          <label className="text-[11px] font-semibold text-zinc-400">
                            {isAr ? 'أيقونة الخبر' : 'Item Icon'}
                          </label>
                          <select
                            value={item.icon || 'Sparkles'}
                            onChange={(e) => handleUpdateItem({ icon: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                          >
                            <option value="Sparkles">✨ بريق (Sparkles)</option>
                            <option value="Flame">🔥 لهب (Flame)</option>
                            <option value="Zap">⚡ صاعقة (Zap)</option>
                            <option value="ShoppingBag">🛍️ متجر (ShoppingBag)</option>
                            <option value="Video">🎬 فيديو (Video)</option>
                            <option value="Code2">💻 برمجة (Code2)</option>
                            <option value="Tag">🏷️ وسم (Tag)</option>
                            <option value="CheckCircle2">✓ إنجاز (Check)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: General & SEO */}
      {activeTab === 'general' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-5">
          <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
            {isAr ? 'هوية الموقع ومحركات البحث (SEO)' : 'Site Identity & Meta'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Currency Selector */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                <span>{isAr ? 'عملة الموقع والفواتير الافتراضية' : 'Site & Invoices Currency'}</span>
                <span className="text-[10px] text-indigo-400 font-mono">USD / EGP / AED / SAR</span>
              </label>
              <select
                value={formData.currency || 'USD'}
                onChange={(e) => setFormData((prev) => ({ ...prev, currency: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
              >
                <option value="USD">{isAr ? 'USD — دولار أمريكي ($)' : 'USD — US Dollar ($)'}</option>
                <option value="EGP">{isAr ? 'EGP — جنيه مصري (ج.م)' : 'EGP — Egyptian Pound (EGP)'}</option>
                <option value="AED">{isAr ? 'AED — درهم إماراتي (د.إ)' : 'AED — UAE Dirham (AED)'}</option>
                <option value="SAR">{isAr ? 'SAR — ريال سعودي (ر.س)' : 'SAR — Saudi Riyal (SAR)'}</option>
              </select>
            </div>

            {/* Official Website URL */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">
                {isAr ? 'رابط الموقع الرسمي (Site URL)' : 'Official Site URL'}
              </label>
              <input
                type="url"
                value={formData.siteUrl || 'https://mohameed-gomaa.web.app'}
                onChange={(e) => setFormData((prev) => ({ ...prev, siteUrl: e.target.value }))}
                placeholder="https://mohameed-gomaa.web.app"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">اسم الموقع بالعربية</label>
              <input
                type="text"
                value={formData.siteName?.ar || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    siteName: { ...(prev.siteName || { ar: '', en: '' }), ar: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">Site Name in English</label>
              <input
                type="text"
                value={formData.siteName?.en || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    siteName: { ...(prev.siteName || { ar: '', en: '' }), en: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">وصف الميتا بالعربية (SEO Description)</label>
              <textarea
                rows={3}
                value={formData.metaDescription?.ar || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    metaDescription: {
                      ar: e.target.value,
                      en: prev.metaDescription?.en || '',
                    },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">SEO Description in English</label>
              <textarea
                rows={3}
                value={formData.metaDescription?.en || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    metaDescription: {
                      ar: prev.metaDescription?.ar || '',
                      en: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>
          </div>

          {/* Free Services Section Homepage Visibility Card */}
          <div className="pt-5 border-t border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#08090B] border border-emerald-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-white font-arabic">
                      {isAr ? 'ظهور قسم الخدمات المجانية بالصفحة الرئيسية' : 'Free Services Section on Homepage'}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        formData.showFreeServicesSection !== false && formData.freeServicesSection?.enabled !== false
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {formData.showFreeServicesSection !== false && formData.freeServicesSection?.enabled !== false
                        ? isAr
                          ? 'مفعل ويظهر 🟢'
                          : 'Enabled & Visible 🟢'
                        : isAr
                        ? 'مغلق ومخفي 🔴'
                        : 'Disabled & Hidden 🔴'}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {isAr
                      ? 'التحكم في إظهار أو إخفاء قسم الخدمات المجانية بالكامل من الصفحة الرئيسية وقوائم الموقع.'
                      : 'Show or hide the entire Free Services section from the public homepage.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const current =
                    formData.showFreeServicesSection !== false &&
                    formData.freeServicesSection?.enabled !== false;
                  const nextState = !current;
                  setFormData((prev) => ({
                    ...prev,
                    showFreeServicesSection: nextState,
                    freeServicesSection: {
                      ...(prev.freeServicesSection || {
                        title: { ar: 'خدمات وأدوات رقمية مجانية', en: 'Free Digital Tools & Services' },
                        subtitle: {
                          ar: 'أدوات وفحوصات برمجية مجانية لمساعدتك في قياس وتطوير أداء مشروعك الرقمي',
                          en: 'Free tools and diagnostic utilities to test and elevate your digital performance',
                        },
                      }),
                      enabled: nextState,
                    },
                  }));
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 shrink-0 ${
                  formData.showFreeServicesSection !== false && formData.freeServicesSection?.enabled !== false
                    ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                }`}
              >
                {formData.showFreeServicesSection !== false && formData.freeServicesSection?.enabled !== false ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إغلاق وإخفاء القسم' : 'Hide Section'}</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تفعيل وإظهار القسم' : 'Show Section'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Title & Subtitle Customization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 text-start">
                <label className="text-[11px] font-semibold text-zinc-300">
                  {isAr ? 'عنوان قسم الخدمات المجانية بالعربية' : 'Section Title (Arabic)'}
                </label>
                <input
                  type="text"
                  value={
                    formData.freeServicesSection?.title?.ar ||
                    'خدمات وأدوات رقمية مجانية'
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      freeServicesSection: {
                        ...(prev.freeServicesSection || {
                          enabled: true,
                          subtitle: { ar: '', en: '' },
                        }),
                        title: {
                          ...(prev.freeServicesSection?.title || { ar: '', en: '' }),
                          ar: e.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-[11px] font-semibold text-zinc-300">
                  {isAr ? 'عنوان قسم الخدمات المجانية بالإنجليزية' : 'Section Title (English)'}
                </label>
                <input
                  type="text"
                  value={
                    formData.freeServicesSection?.title?.en ||
                    'Free Digital Tools & Services'
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      freeServicesSection: {
                        ...(prev.freeServicesSection || {
                          enabled: true,
                          subtitle: { ar: '', en: '' },
                        }),
                        title: {
                          ...(prev.freeServicesSection?.title || { ar: '', en: '' }),
                          en: e.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5 text-start sm:col-span-2">
                <label className="text-[11px] font-semibold text-zinc-300">
                  {isAr ? 'الوصف الفرعي لقسم الخدمات المجانية' : 'Section Subtitle / Description'}
                </label>
                <input
                  type="text"
                  value={
                    formData.freeServicesSection?.subtitle?.ar ||
                    'أدوات وفحوصات برمجية مجانية لمساعدتك في قياس وتطوير أداء مشروعك الرقمي'
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      freeServicesSection: {
                        ...(prev.freeServicesSection || {
                          enabled: true,
                          title: { ar: '', en: '' },
                        }),
                        subtitle: {
                          ...(prev.freeServicesSection?.subtitle || { ar: '', en: '' }),
                          ar: e.target.value,
                        },
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Contact Information */}
      {activeTab === 'contact' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-5">
          <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
            {isAr ? 'أرقام وبيانات التواصل المباشر' : 'Direct Contact Channels'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">رقم الهاتف (Phone)</label>
              <input
                type="text"
                value={formData.contactPhone}
                onChange={(e) => setFormData((prev) => ({ ...prev, contactPhone: e.target.value }))}
                placeholder="+201096123416"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">البريد الإلكتروني (Email)</label>
              <input
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData((prev) => ({ ...prev, contactEmail: e.target.value }))}
                placeholder="mohamed.elhon@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* WhatsApp */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">رقم الواتساب (WhatsApp Number)</label>
              <input
                type="text"
                value={formData.whatsappNumber || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                placeholder="+201096123416"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Location AR / EN */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">الموقع الجغرافي بالعربية</label>
              <input
                type="text"
                value={formData.location?.ar || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    location: { ...(prev.location || { ar: '', en: '' }), ar: e.target.value },
                  }))
                }
                placeholder="مصر، الإسكندرية / سيناء"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Social & External Profiles */}
      {activeTab === 'social' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              {isAr ? 'روابط السوشيال ميديا وحسابات المعارض' : 'Social Profiles & Portfolios'}
            </h2>
            <p className="text-xs text-[#9297A3]">
              {isAr
                ? 'تظهر في الفوتر والأزرار السريعة بالموقع.'
                : 'Displayed in the footer, contact section, and quick action bars.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Behance */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">Behance Profile</label>
              <input
                type="url"
                value={formData.socialLinks?.behance || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, behance: e.target.value },
                  }))
                }
                placeholder="https://www.behance.net/mohamedelhon1"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* LinkedIn */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">LinkedIn Profile</label>
              <input
                type="url"
                value={formData.socialLinks?.linkedin || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, linkedin: e.target.value },
                  }))
                }
                placeholder="https://www.linkedin.com/in/mohamed-gomaa-464aa226b/"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* GitHub */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">GitHub Profile</label>
              <input
                type="url"
                value={formData.socialLinks?.github || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, github: e.target.value },
                  }))
                }
                placeholder="https://github.com/mohamed-elhon"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Facebook */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">Facebook Page / Profile</label>
              <input
                type="url"
                value={formData.socialLinks?.facebook || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, facebook: e.target.value },
                  }))
                }
                placeholder="https://www.facebook.com/mohamedghhelhon"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Instagram */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">Instagram Profile</label>
              <input
                type="url"
                value={formData.socialLinks?.instagram || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, instagram: e.target.value },
                  }))
                }
                placeholder="https://www.instagram.com/mg.sinaidigital"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* X / Twitter */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">X (Twitter) Profile</label>
              <input
                type="url"
                value={formData.socialLinks?.twitter || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, twitter: e.target.value },
                  }))
                }
                placeholder="https://x.com/MohamedGom34567"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* YouTube */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">YouTube Channel</label>
              <input
                type="url"
                value={formData.socialLinks?.youtube || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, youtube: e.target.value },
                  }))
                }
                placeholder="https://www.youtube.com/@mohamedelhon"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Gallery External Link */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">معرض الأعمال الإضافي (Gallery Link)</label>
              <input
                type="url"
                value={formData.socialLinks?.galleryApp || ''}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialLinks: { ...prev.socialLinks, galleryApp: e.target.value },
                  }))
                }
                placeholder="https://galary-mg.web.app/"
                className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Hero & Studio Deck Management */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-white font-arabic">
                    {isAr ? 'التحكم الشامل في الواجهة الرئيسية واستوديو الأكواد التفاعلي' : 'Hero & Interactive Studio Deck Management'}
                  </h2>
                </div>
                <p className="text-xs text-[#9297A3]">
                  {isAr
                    ? 'تحكم كامل في جميع عناصر ونصوص الواجهة الرئيسية، بطاقة الأكواد البرمجية، مؤشرات الأداء، وبنية السيرفر.'
                    : 'Full control over Hero headlines, interactive code console, Core Web Vitals, and cloud server specs.'}
                </p>
              </div>

              {/* Sub-tabs switcher */}
              <div className="flex items-center gap-1.5 p-1 bg-[#08090B] rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'headlines', labelAr: 'العناوين والأزرار', labelEn: 'Headlines & CTAs', icon: Layout },
                  { id: 'console', labelAr: 'تبويب الكود (Code)', labelEn: 'Code Console', icon: Terminal },
                  { id: 'liveui', labelAr: 'تبويب الواجهة (Live UI)', labelEn: 'Live UI Tab', icon: Monitor },
                  { id: 'server', labelAr: 'تبويب السيرفر (Server)', labelEn: 'Cloud Server', icon: Server },
                  { id: 'dock', labelAr: 'شريط الفوتر والاتصال', labelEn: 'Footer Dock', icon: Activity },
                ].map((st) => {
                  const Icon = st.icon;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setHeroSubTab(st.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                        heroSubTab === st.id
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-[#9297A3] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{isAr ? st.labelAr : st.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SubTab 1: Headlines, CTAs, and Badges */}
            {heroSubTab === 'headlines' && (
              <div className="space-y-6 pt-2">
                {/* Status Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">شارة التعريف العلوية بالعربية (Top Status Badge)</label>
                    <input
                      type="text"
                      value={formData.hero?.statusBadge?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            statusBadge: { ...(prev.hero?.statusBadge || { ar: '', en: '' }), ar: e.target.value },
                          },
                        }))
                      }
                      placeholder="محمد جمعه — Full Stack Developer & Digital Designer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">Top Status Badge in English</label>
                    <input
                      type="text"
                      value={formData.hero?.statusBadge?.en || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            statusBadge: { ...(prev.hero?.statusBadge || { ar: '', en: '' }), en: e.target.value },
                          },
                        }))
                      }
                      placeholder="Mohamed Gomaa — Full Stack Developer & Digital Designer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Main Heading Breakdown (Prefix, Gradient Highlight, Suffix) */}
                <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-bold text-white">
                      {isAr ? 'تخصيص العنوان الرئيسي الضخم (Main Dynamic Headline)' : 'Headline Parts & Highlight Gradient'}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-semibold text-zinc-400">1. البادئة بالعربية (Prefix)</label>
                      <input
                        type="text"
                        value={formData.hero?.headingPrefix?.ar || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              headingPrefix: { ...(prev.hero?.headingPrefix || { ar: '', en: '' }), ar: e.target.value },
                            },
                          }))
                        }
                        placeholder="أصمم وأبني"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-semibold text-cyan-400">2. الكلمة الملونة المتوهجة (Highlight)</label>
                      <input
                        type="text"
                        value={formData.hero?.headingHighlight?.ar || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              headingHighlight: { ...(prev.hero?.headingHighlight || { ar: '', en: '' }), ar: e.target.value },
                            },
                          }))
                        }
                        placeholder="تجارب رقمية"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-cyan-500/30 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 font-bold"
                      />
                    </div>
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-semibold text-zinc-400">3. اللاحقة بالعربية (Suffix)</label>
                      <input
                        type="text"
                        value={formData.hero?.headingSuffix?.ar || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              headingSuffix: { ...(prev.hero?.headingSuffix || { ar: '', en: '' }), ar: e.target.value },
                            },
                          }))
                        }
                        placeholder="تعمل فعلاً."
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-semibold text-zinc-400">1. English Prefix</label>
                      <input
                        type="text"
                        value={formData.hero?.headingPrefix?.en || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              headingPrefix: { ...(prev.hero?.headingPrefix || { ar: '', en: '' }), en: e.target.value },
                            },
                          }))
                        }
                        placeholder="I design & build"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-semibold text-cyan-400">2. English Gradient Highlight</label>
                      <input
                        type="text"
                        value={formData.hero?.headingHighlight?.en || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              headingHighlight: { ...(prev.hero?.headingHighlight || { ar: '', en: '' }), en: e.target.value },
                            },
                          }))
                        }
                        placeholder="digital experiences"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-cyan-500/30 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 font-bold"
                      />
                    </div>
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-semibold text-zinc-400">3. English Suffix</label>
                      <input
                        type="text"
                        value={formData.hero?.headingSuffix?.en || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              headingSuffix: { ...(prev.hero?.headingSuffix || { ar: '', en: '' }), en: e.target.value },
                            },
                          }))
                        }
                        placeholder="that actually work."
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Subheadline summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">الوصف الترويجي الفرعي بالعربية (Hero Subheadline)</label>
                    <textarea
                      rows={3}
                      value={formData.hero?.subheadline?.ar || formData.heroSubtitle?.ar || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          heroSubtitle: { ...(prev.heroSubtitle || { ar: '', en: '' }), ar: val },
                          hero: {
                            ...(prev.hero || {}),
                            subheadline: { ...(prev.hero?.subheadline || { ar: '', en: '' }), ar: val },
                          },
                        }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                    />
                  </div>
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">Hero Subheadline in English</label>
                    <textarea
                      rows={3}
                      value={formData.hero?.subheadline?.en || formData.heroSubtitle?.en || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          heroSubtitle: { ...(prev.heroSubtitle || { ar: '', en: '' }), en: val },
                          hero: {
                            ...(prev.hero || {}),
                            subheadline: { ...(prev.hero?.subheadline || { ar: '', en: '' }), en: val },
                          },
                        }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                    />
                  </div>
                </div>

                {/* CTAs and Value Proposition Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {/* Primary CTA */}
                  <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                    <label className="text-xs font-bold text-indigo-400">
                      {isAr ? 'زر الحث على اتخاذ إجراء الأساسي (Primary CTA)' : 'Primary CTA Button'}
                    </label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={formData.hero?.primaryCtaText?.ar || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              primaryCtaText: { ...(prev.hero?.primaryCtaText || { ar: '', en: '' }), ar: e.target.value },
                            },
                          }))
                        }
                        placeholder="نص الزر بالعربية: شاهد أعمالي ومشاريعي"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={formData.hero?.primaryCtaText?.en || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              primaryCtaText: { ...(prev.hero?.primaryCtaText || { ar: '', en: '' }), en: e.target.value },
                            },
                          }))
                        }
                        placeholder="Button Text in English: View Featured Work"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <div className="space-y-1">
                        <label className="text-[11px] text-[#9297A3]">وجهة الزر عند الضغط (Section Target)</label>
                        <select
                          value={formData.hero?.primaryCtaAction || 'work'}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              hero: { ...(prev.hero || {}), primaryCtaAction: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="work">قسم الأعمال والمشاريع (Work / Portfolio)</option>
                          <option value="services">قسم الخدمات والباقات (Services)</option>
                          <option value="contact">قسم التواصل والطلب (Contact)</option>
                          <option value="about">قسم من أنا والخبرات (About)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Secondary CTA */}
                  <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                    <label className="text-xs font-bold text-zinc-300">
                      {isAr ? 'زر الحث على اتخاذ إجراء الثانوي (Secondary CTA)' : 'Secondary CTA Button'}
                    </label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={formData.hero?.secondaryCtaText?.ar || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              secondaryCtaText: { ...(prev.hero?.secondaryCtaText || { ar: '', en: '' }), ar: e.target.value },
                            },
                          }))
                        }
                        placeholder="نص الزر بالعربية: تواصل معي مباشرة"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={formData.hero?.secondaryCtaText?.en || ''}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              secondaryCtaText: { ...(prev.hero?.secondaryCtaText || { ar: '', en: '' }), en: e.target.value },
                            },
                          }))
                        }
                        placeholder="Button Text in English: Get in Touch"
                        className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <div className="space-y-1">
                        <label className="text-[11px] text-[#9297A3]">وجهة الزر عند الضغط (Section Target)</label>
                        <select
                          value={formData.hero?.secondaryCtaAction || 'contact'}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              hero: { ...(prev.hero || {}), secondaryCtaAction: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="contact">قسم التواصل والطلب (Contact)</option>
                          <option value="work">قسم الأعمال والمشاريع (Work / Portfolio)</option>
                          <option value="services">قسم الخدمات والباقات (Services)</option>
                          <option value="about">قسم من أنا والخبرات (About)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Value Proposition Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">شارة القيمة المضافة بالعربية (Value Proposition Badge)</label>
                    <input
                      type="text"
                      value={formData.hero?.valueBadge?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            valueBadge: { ...(prev.hero?.valueBadge || { ar: '', en: '' }), ar: e.target.value },
                          },
                        }))
                      }
                      placeholder="خبرة متكاملة في التصميم والبرمجة والإنتاج بالذكاء الاصطناعي"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">Value Proposition Badge in English</label>
                    <input
                      type="text"
                      value={formData.hero?.valueBadge?.en || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            valueBadge: { ...(prev.hero?.valueBadge || { ar: '', en: '' }), en: e.target.value },
                          },
                        }))
                      }
                      placeholder="Comprehensive expertise in design, full-stack development & AI production"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SubTab 2: Interactive Code Console */}
            {heroSubTab === 'console' && (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">اسم الملف البرمجي في التبويب (Tab File Name)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.filename || 'studio.mg.config.ts'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: { ...(prev.hero?.console || {}), filename: e.target.value },
                          },
                        }))
                      }
                      placeholder="studio.mg.config.ts"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">اسم المتغير البرمجي (Object Variable Name)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.variableName || 'mohamedGomaa'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: { ...(prev.hero?.console || {}), variableName: e.target.value },
                          },
                        }))
                      }
                      placeholder="mohamedGomaa"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">تعليق الكود بالعربية (Code Comment)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.comment?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              comment: { ...(prev.hero?.console?.comment || { ar: '', en: '' }), ar: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="// الهيكلية الرقمية لمحمد جمعة"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-zinc-400 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">Code Comment in English</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.comment?.en || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              comment: { ...(prev.hero?.console?.comment || { ar: '', en: '' }), en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="// Mohamed Gomaa Digital Architecture"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-zinc-400 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Role & Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">المسمى الوظيفي في الكود (Role)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.role?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              role: { ...(prev.hero?.console?.role || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="Full-Stack Designer & Developer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-emerald-400 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">نص حالة الجاهزية (Status Text in Code)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.statusText?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              statusText: { ...(prev.hero?.console?.statusText || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="Ready for New Challenges"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-indigo-400 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Specializations Tags Manager */}
                <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      {isAr ? 'عناصر مصفوفة التخصصات البرمجية (Specializations Array)' : 'Specialization Tags Array'}
                    </label>
                    <span className="text-[11px] text-[#9297A3]">
                      {(formData.hero?.console?.specializations || []).length} {isAr ? 'تخصصات' : 'tags'}
                    </span>
                  </div>

                  {/* Existing Tags */}
                  <div className="flex flex-wrap gap-2">
                    {(formData.hero?.console?.specializations || []).map((tag, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono text-xs"
                      >
                        "{tag}"
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (formData.hero?.console?.specializations || []).filter((_, i) => i !== idx);
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: { ...(prev.hero?.console || {}), specializations: updated },
                              },
                            }));
                          }}
                          className="hover:text-rose-400 transition-colors p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Add Tag Input */}
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={newSpecTag}
                      onChange={(e) => setNewSpecTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (newSpecTag.trim()) {
                            const current = formData.hero?.console?.specializations || [];
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: { ...(prev.hero?.console || {}), specializations: [...current, newSpecTag.trim()] },
                              },
                            }));
                            setNewSpecTag('');
                          }
                        }
                      }}
                      placeholder={isAr ? 'أضف تخصص جديد واضغط إضافة (مثل: Next.js, Supabase, CRM)...' : 'Add new specialization tag (e.g. Next.js, Supabase)...'}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newSpecTag.trim()) {
                          const current = formData.hero?.console?.specializations || [];
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              console: { ...(prev.hero?.console || {}), specializations: [...current, newSpecTag.trim()] },
                            },
                          }));
                          setNewSpecTag('');
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إضافة' : 'Add'}</span>
                    </button>
                  </div>
                </div>

                {/* Export Statement */}
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">سطر تصدير الكود في نهاية الملف (Export Statement)</label>
                  <input
                    type="text"
                    value={formData.hero?.console?.exportStatement || 'export default buildExperiences(mohamedGomaa);'}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        hero: {
                          ...(prev.hero || {}),
                          console: { ...(prev.hero?.console || {}), exportStatement: e.target.value },
                        },
                      }))
                    }
                    placeholder="export default buildExperiences(mohamedGomaa);"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-cyan-300 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* SubTab 3: Live UI Preview Tab Specs */}
            {heroSubTab === 'liveui' && (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">اسم الاستوديو (Studio Name)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.studioName || 'MG Digital Studio'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: { ...(prev.hero?.console || {}), studioName: e.target.value },
                          },
                        }))
                      }
                      placeholder="MG Digital Studio"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">مؤشر سرعة وتجربة الويب (Vitals Score)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.vitalsScore || 'Core Web Vitals 99%'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: { ...(prev.hero?.console || {}), vitalsScore: e.target.value },
                          },
                        }))
                      }
                      placeholder="Core Web Vitals 99%"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-indigo-400 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">شارة الحالة (Badge)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.previewBadge?.ar || 'Online'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              previewBadge: { ...(prev.hero?.console?.previewBadge || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="Online"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-emerald-300 focus:outline-none focus:border-indigo-500 font-semibold"
                    />
                  </div>
                </div>

                {/* Metric Cards Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Speed Metric */}
                  <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                    <label className="text-xs font-bold text-cyan-400">
                      {isAr ? 'بطاقة مؤشر سرعة الاستجابة (Speed Metric)' : 'Speed Metric Card'}
                    </label>
                    <div className="space-y-2">
                      <div className="space-y-1 text-start">
                        <label className="text-[11px] text-[#9297A3]">عنوان المؤشر (Label)</label>
                        <input
                          type="text"
                          value={formData.hero?.console?.speedMetricLabel?.ar || 'Response Speed'}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: {
                                  ...(prev.hero?.console || {}),
                                  speedMetricLabel: { ...(prev.hero?.console?.speedMetricLabel || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                                },
                              },
                            }))
                          }
                          placeholder="Response Speed / سرعة الاستجابة"
                          className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1 text-start">
                        <label className="text-[11px] text-[#9297A3]">القيمة الرقمية (Value)</label>
                        <input
                          type="text"
                          value={formData.hero?.console?.speedMetricValue || '24ms'}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: { ...(prev.hero?.console || {}), speedMetricValue: e.target.value },
                              },
                            }))
                          }
                          placeholder="24ms"
                          className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-cyan-500/30 text-xs text-cyan-300 font-bold focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Security Metric */}
                  <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
                    <label className="text-xs font-bold text-emerald-400">
                      {isAr ? 'بطاقة مؤشر الأمان والتشفير (Security Metric)' : 'Security / SSL Metric Card'}
                    </label>
                    <div className="space-y-2">
                      <div className="space-y-1 text-start">
                        <label className="text-[11px] text-[#9297A3]">عنوان المؤشر (Label)</label>
                        <input
                          type="text"
                          value={formData.hero?.console?.securityMetricLabel?.ar || 'Security / SSL'}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: {
                                  ...(prev.hero?.console || {}),
                                  securityMetricLabel: { ...(prev.hero?.console?.securityMetricLabel || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                                },
                              },
                            }))
                          }
                          placeholder="Security / SSL / الحماية والتشفير"
                          className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="space-y-1 text-start">
                        <label className="text-[11px] text-[#9297A3]">القيمة النصية (Value)</label>
                        <input
                          type="text"
                          value={formData.hero?.console?.securityMetricValue || 'TLS 1.3 Active'}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: { ...(prev.hero?.console || {}), securityMetricValue: e.target.value },
                              },
                            }))
                          }
                          placeholder="TLS 1.3 Active"
                          className="w-full px-3 py-2 rounded-xl bg-[#111318] border border-emerald-500/30 text-xs text-emerald-300 font-bold focus:outline-none focus:border-emerald-400"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SubTab 4: Cloud Engine Server Tab Specs */}
            {heroSubTab === 'server' && (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">عنوان محرك السيرفر (Server Title)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.serverTitle?.ar || 'Cloud Engine'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              serverTitle: { ...(prev.hero?.console?.serverTitle || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="Cloud Engine"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">حالة تشغيل السيرفر (Server Status)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.serverStatus?.ar || '100% Operational'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              serverStatus: { ...(prev.hero?.console?.serverStatus || { ar: '', en: '' }), ar: e.target.value, en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="100% Operational"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-emerald-500/30 text-xs text-emerald-400 font-bold focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Server Features List Manager */}
                <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                      <Server className="w-3.5 h-3.5" />
                      {isAr ? 'بنود ومواصفات السيرفر السحابي (Server Specifications)' : 'Server Features & Architecture Specs'}
                    </label>
                    <span className="text-[11px] text-[#9297A3]">
                      {(formData.hero?.console?.serverFeatures || []).length} {isAr ? 'بنود' : 'items'}
                    </span>
                  </div>

                  {/* List of features */}
                  <div className="space-y-2">
                    {(formData.hero?.console?.serverFeatures || []).map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#111318] border border-white/5 font-mono text-xs text-zinc-200"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>{feat?.ar || feat?.en || ''}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (formData.hero?.console?.serverFeatures || []).filter((_, i) => i !== idx);
                            setFormData((prev) => ({
                              ...prev,
                              hero: {
                                ...(prev.hero || {}),
                                console: { ...(prev.hero?.console || {}), serverFeatures: updated },
                              },
                            }));
                          }}
                          className="text-zinc-500 hover:text-rose-400 transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Feature Form */}
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={newServerFeatAr}
                      onChange={(e) => setNewServerFeatAr(e.target.value)}
                      placeholder={isAr ? 'أضف ميزة جديدة للسيرفر (مثل: ✓ Node.js 22 & Redis Caching)...' : 'Add server feature (e.g. ✓ Node.js 22 & Redis)...'}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#111318] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newServerFeatAr.trim()) {
                          const current = formData.hero?.console?.serverFeatures || [];
                          const item = { ar: newServerFeatAr.trim(), en: newServerFeatAr.trim() };
                          setFormData((prev) => ({
                            ...prev,
                            hero: {
                              ...(prev.hero || {}),
                              console: { ...(prev.hero?.console || {}), serverFeatures: [...current, item] },
                            },
                          }));
                          setNewServerFeatAr('');
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إضافة بند' : 'Add Feature'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SubTab 5: Dock and Footer text */}
            {heroSubTab === 'dock' && (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">نص مؤشر الاتصال الحي بالعربية (Live Ping Text)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.livePingText?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              livePingText: { ...(prev.hero?.console?.livePingText || { ar: '', en: '' }), ar: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="زمن الاستجابة: 24ms"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">Live Ping Text in English</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.livePingText?.en || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              livePingText: { ...(prev.hero?.console?.livePingText || { ar: '', en: '' }), en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="Response latency: 24ms"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">نص زر الاتصال السريع بالعربية (Quick Call Text)</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.quickCallText?.ar || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              quickCallText: { ...(prev.hero?.console?.quickCallText || { ar: '', en: '' }), ar: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="اتصال سريع"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-xs font-semibold text-zinc-300">Quick Call Text in English</label>
                    <input
                      type="text"
                      value={formData.hero?.console?.quickCallText?.en || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hero: {
                            ...(prev.hero || {}),
                            console: {
                              ...(prev.hero?.console || {}),
                              quickCallText: { ...(prev.hero?.console?.quickCallText || { ar: '', en: '' }), en: e.target.value },
                            },
                          },
                        }))
                      }
                      placeholder="Quick Call"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Real-time Interactive Preview of the Hero Card */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  {isAr ? 'معاينة فورية وتفاعلية لبطاقة الكود والواجهة' : 'Live Interactive Preview'}
                </h3>
              </div>
              <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full font-medium">
                {isAr ? 'تتحدث فوراً مع التعديلات' : 'Updates in Real-Time'}
              </span>
            </div>

            {/* Render mini interactive preview */}
            <div className="max-w-xl mx-auto rounded-2xl bg-[#08090B] border border-white/10 p-4 sm:p-5 font-mono text-xs shadow-2xl">
              {/* Window Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="text-[10px] text-[#9297A3] ms-2">
                    {formData.hero?.console?.filename || 'studio.mg.config.ts'}
                  </span>
                </div>

                <div className="flex items-center gap-1 bg-[#111318] p-0.5 rounded-lg border border-white/5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setHeroPreviewTab('code')}
                    className={`px-2.5 py-0.5 rounded-md transition-all ${
                      heroPreviewTab === 'code' ? 'bg-indigo-600 text-white font-semibold' : 'text-[#9297A3]'
                    }`}
                  >
                    Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroPreviewTab('preview')}
                    className={`px-2.5 py-0.5 rounded-md transition-all ${
                      heroPreviewTab === 'preview' ? 'bg-indigo-600 text-white font-semibold' : 'text-[#9297A3]'
                    }`}
                  >
                    Live UI
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroPreviewTab('server')}
                    className={`px-2.5 py-0.5 rounded-md transition-all ${
                      heroPreviewTab === 'server' ? 'bg-indigo-600 text-white font-semibold' : 'text-[#9297A3]'
                    }`}
                  >
                    Server
                  </button>
                </div>
              </div>

              {/* Preview Content */}
              <div className="min-h-[160px] flex flex-col justify-between" dir="ltr">
                {heroPreviewTab === 'code' && (
                  <div className="space-y-1 text-zinc-300 text-[11px] leading-relaxed">
                    <div className="text-zinc-500">{formData.hero?.console?.comment?.ar || formData.hero?.console?.comment?.en || '// Mohamed Gomaa Digital Architecture'}</div>
                    <div>
                      <span className="text-indigo-400">const</span> <span className="text-cyan-300">{formData.hero?.console?.variableName || 'mohamedGomaa'}</span> = {'{'}
                    </div>
                    <div className="ps-4">
                      <span className="text-indigo-300">role</span>: <span className="text-emerald-300">"{formData.hero?.console?.role?.ar || 'Full-Stack Designer & Developer'}"</span>,
                    </div>
                    <div className="ps-4">
                      <span className="text-indigo-300">specialization</span>: [
                    </div>
                    <div className="ps-8 text-cyan-200/90 flex flex-wrap gap-1">
                      {(formData.hero?.console?.specializations || ['Web Design', 'PHP/MySQL', 'UI/UX', 'Hosting', 'AI Video']).map((s, i, arr) => (
                        <span key={i}>"{s}"{i < arr.length - 1 ? ',' : ''}</span>
                      ))}
                    </div>
                    <div className="ps-4">],</div>
                    <div className="ps-4">
                      <span className="text-indigo-300">status</span>: <span className="text-indigo-400">"{formData.hero?.console?.statusText?.ar || 'Ready for New Challenges'}"</span>
                    </div>
                    <div>{'};'}</div>
                    <div className="pt-1 text-zinc-500">
                      <span className="text-cyan-400">{formData.hero?.console?.exportStatement || 'export default buildExperiences(mohamedGomaa);'}</span>
                    </div>
                  </div>
                )}

                {heroPreviewTab === 'preview' && (
                  <div className="space-y-3 p-1">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#111318] border border-white/5">
                      <div>
                        <div className="text-xs font-bold text-white">{formData.hero?.console?.studioName || 'MG Digital Studio'}</div>
                        <div className="text-[10px] text-indigo-400">{formData.hero?.console?.vitalsScore || 'Core Web Vitals 99%'}</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        {formData.hero?.console?.previewBadge?.ar || 'Online'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-[#111318] border border-white/5">
                        <div className="text-[10px] text-[#9297A3]">{formData.hero?.console?.speedMetricLabel?.ar || 'Response Speed'}</div>
                        <div className="text-xs font-bold text-cyan-400 mt-0.5">{formData.hero?.console?.speedMetricValue || '24ms'}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#111318] border border-white/5">
                        <div className="text-[10px] text-[#9297A3]">{formData.hero?.console?.securityMetricLabel?.ar || 'Security / SSL'}</div>
                        <div className="text-xs font-bold text-emerald-400 mt-0.5">{formData.hero?.console?.securityMetricValue || 'TLS 1.3 Active'}</div>
                      </div>
                    </div>
                  </div>
                )}

                {heroPreviewTab === 'server' && (
                  <div className="space-y-2 p-1">
                    <div className="flex items-center justify-between text-[11px] text-[#9297A3] bg-[#111318] p-2.5 rounded-xl border border-white/5">
                      <span className="text-zinc-200 font-bold">{formData.hero?.console?.serverTitle?.ar || 'Cloud Engine'}</span>
                      <span className="text-emerald-400 font-bold">{formData.hero?.console?.serverStatus?.ar || '100% Operational'}</span>
                    </div>
                    <div className="text-[10px] text-[#9297A3] space-y-1 bg-[#111318]/60 p-2.5 rounded-xl">
                      {(formData.hero?.console?.serverFeatures || [
                        { ar: '✓ PHP 8.3 & MySQL Cluster' },
                        { ar: '✓ Cloudflare Edge Shield Active' },
                        { ar: '✓ Auto Daily Backup Synchronized' },
                      ]).map((f, i) => (
                        <div key={i} className={i === 0 ? 'text-indigo-300' : i === 1 ? 'text-cyan-300' : 'text-emerald-300'}>
                          {f?.ar || f?.en || ''}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dock */}
                <div className="pt-2 mt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-[#9297A3]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{formData.hero?.console?.livePingText?.ar || 'زمن الاستجابة: 24ms'}</span>
                  </div>
                  <span className="text-indigo-400 font-semibold">{formData.hero?.console?.quickCallText?.ar || 'اتصال سريع'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Upload Server (PHP) Configuration */}
      {activeTab === 'uploader' && (
        <div className="space-y-6">
          {/* Main Card */}
          <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Server className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-white font-arabic">
                    {isAr ? 'إعدادات خادم رفع الملفات الخارجي (PHP Host)' : 'External PHP File Upload Server'}
                  </h2>
                </div>
                <p className="text-xs text-[#9297A3]">
                  {isAr
                    ? 'ربط الموقع بملف الرفع الخارجي على استضافتك (store.hea-eg.com/upload/upload.php) لتخزين الصور والمستندات بدون استهلاك مساحة Firebase.'
                    : 'Connect uploads to your external PHP script (store.hea-eg.com) for media assets and client files.'}
                </p>
              </div>

              {/* Toggle Direct Upload */}
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold ${formData.uploadServer?.enableDirectUpload !== false ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {formData.uploadServer?.enableDirectUpload !== false
                    ? (isAr ? 'الرفع الخارجي مفعّل' : 'Direct Upload Active')
                    : (isAr ? 'الرفع معطّل (تخزين محلي)' : 'Fallback Only')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      uploadServer: {
                        ...(prev.uploadServer || {
                          endpoint: DEFAULT_UPLOAD_ENDPOINT,
                          fieldName: 'file',
                          fileBaseUrl: DEFAULT_FILE_BASE_URL,
                          maxSizeMB: 20,
                          enableDirectUpload: true,
                        }),
                        enableDirectUpload: !(prev.uploadServer?.enableDirectUpload !== false),
                      },
                    }))
                  }
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    formData.uploadServer?.enableDirectUpload !== false ? 'bg-emerald-500' : 'bg-zinc-800'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      formData.uploadServer?.enableDirectUpload !== false ? (isAr ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Endpoint URL */}
              <div className="space-y-1.5 text-start md:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <span>{isAr ? 'رابط ملف الرفع (PHP Upload Endpoint)' : 'PHP Upload Endpoint URL'}</span>
                    <span className="text-[10px] text-indigo-400 font-mono">* POST</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        uploadServer: {
                          ...(prev.uploadServer || {
                            fieldName: 'file',
                            fileBaseUrl: DEFAULT_FILE_BASE_URL,
                            maxSizeMB: 20,
                            enableDirectUpload: true,
                          }),
                          endpoint: DEFAULT_UPLOAD_ENDPOINT,
                        },
                      }))
                    }
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 underline"
                  >
                    {isAr ? 'استعادة الافتراضي: store.hea-eg.com' : 'Default: store.hea-eg.com'}
                  </button>
                </div>
                <input
                  type="url"
                  value={formData.uploadServer?.endpoint || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      uploadServer: {
                        ...(prev.uploadServer || {
                          fieldName: 'file',
                          fileBaseUrl: DEFAULT_FILE_BASE_URL,
                          maxSizeMB: 20,
                          enableDirectUpload: true,
                        }),
                        endpoint: e.target.value,
                      },
                    }))
                  }
                  placeholder="https://store.hea-eg.com/upload/upload.php"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Form Field Name */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'اسم حقل الملف في الفورم (Form Field Name)' : 'Form Field Name (in $_FILES)'}
                </label>
                <input
                  type="text"
                  value={formData.uploadServer?.fieldName || 'file'}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      uploadServer: {
                        ...(prev.uploadServer || {
                          endpoint: DEFAULT_UPLOAD_ENDPOINT,
                          fileBaseUrl: DEFAULT_FILE_BASE_URL,
                          maxSizeMB: 20,
                          enableDirectUpload: true,
                        }),
                        fieldName: e.target.value,
                      },
                    }))
                  }
                  placeholder="file"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[10px] text-[#9297A3]">
                  {isAr ? 'عادة يكون "file" أو "upload"' : 'Usually "file" or "upload"'}
                </p>
              </div>

              {/* File Base URL */}
              <div className="space-y-1.5 text-start">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300">
                    {isAr ? 'المسار الأساسي لروابط الملفات (Base URL)' : 'Uploaded Files Base URL'}
                  </label>
                  <span className="text-[10px] text-emerald-400 font-bold">
                    {isAr ? 'الافتراضي الموصى به: /upload/' : 'Recommended: /upload/'}
                  </span>
                </div>
                <input
                  type="url"
                  value={formData.uploadServer?.fileBaseUrl || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      uploadServer: {
                        ...(prev.uploadServer || {
                          endpoint: DEFAULT_UPLOAD_ENDPOINT,
                          fieldName: 'file',
                          maxSizeMB: 20,
                          enableDirectUpload: true,
                        }),
                        fileBaseUrl: e.target.value,
                      },
                    }))
                  }
                  placeholder="https://store.hea-eg.com/upload/"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
                
                {/* Presets */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-[#9297A3]">{isAr ? 'خيارات سريعة:' : 'Quick Presets:'}</span>
                  {[
                    { label: '/upload/ (مباشر)', url: 'https://store.hea-eg.com/upload/' },
                    { label: '/upload/uploads/', url: 'https://store.hea-eg.com/upload/uploads/' },
                    { label: '/upload/files/', url: 'https://store.hea-eg.com/upload/files/' },
                  ].map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          uploadServer: {
                            ...(prev.uploadServer || {
                              endpoint: DEFAULT_UPLOAD_ENDPOINT,
                              fieldName: 'file',
                              maxSizeMB: 20,
                              enableDirectUpload: true,
                            }),
                            fileBaseUrl: preset.url,
                          },
                        }))
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                        formData.uploadServer?.fileBaseUrl === preset.url
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Size */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'الحد الأقصى لحجم الملف (ميغابايت MB)' : 'Max File Size (MB)'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.uploadServer?.maxSizeMB || 20}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      uploadServer: {
                        ...(prev.uploadServer || {
                          endpoint: DEFAULT_UPLOAD_ENDPOINT,
                          fieldName: 'file',
                          fileBaseUrl: DEFAULT_FILE_BASE_URL,
                          enableDirectUpload: true,
                        }),
                        maxSizeMB: Number(e.target.value) || 20,
                      },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Optional Secret Key */}
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'مفتاح أمان اختياري (API Key / Token)' : 'Optional Security Key / Token'}
                </label>
                <input
                  type="password"
                  value={formData.uploadServer?.apiKey || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      uploadServer: {
                        ...(prev.uploadServer || {
                          endpoint: DEFAULT_UPLOAD_ENDPOINT,
                          fieldName: 'file',
                          fileBaseUrl: DEFAULT_FILE_BASE_URL,
                          maxSizeMB: 20,
                          enableDirectUpload: true,
                        }),
                        apiKey: e.target.value,
                      },
                    }))
                  }
                  placeholder={isAr ? 'اختياري لحماية السيرفر' : 'Optional secret'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Test Connection Button & Result Box */}
            <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'فحص الاتصال وتجربة الرفع المباشر' : 'Test Endpoint Connection & CORS'}</span>
                  </h4>
                  <p className="text-[11px] text-[#9297A3] mt-0.5">
                    {isAr
                      ? 'يقوم بإرسال ملف اختبار خفيف إلى الرابط المحدد للتأكد من استجابة السيرفر وهيدرز الـ CORS.'
                      : 'Sends a test 1x1 payload to verify response code and CORS headers.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isTestingEndpoint}
                  onClick={async () => {
                    setIsTestingEndpoint(true);
                    setTestResult(null);
                    try {
                      const res = await testUploadEndpoint(
                        formData.uploadServer?.endpoint || DEFAULT_UPLOAD_ENDPOINT,
                        formData.uploadServer?.fieldName || 'file'
                      );
                      setTestResult(res);
                      if (res.success) {
                        showToast(isAr ? 'نجح اختبار الاتصال بالسيرفر!' : 'Endpoint tested successfully!', 'success');
                      } else {
                        showToast(isAr ? 'فشل الاختبار: راجع تفاصيل الرد' : 'Test failed', 'error');
                      }
                    } catch (err: any) {
                      setTestResult({
                        success: false,
                        message: err?.message || 'Connection error',
                      });
                    } finally {
                      setIsTestingEndpoint(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-900/30 shrink-0 disabled:opacity-50"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{isTestingEndpoint ? (isAr ? 'جاري الفحص...' : 'Testing...') : isAr ? 'اختبار الرابط الآن' : 'Test Endpoint Now'}</span>
                </button>
              </div>

              {testResult && (
                <div
                  className={`p-3.5 rounded-xl text-xs space-y-2.5 border font-mono ${
                    testResult.success
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold font-sans">
                    {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
                    <span>{testResult.message}</span>
                  </div>

                  {testResult.extractedUrl && (
                    <div className="text-[11px] text-zinc-300 pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-black/40 p-2.5 rounded-lg border border-white/5 font-sans">
                      <div className="truncate font-mono">
                        <span className="text-zinc-500">{isAr ? 'رابط الملف: ' : 'File URL: '}</span>
                        <span className="text-indigo-400 select-all">{testResult.extractedUrl}</span>
                      </div>
                      <a
                        href={testResult.extractedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-all"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{isAr ? 'فتح الرابط في تبويب جديد' : 'Open & Test Link'}</span>
                      </a>
                    </div>
                  )}

                  {testResult.rawResponse && (
                    <div className="text-[10px] text-zinc-400 bg-black/40 p-2 rounded-lg overflow-x-auto">
                      <span className="text-zinc-500 block font-sans mb-1">{isAr ? 'استجابة السيرفر الخام:' : 'Raw Server Response:'}</span>
                      <pre>{testResult.rawResponse}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PHP Code Helper Box */}
            <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-white">
                    {isAr ? 'كود ملف upload.php الجاهز للاستخدام على سيرفرك' : 'Ready-to-use PHP upload script template'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(RECOMMENDED_PHP_UPLOAD_SCRIPT);
                    setCopiedPhpScript(true);
                    showToast(isAr ? 'تم نسخ كود الـ PHP إلى الحافظة' : 'PHP script copied to clipboard', 'info');
                    setTimeout(() => setCopiedPhpScript(false), 2500);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Share2 className="w-3 h-3" />
                  <span>{copiedPhpScript ? (isAr ? 'تم النسخ ✓' : 'Copied ✓') : isAr ? 'نسخ كود الـ PHP' : 'Copy PHP Script'}</span>
                </button>
              </div>

              <p className="text-[11px] text-[#9297A3]">
                {isAr
                  ? 'إذا كنت تقوم بإنشاء أو تحديث ملف upload.php على store.hea-eg.com، يمكنك نسخ هذا الكود المتوافق تماماً مع هيدرز CORS وتنسيق JSON.'
                  : 'You can deploy this PHP script directly to store.hea-eg.com/upload/upload.php to ensure CORS and JSON responses.'}
              </p>

              <div className="max-h-48 overflow-y-auto bg-black/60 p-3 rounded-xl border border-white/5 font-mono text-[10px] text-zinc-400 text-left" dir="ltr">
                <pre>{RECOMMENDED_PHP_UPLOAD_SCRIPT.substring(0, 700)}
... [انقر على "نسخ كود الـ PHP" للحصول على الكود الكامل]</pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: System & Reset */}
      {activeTab === 'system' && (
        <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold text-rose-400 uppercase tracking-wider">
              {isAr ? 'إجراءات النظام وقاعدة البيانات' : 'System Actions & Seed Reset'}
            </h2>
            <p className="text-xs text-[#9297A3]">
              {isAr
                ? 'استعادة البيانات الأساسية والافتراضية للموقع أو أخذ نسخ احتياطية.'
                : 'Seed synchronization and database tools.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>{isAr ? 'استعادة البيانات الافتراضية الأولية' : 'Reset Database to Seed Data'}</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                {isAr
                  ? 'سيتم استعادة كافة المشاريع الـ 10، الخدمات الـ 6، المهارات والمراحل المهنية الرسمية.'
                  : 'Re-populates projects, services, skills, and timeline from the official portfolio dataset.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowResetDialog(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shrink-0 flex items-center gap-2 shadow-lg shadow-rose-900/40"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isAr ? 'استعادة البيانات' : 'Reset to Default'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showResetDialog}
        title={isAr ? 'تأكيد استعادة البيانات الأولية' : 'Confirm Reset to Defaults'}
        message={
          isAr
            ? 'هل أنت متأكد من رغبتك في استعادة بيانات الموقع الأولية؟ سيتم تحديث المشاريع والخدمات والمهارات لتطابق بيانات محمد جمعه الرسمية.'
            : 'Are you sure you want to reset all collections to default seed data?'
        }
        confirmLabel={isAr ? 'نعم، استعد البيانات' : 'Yes, Reset Data'}
        cancelLabel={isAr ? 'إلغاء' : 'Cancel'}
        isDestructive={true}
        onConfirm={handleReset}
        onCancel={() => setShowResetDialog(false)}
        language={language}
      />
    </form>
  );
};

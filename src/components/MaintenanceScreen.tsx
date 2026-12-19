import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Clock,
  MessageCircle,
  Phone,
  Mail,
  ShieldCheck,
  Globe,
  Sparkles,
  ExternalLink,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { Language, MaintenanceConfig, WebsiteSettings } from '../types';

interface MaintenanceScreenProps {
  language: Language;
  onToggleLanguage: () => void;
  maintenanceConfig?: MaintenanceConfig;
  settings?: WebsiteSettings | null;
  onOpenAdminLogin: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  language,
  onToggleLanguage,
  maintenanceConfig,
  settings,
  onOpenAdminLogin,
}) => {
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const title =
    (isAr ? maintenanceConfig?.title?.ar : maintenanceConfig?.title?.en) ||
    (isAr ? 'الموقع تحت الصيانة والتحديث الدوري' : 'System Maintenance & Upgrades in Progress');

  const message =
    (isAr ? maintenanceConfig?.message?.ar : maintenanceConfig?.message?.en) ||
    (isAr
      ? 'نقوم حالياً بإجراء تحديثات دورية وتطويرات شاملة لتحسين تجربة المستخدم ورفع كفاءة الخوادم والأمان. سنعود قريباً جداً بكامل طاقتنا وبميزات جديدة.'
      : 'We are currently performing routine upgrades and performance improvements to deliver the best experience. We will be back online shortly.');

  const contactEmail = maintenanceConfig?.contactEmail || settings?.contactEmail || 'mohamed.elhon@gmail.com';
  const contactPhone = maintenanceConfig?.contactPhone || settings?.contactPhone || '+201096123416';
  const whatsappNumber = maintenanceConfig?.whatsapp || settings?.whatsappNumber || '+201096123416';
  const cleanWhatsapp = whatsappNumber.replace(/[^0-9]/g, '');

  const showSocialLinks = maintenanceConfig?.showSocialLinks !== false;
  const allowAdminLogin = maintenanceConfig?.allowAdminLogin !== false;

  // Countdown timer calculation
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!maintenanceConfig?.estimatedEndTime) {
      setTimeLeft(null);
      return;
    }

    const calculateTime = () => {
      const target = new Date(maintenanceConfig.estimatedEndTime!).getTime();
      const now = Date.now();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % 1000) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [maintenanceConfig?.estimatedEndTime]);

  return (
    <div
      id="maintenance-full-screen"
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen relative bg-[#08090B] text-white flex flex-col justify-between overflow-x-hidden selection:bg-amber-500/30 selection:text-amber-200"
    >
      {/* Background Gradients & Ambient Effects */}
      <div className="fixed inset-0 bg-grid-pattern opacity-30 pointer-events-none -z-10" />
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[400px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none -z-10 animate-pulse" style={{ animationDuration: '4s' }} />
      <div className="fixed bottom-10 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header Bar */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 p-0.5 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-[#0d0f14] rounded-[14px] flex items-center justify-center">
              <Wrench className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '10s' }} />
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-white font-arabic tracking-tight">
              {isAr ? 'محمد جمعة' : 'Mohamed Gomaa'}
            </div>
            <div className="text-[11px] text-amber-400 font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              <span>{isAr ? 'وضع الصيانة نشط' : 'Maintenance Mode Active'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switch */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex items-center gap-1.5"
            title={isAr ? 'Switch to English' : 'التحويل للعربية'}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isAr ? 'English' : 'عربي'}</span>
          </button>

          {/* Admin Bypass Login */}
          {allowAdminLogin && (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-bold text-amber-300 hover:text-amber-200 transition-all flex items-center gap-1.5 shadow-sm"
              title={isAr ? 'تسجيل دخول الإدارة' : 'Admin Login'}
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-arabic">{isAr ? 'دخول الإدارة' : 'Admin Login'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Center Content */}
      <main className="relative z-20 w-full max-w-4xl mx-auto px-6 py-8 sm:py-12 flex flex-col items-center text-center">
        
        {/* Maintenance Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold mb-6 backdrop-blur-md shadow-lg shadow-amber-950/30">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{isAr ? 'تحديث وتطوير مستمر للأنظمة' : 'Routine Upgrades & Maintenance'}</span>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white font-arabic tracking-tight max-w-3xl leading-tight mb-4">
          {title}
        </h1>

        {/* Subtitle / Message */}
        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed mb-8 font-arabic">
          {message}
        </p>

        {/* Live Countdown Timer if set */}
        {timeLeft && !timeLeft.isExpired && (
          <div className="w-full max-w-xl mb-10 p-5 rounded-3xl bg-[#111318]/90 border border-amber-500/30 backdrop-blur-xl shadow-2xl shadow-black/80">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-400 mb-4">
              <Clock className="w-4 h-4" />
              <span>{isAr ? 'الموعد المتوقع لإعادة فتح الموقع بكامل طاقته:' : 'Estimated Time Remaining Until Full Launch:'}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { value: timeLeft.days, labelAr: 'يوم', labelEn: 'Days' },
                { value: timeLeft.hours, labelAr: 'ساعة', labelEn: 'Hours' },
                { value: timeLeft.minutes, labelAr: 'دقيقة', labelEn: 'Minutes' },
                { value: timeLeft.seconds, labelAr: 'ثانية', labelEn: 'Seconds' },
              ].map((unit, idx) => (
                <div
                  key={idx}
                  className="p-3 sm:p-4 rounded-2xl bg-black/60 border border-white/10 flex flex-col items-center justify-center shadow-inner"
                >
                  <span className="text-2xl sm:text-3xl md:text-4xl font-mono font-black text-amber-300 tracking-wider">
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] sm:text-xs font-medium text-zinc-400 mt-1 font-arabic">
                    {isAr ? unit.labelAr : unit.labelEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Direct Contact Channels Card */}
        <div className="w-full max-w-2xl p-6 rounded-3xl bg-[#12141a]/80 border border-white/10 backdrop-blur-xl shadow-2xl mb-8">
          <h2 className="text-sm font-bold text-white font-arabic mb-1 flex items-center justify-center gap-2">
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'هل لديك استفسار أو مشروع عاجل؟ تواصل معي مباشرة:' : 'Need an urgent inquiry or project discussion? Contact directly:'}</span>
          </h2>
          <p className="text-xs text-zinc-400 mb-5 font-arabic">
            {isAr ? 'قنوات الاتصال المباشرة متاحة على مدار الساعة لخدمتكم' : 'Direct communication channels are available 24/7'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                isAr ? 'مرحباً أستاذ محمد، أتواصل معك بخصوص استفسار ومشروع جديد.' : 'Hello Mohamed, reaching out regarding a project inquiry.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-500/50 text-emerald-300 hover:text-emerald-200 transition-all flex items-center justify-center gap-2.5 font-bold text-xs group hover:scale-[1.02]"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span>{isAr ? 'واتساب مباشر' : 'WhatsApp'}</span>
            </a>

            {/* Direct Call */}
            <a
              href={`tel:${contactPhone}`}
              className="p-3.5 rounded-2xl bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 hover:border-teal-500/50 text-teal-300 hover:text-teal-200 transition-all flex items-center justify-center gap-2.5 font-bold text-xs group hover:scale-[1.02]"
            >
              <Phone className="w-4 h-4 text-teal-400 group-hover:scale-110 transition-transform" />
              <span dir="ltr">{contactPhone}</span>
            </a>

            {/* Direct Email */}
            <a
              href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                isAr ? 'استفسار مشروع - موقع محمد جمعة' : 'Project Inquiry - Mohamed Gomaa'
              )}`}
              className="p-3.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 text-amber-300 hover:text-amber-200 transition-all flex items-center justify-center gap-2.5 font-bold text-xs group hover:scale-[1.02]"
            >
              <Mail className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="truncate max-w-[140px]">{contactEmail}</span>
            </a>
          </div>
        </div>

        {/* Social Links */}
        {showSocialLinks && settings?.socialLinks && (
          <div className="flex items-center justify-center flex-wrap gap-2 mb-4">
            {Object.entries(settings.socialLinks)
              .filter(([_, url]) => Boolean(url && typeof url === 'string' && url.trim().length > 0))
              .map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white text-xs font-medium capitalize transition-all hover:scale-105"
                >
                  {platform}
                </a>
              ))}
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="relative z-20 w-full max-w-6xl mx-auto px-6 py-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>{isAr ? 'كافة البيانات والأنظمة مؤمنة ومشفرة' : 'All systems and data are secure and encrypted'}</span>
        </div>
        <div>
          © {new Date().getFullYear()} {isAr ? 'محمد جمعة — جميع الحقوق محفوظة' : 'Mohamed Gomaa. All rights reserved.'}
        </div>
      </footer>
    </div>
  );
};

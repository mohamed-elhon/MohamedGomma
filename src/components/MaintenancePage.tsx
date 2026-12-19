import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Shield,
  Clock,
  Mail,
  Phone,
  MessageCircle,
  Lock,
  Globe,
  Sparkles,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Language, MaintenanceConfig, WebsiteSettings } from '../types';
import { SocialIconList } from './SocialLinks';

interface MaintenancePageProps {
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

export const MaintenancePage: React.FC<MaintenancePageProps> = ({
  language,
  onToggleLanguage,
  maintenanceConfig,
  settings,
  onOpenAdminLogin,
}) => {
  const isAr = language === 'ar';

  const title =
    (isAr ? maintenanceConfig?.title?.ar : maintenanceConfig?.title?.en) ||
    (isAr ? 'الموقع تحت الصيانة والتحديث الدوري' : 'System Maintenance & Upgrades in Progress');

  const message =
    (isAr ? maintenanceConfig?.message?.ar : maintenanceConfig?.message?.en) ||
    (isAr
      ? 'نقوم حالياً بإجراء تحديثات دورية لتحسين تجربة المستخدم ورفع كفاءة الخوادم والأمان. سنعود قريباً جداً بكامل طاقتنا.'
      : 'We are currently performing routine upgrades and performance improvements to deliver the best experience. We will be back online shortly.');

  const contactEmail = maintenanceConfig?.contactEmail || settings?.contactEmail || 'mohamed.elhon@gmail.com';
  const contactPhone = maintenanceConfig?.contactPhone || settings?.contactPhone || '+201096123416';
  const whatsappNumber = maintenanceConfig?.whatsapp || settings?.whatsappNumber || '+201096123416';
  const cleanWhatsapp = whatsappNumber.replace(/[^0-9]/g, '');
  const allowAdminLogin = maintenanceConfig?.allowAdminLogin !== false;

  // Countdown Calculation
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
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [maintenanceConfig?.estimatedEndTime]);

  return (
    <div
      id="maintenance-page-root"
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#08090B] text-white flex flex-col justify-between relative overflow-hidden font-sans selection:bg-amber-500/30 selection:text-amber-200"
    >
      {/* Background Ambient Glows & Grid */}
      <div className="fixed inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 font-black text-black text-lg">
            MG
          </div>
          <div>
            <div className="text-sm font-bold text-white tracking-wide">
              {isAr ? 'محمد جمعة' : 'Mohamed Gomaa'}
            </div>
            <div className="text-[10px] text-zinc-400 font-mono">
              {isAr ? 'الستوديو الرقمي' : 'Digital Studio'}
            </div>
          </div>
        </div>

        {/* Controls: Language & Admin Login */}
        <div className="flex items-center gap-3">
          <button
            id="maintenance-lang-toggle"
            onClick={onToggleLanguage}
            type="button"
            className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white transition-all flex items-center gap-1.5 backdrop-blur-md"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'English' : 'العربية'}</span>
          </button>

          {allowAdminLogin && (
            <button
              id="maintenance-admin-portal-btn"
              onClick={onOpenAdminLogin}
              type="button"
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-bold text-amber-300 hover:text-amber-200 transition-all flex items-center gap-1.5 backdrop-blur-md shadow-sm"
              title={isAr ? 'دخول لوحة تحكم المسؤول' : 'Admin Login'}
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'دخول الإدارة' : 'Admin Login'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Card */}
      <main className="relative z-10 w-full max-w-3xl mx-auto px-6 py-12 flex-1 flex flex-col items-center justify-center text-center">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-bold mb-8 shadow-inner shadow-amber-500/10 animate-pulse">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>{isAr ? 'وضع الصيانة والتطوير النشط' : 'Maintenance & Upgrades Active'}</span>
        </div>

        {/* Hero Icon with Pulse Ring */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-500/20 via-orange-500/10 to-transparent border border-amber-500/30 flex items-center justify-center backdrop-blur-xl shadow-2xl shadow-amber-500/20">
            <Wrench className="w-11 h-11 text-amber-400 animate-bounce" style={{ animationDuration: '3s' }} />
          </div>
          <div className="absolute -inset-2 rounded-[28px] border border-amber-500/20 pointer-events-none -z-10 animate-pulse" />
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4 max-w-2xl">
          {title}
        </h1>

        {/* Message */}
        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl mb-8">
          {message}
        </p>

        {/* Optional Live Countdown Timer */}
        {timeLeft && !timeLeft.isExpired && (
          <div className="w-full max-w-md p-5 rounded-2xl bg-[#111318]/90 border border-amber-500/20 backdrop-blur-xl mb-10 shadow-xl">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-400 mb-3">
              <Clock className="w-4 h-4" />
              <span>{isAr ? 'الوقت المتبقي لانتهاء الصيانة التقريبية' : 'Estimated Time Remaining'}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center" dir="ltr">
              <div className="p-3 rounded-xl bg-[#08090B] border border-white/5">
                <div className="text-xl sm:text-2xl font-black text-white font-mono">{timeLeft.days}</div>
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">{isAr ? 'أيام' : 'Days'}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#08090B] border border-white/5">
                <div className="text-xl sm:text-2xl font-black text-white font-mono">
                  {String(timeLeft.hours).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">{isAr ? 'ساعات' : 'Hours'}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#08090B] border border-white/5">
                <div className="text-xl sm:text-2xl font-black text-white font-mono">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">{isAr ? 'دقائق' : 'Mins'}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#08090B] border border-white/5">
                <div className="text-xl sm:text-2xl font-black text-amber-400 font-mono">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">{isAr ? 'ثواني' : 'Secs'}</div>
              </div>
            </div>
          </div>
        )}

        {/* Urgent Contact & Communication Channels */}
        <div className="w-full max-w-lg p-6 rounded-3xl bg-[#111318]/70 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl">
          <div className="text-xs font-bold text-zinc-300 flex items-center justify-center gap-2">
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'للاستفسارات العاجلة والمشاريع الجارية:' : 'For urgent inquiries or active projects:'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* WhatsApp */}
            <a
              id="maintenance-whatsapp-link"
              href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                isAr ? 'مرحباً م. محمد، أتواصل معك بخصوص الموقع.' : 'Hello Eng. Mohamed, reaching out regarding the site.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
            </a>

            {/* Phone */}
            <a
              id="maintenance-phone-link"
              href={`tel:${contactPhone}`}
              className="px-4 py-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs font-bold transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <Phone className="w-4 h-4" />
              <span>{isAr ? 'اتصال مباشر' : 'Phone Call'}</span>
            </a>

            {/* Email */}
            <a
              id="maintenance-email-link"
              href={`mailto:${contactEmail}`}
              className="px-4 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-bold transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <Mail className="w-4 h-4" />
              <span>{isAr ? 'البريد' : 'Email'}</span>
            </a>
          </div>

          {/* Social Links */}
          {maintenanceConfig?.showSocialLinks !== false && (
            <div className="pt-2 border-t border-white/5 flex items-center justify-center">
              <SocialIconList settings={settings} size="sm" />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 text-center text-xs text-zinc-500 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          © {new Date().getFullYear()} {isAr ? 'محمد جمعة — كافة الحقوق محفوظة.' : 'Mohamed Gomaa — All Rights Reserved.'}
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-zinc-400 font-mono">Status: 503 Maintenance</span>
          <span className="w-1 h-1 rounded-full bg-zinc-700" />
          <button
            onClick={onOpenAdminLogin}
            type="button"
            className="text-zinc-400 hover:text-amber-400 transition-colors flex items-center gap-1"
          >
            <Lock className="w-3 h-3" />
            <span>{isAr ? 'بوابة المسؤول' : 'Admin Area'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

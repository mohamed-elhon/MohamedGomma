import React, { useState, useEffect } from 'react';
import {
  Wrench,
  AlertTriangle,
  Clock,
  MessageCircle,
  Phone,
  Mail,
  X,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info,
} from 'lucide-react';
import { Language, MaintenanceConfig, WebsiteSettings } from '../types';

interface MaintenanceBannerProps {
  language: Language;
  maintenanceConfig?: MaintenanceConfig;
  settings?: WebsiteSettings | null;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export const MaintenanceBanner: React.FC<MaintenanceBannerProps> = ({
  language,
  maintenanceConfig,
  settings,
}) => {
  const isAr = language === 'ar';
  const [isDismissed, setIsDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const title =
    (isAr ? maintenanceConfig?.title?.ar : maintenanceConfig?.title?.en) ||
    (isAr ? 'الموقع تحت الصيانة والتطوير الدوري' : 'System Maintenance & Upgrades Active');

  const message =
    (isAr ? maintenanceConfig?.message?.ar : maintenanceConfig?.message?.en) ||
    (isAr
      ? 'نقوم حالياً بإجراء تحديثات دورية وتطويرات لتحسين تجربة المستخدم ورفع كفاءة الخوادم والأمان. الموقع متاح للتصفح وسنعود بكامل الطاقة قريباً.'
      : 'We are currently performing routine upgrades and performance improvements. The site remains browsable and will be back in full capacity shortly.');

  const contactEmail = maintenanceConfig?.contactEmail || settings?.contactEmail || 'mohamed.elhon@gmail.com';
  const contactPhone = maintenanceConfig?.contactPhone || settings?.contactPhone || '+201096123416';
  const whatsappNumber = maintenanceConfig?.whatsapp || settings?.whatsappNumber || '+201096123416';
  const cleanWhatsapp = whatsappNumber.replace(/[^0-9]/g, '');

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

  if (isDismissed) {
    return (
      <div
        id="maintenance-minimized-pill"
        dir={isAr ? 'rtl' : 'ltr'}
        className="fixed bottom-20 start-4 z-40"
      >
        <button
          onClick={() => setIsDismissed(false)}
          type="button"
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold backdrop-blur-xl shadow-lg shadow-amber-950/40 transition-all hover:scale-105"
          title={title}
        >
          <Wrench className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
          <span>{isAr ? 'وضع الصيانة نشط' : 'Maintenance Active'}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      id="maintenance-live-banner"
      dir={isAr ? 'rtl' : 'ltr'}
      className="relative z-40 w-full bg-gradient-to-r from-amber-950/90 via-[#181208]/95 to-amber-950/90 border-b border-amber-500/30 text-white backdrop-blur-xl shadow-lg transition-all"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Left / Start: Badge, Icon & Title */}
        <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            <Wrench className="w-3.5 h-3.5" />
            <span>{isAr ? 'تنبيه صيانة وتحديث' : 'Maintenance Notice'}</span>
          </div>

          <span className="font-bold text-amber-200 line-clamp-1">{title}</span>

          {/* Optional countdown preview badge */}
          {timeLeft && !timeLeft.isExpired && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/40 border border-amber-500/20 text-amber-300 font-mono text-[10px]">
              <Clock className="w-3 h-3" />
              <span>
                {timeLeft.days > 0 ? `${timeLeft.days}d ` : ''}
                {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}
              </span>
            </div>
          )}
        </div>

        {/* Right / End: Direct Action Links & Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick WhatsApp */}
          <a
            href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
              isAr ? 'مرحباً، أتواصل معك بخصوص الموقع والصيانة الجارية.' : 'Hello, reaching out regarding the site maintenance.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-semibold text-[11px] transition-all hover:scale-105"
          >
            <MessageCircle className="w-3 h-3" />
            <span className="hidden md:inline">{isAr ? 'واتساب مباشر' : 'WhatsApp'}</span>
          </a>

          {/* Toggle Details button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            type="button"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-300 hover:text-white font-medium text-[11px] transition-all"
          >
            <Info className="w-3 h-3 text-amber-400" />
            <span>{isExpanded ? (isAr ? 'إخفاء التفاصيل' : 'Hide Details') : (isAr ? 'التفاصيل' : 'Details')}</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {/* Dismiss button */}
          <button
            onClick={() => setIsDismissed(true)}
            type="button"
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
            title={isAr ? 'إخفاء الشريط' : 'Dismiss Banner'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Details Drawer */}
      {isExpanded && (
        <div className="border-t border-amber-500/20 bg-black/40 px-4 sm:px-6 py-4">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <p className="text-xs text-amber-100/90 leading-relaxed">{message}</p>
              <div className="flex items-center gap-4 text-[11px] text-zinc-400 pt-1">
                {contactPhone && (
                  <a href={`tel:${contactPhone}`} className="flex items-center gap-1 hover:text-amber-300">
                    <Phone className="w-3 h-3 text-indigo-400" />
                    <span>{contactPhone}</span>
                  </a>
                )}
                {contactEmail && (
                  <a href={`mailto:${contactEmail}`} className="flex items-center gap-1 hover:text-amber-300">
                    <Mail className="w-3 h-3 text-cyan-400" />
                    <span>{contactEmail}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Countdown Full Box if configured */}
            {timeLeft && !timeLeft.isExpired && (
              <div className="p-2.5 rounded-xl bg-[#08090B] border border-amber-500/30 flex items-center gap-2 text-center" dir="ltr">
                <div className="px-2 py-1 rounded bg-white/5 min-w-[36px]">
                  <div className="text-xs font-bold text-white font-mono">{timeLeft.days}</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{isAr ? 'يوم' : 'Days'}</div>
                </div>
                <span className="text-zinc-600">:</span>
                <div className="px-2 py-1 rounded bg-white/5 min-w-[36px]">
                  <div className="text-xs font-bold text-white font-mono">{String(timeLeft.hours).padStart(2, '0')}</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{isAr ? 'ساعة' : 'Hrs'}</div>
                </div>
                <span className="text-zinc-600">:</span>
                <div className="px-2 py-1 rounded bg-white/5 min-w-[36px]">
                  <div className="text-xs font-bold text-white font-mono">{String(timeLeft.minutes).padStart(2, '0')}</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{isAr ? 'دقيقة' : 'Min'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

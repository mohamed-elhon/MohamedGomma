import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Smartphone,
  Download,
  Share2,
  PlusSquare,
  CheckCircle2,
  X,
  Bell,
  Sparkles,
  Zap,
  WifiOff,
  ShieldCheck,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Language } from '../../types';
import { soundManager } from '../../utils/soundEffects';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const { isInstallable, isInstalled, isIOS, isStandalone, install } = usePWAInstall();
  const [installSuccess, setInstallSuccess] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const isAr = language === 'ar';

  const handleInstallClick = async () => {
    setIsInstalling(true);
    try {
      const outcome = await install();
      if (outcome) {
        setInstallSuccess(true);
        soundManager.playNotificationChime();
        setTimeout(() => {
          onClose();
        }, 2500);
      }
    } catch (err) {
      console.warn('Install error:', err);
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-lg bg-[#0E1015] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden z-10 text-white"
          >
            {/* Ambient Gradient Header Glow */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-emerald-500/15 via-cyan-500/10 to-transparent pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 end-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors z-20"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-5 sm:p-7 relative z-10">
              {/* App Identity Banner */}
              <div className="flex items-center gap-3.5 mb-5">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl p-1 bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-500 shadow-lg shadow-emerald-950/40 flex-shrink-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="MG Studio App Icon"
                    className="w-full h-full object-contain rounded-xl bg-[#08090B]"
                    onError={(e) => {
                      // Fallback to SVG if PNG fails
                      (e.target as HTMLImageElement).src = '/icon.svg';
                    }}
                  />
                  <div className="absolute -bottom-1 -end-1 w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center border-2 border-[#0E1015]">
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-start">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                      {isAr ? 'تطبيق محمد جمعة | MG Studio' : 'Mohamed Gomaa | MG Studio'}
                    </h3>
                  </div>
                  <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5 mt-0.5">
                    <Sparkles className="w-3 h-3" />
                    <span>{isAr ? 'تطبيق ويب تقدمي للهواتف الذكية (PWA)' : 'Progressive Web App'}</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                    {isAr ? 'تصميم مواقع • برمجة • استشارات • تنبيهات حية' : 'Web & Digital Studio • Realtime Alerts'}
                  </p>
                </div>
              </div>

              {/* Already Installed Notification State */}
              {(isStandalone || isInstalled) && !installSuccess ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 mb-5 text-start">
                  <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm mb-1">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <span>{isAr ? 'التطبيق مثبت بالفعل على جهازك!' : 'App is already installed on your device!'}</span>
                  </div>
                  <p className="text-xs text-zinc-300">
                    {isAr
                      ? 'يمكنك الآن فتح التطبيق مباشرة من شاشتك الرئيسية والتمتع بكافة الميزات، العمل بدون إنترنت، وتلقي التنبيهات الفورية.'
                      : 'You can launch the app directly from your home screen and enjoy full offline support and live alerts.'}
                  </p>
                </div>
              ) : null}

              {/* Success Message After Installing */}
              {installSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-center mb-5"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <h4 className="font-bold text-emerald-300 text-sm">
                    {isAr ? 'تم بدء تثبيت التطبيق بنجاح!' : 'App installation started successfully!'}
                  </h4>
                  <p className="text-xs text-zinc-300 mt-1">
                    {isAr ? 'ستجد أيقونة التطبيق الآن في شاشتك الرئيسية وتطبيقات الهاتف.' : 'You can find the app icon on your home screen.'}
                  </p>
                </motion.div>
              )}

              {/* PWA Core Advantages Grid */}
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5 mb-5 text-start">
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 flex-shrink-0 mt-0.5">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">
                      {isAr ? 'خفيف وسريع جداً' : 'Ultra Fast & Light'}
                    </h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {isAr ? 'لا يستهلك مساحة تخزين الهاتف' : 'Minimal device storage'}
                    </p>
                  </div>
                </div>

                <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 flex-shrink-0 mt-0.5">
                    <WifiOff className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">
                      {isAr ? 'يعمل دون إنترنت' : 'Offline Support'}
                    </h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {isAr ? 'تصفح الخدمات والملفات أوفلاين' : 'Cached for instant access'}
                    </p>
                  </div>
                </div>

                <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 flex-shrink-0 mt-0.5">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">
                      {isAr ? 'إشعارات المدير الفورية' : 'Manager Push Alerts'}
                    </h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {isAr ? 'تنبيه فوري بالرسائل والطلبات' : 'Real-time message alerts'}
                    </p>
                  </div>
                </div>

                <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 flex-shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">
                      {isAr ? 'آمن ومحمي 100%' : '100% Safe & Secure'}
                    </h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {isAr ? 'اتصال مشفر ومستضاف سحابياً' : 'Encrypted cloud connection'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Specific Instructions for iOS Safari vs Android/Desktop */}
              {isIOS ? (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent border border-blue-500/20 mb-5 text-start space-y-3">
                  <div className="flex items-center gap-2 text-blue-400 font-bold text-xs sm:text-sm">
                    <Smartphone className="w-4 h-4" />
                    <span>{isAr ? 'طريقة التثبيت على هواتف آيفون وآيباد (iOS Safari):' : 'How to install on iPhone & iPad (Safari):'}</span>
                  </div>

                  <div className="space-y-2 text-xs text-zinc-300">
                    <div className="flex items-center gap-2.5 bg-black/40 p-2.5 rounded-xl border border-white/5">
                      <span className="w-5 h-5 rounded-full bg-blue-500 text-white font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                        1
                      </span>
                      <span>
                        {isAr ? (
                          <>
                            اضغط على زر <strong>المشاركة (Share)</strong> <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-400" /> في شريط متصفح سفاري بالأسفل.
                          </>
                        ) : (
                          <>
                            Tap the <strong>Share button</strong> <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-400" /> in the Safari bottom toolbar.
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-black/40 p-2.5 rounded-xl border border-white/5">
                      <span className="w-5 h-5 rounded-full bg-blue-500 text-white font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                        2
                      </span>
                      <span>
                        {isAr ? (
                          <>
                            مرر القائمة لأسفل ثم اختر <strong>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-emerald-400" />.
                          </>
                        ) : (
                          <>
                            Scroll down and select <strong>"Add to Home Screen"</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-emerald-400" />.
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Primary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5">
                {isInstallable && (
                  <button
                    onClick={handleInstallClick}
                    disabled={isInstalling}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {isInstalling
                        ? (isAr ? 'جاري التثبيت...' : 'Installing...')
                        : (isAr ? 'تثبيت التطبيق على هاتفك الآن' : 'Install App on Your Phone')}
                    </span>
                  </button>
                )}

                {/* If Not Installable via prompt (e.g. desktop non-prompt or already standalone) */}
                {!isInstallable && !isIOS && !isStandalone && (
                  <div className="w-full text-center py-2 px-3 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-300">
                    {isAr
                      ? 'يمكنك تثبيت التطبيق مباشرة عبر خيارات المتصفح (⋮) ثم "تثبيت التطبيق" أو "إضافة للشاشة الرئيسية".'
                      : 'You can install directly from your browser menu (⋮) -> "Install App" / "Add to Home screen".'}
                  </div>
                )}

                <button
                  onClick={onClose}
                  className="w-full sm:w-auto py-3 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-300 hover:text-white font-semibold text-xs transition-colors"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

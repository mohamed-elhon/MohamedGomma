import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, Download, X, Sparkles } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Language } from '../../types';

interface PWAInstallBannerProps {
  language: Language;
  onOpenModal: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  language,
  onOpenModal,
}) => {
  const { isInstallable, isInstalled, isStandalone, isIOS } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const isAr = language === 'ar';

  useEffect(() => {
    const isDismissed = sessionStorage.getItem('mg_pwa_banner_dismissed') === 'true';
    if (isDismissed) {
      setDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem('mg_pwa_banner_dismissed', 'true');
  };

  // Do not show if already running as standalone app, already installed, or dismissed in session
  if (isStandalone || isInstalled || dismissed) {
    return null;
  }

  // Only show if installable or iOS device
  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed bottom-16 md:bottom-5 start-3 end-3 md:start-auto md:end-5 z-40 max-w-sm"
      >
        <div className="relative flex items-center gap-3 p-3 rounded-2xl bg-[#0F1218]/95 border border-emerald-500/30 text-white shadow-xl shadow-black/60 backdrop-blur-xl">
          {/* App Icon */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-0.5 shadow-md shadow-emerald-950/40 flex-shrink-0">
            <img
              src="/pwa-192x192.png"
              alt="App Icon"
              className="w-full h-full object-contain rounded-[10px] bg-[#08090B]"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/icon.svg';
              }}
            />
          </div>

          {/* Text Info */}
          <div className="flex-1 min-w-0 text-start">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
              <span>{isAr ? 'تطبيق محمد جمعة' : 'Mohamed Gomaa App'}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[10px] text-zinc-300 truncate">
              {isAr ? 'تثبيت سريع • إشعارات المدير والعميل' : 'Install on phone • Live push alerts'}
            </p>
          </div>

          {/* Install Trigger Button */}
          <button
            onClick={onOpenModal}
            className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-all active:scale-95 flex items-center gap-1.5 flex-shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? 'تثبيت' : 'Install'}</span>
          </button>

          {/* Dismiss button */}
          <button
            onClick={handleDismiss}
            className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

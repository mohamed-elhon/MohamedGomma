import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { Language } from '../../types';
import { CheckCircle2, AlertCircle, AlertTriangle, Bell, X, ArrowUpRight } from 'lucide-react';

interface AdminToastsProps {
  language?: Language;
  onNavigateTab?: (tab: string) => void;
}

export const AdminToasts: React.FC<AdminToastsProps> = ({ language = 'ar', onNavigateTab }) => {
  const { toasts, removeToast } = useCms();
  const isAr = language === 'ar';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed bottom-6 end-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-3"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          let bg = 'bg-[#111318] border-white/10 text-white';
          let icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;

          if (toast.type === 'error') {
            bg = 'bg-rose-950/95 border-rose-500/40 text-rose-100 shadow-rose-950/40';
            icon = <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />;
          } else if (toast.type === 'warning') {
            bg = 'bg-amber-950/95 border-amber-500/40 text-amber-100 shadow-amber-950/40';
            icon = <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />;
          } else if (toast.type === 'info') {
            bg = 'bg-indigo-950/95 border-indigo-500/40 text-indigo-100 shadow-indigo-950/40';
            icon = <Bell className="w-5 h-5 text-indigo-400 shrink-0 animate-bounce" />;
          } else {
            bg = 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100 shadow-emerald-950/40';
          }

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              onClick={() => {
                if (toast.onClick) {
                  toast.onClick();
                } else if (toast.title?.includes('استفسار') || toast.title?.includes('رسالة')) {
                  if (onNavigateTab) onNavigateTab('messages');
                }
              }}
              className={`pointer-events-auto p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-start justify-between gap-3 cursor-pointer hover:scale-[1.02] transition-transform ${bg}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5">{icon}</div>
                <div className="min-w-0 flex-1">
                  {toast.title && (
                    <div className="text-xs font-bold text-white font-arabic mb-0.5 flex items-center gap-1.5">
                      <span>{toast.title}</span>
                      <ArrowUpRight className="w-3 h-3 text-indigo-300 inline" />
                    </div>
                  )}
                  <p className="text-xs leading-relaxed opacity-90 line-clamp-2">{toast.text}</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeToast(toast.id);
                }}
                className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

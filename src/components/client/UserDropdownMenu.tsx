import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  LayoutDashboard,
  Shield,
  Share2,
  LogOut,
  Sparkles,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Language } from '../../types';

interface UserDropdownMenuProps {
  language: Language;
  onOpenClientDashboard: () => void;
  onOpenAdminDashboard?: () => void;
  onShareSite?: () => void;
}

export const UserDropdownMenu: React.FC<UserDropdownMenuProps> = ({
  language,
  onOpenClientDashboard,
  onOpenAdminDashboard,
  onShareSite,
}) => {
  const isAr = language === 'ar';
  const { user, userProfile, adminUser, isAdmin, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName =
    userProfile?.name ||
    user?.displayName ||
    adminUser?.name ||
    user?.email?.split('@')[0] ||
    (isAr ? 'المشترك' : 'Subscriber');

  const photoURL = userProfile?.avatar || userProfile?.photoURL || user?.photoURL;
  const userEmail = userProfile?.email || user?.email || adminUser?.email || '';

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const handleShare = async () => {
    if (onShareSite) {
      onShareSite();
    } else if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: isAr ? 'محمد جمعة | مطور ويب ومصمم أنظمة رقمية' : 'Mohamed Gomaa | Digital Solutions Architect',
          text: isAr ? 'موقع محمد جمعة لتصميم وتطوير مواقع الويب وأنظمة CRM والحلول التقنية' : 'Portfolio and digital services by Mohamed Gomaa',
          url: window.location.origin || window.location.href,
        });
      } catch {
        // user cancelled or share failed
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.origin || window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="relative inline-block" ref={dropdownRef} dir={isAr ? 'rtl' : 'ltr'}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 pe-3 rounded-full bg-slate-100/90 dark:bg-[#0A1E21]/90 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 border border-slate-200 dark:border-emerald-400/30 transition-all shadow-sm group cursor-pointer"
        aria-expanded={isOpen}
      >
        {photoURL ? (
          <img
            src={photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-emerald-400/50"
          />
        ) : (
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-[#041312] font-extrabold text-xs flex items-center justify-center shadow-md keep-obsidian">
            {getInitials(displayName)}
          </div>
        )}

        <div className="flex flex-col text-start leading-none max-w-[120px] sm:max-w-[140px] truncate">
          <span className="text-xs font-bold text-slate-800 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
            {displayName}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-emerald-100/60 font-medium flex items-center gap-1 mt-0.5">
            {isAdmin ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{isAr ? 'المدير' : 'Admin'}</span>
            ) : (
              <span>{isAr ? 'مشترك معتمد' : 'Subscriber'}</span>
            )}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 dark:text-emerald-200/70 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-emerald-500' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0 mt-2 w-64 bg-white/95 dark:bg-[#071618]/95 backdrop-blur-2xl rounded-2xl border border-slate-200 dark:border-emerald-400/25 shadow-2xl shadow-black/35 overflow-hidden z-50 p-2"
          >
            <div className="p-3 bg-emerald-50/70 dark:bg-emerald-500/[0.08] rounded-xl border border-emerald-200/70 dark:border-emerald-400/20 mb-2">
              <div className="flex items-center gap-2.5">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400/50"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-[#041312] font-extrabold text-sm flex items-center justify-center shadow-md keep-obsidian">
                    {getInitials(displayName)}
                  </div>
                )}
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {displayName}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-emerald-100/60 truncate font-mono">
                    {userEmail}
                  </span>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>
                      {isAdmin ? (isAr ? 'لوحة الإدارة الكاملة' : 'Full Administrator') : (isAr ? 'عضوية المشتركين' : 'Active Subscriber')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenClientDashboard();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <LayoutDashboard className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {isAr ? 'لوحة تحكم المشترك' : 'Subscriber Dashboard'}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-emerald-100/55">
                    {isAr ? 'الاشتراكات، الفواتير، الملف الشخصي' : 'Subscriptions, Invoices, Profile'}
                  </span>
                </div>
              </button>

              {isAdmin && onOpenAdminDashboard && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdminDashboard();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isAr ? 'لوحة تحكم المدير CMS' : 'Admin Control Panel'}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-emerald-100/55">
                      {isAr ? 'إدارة المشاريع، المشتركين، والفواتير' : 'Manage Site, Users, & Invoices'}
                    </span>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  handleShare();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-teal-500/12 border border-teal-500/25 text-teal-600 dark:text-teal-300 flex items-center justify-center flex-shrink-0">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {copied ? (isAr ? 'تم نسخ الرابط!' : 'Link Copied!') : (isAr ? 'مشاركة الموقع' : 'Share Website')}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-emerald-100/55">
                    {isAr ? 'إرسال أو نسخ رابط الموقع للآخرين' : 'Share portfolio link with others'}
                  </span>
                </div>
              </button>

              <div className="border-t border-slate-200 dark:border-emerald-400/15 my-1" />

              <button
                onClick={async () => {
                  setIsOpen(false);
                  await logout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-start cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-rose-500/12 border border-rose-500/25 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
                  <LogOut className="w-3.5 h-3.5" />
                </div>
                <span className="font-bold">{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

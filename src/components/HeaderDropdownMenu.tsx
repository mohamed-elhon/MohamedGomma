import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  LayoutDashboard,
  Shield,
  Share2,
  LogOut,
  Sparkles,
  Check,
  LogIn,
  Smartphone,
  BellRing,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Language } from '../types';

interface HeaderDropdownMenuProps {
  language: Language;
  onToggleLanguage: () => void;
  onOpenAdmin?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onOpenClientDashboard?: () => void;
  onShareSite?: () => void;
  onOpenInstallApp?: () => void;
  onOpenManagerNotif?: () => void;
  isAvailable?: boolean;
}

export const HeaderDropdownMenu: React.FC<HeaderDropdownMenuProps> = ({
  language,
  onToggleLanguage,
  onOpenAdmin,
  onOpenAuth,
  onOpenClientDashboard,
  onShareSite,
  onOpenInstallApp,
  onOpenManagerNotif,
  isAvailable = true,
}) => {
  const isAr = language === 'ar';
  const { user, userProfile, adminUser, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = Boolean(user || userProfile || adminUser);

  // Close when clicked outside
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
          text: isAr
            ? 'موقع محمد جمعة لتصميم وتطوير مواقع الويب وأنظمة CRM والحلول التقنية'
            : 'Portfolio and digital services by Mohamed Gomaa',
          url: window.location.origin || window.location.href,
        });
      } catch {
        // user cancelled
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
      {/* Circular Profile / User Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0.5 bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200/90 dark:hover:bg-white/15 border border-slate-200/80 dark:border-white/10 transition-all shadow-sm flex items-center justify-center group hover:scale-105 active:scale-95 flex-shrink-0"
        aria-expanded={isOpen}
        aria-label={isAr ? 'حساب المستخدم والقائمة' : 'User Account & Menu'}
        title={isAuthenticated ? displayName : (isAr ? 'تسجيل الدخول والقائمة' : 'Sign In & Menu')}
      >
        {isAuthenticated ? (
          photoURL ? (
            <img
              src={photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover border border-emerald-500/40 shadow-inner"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-xs flex items-center justify-center shadow-inner">
              {getInitials(displayName)}
            </div>
          )
        ) : (
          <div className="w-full h-full rounded-full flex items-center justify-center text-slate-700 dark:text-zinc-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            <User className="w-4 h-4" />
          </div>
        )}

        {/* Small active status dot on bottom corner */}
        <span className="absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#08090B] shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
      </button>

      {/* Animated Unified Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute end-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#11141A] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl shadow-black/40 overflow-hidden z-50 p-2"
          >
            {/* Top Section: User Info or Login Prompt */}
            {isAuthenticated ? (
              <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5 mb-2">
                <div className="flex items-center gap-2.5">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-emerald-500/40 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-sm flex items-center justify-center shadow-md shrink-0">
                      {getInitials(displayName)}
                    </div>
                  )}
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {displayName}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-[#9297A3] truncate font-mono">
                      {userEmail}
                    </span>
                    <div className="mt-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                        <Sparkles className="w-2.5 h-2.5" />
                        {isAdmin
                          ? isAr
                            ? 'لوحة الإدارة الكاملة'
                            : 'Full Administrator'
                          : isAr
                          ? 'عضوية المشتركين'
                          : 'Active Subscriber'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-gradient-to-br from-emerald-600/10 via-teal-600/5 to-transparent rounded-xl border border-emerald-500/20 mb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {isAr ? 'بوابة المشتركين والعملاء' : 'Client & Subscriber Portal'}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-[#9297A3] mt-0.5">
                      {isAr ? 'سجل دخولك لمتابعة المشاريع والفواتير' : 'Sign in to access projects & invoices'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onOpenAuth?.('login');
                    }}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Menu Action Items */}
            <div className="space-y-0.5">
              {/* Client/Subscriber Dashboard */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (isAuthenticated && onOpenClientDashboard) {
                    onOpenClientDashboard();
                  } else {
                    onOpenAuth?.('login');
                  }
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-emerald-600 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-white/5 transition-colors text-start"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <LayoutDashboard className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {isAr ? 'لوحة تحكم المشترك' : 'Subscriber Dashboard'}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                    {isAr ? 'الاشتراكات، الفواتير، الملف الشخصي' : 'Subscriptions, Invoices, Profile'}
                  </span>
                </div>
              </button>

              {/* Admin Portal (Admin Only) */}
              {isAdmin && onOpenAdmin && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-emerald-600 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-white/5 transition-colors text-start"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {isAr ? 'لوحة تحكم المدير CMS' : 'Admin Control Panel'}
                      </span>
                      {isAdmin && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                          {isAr ? 'مدير' : 'Admin'}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                      {isAr ? 'إدارة المشاريع، المشتركين، والفواتير' : 'Manage Site, Users, & Invoices'}
                    </span>
                  </div>
                </button>
              )}

              {/* Manager Notifications (Admin Only) */}
              {isAdmin && onOpenManagerNotif && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenManagerNotif();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-white/5 transition-colors text-start"
                >
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
                    <BellRing className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {isAr ? 'إشعارات وتنبيهات المدير' : 'Manager Notifications'}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                      {isAr ? 'تنبيهات فورية عند وصول رسائل أو طلبات' : 'Instant push & sound alerts'}
                    </span>
                  </div>
                </button>
              )}

              {/* Install PWA App on Phone */}
              {onOpenInstallApp && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenInstallApp();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-white/5 transition-colors text-start"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {isAr ? 'تثبيت التطبيق على الهاتف' : 'Install Mobile App'}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                        PWA
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                      {isAr ? 'تطبيق أصلي سريع مع دعم دون إنترنت' : 'Fast, native app with offline access'}
                    </span>
                  </div>
                </button>
              )}

              {/* Share Website */}
              <button
                onClick={() => {
                  handleShare();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-emerald-600 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-white/5 transition-colors text-start"
              >
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {copied ? (isAr ? 'تم نسخ الرابط!' : 'Link Copied!') : isAr ? 'مشاركة الموقع' : 'Share Website'}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                    {isAr ? 'إرسال أو نسخ رابط الموقع للآخرين' : 'Share portfolio link with others'}
                  </span>
                </div>
              </button>

              {/* Availability Status Indicator */}
              {isAvailable && (
                <div className="px-3 py-2 rounded-xl bg-emerald-500/5 border border-emerald-500/15 flex items-center justify-between text-xs mt-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                      {isAr ? 'متاح للمشاريع والعمل الحر' : 'Available for New Projects'}
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 font-mono font-semibold">
                    2026 Active
                  </span>
                </div>
              )}

              {/* Logout Button (if authenticated) */}
              {isAuthenticated && (
                <>
                  <div className="border-t border-slate-200 dark:border-white/5 my-1" />
                  <button
                    onClick={async () => {
                      setIsOpen(false);
                      await logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-start"
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
                      <LogOut className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold">{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

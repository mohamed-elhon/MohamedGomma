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
      {/* Circular Profile / User Trigger Button with Emerald Ring */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-0.5 bg-slate-100/90 dark:bg-[#0A1E21]/90 hover:bg-emerald-50 dark:hover:bg-emerald-500/20 border border-slate-200 dark:border-emerald-400/35 hover:border-emerald-400/70 transition-all shadow-sm dark:shadow-[0_0_16px_-4px_rgba(16,185,129,0.45)] flex items-center justify-center group active:scale-95 flex-shrink-0 cursor-pointer"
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
              className="w-full h-full rounded-full object-cover border border-emerald-400/50"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-[#041312] font-extrabold text-xs flex items-center justify-center shadow-inner keep-obsidian">
              {getInitials(displayName)}
            </div>
          )
        ) : (
          <div className="w-full h-full rounded-full flex items-center justify-center text-slate-700 dark:text-emerald-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
            <User className="w-4 h-4" />
          </div>
        )}
      </button>

      {/* Animated Obsidian Emerald-Glass Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0 mt-2.5 w-72 sm:w-80 bg-white/95 dark:bg-[#071618]/95 backdrop-blur-2xl rounded-2xl border border-slate-200 dark:border-emerald-400/25 shadow-2xl shadow-black/25 dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),0_0_30px_-10px_rgba(16,185,129,0.28)] overflow-hidden z-50 p-2.5"
          >
            {/* Subtle top specular emerald sheen */}
            <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

            {/* Top Section: User Info or Login Prompt */}
            {isAuthenticated ? (
              <div className="p-3 bg-emerald-50/70 dark:bg-emerald-500/[0.08] rounded-xl border border-emerald-200/70 dark:border-emerald-400/20 mb-2">
                <div className="flex items-center gap-2.5">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400/60 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-[#041312] font-extrabold text-sm flex items-center justify-center shadow-md shrink-0 keep-obsidian">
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
                    <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      <Sparkles className="w-2.5 h-2.5 shrink-0" />
                      <span>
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
              <div className="p-3 bg-gradient-to-br from-emerald-500/12 via-teal-500/8 to-transparent rounded-xl border border-emerald-400/25 mb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {isAr ? 'بوابة المشتركين والعملاء' : 'Client & Subscriber Portal'}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-emerald-100/65 mt-0.5">
                      {isAr ? 'سجل دخولك لمتابعة المشاريع والفواتير' : 'Sign in to access projects & invoices'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onOpenAuth?.('login');
                    }}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full emerald-cta-btn text-white text-xs font-bold cursor-pointer keep-white"
                  >
                    <LogIn className="w-3.5 h-3.5 text-white" />
                    <span className="text-white">{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Menu Action Items */}
            <div className="space-y-1">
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
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <LayoutDashboard className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {isAr ? 'لوحة تحكم المشترك' : 'Subscriber Dashboard'}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-emerald-100/55 truncate">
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {isAr ? 'لوحة تحكم المدير CMS' : 'Admin Control Panel'}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        · {isAr ? 'مدير' : 'Admin'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-emerald-100/55 truncate">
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-teal-500/12 border border-teal-500/25 text-teal-600 dark:text-teal-300 flex items-center justify-center flex-shrink-0">
                    <BellRing className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isAr ? 'إشعارات وتنبيهات المدير' : 'Manager Notifications'}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-emerald-100/55 truncate">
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
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isAr ? 'تثبيت التطبيق على الهاتف' : 'Install Mobile App'}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-emerald-100/55 truncate">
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
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-emerald-50/85 hover:text-emerald-700 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-emerald-400/10 transition-colors text-start cursor-pointer"
              >
                <div className="w-8 h-8 rounded-xl bg-teal-500/12 border border-teal-500/25 text-teal-600 dark:text-teal-300 flex items-center justify-center flex-shrink-0">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {copied ? (isAr ? 'تم نسخ الرابط!' : 'Link Copied!') : isAr ? 'مشاركة الموقع' : 'Share Website'}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-emerald-100/55 truncate">
                    {isAr ? 'إرسال أو نسخ رابط الموقع للآخرين' : 'Share portfolio link with others'}
                  </span>
                </div>
              </button>

              {/* Availability Status Row */}
              {isAvailable && (
                <div className="px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-between text-xs mt-1.5">
                  <span className="text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                    {isAr ? 'متاح للمشاريع والعمل الحر' : 'Available for New Projects'}
                  </span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                    Active
                  </span>
                </div>
              )}

              {/* Logout Button (if authenticated) */}
              {isAuthenticated && (
                <>
                  <div className="border-t border-slate-200 dark:border-emerald-400/15 my-1.5" />
                  <button
                    onClick={async () => {
                      setIsOpen(false);
                      await logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors text-start cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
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

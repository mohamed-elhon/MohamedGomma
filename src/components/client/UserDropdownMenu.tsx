import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  ChevronDown,
  LayoutDashboard,
  Shield,
  Share2,
  LogOut,
  Sparkles,
  Check,
  CreditCard,
  Layers,
  Settings,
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
      {/* Trigger Button: User Photo + Name + Dropdown Arrow */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 pe-3 rounded-full bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200/90 dark:hover:bg-white/15 border border-slate-200/80 dark:border-white/10 transition-all shadow-sm group"
        aria-expanded={isOpen}
      >
        {/* Avatar Image or Initials Badge */}
        {photoURL ? (
          <img
            src={photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-indigo-500/30 shadow-inner"
          />
        ) : (
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow-md shadow-indigo-600/20">
            {getInitials(displayName)}
          </div>
        )}

        {/* User Name & Role Pill */}
        <div className="flex flex-col text-start leading-none max-w-[120px] sm:max-w-[140px] truncate">
          <span className="text-xs font-bold text-slate-800 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {displayName}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-[#9297A3] font-medium flex items-center gap-1 mt-0.5">
            {isAdmin ? (
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{isAr ? 'المدير' : 'Admin'}</span>
            ) : (
              <span>{isAr ? 'مشترك معتمد' : 'Subscriber'}</span>
            )}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-indigo-500' : ''
          }`}
        />
      </button>

      {/* Animated Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute end-0 mt-2 w-64 bg-white dark:bg-[#12151C] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl shadow-black/30 overflow-hidden z-50 p-1.5"
          >
            {/* Header User Card */}
            <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5 mb-1.5">
              <div className="flex items-center gap-2.5">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-indigo-500/40"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-sm flex items-center justify-center shadow-md">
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
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-semibold">
                      <Sparkles className="w-2.5 h-2.5" />
                      {isAdmin ? (isAr ? 'لوحة الإدارة الكاملة' : 'Full Administrator') : (isAr ? 'عضوية المشتركين' : 'Active Subscriber')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Links */}
            <div className="space-y-0.5">
              {/* Subscriber Dashboard */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenClientDashboard();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/5 transition-colors text-start"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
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

              {/* Admin Portal (if admin) */}
              {isAdmin && onOpenAdminDashboard && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdminDashboard();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/5 transition-colors text-start"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isAr ? 'لوحة تحكم المدير CMS' : 'Admin Control Panel'}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                      {isAr ? 'إدارة المشاريع، المشتركين، والفواتير' : 'Manage Site, Users, & Invoices'}
                    </span>
                  </div>
                </button>
              )}

              {/* Share Website */}
              <button
                onClick={() => {
                  handleShare();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-[#C5C9D3] hover:text-indigo-600 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/5 transition-colors text-start"
              >
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {copied ? (isAr ? 'تم نسخ الرابط!' : 'Link Copied!') : (isAr ? 'مشاركة الموقع' : 'Share Website')}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-[#9297A3]">
                    {isAr ? 'إرسال أو نسخ رابط الموقع للآخرين' : 'Share portfolio link with others'}
                  </span>
                </div>
              </button>

              <div className="border-t border-slate-200 dark:border-white/5 my-1" />

              {/* Logout Button */}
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

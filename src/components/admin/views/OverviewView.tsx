import React, { useState } from 'react';
import {
  FolderGit2,
  Briefcase,
  Mail,
  Sparkles,
  ExternalLink,
  PlusCircle,
  Eye,
  CheckCircle2,
  TrendingUp,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Users,
  UserCheck,
  Calendar,
  Phone,
  Building,
  CreditCard,
  X,
  FileText,
  Clock,
  BellRing,
  Smartphone,
  Send,
  Download,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { soundManager } from '../../../utils/soundEffects';
import { Language, UserProfile, ClientSubscription, Invoice } from '../../../types';

interface OverviewViewProps {
  language: Language;
  onNavigateTab: (tab: string) => void;
  onNewProject: () => void;
  onOpenPublicSite: () => void;
  onOpenManagerNotif?: () => void;
  onOpenInstallApp?: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  language,
  onNavigateTab,
  onNewProject,
  onOpenPublicSite,
  onOpenManagerNotif,
  onOpenInstallApp,
}) => {
  const { projects, services, messages, skills, settings, subscribers, subscriptions, invoices, soundEnabled, showToast } = useCms();
  const isAr = language === 'ar';

  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const notifPermission = soundManager.getPermission();

  const handleQuickTestNotification = async () => {
    if (soundEnabled) {
      soundManager.playNotificationChime();
    }
    await soundManager.showSystemNotification(
      isAr ? '⚡ اختبار إشعار المدير المسؤول' : '⚡ Manager Alert Test',
      {
        body: isAr
          ? 'نظام الإشعارات متصل ويعمل بنجاح. ستصلك التنبيهات عند وصول أي رسالة جديدة.'
          : 'Instant alert system is working properly.',
      }
    );
    showToast(
      isAr ? 'تم إرسال الإشعار التجريبي للمدير بنجاح!' : 'Test notification sent to manager!',
      'success',
      '🔔 إشعار تجريبي'
    );
  };

  const unreadMessagesCount = messages.filter((m) => m.status === 'new').length;
  const publishedProjectsCount = projects.filter((p) => p.published !== false).length;
  const featuredProjectsCount = projects.filter((p) => p.featured).length;

  // Comprehensive merged subscribers list
  const allSubscribers = React.useMemo(() => {
    const map = new Map<string, UserProfile>();

    // Add registered subscribers
    subscribers.forEach((s) => {
      if (s && s.email) {
        map.set(s.email.toLowerCase(), s);
      }
    });

    // Merge subscribers from subscriptions
    subscriptions.forEach((sub) => {
      if (sub && sub.userEmail) {
        const email = sub.userEmail.toLowerCase();
        if (!map.has(email)) {
          map.set(email, {
            uid: sub.userId && sub.userId !== 'guest' ? sub.userId : `user-${email.replace(/[^a-zA-Z0-9]/g, '')}`,
            email: sub.userEmail,
            name: sub.userName || sub.userEmail.split('@')[0],
            phone: sub.userPhone || '',
            company: sub.companyName || '',
            role: 'subscriber',
            active: sub.status === 'active',
            createdAt: sub.createdAt || new Date().toISOString(),
          });
        } else {
          const existing = map.get(email)!;
          if (!existing.phone && sub.userPhone) existing.phone = sub.userPhone;
          if (!existing.company && sub.companyName) existing.company = sub.companyName;
        }
      }
    });

    // Merge subscribers from invoices
    invoices.forEach((inv) => {
      if (inv && inv.userEmail) {
        const email = inv.userEmail.toLowerCase();
        if (!map.has(email)) {
          map.set(email, {
            uid: inv.userId && inv.userId !== 'guest' ? inv.userId : `user-${email.replace(/[^a-zA-Z0-9]/g, '')}`,
            email: inv.userEmail,
            name: inv.userName || inv.userEmail.split('@')[0],
            role: 'subscriber',
            active: true,
            createdAt: inv.createdAt || new Date().toISOString(),
          });
        }
      }
    });

    // Sort newest signups first
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [subscribers, subscriptions, invoices]);

  // Latest 5 Signups
  const recentSubscribers = React.useMemo(() => {
    return allSubscribers.slice(0, 5);
  }, [allSubscribers]);

  const activeSubscriptionsCount = subscriptions.filter((s) => s.status === 'active').length;

  const stats = [
    {
      id: 'projects',
      title: isAr ? 'المشاريع المنشورة' : 'Live Projects',
      value: `${publishedProjectsCount} / ${projects.length}`,
      subtext: isAr ? `${featuredProjectsCount} مشروع مميز` : `${featuredProjectsCount} featured`,
      icon: FolderGit2,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20',
      action: () => onNavigateTab('projects'),
    },
    {
      id: 'subscribers',
      title: isAr ? 'المشتركين والعملاء' : 'Clients & Subscribers',
      value: `${allSubscribers.length}`,
      subtext: isAr ? `${activeSubscriptionsCount} اشتراك نشط` : `${activeSubscriptionsCount} active plans`,
      icon: UserCheck,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      action: () => onNavigateTab('subscribers'),
    },
    {
      id: 'services',
      title: isAr ? 'الخدمات والباقات' : 'Active Services',
      value: `${services.length}`,
      subtext: isAr ? 'خدمات معمارية وتطوير' : 'Web & Digital Services',
      icon: Briefcase,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 border-cyan-500/20',
      action: () => onNavigateTab('services'),
    },
    {
      id: 'messages',
      title: isAr ? 'رسائل واستفسارات جديدة' : 'New Inquiries',
      value: `${unreadMessagesCount}`,
      subtext: isAr ? `إجمالي الرسائل: ${messages.length}` : `Total messages: ${messages.length}`,
      icon: Mail,
      color: unreadMessagesCount > 0 ? 'text-rose-400' : 'text-amber-400',
      bg: unreadMessagesCount > 0 ? 'bg-rose-500/10 border-rose-500/20' : 'bg-amber-500/10 border-amber-500/20',
      action: () => onNavigateTab('messages'),
    },
  ];

  // Helper for selected profile subscriptions & invoices
  const profileSubscriptions = selectedProfile
    ? subscriptions.filter(
        (s) => s.userId === selectedProfile.uid || s.userEmail.toLowerCase() === selectedProfile.email.toLowerCase()
      )
    : [];

  const profileInvoices = selectedProfile
    ? invoices.filter(
        (i) => i.userId === selectedProfile.uid || i.userEmail.toLowerCase() === selectedProfile.email.toLowerCase()
      )
    : [];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top Banner / Welcome card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950/50 via-[#111318] to-[#111318] border border-indigo-500/20 p-6 sm:p-8">
        <div className="absolute top-0 end-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{isAr ? 'لوحة التحكم والأنظمة السحابية نشطة' : 'CMS & Cloud Database Active'}</span>
            </div>

            <h1 className="text-xl sm:text-3xl font-bold text-white font-arabic">
              {isAr ? 'مرحباً بك، أ/ محمد جمعه 👋' : 'Welcome back, Mohamed Gomaa 👋'}
            </h1>

            <p className="text-xs sm:text-sm text-[#9297A3] max-w-2xl leading-relaxed">
              {isAr
                ? 'تحكم كامل بالمشاريع، المشتركين والفواتير، الخدمات، معرض الوسائط، والرسائل مع المزامنة السحابية اللحظية.'
                : 'Manage your projects, subscribers & invoices, services, case studies, media assets, and incoming messages with instant real-time sync.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onNewProject}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/40"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isAr ? 'إضافة مشروع جديد' : 'New Project'}</span>
            </button>

            <button
              onClick={onOpenPublicSite}
              className="px-4 py-2.5 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-semibold transition-all flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              <span>{isAr ? 'معاينة الموقع' : 'Preview Site'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Manager Notifications & PWA Mobile App Action Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Manager Push & Sound Notifications Status Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-[#111318] to-[#111318] border border-indigo-500/20 shadow-xl shadow-black/20 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center flex-shrink-0">
                <BellRing className="w-5 h-5 animate-pulse" />
              </div>
              <div className="text-start">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>{isAr ? 'نظام إشعارات المدير المسؤول' : 'Responsible Manager Push Alerts'}</span>
                  {notifPermission === 'granted' ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{isAr ? 'مفعّل' : 'Active'}</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                      {isAr ? 'في انتظار الإذن' : 'Pending'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {isAr
                    ? 'تنبيهات فورية وصوتية حية عند وصول أي رسائل، استفسارات، أو طلبات مشاريع واشتراكات.'
                    : 'Instant desktop and mobile push alerts for incoming leads, messages, and subscriptions.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
            {onOpenManagerNotif && (
              <button
                onClick={onOpenManagerNotif}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-indigo-950/40 active:scale-95"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>{isAr ? 'تخصيص وتفعيل الإشعارات' : 'Configure Notifications'}</span>
              </button>
            )}

            <button
              onClick={handleQuickTestNotification}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <Send className="w-3 h-3" />
              <span>{isAr ? 'إرسال إشعار تجريبي الآن' : 'Test Alert Now'}</span>
            </button>
          </div>
        </div>

        {/* PWA Mobile App Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#111318] to-[#111318] border border-emerald-500/20 shadow-xl shadow-black/20 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="text-start">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>{isAr ? 'تطبيق الستوديو للهواتف الذكية (PWA)' : 'Studio Smartphone App (PWA)'}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                    INSTALLABLE
                  </span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {isAr
                    ? 'ثبت التطبيق على هاتفك المحمول (Android أو iPhone) للوصول الفوري للوحة التحكم والعمل دون إنترنت.'
                    : 'Install natively on your mobile home screen with instant access, offline mode, and push notifications.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
            {onOpenInstallApp && (
              <button
                onClick={onOpenInstallApp}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-emerald-950/40 active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isAr ? 'تثبيت التطبيق على الهاتف' : 'Install App on Phone'}</span>
              </button>
            )}
            <span className="text-[11px] text-zinc-400">
              {isAr ? 'يدعم أندرويد وآيفون ومتصفحات الكمبيوتر' : 'Supports Android, iOS & Desktop'}
            </span>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={item.action}
              className="p-5 rounded-2xl bg-[#111318] border border-white/5 hover:border-white/10 transition-all cursor-pointer group hover:-translate-y-0.5 shadow-lg shadow-black/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#9297A3]">{item.title}</span>
                <div className={`p-2 rounded-xl border ${item.bg} ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-bold font-mono text-white group-hover:text-indigo-400 transition-colors">
                  {item.value}
                </div>
                <div className="text-[11px] text-[#9297A3] mt-1">{item.subtext}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Subscribers Summary Widget */}
      <div className="rounded-3xl bg-[#111318] border border-white/5 p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-arabic">
                {isAr ? 'أحدث المشتركين والعملاء (آخر 5 تسجيلات)' : 'Recent Subscribers (Latest 5 Signups)'}
              </h2>
              <p className="text-[11px] text-[#9297A3]">
                {isAr
                  ? `إجمالي المشتركين المسجلين: ${allSubscribers.length} عميل`
                  : `Total registered subscribers: ${allSubscribers.length} clients`}
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('subscribers')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10"
          >
            <span>{isAr ? 'إدارة المشتركين بالكامل' : 'View All Subscribers'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentSubscribers.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#9297A3] space-y-2">
            <Users className="w-8 h-8 mx-auto opacity-30 text-emerald-400" />
            <p>{isAr ? 'لا يوجد مشتركون مسجلون حتى الآن.' : 'No subscribers registered yet.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {recentSubscribers.map((sub, index) => {
              const userSub = subscriptions.find(
                (s) => s.userId === sub.uid || (sub.email && s.userEmail.toLowerCase() === sub.email.toLowerCase())
              );
              const initials = sub.name ? sub.name.charAt(0).toUpperCase() : 'U';

              return (
                <div
                  key={sub.uid || sub.email || index}
                  className="relative p-4 rounded-2xl bg-[#08090B] border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    {/* Header: Avatar + Status */}
                    <div className="flex items-center justify-between">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 border border-white/10 text-indigo-300 dark:text-emerald-400 font-bold flex items-center justify-center text-sm shadow-sm">
                          {initials}
                        </div>
                        <span
                          className={`absolute -bottom-0.5 -end-0.5 w-3 h-3 rounded-full border-2 border-[#08090B] ${
                            sub.active !== false ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                      </div>

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/5 text-zinc-400 border border-white/10">
                        {sub.role === 'admin' ? (isAr ? 'مدير' : 'Admin') : isAr ? 'مشترك' : 'Client'}
                      </span>
                    </div>

                    {/* Info */}
                    <div>
                      <h3 className="text-xs font-bold text-white truncate group-hover:text-emerald-400 transition-colors" title={sub.name}>
                        {sub.name}
                      </h3>
                      <p className="text-[11px] text-[#9297A3] font-mono truncate" title={sub.email}>
                        {sub.email}
                      </p>
                      {sub.company && (
                        <p className="text-[10px] text-indigo-400 font-medium truncate mt-0.5 flex items-center gap-1">
                          <Building className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{sub.company}</span>
                        </p>
                      )}
                    </div>

                    {/* Subscription / Plan Badge */}
                    <div className="pt-1">
                      {userSub ? (
                        <div className="px-2 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold truncate">
                          {userSub.serviceTitle[language] || userSub.serviceTitle.ar}
                        </div>
                      ) : (
                        <div className="px-2 py-1 rounded-xl bg-white/5 border border-white/5 text-zinc-400 text-[10px]">
                          {isAr ? 'عضو مسجل' : 'Registered Member'}
                        </div>
                      )}
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-mono">
                      <Clock className="w-3 h-3 text-zinc-600" />
                      <span>
                        {new Date(sub.createdAt || Date.now()).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Quick Link Button to Profile */}
                  <div className="pt-3 mt-3 border-t border-white/5">
                    <button
                      onClick={() => setSelectedProfile(sub)}
                      className="w-full py-1.5 px-2 rounded-xl bg-white/5 hover:bg-emerald-500/20 hover:text-emerald-300 text-zinc-300 text-[11px] font-semibold transition-all flex items-center justify-center gap-1.5 border border-white/5 hover:border-emerald-500/30"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isAr ? 'عرض الملف الشخصي' : 'Quick Profile'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two Column Layout: Recent Messages & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Messages */}
        <div className="lg:col-span-7 rounded-3xl bg-[#111318] border border-white/5 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-white font-arabic">
                {isAr ? 'أحدث الرسائل الواردة' : 'Recent Inquiries'}
              </h2>
            </div>
            <button
              onClick={() => onNavigateTab('messages')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              {isAr ? 'عرض الكل' : 'View All'}
            </button>
          </div>

          {messages.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#9297A3] space-y-2">
              <Mail className="w-8 h-8 mx-auto opacity-30" />
              <p>{isAr ? 'لا توجد رسائل واردة حالياً.' : 'No messages received yet.'}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.slice(0, 4).map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => onNavigateTab('messages')}
                  className="p-3.5 rounded-2xl bg-[#08090B] border border-white/5 hover:border-white/10 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white truncate">{msg.name}</span>
                      {msg.status === 'new' && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-[10px] font-bold text-rose-400">
                          {isAr ? 'جديد' : 'New'}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#9297A3] truncate">{msg.message}</p>
                  </div>
                  <div className="text-[10px] text-zinc-500 font-mono shrink-0">
                    {new Date(msg.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Management Hub */}
        <div className="lg:col-span-5 rounded-3xl bg-[#111318] border border-white/5 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white font-arabic">
              {isAr ? 'إجراءات سريعة' : 'Quick Actions'}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onNewProject}
              className="p-3 rounded-2xl bg-[#08090B] border border-white/5 hover:border-indigo-500/40 text-start space-y-1.5 transition-colors group"
            >
              <FolderGit2 className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">{isAr ? 'إضافة مشروع' : 'Add Project'}</div>
              <div className="text-[10px] text-[#9297A3]">{isAr ? 'نشر عمل جديد' : 'Publish work'}</div>
            </button>

            <button
              onClick={() => onNavigateTab('subscribers')}
              className="p-3 rounded-2xl bg-[#08090B] border border-white/5 hover:border-emerald-500/40 text-start space-y-1.5 transition-colors group"
            >
              <Users className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">{isAr ? 'المشتركين والفواتير' : 'Subscribers & Plans'}</div>
              <div className="text-[10px] text-[#9297A3]">{isAr ? 'إدارة العملاء' : 'Manage Clients'}</div>
            </button>

            <button
              onClick={() => onNavigateTab('services')}
              className="p-3 rounded-2xl bg-[#08090B] border border-white/5 hover:border-cyan-500/40 text-start space-y-1.5 transition-colors group"
            >
              <Briefcase className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">{isAr ? 'تعديل الخدمات' : 'Edit Services'}</div>
              <div className="text-[10px] text-[#9297A3]">{isAr ? 'باقات العمل' : 'Offerings'}</div>
            </button>

            <button
              onClick={() => onNavigateTab('media')}
              className="p-3 rounded-2xl bg-[#08090B] border border-white/5 hover:border-violet-500/40 text-start space-y-1.5 transition-colors group"
            >
              <Sparkles className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">{isAr ? 'مكتبة الصور' : 'Media Library'}</div>
              <div className="text-[10px] text-[#9297A3]">{isAr ? 'رفع وإدارة الصور' : 'Assets & covers'}</div>
            </button>

            <button
              onClick={() => onNavigateTab('settings')}
              className="col-span-2 p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-transparent border border-amber-500/20 hover:border-amber-500/40 text-start flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white font-arabic">
                    {isAr ? 'الشريط الإخباري المتحرك' : 'News Ticker Bar'}
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    {settings?.newsTicker?.enabled !== false
                      ? (isAr ? `${settings?.newsTicker?.items?.length || 4} أخبار معروضة حالياً` : 'Active on website')
                      : (isAr ? 'الشريط معطل' : 'Disabled')}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>
      </div>

      {/* QUICK SUBSCRIBER PROFILE MODAL */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#12151C] border border-white/10 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 text-white relative">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-emerald-500/30 text-emerald-400 font-bold flex items-center justify-center text-lg">
                  {selectedProfile.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-arabic flex items-center gap-2">
                    <span>{selectedProfile.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        selectedProfile.active !== false
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {selectedProfile.active !== false ? (isAr ? 'نشط' : 'Active') : (isAr ? 'معلق' : 'Suspended')}
                    </span>
                  </h3>
                  <p className="text-xs text-[#9297A3] font-mono">{selectedProfile.email}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedProfile(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#08090B] border border-white/5 text-xs">
              <div>
                <span className="text-[10px] text-zinc-500 block mb-0.5">{isAr ? 'رقم الهاتف' : 'Phone'}</span>
                <span className="font-mono text-zinc-200">{selectedProfile.phone || (isAr ? 'غير مسجل' : 'N/A')}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block mb-0.5">{isAr ? 'الشركة / المؤسسة' : 'Company'}</span>
                <span className="text-zinc-200">{selectedProfile.company || (isAr ? 'غير محدد' : 'N/A')}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block mb-0.5">{isAr ? 'نوع الحساب' : 'Role'}</span>
                <span className="text-indigo-400 font-semibold">
                  {selectedProfile.role === 'admin' ? (isAr ? 'مدير نظام (Admin)' : 'Admin') : (isAr ? 'مشترك / عميل' : 'Subscriber')}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 block mb-0.5">{isAr ? 'تاريخ الانضمام' : 'Joined Date'}</span>
                <span className="font-mono text-zinc-300">
                  {new Date(selectedProfile.createdAt || Date.now()).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                </span>
              </div>
            </div>

            {/* Subscriptions section */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-zinc-300 flex items-center justify-between">
                <span>{isAr ? 'الاشتراكات والخدمات المرتبطة' : 'Active Subscriptions'}</span>
                <span className="text-[10px] text-emerald-400 font-normal">
                  {profileSubscriptions.length} {isAr ? 'اشتراك' : 'plans'}
                </span>
              </h4>

              {profileSubscriptions.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#08090B] border border-white/5 text-center text-xs text-zinc-500">
                  {isAr ? 'لا يوجد اشتراك ساري حالياً لهذا العميل.' : 'No active subscriptions found.'}
                </div>
              ) : (
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {profileSubscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 rounded-xl bg-[#08090B] border border-white/5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-white block">
                          {sub.serviceTitle[language] || sub.serviceTitle.ar}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {sub.planType} • {sub.currency || '$'}{sub.price}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {sub.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
              <div className="flex items-center gap-2">
                {selectedProfile.email && (
                  <a
                    href={`mailto:${selectedProfile.email}`}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                    title={isAr ? 'إرسال بريد إلكتروني' : 'Send Email'}
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                )}
                {selectedProfile.phone && (
                  <a
                    href={`tel:${selectedProfile.phone}`}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                    title={isAr ? 'اتصال هاتفي' : 'Call Phone'}
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedProfile(null);
                    onNavigateTab('subscribers');
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-indigo-900/30"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{isAr ? 'فتح في لوحة المشتركين' : 'Full Manager View'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


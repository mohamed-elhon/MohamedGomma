import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Layers,
  Briefcase,
  UserCheck,
  Cpu,
  Milestone,
  Image as ImageIcon,
  MessageSquare,
  Settings,
  Globe,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  Shield,
  Sparkles,
  Database,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Plus,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Gift,
  Smartphone,
  SlidersHorizontal,
  Sun,
  Moon,
  KeyRound,
  AppWindow,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { useTheme } from '../../context/ThemeContext';
import { Language, Project } from '../../types';

// Admin Views
import { OverviewView } from './views/OverviewView';
import { ProjectsView } from './views/ProjectsView';
import { ProjectEditorView } from './views/ProjectEditorView';
import { CategoriesView } from './views/CategoriesView';
import { ServicesView } from './views/ServicesView';
import { FreeServicesView } from './views/FreeServicesView';
import { AboutView } from './views/AboutView';
import { SkillsView } from './views/SkillsView';
import { TimelineView } from './views/TimelineView';
import { MediaView } from './views/MediaView';
import { MessagesView } from './views/MessagesView';
import { SettingsView } from './views/SettingsView';
import { SubscribersView } from './views/SubscribersView';
import { LicensesView } from './views/LicensesView';
import { AppsManagerView } from './views/AppsManagerView';
import { AdminToasts } from './AdminToasts';

interface AdminDashboardProps {
  language: Language;
  onLanguageToggle: () => void;
  onExitAdmin: () => void;
  onOpenInstallModal?: () => void;
  onOpenManagerNotifModal?: () => void;
}

export type AdminTab =
  | 'overview'
  | 'projects'
  | 'project-new'
  | 'project-edit'
  | 'subscribers'
  | 'licenses'
  | 'apps'
  | 'categories'
  | 'services'
  | 'free-services'
  | 'about'
  | 'skills'
  | 'timeline'
  | 'media'
  | 'messages'
  | 'settings';

const getInitialAdminTab = (): AdminTab => {
  try {
    const hash = window.location.hash.toLowerCase();
    if (hash.startsWith('#admin/')) {
      const tabName = hash.replace('#admin/', '').split('/')[0] as AdminTab;
      const validTabs: AdminTab[] = [
        'overview',
        'subscribers',
        'licenses',
        'apps',
        'projects',
        'project-new',
        'project-edit',
        'categories',
        'services',
        'free-services',
        'about',
        'skills',
        'timeline',
        'media',
        'messages',
        'settings',
      ];
      if (validTabs.includes(tabName)) {
        return tabName;
      }
    }
    const saved = localStorage.getItem('mg_admin_active_tab') as AdminTab;
    if (saved) return saved;
  } catch {
    // ignore
  }
  return 'overview';
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  language,
  onLanguageToggle,
  onExitAdmin,
  onOpenInstallModal,
  onOpenManagerNotifModal,
}) => {
  const { user, adminUser, isAdmin, logout } = useAuth();
  const userRole = adminUser?.role || (isAdmin ? 'admin' : 'editor');
  const {
    projects,
    services,
    freeServices,
    messages,
    subscribers,
    subscriptions,
    invoices,
    clientLicenses,
    softwareApps,
    settings,
    isLoading,
    isOnline,
    soundEnabled,
    desktopNotifEnabled,
    toggleSound,
    requestDesktopNotifications,
  } = useCms();
  const isAr = language === 'ar';

  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTabState] = useState<AdminTab>(getInitialAdminTab);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isOptionsMenuOpen, setIsOptionsMenuOpen] = useState(false);
  const optionsMenuRef = useRef<HTMLDivElement>(null);

  // Close options menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(event.target as Node)) {
        setIsOptionsMenuOpen(false);
      }
    };
    if (isOptionsMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOptionsMenuOpen]);

  // Sync tab changes to URL Hash & LocalStorage
  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem('mg_admin_active_tab', tab);
      localStorage.setItem('mg_last_route', `#admin/${tab}`);
      window.history.replaceState(null, '', `${window.location.pathname}#admin/${tab}`);
    } catch {
      // ignore
    }
  };

  // Listen for hashchange inside admin view
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.startsWith('#admin/')) {
        const tabName = hash.replace('#admin/', '').split('/')[0] as AdminTab;
        setActiveTabState((prev) => (prev !== tabName ? tabName : prev));
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const unreadMessagesCount = messages.filter((m) => m.status === 'new').length;
  const pendingSubscriptionsCount = subscriptions.filter((s) => s.status === 'pending').length;

  const handleEditProject = (proj: Project) => {
    setSelectedProject(proj);
    setActiveTab('project-edit');
  };

  const handleCreateProject = () => {
    setSelectedProject(null);
    setActiveTab('project-new');
  };

  const navItems = [
    {
      id: 'overview' as AdminTab,
      labelAr: 'نظرة عامة والتحليلات',
      labelEn: 'Overview & Stats',
      icon: LayoutDashboard,
    },
    {
      id: 'subscribers' as AdminTab,
      labelAr: 'المشتركين والفواتير',
      labelEn: 'Subscribers & Invoices',
      icon: UserCheck,
      badge: pendingSubscriptionsCount > 0 ? `${pendingSubscriptionsCount} جديد` : (subscribers.length > 0 ? subscribers.length.toString() : undefined),
      badgeColor: pendingSubscriptionsCount > 0 ? 'bg-emerald-500 text-white animate-pulse' : undefined,
    },
    {
      id: 'licenses' as AdminTab,
      labelAr: 'أكواد التفعيل والتكوين',
      labelEn: 'Activation Keys & Configs',
      icon: KeyRound,
      badge: clientLicenses.length > 0 ? clientLicenses.length.toString() : undefined,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    },
    {
      id: 'apps' as AdminTab,
      labelAr: 'البرامج والتطبيقات',
      labelEn: 'Software & Apps',
      icon: AppWindow,
      badge: softwareApps.length > 0 ? softwareApps.length.toString() : undefined,
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
    },
    {
      id: 'projects' as AdminTab,
      labelAr: 'معرض المشاريع',
      labelEn: 'Projects Portfolio',
      icon: FolderKanban,
      badge: projects.length.toString(),
    },
    {
      id: 'categories' as AdminTab,
      labelAr: 'تصنيفات المشاريع',
      labelEn: 'Categories',
      icon: Layers,
    },
    {
      id: 'services' as AdminTab,
      labelAr: 'الخدمات والباقات',
      labelEn: 'Services',
      icon: Briefcase,
      badge: services.length.toString(),
    },
    {
      id: 'free-services' as AdminTab,
      labelAr: 'الخدمات المجانية',
      labelEn: 'Free Services',
      icon: Gift,
      badge: freeServices.length.toString(),
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    },
    {
      id: 'about' as AdminTab,
      labelAr: 'من أنا والسيرة',
      labelEn: 'About & Bio',
      icon: UserCheck,
    },
    {
      id: 'skills' as AdminTab,
      labelAr: 'التقنيات والمهارات',
      labelEn: 'Tech Stack',
      icon: Cpu,
    },
    {
      id: 'timeline' as AdminTab,
      labelAr: 'المسار المهني',
      labelEn: 'Timeline & Eras',
      icon: Milestone,
    },
    {
      id: 'media' as AdminTab,
      labelAr: 'مكتبة الوسائط',
      labelEn: 'Media Library',
      icon: ImageIcon,
    },
    {
      id: 'messages' as AdminTab,
      labelAr: 'صندوق الرسائل',
      labelEn: 'Messages & Leads',
      icon: MessageSquare,
      badge: unreadMessagesCount > 0 ? `${unreadMessagesCount} جديد` : undefined,
      badgeColor: 'bg-rose-500 text-white',
    },
    {
      id: 'settings' as AdminTab,
      labelAr: 'إعدادات الموقع',
      labelEn: 'Site Settings',
      icon: Settings,
    },
  ];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#08090B] text-zinc-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white"
    >
      <AdminToasts language={language} onNavigateTab={(tab) => setActiveTab(tab as AdminTab)} />

      {/* Main Admin Wrapper */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Mobile Backdrop */}
        {isMobileSidebarOpen && (
          <div
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:static top-0 start-0 z-50 h-screen bg-[#0D0F14] border-e border-white/5 flex flex-col justify-between transition-all duration-300 shrink-0 ${
            isMobileSidebarOpen
              ? 'translate-x-0 w-72 shadow-2xl shadow-black/90'
              : 'max-lg:hidden max-lg:-translate-x-full max-lg:rtl:translate-x-full lg:transform-none lg:translate-x-0'
          } ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
        >
          {/* Brand Header */}
          <div className="p-4 sm:p-5 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-900/30">
                <Shield className="w-5 h-5" />
              </div>
              {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate font-arabic">
                    {isAr ? 'لوحة التحكم CMS' : 'Admin Portal'}
                  </div>
                  <div className="text-[10px] text-[#9297A3] truncate font-mono">
                    {user?.email || 'mohamed.elhon@gmail.com'}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="p-1.5 rounded-xl hover:bg-white/5 text-zinc-400 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-1.5 no-scrollbar">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive =
                activeTab === item.id ||
                (item.id === 'projects' && (activeTab === 'project-new' || activeTab === 'project-edit'));

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30'
                      : 'text-[#9297A3] hover:text-white hover:bg-white/5'
                  } ${isSidebarCollapsed && !isMobileSidebarOpen ? 'justify-center' : 'justify-between'}`}
                  title={isAr ? item.labelAr : item.labelEn}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <IconComp className="w-4 h-4 shrink-0" />
                    {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                      <span className="truncate font-arabic">{isAr ? item.labelAr : item.labelEn}</span>
                    )}
                  </div>

                  {(!isSidebarCollapsed || isMobileSidebarOpen) && item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                        item.badgeColor || 'bg-[#08090B] border border-white/10 text-indigo-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Controls */}
          <div className="p-3 border-t border-white/5 space-y-1">
            {/* View Website Button */}
            <button
              onClick={onExitAdmin}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/5 transition-colors ${
                isSidebarCollapsed && !isMobileSidebarOpen ? 'justify-center' : ''
              }`}
              title={isAr ? 'معاينة الموقع الحي' : 'View Public Website'}
            >
              <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
              {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                <span className="truncate">{isAr ? 'عرض الموقع الحي' : 'View Public Site'}</span>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={async () => {
                await logout();
                onExitAdmin();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors ${
                isSidebarCollapsed && !isMobileSidebarOpen ? 'justify-center' : ''
              }`}
              title={isAr ? 'تسجيل الخروج' : 'Logout'}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                <span className="truncate">{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
              )}
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
          
            {/* Top Sticky Header - Harmonized & Balanced */}
          <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#08090B]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/10 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            {/* Left: Navigation toggles & Active Page Breadcrumb */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              {/* Mobile Sidebar Trigger */}
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center lg:hidden transition-all shrink-0"
                aria-label={isAr ? 'فتح القائمة الجانبية' : 'Open Sidebar'}
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Desktop Sidebar Collapse Toggle */}
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="hidden lg:flex w-9 h-9 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white items-center justify-center transition-all shrink-0"
                title={isAr ? 'طي/توسيع القائمة' : 'Toggle Sidebar'}
                aria-label={isAr ? 'طي القائمة الجانبية' : 'Toggle Sidebar'}
              >
                {isSidebarCollapsed ? (
                  isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
                ) : (
                  isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />
                )}
              </button>

              {/* Vertical Divider */}
              <div className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-white/10 shrink-0" />

              {/* Current Tab Breadcrumb */}
              {(() => {
                let currentTitle = isAr ? 'نظرة عامة والتحليلات' : 'Overview & Stats';
                let CurrentIcon = LayoutDashboard;
                if (activeTab === 'project-new') {
                  currentTitle = isAr ? 'إضافة مشروع جديد' : 'New Project';
                  CurrentIcon = Plus;
                } else if (activeTab === 'project-edit') {
                  currentTitle = isAr ? 'تعديل المشروع' : 'Edit Project';
                  CurrentIcon = FolderKanban;
                } else {
                  const currentItem = navItems.find((n) => n.id === activeTab);
                  if (currentItem) {
                    currentTitle = isAr ? currentItem.labelAr : currentItem.labelEn;
                    CurrentIcon = currentItem.icon;
                  }
                }

                return (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <CurrentIcon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="hidden sm:inline text-[10px] uppercase font-semibold tracking-wider text-slate-400 dark:text-zinc-400 leading-none">
                        {isAr ? 'لوحة الإدارة' : 'Admin Panel'}
                      </span>
                      <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate leading-snug">
                        {currentTitle}
                      </h1>
                    </div>
                  </div>
                );
              })()}

              {/* Status Sync Indicator (Compact Pill) */}
              <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0 ms-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono text-[10px]">
                  {isAr ? 'Firestore متصل' : 'Cloud Firestore Active'}
                </span>
              </div>
            </div>

            {/* Right: Streamlined, minimal actions + Dropdown Menu */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Primary Action: Quick Add Project (Desktop) */}
              <button
                onClick={handleCreateProject}
                className="hidden sm:flex h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all items-center gap-1.5 shadow-sm shadow-indigo-600/30 shrink-0 active:scale-95"
                title={isAr ? 'إضافة مشروع جديد' : 'Add New Project'}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة مشروع' : 'Add Project'}</span>
              </button>

              {/* Notification Center Bell (Leads & Inquiries) */}
              <button
                onClick={() => setActiveTab('messages')}
                className="relative w-9 h-9 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all shrink-0 active:scale-95"
                title={isAr ? `صندوق التنبيهات والرسائل (${unreadMessagesCount} رسالة غير مقروءة)` : `Notification Center (${unreadMessagesCount} unread)`}
                aria-label="Notification Center"
              >
                <Bell className={`w-4 h-4 ${unreadMessagesCount > 0 ? 'text-amber-500 animate-pulse' : ''}`} />
                {unreadMessagesCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#08090B] animate-bounce">
                    {unreadMessagesCount > 9 ? '+9' : unreadMessagesCount}
                  </span>
                )}
              </button>

              {/* View Public Website Link (Desktop) */}
              <button
                onClick={onExitAdmin}
                className="hidden md:flex h-9 px-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 text-slate-700 dark:text-zinc-200 hover:text-slate-900 dark:hover:text-white text-xs font-semibold transition-all items-center gap-1.5 shrink-0"
                title={isAr ? 'الرجوع ومعاينة الموقع العام الحي' : 'View live public site'}
              >
                <span>{isAr ? 'الموقع العام' : 'Public Site'}</span>
                <ExternalLink className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              </button>

              {/* Unified Options & Settings Dropdown Menu */}
              <div className="relative" ref={optionsMenuRef}>
                <button
                  onClick={() => setIsOptionsMenuOpen(!isOptionsMenuOpen)}
                  className={`h-9 px-2.5 sm:px-3 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 active:scale-95 ${
                    isOptionsMenuOpen
                      ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-200 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300'
                      : 'bg-white dark:bg-[#111318] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={isAr ? 'خيارات اللوحة والإعدادات' : 'Dashboard options & settings'}
                  aria-expanded={isOptionsMenuOpen}
                >
                  <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="hidden sm:inline">{isAr ? 'خيارات' : 'Options'}</span>
                </button>

                {/* Dropdown Menu Popup (Focused Element) */}
                {isOptionsMenuOpen && (
                  <div className="absolute end-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-[#0e1017] border border-slate-200 dark:border-white/15 shadow-2xl z-50 overflow-hidden py-2 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 divide-y divide-slate-100 dark:divide-white/5 text-xs text-slate-700 dark:text-zinc-300">
                    {/* User Profile & Role Info */}
                    <div className="px-4 py-3 flex items-center gap-3 bg-slate-50 dark:bg-white/5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 font-bold">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate text-xs">
                          {adminUser?.email || user?.email || 'admin@mohamedgomaa.com'}
                        </p>
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{isAr ? 'مدير النظام المصرح' : 'Authorized Admin'}</span>
                        </p>
                      </div>
                    </div>

                    {/* Section: Quick Management Tools */}
                    <div className="p-1.5 space-y-0.5">
                      <p className="px-3 pt-1.5 pb-1 text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider">
                        {isAr ? 'الأدوات والتنبيهات' : 'Tools & Alerts'}
                      </p>

                      {/* Manager Notification Settings */}
                      {onOpenManagerNotifModal && (
                        <button
                          onClick={() => {
                            setIsOptionsMenuOpen(false);
                            onOpenManagerNotifModal();
                          }}
                          className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-start transition-colors flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                              <BellRing className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-slate-700 dark:text-zinc-200 group-hover:text-slate-900 dark:group-hover:text-white font-medium">
                              {isAr ? 'إعدادات إشعارات المدير المسؤول' : 'Manager Alerts Settings'}
                            </span>
                          </div>
                          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                        </button>
                      )}

                      {/* Install Phone App (PWA) */}
                      {onOpenInstallModal && (
                        <button
                          onClick={() => {
                            setIsOptionsMenuOpen(false);
                            onOpenInstallModal();
                          }}
                          className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-start transition-colors flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                              <Smartphone className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-slate-700 dark:text-zinc-200 group-hover:text-slate-900 dark:group-hover:text-white font-medium">
                              {isAr ? 'تثبيت التطبيق على الهاتف (PWA)' : 'Install App on Phone (PWA)'}
                            </span>
                          </div>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono font-semibold">
                            App
                          </span>
                        </button>
                      )}

                      {/* Sound Notification Toggle */}
                      <button
                        onClick={toggleSound}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-start transition-colors flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            soundEnabled ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-400'
                          }`}>
                            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                          </div>
                          <span className="text-slate-700 dark:text-zinc-200 group-hover:text-slate-900 dark:group-hover:text-white font-medium">
                            {isAr ? 'التنبيه الصوتي عند الرسائل' : 'Sound Notification Alerts'}
                          </span>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          soundEnabled
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                        }`}>
                          {soundEnabled ? (isAr ? 'مفعّل' : 'ON') : (isAr ? 'مكتوم' : 'OFF')}
                        </span>
                      </button>
                    </div>

                    {/* Section: Preferences (Theme & Language) */}
                    <div className="p-1.5 space-y-0.5">
                      <p className="px-3 pt-1.5 pb-1 text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider">
                        {isAr ? 'التفضيلات والمظهر' : 'Preferences'}
                      </p>

                      {/* Theme Toggle */}
                      <button
                        onClick={toggleTheme}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-start transition-colors flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0">
                            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                          </div>
                          <span className="text-slate-700 dark:text-zinc-200 group-hover:text-slate-900 dark:group-hover:text-white font-medium">
                            {isAr ? 'وضع العرض (المظهر)' : 'Theme Mode'}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                          {theme === 'dark' ? (isAr ? 'داكن' : 'Dark') : (isAr ? 'فاتح' : 'Light')}
                        </span>
                      </button>

                      {/* Language Switch */}
                      <button
                        onClick={onLanguageToggle}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-start transition-colors flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                            <Globe className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-slate-700 dark:text-zinc-200 group-hover:text-slate-900 dark:group-hover:text-white font-medium">
                            {isAr ? 'لغة اللوحة (Language)' : 'Interface Language'}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/20">
                          {isAr ? 'English' : 'العربية'}
                        </span>
                      </button>
                    </div>

                    {/* Section: Mobile Shortcuts (Add Project & Live Site) */}
                    <div className="p-1.5 space-y-0.5 sm:hidden">
                      <p className="px-3 pt-1.5 pb-1 text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider">
                        {isAr ? 'إجراءات سريعة' : 'Quick Actions'}
                      </p>

                      <button
                        onClick={() => {
                          setIsOptionsMenuOpen(false);
                          handleCreateProject();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 hover:bg-indigo-100 dark:hover:bg-indigo-600/30 text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white text-start transition-colors flex items-center gap-2.5 font-medium"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isAr ? 'إضافة مشروع جديد للمعرض' : 'Add New Project'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsOptionsMenuOpen(false);
                          onExitAdmin();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-start transition-colors flex items-center justify-between font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-900 dark:hover:text-white"
                      >
                        <div className="flex items-center gap-2.5">
                          <ExternalLink className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                          <span>{isAr ? 'معاينة الموقع العام الحي' : 'View Public Website'}</span>
                        </div>
                      </button>
                    </div>

                    {/* Section: Sign Out */}
                    <div className="p-1.5">
                      <button
                        onClick={logout}
                        className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 text-start transition-colors flex items-center gap-2.5 font-semibold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تسجيل الخروج من اللوحة' : 'Sign Out'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main View Area */}
          <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto pb-24">
            {activeTab === 'overview' && (
              <OverviewView
                language={language}
                onNavigateTab={(tab) => {
                  if (tab === 'project-new') handleCreateProject();
                  else setActiveTab(tab as AdminTab);
                }}
                onNewProject={handleCreateProject}
                onOpenPublicSite={onExitAdmin}
                onOpenManagerNotif={onOpenManagerNotifModal}
                onOpenInstallApp={onOpenInstallModal}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsView
                language={language}
                onEditProject={handleEditProject}
                onNewProject={handleCreateProject}
              />
            )}

            {(activeTab === 'project-new' || activeTab === 'project-edit') && (
              <ProjectEditorView
                key={selectedProject?.id || `new-project-${activeTab}`}
                project={selectedProject}
                language={language}
                onBack={() => setActiveTab('projects')}
              />
            )}

            {activeTab === 'subscribers' && <SubscribersView language={language} />}
            {activeTab === 'licenses' && <LicensesView language={language} />}
            {activeTab === 'apps' && <AppsManagerView language={language} />}
            {activeTab === 'categories' && <CategoriesView language={language} />}
            {activeTab === 'services' && <ServicesView language={language} />}
            {activeTab === 'free-services' && <FreeServicesView language={language} />}
            {activeTab === 'about' && <AboutView language={language} />}
            {activeTab === 'skills' && <SkillsView language={language} />}
            {activeTab === 'timeline' && <TimelineView language={language} />}
            {activeTab === 'media' && <MediaView language={language} />}
            {activeTab === 'messages' && <MessagesView language={language} />}
            {activeTab === 'settings' && <SettingsView language={language} />}
          </main>
        </div>
      </div>
    </div>
  );
};

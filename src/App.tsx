import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Language } from './types';
import { translations } from './data/translations';
import { LoadingScreen } from './components/LoadingScreen';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { NewsTicker } from './components/NewsTicker';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProjectExplorer } from './components/ProjectExplorer';
import { HomeQuickLinks } from './components/HomeQuickLinks';
import { HomeAppsDock } from './components/HomeAppsDock';
import { FloatingAppAdCard } from './components/FloatingAppAdCard';
import { InteractiveServices } from './components/InteractiveServices';
import { FreeServicesSection } from './components/FreeServicesSection';
import { AppsCatalogPage } from './components/AppsCatalogPage';
import { AboutMe } from './components/AboutMe';
import { TechConstellation } from './components/TechConstellation';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CmsProvider, useCms } from './context/CmsContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { AdminToasts } from './components/admin/AdminToasts';
import { AuthModal } from './components/auth/AuthModal';
import { MaintenanceBanner } from './components/MaintenanceBanner';
import { MaintenanceScreen } from './components/MaintenanceScreen';
import { ContentProtection } from './components/ContentProtection';
import { PWAInstallModal } from './components/pwa/PWAInstallModal';
import { PWAInstallBanner } from './components/pwa/PWAInstallBanner';
import { ManagerNotificationModal } from './components/admin/modals/ManagerNotificationModal';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { Service } from './types';
import { initWelcomeSound } from './utils/welcomeSound';

// Code Splitting & Dynamic Imports for large views
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const ClientDashboardModal = lazy(() =>
  import('./components/client/ClientDashboardModal').then((m) => ({ default: m.ClientDashboardModal }))
);

type PageId = 'home' | 'work' | 'apps' | 'services' | 'free-services' | 'contact';

const normalizePageId = (raw: string): PageId => {
  const clean = raw.replace(/^#/, '').split('?')[0].trim().toLowerCase();
  if (clean === 'work' || clean === 'projects') return 'work';
  if (clean === 'apps' || clean === 'software' || clean === 'downloads') return 'apps';
  if (clean === 'services') return 'services';
  if (clean === 'free-services') return 'free-services';
  if (clean === 'contact') return 'contact';
  return 'home';
};

const getInitialRouteState = () => {
  try {
    const hash = window.location.hash.toLowerCase();
    const savedRoute = localStorage.getItem('mg_last_route') || '';
    const target = hash || savedRoute;

    if (target.startsWith('#admin') || target === 'admin') {
      return { view: 'admin' as const, target, section: 'home' as PageId };
    }
    if (target.startsWith('#portal') || target.startsWith('#client') || target === 'portal' || target === 'client') {
      return { view: 'portal' as const, target, section: 'home' as PageId };
    }
    if (target.startsWith('#auth') || target.startsWith('#login') || target.startsWith('#register')) {
      const mode = target.includes('register') ? 'register' : 'login';
      return { view: 'auth' as const, mode: mode as 'login' | 'register', section: 'home' as PageId };
    }
    if (target) {
      return { view: 'section' as const, section: normalizePageId(target) };
    }
  } catch {
    // ignore
  }
  return { view: 'home' as const, section: 'home' as PageId };
};

function MainAppContent() {
  // Initialize language from localStorage (default: 'ar')
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('mg_portfolio_lang');
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const { isAdmin, user, userProfile } = useAuth();
  const { settings, toasts, removeToast, showToast, toggleMaintenanceMode } = useCms();
  const { theme } = useTheme();

  const initialRoute = React.useMemo(() => getInitialRouteState(), []);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState(() => initialRoute.section || 'home');
  const [preselectedService, setPreselectedService] = useState('');
  const [pendingAppId, setPendingAppId] = useState<string | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(() => initialRoute.view === 'admin');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Client Portal & Auth Modal states
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(() => initialRoute.view === 'auth');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>(() =>
    initialRoute.view === 'auth' && initialRoute.mode ? initialRoute.mode : 'login'
  );
  const [isClientDashboardOpen, setIsClientDashboardOpen] = useState(() => initialRoute.view === 'portal');
  const [selectedServiceToSubscribe, setSelectedServiceToSubscribe] = useState<Service | null>(null);

  // PWA and Manager Notification states
  const [isPWAInstallModalOpen, setIsPWAInstallModalOpen] = useState(false);
  const [isManagerNotifModalOpen, setIsManagerNotifModalOpen] = useState(false);

  // Synchronize HTML attributes & title when language changes
  useEffect(() => {
    try {
      localStorage.setItem('mg_portfolio_lang', language);
    } catch {
      // ignore
    }

    const isRtl = language === 'ar';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    document.title = translations[language].meta.title;
  }, [language]);

  // Sync route and handle browser forward/back buttons
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.startsWith('#admin')) {
        if (isAdmin) {
          setIsAdminOpen(true);
          setIsClientDashboardOpen(false);
          setIsAuthModalOpen(false);
        } else {
          setIsLoginModalOpen(true);
        }
      } else if (hash.startsWith('#portal') || hash.startsWith('#client')) {
        setIsAdminOpen(false);
        setIsClientDashboardOpen(true);
        setIsAuthModalOpen(false);
      } else if (hash.startsWith('#auth') || hash.startsWith('#login') || hash.startsWith('#register')) {
        setAuthModalMode(hash.includes('register') ? 'register' : 'login');
        setIsAuthModalOpen(true);
      } else {
        const nextPage = normalizePageId(hash || '#home');
        setIsAdminOpen(false);
        setIsClientDashboardOpen(false);
        setIsAuthModalOpen(false);
        setActiveSection(nextPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [isAdmin]);

  // Soft welcoming chime on initial entry (handled via Web Audio API)
  useEffect(() => {
    if (isAdminOpen) return;
    const cleanup = initWelcomeSound(settings?.welcomeSound);
    return () => {
      if (cleanup) cleanup();
    };
  }, [isAdminOpen, settings?.welcomeSound]);

  // Keyboard shortcut (Ctrl + Shift + A or Alt + A) to toggle CMS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') || (e.altKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        if (isAdminOpen) {
          handleExitAdmin();
        } else {
          handleOpenAdmin();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminOpen, isAdmin]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleNavigate = (sectionId: string) => {
    const nextPage = normalizePageId(sectionId);
    if (isAdminOpen) {
      setIsAdminOpen(false);
    }
    if (isClientDashboardOpen) {
      setIsClientDashboardOpen(false);
    }
    setActiveSection(nextPage);
    try {
      const nextHash = `#${nextPage}`;
      localStorage.setItem('mg_last_route', nextHash);
      if (window.location.hash.toLowerCase() !== nextHash) {
        window.history.pushState(null, '', `${window.location.pathname}${nextHash}`);
      }
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectService = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    handleNavigate('contact');
  };

  const handleOpenAppDetails = (appId: string) => {
    setPendingAppId(appId);
    handleNavigate('apps');
  };

  const handleOpenAdmin = () => {
    if (isAdmin) {
      setIsAdminOpen(true);
      const savedTab = localStorage.getItem('mg_admin_active_tab') || 'overview';
      const targetHash = `#admin/${savedTab}`;
      try {
        localStorage.setItem('mg_last_route', targetHash);
        window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
      } catch {
        // ignore
      }
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const handleExitAdmin = () => {
    setIsAdminOpen(false);
    const targetHash = activeSection ? `#${activeSection}` : '#home';
    try {
      localStorage.setItem('mg_last_route', targetHash);
      window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
    } catch {
      // ignore
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
    try {
      const targetHash = `#${mode}`;
      localStorage.setItem('mg_last_route', targetHash);
      window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
    } catch {
      // ignore
    }
  };

  const handleOpenClientDashboard = () => {
    setIsClientDashboardOpen(true);
    const savedTab = localStorage.getItem('mg_client_active_tab') || 'subscriptions';
    const targetHash = `#portal/${savedTab}`;
    try {
      localStorage.setItem('mg_last_route', targetHash);
      window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
    } catch {
      // ignore
    }
  };

  const handleCloseClientDashboard = () => {
    setIsClientDashboardOpen(false);
    const targetHash = activeSection ? `#${activeSection}` : '#home';
    try {
      localStorage.setItem('mg_last_route', targetHash);
      window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
    } catch {
      // ignore
    }
  };

  const handleShareSite = () => {
    const url = window.location.origin;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        showToast(
          language === 'ar' ? 'تم نسخ رابط الموقع بنجاح إلى الحافظة' : 'Site link copied to clipboard!',
          'success'
        );
      }).catch(() => {
        showToast(url, 'success');
      });
    } else {
      showToast(url, 'success');
    }
  };

  const handleSubscribeService = (service: Service) => {
    setSelectedServiceToSubscribe(service);
    if (!user && !userProfile) {
      // Prompt user to register / log in first
      setAuthModalMode('register');
      setIsAuthModalOpen(true);
    } else {
      // Open client dashboard to services tab
      setIsClientDashboardOpen(true);
    }
  };

  // Maintenance Mode Status
  const isMaintenanceActive = Boolean(
    settings?.maintenance?.enabled ?? settings?.maintenanceMode ?? false
  );
  const maintenanceDisplayMode = settings?.maintenance?.displayMode || 'full_screen';

  // If Maintenance is Active and current viewer is NOT an admin (and mode is full_screen)
  if (isMaintenanceActive && !isAdmin && maintenanceDisplayMode === 'full_screen') {
    return (
      <div className="min-h-screen bg-[#08090B] text-white selection:bg-amber-500/30 selection:text-amber-200">
        <MaintenanceScreen
          language={language}
          onToggleLanguage={toggleLanguage}
          maintenanceConfig={settings?.maintenance}
          settings={settings}
          onOpenAdminLogin={() => setIsLoginModalOpen(true)}
        />

        {/* Admin Login Modal (So Admin can authenticate directly from maintenance screen) */}
        <AdminLoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSuccess={() => {
            setIsLoginModalOpen(false);
            setIsAdminOpen(true);
            window.location.hash = 'admin';
          }}
          language={language}
        />

        {/* Global Toast Notifications */}
        <AdminToasts language={language} />
      </div>
    );
  }

  // If Admin View is active and user has admin permissions
  if (isAdminOpen && isAdmin) {
    return (
      <div className="min-h-screen bg-[#08090B] text-white">
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#08090B] flex flex-col items-center justify-center text-white gap-3">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-xs text-zinc-400 font-mono">
                {language === 'ar' ? 'جاري تحميل لوحة التحكم...' : 'Loading Admin Control Center...'}
              </div>
            </div>
          }
        >
          <AdminDashboard
            language={language}
            onLanguageToggle={toggleLanguage}
            onExitAdmin={handleExitAdmin}
            onOpenInstallModal={() => setIsPWAInstallModalOpen(true)}
            onOpenManagerNotifModal={() => setIsManagerNotifModalOpen(true)}
          />
        </Suspense>

        {/* Manager Notification Settings Modal */}
        <ManagerNotificationModal
          isOpen={isManagerNotifModalOpen}
          onClose={() => setIsManagerNotifModalOpen(false)}
          language={language}
          onOpenInstallModal={() => setIsPWAInstallModalOpen(true)}
        />

        {/* PWA Install Modal */}
        <PWAInstallModal
          isOpen={isPWAInstallModalOpen}
          onClose={() => setIsPWAInstallModalOpen(false)}
          language={language}
        />

        {/* Global Toast Notifications */}
        <AdminToasts language={language} />
      </div>
    );
  }

  // Standalone Subscriber Portal Page (#portal)
  if (isClientDashboardOpen) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#08090B] text-slate-900 dark:text-white transition-colors duration-300">
        <Suspense
          fallback={
            <div className="min-h-screen bg-slate-50 dark:bg-[#08090B] flex flex-col items-center justify-center text-slate-700 dark:text-white gap-3">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                {language === 'ar' ? 'جاري تحميل لوحة تحكم المشترك...' : 'Loading Subscriber Portal...'}
              </div>
            </div>
          }
        >
          <ClientDashboardModal
            isOpen={isClientDashboardOpen}
            onClose={handleCloseClientDashboard}
            language={language}
            onToggleLanguage={toggleLanguage}
            onOpenAuth={handleOpenAuth}
            initialServiceToSubscribe={selectedServiceToSubscribe}
            onClearInitialService={() => setSelectedServiceToSubscribe(null)}
          />
        </Suspense>

        {/* Auth Modal if guest clicks Login/Register inside standalone Portal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialMode={authModalMode}
          language={language}
          onSuccess={() => {
            setIsAuthModalOpen(false);
          }}
        />

        {/* Global Toast Notifications */}
        <AdminToasts language={language} />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden font-sans selection:bg-emerald-500/30 selection:text-emerald-200 transition-colors duration-300">
      
      {/* Short, crisp loading screen on initial mount */}
      {isLoading && (
        <LoadingScreen
          language={language}
          onComplete={() => setIsLoading(false)}
        />
      )}

      {/* Desktop magnetic custom cursor */}
      <CustomCursor />

      {/* Content, Images & Intellectual Property Anti-Theft Protection */}
      <ContentProtection
        config={settings?.contentProtection}
        isAdmin={isAdmin}
        language={language}
        onShowToast={showToast}
      />

      {/* Luxury Obsidian & Emerald-Teal Atmospheric Backdrop (Aurora Waves + Radial Glow + Dot Grid) */}
      <div className="fixed inset-0 pointer-events-none -z-20 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 dark:opacity-35" />

        {/* Ambient radial emerald/teal light orbs */}
        <div className="absolute -top-32 start-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/[0.13] blur-[140px]" />
        <div className="absolute top-[28%] -start-32 w-[560px] h-[560px] rounded-full bg-teal-500/8 dark:bg-teal-400/[0.09] blur-[130px]" />
        <div className="absolute bottom-[8%] -end-32 w-[620px] h-[520px] rounded-full bg-emerald-500/8 dark:bg-emerald-400/[0.11] blur-[140px]" />

        {/* Sweeping Luminous Emerald-Teal Aurora Curves */}
        <svg
          className="absolute inset-0 w-full h-full opacity-25 dark:opacity-75"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="mgAuroraWave1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#14B8A6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="mgAuroraWave2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
              <stop offset="45%" stopColor="#10B981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
            </linearGradient>
            <filter id="mgSoftGlow">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M-120 260 C 260 60, 580 420, 1020 190 C 1220 90, 1380 140, 1560 70"
            stroke="url(#mgAuroraWave1)"
            strokeWidth="2.5"
            filter="url(#mgSoftGlow)"
          />
          <path
            d="M-140 310 C 240 120, 620 460, 1060 240 C 1260 140, 1410 190, 1580 120"
            stroke="url(#mgAuroraWave2)"
            strokeWidth="1.4"
          />
          <path
            d="M-100 740 C 310 560, 740 860, 1140 650 C 1320 555, 1430 610, 1560 560"
            stroke="url(#mgAuroraWave1)"
            strokeWidth="2.2"
            filter="url(#mgSoftGlow)"
          />
          <path
            d="M-100 790 C 330 615, 760 900, 1180 700 C 1340 620, 1450 660, 1580 615"
            stroke="url(#mgAuroraWave2)"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* Top Maintenance Notice Banner (Active in banner mode or preview) */}
      {isMaintenanceActive && (
        <MaintenanceBanner
          language={language}
          maintenanceConfig={settings?.maintenance}
          settings={settings}
        />
      )}

      {/* Floating Admin Maintenance Badge (Visible only to logged-in admin while browsing site) */}
      {isMaintenanceActive && isAdmin && (
        <aside aria-label="Admin Maintenance Status" className="fixed bottom-20 sm:bottom-6 start-4 sm:start-6 z-50 animate-bounce" style={{ animationDuration: '4s' }}>
          <div className="px-4 py-3 rounded-2xl bg-[#111318]/95 border-2 border-amber-500/70 text-amber-200 text-xs font-bold backdrop-blur-xl shadow-2xl flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <div className="flex flex-col text-start">
              <span className="text-white font-arabic">
                {language === 'ar'
                  ? `وضع الصيانة مُفعّل حالياً للزوار (${maintenanceDisplayMode === 'banner' ? 'شريط تنبيهي' : 'شاشة حجب كاملة'})`
                  : `Maintenance Mode is ON for visitors (${maintenanceDisplayMode === 'banner' ? 'Notice Banner' : 'Full Screen'})`}
              </span>
              <span className="text-[10px] text-amber-300/80 font-normal font-arabic">
                {language === 'ar' ? 'أنت تتصفح الموقع بكامل صلاحيات المسؤول' : 'You are browsing with full Administrator privileges'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 ms-2">
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold font-arabic transition-all shadow-sm"
              >
                {language === 'ar' ? 'لوحة التحكم' : 'CMS Dashboard'}
              </button>
              <button
                type="button"
                onClick={() => toggleMaintenanceMode(false)}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium font-arabic transition-all"
              >
                {language === 'ar' ? 'إيقاف الصيانة' : 'Turn Off'}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Top Navbar (Desktop & Mobile Header) */}
      <Navbar
        language={language}
        onToggleLanguage={toggleLanguage}
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAdmin={handleOpenAdmin}
        onOpenAuth={handleOpenAuth}
        onOpenClientDashboard={handleOpenClientDashboard}
        onShareSite={handleShareSite}
        onOpenInstallApp={() => setIsPWAInstallModalOpen(true)}
        onOpenManagerNotif={() => setIsManagerNotifModalOpen(true)}
      />

      {/* PWA Mobile Installation Notice Banner */}
      <PWAInstallBanner
        language={language}
        onOpenModal={() => setIsPWAInstallModalOpen(true)}
      />

      {/* Floating Corner App Advertisement Card (Controlled from Admin Dashboard) */}
      <FloatingAppAdCard
        language={language}
        activeSection={activeSection}
        onOpenApp={handleOpenAppDetails}
        onViewAllApps={() => handleNavigate('apps')}
      />

      {/* Top News Ticker Bar */}
      <NewsTicker
        language={language}
        onNavigate={handleNavigate}
      />

      {/* Main Multi-Page Content Router */}
      <main className="relative z-10 min-h-[70vh]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {activeSection === 'home' && (
              <>
                <AboutMe
                  language={language}
                  onContactClick={() => handleNavigate('contact')}
                  onWorkClick={() => handleNavigate('work')}
                  isHomeHero
                />

                <HomeAppsDock
                  language={language}
                  onOpenApp={handleOpenAppDetails}
                  onViewAllApps={() => handleNavigate('apps')}
                />

                <TechConstellation language={language} />

                <ProjectExplorer
                  mode="preview"
                  language={language}
                  onContactClick={() => handleNavigate('contact')}
                  onViewAllClick={() => handleNavigate('work')}
                />

                <HomeQuickLinks
                  language={language}
                  onNavigate={handleNavigate}
                />
              </>
            )}

            {activeSection === 'work' && (
              <ProjectExplorer
                mode="page"
                language={language}
                onContactClick={() => handleNavigate('contact')}
              />
            )}

            {activeSection === 'apps' && (
              <AppsCatalogPage
                language={language}
                onRequestApp={handleSelectService}
                initialAppId={pendingAppId}
                onClearInitialAppId={() => setPendingAppId(null)}
              />
            )}

            {activeSection === 'services' && (
              <InteractiveServices
                language={language}
                onSelectService={handleSelectService}
                onSubscribeService={handleSubscribeService}
              />
            )}

            {activeSection === 'free-services' && (
              settings?.freeServicesSection?.enabled !== false ? (
                <FreeServicesSection
                  language={language}
                  onSelectService={handleSelectService}
                  onContactClick={() => handleNavigate('contact')}
                />
              ) : (
                <InteractiveServices
                  language={language}
                  onSelectService={handleSelectService}
                  onSubscribeService={handleSubscribeService}
                />
              )
            )}

            {activeSection === 'contact' && (
              <ContactSection
                language={language}
                preselectedService={preselectedService}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer
        language={language}
        onToggleLanguage={toggleLanguage}
        onNavigate={handleNavigate}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Mobile-First Fixed Bottom Navigation Bar */}
      <MobileBottomNav
        language={language}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      {/* Client User Authentication Modal (Login / Register / Forgot Password) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          const targetHash = activeSection ? `#${activeSection}` : '#home';
          try {
            localStorage.setItem('mg_last_route', targetHash);
            window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
          } catch {
            // ignore
          }
        }}
        initialMode={authModalMode}
        language={language}
        onSuccess={() => {
          setIsAuthModalOpen(false);
          handleOpenClientDashboard();
        }}
      />

      {/* Admin Login Modal (When non-admin or unauthenticated user triggers CMS portal) */}
      <AdminLoginModal
        isOpen={isLoginModalOpen || (isAdminOpen && !isAdmin)}
        onClose={() => {
          setIsLoginModalOpen(false);
          setIsAdminOpen(false);
          const targetHash = activeSection ? `#${activeSection}` : '#home';
          try {
            localStorage.setItem('mg_last_route', targetHash);
            window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
          } catch {
            // ignore
          }
        }}
        onSuccess={() => {
          setIsLoginModalOpen(false);
          setIsAdminOpen(true);
          const savedTab = localStorage.getItem('mg_admin_active_tab') || 'overview';
          const targetHash = `#admin/${savedTab}`;
          try {
            localStorage.setItem('mg_last_route', targetHash);
            window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
          } catch {
            // ignore
          }
        }}
        language={language}
      />

      {/* Manager Notification Settings Modal */}
      <ManagerNotificationModal
        isOpen={isManagerNotifModalOpen}
        onClose={() => setIsManagerNotifModalOpen(false)}
        language={language}
        onOpenInstallModal={() => setIsPWAInstallModalOpen(true)}
      />

      {/* PWA Install Modal */}
      <PWAInstallModal
        isOpen={isPWAInstallModalOpen}
        onClose={() => setIsPWAInstallModalOpen(false)}
        language={language}
      />

      {/* Global Toast Notifications (Bottom only) */}
      <AdminToasts language={language} />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CmsProvider>
          <MainAppContent />
        </CmsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  Project,
  Service,
  FreeService,
  FreeServiceStatus,
  CategoryItem,
  TechItem,
  TimelineMilestone,
  AboutConfig,
  WebsiteSettings,
  SeoSettings,
  ContactMessage,
  MediaAsset,
  UserProfile,
  ClientSubscription,
  Invoice,
  ClientFile,
  ClientDirectMessage,
  ClientLicense,
  AppCategory,
  SoftwareAppItem,
} from '../types';
import { cmsService } from '../services/cmsService';
import { soundManager } from '../utils/soundEffects';
import { useAuth } from './AuthContext';
import {
  initialProjects,
  initialServices,
  initialFreeServices,
  initialCategories,
  initialSkills,
  initialTimeline,
  initialAboutConfig,
  initialWebsiteSettings,
  initialSeoSettings,
} from '../data/seedData';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  onClick?: () => void;
}

interface CmsContextType {
  projects: Project[];
  services: Service[];
  freeServices: FreeService[];
  categories: CategoryItem[];
  skills: TechItem[];
  timeline: TimelineMilestone[];
  about: AboutConfig;
  settings: WebsiteSettings;
  seo: SeoSettings;
  messages: ContactMessage[];
  media: MediaAsset[];
  subscribers: UserProfile[];
  subscriptions: ClientSubscription[];
  invoices: Invoice[];
  clientFiles: ClientFile[];
  clientDirectMessages: ClientDirectMessage[];
  clientLicenses: ClientLicense[];
  appCategories: AppCategory[];
  softwareApps: SoftwareAppItem[];
  isLoading: boolean;
  isOnline: boolean;
  toasts: ToastMessage[];
  soundEnabled: boolean;
  desktopNotifEnabled: boolean;
  toggleSound: () => void;
  requestDesktopNotifications: () => Promise<boolean>;
  showToast: (text: string, type?: 'success' | 'error' | 'warning' | 'info', title?: string, onClick?: () => void) => void;
  removeToast: (id: string) => void;
  submitInquiry: (msg: {
    name: string;
    contact: string;
    projectType: string;
    message: string;
    serviceId?: string;
    serviceTitle?: string;
    domain?: string;
  }) => Promise<string>;
  saveProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  toggleProjectPublished: (id: string, published: boolean) => Promise<void>;
  toggleProjectFeatured: (id: string, featured: boolean) => Promise<void>;
  reorderProjects: (orderedIds: string[]) => Promise<void>;
  saveService: (service: Service) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  saveFreeService: (freeService: FreeService) => Promise<void>;
  deleteFreeService: (id: string) => Promise<void>;
  toggleFreeServiceStatus: (id: string, status: FreeServiceStatus) => Promise<void>;
  toggleFreeServicePublished: (id: string, published: boolean) => Promise<void>;
  toggleFreeServiceFeatured: (id: string, featured: boolean) => Promise<void>;
  reorderFreeServices: (orderedIds: string[]) => Promise<void>;
  saveCategory: (category: CategoryItem) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveSkill: (skill: TechItem) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  saveTimelineMilestone: (milestone: TimelineMilestone) => Promise<void>;
  deleteTimelineMilestone: (id: string) => Promise<void>;
  saveSubscriber: (user: UserProfile) => Promise<void>;
  updateSubscriber: (uid: string, data: Partial<UserProfile>) => Promise<void>;
  deleteSubscriber: (uid: string) => Promise<void>;
  saveSettings: (settings: WebsiteSettings) => Promise<void>;
  toggleMaintenanceMode: (enabled: boolean, displayMode?: 'full_screen' | 'banner') => Promise<void>;
  createSubscription: (sub: Omit<ClientSubscription, 'id'>) => Promise<string>;
  updateSubscription: (id: string, data: Partial<ClientSubscription>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  createInvoice: (invoice: Omit<Invoice, 'id'> & { id?: string }) => Promise<string>;
  updateInvoice: (id: string, data: Partial<Invoice>) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;
  uploadClientFile: (file: Omit<ClientFile, 'id' | 'createdAt'> & { id?: string }) => Promise<string>;
  updateClientFile: (id: string, data: Partial<ClientFile>) => Promise<void>;
  deleteClientFile: (id: string) => Promise<void>;
  sendClientDirectMessage: (msg: Omit<ClientDirectMessage, 'id' | 'createdAt'> & { id?: string }) => Promise<string>;
  markClientDirectMessageRead: (id: string) => Promise<void>;
  deleteClientDirectMessage: (id: string) => Promise<void>;
  createClientLicense: (license: Omit<ClientLicense, 'id' | 'createdAt'> & { id?: string }) => Promise<string>;
  updateClientLicense: (id: string, data: Partial<ClientLicense>) => Promise<void>;
  deleteClientLicense: (id: string) => Promise<void>;
  saveAppCategory: (category: AppCategory) => Promise<void>;
  deleteAppCategory: (id: string) => Promise<void>;
  saveSoftwareApp: (app: SoftwareAppItem) => Promise<void>;
  deleteSoftwareApp: (id: string) => Promise<void>;
  incrementSoftwareAppDownload: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
  resetToDefaults: () => Promise<void>;
}

const CmsContext = createContext<CmsContextType | undefined>(undefined);

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin } = useAuth();
  const isAdminRef = useRef(isAdmin);

  useEffect(() => {
    isAdminRef.current = isAdmin;
  }, [isAdmin]);

  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [freeServices, setFreeServices] = useState<FreeService[]>(initialFreeServices);
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [skills, setSkills] = useState<TechItem[]>(initialSkills);
  const [timeline, setTimeline] = useState<TimelineMilestone[]>(initialTimeline);
  const [about, setAbout] = useState<AboutConfig>(initialAboutConfig);
  const [settings, setSettings] = useState<WebsiteSettings>(initialWebsiteSettings);
  const [seo, setSeo] = useState<SeoSettings>(initialSeoSettings);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [subscribers, setSubscribers] = useState<UserProfile[]>([]);
  const [subscriptions, setSubscriptions] = useState<ClientSubscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clientFiles, setClientFiles] = useState<ClientFile[]>([]);
  const [clientDirectMessages, setClientDirectMessages] = useState<ClientDirectMessage[]>([]);
  const [clientLicenses, setClientLicenses] = useState<ClientLicense[]>([]);
  const [appCategories, setAppCategories] = useState<AppCategory[]>([]);
  const [softwareApps, setSoftwareApps] = useState<SoftwareAppItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('mg_cms_sound_alerts_enabled');
      return saved !== null ? JSON.stringify(true) === saved : true;
    } catch {
      return true;
    }
  });
  const [desktopNotifEnabled, setDesktopNotifEnabled] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
    } catch {
      return false;
    }
  });

  const isInitialLoadRef = useRef(true);
  const prevMessagesCountRef = useRef<number>(0);
  const prevSubsCountRef = useRef<number>(0);
  const prevClientMessagesCountRef = useRef<number>(0);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('mg_cms_sound_alerts_enabled', JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }
      if (next) {
        soundManager.playNotificationChime();
      }
      return next;
    });
  };

  const requestDesktopNotifications = async (): Promise<boolean> => {
    const perm = await soundManager.requestNotificationPermission();
    const granted = perm === 'granted';
    setDesktopNotifEnabled(granted);
    return granted;
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showToast = (
    text: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'success',
    title?: string,
    onClick?: () => void
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    setToasts((prev) => [...prev, { id, text, type, title, onClick }]);
    setTimeout(() => {
      removeToast(id);
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const submitInquiry = async (msg: {
    name: string;
    contact: string;
    projectType: string;
    message: string;
    serviceId?: string;
    serviceTitle?: string;
    domain?: string;
  }): Promise<string> => {
    const emailCandidate = msg.contact.includes('@') ? msg.contact : '';
    const phoneCandidate = !msg.contact.includes('@') ? msg.contact : '';

    const id = await cmsService.submitContactMessage({
      name: msg.name,
      email: emailCandidate,
      phone: phoneCandidate,
      projectType: msg.projectType,
      message: msg.message,
      serviceId: msg.serviceId,
      serviceTitle: msg.serviceTitle,
      domain: msg.domain,
    });

    // Notify responsible manager immediately
    try {
      const prefs = soundManager.getManagerPreferences();
      if (prefs.enabled && prefs.notifyOnInquiries) {
        if (soundEnabled || prefs.soundAlerts) {
          soundManager.playNotificationChime();
        }
        await soundManager.showSystemNotification('⚡ استفسار / طلب مشروع جديد!', {
          body: `${msg.name} - ${msg.projectType}: ${msg.message.slice(0, 60)}...`,
          tag: `inquiry-${id}`,
        });
      }
    } catch {
      // ignore
    }

    return id;
  };

  useEffect(() => {
    // Attempt background initial seed check
    cmsService.seedInitialDataIfNeeded().finally(() => {
      setIsLoading(false);
    });

    // Subscriptions
    const unsubProjects = cmsService.subscribeProjects(setProjects);
    const unsubServices = cmsService.subscribeServices(setServices);
    const unsubFreeServices = cmsService.subscribeFreeServices(setFreeServices);
    const unsubCategories = cmsService.subscribeCategories(setCategories);
    const unsubSkills = cmsService.subscribeSkills(setSkills);
    const unsubTimeline = cmsService.subscribeTimeline(setTimeline);
    const unsubAbout = cmsService.subscribeAbout(setAbout);
    const unsubSettings = cmsService.subscribeSettings(setSettings);
    const unsubSeo = cmsService.subscribeSeo(setSeo);
    const unsubMedia = cmsService.subscribeMedia(setMedia);
    const unsubSubscribers = cmsService.subscribeSubscribers(setSubscribers);
    const unsubInvoices = cmsService.subscribeInvoices(setInvoices);
    const unsubClientFiles = cmsService.subscribeClientFiles(setClientFiles);
    const unsubClientLicenses = cmsService.subscribeClientLicenses(setClientLicenses);
    const unsubAppCategories = cmsService.subscribeAppCategories(setAppCategories);
    const unsubSoftwareApps = cmsService.subscribeSoftwareApps(setSoftwareApps);

    const unsubClientMessages = cmsService.subscribeClientDirectMessages((newClientMsgs) => {
      setClientDirectMessages(newClientMsgs);
      if (!isInitialLoadRef.current && newClientMsgs.length > prevClientMessagesCountRef.current) {
        const latest = newClientMsgs[0];
        const prefs = soundManager.getManagerPreferences();
        if (latest && latest.sender !== 'admin' && prefs.enabled && prefs.notifyOnClientMessages) {
          if (soundEnabled || prefs.soundAlerts) {
            soundManager.playNotificationChime();
          }
          const msgContent = latest.message || '';
          showToast(
            `رسالة جديدة من ${latest.userName || latest.userEmail || 'العميل'}: "${msgContent.slice(0, 45)}..."`,
            'info',
            '💬 رسالة عميل جديدة'
          );
          soundManager.showSystemNotification('💬 رسالة مباشرة من عميل!', {
            body: `${latest.userName || latest.userEmail || 'عميل'}: ${msgContent}`,
            tag: latest.id,
          });
        }
      }
      prevClientMessagesCountRef.current = newClientMsgs.length;
    });

    const unsubSubscriptions = cmsService.subscribeSubscriptions((newSubs) => {
      setSubscriptions(newSubs);
      if (!isInitialLoadRef.current && newSubs.length > prevSubsCountRef.current) {
        const latest = newSubs[0];
        if (latest && isAdminRef.current) {
          if (soundEnabled) {
            soundManager.playNotificationChime();
          }
          showToast(
            `طلب اشتراك جديد من ${latest.userName || latest.userEmail} في خدمة "${latest.serviceTitle.ar}"`,
            'success',
            '⚡ طلب اشتراك جديد!'
          );
          soundManager.showSystemNotification('⚡ طلب اشتراك جديد في الخدمة!', {
            body: `${latest.userName || latest.userEmail} - ${latest.serviceTitle.ar}`,
            tag: latest.id,
          });
        }
      }
      prevSubsCountRef.current = newSubs.length;
    });

    const unsubMessages = cmsService.subscribeMessages((newMessagesList) => {
      setMessages(newMessagesList);

      // Trigger notification if this is a live incoming message and not the very first load
      if (!isInitialLoadRef.current && newMessagesList.length > prevMessagesCountRef.current) {
        const latest = newMessagesList[0];
        if (latest && latest.status === 'new' && isAdminRef.current) {
          // Play synthesized melodic chime
          if (soundEnabled) {
            soundManager.playNotificationChime();
          }

          // In-App Toast
          showToast(
            `من ${latest.name}: "${latest.message.slice(0, 55)}${latest.message.length > 55 ? '...' : ''}"`,
            'info',
            '📬 استفسار / رسالة جديدة واردة!'
          );

          // Desktop Push Notification
          soundManager.showSystemNotification('📬 رسالة جديدة من العميل!', {
            body: `${latest.name}: ${latest.message}`,
            tag: latest.id,
          });
        }
      }

      prevMessagesCountRef.current = newMessagesList.length;
      isInitialLoadRef.current = false;
    });

    return () => {
      unsubProjects();
      unsubServices();
      unsubFreeServices();
      unsubCategories();
      unsubSkills();
      unsubTimeline();
      unsubAbout();
      unsubSettings();
      unsubSeo();
      unsubMessages();
      unsubMedia();
      unsubSubscribers();
      unsubSubscriptions();
      unsubInvoices();
      unsubClientFiles();
      unsubClientMessages();
      unsubClientLicenses();
      unsubAppCategories();
      unsubSoftwareApps();
    };
  }, [soundEnabled]);

  const saveProject = async (project: Project) => {
    await cmsService.saveProject(project);
    showToast('تم حفظ المشروع بنجاح', 'success');
  };

  const deleteProject = async (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    await cmsService.deleteProject(id);
    showToast('تم حذف المشروع نهائياً', 'success');
  };

  const toggleProjectPublished = async (id: string, published: boolean) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, published } : p)));
    await cmsService.toggleProjectPublished(id, published);
  };

  const toggleProjectFeatured = async (id: string, featured: boolean) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, featured } : p)));
    await cmsService.toggleProjectFeatured(id, featured);
  };

  const reorderProjects = async (orderedIds: string[]) => {
    setProjects((prev) => {
      const map = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
      let nextOrder = orderedIds.length + 1;
      return prev
        .map((p) => ({
          ...p,
          sortOrder: map.get(p.id) ?? nextOrder++,
        }))
        .sort((a, b) => (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999));
    });
    await cmsService.reorderProjects(orderedIds);
  };

  const saveService = async (service: Service) => {
    await cmsService.saveService(service);
    showToast('تم حفظ الخدمة بنجاح', 'success');
  };

  const deleteService = async (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    await cmsService.deleteService(id);
    showToast('تم حذف الخدمة بنجاح', 'success');
  };

  const saveFreeService = async (freeService: FreeService) => {
    setFreeServices((prev) => {
      const idx = prev.findIndex((s) => s.id === freeService.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = freeService;
        return copy;
      }
      return [freeService, ...prev];
    });
    await cmsService.saveFreeService(freeService);
    showToast('تم حفظ الخدمة المجانية بنجاح', 'success');
  };

  const deleteFreeService = async (id: string) => {
    setFreeServices((prev) => prev.filter((s) => s.id !== id));
    await cmsService.deleteFreeService(id);
    showToast('تم حذف الخدمة المجانية بنجاح', 'success');
  };

  const toggleFreeServiceStatus = async (id: string, status: FreeServiceStatus) => {
    setFreeServices((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    await cmsService.toggleFreeServiceStatus(id, status);
    const label = status === 'active' ? 'تعمل الآن 🟢' : status === 'inactive' ? 'متوقفة مؤقتاً 🔴' : 'قيد الصيانة 🟡';
    showToast(`تم تغيير حالة الخدمة إلى: ${label}`, 'info');
  };

  const toggleFreeServicePublished = async (id: string, published: boolean) => {
    setFreeServices((prev) => prev.map((s) => (s.id === id ? { ...s, published } : s)));
    await cmsService.toggleFreeServicePublished(id, published);
    showToast(published ? 'تم إظهار الخدمة في الموقع' : 'تم إخفاء الخدمة من الموقع', 'info');
  };

  const toggleFreeServiceFeatured = async (id: string, featured: boolean) => {
    setFreeServices((prev) => prev.map((s) => (s.id === id ? { ...s, featured } : s)));
    await cmsService.toggleFreeServiceFeatured(id, featured);
    showToast(featured ? 'تم تمييز الخدمة' : 'تم إلغاء تمييز الخدمة', 'info');
  };

  const reorderFreeServices = async (orderedIds: string[]) => {
    await cmsService.reorderFreeServices(orderedIds);
    showToast('تم تحديث ترتيب الخدمات المجانية', 'success');
  };

  const saveCategory = async (cat: CategoryItem) => {
    await cmsService.saveCategory(cat);
    showToast('تم حفظ التصنيف بنجاح', 'success');
  };

  const deleteCategory = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await cmsService.deleteCategory(id);
    showToast('تم حذف التصنيف بنجاح', 'success');
  };

  const saveSkill = async (skill: TechItem) => {
    await cmsService.saveSkill(skill);
    showToast('تم حفظ المهارة بنجاح', 'success');
  };

  const deleteSkill = async (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    await cmsService.deleteSkill(id);
    showToast('تم حذف المهارة بنجاح', 'success');
  };

  const saveTimelineMilestone = async (milestone: TimelineMilestone) => {
    await cmsService.saveTimelineMilestone(milestone);
    showToast('تم حفظ المحطة الزمنية بنجاح', 'success');
  };

  const deleteTimelineMilestone = async (id: string) => {
    setTimeline((prev) => prev.filter((t) => t.id !== id));
    await cmsService.deleteTimelineMilestone(id);
    showToast('تم حذف المحطة الزمنية بنجاح', 'success');
  };

  const saveSubscriber = async (user: UserProfile) => {
    await cmsService.saveSubscriber(user);
    showToast('تم حفظ بيانات المشترك بنجاح', 'success');
  };

  const updateSubscriber = async (uid: string, data: Partial<UserProfile>) => {
    await cmsService.updateSubscriber(uid, data);
    showToast('تم تحديث المشترك بنجاح', 'success');
  };

  const deleteSubscriber = async (uid: string) => {
    await cmsService.deleteSubscriber(uid);
    showToast('تم حذف المشترك بنجاح', 'info');
  };

  const saveSettings = async (newSettings: WebsiteSettings) => {
    setSettings(newSettings);
    await cmsService.saveSettings(newSettings);
    showToast('تم حفظ وتطبيق الإعدادات بنجاح', 'success');
  };

  const toggleMaintenanceMode = async (enabled: boolean, displayMode: 'full_screen' | 'banner' = 'full_screen') => {
    const updated: WebsiteSettings = {
      ...(settings || {}),
      maintenanceMode: enabled,
      maintenance: {
        ...(settings?.maintenance || {
          title: { ar: 'الموقع تحت الصيانة والتحديث الدوري', en: 'System Maintenance & Upgrades in Progress' },
          message: { ar: 'نقوم حالياً بإجراء تحديثات دورية وتطويرات لتحسين تجربة المستخدم.', en: 'We are performing routine upgrades and performance improvements.' },
          allowAdminLogin: true,
          showSocialLinks: true,
        }),
        enabled,
        displayMode,
        updatedAt: new Date().toISOString(),
      },
    } as WebsiteSettings;

    setSettings(updated);
    await cmsService.saveSettings(updated);
    showToast(
      enabled
        ? `تم تفعيل وضع الصيانة (${displayMode === 'full_screen' ? 'شاشة حجب كاملة' : 'شريط إشعار علوي'})`
        : 'تم تعطيل وضع الصيانة — الموقع متاح للجميع الآن',
      enabled ? 'warning' : 'success',
      '🔧 حالة الموقع'
    );
  };

  const createSubscription = async (sub: Omit<ClientSubscription, 'id'>) => {
    const id = await cmsService.createSubscription(sub);
    showToast('تم تفعيل الاشتراك بنجاح', 'success');
    return id;
  };

  const updateSubscription = async (id: string, data: Partial<ClientSubscription>) => {
    await cmsService.updateSubscription(id, data);
    showToast('تم تحديث حالة الاشتراك', 'success');
  };

  const deleteSubscription = async (id: string) => {
    await cmsService.deleteSubscription(id);
    showToast('تم إلغاء وحذف الاشتراك', 'info');
  };

  const createInvoice = async (invoice: Omit<Invoice, 'id'> & { id?: string }) => {
    const id = await cmsService.createInvoice(invoice);
    showToast(`تم إصدار الفاتورة رقم ${invoice.invoiceNumber || id} بنجاح`, 'success');
    return id;
  };

  const updateInvoice = async (id: string, data: Partial<Invoice>) => {
    await cmsService.updateInvoice(id, data);
    showToast('تم تحديث بيانات الفاتورة', 'success');
  };

  const deleteInvoice = async (id: string) => {
    await cmsService.deleteInvoice(id);
    showToast('تم حذف الفاتورة', 'info');
  };

  const uploadClientFile = async (file: Omit<ClientFile, 'id' | 'createdAt'> & { id?: string }) => {
    const id = await cmsService.uploadClientFile(file);
    showToast('تم إرفاق وإرسال الملف بنجاح إلى صندوق العميل', 'success');
    return id;
  };

  const updateClientFile = async (id: string, data: Partial<ClientFile>) => {
    await cmsService.updateClientFile(id, data);
    showToast('تم تحديث بيانات الملف', 'success');
  };

  const deleteClientFile = async (id: string) => {
    await cmsService.deleteClientFile(id);
    showToast('تم حذف الملف من صندوق العميل', 'info');
  };

  const sendClientDirectMessage = async (msg: Omit<ClientDirectMessage, 'id' | 'createdAt'> & { id?: string }) => {
    const id = await cmsService.sendClientDirectMessage(msg);
    showToast('تم إرسال الرسالة بنجاح', 'success');
    return id;
  };

  const markClientDirectMessageRead = async (id: string) => {
    await cmsService.markClientDirectMessageRead(id);
  };

  const deleteClientDirectMessage = async (id: string) => {
    await cmsService.deleteClientDirectMessage(id);
    showToast('تم حذف الرسالة', 'info');
  };

  const createClientLicense = async (license: Omit<ClientLicense, 'id' | 'createdAt'> & { id?: string }) => {
    const id = await cmsService.createClientLicense(license);
    showToast('تم إصدار كود التفعيل وملف التكوين بنجاح', 'success');
    return id;
  };

  const updateClientLicense = async (id: string, data: Partial<ClientLicense>) => {
    await cmsService.updateClientLicense(id, data);
    showToast('تم تحديث بيانات كود التفعيل بنجاح', 'success');
  };

  const deleteClientLicense = async (id: string) => {
    await cmsService.deleteClientLicense(id);
    showToast('تم حذف كود التفعيل', 'info');
  };

  const saveAppCategory = async (category: AppCategory) => {
    await cmsService.saveAppCategory(category);
    showToast('تم حفظ قسم البرامج والتطبيقات بنجاح', 'success');
  };

  const deleteAppCategory = async (id: string) => {
    setAppCategories((prev) => prev.filter((c) => c.id !== id));
    await cmsService.deleteAppCategory(id);
    showToast('تم حذف القسم بنجاح', 'info');
  };

  const saveSoftwareApp = async (app: SoftwareAppItem) => {
    await cmsService.saveSoftwareApp(app);
    showToast('تم حفظ البرنامج / التطبيق بنجاح', 'success');
  };

  const deleteSoftwareApp = async (id: string) => {
    setSoftwareApps((prev) => prev.filter((a) => a.id !== id));
    await cmsService.deleteSoftwareApp(id);
    showToast('تم حذف البرنامج / التطبيق', 'info');
  };

  const incrementSoftwareAppDownload = async (id: string) => {
    await cmsService.incrementSoftwareAppDownload(id);
  };

  const refreshData = async () => {
    const p = await cmsService.getProjects();
    setProjects(p);
  };

  const resetToDefaults = async () => {
    await cmsService.resetToDefaults();
  };

  return (
    <CmsContext.Provider
      value={{
        projects,
        services,
        freeServices,
        categories,
        skills,
        timeline,
        about,
        settings,
        seo,
        messages,
        media,
        subscribers,
        subscriptions,
        invoices,
        clientFiles,
        clientDirectMessages,
        clientLicenses,
        appCategories,
        softwareApps,
        isLoading,
        isOnline,
        toasts,
        soundEnabled,
        desktopNotifEnabled,
        toggleSound,
        requestDesktopNotifications,
        showToast,
        removeToast,
        submitInquiry,
        saveProject,
        deleteProject,
        toggleProjectPublished,
        toggleProjectFeatured,
        reorderProjects,
        saveService,
        deleteService,
        saveFreeService,
        deleteFreeService,
        toggleFreeServiceStatus,
        toggleFreeServicePublished,
        toggleFreeServiceFeatured,
        reorderFreeServices,
        saveCategory,
        deleteCategory,
        saveSkill,
        deleteSkill,
        saveTimelineMilestone,
        deleteTimelineMilestone,
        saveSubscriber,
        updateSubscriber,
        deleteSubscriber,
        saveSettings,
        toggleMaintenanceMode,
        createSubscription,
        updateSubscription,
        deleteSubscription,
        createInvoice,
        updateInvoice,
        deleteInvoice,
        uploadClientFile,
        updateClientFile,
        deleteClientFile,
        sendClientDirectMessage,
        markClientDirectMessageRead,
        deleteClientDirectMessage,
        createClientLicense,
        updateClientLicense,
        deleteClientLicense,
        saveAppCategory,
        deleteAppCategory,
        saveSoftwareApp,
        deleteSoftwareApp,
        incrementSoftwareAppDownload,
        refreshData,
        resetToDefaults,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export const useCms = () => {
  const context = useContext(AuthContextCMS());
  if (!context) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return context;
};

function AuthContextCMS() {
  return CmsContext;
}

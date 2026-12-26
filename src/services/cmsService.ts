import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  addDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { injectLicenseServerIntoConfigJson } from '../utils/licenseHelpers';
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

/**
 * Recursively cleans objects for Firestore by converting undefined to null or omitting undefined keys.
 * Prevents "Function setDoc() called with invalid data. Unsupported field value: undefined" errors.
 */
function sanitizeForFirestore<T>(data: T): any {
  if (data === undefined) return null;
  if (data === null) return null;
  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item));
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data as Record<string, any>)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned;
  }
  return data;
}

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

// Collection references
const PROJECTS_COL = 'projects';
const SERVICES_COL = 'services';
const FREE_SERVICES_COL = 'free_services';
const CATEGORIES_COL = 'categories';
const SKILLS_COL = 'skills';
const TIMELINE_COL = 'timeline';
const SETTINGS_COL = 'settings';
const ABOUT_COL = 'about';
const SEO_COL = 'seo';
const MESSAGES_COL = 'messages';
const MEDIA_COL = 'media';
const USERS_COL = 'users';
const SUBSCRIPTIONS_COL = 'subscriptions';
const INVOICES_COL = 'invoices';
const CLIENT_FILES_COL = 'client_files';
const CLIENT_MESSAGES_COL = 'client_messages';
const CLIENT_LICENSES_COL = 'client_licenses';
const LICENSE_STATUS_COL = 'license_status';
const APP_CATEGORIES_COL = 'app_categories';
const SOFTWARE_APPS_COL = 'software_apps';

// Local storage keys
const LOCAL_PROJECTS_KEY = 'mg_portfolio_projects_cache_v2';
const LOCAL_SERVICES_KEY = 'mg_portfolio_services_cache_v2';
const LOCAL_FREE_SERVICES_KEY = 'mg_portfolio_free_services_cache_v3';
const LOCAL_CATEGORIES_KEY = 'mg_portfolio_categories_cache_v2';
const LOCAL_SKILLS_KEY = 'mg_portfolio_skills_cache_v2';
const LOCAL_TIMELINE_KEY = 'mg_portfolio_timeline_cache_v2';
const LOCAL_ABOUT_KEY = 'mg_portfolio_about_cache_v2';
const LOCAL_SETTINGS_KEY = 'mg_portfolio_settings_cache_v2';
const LOCAL_SEO_KEY = 'mg_portfolio_seo_cache_v2';
const LOCAL_MEDIA_KEY = 'mg_portfolio_media_cache_v2';
const LOCAL_MESSAGES_KEY = 'mg_portfolio_messages_cache_v2';
const LOCAL_SUBSCRIBERS_KEY = 'mg_cms_subscribers_data';
const LOCAL_SUBSCRIPTIONS_KEY = 'mg_cms_subscriptions_data';
const LOCAL_INVOICES_KEY = 'mg_cms_invoices_data';
const LOCAL_CLIENT_FILES_KEY = 'mg_cms_client_files_data';
const LOCAL_CLIENT_MESSAGES_KEY = 'mg_cms_client_messages_data';
const LOCAL_CLIENT_LICENSES_KEY = 'mg_cms_client_licenses_data';
const LOCAL_APP_CATEGORIES_KEY = 'mg_cms_app_categories_data';
const LOCAL_SOFTWARE_APPS_KEY = 'mg_cms_software_apps_data';
const LOCAL_DELETED_TOMBSTONES_KEY = 'mg_portfolio_deleted_tombstones_v3';

// Tombstones interface
interface DeletedTombstones {
  projects: string[];
  services: string[];
  freeServices?: string[];
  categories: string[];
  skills: string[];
  timeline: string[];
}

function getDeletedTombstones(): DeletedTombstones {
  const defaults: DeletedTombstones = {
    projects: [],
    services: [],
    freeServices: [],
    categories: [],
    skills: [],
    timeline: [],
  };
  const stored = getLocalItem<DeletedTombstones>(LOCAL_DELETED_TOMBSTONES_KEY, defaults);
  return {
    projects: Array.isArray(stored?.projects) ? stored.projects : [],
    services: Array.isArray(stored?.services) ? stored.services : [],
    freeServices: Array.isArray(stored?.freeServices) ? stored.freeServices : [],
    categories: Array.isArray(stored?.categories) ? stored.categories : [],
    skills: Array.isArray(stored?.skills) ? stored.skills : [],
    timeline: Array.isArray(stored?.timeline) ? stored.timeline : [],
  };
}

function addDeletedTombstone(collectionType: keyof DeletedTombstones, id: string): void {
  const current = getDeletedTombstones();
  if (!Array.isArray(current[collectionType])) {
    (current as any)[collectionType] = [];
  }
  const list = current[collectionType] as string[];
  if (!list.includes(id)) {
    list.push(id);
    setLocalItem(LOCAL_DELETED_TOMBSTONES_KEY, current);
    setDoc(doc(db, SETTINGS_COL, 'deleted_tombstones'), current).catch(() => {});
  }
}

function removeDeletedTombstone(collectionType: keyof DeletedTombstones, id: string): void {
  const current = getDeletedTombstones();
  if (!Array.isArray(current[collectionType])) {
    (current as any)[collectionType] = [];
  }
  const list = current[collectionType] as string[];
  if (list.includes(id)) {
    (current as any)[collectionType] = list.filter((item) => item !== id);
    setLocalItem(LOCAL_DELETED_TOMBSTONES_KEY, current);
    setDoc(doc(db, SETTINGS_COL, 'deleted_tombstones'), current).catch(() => {});
  }
}

// Clean initial seed arrays - No dummy/fake records
export const initialSeedSubscribers: UserProfile[] = [];

const initialSeedSubscriptions: ClientSubscription[] = [];

const initialSeedInvoices: Invoice[] = [];

export const initialSeedClientFiles: ClientFile[] = [];

export const initialSeedClientMessages: ClientDirectMessage[] = [];

// Generic localStorage helper
function getLocalItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed !== undefined && parsed !== null) return parsed;
    }
  } catch (e) {
    console.warn(`Could not read ${key} from storage:`, e);
  }
  return fallback;
}

function setLocalItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Could not write ${key} to storage:`, e);
  }
}

// Global active in-memory listeners
const projectListeners = new Set<(projects: Project[]) => void>();
const serviceListeners = new Set<(services: Service[]) => void>();
const freeServiceListeners = new Set<(freeServices: FreeService[]) => void>();
const categoryListeners = new Set<(categories: CategoryItem[]) => void>();
const skillListeners = new Set<(skills: TechItem[]) => void>();
const timelineListeners = new Set<(timeline: TimelineMilestone[]) => void>();
const aboutListeners = new Set<(about: AboutConfig) => void>();
const settingsListeners = new Set<(settings: WebsiteSettings) => void>();
const seoListeners = new Set<(seo: SeoSettings) => void>();
const mediaListeners = new Set<(media: MediaAsset[]) => void>();
const messageListeners = new Set<(messages: ContactMessage[]) => void>();
const subscriberListeners = new Set<(subscribers: UserProfile[]) => void>();
const subscriptionListeners = new Set<(subs: ClientSubscription[]) => void>();
const invoiceListeners = new Set<(invoices: Invoice[]) => void>();
const clientFilesListeners = new Set<(files: ClientFile[]) => void>();
const clientMessagesListeners = new Set<(messages: ClientDirectMessage[]) => void>();
const clientLicensesListeners = new Set<(licenses: ClientLicense[]) => void>();
const appCategoriesListeners = new Set<(categories: AppCategory[]) => void>();
const softwareAppsListeners = new Set<(apps: SoftwareAppItem[]) => void>();

export const cmsService = {
  // ==================== AUTO SEEDING ====================
  async seedInitialDataIfNeeded(): Promise<void> {
    try {
      // Sync tombstones from remote if present
      const tombstonesDoc = await getDoc(doc(db, SETTINGS_COL, 'deleted_tombstones')).catch(() => null);
      if (tombstonesDoc && tombstonesDoc.exists()) {
        const remoteTombstones = tombstonesDoc.data() as DeletedTombstones;
        const localTombstones = getDeletedTombstones();
        const merged: DeletedTombstones = {
          projects: Array.from(new Set([...(localTombstones.projects || []), ...(remoteTombstones.projects || [])])),
          services: Array.from(new Set([...(localTombstones.services || []), ...(remoteTombstones.services || [])])),
          freeServices: Array.from(new Set([...(localTombstones.freeServices || []), ...(remoteTombstones.freeServices || [])])),
          categories: Array.from(new Set([...(localTombstones.categories || []), ...(remoteTombstones.categories || [])])),
          skills: Array.from(new Set([...(localTombstones.skills || []), ...(remoteTombstones.skills || [])])),
          timeline: Array.from(new Set([...(localTombstones.timeline || []), ...(remoteTombstones.timeline || [])])),
        };
        setLocalItem(LOCAL_DELETED_TOMBSTONES_KEY, merged);
      }

      // Check if the database has already completed initial seed
      const seedDoc = await getDoc(doc(db, SETTINGS_COL, 'seed_status')).catch(() => null);
      if (seedDoc && seedDoc.exists() && seedDoc.data()?.seeded) {
        // If free_services is empty and not tombstoned, seed the initial free services
        const tombstones = getDeletedTombstones();
        const freeSnap = await getDocs(collection(db, FREE_SERVICES_COL)).catch(() => null);
        if (freeSnap && freeSnap.empty && (!tombstones.freeServices || tombstones.freeServices.length === 0)) {
          for (const fs of initialFreeServices) {
            if (!tombstones.freeServices?.includes(fs.id)) {
              const clean = sanitizeForFirestore(fs);
              await setDoc(doc(db, FREE_SERVICES_COL, fs.id), clean).catch(() => {});
            }
          }
        }
        return;
      }

      const tombstones = getDeletedTombstones();

      // Check if projects, services, or free_services are already in Firestore
      const [projectsSnap, servicesSnap, freeServicesSnap] = await Promise.all([
        getDocs(collection(db, PROJECTS_COL)).catch(() => null),
        getDocs(collection(db, SERVICES_COL)).catch(() => null),
        getDocs(collection(db, FREE_SERVICES_COL)).catch(() => null),
      ]);

      const alreadyHasData =
        (projectsSnap && !projectsSnap.empty) ||
        (servicesSnap && !servicesSnap.empty) ||
        (freeServicesSnap && !freeServicesSnap.empty);

      if (!alreadyHasData) {
        // One-time seed for brand new database, skipping any deleted items
        for (const p of initialProjects) {
          if (!tombstones.projects.includes(p.id)) {
            await setDoc(doc(db, PROJECTS_COL, p.id), p).catch(() => {});
          }
        }
        for (const s of initialServices) {
          if (!tombstones.services.includes(s.id)) {
            await setDoc(doc(db, SERVICES_COL, s.id), s).catch(() => {});
          }
        }
        for (const fs of initialFreeServices) {
          if (!tombstones.freeServices?.includes(fs.id)) {
            await setDoc(doc(db, FREE_SERVICES_COL, fs.id), fs).catch(() => {});
          }
        }
        for (const c of initialCategories) {
          if (!tombstones.categories.includes(c.id)) {
            await setDoc(doc(db, CATEGORIES_COL, c.id), c).catch(() => {});
          }
        }
        for (const sk of initialSkills) {
          const sId = sk.id || `skill-${sk.name}`;
          if (!tombstones.skills.includes(sId)) {
            await setDoc(doc(db, SKILLS_COL, sId), sk).catch(() => {});
          }
        }
        for (const t of initialTimeline) {
          if (!tombstones.timeline.includes(t.id)) {
            await setDoc(doc(db, TIMELINE_COL, t.id), t).catch(() => {});
          }
        }
        await setDoc(doc(db, SETTINGS_COL, 'website_config'), initialWebsiteSettings).catch(() => {});
        await setDoc(doc(db, ABOUT_COL, 'about_me'), initialAboutConfig).catch(() => {});
        await setDoc(doc(db, SEO_COL, 'seo_config'), initialSeoSettings).catch(() => {});
      }

      // Mark seed complete in Firestore so deleted items will never be recreated
      await setDoc(doc(db, SETTINGS_COL, 'seed_status'), {
        seeded: true,
        seededAt: new Date().toISOString(),
        version: '1.1',
      }).catch(() => {});
    } catch {
      console.warn('CMS auto-seed initialized with local storage fallbacks.');
    }
  },

  async resetToDefaults(): Promise<void> {
    setLocalItem(LOCAL_DELETED_TOMBSTONES_KEY, {
      projects: [],
      services: [],
      freeServices: [],
      categories: [],
      skills: [],
      timeline: [],
    });
    setLocalItem(LOCAL_PROJECTS_KEY, initialProjects);
    setLocalItem(LOCAL_SERVICES_KEY, initialServices);
    setLocalItem(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    setLocalItem(LOCAL_CATEGORIES_KEY, initialCategories);
    setLocalItem(LOCAL_SKILLS_KEY, initialSkills);
    setLocalItem(LOCAL_TIMELINE_KEY, initialTimeline);
    setLocalItem(LOCAL_ABOUT_KEY, initialAboutConfig);
    setLocalItem(LOCAL_SETTINGS_KEY, initialWebsiteSettings);
    setLocalItem(LOCAL_SEO_KEY, initialSeoSettings);

    projectListeners.forEach((fn) => fn(initialProjects));
    serviceListeners.forEach((fn) => fn(initialServices));
    freeServiceListeners.forEach((fn) => fn(initialFreeServices));
    categoryListeners.forEach((fn) => fn(initialCategories));
    skillListeners.forEach((fn) => fn(initialSkills));
    timelineListeners.forEach((fn) => fn(initialTimeline));
    aboutListeners.forEach((fn) => fn(initialAboutConfig));
    settingsListeners.forEach((fn) => fn(initialWebsiteSettings));
    seoListeners.forEach((fn) => fn(initialSeoSettings));

    try {
      await setDoc(doc(db, SETTINGS_COL, 'deleted_tombstones'), {
        projects: [],
        services: [],
        freeServices: [],
        categories: [],
        skills: [],
        timeline: [],
      }).catch(() => {});
      for (const p of initialProjects) await setDoc(doc(db, PROJECTS_COL, p.id), p).catch(() => {});
      for (const s of initialServices) await setDoc(doc(db, SERVICES_COL, s.id), s).catch(() => {});
      for (const fs of initialFreeServices) await setDoc(doc(db, FREE_SERVICES_COL, fs.id), fs).catch(() => {});
      for (const c of initialCategories) await setDoc(doc(db, CATEGORIES_COL, c.id), c).catch(() => {});
      for (const sk of initialSkills) await setDoc(doc(db, SKILLS_COL, sk.id || `skill-${sk.name}`), sk).catch(() => {});
      for (const t of initialTimeline) await setDoc(doc(db, TIMELINE_COL, t.id), t).catch(() => {});
      await setDoc(doc(db, SETTINGS_COL, 'website_config'), initialWebsiteSettings).catch(() => {});
      await setDoc(doc(db, ABOUT_COL, 'about_me'), initialAboutConfig).catch(() => {});
      await setDoc(doc(db, SEO_COL, 'seo_config'), initialSeoSettings).catch(() => {});
    } catch (err) {
      console.warn('Reset sync to cloud completed locally:', err);
    }
  },

  // ==================== PROJECTS ====================
  subscribeProjects(callback: (projects: Project[]) => void): () => void {
    projectListeners.add(callback);
    const sortProjects = (items: Project[]) =>
      [...items].sort((a, b) => {
        const orderDiff = (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999);
        if (orderDiff !== 0) return orderDiff;
        const createdDiff = (a.createdAt || '').localeCompare(b.createdAt || '');
        if (createdDiff !== 0) return createdDiff;
        return a.id.localeCompare(b.id);
      });

    const tombstones = getDeletedTombstones();
    const cached = sortProjects(
      getLocalItem<Project[]>(LOCAL_PROJECTS_KEY, initialProjects).filter(
        (p) => !tombstones.projects.includes(p.id)
      )
    );
    callback(cached);

    try {
      const q = query(collection(db, PROJECTS_COL));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const currentTombstones = getDeletedTombstones();
          const list: Project[] = [];
          snapshot.forEach((d) => {
            if (!currentTombstones.projects.includes(d.id)) {
              const data = d.data() as Partial<Project>;
              list.push({
                id: d.id,
                ...data,
                published: data.published ?? true,
              } as Project);
            }
          });
          const sorted = sortProjects(list);
          setLocalItem(LOCAL_PROJECTS_KEY, sorted);
          callback(sorted);
        },
        (error) => {
          console.warn('Firestore projects snapshot error, using cached data:', error);
        }
      );

      return () => {
        projectListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        projectListeners.delete(callback);
      };
    }
  },

  async getProjects(): Promise<Project[]> {
    const tombstones = getDeletedTombstones();
    return getLocalItem<Project[]>(LOCAL_PROJECTS_KEY, initialProjects)
      .filter((p) => !tombstones.projects.includes(p.id))
      .sort((a, b) => {
        const orderDiff = (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999);
        if (orderDiff !== 0) return orderDiff;
        const createdDiff = (a.createdAt || '').localeCompare(b.createdAt || '');
        if (createdDiff !== 0) return createdDiff;
        return a.id.localeCompare(b.id);
      });
  },

  async saveProject(project: Project): Promise<void> {
    const docId = project.id || `proj-${Date.now()}`;
    removeDeletedTombstone('projects', docId);

    const existingList = await this.getProjects();
    const existingItem = existingList.find((p) => p.id === docId);
    const maxOrder = existingList.reduce((max, p) => Math.max(max, p.sortOrder ?? 0), 0);

    const payload: Project = {
      ...project,
      id: docId,
      sortOrder:
        typeof project.sortOrder === 'number' && !Number.isNaN(project.sortOrder)
          ? project.sortOrder
          : existingItem?.sortOrder ?? maxOrder + 1,
      updatedAt: new Date().toISOString(),
      createdAt: project.createdAt || existingItem?.createdAt || new Date().toISOString(),
    };

    const current = existingList.filter((p) => p.id !== docId);
    const updatedList = [...current, payload].sort((a, b) => {
      const orderDiff = (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999);
      if (orderDiff !== 0) return orderDiff;
      const createdDiff = (a.createdAt || '').localeCompare(b.createdAt || '');
      if (createdDiff !== 0) return createdDiff;
      return a.id.localeCompare(b.id);
    });
    setLocalItem(LOCAL_PROJECTS_KEY, updatedList);
    projectListeners.forEach((fn) => fn(updatedList));

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, PROJECTS_COL, docId), cleanPayload);
    } catch (e) {
      console.warn('Firestore saveProject persisted in local storage:', e);
    }
  },

  async reorderProjects(orderedIds: string[]): Promise<void> {
    const current = await this.getProjects();
    const now = new Date().toISOString();
    const orderMap = new Map<string, number>();

    orderedIds.forEach((id, idx) => {
      orderMap.set(id, idx + 1);
    });

    let nextOrder = orderedIds.length + 1;
    const updatedList = current.map((proj) => {
      const assigned = orderMap.get(proj.id);
      const sortOrder = assigned ?? nextOrder++;
      return {
        ...proj,
        sortOrder,
        updatedAt: now,
      };
    });

    updatedList.sort((a, b) => (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999));
    setLocalItem(LOCAL_PROJECTS_KEY, updatedList);
    projectListeners.forEach((fn) => fn(updatedList));

    try {
      const batch = writeBatch(db);
      for (const proj of updatedList) {
        const ref = doc(db, PROJECTS_COL, proj.id);
        batch.set(ref, sanitizeForFirestore(proj), { merge: true });
      }
      await batch.commit();
    } catch (e) {
      console.warn('Firestore batch reorderProjects fallback:', e);
      // Fallback per-document update if batch fails
      for (const proj of updatedList) {
        try {
          await setDoc(doc(db, PROJECTS_COL, proj.id), sanitizeForFirestore(proj), { merge: true });
        } catch {
          // ignore individual failure
        }
      }
    }
  },

  async deleteProject(id: string): Promise<void> {
    addDeletedTombstone('projects', id);

    const current = getLocalItem<Project[]>(LOCAL_PROJECTS_KEY, initialProjects);
    const updatedList = current.filter((p) => p.id !== id);
    setLocalItem(LOCAL_PROJECTS_KEY, updatedList);
    projectListeners.forEach((fn) => fn(updatedList));

    try {
      await deleteDoc(doc(db, PROJECTS_COL, id));
    } catch (e) {
      console.warn('Firestore deleteProject error:', e);
    }
  },

  async toggleProjectPublished(id: string, published: boolean): Promise<void> {
    const current = getLocalItem<Project[]>(LOCAL_PROJECTS_KEY, initialProjects);
    const updatedList = current.map((p) =>
      p.id === id ? { ...p, published, updatedAt: new Date().toISOString() } : p
    );
    setLocalItem(LOCAL_PROJECTS_KEY, updatedList);
    projectListeners.forEach((fn) => fn(updatedList));

    try {
      await setDoc(
        doc(db, PROJECTS_COL, id),
        { published, updatedAt: new Date().toISOString() },
        { merge: true }
      );
    } catch (e) {
      console.warn('Firestore toggleProjectPublished warning:', e);
    }
  },

  async toggleProjectFeatured(id: string, featured: boolean): Promise<void> {
    const current = getLocalItem<Project[]>(LOCAL_PROJECTS_KEY, initialProjects);
    const updatedList = current.map((p) =>
      p.id === id ? { ...p, featured, updatedAt: new Date().toISOString() } : p
    );
    setLocalItem(LOCAL_PROJECTS_KEY, updatedList);
    projectListeners.forEach((fn) => fn(updatedList));

    try {
      await setDoc(
        doc(db, PROJECTS_COL, id),
        { featured, updatedAt: new Date().toISOString() },
        { merge: true }
      );
    } catch (e) {
      console.warn('Firestore toggleProjectFeatured warning:', e);
    }
  },

  // ==================== CATEGORIES ====================
  subscribeCategories(callback: (categories: CategoryItem[]) => void): () => void {
    categoryListeners.add(callback);
    const tombstones = getDeletedTombstones();
    const cached = getLocalItem<CategoryItem[]>(LOCAL_CATEGORIES_KEY, initialCategories).filter(
      (c) => !tombstones.categories.includes(c.id)
    );
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, CATEGORIES_COL),
        (snapshot) => {
          const currentTombstones = getDeletedTombstones();
          const list: CategoryItem[] = [];
          snapshot.forEach((d) => {
            if (!currentTombstones.categories.includes(d.id)) {
              list.push({ id: d.id, ...(d.data() as any) });
            }
          });
          list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setLocalItem(LOCAL_CATEGORIES_KEY, list);
          callback(list);
        },
        () => {}
      );
      return () => {
        categoryListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        categoryListeners.delete(callback);
      };
    }
  },

  async saveCategory(cat: CategoryItem): Promise<void> {
    const docId = cat.id || `cat-${Date.now()}`;
    removeDeletedTombstone('categories', docId);
    const payload = { ...cat, id: docId };

    const current = getLocalItem<CategoryItem[]>(LOCAL_CATEGORIES_KEY, initialCategories);
    const existingIndex = current.findIndex((c) => c.id === docId);
    let updatedList: CategoryItem[];
    if (existingIndex >= 0) {
      updatedList = [...current];
      updatedList[existingIndex] = payload;
    } else {
      updatedList = [...current, payload];
    }
    setLocalItem(LOCAL_CATEGORIES_KEY, updatedList);
    categoryListeners.forEach((fn) => fn(updatedList));

    try {
      await setDoc(doc(db, CATEGORIES_COL, docId), payload);
    } catch (e) {
      console.warn('Firestore saveCategory persisted locally:', e);
    }
  },

  async deleteCategory(id: string): Promise<void> {
    addDeletedTombstone('categories', id);
    const current = getLocalItem<CategoryItem[]>(LOCAL_CATEGORIES_KEY, initialCategories);
    const updatedList = current.filter((c) => c.id !== id);
    setLocalItem(LOCAL_CATEGORIES_KEY, updatedList);
    categoryListeners.forEach((fn) => fn(updatedList));

    try {
      await deleteDoc(doc(db, CATEGORIES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteCategory error:', e);
    }
  },

  // ==================== SERVICES ====================
  subscribeServices(callback: (services: Service[]) => void): () => void {
    serviceListeners.add(callback);
    const tombstones = getDeletedTombstones();
    const cached = getLocalItem<Service[]>(LOCAL_SERVICES_KEY, initialServices).filter(
      (s) => !tombstones.services.includes(s.id)
    );
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, SERVICES_COL),
        (snapshot) => {
          const currentTombstones = getDeletedTombstones();
          const list: Service[] = [];
          snapshot.forEach((d) => {
            if (!currentTombstones.services.includes(d.id)) {
              list.push({ id: d.id, ...(d.data() as any) });
            }
          });
          list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setLocalItem(LOCAL_SERVICES_KEY, list);
          callback(list);
        },
        () => {}
      );

      return () => {
        serviceListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        serviceListeners.delete(callback);
      };
    }
  },

  async saveService(service: Service): Promise<void> {
    const docId = service.id || `srv-${Date.now()}`;
    removeDeletedTombstone('services', docId);

    const payload: Service = {
      ...service,
      id: docId,
      updatedAt: new Date().toISOString(),
      createdAt: service.createdAt || new Date().toISOString(),
    };

    const current = getLocalItem<Service[]>(LOCAL_SERVICES_KEY, initialServices);
    const existingIndex = current.findIndex((s) => s.id === docId);
    let updatedList: Service[];
    if (existingIndex >= 0) {
      updatedList = [...current];
      updatedList[existingIndex] = payload;
    } else {
      updatedList = [payload, ...current];
    }
    setLocalItem(LOCAL_SERVICES_KEY, updatedList);
    serviceListeners.forEach((fn) => fn(updatedList));

    try {
      await setDoc(doc(db, SERVICES_COL, docId), payload);
    } catch (e) {
      console.warn('Firestore saveService persisted locally:', e);
    }
  },

  async deleteService(id: string): Promise<void> {
    addDeletedTombstone('services', id);

    const current = getLocalItem<Service[]>(LOCAL_SERVICES_KEY, initialServices);
    const updatedList = current.filter((s) => s.id !== id);
    setLocalItem(LOCAL_SERVICES_KEY, updatedList);
    serviceListeners.forEach((fn) => fn(updatedList));

    try {
      await deleteDoc(doc(db, SERVICES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteService error:', e);
    }
  },

  // ==================== FREE SERVICES ====================
  subscribeFreeServices(callback: (freeServices: FreeService[]) => void): () => void {
    freeServiceListeners.add(callback);
    const tombstones = getDeletedTombstones();
    const cached = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices).filter(
      (fs) => !tombstones.freeServices?.includes(fs.id)
    );
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, FREE_SERVICES_COL),
        (snapshot) => {
          const currentTombstones = getDeletedTombstones();
          const serverList: FreeService[] = [];
          snapshot.forEach((d) => {
            if (!currentTombstones.freeServices?.includes(d.id)) {
              serverList.push({ id: d.id, ...(d.data() as any) });
            }
          });

          // Merge: Preserve any locally created services that haven't synced to Firestore yet
          const localCache = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
          const map = new Map<string, FreeService>();
          serverList.forEach((s) => map.set(s.id, s));

          localCache.forEach((localItem) => {
            if (!map.has(localItem.id) && !currentTombstones.freeServices?.includes(localItem.id)) {
              map.set(localItem.id, localItem);
              // Auto-sync unsynced local item to Firestore with sanitized payload
              const cleanPayload = sanitizeForFirestore(localItem);
              setDoc(doc(db, FREE_SERVICES_COL, localItem.id), cleanPayload).catch(() => {});
            }
          });

          const list = Array.from(map.values());
          list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setLocalItem(LOCAL_FREE_SERVICES_KEY, list);
          callback(list);
        },
        (error) => {
          console.warn('Firestore onSnapshot free_services error, using local cache:', error);
          const fallback = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices).filter(
            (fs) => !getDeletedTombstones().freeServices?.includes(fs.id)
          );
          callback(fallback);
        }
      );

      return () => {
        freeServiceListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        freeServiceListeners.delete(callback);
      };
    }
  },

  async getFreeServices(): Promise<FreeService[]> {
    const tombstones = getDeletedTombstones();
    try {
      const snap = await getDocs(collection(db, FREE_SERVICES_COL));
      const serverList: FreeService[] = [];
      snap.forEach((d) => {
        if (!tombstones.freeServices?.includes(d.id)) {
          serverList.push({ id: d.id, ...(d.data() as any) });
        }
      });

      const localCache = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
      const map = new Map<string, FreeService>();
      serverList.forEach((s) => map.set(s.id, s));
      localCache.forEach((localItem) => {
        if (!map.has(localItem.id) && !tombstones.freeServices?.includes(localItem.id)) {
          map.set(localItem.id, localItem);
        }
      });

      const list = Array.from(map.values());
      list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      setLocalItem(LOCAL_FREE_SERVICES_KEY, list);
      return list;
    } catch (e) {
      console.warn('getFreeServices fallback to local cache:', e);
    }
    return getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices).filter(
      (fs) => !tombstones.freeServices?.includes(fs.id)
    );
  },

  async saveFreeService(freeService: FreeService): Promise<void> {
    const docId = freeService.id || `free-srv-${Date.now()}`;
    removeDeletedTombstone('freeServices' as any, docId);

    const payload: FreeService = {
      ...freeService,
      id: docId,
      status: freeService.status || 'active',
      pricingType: freeService.pricingType || '100_free',
      published: freeService.published ?? true,
      features: {
        ar: freeService.features?.ar || [],
        en: freeService.features?.en || [],
      },
      updatedAt: new Date().toISOString(),
      createdAt: freeService.createdAt || new Date().toISOString(),
    };

    const current = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    const existingIndex = current.findIndex((s) => s.id === docId);
    let updatedList: FreeService[];
    if (existingIndex >= 0) {
      updatedList = [...current];
      updatedList[existingIndex] = payload;
    } else {
      updatedList = [payload, ...current];
    }
    setLocalItem(LOCAL_FREE_SERVICES_KEY, updatedList);
    freeServiceListeners.forEach((fn) => fn(updatedList));

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, FREE_SERVICES_COL, docId), cleanPayload);
    } catch (e) {
      console.warn('Firestore saveFreeService persisted locally:', e);
    }
  },

  async deleteFreeService(id: string): Promise<void> {
    addDeletedTombstone('freeServices' as any, id);

    const current = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    const updatedList = current.filter((s) => s.id !== id);
    setLocalItem(LOCAL_FREE_SERVICES_KEY, updatedList);
    freeServiceListeners.forEach((fn) => fn(updatedList));

    try {
      await deleteDoc(doc(db, FREE_SERVICES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteFreeService error:', e);
    }
  },

  async toggleFreeServiceStatus(id: string, status: FreeServiceStatus): Promise<void> {
    const current = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    const target = current.find((s) => s.id === id);
    if (!target) return;

    const updated: FreeService = {
      ...target,
      status,
      updatedAt: new Date().toISOString(),
    };
    await this.saveFreeService(updated);
  },

  async toggleFreeServicePublished(id: string, published: boolean): Promise<void> {
    const current = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    const target = current.find((s) => s.id === id);
    if (!target) return;

    const updated: FreeService = {
      ...target,
      published,
      updatedAt: new Date().toISOString(),
    };
    await this.saveFreeService(updated);
  },

  async toggleFreeServiceFeatured(id: string, featured: boolean): Promise<void> {
    const current = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    const target = current.find((s) => s.id === id);
    if (!target) return;

    const updated: FreeService = {
      ...target,
      featured,
      updatedAt: new Date().toISOString(),
    };
    await this.saveFreeService(updated);
  },

  async reorderFreeServices(orderedIds: string[]): Promise<void> {
    const current = getLocalItem<FreeService[]>(LOCAL_FREE_SERVICES_KEY, initialFreeServices);
    const updatedList = current.map((fs) => {
      const idx = orderedIds.indexOf(fs.id);
      if (idx !== -1) {
        return { ...fs, sortOrder: idx + 1, updatedAt: new Date().toISOString() };
      }
      return fs;
    });
    updatedList.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    setLocalItem(LOCAL_FREE_SERVICES_KEY, updatedList);
    freeServiceListeners.forEach((fn) => fn(updatedList));

    try {
      for (const fs of updatedList) {
        const cleanPayload = sanitizeForFirestore(fs);
        await setDoc(doc(db, FREE_SERVICES_COL, fs.id), cleanPayload).catch(() => {});
      }
    } catch (e) {
      console.warn('reorderFreeServices error:', e);
    }
  },

  // ==================== SKILLS ====================
  subscribeSkills(callback: (skills: TechItem[]) => void): () => void {
    skillListeners.add(callback);
    const tombstones = getDeletedTombstones();
    const cached = getLocalItem<TechItem[]>(LOCAL_SKILLS_KEY, initialSkills).filter(
      (sk) => !tombstones.skills.includes(sk.id || `skill-${sk.name}`)
    );
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, SKILLS_COL),
        (snapshot) => {
          const currentTombstones = getDeletedTombstones();
          const list: TechItem[] = [];
          snapshot.forEach((d) => {
            if (!currentTombstones.skills.includes(d.id)) {
              list.push({ id: d.id, ...(d.data() as any) });
            }
          });
          list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setLocalItem(LOCAL_SKILLS_KEY, list);
          callback(list);
        },
        () => {}
      );
      return () => {
        skillListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        skillListeners.delete(callback);
      };
    }
  },

  async saveSkill(skill: TechItem): Promise<void> {
    const docId = skill.id || `skill-${Date.now()}`;
    removeDeletedTombstone('skills', docId);
    const payload = { ...skill, id: docId };

    const current = getLocalItem<TechItem[]>(LOCAL_SKILLS_KEY, initialSkills);
    const existingIndex = current.findIndex((s) => s.id === docId);
    let updatedList: TechItem[];
    if (existingIndex >= 0) {
      updatedList = [...current];
      updatedList[existingIndex] = payload;
    } else {
      updatedList = [...current, payload];
    }
    setLocalItem(LOCAL_SKILLS_KEY, updatedList);
    skillListeners.forEach((fn) => fn(updatedList));

    try {
      await setDoc(doc(db, SKILLS_COL, docId), payload);
    } catch (e) {
      console.warn('Firestore saveSkill persisted locally:', e);
    }
  },

  async deleteSkill(id: string): Promise<void> {
    addDeletedTombstone('skills', id);
    const current = getLocalItem<TechItem[]>(LOCAL_SKILLS_KEY, initialSkills);
    const updatedList = current.filter((s) => s.id !== id);
    setLocalItem(LOCAL_SKILLS_KEY, updatedList);
    skillListeners.forEach((fn) => fn(updatedList));

    try {
      await deleteDoc(doc(db, SKILLS_COL, id));
    } catch (e) {
      console.warn('Firestore deleteSkill error:', e);
    }
  },

  // ==================== TIMELINE ====================
  subscribeTimeline(callback: (milestones: TimelineMilestone[]) => void): () => void {
    timelineListeners.add(callback);
    const tombstones = getDeletedTombstones();
    const cached = getLocalItem<TimelineMilestone[]>(LOCAL_TIMELINE_KEY, initialTimeline).filter(
      (t) => !tombstones.timeline.includes(t.id)
    );
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, TIMELINE_COL),
        (snapshot) => {
          const currentTombstones = getDeletedTombstones();
          const list: TimelineMilestone[] = [];
          snapshot.forEach((d) => {
            if (!currentTombstones.timeline.includes(d.id)) {
              list.push({ id: d.id, ...(d.data() as any) });
            }
          });
          list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          setLocalItem(LOCAL_TIMELINE_KEY, list);
          callback(list);
        },
        () => {}
      );
      return () => {
        timelineListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        timelineListeners.delete(callback);
      };
    }
  },

  async saveTimelineMilestone(milestone: TimelineMilestone): Promise<void> {
    const docId = milestone.id || `era-${Date.now()}`;
    removeDeletedTombstone('timeline', docId);
    const payload = { ...milestone, id: docId };

    const current = getLocalItem<TimelineMilestone[]>(LOCAL_TIMELINE_KEY, initialTimeline);
    const existingIndex = current.findIndex((m) => m.id === docId);
    let updatedList: TimelineMilestone[];
    if (existingIndex >= 0) {
      updatedList = [...current];
      updatedList[existingIndex] = payload;
    } else {
      updatedList = [...current, payload];
    }
    setLocalItem(LOCAL_TIMELINE_KEY, updatedList);
    timelineListeners.forEach((fn) => fn(updatedList));

    try {
      await setDoc(doc(db, TIMELINE_COL, docId), payload);
    } catch (e) {
      console.warn('Firestore saveTimelineMilestone persisted locally:', e);
    }
  },

  async deleteTimelineMilestone(id: string): Promise<void> {
    addDeletedTombstone('timeline', id);
    const current = getLocalItem<TimelineMilestone[]>(LOCAL_TIMELINE_KEY, initialTimeline);
    const updatedList = current.filter((m) => m.id !== id);
    setLocalItem(LOCAL_TIMELINE_KEY, updatedList);
    timelineListeners.forEach((fn) => fn(updatedList));

    try {
      await deleteDoc(doc(db, TIMELINE_COL, id));
    } catch (e) {
      console.warn('Firestore deleteTimelineMilestone error:', e);
    }
  },

  // ==================== ABOUT CONFIG ====================
  subscribeAbout(callback: (about: AboutConfig) => void): () => void {
    aboutListeners.add(callback);
    const cached = getLocalItem<AboutConfig>(LOCAL_ABOUT_KEY, initialAboutConfig);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        doc(db, ABOUT_COL, 'about_me'),
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as AboutConfig;
            setLocalItem(LOCAL_ABOUT_KEY, data);
            callback(data);
          }
        },
        () => {}
      );
      return () => {
        aboutListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        aboutListeners.delete(callback);
      };
    }
  },

  async saveAbout(about: AboutConfig): Promise<void> {
    setLocalItem(LOCAL_ABOUT_KEY, about);
    aboutListeners.forEach((fn) => fn(about));

    try {
      await setDoc(doc(db, ABOUT_COL, 'about_me'), about);
    } catch (e) {
      console.warn('Firestore saveAbout persisted locally:', e);
    }
  },

  // ==================== WEBSITE SETTINGS ====================
  subscribeSettings(callback: (settings: WebsiteSettings) => void): () => void {
    settingsListeners.add(callback);
    const cached = getLocalItem<WebsiteSettings>(LOCAL_SETTINGS_KEY, initialWebsiteSettings);
    const mergedCached: WebsiteSettings = {
      ...initialWebsiteSettings,
      ...cached,
      maintenance: {
        ...(initialWebsiteSettings.maintenance || {
          enabled: false,
          title: { ar: 'الموقع تحت الصيانة والتحديث الدوري', en: 'System Maintenance & Upgrades in Progress' },
          message: { ar: 'نقوم حالياً بإجراء تحديثات دورية لتحسين تجربة الاستخدام واستقرار الخوادم. سنعود قريباً.', en: 'We are performing routine maintenance and system upgrades. We will be back online shortly.' },
          allowAdminLogin: true,
          showSocialLinks: true,
        }),
        ...(cached?.maintenance || {}),
        enabled: cached?.maintenance?.enabled !== undefined ? cached.maintenance.enabled : (cached?.maintenanceMode ?? false),
      },
      contentProtection: {
        ...initialWebsiteSettings.contentProtection,
        ...(cached?.contentProtection || {}),
      },
      newsTicker: {
        ...initialWebsiteSettings.newsTicker,
        ...(cached?.newsTicker || {}),
        items:
          cached?.newsTicker?.items && cached.newsTicker.items.length > 0
            ? cached.newsTicker.items
            : initialWebsiteSettings.newsTicker?.items || [],
      },
    };
    callback(mergedCached);

    try {
      const unsubscribe = onSnapshot(
        doc(db, SETTINGS_COL, 'website_config'),
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as WebsiteSettings;
            const mergedData: WebsiteSettings = {
              ...initialWebsiteSettings,
              ...data,
              maintenance: {
                ...(initialWebsiteSettings.maintenance || {
                  enabled: false,
                  title: { ar: 'الموقع تحت الصيانة والتحديث الدوري', en: 'System Maintenance & Upgrades in Progress' },
                  message: { ar: 'نقوم حالياً بإجراء تحديثات دورية لتحسين تجربة الاستخدام واستقرار الخوادم. سنعود قريباً.', en: 'We are performing routine maintenance and system upgrades. We will be back online shortly.' },
                  allowAdminLogin: true,
                  showSocialLinks: true,
                }),
                ...(data?.maintenance || {}),
                enabled: data?.maintenance?.enabled !== undefined ? data.maintenance.enabled : (data?.maintenanceMode ?? false),
              },
              contentProtection: {
                ...initialWebsiteSettings.contentProtection,
                ...(data?.contentProtection || {}),
              },
              newsTicker: {
                ...initialWebsiteSettings.newsTicker,
                ...(data?.newsTicker || {}),
                items:
                  data?.newsTicker?.items && data.newsTicker.items.length > 0
                    ? data.newsTicker.items
                    : initialWebsiteSettings.newsTicker?.items || [],
              },
            };
            setLocalItem(LOCAL_SETTINGS_KEY, mergedData);
            callback(mergedData);
          }
        },
        () => {}
      );
      return () => {
        settingsListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        settingsListeners.delete(callback);
      };
    }
  },

  async saveSettings(settings: WebsiteSettings): Promise<void> {
    setLocalItem(LOCAL_SETTINGS_KEY, settings);
    settingsListeners.forEach((fn) => fn(settings));

    try {
      await setDoc(doc(db, SETTINGS_COL, 'website_config'), settings);
    } catch (e) {
      console.warn('Firestore saveSettings persisted locally:', e);
    }
  },

  // ==================== SEO SETTINGS ====================
  subscribeSeo(callback: (seo: SeoSettings) => void): () => void {
    seoListeners.add(callback);
    const cached = getLocalItem<SeoSettings>(LOCAL_SEO_KEY, initialSeoSettings);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        doc(db, SEO_COL, 'seo_config'),
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as SeoSettings;
            setLocalItem(LOCAL_SEO_KEY, data);
            callback(data);
          }
        },
        () => {}
      );
      return () => {
        seoListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        seoListeners.delete(callback);
      };
    }
  },

  async saveSeo(seo: SeoSettings): Promise<void> {
    setLocalItem(LOCAL_SEO_KEY, seo);
    seoListeners.forEach((fn) => fn(seo));

    try {
      await setDoc(doc(db, SEO_COL, 'seo_config'), seo);
    } catch (e) {
      console.warn('Firestore saveSeo persisted locally:', e);
    }
  },

  // ==================== MESSAGES / CONTACT ====================
  async submitContactMessage(msg: {
    name: string;
    email: string;
    phone: string;
    projectType: string;
    message: string;
    serviceId?: string;
    serviceTitle?: string;
    domain?: string;
  }): Promise<string> {
    const docId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const payload: ContactMessage = {
      id: docId,
      name: msg.name,
      email: msg.email,
      phone: msg.phone,
      projectType: msg.projectType,
      message: msg.message,
      ...(msg.serviceId ? { serviceId: msg.serviceId } : {}),
      ...(msg.serviceTitle ? { serviceTitle: msg.serviceTitle } : {}),
      ...(msg.domain ? { domain: msg.domain.trim() } : {}),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    const current = getLocalItem<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    const updated = [payload, ...current.filter((m) => m.id !== docId)];
    setLocalItem(LOCAL_MESSAGES_KEY, updated);
    messageListeners.forEach((fn) => fn(updated));

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, MESSAGES_COL, docId), cleanPayload);
    } catch (e) {
      console.warn('Firestore submitContactMessage stored locally:', e);
    }
    return docId;
  },

  subscribeMessages(callback: (messages: ContactMessage[]) => void): () => void {
    messageListeners.add(callback);
    const cached = getLocalItem<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, MESSAGES_COL),
        (snapshot) => {
          const list: ContactMessage[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as any;
            list.push({
              ...data,
              id: d.id, // Always use the Firestore document ID as the authoritative id
            });
          });
          list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          setLocalItem(LOCAL_MESSAGES_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeMessages snapshot error:', err);
        }
      );
      return () => {
        messageListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        messageListeners.delete(callback);
      };
    }
  },

  async updateMessageStatus(id: string, status: ContactMessage['status']): Promise<void> {
    const current = getLocalItem<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    const updated = current.map((m) => (m.id === id ? { ...m, status } : m));
    setLocalItem(LOCAL_MESSAGES_KEY, updated);
    messageListeners.forEach((fn) => fn(updated));

    try {
      await updateDoc(doc(db, MESSAGES_COL, id), { status });
    } catch (e) {
      // Fallback query by inner id field in case document had an auto-generated id
      try {
        const q = query(collection(db, MESSAGES_COL), where('id', '==', id));
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          await updateDoc(d.ref, { status });
        }
      } catch (err) {
        console.warn('Firestore updateMessageStatus:', err);
      }
    }
  },

  async deleteMessage(id: string): Promise<void> {
    const current = getLocalItem<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
    const updated = current.filter((m) => m.id !== id);
    setLocalItem(LOCAL_MESSAGES_KEY, updated);
    messageListeners.forEach((fn) => fn(updated));

    try {
      // 1. Delete document by id
      await deleteDoc(doc(db, MESSAGES_COL, id));

      // 2. Also clean up any legacy documents where data.id was equal to id
      const q = query(collection(db, MESSAGES_COL), where('id', '==', id));
      const snap = await getDocs(q).catch(() => null);
      if (snap && !snap.empty) {
        for (const d of snap.docs) {
          if (d.id !== id) {
            await deleteDoc(d.ref).catch(() => {});
          }
        }
      }
    } catch (e) {
      console.warn('Firestore deleteMessage error:', e);
    }
  },

  // ==================== MEDIA ASSETS ====================
  subscribeMedia(callback: (media: MediaAsset[]) => void): () => void {
    mediaListeners.add(callback);
    const cached = getLocalItem<MediaAsset[]>(LOCAL_MEDIA_KEY, []);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, MEDIA_COL),
        (snapshot) => {
          const list: MediaAsset[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as any;
            list.push({
              ...data,
              id: d.id, // Guarantee authoritative Firestore doc id
            });
          });
          list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          setLocalItem(LOCAL_MEDIA_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeMedia snapshot error:', err);
        }
      );
      return () => {
        mediaListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        mediaListeners.delete(callback);
      };
    }
  },

  async saveMediaAsset(asset: Omit<MediaAsset, 'id'>): Promise<string> {
    const docId = `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const payload: MediaAsset = {
      id: docId,
      ...asset,
      createdAt: new Date().toISOString(),
    };

    const current = getLocalItem<MediaAsset[]>(LOCAL_MEDIA_KEY, []);
    const updated = [payload, ...current.filter((m) => m.id !== docId)];
    setLocalItem(LOCAL_MEDIA_KEY, updated);
    mediaListeners.forEach((fn) => fn(updated));

    try {
      await setDoc(doc(db, MEDIA_COL, docId), payload);
    } catch (e) {
      console.warn('Firestore saveMediaAsset stored locally:', e);
    }
    return docId;
  },

  async deleteMediaAsset(id: string): Promise<void> {
    const current = getLocalItem<MediaAsset[]>(LOCAL_MEDIA_KEY, []);
    const updated = current.filter((m) => m.id !== id);
    setLocalItem(LOCAL_MEDIA_KEY, updated);
    mediaListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, MEDIA_COL, id));
      const q = query(collection(db, MEDIA_COL), where('id', '==', id));
      const snap = await getDocs(q).catch(() => null);
      if (snap && !snap.empty) {
        for (const d of snap.docs) {
          if (d.id !== id) {
            await deleteDoc(d.ref).catch(() => {});
          }
        }
      }
    } catch (e) {
      console.warn('Firestore deleteMediaAsset:', e);
    }
  },

  // ==================== SUBSCRIBERS / CLIENTS ====================
  subscribeSubscribers(callback: (subscribers: UserProfile[]) => void): () => void {
    subscriberListeners.add(callback);
    const cached = getLocalItem<UserProfile[]>(LOCAL_SUBSCRIBERS_KEY, initialSeedSubscribers);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, USERS_COL),
        (snapshot) => {
          const list: UserProfile[] = [];
          snapshot.forEach((d) => list.push({ ...(d.data() as UserProfile), uid: d.id }));
          setLocalItem(LOCAL_SUBSCRIBERS_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeSubscribers error:', err);
        }
      );
      return () => {
        subscriberListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        subscriberListeners.delete(callback);
      };
    }
  },

  async saveSubscriber(subscriber: UserProfile): Promise<void> {
    const current = getLocalItem<UserProfile[]>(LOCAL_SUBSCRIBERS_KEY, initialSeedSubscribers);
    const index = current.findIndex((u) => u.uid === subscriber.uid || u.email.toLowerCase() === subscriber.email.toLowerCase());
    let updated: UserProfile[];
    if (index >= 0) {
      updated = [...current];
      updated[index] = { ...current[index], ...subscriber, updatedAt: new Date().toISOString() };
    } else {
      updated = [subscriber, ...current];
    }
    setLocalItem(LOCAL_SUBSCRIBERS_KEY, updated);
    subscriberListeners.forEach((fn) => fn(updated));

    try {
      await setDoc(doc(db, USERS_COL, subscriber.uid), subscriber, { merge: true });
    } catch (e) {
      console.warn('Firestore saveSubscriber:', e);
    }
  },

  async updateSubscriber(uid: string, data: Partial<UserProfile>): Promise<void> {
    const current = getLocalItem<UserProfile[]>(LOCAL_SUBSCRIBERS_KEY, initialSeedSubscribers);
    const updated = current.map((u) => (u.uid === uid ? { ...u, ...data, updatedAt: new Date().toISOString() } : u));
    setLocalItem(LOCAL_SUBSCRIBERS_KEY, updated);
    subscriberListeners.forEach((fn) => fn(updated));

    try {
      await updateDoc(doc(db, USERS_COL, uid), { ...data, updatedAt: new Date().toISOString() } as any);
    } catch (e) {
      console.warn('Firestore updateSubscriber:', e);
    }
  },

  async deleteSubscriber(uid: string): Promise<void> {
    const current = getLocalItem<UserProfile[]>(LOCAL_SUBSCRIBERS_KEY, initialSeedSubscribers);
    const updated = current.filter((u) => u.uid !== uid);
    setLocalItem(LOCAL_SUBSCRIBERS_KEY, updated);
    subscriberListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, USERS_COL, uid));
    } catch (e) {
      console.warn('Firestore deleteSubscriber:', e);
    }
  },

  // ==================== SUBSCRIPTIONS ====================
  subscribeSubscriptions(callback: (subs: ClientSubscription[]) => void): () => void {
    subscriptionListeners.add(callback);
    const cached = getLocalItem<ClientSubscription[]>(LOCAL_SUBSCRIPTIONS_KEY, initialSeedSubscriptions);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, SUBSCRIPTIONS_COL),
        (snapshot) => {
          const list: ClientSubscription[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
          list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          setLocalItem(LOCAL_SUBSCRIPTIONS_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeSubscriptions error:', err);
        }
      );
      return () => {
        subscriptionListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        subscriptionListeners.delete(callback);
      };
    }
  },

  async createSubscription(sub: Omit<ClientSubscription, 'id'>): Promise<string> {
    const current = getLocalItem<ClientSubscription[]>(LOCAL_SUBSCRIPTIONS_KEY, initialSeedSubscriptions);

    // Anti-duplicate protection: check if identical subscription was submitted within the last 5 seconds
    const recentDuplicate = current.find((existing) => {
      if (existing.serviceId !== sub.serviceId) return false;
      const sameEmail = existing.userEmail?.trim().toLowerCase() === sub.userEmail?.trim().toLowerCase();
      const sameCycle = (existing.planType || existing.cycle) === (sub.planType || sub.cycle);
      if (!sameEmail || !sameCycle) return false;
      const createdTime = new Date(existing.createdAt).getTime();
      return (Date.now() - createdTime) < 5000;
    });

    if (recentDuplicate) {
      console.warn('Prevented duplicate subscription within cooldown period:', recentDuplicate.id);
      return recentDuplicate.id;
    }

    const id = `sub-${Date.now()}`;
    const cleanCurrency = sub.currency && sub.currency !== 'USD' && sub.currency !== '$' ? sub.currency : 'EGP';
    const cleanPrice = typeof sub.price === 'number' && !isNaN(sub.price) ? sub.price : Number(sub.price || 0);

    const payload: ClientSubscription = {
      ...sub,
      id,
      price: cleanPrice,
      currency: cleanCurrency,
      ...(sub.domain ? { domain: sub.domain.trim() } : {}),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [payload, ...current];
    setLocalItem(LOCAL_SUBSCRIPTIONS_KEY, updated);
    subscriptionListeners.forEach((fn) => fn(updated));

    // Also auto-upsert subscriber record in subscribers/users collection
    try {
      const subUserUid = sub.userId && sub.userId !== 'guest' ? sub.userId : `user-${sub.userEmail.replace(/[^a-zA-Z0-9]/g, '')}`;
      const subscriberProfile: UserProfile = {
        uid: subUserUid,
        email: sub.userEmail,
        name: sub.userName || sub.userEmail.split('@')[0],
        phone: sub.userPhone || '',
        company: sub.companyName || '',
        role: 'subscriber',
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await this.saveSubscriber(subscriberProfile);
    } catch (e) {
      console.warn('Auto subscriber creation during subscription:', e);
    }

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, SUBSCRIPTIONS_COL, id), cleanPayload);
    } catch (e) {
      console.warn('Firestore createSubscription:', e);
    }
    return id;
  },

  async updateSubscription(id: string, data: Partial<ClientSubscription>): Promise<void> {
    const current = getLocalItem<ClientSubscription[]>(LOCAL_SUBSCRIPTIONS_KEY, initialSeedSubscriptions);
    const updated = current.map((s) => (s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s));
    setLocalItem(LOCAL_SUBSCRIPTIONS_KEY, updated);
    subscriptionListeners.forEach((fn) => fn(updated));

    try {
      const cleanData = sanitizeForFirestore({ ...data, updatedAt: new Date().toISOString() });
      await updateDoc(doc(db, SUBSCRIPTIONS_COL, id), cleanData as any);
    } catch (e) {
      console.warn('Firestore updateSubscription:', e);
    }
  },

  async deleteSubscription(id: string): Promise<void> {
    const current = getLocalItem<ClientSubscription[]>(LOCAL_SUBSCRIPTIONS_KEY, initialSeedSubscriptions);
    const updated = current.filter((s) => s.id !== id);
    setLocalItem(LOCAL_SUBSCRIPTIONS_KEY, updated);
    subscriptionListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, SUBSCRIPTIONS_COL, id));
    } catch (e) {
      console.warn('Firestore deleteSubscription:', e);
    }
  },

  // ==================== INVOICES ====================
  subscribeInvoices(callback: (invoices: Invoice[]) => void): () => void {
    invoiceListeners.add(callback);
    const cached = getLocalItem<Invoice[]>(LOCAL_INVOICES_KEY, initialSeedInvoices);
    // Sanitize cached invoices so any legacy USD or undefined prices are healed instantly
    const sanitizedCached = (cached || []).map((inv) => {
      const isMissingTotal = inv.total === undefined || inv.total === null || isNaN(inv.total);
      const cleanTotal = isMissingTotal ? (Number(inv.totalAmount || inv.amount || 1500)) : inv.total;
      const cleanCurrency = inv.currency && inv.currency !== 'USD' && inv.currency !== '$' ? inv.currency : 'EGP';
      return {
        ...inv,
        total: cleanTotal,
        totalAmount: cleanTotal,
        subtotal: inv.subtotal ?? cleanTotal,
        currency: cleanCurrency,
      };
    });
    callback(sanitizedCached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, INVOICES_COL),
        (snapshot) => {
          const list: Invoice[] = [];
          snapshot.forEach((d) => {
            const raw = d.data() as any;
            const isMissingTotal = raw.total === undefined || raw.total === null || isNaN(raw.total);
            const cleanTotal = isMissingTotal ? (Number(raw.totalAmount || raw.amount || 1500)) : raw.total;
            const cleanCurrency = raw.currency && raw.currency !== 'USD' && raw.currency !== '$' ? raw.currency : 'EGP';
            list.push({
              id: d.id,
              ...raw,
              total: cleanTotal,
              totalAmount: cleanTotal,
              subtotal: raw.subtotal ?? cleanTotal,
              currency: cleanCurrency,
            });
          });
          setLocalItem(LOCAL_INVOICES_KEY, list);
          callback(list);
        },
        () => {}
      );
      return () => {
        invoiceListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        invoiceListeners.delete(callback);
      };
    }
  },

  async createInvoice(invoice: Omit<Invoice, 'id'> & { id?: string }): Promise<string> {
    const id = invoice.id || `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalAmount = Number(invoice.total ?? invoice.totalAmount ?? invoice.amount ?? 0);
    const cleanCurrency = invoice.currency && invoice.currency !== 'USD' && invoice.currency !== '$' ? invoice.currency : 'EGP';
    
    const items = (invoice.items && invoice.items.length > 0)
      ? invoice.items.map((it) => ({
          ...it,
          quantity: Number(it.quantity || 1),
          unitPrice: Number(it.unitPrice ?? totalAmount),
          total: Number(it.total ?? (Number(it.unitPrice ?? totalAmount) * Number(it.quantity || 1))),
        }))
      : [
          {
            description: (invoice as any).serviceTitle || 'خدمات وحلول رقمية',
            quantity: 1,
            unitPrice: totalAmount,
            total: totalAmount,
          },
        ];

    const payload: Invoice = {
      ...invoice,
      id,
      invoiceNumber: invoice.invoiceNumber || id,
      total: totalAmount,
      totalAmount: totalAmount,
      subtotal: Number(invoice.subtotal ?? totalAmount),
      currency: cleanCurrency,
      items,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const current = getLocalItem<Invoice[]>(LOCAL_INVOICES_KEY, initialSeedInvoices);
    const updated = [payload, ...current];
    setLocalItem(LOCAL_INVOICES_KEY, updated);
    invoiceListeners.forEach((fn) => fn(updated));

    try {
      await setDoc(doc(db, INVOICES_COL, id), payload);
    } catch (e) {
      console.warn('Firestore createInvoice:', e);
    }
    return id;
  },

  async updateInvoice(id: string, data: Partial<Invoice>): Promise<void> {
    const current = getLocalItem<Invoice[]>(LOCAL_INVOICES_KEY, initialSeedInvoices);
    const updated = current.map((inv) => (inv.id === id ? { ...inv, ...data, updatedAt: new Date().toISOString() } : inv));
    setLocalItem(LOCAL_INVOICES_KEY, updated);
    invoiceListeners.forEach((fn) => fn(updated));

    try {
      await updateDoc(doc(db, INVOICES_COL, id), { ...data, updatedAt: new Date().toISOString() } as any);
    } catch (e) {
      console.warn('Firestore updateInvoice:', e);
    }
  },

  async deleteInvoice(id: string): Promise<void> {
    const current = getLocalItem<Invoice[]>(LOCAL_INVOICES_KEY, initialSeedInvoices);
    const updated = current.filter((inv) => inv.id !== id);
    setLocalItem(LOCAL_INVOICES_KEY, updated);
    invoiceListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, INVOICES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteInvoice:', e);
    }
  },

  // ==================== CLIENT FILES VAULT ====================
  subscribeClientFiles(callback: (files: ClientFile[]) => void): () => void {
    clientFilesListeners.add(callback);
    const cached = getLocalItem<ClientFile[]>(LOCAL_CLIENT_FILES_KEY, initialSeedClientFiles);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, CLIENT_FILES_COL),
        (snapshot) => {
          const list: ClientFile[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
          list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          setLocalItem(LOCAL_CLIENT_FILES_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeClientFiles error:', err);
        }
      );
      return () => {
        clientFilesListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        clientFilesListeners.delete(callback);
      };
    }
  },

  async uploadClientFile(file: Omit<ClientFile, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
    const id = file.id || `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const cleanEmail = (file.userEmail || '').trim();
    const cleanClientId = (file.clientId || '').trim() || (cleanEmail ? `user-${cleanEmail.replace(/[^a-zA-Z0-9]/g, '')}` : 'guest-client');
    const cleanFileUrl = (file.fileUrl || '').trim();

    if (cleanFileUrl.startsWith('data:') && cleanFileUrl.length > 900_000) {
      throw new Error(
        'حجم الملف كبير جداً للتخزين المباشر وتعذر رفعه إلى خادم الملفات — يرجى رفع الملف على رابط خارجي (مثل Google Drive) ولصق الرابط المباشر.'
      );
    }

    const payload: ClientFile = {
      ...file,
      id,
      clientId: cleanClientId,
      userEmail: cleanEmail,
      userName: (file.userName || cleanEmail.split('@')[0] || 'Client').trim(),
      title: (file.title || file.fileName || 'Document').trim(),
      fileName: (file.fileName || 'document').trim(),
      fileUrl: cleanFileUrl,
      uploaderName: (file.uploaderName || (file.uploadedBy === 'admin' ? 'م. محمد جمعة' : file.userName || 'Client')).trim(),
      notes: file.notes?.trim() ? file.notes.trim() : undefined,
      downloadCount: file.downloadCount || 0,
      createdAt: now,
      updatedAt: now,
    };

    const cleanPayload = sanitizeForFirestore(payload);

    // Save to Firestore first so clients on other devices receive it reliably
    try {
      await setDoc(doc(db, CLIENT_FILES_COL, id), cleanPayload);
    } catch (e: any) {
      console.error('Firestore uploadClientFile failed:', e);
      throw new Error(
        e?.message?.includes('exceeds')
          ? 'حجم الملف يتجاوز حد قاعدة البيانات — يرجى لصق رابط مباشر للملف.'
          : 'تعذر حفظ الملف في قاعدة البيانات، يرجى المحاولة مرة أخرى.'
      );
    }

    const current = getLocalItem<ClientFile[]>(LOCAL_CLIENT_FILES_KEY, initialSeedClientFiles);
    const updated = [payload, ...current.filter((f) => f.id !== id)];
    setLocalItem(LOCAL_CLIENT_FILES_KEY, updated);
    clientFilesListeners.forEach((fn) => fn(updated));

    // Auto-upsert subscriber record ONLY if not already present (preserves existing profile data)
    if (cleanEmail && cleanEmail.includes('@')) {
      try {
        const existingSubs = getLocalItem<UserProfile[]>(LOCAL_SUBSCRIBERS_KEY, initialSeedSubscribers);
        const alreadyExists = existingSubs.some(
          (s) => s.email?.trim().toLowerCase() === cleanEmail.toLowerCase()
        );
        if (!alreadyExists) {
          const subUserUid = cleanClientId !== 'guest-client' ? cleanClientId : `user-${cleanEmail.replace(/[^a-zA-Z0-9]/g, '')}`;
          const subscriberProfile: UserProfile = {
            uid: subUserUid,
            email: cleanEmail,
            name: payload.userName || cleanEmail.split('@')[0],
            role: 'subscriber',
            active: true,
            createdAt: now,
            updatedAt: now,
          };
          await this.saveSubscriber(subscriberProfile);
        }
      } catch (e) {
        console.warn('Auto subscriber creation on file upload:', e);
      }
    }

    return id;
  },

  async updateClientFile(id: string, data: Partial<ClientFile>): Promise<void> {
    const now = new Date().toISOString();
    const current = getLocalItem<ClientFile[]>(LOCAL_CLIENT_FILES_KEY, initialSeedClientFiles);
    const updated = current.map((f) => (f.id === id ? { ...f, ...data, updatedAt: now } : f));
    setLocalItem(LOCAL_CLIENT_FILES_KEY, updated);
    clientFilesListeners.forEach((fn) => fn(updated));

    try {
      const cleanData = sanitizeForFirestore({ ...data, updatedAt: now });
      await setDoc(doc(db, CLIENT_FILES_COL, id), cleanData, { merge: true });
    } catch (e) {
      console.warn('Firestore updateClientFile:', e);
    }
  },

  async deleteClientFile(id: string): Promise<void> {
    const current = getLocalItem<ClientFile[]>(LOCAL_CLIENT_FILES_KEY, initialSeedClientFiles);
    const updated = current.filter((f) => f.id !== id);
    setLocalItem(LOCAL_CLIENT_FILES_KEY, updated);
    clientFilesListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, CLIENT_FILES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteClientFile:', e);
    }
  },

  // ==================== CLIENT DIRECT MESSAGES ====================
  subscribeClientDirectMessages(callback: (messages: ClientDirectMessage[]) => void): () => void {
    clientMessagesListeners.add(callback);
    const cached = getLocalItem<ClientDirectMessage[]>(LOCAL_CLIENT_MESSAGES_KEY, initialSeedClientMessages);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, CLIENT_MESSAGES_COL),
        (snapshot) => {
          const list: ClientDirectMessage[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
          list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          setLocalItem(LOCAL_CLIENT_MESSAGES_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeClientDirectMessages error:', err);
        }
      );
      return () => {
        clientMessagesListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        clientMessagesListeners.delete(callback);
      };
    }
  },

  async sendClientDirectMessage(msg: Omit<ClientDirectMessage, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
    const id = msg.id || `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const payload: ClientDirectMessage = {
      ...msg,
      id,
      ...(msg.serviceId ? { serviceId: msg.serviceId } : {}),
      ...(msg.serviceTitle ? { serviceTitle: msg.serviceTitle } : {}),
      ...(msg.domain ? { domain: msg.domain.trim() } : {}),
      read: msg.read ?? false,
      createdAt: new Date().toISOString(),
    };

    const current = getLocalItem<ClientDirectMessage[]>(LOCAL_CLIENT_MESSAGES_KEY, initialSeedClientMessages);
    const updated = [payload, ...current.filter((m) => m.id !== id)];
    setLocalItem(LOCAL_CLIENT_MESSAGES_KEY, updated);
    clientMessagesListeners.forEach((fn) => fn(updated));

    // Auto-upsert subscriber record
    if (msg.userEmail && msg.userEmail.includes('@')) {
      try {
        const subUserUid = msg.clientId && msg.clientId !== 'guest-client' ? msg.clientId : `user-${msg.userEmail.replace(/[^a-zA-Z0-9]/g, '')}`;
        const subscriberProfile: UserProfile = {
          uid: subUserUid,
          email: msg.userEmail,
          name: msg.userName || msg.userEmail.split('@')[0],
          role: 'subscriber',
          active: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await this.saveSubscriber(subscriberProfile);
      } catch (e) {
        console.warn('Auto subscriber creation on direct message:', e);
      }
    }

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, CLIENT_MESSAGES_COL, id), cleanPayload);
    } catch (e) {
      console.warn('Firestore sendClientDirectMessage:', e);
    }
    return id;
  },

  async markClientDirectMessageRead(id: string): Promise<void> {
    const current = getLocalItem<ClientDirectMessage[]>(LOCAL_CLIENT_MESSAGES_KEY, initialSeedClientMessages);
    const updated = current.map((m) => (m.id === id ? { ...m, read: true } : m));
    setLocalItem(LOCAL_CLIENT_MESSAGES_KEY, updated);
    clientMessagesListeners.forEach((fn) => fn(updated));

    try {
      await updateDoc(doc(db, CLIENT_MESSAGES_COL, id), { read: true });
    } catch (e) {
      console.warn('Firestore markClientDirectMessageRead:', e);
    }
  },

  async deleteClientDirectMessage(id: string): Promise<void> {
    const current = getLocalItem<ClientDirectMessage[]>(LOCAL_CLIENT_MESSAGES_KEY, initialSeedClientMessages);
    const updated = current.filter((m) => m.id !== id);
    setLocalItem(LOCAL_CLIENT_MESSAGES_KEY, updated);
    clientMessagesListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, CLIENT_MESSAGES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteClientDirectMessage:', e);
    }
  },

  // ==================== CLIENT LICENSES & ACTIVATION KEYS ====================
  subscribeClientLicenses(callback: (licenses: ClientLicense[]) => void): () => void {
    clientLicensesListeners.add(callback);
    const cached = getLocalItem<ClientLicense[]>(LOCAL_CLIENT_LICENSES_KEY, []);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, CLIENT_LICENSES_COL),
        (snapshot) => {
          const list: ClientLicense[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
          list.sort(
            (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
          );
          setLocalItem(LOCAL_CLIENT_LICENSES_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeClientLicenses error:', err);
        }
      );
      return () => {
        clientLicensesListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        clientLicensesListeners.delete(callback);
      };
    }
  },

  async publishLicenseStatus(license: ClientLicense): Promise<void> {
    if (!license?.id) return;
    try {
      const statusDoc = sanitizeForFirestore({
        licenseId: license.id,
        licenseKey: license.licenseKey,
        status: license.status,
        expiresAt: license.expiresAt || null,
        lifetime: !license.expiresAt,
        maxDevices: license.maxDevices || 1,
        domain: license.domain || null,
        appName: license.appName || '',
        updatedAt: new Date().toISOString(),
      });
      await setDoc(doc(db, LICENSE_STATUS_COL, license.id), statusDoc, { merge: true });
    } catch (e) {
      console.warn('Firestore publishLicenseStatus:', e);
    }
  },

  async createClientLicense(
    license: Omit<ClientLicense, 'id' | 'createdAt'> & { id?: string }
  ): Promise<string> {
    const id = license.id || `lic-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const cleanKey = license.licenseKey.trim();
    const hydratedConfigJson = injectLicenseServerIntoConfigJson(license.configJson, id, cleanKey);

    const payload: ClientLicense = {
      ...license,
      id,
      userEmail: license.userEmail.trim(),
      appName: license.appName.trim(),
      licenseKey: cleanKey,
      domain: license.domain?.trim() || undefined,
      packageId: license.packageId?.trim() || undefined,
      activationCode: license.activationCode?.trim() || undefined,
      appDownloadUrl: license.appDownloadUrl?.trim() || undefined,
      configFileName: license.configFileName?.trim() || 'app-config.json',
      configJson: hydratedConfigJson,
      configFileUrl: license.configFileUrl?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const current = getLocalItem<ClientLicense[]>(LOCAL_CLIENT_LICENSES_KEY, []);
    const updated = [payload, ...current.filter((l) => l.id !== id)];
    setLocalItem(LOCAL_CLIENT_LICENSES_KEY, updated);
    clientLicensesListeners.forEach((fn) => fn(updated));

    // Auto-upsert subscriber record so client appears in admin list if added by email
    if (payload.userEmail && payload.userEmail.includes('@')) {
      try {
        const subUserUid =
          payload.clientId && payload.clientId !== 'guest-client'
            ? payload.clientId
            : `user-${payload.userEmail.replace(/[^a-zA-Z0-9]/g, '')}`;
        await this.saveSubscriber({
          uid: subUserUid,
          email: payload.userEmail,
          name: payload.userName || payload.userEmail.split('@')[0],
          role: 'subscriber',
          active: true,
          createdAt: now,
          updatedAt: now,
        });
      } catch (e) {
        console.warn('Auto subscriber creation on license issue:', e);
      }
    }

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, CLIENT_LICENSES_COL, id), cleanPayload);
      await this.publishLicenseStatus(payload);
    } catch (e) {
      console.warn('Firestore createClientLicense:', e);
    }
    return id;
  },

  async updateClientLicense(id: string, data: Partial<ClientLicense>): Promise<void> {
    const now = new Date().toISOString();
    const current = getLocalItem<ClientLicense[]>(LOCAL_CLIENT_LICENSES_KEY, []);
    const existing = current.find((l) => l.id === id);

    const nextKey = (data.licenseKey ?? existing?.licenseKey ?? '').trim();
    const hydratedConfigJson =
      data.configJson !== undefined
        ? injectLicenseServerIntoConfigJson(data.configJson, id, nextKey)
        : undefined;

    const patch: Partial<ClientLicense> = {
      ...data,
      ...(hydratedConfigJson !== undefined ? { configJson: hydratedConfigJson } : {}),
      updatedAt: now,
    };

    let mergedLicense: ClientLicense | null = null;
    const updated = current.map((l) => {
      if (l.id === id) {
        mergedLicense = { ...l, ...patch };
        return mergedLicense;
      }
      return l;
    });
    setLocalItem(LOCAL_CLIENT_LICENSES_KEY, updated);
    clientLicensesListeners.forEach((fn) => fn(updated));

    try {
      const cleanData = sanitizeForFirestore(patch);
      await setDoc(doc(db, CLIENT_LICENSES_COL, id), cleanData, { merge: true });

      if (mergedLicense) {
        await this.publishLicenseStatus(mergedLicense);
      } else {
        const statusPatch = sanitizeForFirestore({
          licenseId: id,
          ...(data.licenseKey ? { licenseKey: data.licenseKey } : {}),
          ...(data.status ? { status: data.status } : {}),
          ...(data.expiresAt !== undefined
            ? { expiresAt: data.expiresAt || null, lifetime: !data.expiresAt }
            : {}),
          ...(data.maxDevices !== undefined ? { maxDevices: data.maxDevices } : {}),
          ...(data.domain !== undefined ? { domain: data.domain || null } : {}),
          ...(data.appName !== undefined ? { appName: data.appName } : {}),
          updatedAt: now,
        });
        await setDoc(doc(db, LICENSE_STATUS_COL, id), statusPatch, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore updateClientLicense:', e);
    }
  },

  async deleteClientLicense(id: string): Promise<void> {
    const current = getLocalItem<ClientLicense[]>(LOCAL_CLIENT_LICENSES_KEY, []);
    const updated = current.filter((l) => l.id !== id);
    setLocalItem(LOCAL_CLIENT_LICENSES_KEY, updated);
    clientLicensesListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, CLIENT_LICENSES_COL, id));
      await deleteDoc(doc(db, LICENSE_STATUS_COL, id));
    } catch (e) {
      console.warn('Firestore deleteClientLicense:', e);
    }
  },

  // ==================== APP CATEGORIES (SOFTWARE & APPS SECTIONS) ====================
  subscribeAppCategories(callback: (categories: AppCategory[]) => void): () => void {
    appCategoriesListeners.add(callback);
    const cached = getLocalItem<AppCategory[]>(LOCAL_APP_CATEGORIES_KEY, []);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, APP_CATEGORIES_COL),
        (snapshot) => {
          const list: AppCategory[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
          list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
          setLocalItem(LOCAL_APP_CATEGORIES_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeAppCategories error:', err);
        }
      );
      return () => {
        appCategoriesListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        appCategoriesListeners.delete(callback);
      };
    }
  },

  async saveAppCategory(category: AppCategory): Promise<void> {
    const docId = category.id || `appcat-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const payload: AppCategory = {
      ...category,
      id: docId,
      slug: (category.slug || docId).trim().toLowerCase().replace(/\s+/g, '-'),
      published: category.published !== false,
      sortOrder: typeof category.sortOrder === 'number' ? category.sortOrder : 0,
      createdAt: category.createdAt || now,
      updatedAt: now,
    };

    const current = getLocalItem<AppCategory[]>(LOCAL_APP_CATEGORIES_KEY, []);
    const idx = current.findIndex((c) => c.id === docId);
    const updated =
      idx >= 0
        ? current.map((c) => (c.id === docId ? payload : c))
        : [...current, payload];
    updated.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
    setLocalItem(LOCAL_APP_CATEGORIES_KEY, updated);
    appCategoriesListeners.forEach((fn) => fn(updated));

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, APP_CATEGORIES_COL, docId), cleanPayload);
    } catch (e) {
      console.warn('Firestore saveAppCategory:', e);
    }
  },

  async deleteAppCategory(id: string): Promise<void> {
    const current = getLocalItem<AppCategory[]>(LOCAL_APP_CATEGORIES_KEY, []);
    const updated = current.filter((c) => c.id !== id);
    setLocalItem(LOCAL_APP_CATEGORIES_KEY, updated);
    appCategoriesListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, APP_CATEGORIES_COL, id));
    } catch (e) {
      console.warn('Firestore deleteAppCategory:', e);
    }
  },

  // ==================== SOFTWARE & APPS CATALOG ====================
  subscribeSoftwareApps(callback: (apps: SoftwareAppItem[]) => void): () => void {
    softwareAppsListeners.add(callback);
    const cached = getLocalItem<SoftwareAppItem[]>(LOCAL_SOFTWARE_APPS_KEY, []);
    callback(cached);

    try {
      const unsubscribe = onSnapshot(
        collection(db, SOFTWARE_APPS_COL),
        (snapshot) => {
          const list: SoftwareAppItem[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
          list.sort((a, b) => {
            const orderDiff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
            if (orderDiff !== 0) return orderDiff;
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
          });
          setLocalItem(LOCAL_SOFTWARE_APPS_KEY, list);
          callback(list);
        },
        (err) => {
          console.warn('Firestore subscribeSoftwareApps error:', err);
        }
      );
      return () => {
        softwareAppsListeners.delete(callback);
        unsubscribe();
      };
    } catch {
      return () => {
        softwareAppsListeners.delete(callback);
      };
    }
  },

  async saveSoftwareApp(app: SoftwareAppItem): Promise<void> {
    const docId = app.id || `app-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const payload: SoftwareAppItem = {
      ...app,
      id: docId,
      published: app.published !== false,
      featured: Boolean(app.featured),
      downloadCount: typeof app.downloadCount === 'number' ? app.downloadCount : 0,
      sortOrder: typeof app.sortOrder === 'number' ? app.sortOrder : 0,
      iconUrl: app.iconUrl?.trim() || undefined,
      coverUrl: app.coverUrl?.trim() || undefined,
      gallery: Array.isArray(app.gallery)
        ? Array.from(new Set(app.gallery.map((u) => (u || '').trim()).filter(Boolean)))
        : [],
      downloadUrl: app.downloadUrl?.trim() || undefined,
      demoUrl: app.demoUrl?.trim() || undefined,
      version: app.version?.trim() || undefined,
      fileSize: app.fileSize?.trim() || undefined,
      createdAt: app.createdAt || now,
      updatedAt: now,
    };

    const current = getLocalItem<SoftwareAppItem[]>(LOCAL_SOFTWARE_APPS_KEY, []);
    const idx = current.findIndex((a) => a.id === docId);
    const updated =
      idx >= 0
        ? current.map((a) => (a.id === docId ? payload : a))
        : [payload, ...current];
    updated.sort((a, b) => {
      const orderDiff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
      if (orderDiff !== 0) return orderDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    setLocalItem(LOCAL_SOFTWARE_APPS_KEY, updated);
    softwareAppsListeners.forEach((fn) => fn(updated));

    try {
      const cleanPayload = sanitizeForFirestore(payload);
      await setDoc(doc(db, SOFTWARE_APPS_COL, docId), cleanPayload);
    } catch (e) {
      console.warn('Firestore saveSoftwareApp:', e);
    }
  },

  async deleteSoftwareApp(id: string): Promise<void> {
    const current = getLocalItem<SoftwareAppItem[]>(LOCAL_SOFTWARE_APPS_KEY, []);
    const updated = current.filter((a) => a.id !== id);
    setLocalItem(LOCAL_SOFTWARE_APPS_KEY, updated);
    softwareAppsListeners.forEach((fn) => fn(updated));

    try {
      await deleteDoc(doc(db, SOFTWARE_APPS_COL, id));
    } catch (e) {
      console.warn('Firestore deleteSoftwareApp:', e);
    }
  },

  async incrementSoftwareAppDownload(id: string): Promise<void> {
    const current = getLocalItem<SoftwareAppItem[]>(LOCAL_SOFTWARE_APPS_KEY, []);
    let nextCount = 1;
    const updated = current.map((a) => {
      if (a.id === id) {
        nextCount = (a.downloadCount || 0) + 1;
        return { ...a, downloadCount: nextCount };
      }
      return a;
    });
    setLocalItem(LOCAL_SOFTWARE_APPS_KEY, updated);
    softwareAppsListeners.forEach((fn) => fn(updated));

    try {
      await setDoc(
        doc(db, SOFTWARE_APPS_COL, id),
        { downloadCount: nextCount, updatedAt: new Date().toISOString() },
        { merge: true }
      );
    } catch (e) {
      console.warn('Firestore incrementSoftwareAppDownload:', e);
    }
  },
};

export type Language = 'ar' | 'en';

export interface ProjectCaseStudy {
  challenge: {
    ar: string;
    en: string;
  };
  concept: {
    ar: string;
    en: string;
  };
  design: {
    ar: string;
    en: string;
  };
  development: {
    ar: string;
    en: string;
  };
  result: {
    ar: string;
    en: string;
  };
}

export type ProjectCategory = 'all' | 'web' | 'uiux' | 'branding' | 'ai' | 'solutions' | string;

export interface Project {
  id: string;
  title: {
    ar: string;
    en: string;
  };
  category: ProjectCategory;
  categoryLabel: {
    ar: string;
    en: string;
  };
  shortDescription: {
    ar: string;
    en: string;
  };
  image: string;
  gallery?: string[];
  technologies: string[];
  year: string;
  status: {
    ar: string;
    en: string;
  };
  metrics?: {
    ar: string;
    en: string;
  };
  demoUrl?: string;
  githubUrl?: string;
  videoUrl?: string;
  behanceUrl?: string;
  clientName?: string;
  slug?: string;
  caseStudy: ProjectCaseStudy;
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryItem {
  id: string;
  name: {
    ar: string;
    en: string;
  };
  slug: string;
  sortOrder: number;
  active: boolean;
}

export type SubscriptionPlanType = 'monthly' | 'once' | 'annual' | 'custom';

export interface ServicePricing {
  monthly?: number | null;
  once?: number | null;
  annual?: number | null;
  currency?: string;
  availablePlans?: ('monthly' | 'once' | 'annual')[];
  primaryPlan?: 'monthly' | 'once' | 'annual';
  monthlyDuration?: {
    ar: string;
    en: string;
  };
  onceDuration?: {
    ar: string;
    en: string;
  };
  annualDuration?: {
    ar: string;
    en: string;
  };
  annualDiscountPercent?: number;
  deliveryTime?: {
    ar: string;
    en: string;
  };
  billingNote?: {
    ar: string;
    en: string;
  };
}

export interface Service {
  id: string;
  number: string;
  title: {
    ar: string;
    en: string;
  };
  tagline: {
    ar: string;
    en: string;
  };
  description: {
    ar: string;
    en: string;
  };
  capabilities: {
    ar: string[];
    en: string[];
  };
  deliverables: {
    ar: string[];
    en: string[];
  };
  iconName: string;
  pricing?: ServicePricing;
  published?: boolean;
  sortOrder?: number;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type FreeServiceStatus = 'active' | 'inactive' | 'maintenance';
export type FreeServicePricingType = '100_free' | 'partially_free' | 'trial';

export interface FreeServiceSeo {
  metaTitle: {
    ar: string;
    en: string;
  };
  metaDescription: {
    ar: string;
    en: string;
  };
  keywords: string[];
  ogImage?: string;
  slug?: string;
  canonicalUrl?: string;
}

export interface FreeService {
  id: string;
  title: {
    ar: string;
    en: string;
  };
  status: FreeServiceStatus; // 'active' (تعمل) | 'inactive' (لا تعمل) | 'maintenance' (صيانة)
  statusNote?: {
    ar?: string;
    en?: string;
  };
  description: {
    ar: string;
    en: string;
  };
  pricingType: FreeServicePricingType; // '100_free' (مجانية بالكامل) | 'partially_free' (مجاناً جزئياً) | 'trial' (تجريبية)
  badge?: {
    ar?: string;
    en?: string;
  };
  features: {
    ar: string[];
    en: string[];
  };
  image: string;
  gallery?: string[];
  iconName?: string;
  category?: string;
  categoryLabel?: {
    ar: string;
    en: string;
  };
  actionUrl?: string;
  actionButtonText?: {
    ar: string;
    en: string;
  };
  highlightNotice?: {
    ar?: string;
    en?: string;
  };
  seo?: FreeServiceSeo;
  sortOrder?: number;
  published?: boolean;
  featured?: boolean;
  viewsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApproachStep {
  step: string;
  title: {
    ar: string;
    en: string;
  };
  description: {
    ar: string;
    en: string;
  };
  icon: string;
}

export interface TechItem {
  id?: string;
  name: string;
  category: 'frontend' | 'backend' | 'devops' | 'design' | 'ai' | string;
  categoryLabel: {
    ar: string;
    en: string;
  };
  experience: string;
  icon: string;
  color: string;
  level?: number;
  sortOrder?: number;
  published?: boolean;
}

export interface TimelineMilestone {
  id: string;
  period: {
    ar: string;
    en: string;
  };
  title: {
    ar: string;
    en: string;
  };
  desc: {
    ar: string;
    en: string;
  };
  badge: {
    ar: string;
    en: string;
  };
  color: string;
  sortOrder: number;
}

export interface AboutConfig {
  headline?: {
    ar: string;
    en: string;
  };
  subheadline?: {
    ar: string;
    en: string;
  };
  p1: {
    ar: string;
    en: string;
  };
  p2: {
    ar: string;
    en: string;
  };
  p3: {
    ar: string;
    en: string;
  };
  avatarUrl: string;
  availableStatus: boolean;
  phone: string;
  email: string;
  expYears: string;
  sitesCount: string;
  videosCount: string;
  domains: Array<{
    text: { ar: string; en: string };
    icon: string;
    color: string;
  }>;
  skills: Array<{
    name: string;
    level: number;
  }>;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
  serviceId?: string;
  serviceTitle?: string;
  domain?: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  createdAt: string;
}

export interface SocialLinksMap {
  behance?: string;
  linkedin?: string;
  github?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  galleryApp?: string;
  whatsapp?: string;
  [key: string]: string | undefined;
}

export interface NewsTickerItem {
  id: string;
  text: {
    ar: string;
    en: string;
  };
  link?: string;
  badge?: {
    ar: string;
    en: string;
  };
  icon?: string;
  active?: boolean;
}

export interface NewsTickerConfig {
  enabled: boolean;
  label?: {
    ar: string;
    en: string;
  };
  icon?: string;
  speed?: 'slow' | 'normal' | 'fast';
  pauseOnHover?: boolean;
  position?: 'top-banner' | 'hero' | 'floating';
  theme?: 'gradient' | 'dark' | 'indigo' | 'emerald';
  items: NewsTickerItem[];
}

export interface HeroConsoleConfig {
  filename?: string;
  comment?: {
    ar: string;
    en: string;
  };
  variableName?: string;
  role?: {
    ar: string;
    en: string;
  };
  specializations?: string[];
  statusText?: {
    ar: string;
    en: string;
  };
  exportStatement?: string;
  studioName?: string;
  vitalsScore?: string;
  previewBadge?: {
    ar: string;
    en: string;
  };
  speedMetricLabel?: {
    ar: string;
    en: string;
  };
  speedMetricValue?: string;
  securityMetricLabel?: {
    ar: string;
    en: string;
  };
  securityMetricValue?: string;
  serverTitle?: {
    ar: string;
    en: string;
  };
  serverStatus?: {
    ar: string;
    en: string;
  };
  serverFeatures?: Array<{
    ar: string;
    en: string;
  }>;
  livePingText?: {
    ar: string;
    en: string;
  };
  quickCallText?: {
    ar: string;
    en: string;
  };
}

export interface HeroConfig {
  statusBadge?: {
    ar: string;
    en: string;
  };
  headingPrefix?: {
    ar: string;
    en: string;
  };
  headingHighlight?: {
    ar: string;
    en: string;
  };
  headingSuffix?: {
    ar: string;
    en: string;
  };
  subheadline?: {
    ar: string;
    en: string;
  };
  primaryCtaText?: {
    ar: string;
    en: string;
  };
  primaryCtaAction?: string;
  secondaryCtaText?: {
    ar: string;
    en: string;
  };
  secondaryCtaAction?: string;
  valueBadge?: {
    ar: string;
    en: string;
  };
  console?: HeroConsoleConfig;
}

export interface UploadServerConfig {
  endpoint: string;
  fieldName?: string;
  fileBaseUrl?: string;
  allowedTypes?: string[];
  maxSizeMB?: number;
  apiKey?: string;
  enableDirectUpload?: boolean;
}

export interface WelcomeSoundConfig {
  enabled: boolean;
  style: 'zen' | 'marimba' | 'modern' | 'ambient' | 'custom';
  volume: number; // 0.05 to 1.0
  playMode?: 'once_per_session' | 'always';
  customAudioUrl?: string;
}

export interface MaintenanceConfig {
  enabled: boolean;
  displayMode?: 'full_screen' | 'banner';
  title: {
    ar: string;
    en: string;
  };
  message: {
    ar: string;
    en: string;
  };
  estimatedEndTime?: string; // ISO format or date string
  allowAdminLogin?: boolean;
  contactEmail?: string;
  contactPhone?: string;
  whatsapp?: string;
  showSocialLinks?: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export interface ContentProtectionConfig {
  enabled: boolean;
  disableRightClick?: boolean;
  disableDragDrop?: boolean;
  disableImageSaving?: boolean;
  disableTextSelection?: boolean;
  disableDevToolsShortcuts?: boolean;
  disablePrint?: boolean;
  enableImageWatermark?: boolean;
  watermarkText?: {
    ar: string;
    en: string;
  };
  watermarkOpacity?: number; // 0.05 to 0.5
  allowAdminBypass?: boolean;
  customWarningToast?: boolean;
  warningToastMessage?: {
    ar: string;
    en: string;
  };
}

export interface FloatingAppAdConfig {
  enabled: boolean;
  appId?: string;
  badge?: {
    ar: string;
    en: string;
  };
  title?: {
    ar: string;
    en: string;
  };
  description?: {
    ar: string;
    en: string;
  };
  ctaText?: {
    ar: string;
    en: string;
  };
  customUrl?: string;
  customImageUrl?: string;
  iconUrl?: string;
  position?: 'end' | 'start';
  showOnPages?: 'all' | 'home';
  delaySeconds?: number;
  showScreenshots?: boolean;
  updatedAt?: string;
}

export interface SiteSettings {
  siteName: {
    ar: string;
    en: string;
  };
  name?: {
    ar: string;
    en: string;
  };
  title?: {
    ar: string;
    en: string;
  };
  contactPhone: string;
  phone?: string;
  contactEmail: string;
  email?: string;
  whatsappNumber?: string;
  whatsapp?: string;
  location: {
    ar: string;
    en: string;
  };
  socialLinks: SocialLinksMap;
  hero?: HeroConfig;
  heroTitle?: {
    ar: string;
    en: string;
  };
  heroSubtitle?: {
    ar: string;
    en: string;
  };
  metaDescription?: {
    ar: string;
    en: string;
  };
  defaultLanguage?: Language;
  maintenanceMode?: boolean;
  maintenance?: MaintenanceConfig;
  websiteStatus?: string;
  cvUrl?: string;
  newsTicker?: NewsTickerConfig;
  welcomeSound?: WelcomeSoundConfig;
  quickStats?: {
    sites: string;
    clients: string;
    videos: string;
    years: string;
  };
  uploadServer?: UploadServerConfig;
  contentProtection?: ContentProtectionConfig;
  freeServicesSection?: {
    enabled: boolean;
    title?: {
      ar: string;
      en: string;
    };
    subtitle?: {
      ar: string;
      en: string;
    };
  };
  showFreeServicesSection?: boolean;
  floatingAppAd?: FloatingAppAdConfig;
  currency?: 'USD' | 'EGP' | 'AED' | 'SAR' | string;
  siteUrl?: string;
}

export type WebsiteSettings = SiteSettings;

export interface SeoSettings {
  title: {
    ar: string;
    en: string;
  };
  description: {
    ar: string;
    en: string;
  };
  keywords: string;
  ogImage: string;
  canonicalUrl: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  createdAt: string;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'editor';
  active: boolean;
  createdAt?: string;
}

export type UserRole = 'client' | 'admin' | 'subscriber';
export type UserStatus = 'active' | 'pending' | 'suspended';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  photoURL?: string;
  avatar?: string;
  phone?: string;
  company?: string;
  role: UserRole;
  status?: UserStatus;
  active?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type SubscriptionCycle = 'monthly' | 'once' | 'annual' | 'custom';
export type SubscriptionStatus = 'active' | 'pending' | 'cancelled' | 'expired' | 'suspended';

export interface ClientSubscription {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  companyName?: string;
  serviceId: string;
  serviceTitle: {
    ar: string;
    en: string;
  };
  cycle?: SubscriptionCycle;
  planType?: SubscriptionCycle;
  price: number;
  currency: string;
  status: SubscriptionStatus;
  startDate: string;
  endDate?: string;
  durationMonths?: number;
  durationDays?: number;
  durationLabel?: {
    ar: string;
    en: string;
  };
  autoRenew?: boolean;
  notes?: string;
  domain?: string;
  createdAt: string;
  updatedAt?: string;
}

export type InvoiceStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceItem {
  id?: string;
  serviceId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  cycle?: SubscriptionCycle;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  companyName?: string;
  serviceTitle?: string;
  cycle?: SubscriptionCycle;
  amount?: number;
  subtotal?: number;
  tax?: number;
  taxAmount?: number;
  taxRate?: number;
  discount?: number;
  discountAmount?: number;
  total?: number;
  totalAmount?: number;
  items?: InvoiceItem[];
  currency: string;
  issueDate?: string;
  issuedDate?: string;
  dueDate: string;
  paidAt?: string;
  paidDate?: string;
  status: InvoiceStatus;
  notes?: string;
  paymentMethod?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ClientFileCategory =
  | 'deliverable'
  | 'contract'
  | 'report'
  | 'asset'
  | 'code'
  | 'invoice'
  | 'credentials'
  | 'design'
  | 'requirements'
  | 'other';

export interface ClientFile {
  id: string;
  clientId: string;
  userEmail: string;
  userName?: string;
  title: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize?: string;
  category?: ClientFileCategory;
  uploadedBy: 'admin' | 'client';
  uploaderName: string;
  notes?: string;
  downloadCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ClientDirectMessage {
  id: string;
  clientId: string;
  userEmail: string;
  userName?: string;
  sender: 'admin' | 'client';
  senderName: string;
  senderEmail: string;
  subject?: string;
  serviceId?: string;
  serviceTitle?: string;
  domain?: string;
  message: string;
  attachments?: Array<{
    name: string;
    url: string;
    size?: string;
  }>;
  read: boolean;
  createdAt: string;
}

export type LicensePlatform = 'android' | 'web' | 'both';
export type LicenseStatus = 'active' | 'suspended' | 'expired' | 'revoked';

export interface LicenseFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
  databaseId?: string;
}

export interface LicenseSystemAdmin {
  email: string;
  password: string;
  name?: string;
  role?: string;
}

export interface ClientLicense {
  id: string;
  clientId: string;
  userEmail: string;
  userName?: string;
  subscriptionId?: string;
  appName: string;
  platform: LicensePlatform;
  packageId?: string;
  domain?: string;
  licenseKey: string;
  activationCode?: string;
  status: LicenseStatus;
  expiresAt?: string;
  maxDevices?: number;
  appDownloadUrl?: string;
  configFileName?: string;
  configJson?: string;
  configFileUrl?: string;
  includeFirebaseConfig?: boolean;
  firebaseConfig?: LicenseFirebaseConfig;
  includeSystemAdmin?: boolean;
  systemAdmin?: LicenseSystemAdmin;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type AppPlatform = 'android' | 'web' | 'windows' | 'ios' | 'cross';
export type AppPricingType = 'free' | 'paid' | 'freemium';

export interface AppCategory {
  id: string;
  slug: string;
  name: { ar: string; en: string };
  description?: { ar: string; en: string };
  sortOrder?: number;
  published?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SoftwareAppItem {
  id: string;
  name: { ar: string; en: string };
  shortDescription: { ar: string; en: string };
  description?: { ar: string; en: string };
  categoryId: string;
  platform: AppPlatform;
  version?: string;
  fileSize?: string;
  pricingType: AppPricingType;
  price?: number;
  currency?: string;
  iconUrl?: string;
  coverUrl?: string;
  gallery?: string[];
  downloadUrl?: string;
  demoUrl?: string;
  features?: {
    ar: string[];
    en: string[];
  };
  requirements?: { ar: string; en: string };
  downloadCount?: number;
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
  createdAt: string;
  updatedAt?: string;
}

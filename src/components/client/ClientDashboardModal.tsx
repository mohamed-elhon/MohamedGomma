import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  CreditCard,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock,
  FileText,
  Download,
  Printer,
  Calendar,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Building,
  Phone,
  Mail,
  RefreshCw,
  Plus,
  ShieldCheck,
  Zap,
  FolderOpen,
  MessageSquare,
  Paperclip,
  Send,
  Copy,
  Check,
  Upload,
  UploadCloud,
  Camera,
  FileEdit,
  Eye,
  FileCode,
  Shield,
  Palette,
  Wallet,
  Building2,
  Globe,
  Edit3,
  KeyRound,
  LogOut,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { Language, Service, ClientSubscription, Invoice, ClientFile } from '../../types';
import { printInvoice, downloadInvoiceHtml } from '../../utils/printInvoice';
import { uploadFileToPhpHost } from '../../services/uploaderService';
import { MGLogo } from '../MGLogo';
import { ClientLicensesTab } from './ClientLicensesTab';
import {
  formatCurrency,
  getServicePricing,
  getServiceAvailablePlans,
  getServicePrimaryPlan,
  getPlanDurationLabel,
  PAYMENT_METHODS,
  OFFICIAL_PAYMENT_INFO,
} from '../../utils/pricing';

interface ClientDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onToggleLanguage?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  initialServiceToSubscribe?: Service | null;
  onClearInitialService?: () => void;
}

type ClientPortalTab = 'subscriptions' | 'licenses' | 'invoices' | 'files' | 'messages' | 'catalog' | 'profile';

const getInitialPortalTab = (): ClientPortalTab => {
  try {
    const hash = window.location.hash.toLowerCase();
    if (hash.startsWith('#portal/') || hash.startsWith('#client/')) {
      const tabName = hash.replace(/^#(portal|client)\//, '').split('/')[0] as ClientPortalTab;
      const validTabs: ClientPortalTab[] = ['subscriptions', 'licenses', 'invoices', 'files', 'messages', 'catalog', 'profile'];
      if (validTabs.includes(tabName)) {
        return tabName;
      }
    }
    const saved = localStorage.getItem('mg_client_active_tab') as ClientPortalTab;
    if (saved) return saved;
  } catch {
    // ignore
  }
  return 'subscriptions';
};

export const ClientDashboardModal: React.FC<ClientDashboardModalProps> = ({
  isOpen,
  onClose,
  language,
  onToggleLanguage,
  onOpenAuth,
  initialServiceToSubscribe,
  onClearInitialService,
}) => {
  const isAr = language === 'ar';
  const { user, userProfile, updateProfileData, logout } = useAuth();
  const {
    services,
    subscriptions,
    invoices,
    clientFiles,
    clientDirectMessages,
    clientLicenses,
    settings,
    createSubscription,
    updateSubscription,
    createInvoice,
    uploadClientFile,
    sendClientDirectMessage,
    showToast,
  } = useCms();

  const [activeTab, setActiveTabState] = useState<ClientPortalTab>(getInitialPortalTab);

  const setActiveTab = (tab: ClientPortalTab) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem('mg_client_active_tab', tab);
      localStorage.setItem('mg_last_route', `#portal/${tab}`);
      window.history.replaceState(null, '', `${window.location.pathname}#portal/${tab}`);
    } catch {
      // ignore
    }
  };
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Profile Edit states
  const [name, setName] = useState(userProfile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [company, setCompany] = useState(userProfile?.company || '');
  const [avatar, setAvatar] = useState(userProfile?.avatar || userProfile?.photoURL || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Client File Upload state
  const [isClientUploadOpen, setIsClientUploadOpen] = useState(false);
  const [clientFileTitle, setClientFileTitle] = useState('');
  const [clientFileName, setClientFileName] = useState('');
  const [clientFileUrl, setClientFileUrl] = useState('');
  const [clientFileType, setClientFileType] = useState<ClientFile['fileType']>('pdf');
  const [clientFileSize, setClientFileSize] = useState('1.0 MB');
  const [clientFileNotes, setClientFileNotes] = useState('');
  const [isClientUploading, setIsClientUploading] = useState(false);
  const [isClientServerUploading, setIsClientServerUploading] = useState(false);

  // Direct Message state
  const [clientMsgText, setClientMsgText] = useState('');
  const [isSendingClientMsg, setIsSendingClientMsg] = useState(false);
  const [copiedFileId, setCopiedFileId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Filter subscriptions, invoices, files, and messages for this logged in client
  const clientUid = (userProfile?.uid || user?.uid || '').trim();
  const clientEmail = (userProfile?.email || user?.email || '').trim().toLowerCase();

  const mySubscriptions = subscriptions.filter(
    (s) =>
      (Boolean(clientUid) && Boolean(s.userId) && s.userId === clientUid) ||
      (Boolean(clientEmail) && s.userEmail?.trim().toLowerCase() === clientEmail)
  );

  const myInvoices = invoices.filter(
    (i) =>
      (Boolean(clientUid) && Boolean(i.userId) && i.userId === clientUid) ||
      (Boolean(clientEmail) && i.userEmail?.trim().toLowerCase() === clientEmail)
  );

  const myFiles = clientFiles.filter(
    (f) =>
      (Boolean(clientUid) && Boolean(f.clientId) && f.clientId === clientUid) ||
      (Boolean(clientEmail) && f.userEmail?.trim().toLowerCase() === clientEmail)
  );

  const myMessages = clientDirectMessages
    .filter(
      (m) =>
        (Boolean(clientUid) && Boolean(m.clientId) && m.clientId === clientUid) ||
        (Boolean(clientEmail) && m.userEmail?.trim().toLowerCase() === clientEmail)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const myLicenses = clientLicenses
    .filter(
      (l) =>
        (Boolean(clientUid) && Boolean(l.clientId) && l.clientId === clientUid) ||
        (Boolean(clientEmail) && l.userEmail?.trim().toLowerCase() === clientEmail)
    )
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  // State for Service Catalog cycle selection
  const [selectedCycleMap, setSelectedCycleMap] = useState<Record<string, 'monthly' | 'once' | 'annual'>>({});
  const [subscribingServiceId, setSubscribingServiceId] = useState<string | null>(null);

  // Subscription Confirmation Modal & Cooldown Protection
  interface PendingConfirmSub {
    service: Service;
    cycle: 'monthly' | 'once' | 'annual';
    price: number;
    currency: string;
    paymentMethod: 'instapay' | 'vodafone_cash' | 'bank_transfer' | 'credit_card' | 'cash';
    notes?: string;
    domain?: string;
  }
  const [pendingConfirmSub, setPendingConfirmSub] = useState<PendingConfirmSub | null>(null);
  const [subscriptionCooldown, setSubscriptionCooldown] = useState(0);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const isProcessingSubRef = useRef(false);

  // Domain Editing Modal State for Subscriptions
  const [editingDomainSub, setEditingDomainSub] = useState<ClientSubscription | null>(null);
  const [domainInputValue, setDomainInputValue] = useState<string>('');
  const [isSavingDomain, setIsSavingDomain] = useState<boolean>(false);

  // Message Service Linking State
  const [selectedMessageSubId, setSelectedMessageSubId] = useState<string>('');

  // Profile Avatar Upload State & Ref
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [avatarUploadProgress, setAvatarUploadProgress] = useState(0);

  const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast(isAr ? 'يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP)' : 'Please select a valid image file', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast(isAr ? 'حجم الصورة يجب ألا يتجاوز 10 ميجابايت' : 'Image size must be under 10MB', 'error');
      return;
    }

    setIsAvatarUploading(true);
    setAvatarUploadProgress(10);

    try {
      showToast(isAr ? 'جاري رفع الصورة وتحديث الحساب...' : 'Uploading photo & updating profile...', 'info');
      const result = await uploadFileToPhpHost(
        file,
        settings?.uploadServer,
        (percent) => {
          setAvatarUploadProgress(percent);
        }
      );

      if (result.url) {
        setAvatar(result.url);
        // Automatically save to profile in background so it's instantly preserved
        try {
          await updateProfileData({
            name,
            phone,
            company,
            avatar: result.url,
          });
        } catch {
          // If background save fails, form submit will save it
        }
        showToast(
          isAr ? 'تم رفع وتعيين الصورة الشخصية بنجاح!' : 'Profile picture updated successfully!',
          'success'
        );
      }
    } catch (err: any) {
      showToast(isAr ? 'تعذر رفع الصورة الشخصية' : 'Failed to upload image', 'error');
    } finally {
      setIsAvatarUploading(false);
      setAvatarUploadProgress(0);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
    }
  };

  // Countdown timer for subscription confirmation cooldown
  useEffect(() => {
    if (subscriptionCooldown <= 0) return;
    const timer = setInterval(() => {
      setSubscriptionCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [subscriptionCooldown]);

  // Handle auto-opening confirmation if initialServiceToSubscribe is passed
  useEffect(() => {
    if (initialServiceToSubscribe && isOpen) {
      const availablePlans = getServiceAvailablePlans(initialServiceToSubscribe);
      const userSelected = selectedCycleMap[initialServiceToSubscribe.id];
      const cycle = userSelected && availablePlans.includes(userSelected)
        ? userSelected
        : getServicePrimaryPlan(initialServiceToSubscribe);
      const pricingInfo = getServicePricing(initialServiceToSubscribe, cycle, 'EGP');
      setActiveTab('catalog');
      setPendingConfirmSub({
        service: initialServiceToSubscribe,
        cycle,
        price: pricingInfo.price,
        currency: pricingInfo.currency,
        paymentMethod: 'instapay',
        notes: '',
        domain: '',
      });
      onClearInitialService?.();
    }
  }, [initialServiceToSubscribe, isOpen]);

  if (!isOpen) return null;

  const handleNativeClientFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setClientFileName(file.name);
    if (!clientFileTitle) {
      setClientFileTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf') setClientFileType('pdf');
    else if (['zip', 'rar', 'tar', '7z', 'gz'].includes(ext)) setClientFileType('zip');
    else if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(ext)) setClientFileType('image');
    else if (['js', 'ts', 'jsx', 'tsx', 'html', 'json', 'py'].includes(ext)) setClientFileType('code');
    else if (['xls', 'xlsx', 'csv'].includes(ext)) setClientFileType('excel');
    else if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) setClientFileType('doc');
    else setClientFileType('other');

    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB < 0.1) {
      setClientFileSize(`${Math.round(file.size / 1024)} KB`);
    } else {
      setClientFileSize(`${sizeInMB.toFixed(1)} MB`);
    }

    setIsClientServerUploading(true);
    try {
      showToast(isAr ? 'جاري رفع الملف إلى الخادم...' : 'Uploading file to server...', 'info');
      const result = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (result.url) {
        setClientFileUrl(result.url);
        if (result.fileName) {
          setClientFileName(result.fileName);
        }
        showToast(
          isAr
            ? 'تم رفع الملف بنجاح وتوليد الرابط المباشر!'
            : 'File uploaded and direct link generated!',
          'success'
        );
      }
    } catch {
      showToast(isAr ? 'تعذر الرفع المباشر للخادم' : 'Failed to upload to server', 'error');
    } finally {
      setIsClientServerUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfileData({
        name,
        phone,
        company,
        avatar,
      });
      showToast(isAr ? 'تم تحديث بياناتك بنجاح' : 'Profile updated successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error updating profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleClientFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientFileTitle.trim()) {
      showToast(isAr ? 'يرجى إدخال عنوان الملف' : 'Please enter a file title', 'error');
      return;
    }
    setIsClientUploading(true);
    try {
      await uploadClientFile({
        clientId: clientUid || 'guest-client',
        userEmail: clientEmail || 'client@example.com',
        userName: name || userProfile?.name || 'Client',
        title: clientFileTitle.trim(),
        fileName: clientFileName.trim() || 'document.pdf',
        fileUrl: clientFileUrl.trim() || 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&auto=format&fit=crop&q=80',
        fileType: clientFileType,
        fileSize: clientFileSize,
        category: 'requirements',
        notes: clientFileNotes.trim(),
        uploadedBy: 'client',
        uploaderName: name || userProfile?.name || 'Client',
      });
      showToast(isAr ? 'تم رفع وإرسال الملف للمهندس بنجاح' : 'File uploaded & sent to admin successfully', 'success');
      setClientFileTitle('');
      setClientFileName('');
      setClientFileUrl('');
      setClientFileNotes('');
      setIsClientUploadOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Error uploading file', 'error');
    } finally {
      setIsClientUploading(false);
    }
  };

  const handleSendClientMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientMsgText.trim()) return;
    setIsSendingClientMsg(true);
    try {
      const chosenSub = mySubscriptions.find((s) => s.id === selectedMessageSubId);
      const subSubject = chosenSub
        ? `${isAr ? 'بخصوص:' : 'Re:'} ${chosenSub.serviceTitle[language] || chosenSub.serviceTitle.ar}${chosenSub.domain ? ` (${chosenSub.domain})` : ''}`
        : (isAr ? 'استفسار من المشترك' : 'Client Inquiry');

      await sendClientDirectMessage({
        clientId: clientUid || 'guest-client',
        userEmail: clientEmail || 'client@example.com',
        userName: name || userProfile?.name || 'Client',
        sender: 'client',
        subject: subSubject,
        serviceId: chosenSub ? chosenSub.serviceId : undefined,
        serviceTitle: chosenSub ? (chosenSub.serviceTitle[language] || chosenSub.serviceTitle.ar) : undefined,
        domain: chosenSub?.domain || undefined,
        message: clientMsgText.trim(),
      });
      setClientMsgText('');
      showToast(isAr ? 'تم إرسال رسالتك بنجاح' : 'Message sent successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Error sending message', 'error');
    } finally {
      setIsSendingClientMsg(false);
    }
  };

  const handleOpenEditDomain = (sub: ClientSubscription) => {
    setEditingDomainSub(sub);
    setDomainInputValue(sub.domain || '');
  };

  const handleSaveDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDomainSub) return;
    setIsSavingDomain(true);
    try {
      const cleanedDomain = domainInputValue.trim()
        ? domainInputValue.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '')
        : '';
      await updateSubscription(editingDomainSub.id, {
        domain: cleanedDomain || undefined,
      });
      showToast(
        isAr ? 'تم حفظ وتحديث دومين الخدمة بنجاح' : 'Service domain updated successfully',
        'success'
      );
      setEditingDomainSub(null);
      setDomainInputValue('');
    } catch (err: any) {
      showToast(err.message || 'Error saving domain', 'error');
    } finally {
      setIsSavingDomain(false);
    }
  };

  const handleCopyLink = (file: ClientFile) => {
    navigator.clipboard.writeText(file.fileUrl);
    setCopiedFileId(file.id);
    setTimeout(() => setCopiedFileId(null), 2000);
    showToast(isAr ? 'تم نسخ رابط التحميل' : 'Download link copied', 'info');
  };

  const handleSubscribeService = (service: Service) => {
    if (subscriptionCooldown > 0) {
      showToast(
        isAr
          ? `يرجى الانتظار ${subscriptionCooldown} ثوانٍ قبل تأكيد طلب اشتراك جديد.`
          : `Please wait ${subscriptionCooldown}s before confirming another subscription request.`,
        'info'
      );
      return;
    }
    const availablePlans = getServiceAvailablePlans(service);
    const userSelected = selectedCycleMap[service.id];
    const cycle = userSelected && availablePlans.includes(userSelected)
      ? userSelected
      : getServicePrimaryPlan(service);
    const pricingInfo = getServicePricing(service, cycle, 'EGP');
    setPendingConfirmSub({
      service,
      cycle,
      price: pricingInfo.price,
      currency: pricingInfo.currency,
      paymentMethod: 'instapay',
      notes: '',
      domain: '',
    });
  };

  const handleConfirmSubscription = async () => {
    if (!pendingConfirmSub) return;
    if (isProcessingSubRef.current) return;
    if (subscriptionCooldown > 0) {
      showToast(
        isAr
          ? `يرجى الانتظار ${subscriptionCooldown} ثوانٍ قبل تأكيد الطلب.`
          : `Please wait ${subscriptionCooldown}s before confirming.`,
        'info'
      );
      return;
    }

    isProcessingSubRef.current = true;
    setIsSubscribing(true);

    try {
      const { service, cycle, price, currency, paymentMethod, notes: subNotes, domain: subDomain } = pendingConfirmSub;
      const paymentOpt = PAYMENT_METHODS.find((p) => p.id === paymentMethod) || PAYMENT_METHODS[0];
      const paymentLabel = isAr ? paymentOpt.labelAr : paymentOpt.labelEn;
      const cleanPrice = typeof price === 'number' && !isNaN(price) && price > 0 ? price : 1500;
      const cleanCurrency = currency && currency !== 'USD' && currency !== '$' ? currency : 'EGP';

      const now = new Date();
      const end = new Date();
      if (cycle === 'monthly') end.setMonth(end.getMonth() + 1);
      else if (cycle === 'annual') end.setFullYear(end.getFullYear() + 1);
      else end.setMonth(end.getMonth() + 3); // 3 months project duration

      const rawDomain = subDomain?.trim();
      const domainClean = rawDomain
        ? rawDomain.replace(/^https?:\/\//i, '').replace(/\/$/, '')
        : undefined;

      const subId = await createSubscription({
        userId: clientUid || 'guest',
        userEmail: clientEmail || 'client@example.com',
        userName: name || userProfile?.name || 'Client',
        serviceId: service.id,
        serviceTitle: service.title,
        planType: cycle,
        price: cleanPrice,
        currency: cleanCurrency,
        paymentMethod: paymentOpt.id,
        status: 'active',
        startDate: now.toISOString(),
        endDate: end.toISOString(),
        renewalDate: cycle !== 'once' ? end.toISOString() : undefined,
        autoRenew: cycle !== 'once',
        notes: subNotes?.trim() || undefined,
        domain: domainClean,
      });

      // Auto generate pending invoice with full payment instructions & client notes
      const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const cycleTitle = cycle === 'monthly'
        ? (isAr ? 'اشتراك شهري' : 'Monthly Plan')
        : cycle === 'annual'
        ? (isAr ? 'اشتراك سنوي' : 'Annual Plan')
        : (isAr ? 'تنفيذ وتسليم لمرة واحدة' : 'One-time Project');

      const fullInvoiceNotes = [
        domainClean
          ? (isAr ? `دومين الموقع المرتبط بالخدمة: ${domainClean}` : `Linked Website Domain: ${domainClean}`)
          : null,
        subNotes?.trim()
          ? (isAr ? `ملاحظات وطلبات العميل: ${subNotes.trim()}` : `Client Notes & Requirements: ${subNotes.trim()}`)
          : null,
        isAr
          ? `طريقة التحويل المختارة: ${paymentLabel} | تفاصيل التحويل الفوري: إنستاباي (mgelhon@instapay) أو فودافون كاش (01096123416). يُرجى إرسال إشعار السداد لتأكيد وتفعيل الخدمة.`
          : `Selected Payment Method: ${paymentLabel} | Transfer via InstaPay (mgelhon@instapay) or Mobile Wallet (01096123416).`,
      ]
        .filter(Boolean)
        .join('\n---\n');

      await createInvoice({
        id: invoiceNumber,
        invoiceNumber,
        userId: clientUid || 'guest',
        userEmail: clientEmail || 'client@example.com',
        userName: name || userProfile?.name || 'Client',
        paymentMethod: paymentOpt.id,
        items: [
          {
            description: `${service.title[language] || service.title.ar} (${cycleTitle})`,
            quantity: 1,
            unitPrice: cleanPrice,
            total: cleanPrice,
          },
        ],
        subtotal: cleanPrice,
        tax: 0,
        discount: 0,
        total: cleanPrice,
        currency: cleanCurrency,
        status: 'pending',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        notes: fullInvoiceNotes,
      });

      // Set 5-second cooldown between confirmations
      setSubscriptionCooldown(5);
      setPendingConfirmSub(null);

      showToast(
        isAr
          ? `تم تأكيد الاشتراك في خدمة "${service.title.ar}" وإصدار الفاتورة رقم ${invoiceNumber} بنجاح!`
          : `Subscribed to ${service.title.en} & Invoice ${invoiceNumber} generated!`,
        'success'
      );
      setActiveTab('subscriptions');
    } catch (err: any) {
      showToast(err.message || 'Subscription failed', 'error');
    } finally {
      setIsSubscribing(false);
      isProcessingSubRef.current = false;
    }
  };

  const isAuthenticated = Boolean(user || userProfile);
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const portalNavTabs = [
    {
      id: 'subscriptions' as const,
      icon: Zap,
      label: isAr ? 'اشتراكاتي' : 'My Subscriptions',
      count: mySubscriptions.length,
    },
    {
      id: 'licenses' as const,
      icon: KeyRound,
      label: isAr ? 'أكواد التفعيل والتكوين' : 'Activation Keys & Configs',
      count: myLicenses.length,
      highlight: true,
    },
    {
      id: 'invoices' as const,
      icon: FileText,
      label: isAr ? 'فواتيري وسجل السداد' : 'Invoices & Payments',
      count: myInvoices.length,
    },
    {
      id: 'files' as const,
      icon: FolderOpen,
      label: isAr ? 'صندوق الملفات' : 'My Files & Vault',
      count: myFiles.length,
    },
    {
      id: 'messages' as const,
      icon: MessageSquare,
      label: isAr ? 'المراسلات والدعم' : 'Direct Messages',
      count: myMessages.length,
    },
    {
      id: 'catalog' as const,
      icon: Plus,
      label: isAr ? 'طلب خدمة جديدة' : 'Order Service',
    },
    {
      id: 'profile' as const,
      icon: User,
      label: isAr ? 'الملف الشخصي' : 'My Profile',
    },
  ];

  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-[#08090B] text-slate-900 dark:text-white flex flex-col transition-colors duration-300"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Standalone Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0D0F14]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
              aria-label={isAr ? 'العودة للرئيسية' : 'Back to Home'}
            >
              <MGLogo size="sm" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate font-arabic">
                {isAr ? 'بوابة ولوحة تحكم المشترك' : 'Subscriber Control Portal'}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-[#9297A3] truncate">
                {isAuthenticated
                  ? isAr
                    ? `مرحباً بك، ${name || userProfile?.name || clientEmail || 'عزيزي المشترك'}`
                    : `Welcome back, ${name || userProfile?.name || clientEmail || 'Valued Client'}`
                  : isAr
                  ? 'إدارة اشتراكاتك، أكواد التفعيل، وملفات التكوين'
                  : 'Manage your subscriptions, activation keys & configs'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onToggleLanguage && (
              <button
                type="button"
                onClick={onToggleLanguage}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200 text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                {isAr ? 'EN' : 'عربي'}
              </button>
            )}

            {isAuthenticated && (
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onClose();
                }}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title={isAr ? 'تسجيل الخروج' : 'Sign Out'}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAr ? 'خروج' : 'Sign Out'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/25 transition-all cursor-pointer"
            >
              <BackArrow className="w-3.5 h-3.5" />
              <span>{isAr ? 'العودة للموقع' : 'Back to Site'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Standalone Page Body */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto my-12 p-8 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-xl text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <KeyRound className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white font-arabic">
              {isAr ? 'يرجى تسجيل الدخول للوصول للوحة المشترك' : 'Sign in to access your Subscriber Portal'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9297A3] leading-relaxed">
              {isAr
                ? 'سجّل دخولك للوصول إلى اشتراكاتك، أكواد التفعيل، ملفات تكوين التطبيقات والمواقع، والفواتير.'
                : 'Sign in to view your subscriptions, app/web activation keys, config files, and invoices.'}
            </p>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              {onOpenAuth && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    {isAr ? 'تسجيل الدخول' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 text-xs font-bold transition-all cursor-pointer"
                  >
                    {isAr ? 'حساب جديد' : 'Register'}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Desktop Sidebar / Mobile Scrollable Tabs */}
            <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-24">
              {/* Mobile/Tablet Horizontal Scrollable Nav */}
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                {portalNavTabs.map((tabItem) => {
                  const Icon = tabItem.icon;
                  const isActive = activeTab === tabItem.id;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setActiveTab(tabItem.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/30'
                          : 'bg-white dark:bg-[#111318] text-slate-600 dark:text-[#9297A3] border border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tabItem.label}</span>
                      {typeof tabItem.count === 'number' && tabItem.count > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {tabItem.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Desktop Vertical Sidebar Card */}
              <div className="hidden lg:flex flex-col gap-1.5 p-3 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none">
                {/* Compact Client Profile Summary */}
                <div className="p-3 mb-2 rounded-2xl bg-slate-50 dark:bg-[#08090B] border border-slate-200/80 dark:border-white/5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold overflow-hidden shrink-0">
                    {avatar ? (
                      <img src={avatar} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {name || userProfile?.name || (isAr ? 'المشترك' : 'Subscriber')}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-[#9297A3] truncate font-mono">
                      {clientEmail}
                    </div>
                  </div>
                </div>

                {portalNavTabs.map((tabItem) => {
                  const Icon = tabItem.icon;
                  const isActive = activeTab === tabItem.id;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setActiveTab(tabItem.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/30'
                          : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate font-arabic">{tabItem.label}</span>
                      </div>
                      {typeof tabItem.count === 'number' && tabItem.count > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono shrink-0 ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : tabItem.highlight
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-zinc-300'
                          }`}
                        >
                          {tabItem.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main Content Panel */}
            <div className="flex-1 min-w-0 w-full p-5 sm:p-7 rounded-3xl bg-white dark:bg-[#0F1116] border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none">
          {/* TAB: ACTIVATION KEYS & CONFIG FILES */}
          {activeTab === 'licenses' && (
            <ClientLicensesTab
              licenses={myLicenses}
              language={language}
              onContactSupport={() => setActiveTab('messages')}
              onBrowseServices={() => setActiveTab('catalog')}
              onShowToast={showToast}
            />
          )}

          {/* TAB 1: MY SUBSCRIPTIONS */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr ? 'الخدمات والاشتراكات الفعالة' : 'Active Subscriptions'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#9297A3]">
                    {isAr
                      ? 'متابعة تفاصيل خططك التقنية، مواعيد التجديد، وحالة الخدمة'
                      : 'Manage your active service contracts and renewal schedules'}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs font-bold transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'طلب اشتراك جديد' : 'New Subscription'}</span>
                </button>
              </div>

              {mySubscriptions.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                  <Sparkles className="w-8 h-8 text-indigo-400 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'لا توجد اشتراكات نشطة حالياً' : 'No active subscriptions found'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                    {isAr
                      ? 'يمكنك تصفح قائمة الخدمات المتاحة والاشتراك بضغطة زر واحدة لاختيار الخطة المناسبة لمشروعك.'
                      : 'Explore available services and subscribe to start your digital projects.'}
                  </p>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
                  >
                    {isAr ? 'تصفح باقات الخدمات' : 'Browse Service Packages'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mySubscriptions.map((sub) => {
                    const isActive = sub.status === 'active';
                    return (
                      <div
                        key={sub.id}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                isActive
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                              }`}
                            >
                              {isActive
                                ? isAr
                                  ? 'نشط وفعال'
                                  : 'Active'
                                : isAr
                                ? 'بانتظار التأكيد'
                                : 'Pending'}
                            </span>
                            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {formatCurrency(sub.price, sub.currency || 'EGP', language)}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                            {sub.serviceTitle[language] || sub.serviceTitle.ar}
                          </h4>

                          <div className="space-y-1.5 text-[11px] text-slate-500 dark:text-[#9297A3] mt-3">
                            <div className="flex items-center justify-between">
                              <span>{isAr ? 'نوع المدة:' : 'Cycle:'}</span>
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                {sub.planType === 'monthly'
                                  ? isAr
                                    ? 'شهري (تجديد تلقائي)'
                                    : 'Monthly'
                                  : sub.planType === 'annual'
                                  ? isAr
                                    ? 'سنوي (خصم 20%)'
                                    : 'Annual'
                                  : isAr
                                  ? 'مرة واحدة'
                                  : 'One-time'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>{isAr ? 'تاريخ البداية:' : 'Start Date:'}</span>
                              <span>{new Date(sub.startDate).toLocaleDateString()}</span>
                            </div>
                            {sub.renewalDate && (
                              <div className="flex items-center justify-between text-indigo-600 dark:text-indigo-400 font-medium">
                                <span>{isAr ? 'تاريخ التجديد:' : 'Renewal Date:'}</span>
                                <span>{new Date(sub.renewalDate).toLocaleDateString()}</span>
                              </div>
                            )}

                            {/* Domain Linkage & Edit Row */}
                            <div className="mt-2.5 p-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/[0.08] border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                                  {isAr ? 'الدومين:' : 'Domain:'}
                                </span>
                                {sub.domain ? (
                                  <a
                                    href={sub.domain.startsWith('http') ? sub.domain : `https://${sub.domain}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline truncate"
                                    dir="ltr"
                                  >
                                    {sub.domain}
                                  </a>
                                ) : (
                                  <span className="text-xs text-slate-400 italic">
                                    {isAr ? 'لم يُربط دومين بعد' : 'No domain linked'}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleOpenEditDomain(sub)}
                                className="px-2 py-1 rounded-lg bg-white dark:bg-white/10 hover:bg-indigo-600 hover:text-white text-indigo-600 dark:text-indigo-300 text-[11px] font-bold transition-all border border-indigo-200 dark:border-white/10 flex items-center gap-1 shrink-0 shadow-sm"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{sub.domain ? (isAr ? 'تعديل' : 'Edit') : (isAr ? 'ربط دومين' : 'Add Domain')}</span>
                              </button>
                            </div>

                            {sub.notes && (
                              <div className="mt-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/5">
                                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block mb-0.5">
                                  {isAr ? 'ملاحظاتك المسجلة:' : 'Your Notes:'}
                                </span>
                                <p className="text-[11px] text-slate-700 dark:text-slate-300 italic line-clamp-2">
                                  "{sub.notes}"
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-mono">
                            ID: {sub.id}
                          </span>
                          <button
                            onClick={() => {
                              showToast(
                                isAr
                                  ? 'تم إرسال طلب تجديد الخدمة للمهندس محمد جمعة'
                                  : 'Renewal request sent to Mohamed Gomaa',
                                'success'
                              );
                            }}
                            className="px-3 py-1 text-xs font-semibold rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors"
                          >
                            {isAr ? 'طلب ترقية / تجديد' : 'Renew / Upgrade'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: INVOICES */}
          {activeTab === 'invoices' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr ? 'سجل الفواتير والدفعات المالية' : 'Invoices & Billing History'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#9297A3]">
                    {isAr
                      ? 'عرض وتنزيل فواتير الخدمات الصادرة من محمد جمعة'
                      : 'View and download official invoices issued by Mohamed Gomaa'}
                  </p>
                </div>
              </div>

              {myInvoices.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'لا توجد فواتير مصدرة حالياً' : 'No invoices issued yet'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {isAr
                      ? 'عند الاشتراك في أي خدمة ستظهر الفاتورة الرسمية هنا مع تفاصيل السداد وطرق الدفع.'
                      : 'Official invoices will appear here once you subscribe to a service.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between gap-3 hover:border-indigo-500/40 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-mono text-xs font-bold">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                              {inv.invoiceNumber}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                inv.status === 'paid'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                  : inv.status === 'pending'
                                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {inv.status === 'paid'
                                ? isAr
                                  ? 'مدفوعة'
                                  : 'Paid'
                                : inv.status === 'pending'
                                ? isAr
                                  ? 'بانتظار السداد'
                                  : 'Pending'
                                : isAr
                                ? 'ملغية'
                                : 'Cancelled'}
                            </span>
                          </div>
                          <div className="flex items-center flex-wrap gap-2 mt-1">
                            <p className="text-[11px] text-slate-500 dark:text-[#9297A3]">
                              {inv.items?.[0]?.description || (isAr ? 'خدمات برمجية وتطوير' : 'Software Services')}
                            </p>
                            {inv.paymentMethod && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/10 font-medium">
                                <CreditCard className="w-3 h-3 text-indigo-500 shrink-0" />
                                <span>{inv.paymentMethod}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-end">
                          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                            {formatCurrency(inv.total, inv.currency || 'EGP', language)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {new Date(inv.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => printInvoice(inv, language)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1"
                            title={isAr ? 'طباعة فورية' : 'Print'}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>{isAr ? 'طباعة' : 'Print'}</span>
                          </button>

                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                            title={isAr ? 'معاينة الفاتورة' : 'Preview'}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CLIENT FILES & VAULT */}
          {activeTab === 'files' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-indigo-500" />
                    <span>{isAr ? 'صندوق ملفاتي ومستندات الخدمة' : 'My Files & Project Vault'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#9297A3]">
                    {isAr
                      ? 'كافة العقود، مخرجات البرمجة، التقارير الفنية، وبيانات الدخول المرفقة لك من محمد جمعة (للعرض والطباعة والتنزيل)'
                      : 'All contracts, deliverables, reports, and assets shared with you by Mohamed Gomaa'}
                  </p>
                </div>
              </div>

              {myFiles.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                  <FolderOpen className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isAr ? 'صندوق ملفاتك فارغ حالياً' : 'No files in your vault yet'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                    {isAr
                      ? 'عند تسليم المشاريع أو تجهيز العقود وتقارير الفحص ستجد كافة الملفات متاحة للمعاينة والطباعة والتحميل هنا.'
                      : 'Deliverables, code archives, reports, and contracts will appear here once uploaded by the admin.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {myFiles.map((file) => (
                    <div
                      key={file.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex flex-col justify-between hover:border-indigo-500/40 transition-all space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                            {isAr ? 'مرفق من محمد جمعة' : 'From Mohamed Gomaa'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {file.fileSize || '-'}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                          {file.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-[#9297A3] font-mono mt-0.5 truncate">
                          {file.fileName}
                        </p>

                        {file.notes && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 bg-white/50 dark:bg-white/5 p-2 rounded-xl border border-slate-100 dark:border-white/5 leading-relaxed">
                            {file.notes}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex items-center justify-between flex-wrap gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(file.createdAt).toLocaleDateString()}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {/* Copy Link */}
                          <button
                            onClick={() => handleCopyLink(file)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                            title={isAr ? 'نسخ الرابط' : 'Copy link'}
                          >
                            {copiedFileId === file.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* View (معاينة) */}
                          {file.fileUrl && (
                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-medium transition-colors"
                              title={isAr ? 'معاينة الملف' : 'View File'}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{isAr ? 'معاينة' : 'View'}</span>
                            </a>
                          )}

                          {/* Print (طباعة) */}
                          {file.fileUrl && (
                            <button
                              onClick={() => {
                                const w = window.open(file.fileUrl, '_blank');
                                if (w) {
                                  w.focus();
                                  setTimeout(() => {
                                    try {
                                      w.print();
                                    } catch (e) {
                                      console.log(e);
                                    }
                                  }, 800);
                                }
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-medium transition-colors"
                              title={isAr ? 'طباعة الملف' : 'Print File'}
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>{isAr ? 'طباعة' : 'Print'}</span>
                            </button>
                          )}

                          {/* Download (تحميل / تنزيل) */}
                          {file.fileUrl && (
                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              download={file.fileName || true}
                              className="flex items-center gap-1 px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs"
                              title={isAr ? 'تحميل الملف' : 'Download File'}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{isAr ? 'تنزيل' : 'Download'}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: DIRECT MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-500" />
                    <span>{isAr ? 'المراسلات والتحديثات المباشرة' : 'Direct Messages & Updates'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#9297A3]">
                    {isAr
                      ? 'قناة تواصل فورية مباشرة مع محمد جمعة لطلب تعديلات أو استفسارات'
                      : 'Direct communication thread with Mohamed Gomaa'}
                  </p>
                </div>
              </div>

              {/* Message Composer */}
              <form onSubmit={handleSendClientMessage} className="space-y-3">
                {mySubscriptions.length > 0 && (
                  <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.03] border border-indigo-100 dark:border-white/10 space-y-1.5 text-start">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{isAr ? 'الخدمة المتعلقة بالرسالة:' : 'Related Service & Domain:'}</span>
                      </label>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                        {isAr ? 'اختياري للرسائل العامة' : 'Optional for general inquiries'}
                      </span>
                    </div>

                    <select
                      value={selectedMessageSubId}
                      onChange={(e) => setSelectedMessageSubId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#08090B] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-sans"
                    >
                      <option value="">
                        {isAr
                          ? '— استفسار عام (غير مرتبط بخدمة معينة) —'
                          : '— General Inquiry (Not tied to a specific service) —'}
                      </option>
                      {mySubscriptions.map((sub) => {
                        const title = sub.serviceTitle[language] || sub.serviceTitle.ar;
                        const domainText = sub.domain ? ` [${isAr ? 'الدومين' : 'Domain'}: ${sub.domain}]` : ` [${isAr ? 'بدون دومين' : 'No domain'}]`;
                        return (
                          <option key={sub.id} value={sub.id}>
                            {title} {domainText}
                          </option>
                        );
                      })}
                    </select>

                    {selectedMessageSubId && (() => {
                      const activeSub = mySubscriptions.find((s) => s.id === selectedMessageSubId);
                      if (!activeSub) return null;
                      return (
                        <div className="flex items-center gap-2 pt-0.5 text-[11px] text-indigo-600 dark:text-indigo-400 flex-wrap">
                          <span className="font-semibold">{activeSub.serviceTitle[language] || activeSub.serviceTitle.ar}</span>
                          {activeSub.domain ? (
                            <span className="font-mono bg-indigo-500/10 px-2.5 py-0.5 rounded-full flex items-center gap-1 text-xs" dir="ltr">
                              <Globe className="w-3 h-3 text-indigo-500" />
                              <span>{activeSub.domain}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">
                              {isAr ? 'لم يُربط دومين بعد' : 'No domain linked'}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                <div className="relative">
                  <textarea
                    rows={3}
                    required
                    value={clientMsgText}
                    onChange={(e) => setClientMsgText(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اكتب رسالتك أو استفسارك أو طلب التعديل هنا...'
                        : 'Type your message, inquiry or feedback here...'
                    }
                    className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={isSendingClientMsg || !clientMsgText.trim()}
                    className="absolute end-3 bottom-3 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/25 disabled:opacity-50"
                  >
                    {isSendingClientMsg ? (
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>{isAr ? 'إرسال' : 'Send'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Messages History */}
              <div className="space-y-3 pt-2">
                {myMessages.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                    <MessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {isAr ? 'لا توجد رسائل سابقة' : 'No messages yet'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {isAr
                        ? 'يمكنك كتابة أي استفسار أعلاه للتواصل المباشر مع محمد جمعة.'
                        : 'Send a message above to start a conversation.'}
                    </p>
                  </div>
                ) : (
                  myMessages.map((msg) => {
                    const isFromAdmin = msg.sender === 'admin';
                    return (
                      <div
                        key={msg.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isFromAdmin
                            ? 'bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/40 ms-0 me-6 sm:me-12'
                            : 'bg-white dark:bg-white/[0.03] border-slate-200 dark:border-white/10 ms-6 sm:ms-12 me-0'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isFromAdmin
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {isFromAdmin ? (isAr ? 'محمد جمعة' : 'Mohamed Gomaa') : (isAr ? 'أنت' : 'You')}
                            </span>
                            {msg.subject && (
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {msg.subject}
                              </span>
                            )}
                            {msg.serviceTitle && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold border border-indigo-500/20">
                                <Layers className="w-2.5 h-2.5" />
                                <span>{msg.serviceTitle}</span>
                              </span>
                            )}
                            {msg.domain && (
                              <a
                                href={msg.domain.startsWith('http') ? msg.domain : `https://${msg.domain}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/20 hover:underline"
                                dir="ltr"
                              >
                                <Globe className="w-2.5 h-2.5" />
                                <span>{msg.domain}</span>
                              </a>
                            )}
                          </div>

                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {msg.message}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 5: CATALOG & SERVICE SUBSCRIPTION */}
          {activeTab === 'catalog' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isAr ? 'كتالوج الخدمات والاشتراكات التقنية' : 'Service Packages & Durations'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#9297A3]">
                    {isAr
                      ? 'اختر الخدمة والمدة الزمنية المناسبة لمشروعك (شهرياً، لمرة واحدة، أو سنوياً)'
                      : 'Select your preferred duration: Monthly, Once, or Annual'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map((service) => {
                  const availablePlans = getServiceAvailablePlans(service);
                  const userSelected = selectedCycleMap[service.id];
                  const currentCycle = userSelected && availablePlans.includes(userSelected)
                    ? userSelected
                    : getServicePrimaryPlan(service);
                  const pricingInfo = getServicePricing(service, currentCycle, 'EGP');
                  const durationText = getPlanDurationLabel(service, currentCycle, language);

                  return (
                    <div
                      key={service.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex flex-col justify-between hover:border-indigo-500/40 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                            {service.tag}
                          </span>
                          {availablePlans.length === 1 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                              {availablePlans[0] === 'once'
                                ? (isAr ? 'دفع لمرة واحدة' : 'One-time')
                                : availablePlans[0] === 'annual'
                                ? (isAr ? 'سنوي' : 'Annual')
                                : (isAr ? 'شهري' : 'Monthly')}
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                          {service.title[language] || service.title.ar}
                        </h4>

                        <p className="text-xs text-slate-500 dark:text-[#9297A3] line-clamp-2 leading-relaxed mb-3">
                          {service.description[language] || service.description.ar}
                        </p>

                        {/* Duration Selector adapted to service available plans */}
                        {availablePlans.length === 1 ? (
                          <div className="p-2.5 bg-indigo-50/70 dark:bg-white/[0.03] border border-indigo-100 dark:border-white/5 rounded-xl mb-3 space-y-1">
                            <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
                              <span className="flex items-center gap-1.5">
                                {availablePlans[0] === 'once' ? '⚡ ' : availablePlans[0] === 'annual' ? '🌟 ' : '🔄 '}
                                {availablePlans[0] === 'once'
                                  ? (isAr ? 'نظام الخدمة: تسليم نهائي لمرة واحدة' : 'Plan: One-Time Delivery')
                                  : availablePlans[0] === 'annual'
                                  ? (isAr ? 'نظام الخدمة: اشتراك سنوي شامل' : 'Plan: Annual Subscription')
                                  : (isAr ? 'نظام الخدمة: اشتراك شهري مرن' : 'Plan: Monthly Plan')}
                              </span>
                              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                {isAr ? 'خطة محددة' : 'Fixed Plan'}
                              </span>
                            </div>
                            {durationText && (
                              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                                {durationText}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="mb-3 space-y-1.5">
                            <div className="p-1 bg-slate-200/70 dark:bg-white/5 rounded-xl flex items-center text-[11px] font-semibold gap-1">
                              {availablePlans.map((planKey) => {
                                const isSelected = currentCycle === planKey;
                                const label = planKey === 'monthly'
                                  ? (isAr ? 'شهري' : 'Monthly')
                                  : planKey === 'once'
                                  ? (isAr ? 'مرة واحدة' : 'Once')
                                  : (isAr ? 'سنوي (خصم)' : 'Annual');
                                return (
                                  <button
                                    key={planKey}
                                    type="button"
                                    onClick={() =>
                                      setSelectedCycleMap((prev) => ({ ...prev, [service.id]: planKey }))
                                    }
                                    className={`flex-1 py-1 rounded-lg transition-all ${
                                      isSelected
                                        ? 'bg-indigo-600 text-white shadow-sm font-bold'
                                        : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                            {durationText && (
                              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium px-1 flex items-center gap-1">
                                <Clock className="w-3 h-3 shrink-0" />
                                <span className="truncate">{durationText}</span>
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Pricing & Subscribe action */}
                      <div className="pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                        <div>
                          <div className="text-base font-bold text-slate-900 dark:text-white font-mono">
                            {formatCurrency(pricingInfo.price, pricingInfo.currency, language)}{' '}
                            <span className="text-[11px] text-slate-400 font-normal">
                              {currentCycle === 'monthly'
                                ? isAr
                                  ? '/ شهر'
                                  : '/ mo'
                                : currentCycle === 'annual'
                                ? isAr
                                  ? '/ سنة'
                                  : '/ yr'
                                : isAr
                                ? 'مشروع كامل'
                                : 'full project'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSubscribeService(service)}
                          disabled={isSubscribing || subscriptionCooldown > 0}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/25 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {subscriptionCooldown > 0 ? (
                            <>
                              <Clock className="w-3.5 h-3.5" />
                              <span>{isAr ? `انتظر (${subscriptionCooldown} ث)` : `Wait (${subscriptionCooldown}s)`}</span>
                            </>
                          ) : (
                            <>
                              <Zap className="w-3.5 h-3.5" />
                              <span>{isAr ? 'الاشتراك الآن' : 'Subscribe Now'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-xl mx-auto space-y-4">
              <div className="text-center pb-2">
                <div
                  onClick={() => !isAvatarUploading && avatarInputRef.current?.click()}
                  className="relative group cursor-pointer w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-2xl flex items-center justify-center mx-auto mb-2 shadow-lg shadow-indigo-600/30 overflow-hidden ring-4 ring-white dark:ring-[#0F1116]"
                  title={isAr ? 'انقر لتغيير الصورة الشخصية' : 'Click to change profile picture'}
                >
                  {avatar ? (
                    <img src={avatar} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{name.charAt(0).toUpperCase() || 'U'}</span>
                  )}
                  {/* Camera overlay on hover */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                    <Camera className="w-5 h-5" />
                    <span className="text-[9px] font-bold mt-0.5">{isAr ? 'تغيير' : 'Change'}</span>
                  </div>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {name || (isAr ? 'عضو مشترك' : 'Subscriber')}
                </h4>
                <p className="text-xs text-slate-500 font-mono">{userProfile?.email || user?.email}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                  {isAr ? 'الاسم بالكامل' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full ps-10 pe-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'رقم الهاتف / الواتساب' : 'Phone / WhatsApp'}
                  </label>
                  <div className="relative">
                    <Phone className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+20 10..."
                      className="w-full ps-10 pe-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'الشركة أو المؤسسة' : 'Company / Organization'}
                  </label>
                  <div className="relative">
                    <Building className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={isAr ? 'اسم الشركة' : 'Company Name'}
                      className="w-full ps-10 pe-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Profile Avatar Upload Form - URL input removed, shows progress bar only */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-[#C5C9D3]">
                  {isAr ? 'الصورة الشخصية' : 'Profile Picture'}
                </label>

                {/* Hidden Native File Input */}
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                  onChange={handleAvatarFileSelect}
                  className="hidden"
                />

                {isAvatarUploading ? (
                  /* Shows ONLY the progress bar during upload, strictly as requested */
                  <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      <span className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        {isAr ? 'جاري رفع الصورة وتحديث الحساب...' : 'Uploading photo & updating profile...'}
                      </span>
                      <span className="font-mono">{avatarUploadProgress}%</span>
                    </div>
                    {/* Upload Progress Bar */}
                    <div className="w-full h-2.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-200 rounded-full"
                        style={{ width: `${avatarUploadProgress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                      {isAr ? 'يرجى الانتظار حتى اكتمال المعالجة...' : 'Please wait while your image is being uploaded...'}
                    </p>
                  </div>
                ) : (
                  /* File Upload Dropzone / Trigger - NO URL input shown! */
                  <div
                    onClick={() => avatarInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const droppedFile = e.dataTransfer.files?.[0];
                      if (droppedFile && avatarInputRef.current) {
                        const dataTransfer = new DataTransfer();
                        dataTransfer.items.add(droppedFile);
                        avatarInputRef.current.files = dataTransfer.files;
                        handleAvatarFileSelect({ target: avatarInputRef.current } as any);
                      }
                    }}
                    className="group cursor-pointer p-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-indigo-500/60 dark:hover:border-indigo-400/60 bg-slate-50/70 dark:bg-white/[0.02] hover:bg-indigo-50/30 dark:hover:bg-indigo-500/[0.03] transition-all flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {avatar
                            ? (isAr ? 'تغيير الصورة الشخصية الحالية' : 'Change current profile picture')
                            : (isAr ? 'رفع صورة شخصية من جهازك' : 'Upload profile picture from device')}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {isAr
                            ? 'انقر لتحديد ملف صورة أو اسحب الصورة هنا (PNG, JPG, WEBP)'
                            : 'Click to select or drag & drop (PNG, JPG, WEBP)'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        avatarInputRef.current?.click();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 transition-colors shadow-sm"
                    >
                      {isAr ? 'اختيار صورة' : 'Browse'}
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/25 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {savingProfile ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isAr ? 'حفظ التعديلات' : 'Save Changes'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
            </div>
          </div>
        )}

        {/* INVOICE VIEWER / PRINTABLE MODAL */}
        <AnimatePresence>
          {selectedInvoice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-[#12151C] w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
                dir={isAr ? 'rtl' : 'ltr'}
              >
                {/* Print/View Header */}
                <div className="flex items-start justify-between pb-6 border-b border-slate-200 dark:border-white/10">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                      {isAr ? 'فاتورة خدمات رقمية' : 'Digital Services Invoice'}
                    </h3>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-mono font-bold mt-1">
                      {selectedInvoice.invoiceNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => printInvoice(selectedInvoice, language)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{isAr ? 'طباعة الفاتورة' : 'Print Invoice'}</span>
                    </button>
                    <button
                      onClick={() => downloadInvoiceHtml(selectedInvoice, language)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تحميل' : 'Download'}</span>
                    </button>
                    <button
                      onClick={() => setSelectedInvoice(null)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Client & Issuer Details */}
                <div className="grid grid-cols-2 gap-4 py-6 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      {isAr ? 'مقدم الخدمة:' : 'Issued By:'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white block">
                      {isAr ? 'محمد جمعة' : 'Mohamed Gomaa'}
                    </span>
                    <span className="text-slate-500 dark:text-[#9297A3] block">
                      Senior Full-Stack & Digital Architect
                    </span>
                    <span className="text-slate-500 dark:text-[#9297A3] block font-mono">
                      mohamed.elhon@gmail.com
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      {isAr ? 'العميل المشترك:' : 'Billed To:'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white block">
                      {selectedInvoice.userName || name}
                    </span>
                    <span className="text-slate-500 dark:text-[#9297A3] block font-mono">
                      {selectedInvoice.userEmail}
                    </span>
                    <span className="text-slate-500 dark:text-[#9297A3] block">
                      {isAr ? 'تاريخ الاستحقاق:' : 'Due Date:'}{' '}
                      {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                    </span>
                    {selectedInvoice.paymentMethod && (
                      <span className="text-slate-700 dark:text-slate-200 block font-semibold mt-1 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>{isAr ? 'طريقة الدفع:' : 'Payment Method:'} {selectedInvoice.paymentMethod}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden mb-6">
                  <table className="w-full text-xs text-start">
                    <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300">
                      <tr>
                        <th className="p-3 text-start">{isAr ? 'بيان الخدمة' : 'Description'}</th>
                        <th className="p-3 text-center">{isAr ? 'الكمية' : 'Qty'}</th>
                        <th className="p-3 text-end">{isAr ? 'السعر' : 'Unit Price'}</th>
                        <th className="p-3 text-end">{isAr ? 'الإجمالي' : 'Total'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                      {selectedInvoice.items?.map((item, idx) => (
                        <tr key={idx} className="text-slate-700 dark:text-slate-300">
                          <td className="p-3 font-medium">{item.description}</td>
                          <td className="p-3 text-center font-mono">{item.quantity}</td>
                          <td className="p-3 text-end font-mono">
                            {formatCurrency(item.unitPrice, selectedInvoice.currency || 'EGP', language)}
                          </td>
                          <td className="p-3 text-end font-mono font-bold">
                            {formatCurrency(item.total, selectedInvoice.currency || 'EGP', language)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Total Summary */}
                <div className="flex justify-end mb-6">
                  <div className="w-72 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>{isAr ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                      <span className="font-mono">{formatCurrency(selectedInvoice.subtotal, selectedInvoice.currency || 'EGP', language)}</span>
                    </div>
                    {selectedInvoice.discount ? (
                      <div className="flex justify-between text-emerald-500">
                        <span>{isAr ? 'الخصم المطبق:' : 'Discount:'}</span>
                        <span className="font-mono">-{formatCurrency(selectedInvoice.discount, selectedInvoice.currency || 'EGP', language)}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between font-bold text-base text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-white/10">
                      <span>{isAr ? 'الإجمالي النهائي:' : 'Total Amount:'}</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">
                        {formatCurrency(selectedInvoice.total, selectedInvoice.currency || 'EGP', language)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Official Transfer & Payment Methods Info Box */}
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.03] border border-indigo-100 dark:border-white/10 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <Wallet className="w-4 h-4" />
                      {isAr ? 'وسائل التحويل المعتمدة لسداد الفاتورة:' : 'Approved Payment & Transfer Accounts:'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      {isAr ? 'تحويل لحظي فوري' : 'Instant Transfer'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-black/20 border border-slate-200/80 dark:border-white/5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
                          ⚡ {isAr ? 'إنستاباي (InstaPay)' : 'InstaPay'}
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(OFFICIAL_PAYMENT_INFO.instapayIpa);
                            setCopiedKey('instapay');
                            setTimeout(() => setCopiedKey(null), 2000);
                          }}
                          className="text-[10px] text-indigo-600 hover:text-indigo-700 font-semibold"
                        >
                          {copiedKey === 'instapay' ? (isAr ? '✓ تم النسخ' : 'Copied') : (isAr ? 'نسخ الـ IPA' : 'Copy IPA')}
                        </button>
                      </div>
                      <p className="font-mono text-slate-600 dark:text-slate-300 select-all">{OFFICIAL_PAYMENT_INFO.instapayIpa}</p>
                      <p className="text-[10px] text-slate-400">{isAr ? 'الاسم: محمد جمعة | هاتف: 01096123416' : 'Mohamed Gomaa | 01096123416'}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-black/20 border border-slate-200/80 dark:border-white/5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
                          📱 {isAr ? 'المحافظ الذكية (فودافون كاش)' : 'Mobile Wallets'}
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(OFFICIAL_PAYMENT_INFO.walletPhone);
                            setCopiedKey('wallet');
                            setTimeout(() => setCopiedKey(null), 2000);
                          }}
                          className="text-[10px] text-indigo-600 hover:text-indigo-700 font-semibold"
                        >
                          {copiedKey === 'wallet' ? (isAr ? '✓ تم النسخ' : 'Copied') : (isAr ? 'نسخ الرقم' : 'Copy Number')}
                        </button>
                      </div>
                      <p className="font-mono text-slate-600 dark:text-slate-300 select-all">{OFFICIAL_PAYMENT_INFO.walletPhone}</p>
                      <p className="text-[10px] text-slate-400">{isAr ? 'فودافون كاش / اتصالات / أورانج / وي' : 'Vodafone / Etisalat / Orange / WE'}</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                    {isAr
                      ? 'بعد إتمام التحويل، يرجى إرفاق إشعار السداد في قسم الملفات أو إرسال لقطة شاشة عبر واتساب (01096123416) لاعتماد الفاتورة فورياً.'
                      : 'After payment, please upload receipt in files or send via WhatsApp (01096123416) for instant activation.'}
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Subscription Confirmation Modal with Duration & Payment Method Selection */}
        <AnimatePresence>
          {pendingConfirmSub && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#0E1015] border border-slate-200 dark:border-white/10 p-5 sm:p-6 shadow-2xl space-y-4 text-start my-auto"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {isAr ? 'تأكيد طلب الاشتراك واختيار الدفع' : 'Confirm Subscription & Select Payment'}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isAr ? 'حدد مدة الاشتراك ووسيلة التحويل لإصدار الفاتورة التلقائية' : 'Select plan duration & payment method for invoice'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => !isSubscribing && setPendingConfirmSub(null)}
                    disabled={isSubscribing}
                    className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors disabled:opacity-30"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Service Name Banner */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 block mb-0.5">
                      {isAr ? 'الخدمة المختارة' : 'Selected Service'}
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      {pendingConfirmSub.service.title[language] || pendingConfirmSub.service.title.ar}
                    </h5>
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {pendingConfirmSub.service.tag}
                  </span>
                </div>

                {/* STEP 1: Select Subscription Duration & Type per Service Data */}
                {(() => {
                  const servicePlans = getServiceAvailablePlans(pendingConfirmSub.service);
                  const currentPlanDuration = getPlanDurationLabel(pendingConfirmSub.service, pendingConfirmSub.cycle, language);

                  return (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {servicePlans.length === 1
                            ? (isAr ? '1. نظام وخطة الخدمة المعتمدة:' : '1. Approved Plan for this Service:')
                            : (isAr ? '1. اختر مدة ونظام الاشتراك المتاح:' : '1. Select Available Plan Duration:')}
                        </label>
                        {servicePlans.length === 1 && (
                          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full">
                            {isAr ? 'خطة محددة للخدمة' : 'Fixed Service Plan'}
                          </span>
                        )}
                      </div>

                      {servicePlans.length === 1 ? (
                        <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.03] border border-indigo-100 dark:border-white/10 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              {servicePlans[0] === 'once' ? '⚡ ' : servicePlans[0] === 'annual' ? '🌟 ' : '🔄 '}
                              {servicePlans[0] === 'once'
                                ? (isAr ? 'تنفيذ وتسليم لمرة واحدة (One-Time Project)' : 'One-Time Project Delivery')
                                : servicePlans[0] === 'annual'
                                ? (isAr ? 'اشتراك سنوي شامل (Annual Plan)' : 'Annual Subscription')
                                : (isAr ? 'اشتراك شهري مرن (Monthly Plan)' : 'Monthly Subscription')}
                            </span>
                            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {formatCurrency(pendingConfirmSub.price, pendingConfirmSub.currency, language)}
                            </span>
                          </div>
                          {currentPlanDuration && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                              {currentPlanDuration}
                            </p>
                          )}
                          {pendingConfirmSub.service.pricing?.billingNote?.[language] && (
                            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium pt-0.5">
                              ✓ {pendingConfirmSub.service.pricing.billingNote[language]}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className={`grid ${servicePlans.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                            {servicePlans.map((cycleKey) => {
                              const pricingForCycle = getServicePricing(pendingConfirmSub.service, cycleKey, 'EGP');
                              const isSelected = pendingConfirmSub.cycle === cycleKey;
                              const label = cycleKey === 'monthly'
                                ? (isAr ? 'شهرياً' : 'Monthly')
                                : cycleKey === 'once'
                                ? (isAr ? 'مرة واحدة' : 'One-time')
                                : (isAr ? 'سنوي (خصم)' : 'Annual');

                              return (
                                <button
                                  key={cycleKey}
                                  type="button"
                                  onClick={() => {
                                    setPendingConfirmSub((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            cycle: cycleKey,
                                            price: pricingForCycle.price,
                                            currency: pricingForCycle.currency,
                                          }
                                        : null
                                    );
                                  }}
                                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                                    isSelected
                                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20 font-bold'
                                      : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-indigo-500/40'
                                  }`}
                                >
                                  <span className="text-[11px] font-bold">{label}</span>
                                  <span className={`text-[10px] font-mono ${isSelected ? 'text-indigo-100 font-bold' : 'text-slate-500 dark:text-slate-400'}`}>
                                    {formatCurrency(pricingForCycle.price, pricingForCycle.currency, language)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {currentPlanDuration && (
                            <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium px-1 flex items-center gap-1">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span className="truncate">{currentPlanDuration}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* STEP 2: Select Payment Method */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-indigo-500" />
                    {isAr ? '2. اختر وسيلة التحويل والدفع:' : '2. Select Payment / Transfer Method:'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {PAYMENT_METHODS.map((pm) => {
                      const isSelected = pendingConfirmSub.paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => {
                            setPendingConfirmSub((prev) =>
                              prev ? { ...prev, paymentMethod: pm.id } : null
                            );
                          }}
                          className={`p-2.5 rounded-xl border text-start transition-all flex items-start gap-2.5 ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500/30'
                              : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full mt-0.5 shrink-0 flex items-center justify-center border ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300 dark:border-white/20 bg-transparent'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <p className={`text-xs font-bold truncate ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                {isAr ? pm.labelAr.split('—')[0].trim() : pm.labelEn}
                              </p>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {isAr ? pm.badgeAr : pm.badgeEn}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Instant Transfer Details Box based on selected method */}
                <div className="p-3.5 rounded-2xl bg-indigo-500/[0.06] dark:bg-indigo-500/[0.08] border border-indigo-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      ⚡ {isAr ? 'بيانات التحويل الفوري المعتمدة:' : 'Instant Transfer Account Details:'}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      {isAr ? 'بدون رسوم تحويل' : 'Zero Fees'}
                    </span>
                  </div>

                  {pendingConfirmSub.paymentMethod === 'instapay' ? (
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-black/30 border border-indigo-200 dark:border-white/10">
                        <div>
                          <span className="text-[10px] text-slate-400 block">{isAr ? 'عنوان الدفع اللحظي (IPA):' : 'InstaPay Address (IPA):'}</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                            {OFFICIAL_PAYMENT_INFO.instapayIpa}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(OFFICIAL_PAYMENT_INFO.instapayIpa);
                            setCopiedKey('sub_ipa');
                            setTimeout(() => setCopiedKey(null), 2000);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-700 transition-colors"
                        >
                          {copiedKey === 'sub_ipa' ? (isAr ? '✓ تم النسخ' : 'Copied') : (isAr ? 'نسخ الـ IPA' : 'Copy')}
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-black/30 border border-indigo-200 dark:border-white/10">
                        <div>
                          <span className="text-[10px] text-slate-400 block">{isAr ? 'رقم الهاتف المسجل بإنستاباي:' : 'InstaPay Mobile Phone:'}</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                            {OFFICIAL_PAYMENT_INFO.instapayPhone}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(OFFICIAL_PAYMENT_INFO.instapayPhone);
                            setCopiedKey('sub_phone');
                            setTimeout(() => setCopiedKey(null), 2000);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-700 transition-colors"
                        >
                          {copiedKey === 'sub_phone' ? (isAr ? '✓ تم النسخ' : 'Copied') : (isAr ? 'نسخ الرقم' : 'Copy')}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {isAr ? 'المستفيد: محمد جمعة (Mohamed Gomaa) — يتم التحويل لحظياً بدون أي عمولات.' : 'Beneficiary: Mohamed Gomaa — Instant zero-fee transfer.'}
                      </p>
                    </div>
                  ) : pendingConfirmSub.paymentMethod === 'vodafone_cash' ? (
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-black/30 border border-indigo-200 dark:border-white/10">
                        <div>
                          <span className="text-[10px] text-slate-400 block">{isAr ? 'رقم المحفظة الإلكترونية (فودافون كاش):' : 'Vodafone Cash Wallet:'}</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                            {OFFICIAL_PAYMENT_INFO.walletPhone}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(OFFICIAL_PAYMENT_INFO.walletPhone);
                            setCopiedKey('sub_wallet');
                            setTimeout(() => setCopiedKey(null), 2000);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-700 transition-colors"
                        >
                          {copiedKey === 'sub_wallet' ? (isAr ? '✓ تم النسخ' : 'Copied') : (isAr ? 'نسخ الرقم' : 'Copy')}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {isAr ? 'متاح أيضاً الاستقبال من محافظ اتصالات كاش، أورانج كاش، ومحفظة وي (WE Pay).' : 'Accepts transfers from Vodafone, Etisalat, Orange, and WE wallets.'}
                      </p>
                    </div>
                  ) : pendingConfirmSub.paymentMethod === 'bank_transfer' ? (
                    <div className="space-y-1 text-[11px]">
                      <div className="p-2 rounded-xl bg-white dark:bg-black/30 border border-indigo-200 dark:border-white/10 space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-400">{isAr ? 'البنك:' : 'Bank:'}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{OFFICIAL_PAYMENT_INFO.bankName}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">{isAr ? 'الآيبان (IBAN):' : 'IBAN:'}</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(OFFICIAL_PAYMENT_INFO.iban);
                              setCopiedKey('sub_iban');
                              setTimeout(() => setCopiedKey(null), 2000);
                            }}
                            className="font-mono text-[10px] text-indigo-600 hover:text-indigo-700 font-bold"
                          >
                            {copiedKey === 'sub_iban' ? (isAr ? '✓ تم نسخ IBAN' : 'Copied') : OFFICIAL_PAYMENT_INFO.iban}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isAr
                        ? 'سيتم تزويدك برابط السداد الإلكتروني المعتمد أو ترتيب السداد الفوري فور تأكيد الطلب.'
                        : 'You will receive the payment details and invoice immediately after confirmation.'}
                    </p>
                  )}
                </div>

                {/* STEP 3: Website Domain Linking */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-indigo-500" />
                      {isAr ? '3. دومين الموقع المرتبط بالخدمة (Domain):' : '3. Linked Website Domain:'}
                    </label>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                      {isAr ? 'اختياري (يمكن إضافته أو تعديله لاحقاً)' : 'Optional (Can be edited anytime)'}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono select-none">
                      https://
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      value={pendingConfirmSub.domain || ''}
                      onChange={(e) =>
                        setPendingConfirmSub((prev) =>
                          prev ? { ...prev, domain: e.target.value } : null
                        )
                      }
                      placeholder="example.com"
                      className="w-full ps-16 pe-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-all text-start"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {isAr
                      ? '💡 أدخل دومين موقعك لربطه بالخدمة وتقديم الدعم الفني المباشر له. يمكنك تعديل الدومين في أي وقت لاحقاً.'
                      : '💡 Enter your site domain to link it with this service for direct support. You can update it later.'}
                  </p>
                </div>

                {/* STEP 4: Client Notes & Additional Requests */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileEdit className="w-3.5 h-3.5 text-indigo-500" />
                      {isAr ? '4. ملاحظات أو طلبات إضافية على الخدمة:' : '4. Notes or Additional Requests:'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {isAr ? 'اختياري' : 'Optional'}
                    </span>
                  </label>
                  <textarea
                    rows={3}
                    value={pendingConfirmSub.notes || ''}
                    onChange={(e) =>
                      setPendingConfirmSub((prev) =>
                        prev ? { ...prev, notes: e.target.value } : null
                      )
                    }
                    placeholder={
                      isAr
                        ? 'اكتب هنا أي ملاحظات، متطلبات مخصصة، مواعيد مفضلة، أو تفاصيل تريد أن يراعيها محمد جمعة عند التنفيذ...'
                        : 'Enter any notes, custom requirements, preferred timelines, or specific instructions for execution...'
                    }
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-all resize-none leading-relaxed"
                  />
                </div>

                {/* Final Price Summary Box */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      {isAr ? 'إجمالي المبلغ المستحق في الفاتورة:' : 'Total Amount Due:'}
                    </span>
                    <span className="text-[10px] text-indigo-500 font-semibold">
                      {isAr ? 'شامل كافة المميزات والدعم الفني المباشر' : 'Includes all features & technical support'}
                    </span>
                  </div>
                  <div className="text-end">
                    <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
                      {formatCurrency(pendingConfirmSub.price, pendingConfirmSub.currency || 'EGP', language)}
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      {pendingConfirmSub.cycle === 'monthly'
                        ? (isAr ? 'تجديد شهري' : 'Monthly renew')
                        : pendingConfirmSub.cycle === 'annual'
                        ? (isAr ? 'اشتراك سنوي كامل' : 'Annual subscription')
                        : (isAr ? 'دفعة تنفيذ واحدة' : 'One-time payment')}
                    </span>
                  </div>
                </div>

                {/* Cooldown / Waiting time Notice */}
                {subscriptionCooldown > 0 ? (
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2.5 text-xs text-amber-600 dark:text-amber-400">
                    <Clock className="w-4 h-4 shrink-0 animate-pulse text-amber-500" />
                    <div>
                      <p className="font-bold">
                        {isAr
                          ? `وقت انتظار الأمان نشط: (${subscriptionCooldown} ثوانٍ متبقية)`
                          : `Safety cooldown active: (${subscriptionCooldown}s remaining)`}
                      </p>
                      <p className="text-[11px] opacity-90">
                        {isAr
                          ? 'لمنع تكرار طلب الاشتراك عند الضغط المتكرر، يرجى الانتظار حتى انتهاء العد التنازلي.'
                          : 'To prevent duplicate requests, please wait for the countdown before confirming.'}
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => !isSubscribing && setPendingConfirmSub(null)}
                    disabled={isSubscribing}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors disabled:opacity-40"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmSubscription}
                    disabled={isSubscribing || subscriptionCooldown > 0}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubscribing ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>{isAr ? 'جاري تأكيد وتسجيل الطلب...' : 'Confirming Subscription...'}</span>
                      </>
                    ) : subscriptionCooldown > 0 ? (
                      <>
                        <Clock className="w-4 h-4 text-white/80" />
                        <span>{isAr ? `يرجى الانتظار (${subscriptionCooldown} ث)` : `Please wait (${subscriptionCooldown}s)`}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isAr ? 'تأكيد الاشتراك وإصدار الفاتورة' : 'Confirm & Generate Invoice'}</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Edit Domain Modal for Client */}
      {editingDomainSub && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div
            className="relative w-full max-w-md bg-white dark:bg-[#12151C] rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-2xl space-y-4"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-500" />
                <span>{isAr ? 'ربط وتعديل دومين الموقع' : 'Link / Edit Website Domain'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingDomainSub(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/[0.08] border border-indigo-100 dark:border-indigo-500/20 text-xs space-y-1">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{isAr ? 'الخدمة المرتبطة:' : 'Linked Service:'}</span>
              <p className="font-bold text-indigo-700 dark:text-indigo-300">
                {editingDomainSub.serviceTitle[language] || editingDomainSub.serviceTitle.ar}
              </p>
            </div>

            <form onSubmit={handleSaveDomain} className="space-y-4">
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-slate-700 dark:text-[#C5C9D3]">
                  {isAr ? 'دومين الموقع (Domain):' : 'Website Domain:'}
                </label>
                <div className="relative">
                  <span className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono select-none">
                    https://
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={domainInputValue}
                    onChange={(e) => setDomainInputValue(e.target.value)}
                    placeholder="example.com"
                    className="w-full ps-16 pe-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs sm:text-sm font-mono placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-all text-start"
                  />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'اكتب الدومين بدون https:// (مثل: yourbrand.com أو store.brand.com). اتركه فارغاً لإلغاء الربط.'
                    : 'Enter domain without https:// (e.g. yourbrand.com). Leave empty to unlink.'}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="submit"
                  disabled={isSavingDomain}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {isSavingDomain ? (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حفظ الدومين' : 'Save Domain'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingDomainSub(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

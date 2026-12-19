import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Edit2,
  Trash2,
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Filter,
  CreditCard,
  Printer,
  Calendar,
  Building,
  Phone,
  Mail,
  Zap,
  DollarSign,
  Send,
  RefreshCw,
  AlertCircle,
  Tag,
  Sparkles,
  FolderOpen,
  MessageSquare,
  Download,
  Eye,
  X,
  Smartphone,
  Wallet,
  Landmark,
  FileEdit,
  Globe,
  ExternalLink,
  Layers,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { Language, UserProfile, ClientSubscription, Invoice, SubscriptionCycle, SubscriptionStatus } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';
import { ClientProfileFileBoxModal } from '../modals/ClientProfileFileBoxModal';
import { InvoicePreviewModal } from '../modals/InvoicePreviewModal';
import { printInvoice, downloadInvoiceHtml } from '../../../utils/printInvoice';

interface SubscribersViewProps {
  language: Language;
}

interface InvoiceLineItemForm {
  id: string;
  serviceId: string; // 'custom' or service.id
  customName: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export const PAYMENT_METHOD_PRESETS = [
  { id: 'bank_transfer', labelAr: 'تحويل بنكي / حساب مصرفي', labelEn: 'Bank Transfer / Wire Transfer' },
  { id: 'instapay', labelAr: 'إنستاباي / فودافون كاش (InstaPay / Wallets)', labelEn: 'InstaPay / Mobile Wallets' },
  { id: 'credit_card', labelAr: 'بطاقة ائتمان / فيزا وماستركارد (Stripe)', labelEn: 'Credit Card / Visa / Stripe' },
  { id: 'paypal', labelAr: 'بايبال (PayPal)', labelEn: 'PayPal' },
  { id: 'cash', labelAr: 'دفع نقدي (Cash)', labelEn: 'Cash Payment' },
  { id: 'custom', labelAr: '✨ طريقة دفع مخصصة أخرى (يدوي)...', labelEn: '✨ Other Custom Method...' },
];

export const SubscribersView: React.FC<SubscribersViewProps> = ({ language }) => {
  const isAr = language === 'ar';
  const {
    services,
    settings,
    subscribers,
    subscriptions,
    invoices,
    clientFiles,
    clientDirectMessages,
    saveSubscriber,
    updateSubscriber,
    deleteSubscriber,
    createSubscription,
    updateSubscription,
    deleteSubscription,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    uploadClientFile,
    deleteClientFile,
    sendClientDirectMessage,
    deleteClientDirectMessage,
    showToast,
  } = useCms();

  const [activeSubTab, setActiveSubTab] = useState<'subscribers' | 'invoices' | 'subscriptions' | 'files' | 'messages'>('subscriptions');
  const [searchTerm, setSearchTerm] = useState(''); // subscribers search
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState(''); // invoices search
  const [subscriptionSearchTerm, setSubscriptionSearchTerm] = useState(''); // subscriptions search

  // Modals for Client Profile & Invoice Preview
  const [selectedClientForProfile, setSelectedClientForProfile] = useState<UserProfile | null>(null);
  const [openProfileInUploadMode, setOpenProfileInUploadMode] = useState(false);
  const [selectedVaultClientEmail, setSelectedVaultClientEmail] = useState('');
  const [selectedInvoiceForPreview, setSelectedInvoiceForPreview] = useState<Invoice | null>(null);

  // Subscriber Modal state (Add/Edit)
  const [isSubscriberModalOpen, setIsSubscriberModalOpen] = useState(false);
  const [editingSubscriber, setEditingSubscriber] = useState<UserProfile | null>(null);
  const [subFormName, setSubFormName] = useState('');
  const [subFormEmail, setSubFormEmail] = useState('');
  const [subFormPhone, setSubFormPhone] = useState('');
  const [subFormCompany, setSubFormCompany] = useState('');
  const [subFormRole, setSubFormRole] = useState<'subscriber' | 'admin'>('subscriber');
  const [subFormActive, setSubFormActive] = useState(true);

  // Subscription Modal state (Add/Edit)
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<ClientSubscription | null>(null);
  const [subModalUserEmail, setSubModalUserEmail] = useState('');
  const [subModalUserName, setSubModalUserName] = useState('');
  const [subModalUserPhone, setSubModalUserPhone] = useState('');
  const [subModalCompany, setSubModalCompany] = useState('');
  const [subModalServiceId, setSubModalServiceId] = useState('');
  const [subModalPlanType, setSubModalPlanType] = useState<SubscriptionCycle>('monthly');
  const [subModalPrice, setSubModalPrice] = useState<number>(120);
  const [subModalCurrency, setSubModalCurrency] = useState<string>('$');
  const [subModalStartDate, setSubModalStartDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [subModalEndDate, setSubModalEndDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  });
  const [subModalDurationMonths, setSubModalDurationMonths] = useState<number>(1);
  const [subModalAutoRenew, setSubModalAutoRenew] = useState<boolean>(true);
  const [subModalStatus, setSubModalStatus] = useState<SubscriptionStatus>('active');
  const [subModalNotes, setSubModalNotes] = useState<string>('');
  const [subModalDomain, setSubModalDomain] = useState<string>('');
  const [isSavingSubscription, setIsSavingSubscription] = useState(false);
  const [subCooldownSeconds, setSubCooldownSeconds] = useState(0);

  useEffect(() => {
    if (subCooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setSubCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [subCooldownSeconds]);

  // Invoice Modal state (Create/Edit with multi-services, dropdowns & custom services)
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [editingInvoiceNumber, setEditingInvoiceNumber] = useState<string | null>(null);
  const [invoiceUserEmail, setInvoiceUserEmail] = useState('');
  const [invoiceUserName, setInvoiceUserName] = useState('');
  const [invoiceCurrency, setInvoiceCurrency] = useState<string>(() => settings?.currency || 'USD');
  const [invoiceDueDate, setInvoiceDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [invoiceStatus, setInvoiceStatus] = useState<'pending' | 'paid' | 'cancelled'>('pending');
  const [invoicePaymentMethod, setInvoicePaymentMethod] = useState<string>('bank_transfer');
  const [invoiceCustomPaymentMethod, setInvoiceCustomPaymentMethod] = useState<string>('');
  const [invoiceNotes, setInvoiceNotes] = useState(() =>
    isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa'
  );
  const [invoiceItems, setInvoiceItems] = useState<InvoiceLineItemForm[]>([
    {
      id: 'item-1',
      serviceId: services[0]?.id || 'custom',
      customName: '',
      description: services[0]?.title?.[language] || services[0]?.title?.ar || (isAr ? 'تصميم وتطوير مواقع الويب وأنظمة CRM' : 'Web & CRM Development'),
      quantity: 1,
      unitPrice: services[0]?.pricing?.monthly || services[0]?.pricing?.once || 150,
    },
  ]);

  // Invoice item management helpers
  const addInvoiceItem = () => {
    const defaultSrv = services[0];
    setInvoiceItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        serviceId: defaultSrv ? defaultSrv.id : 'custom',
        customName: '',
        description: defaultSrv ? (defaultSrv.title[language] || defaultSrv.title.ar) : (isAr ? 'خدمة رقمية إضافية' : 'Additional Service'),
        quantity: 1,
        unitPrice: defaultSrv?.pricing?.monthly || defaultSrv?.pricing?.once || 100,
      },
    ]);
  };

  const removeInvoiceItem = (id: string) => {
    if (invoiceItems.length <= 1) return;
    setInvoiceItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateInvoiceItem = (id: string, updates: Partial<InvoiceLineItemForm>) => {
    setInvoiceItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...updates };
        if (updates.serviceId !== undefined) {
          if (updates.serviceId === 'custom') {
            updated.description = updated.customName || (isAr ? 'خدمة مخصصة' : 'Custom Service');
          } else {
            const srv = services.find((s) => s.id === updates.serviceId);
            if (srv) {
              updated.description = srv.title[language] || srv.title.ar;
              if (srv.pricing) {
                updated.unitPrice = srv.pricing.monthly || srv.pricing.once || 150;
              }
            }
          }
        }
        if (updates.customName !== undefined && updated.serviceId === 'custom') {
          updated.description = updates.customName;
        }
        return updated;
      })
    );
  };

  const invoiceSubtotal = invoiceItems.reduce(
    (sum, it) => sum + (Number(it.unitPrice) || 0) * (Number(it.quantity) || 1),
    0
  );

  const openCreateInvoiceModal = () => {
    setEditingInvoiceId(null);
    setEditingInvoiceNumber(null);
    const defaultSrv = services[0];
    setInvoiceUserEmail('');
    setInvoiceUserName('');
    setInvoiceCurrency(settings?.currency || 'USD');
    setInvoicePaymentMethod('bank_transfer');
    setInvoiceCustomPaymentMethod('');
    setInvoiceNotes(isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa');
    setInvoiceDueDate(() => {
      const d = new Date();
      d.setDate(d.getDate() + 14);
      return d.toISOString().split('T')[0];
    });
    setInvoiceStatus('pending');
    setInvoiceItems([
      {
        id: 'item-1',
        serviceId: defaultSrv ? defaultSrv.id : 'custom',
        customName: '',
        description: defaultSrv ? (defaultSrv.title[language] || defaultSrv.title.ar) : (isAr ? 'تصميم وتطوير مواقع الويب وأنظمة CRM' : 'Web & CRM Development'),
        quantity: 1,
        unitPrice: defaultSrv?.pricing?.monthly || defaultSrv?.pricing?.once || 150,
      },
    ]);
    setIsInvoiceModalOpen(true);
  };

  const openEditInvoiceModal = (inv: Invoice) => {
    setEditingInvoiceId(inv.id);
    setEditingInvoiceNumber(inv.invoiceNumber);
    setInvoiceUserEmail(inv.userEmail || '');
    setInvoiceUserName(inv.userName || '');
    setInvoiceCurrency(inv.currency || settings?.currency || 'USD');
    setInvoiceDueDate(() => {
      if (inv.dueDate) {
        try {
          const d = new Date(inv.dueDate);
          if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
        } catch {
          // fallback
        }
      }
      const d = new Date();
      d.setDate(d.getDate() + 14);
      return d.toISOString().split('T')[0];
    });
    setInvoiceStatus((inv.status as any) || 'pending');

    // Payment method mapping
    const matchedPreset = PAYMENT_METHOD_PRESETS.find(
      (pm) => pm.id === inv.paymentMethod || pm.labelAr === inv.paymentMethod || pm.labelEn === inv.paymentMethod
    );
    if (matchedPreset) {
      setInvoicePaymentMethod(matchedPreset.id);
      setInvoiceCustomPaymentMethod('');
    } else if (inv.paymentMethod) {
      setInvoicePaymentMethod('custom');
      setInvoiceCustomPaymentMethod(inv.paymentMethod);
    } else {
      setInvoicePaymentMethod('bank_transfer');
      setInvoiceCustomPaymentMethod('');
    }

    setInvoiceNotes(inv.notes || (isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa'));

    // Map items
    if (inv.items && inv.items.length > 0) {
      const mappedItems: InvoiceLineItemForm[] = inv.items.map((it, idx) => {
        const foundSrv = services.find(
          (s) => s.id === it.serviceId || s.title?.ar === it.description || s.title?.en === it.description
        );
        return {
          id: it.id || `edit-item-${idx}-${Date.now()}`,
          serviceId: foundSrv ? foundSrv.id : 'custom',
          customName: foundSrv ? '' : it.description,
          description: it.description,
          quantity: it.quantity || 1,
          unitPrice: it.unitPrice || 0,
        };
      });
      setInvoiceItems(mappedItems);
    } else {
      const fallbackPrice = inv.total || inv.totalAmount || inv.subtotal || 150;
      setInvoiceItems([
        {
          id: `edit-item-1-${Date.now()}`,
          serviceId: 'custom',
          customName: inv.serviceTitle || (isAr ? 'خدمات برمجية وتطوير' : 'Software Services'),
          description: inv.serviceTitle || (isAr ? 'خدمات برمجية وتطوير' : 'Software Services'),
          quantity: 1,
          unitPrice: fallbackPrice,
        },
      ]);
    }

    setIsInvoiceModalOpen(true);
  };

  const openInvoiceForSubscriber = (email: string, name?: string) => {
    setEditingInvoiceId(null);
    setEditingInvoiceNumber(null);
    const defaultSrv = services[0];
    setInvoiceUserEmail(email);
    setInvoiceUserName(name || email.split('@')[0]);
    setInvoiceCurrency(settings?.currency || 'USD');
    setInvoicePaymentMethod('bank_transfer');
    setInvoiceCustomPaymentMethod('');
    setInvoiceNotes(isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa');
    setInvoiceItems([
      {
        id: 'item-1',
        serviceId: defaultSrv ? defaultSrv.id : 'custom',
        customName: '',
        description: defaultSrv ? (defaultSrv.title[language] || defaultSrv.title.ar) : (isAr ? 'خدمات برمجية وتطوير سحابي' : 'Software & Cloud Services'),
        quantity: 1,
        unitPrice: defaultSrv?.pricing?.monthly || defaultSrv?.pricing?.once || 150,
      },
    ]);
    setIsInvoiceModalOpen(true);
  };

  // Delete confirm states
  const [confirmDeleteType, setConfirmDeleteType] = useState<'subscriber' | 'invoice' | 'subscription' | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Helper to compute end date given start date and duration in months
  const computeEndDate = (start: string, months: number): string => {
    const d = new Date(start);
    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split('T')[0];
  };

  // Helper to compute remaining days from today to end date
  const getRemainingDays = (endDateStr?: string): { days: number; isExpired: boolean; text: string } => {
    if (!endDateStr) return { days: 0, isExpired: false, text: '-' };
    const end = new Date(endDateStr).getTime();
    const now = new Date().getTime();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    if (diff < 0) {
      return {
        days: Math.abs(diff),
        isExpired: true,
        text: isAr ? `منتهي منذ ${Math.abs(diff)} يوم` : `Expired ${Math.abs(diff)}d ago`,
      };
    }
    if (diff === 0) {
      return { days: 0, isExpired: false, text: isAr ? 'ينتهي اليوم' : 'Expires today' };
    }
    return {
      days: diff,
      isExpired: false,
      text: isAr ? `متبقي ${diff} يوم` : `${diff} days remaining`,
    };
  };

  // Comprehensive subscribers list combining registered users, subscriptions, and invoices
  const allSubscribers = React.useMemo(() => {
    const map = new Map<string, UserProfile>();
    
    // Add explicitly registered subscribers
    subscribers.forEach((s) => {
      if (s && s.email) {
        map.set(s.email.toLowerCase(), s);
      }
    });

    // Merge any subscribers from subscriptions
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
          // Enrich phone/company if missing
          const existing = map.get(email)!;
          if (!existing.phone && sub.userPhone) existing.phone = sub.userPhone;
          if (!existing.company && sub.companyName) existing.company = sub.companyName;
        }
      }
    });

    // Merge any subscribers from invoices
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

    return Array.from(map.values());
  }, [subscribers, subscriptions, invoices]);

  // Filtered subscribers (Search by Name, Email, Phone, Company)
  const filteredSubscribers = allSubscribers.filter((s) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      (s.name && s.name.toLowerCase().includes(term)) ||
      (s.email && s.email.toLowerCase().includes(term)) ||
      (s.phone && s.phone.toLowerCase().includes(term)) ||
      (s.company && s.company.toLowerCase().includes(term))
    );
  });

  // Filtered invoices (Search by Invoice #, Client Name, Email, Currency, Payment Method, or Item Description)
  const filteredInvoices = invoices.filter((inv) => {
    const term = invoiceSearchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(term)) ||
      (inv.userName && inv.userName.toLowerCase().includes(term)) ||
      (inv.userEmail && inv.userEmail.toLowerCase().includes(term)) ||
      (inv.currency && inv.currency.toLowerCase().includes(term)) ||
      (inv.paymentMethod && inv.paymentMethod.toLowerCase().includes(term)) ||
      (inv.items && inv.items.some((it) => it.description.toLowerCase().includes(term)))
    );
  });

  // Filtered subscriptions (Search by Subscriber Name, Email, Phone, Company, or Service)
  const filteredSubscriptions = subscriptions.filter((sub) => {
    const term = subscriptionSearchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      (sub.userName && sub.userName.toLowerCase().includes(term)) ||
      (sub.userEmail && sub.userEmail.toLowerCase().includes(term)) ||
      (sub.userPhone && sub.userPhone.toLowerCase().includes(term)) ||
      (sub.companyName && sub.companyName.toLowerCase().includes(term)) ||
      (sub.serviceTitle?.ar && sub.serviceTitle.ar.toLowerCase().includes(term)) ||
      (sub.serviceTitle?.en && sub.serviceTitle.en.toLowerCase().includes(term))
    );
  });

  const openAddSubscriberModal = () => {
    setEditingSubscriber(null);
    setSubFormName('');
    setSubFormEmail('');
    setSubFormPhone('');
    setSubFormCompany('');
    setSubFormRole('subscriber');
    setSubFormActive(true);
    setIsSubscriberModalOpen(true);
  };

  const openEditSubscriberModal = (sub: UserProfile) => {
    setEditingSubscriber(sub);
    setSubFormName(sub.name);
    setSubFormEmail(sub.email);
    setSubFormPhone(sub.phone || '');
    setSubFormCompany(sub.company || '');
    setSubFormRole(sub.role || 'subscriber');
    setSubFormActive(sub.active !== false);
    setIsSubscriberModalOpen(true);
  };

  const openAddSubscriptionModal = () => {
    setEditingSubscription(null);
    const firstUser = subscribers[0];
    const firstService = services[0];
    const defaultStart = new Date().toISOString().split('T')[0];
    const defaultEnd = computeEndDate(defaultStart, 1);

    setSubModalUserEmail(firstUser?.email || '');
    setSubModalUserName(firstUser?.name || '');
    setSubModalUserPhone(firstUser?.phone || '');
    setSubModalCompany(firstUser?.company || '');
    setSubModalServiceId(firstService?.id || 'web-crm-development');
    setSubModalPlanType('monthly');
    setSubModalPrice(firstService?.pricing?.monthly || 120);
    setSubModalCurrency(firstService?.pricing?.currency || '$');
    setSubModalStartDate(defaultStart);
    setSubModalEndDate(defaultEnd);
    setSubModalDurationMonths(1);
    setSubModalAutoRenew(true);
    setSubModalStatus('active');
    setSubModalNotes('');
    setSubModalDomain('');
    setIsSubscriptionModalOpen(true);
  };

  const openEditSubscriptionModal = (sub: ClientSubscription) => {
    setEditingSubscription(sub);
    setSubModalUserEmail(sub.userEmail);
    setSubModalUserName(sub.userName);
    setSubModalUserPhone(sub.userPhone || '');
    setSubModalCompany(sub.companyName || '');
    setSubModalServiceId(sub.serviceId);
    setSubModalPlanType(sub.cycle || sub.planType || 'monthly');
    setSubModalPrice(sub.price);
    setSubModalCurrency(sub.currency || '$');
    setSubModalStartDate(sub.startDate ? sub.startDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    setSubModalEndDate(sub.endDate ? sub.endDate.split('T')[0] : computeEndDate(new Date().toISOString().split('T')[0], 1));
    setSubModalDurationMonths(sub.durationMonths || (sub.cycle === 'annual' ? 12 : 1));
    setSubModalAutoRenew(sub.autoRenew !== false);
    setSubModalStatus(sub.status || 'active');
    setSubModalNotes(sub.notes || '');
    setSubModalDomain(sub.domain || '');
    setIsSubscriptionModalOpen(true);
  };

  // When changing service or plan type in modal, auto-update suggested price
  const handleServiceOrPlanChange = (serviceId: string, planType: SubscriptionCycle) => {
    setSubModalServiceId(serviceId);
    setSubModalPlanType(planType);
    const selectedSrv = services.find((s) => s.id === serviceId);
    if (selectedSrv && selectedSrv.pricing) {
      setSubModalCurrency(selectedSrv.pricing.currency || '$');
      if (planType === 'monthly') {
        setSubModalPrice(selectedSrv.pricing.monthly || 120);
        setSubModalDurationMonths(1);
        setSubModalEndDate(computeEndDate(subModalStartDate, 1));
      } else if (planType === 'annual') {
        setSubModalPrice(selectedSrv.pricing.annual || 1100);
        setSubModalDurationMonths(12);
        setSubModalEndDate(computeEndDate(subModalStartDate, 12));
      } else if (planType === 'once') {
        setSubModalPrice(selectedSrv.pricing.once || 850);
        setSubModalDurationMonths(1);
        setSubModalAutoRenew(false);
      }
    }
  };

  // Quick preset button for subscription duration
  const applyDurationPreset = (months: number) => {
    setSubModalDurationMonths(months);
    const newEnd = computeEndDate(subModalStartDate, months);
    setSubModalEndDate(newEnd);
  };

  const handleSaveSubscriptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingSubscription || subCooldownSeconds > 0) {
      showToast(isAr ? 'يرجى الانتظار بضع ثوانٍ قبل تأكيد العملية لمنع التكرار' : 'Please wait a moment before confirming again', 'info');
      return;
    }
    if (!subModalUserEmail.trim() || !subModalServiceId) {
      showToast(isAr ? 'يرجى إدخال البريد الإلكتروني واختيار الخدمة' : 'Please provide client email & service', 'error');
      return;
    }

    setIsSavingSubscription(true);
    try {
      const selectedSrv = services.find((s) => s.id === subModalServiceId);
      const serviceTitle = selectedSrv
        ? selectedSrv.title
        : { ar: 'خدمة رقمية مخصصة', en: 'Custom Digital Service' };

      const payload: Omit<ClientSubscription, 'id'> = {
        userId: `user-${subModalUserEmail.replace(/[^a-zA-Z0-9]/g, '')}`,
        userEmail: subModalUserEmail.trim(),
        userName: subModalUserName.trim() || subModalUserEmail.split('@')[0],
        userPhone: subModalUserPhone.trim(),
        companyName: subModalCompany.trim(),
        serviceId: subModalServiceId,
        serviceTitle,
        cycle: subModalPlanType,
        planType: subModalPlanType,
        price: Number(subModalPrice),
        currency: subModalCurrency || '$',
        status: subModalStatus,
        startDate: new Date(subModalStartDate).toISOString(),
        endDate: new Date(subModalEndDate).toISOString(),
        durationMonths: subModalDurationMonths,
        autoRenew: subModalAutoRenew,
        notes: subModalNotes,
        domain: subModalDomain.trim()
          ? subModalDomain.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '')
          : undefined,
        createdAt: editingSubscription?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (editingSubscription) {
        await updateSubscription(editingSubscription.id, payload);
      } else {
        await createSubscription(payload);
      }
      setSubCooldownSeconds(5);
      setIsSubscriptionModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Error', 'error');
    } finally {
      setIsSavingSubscription(false);
    }
  };

  // Quick extend subscription by 1 month or 1 year
  const handleQuickExtend = async (sub: ClientSubscription, monthsToAdd: number) => {
    const currentEnd = sub.endDate ? new Date(sub.endDate) : new Date();
    currentEnd.setMonth(currentEnd.getMonth() + monthsToAdd);
    await updateSubscription(sub.id, {
      endDate: currentEnd.toISOString(),
      status: 'active',
      updatedAt: new Date().toISOString(),
    });
    showToast(
      isAr
        ? `تم تمديد وتجديد الاشتراك بنجاح (+${monthsToAdd} شهر)`
        : `Subscription extended successfully (+${monthsToAdd} mo)`,
      'success'
    );
  };

  // Quick invoice generator from subscription
  const handleCreateInvoiceFromSubscription = (sub: ClientSubscription) => {
    setInvoiceUserEmail(sub.userEmail);
    setInvoiceUserName(sub.userName);
    setInvoiceCurrency(sub.currency || settings?.currency || 'USD');
    setInvoicePaymentMethod('bank_transfer');
    setInvoiceCustomPaymentMethod('');
    setInvoiceNotes(isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa');
    setInvoiceItems([
      {
        id: `item-${Date.now()}`,
        serviceId: sub.serviceId || 'custom',
        customName: '',
        description: `${sub.serviceTitle[language] || sub.serviceTitle.ar} - ${
          sub.planType === 'annual' ? (isAr ? 'اشتراك سنوي' : 'Annual Plan') : (isAr ? 'اشتراك شهري' : 'Monthly Plan')
        }`,
        quantity: 1,
        unitPrice: Number(sub.price) || 120,
      },
    ]);
    setIsInvoiceModalOpen(true);
  };

  const handleSaveSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subFormName || !subFormEmail) return;

    if (editingSubscriber) {
      await updateSubscriber(editingSubscriber.uid, {
        name: subFormName,
        email: subFormEmail,
        phone: subFormPhone,
        company: subFormCompany,
        role: subFormRole,
        active: subFormActive,
      });
    } else {
      const newUid = `user-${Date.now()}`;
      await saveSubscriber({
        uid: newUid,
        email: subFormEmail,
        name: subFormName,
        phone: subFormPhone,
        company: subFormCompany,
        role: subFormRole,
        active: subFormActive,
        createdAt: new Date().toISOString(),
      });
    }
    setIsSubscriberModalOpen(false);
  };

  const handleCreateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceUserEmail || invoiceItems.length === 0) return;

    // Filter valid items
    const validItems = invoiceItems.map((it) => {
      const desc =
        it.serviceId === 'custom'
          ? it.customName?.trim() || it.description?.trim() || (isAr ? 'خدمة مخصصة' : 'Custom Service')
          : it.description?.trim() || (isAr ? 'خدمة برمجية' : 'Service');
      const qty = Math.max(1, Number(it.quantity) || 1);
      const price = Math.max(0, Number(it.unitPrice) || 0);
      return {
        description: desc,
        quantity: qty,
        unitPrice: price,
        total: qty * price,
      };
    });

    const calculatedTotal = validItems.reduce((acc, it) => acc + it.total, 0);

    const resolvedPaymentMethod =
      invoicePaymentMethod === 'custom'
        ? invoiceCustomPaymentMethod.trim() || (isAr ? 'طريقة دفع مخصصة' : 'Custom Payment Method')
        : invoicePaymentMethod === 'bank_transfer'
        ? (isAr ? 'تحويل بنكي / حساب مصرفي' : 'Bank Transfer / Wire')
        : invoicePaymentMethod === 'instapay'
        ? (isAr ? 'إنستاباي / فودافون كاش (InstaPay)' : 'InstaPay / Mobile Wallet')
        : invoicePaymentMethod === 'credit_card'
        ? (isAr ? 'بطاقة ائتمان / فيزا وماستركارد' : 'Credit / Debit Card')
        : invoicePaymentMethod === 'paypal'
        ? 'PayPal'
        : invoicePaymentMethod === 'cash'
        ? (isAr ? 'دفع نقدي (Cash)' : 'Cash')
        : invoicePaymentMethod;

    if (editingInvoiceId) {
      await updateInvoice(editingInvoiceId, {
        userEmail: invoiceUserEmail.trim(),
        userName: invoiceUserName.trim() || invoiceUserEmail.split('@')[0],
        items: validItems,
        subtotal: calculatedTotal,
        total: calculatedTotal,
        totalAmount: calculatedTotal,
        currency: invoiceCurrency || settings?.currency || 'USD',
        status: invoiceStatus,
        paymentMethod: resolvedPaymentMethod,
        dueDate: new Date(invoiceDueDate).toISOString(),
        notes: invoiceNotes || (isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa'),
      });
      showToast(isAr ? 'تم تحديث وحفظ بيانات الفاتورة بنجاح' : 'Invoice updated successfully', 'success');
    } else {
      const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      await createInvoice({
        id: invoiceNumber,
        invoiceNumber,
        userId: `user-${invoiceUserEmail.replace(/[^a-zA-Z0-9]/g, '')}`,
        userEmail: invoiceUserEmail.trim(),
        userName: invoiceUserName.trim() || invoiceUserEmail.split('@')[0],
        items: validItems,
        subtotal: calculatedTotal,
        tax: 0,
        discount: 0,
        total: calculatedTotal,
        totalAmount: calculatedTotal,
        currency: invoiceCurrency || settings?.currency || 'USD',
        status: invoiceStatus,
        paymentMethod: resolvedPaymentMethod,
        dueDate: new Date(invoiceDueDate).toISOString(),
        notes: invoiceNotes || (isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa'),
      });
      showToast(isAr ? 'تم إصدار الفاتورة الرسمية بنجاح' : 'Invoice created successfully', 'success');
    }

    setIsInvoiceModalOpen(false);
    setEditingInvoiceId(null);
    setEditingInvoiceNumber(null);
  };

  const executeDelete = async () => {
    if (!deleteTargetId || !confirmDeleteType) return;
    if (confirmDeleteType === 'subscriber') {
      await deleteSubscriber(deleteTargetId);
    } else if (confirmDeleteType === 'invoice') {
      await deleteInvoice(deleteTargetId);
    } else if (confirmDeleteType === 'subscription') {
      await deleteSubscription(deleteTargetId);
    }
    setConfirmDeleteType(null);
    setDeleteTargetId(null);
  };

  return (
    <div className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Top Banner & Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#111318] p-5 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>{isAr ? 'إدارة الاشتراكات والأسعار ومواعيد التجديد' : 'Subscriptions, Pricing & Renewal Hub'}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#9297A3] mt-0.5">
            {isAr
              ? 'التحكم الكامل في مواعيد بدء ونهاية الاشتراك، المدد، الأسعار، وإصدار الفواتير الرسمية'
              : 'Full control over subscription dates, renewal cycles, billing durations, and invoice issuing'}
          </p>
        </div>

        {/* Action Buttons (Icons with hover text) */}
        <div className="flex items-center gap-2">
          {/* New Subscription */}
          <div className="relative group">
            <button
              onClick={openAddSubscriptionModal}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md shadow-indigo-600/25 flex items-center justify-center hover:scale-105 active:scale-95"
              aria-label={isAr ? 'تفعيل اشتراك جديد' : 'New Subscription'}
            >
              <Plus className="w-4 h-4" />
            </button>
            <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30">
              {isAr ? 'تفعيل اشتراك جديد' : 'New Subscription'}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
            </div>
          </div>

          {/* New Client */}
          <div className="relative group">
            <button
              onClick={openAddSubscriberModal}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-200 transition-all border border-slate-200 dark:border-white/10 flex items-center justify-center hover:scale-105 active:scale-95"
              aria-label={isAr ? 'إضافة عميل جديد' : 'New Client'}
            >
              <UserPlus className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            </button>
            <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30">
              {isAr ? 'إضافة عميل جديد' : 'New Client'}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
            </div>
          </div>

          {/* Issue Invoice */}
          <div className="relative group">
            <button
              onClick={openCreateInvoiceModal}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-md shadow-emerald-600/25 flex items-center justify-center hover:scale-105 active:scale-95"
              aria-label={isAr ? 'إصدار فاتورة رسمية' : 'Issue Invoice'}
            >
              <DollarSign className="w-4 h-4" />
            </button>
            <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30">
              {isAr ? 'إصدار فاتورة رسمية' : 'Issue Invoice'}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tabs (Icons only, text appears on hover) */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 pb-3 pt-1 overflow-x-visible">
        {/* Subscriptions Tab */}
        <div className="relative group">
          <button
            onClick={() => setActiveSubTab('subscriptions')}
            className={`relative p-3 rounded-2xl transition-all flex items-center justify-center ${
              activeSubTab === 'subscriptions'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-500/40 scale-105'
                : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
            aria-label={isAr ? 'الاشتراكات والمدد الزمنية' : 'Subscriptions & Timelines'}
          >
            <Zap className="w-5 h-5" />
            {subscriptions.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 px-1.5 py-0.2 min-w-[18px] text-center rounded-full text-[10px] font-bold bg-indigo-500 text-white border-2 border-white dark:border-[#111318]">
                {subscriptions.length}
              </span>
            )}
          </button>
          <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30 flex items-center gap-1.5">
            <span>{isAr ? 'الاشتراكات والمدد الزمنية' : 'Subscriptions & Timelines'}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20">
              {subscriptions.length}
            </span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
          </div>
        </div>

        {/* Clients Tab */}
        <div className="relative group">
          <button
            onClick={() => setActiveSubTab('subscribers')}
            className={`relative p-3 rounded-2xl transition-all flex items-center justify-center ${
              activeSubTab === 'subscribers'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-500/40 scale-105'
                : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
            aria-label={isAr ? 'قائمة العملاء والبروفايل' : 'Clients & Profiles'}
          >
            <Users className="w-5 h-5" />
            {allSubscribers.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 px-1.5 py-0.2 min-w-[18px] text-center rounded-full text-[10px] font-bold bg-indigo-500 text-white border-2 border-white dark:border-[#111318]">
                {allSubscribers.length}
              </span>
            )}
          </button>
          <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30 flex items-center gap-1.5">
            <span>{isAr ? 'قائمة العملاء والبروفايل' : 'Clients & Profiles'}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20">
              {allSubscribers.length}
            </span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
          </div>
        </div>

        {/* Files Vault Tab */}
        <div className="relative group">
          <button
            onClick={() => setActiveSubTab('files')}
            className={`relative p-3 rounded-2xl transition-all flex items-center justify-center ${
              activeSubTab === 'files'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-500/40 scale-105'
                : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
            aria-label={isAr ? 'صندوق ملفات العملاء' : 'Clients Files Vault'}
          >
            <FolderOpen className="w-5 h-5" />
            {clientFiles.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 px-1.5 py-0.2 min-w-[18px] text-center rounded-full text-[10px] font-bold bg-indigo-500 text-white border-2 border-white dark:border-[#111318]">
                {clientFiles.length}
              </span>
            )}
          </button>
          <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30 flex items-center gap-1.5">
            <span>{isAr ? 'صندوق ملفات العملاء' : 'Clients Files Vault'}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20">
              {clientFiles.length}
            </span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
          </div>
        </div>

        {/* Direct Messages Tab */}
        <div className="relative group">
          <button
            onClick={() => setActiveSubTab('messages')}
            className={`relative p-3 rounded-2xl transition-all flex items-center justify-center ${
              activeSubTab === 'messages'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-500/40 scale-105'
                : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
            aria-label={isAr ? 'المراسلات والتحديثات' : 'Direct Messages'}
          >
            <MessageSquare className="w-5 h-5" />
            {clientDirectMessages.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 px-1.5 py-0.2 min-w-[18px] text-center rounded-full text-[10px] font-bold bg-indigo-500 text-white border-2 border-white dark:border-[#111318]">
                {clientDirectMessages.length}
              </span>
            )}
          </button>
          <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30 flex items-center gap-1.5">
            <span>{isAr ? 'المراسلات والتحديثات' : 'Direct Messages'}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20">
              {clientDirectMessages.length}
            </span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
          </div>
        </div>

        {/* Invoices & Payments Tab */}
        <div className="relative group">
          <button
            onClick={() => setActiveSubTab('invoices')}
            className={`relative p-3 rounded-2xl transition-all flex items-center justify-center ${
              activeSubTab === 'invoices'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-500/40 scale-105'
                : 'text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
            aria-label={isAr ? 'الفواتير والمدفوعات' : 'Invoices & Payments'}
          >
            <FileText className="w-5 h-5" />
            {invoices.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 px-1.5 py-0.2 min-w-[18px] text-center rounded-full text-[10px] font-bold bg-indigo-500 text-white border-2 border-white dark:border-[#111318]">
                {invoices.length}
              </span>
            )}
          </button>
          <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30 flex items-center gap-1.5">
            <span>{isAr ? 'الفواتير والمدفوعات' : 'Invoices & Payments'}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20">
              {invoices.length}
            </span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
          </div>
        </div>
      </div>

      {/* 1. SUBSCRIPTIONS TAB (Primary Focus) */}
      {activeSubTab === 'subscriptions' && (
        <div className="space-y-4">
          {/* Subscriptions Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#111318] p-4 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
            <div className="relative flex-1">
              <Search className={`w-4 h-4 text-slate-400 absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2`} />
              <input
                type="text"
                value={subscriptionSearchTerm}
                onChange={(e) => setSubscriptionSearchTerm(e.target.value)}
                placeholder={
                  isAr
                    ? 'بحث باسم المشترك، البريد الإلكتروني، الشركة، أو اسم الخدمة...'
                    : 'Search by client name, email, company, or service...'
                }
                className={`w-full ${isAr ? 'pr-9 pl-4' : 'pl-9 pr-4'} py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500`}
              />
              {subscriptionSearchTerm && (
                <button
                  onClick={() => setSubscriptionSearchTerm('')}
                  className={`absolute ${isAr ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                {filteredSubscriptions.length} {isAr ? 'اشتراك' : 'subscriptions'}
              </span>
              <div className="relative group">
                <button
                  onClick={openAddSubscriptionModal}
                  className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/25 transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                  aria-label={isAr ? 'تفعيل اشتراك جديد' : 'New Subscription'}
                >
                  <Plus className="w-4 h-4" />
                </button>
                <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30">
                  {isAr ? 'تفعيل اشتراك جديد' : 'New Subscription'}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111318] rounded-3xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300">
                  <tr>
                    <th className="p-4 text-start">{isAr ? 'المشترك / العميل' : 'Subscriber'}</th>
                    <th className="p-4 text-start">{isAr ? 'الخدمة والباقة' : 'Service & Plan'}</th>
                    <th className="p-4 text-start">{isAr ? 'مواعيد الاشتراك والمدة' : 'Dates & Duration'}</th>
                    <th className="p-4 text-end">{isAr ? 'سعر الاشتراك' : 'Price'}</th>
                    <th className="p-4 text-center">{isAr ? 'الحالة والتجديد' : 'Status & Renewal'}</th>
                    <th className="p-4 text-end">{isAr ? 'الإجراءات والتحكم' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {filteredSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-zinc-400">
                        {isAr ? 'لا توجد اشتراكات مطابقة للبحث' : 'No subscriptions matched your search.'}
                      </td>
                    </tr>
                  ) : (
                    filteredSubscriptions.map((sub) => {
                      const remaining = getRemainingDays(sub.endDate);
                      const isMonthly = sub.cycle === 'monthly' || sub.planType === 'monthly';
                      const isAnnual = sub.cycle === 'annual' || sub.planType === 'annual';

                      return (
                        <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                          {/* Client info */}
                          <td className="p-4">
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {sub.userName || sub.userEmail}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono block">
                              {sub.userEmail}
                            </span>
                            {sub.companyName && (
                              <span className="text-[10px] text-indigo-400 font-medium block mt-0.5">
                                🏢 {sub.companyName}
                              </span>
                            )}
                          </td>

                          {/* Service & Plan */}
                          <td className="p-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">
                              {sub.serviceTitle[language] || sub.serviceTitle.ar}
                            </span>
                            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold">
                              {isMonthly
                                ? isAr ? 'خطة شهرية' : 'Monthly Plan'
                                : isAnnual
                                ? isAr ? 'خطة سنوية' : 'Annual Plan'
                                : isAr ? 'تنفيذ لمرة واحدة' : 'One-Time Project'}
                            </span>

                            {sub.domain ? (
                              <div className="mt-1 flex items-center gap-1">
                                <a
                                  href={sub.domain.startsWith('http') ? sub.domain : `https://${sub.domain}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/20 hover:underline dir-ltr"
                                  dir="ltr"
                                >
                                  <Globe className="w-2.5 h-2.5" />
                                  <span>{sub.domain}</span>
                                  <ExternalLink className="w-2 h-2" />
                                </a>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic block mt-0.5">
                                {isAr ? 'بدون دومين محدد' : 'No domain linked'}
                              </span>
                            )}
                          </td>

                          {/* Dates, Duration & Remaining Days */}
                          <td className="p-4 space-y-1">
                            <div className="flex items-center gap-2 text-[11px] font-mono">
                              <span className="text-slate-400">{isAr ? 'البدء:' : 'Start:'}</span>
                              <span className="font-bold text-slate-700 dark:text-slate-300">
                                {sub.startDate ? new Date(sub.startDate).toLocaleDateString() : '-'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-mono">
                              <span className="text-slate-400">{isAr ? 'الانتهاء:' : 'End:'}</span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {sub.endDate ? new Date(sub.endDate).toLocaleDateString() : '-'}
                              </span>
                            </div>
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  remaining.isExpired
                                    ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                    : remaining.days <= 7
                                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                    : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                }`}
                              >
                                <Clock className="w-2.5 h-2.5" />
                                <span>{remaining.text}</span>
                              </span>
                            </div>
                          </td>

                          {/* Price */}
                          <td className="p-4 text-end">
                            <span className="font-mono font-bold text-sm text-slate-900 dark:text-white block">
                              {sub.currency || '$'}{sub.price}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {isMonthly
                                ? isAr ? 'لكل شهر' : '/ month'
                                : isAnnual
                                ? isAr ? 'لكل سنة' : '/ year'
                                : isAr ? 'إجمالي' : 'total'}
                            </span>
                          </td>

                          {/* Status & AutoRenew */}
                          <td className="p-4 text-center space-y-1.5">
                            <select
                              value={sub.status}
                              onChange={(e) =>
                                updateSubscription(sub.id, { status: e.target.value as any })
                              }
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border focus:outline-none cursor-pointer ${
                                sub.status === 'active'
                                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                  : sub.status === 'pending'
                                  ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                  : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                              }`}
                            >
                              <option value="active">{isAr ? 'نشط (ساري)' : 'Active'}</option>
                              <option value="pending">{isAr ? 'بانتظار التفعيل' : 'Pending'}</option>
                              <option value="suspended">{isAr ? 'معلق / موقوف' : 'Suspended'}</option>
                              <option value="expired">{isAr ? 'منتهي' : 'Expired'}</option>
                              <option value="cancelled">{isAr ? 'ملغي' : 'Cancelled'}</option>
                            </select>

                            <div className="text-[10px] text-slate-400 font-medium">
                              {sub.autoRenew !== false ? (
                                <span className="text-emerald-500">✓ {isAr ? 'تجديد تلقائي' : 'Auto-renew'}</span>
                              ) : (
                                <span className="text-zinc-500">✕ {isAr ? 'دورة واحدة' : 'No auto-renew'}</span>
                              )}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="p-4 text-end">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Open Client Profile & File Box */}
                              <button
                                onClick={() => {
                                  const matchedClient = allSubscribers.find(
                                    (u) =>
                                      u.uid === sub.userId ||
                                      u.email?.toLowerCase() === sub.userEmail?.toLowerCase()
                                  ) || {
                                    uid: sub.userId || `usr-${sub.userEmail.replace(/[^a-zA-Z0-9]/g, '')}`,
                                    email: sub.userEmail,
                                    name: sub.userName || sub.userEmail.split('@')[0],
                                    phone: sub.userPhone || '',
                                    company: sub.companyName || '',
                                    role: 'subscriber',
                                    active: sub.status === 'active',
                                    createdAt: sub.createdAt || new Date().toISOString(),
                                  };
                                  setSelectedClientForProfile(matchedClient);
                                }}
                                className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
                                title={isAr ? 'عرض بروفايل وصندوق ملفات العميل' : 'View Client Profile & Vault'}
                              >
                                <FolderOpen className="w-4 h-4" />
                              </button>

                              {/* Edit Button */}
                              <button
                                onClick={() => openEditSubscriptionModal(sub)}
                                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-500/10 transition-colors"
                                title={isAr ? 'تعديل بيانات والتواريخ والأسعار' : 'Edit Subscription'}
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {/* Quick Extend +1 Mo / +1 Yr */}
                              <button
                                onClick={() => handleQuickExtend(sub, isAnnual ? 12 : 1)}
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10 transition-colors"
                                title={isAr ? `تجديد وتمديد سريع (+${isAnnual ? 'سنة' : 'شهر'})` : 'Quick Renew'}
                              >
                                <RefreshCw className="w-4 h-4" />
                              </button>

                              {/* Issue Invoice from Sub */}
                              <button
                                onClick={() => handleCreateInvoiceFromSubscription(sub)}
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-500/10 transition-colors"
                                title={isAr ? 'إصدار فاتورة رسمية لهذا الاشتراك' : 'Issue Invoice'}
                              >
                                <FileText className="w-4 h-4" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => {
                                  setConfirmDeleteType('subscription');
                                  setDeleteTargetId(sub.id);
                                }}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 transition-colors"
                                title={isAr ? 'حذف الاشتراك' : 'Delete'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. SUBSCRIBERS TAB */}
      {activeSubTab === 'subscribers' && (
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'بحث بالاسم، البريد الإلكتروني، أو الشركة...' : 'Search by name, email, company...'}
              className="w-full ps-10 pe-4 py-2 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="bg-white dark:bg-[#111318] rounded-3xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300">
                  <tr>
                    <th className="p-4 text-start">{isAr ? 'المشترك' : 'Subscriber'}</th>
                    <th className="p-4 text-start">{isAr ? 'معلومات الاتصال' : 'Contact'}</th>
                    <th className="p-4 text-start">{isAr ? 'الاشتراك / الخدمة' : 'Service / Plan'}</th>
                    <th className="p-4 text-center">{isAr ? 'الدور' : 'Role'}</th>
                    <th className="p-4 text-center">{isAr ? 'الحالة' : 'Status'}</th>
                    <th className="p-4 text-end">{isAr ? 'الإجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {filteredSubscribers.map((sub) => {
                    const userSub = subscriptions.find(
                      (s) => s.userId === sub.uid || (sub.email && s.userEmail.toLowerCase() === sub.email.toLowerCase())
                    );

                    return (
                      <tr key={sub.uid} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center shrink-0">
                              {sub.name.charAt(0)}
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white block">{sub.name}</span>
                              <span className="text-[11px] text-slate-400 font-mono">{sub.email}</span>
                              {sub.company && (
                                <span className="text-[10px] text-indigo-400 font-medium block">
                                  🏢 {sub.company}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                          {sub.phone || '-'}
                        </td>
                        <td className="p-4">
                          {userSub ? (
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs">
                                {userSub.serviceTitle[language] || userSub.serviceTitle.ar}
                              </span>
                              <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                {userSub.planType === 'annual'
                                  ? (isAr ? 'اشتراك سنوي' : 'Annual')
                                  : userSub.planType === 'monthly'
                                  ? (isAr ? 'اشتراك شهري' : 'Monthly')
                                  : (isAr ? 'مرة واحدة' : 'One-time')} - {userSub.currency || '$'}{userSub.price}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px]">
                              {isAr ? 'مسجل بدون باقة جارية' : 'Registered / No active plan'}
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                            {sub.role === 'admin' ? (isAr ? 'مدير' : 'Admin') : (isAr ? 'مشترك' : 'Subscriber')}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              sub.active !== false
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : 'bg-rose-500/10 text-rose-600'
                            }`}
                          >
                            {sub.active !== false ? (isAr ? 'نشط' : 'Active') : (isAr ? 'معلق' : 'Suspended')}
                          </span>
                        </td>
                        <td className="p-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View Profile & Files Vault */}
                            <button
                              onClick={() => setSelectedClientForProfile(sub)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 text-[11px] font-bold transition-all shadow-xs"
                              title={isAr ? 'عرض بروفايل العميل وصندوق الملفات والمراسلات' : 'View Client Profile & Vault'}
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{isAr ? 'البروفايل وصندوق الملفات' : 'Vault'}</span>
                            </button>

                            {/* Quick Add Subscription */}
                            <button
                              onClick={() => {
                                setSubModalUserEmail(sub.email);
                                setSubModalUserName(sub.name);
                                setSubModalUserPhone(sub.phone || '');
                                setSubModalCompany(sub.company || '');
                                setEditingSubscription(null);
                                setIsSubscriptionModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10 transition-colors"
                              title={isAr ? 'تفعيل اشتراك خدمة لهذا العميل' : 'Add Subscription'}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            {/* Quick Invoice */}
                            <button
                              onClick={() => openInvoiceForSubscriber(sub.email, sub.name)}
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-500/10 transition-colors"
                              title={isAr ? 'إصدار فاتورة لهذا المشترك' : 'Issue Invoice'}
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditSubscriberModal(sub)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-500/10 transition-colors"
                              title={isAr ? 'تعديل بيانات المشترك' : 'Edit'}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setConfirmDeleteType('subscriber');
                                setDeleteTargetId(sub.uid);
                              }}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 transition-colors"
                              title={isAr ? 'حذف المشترك' : 'Delete'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. CLIENTS FILES VAULT TAB */}
      {activeSubTab === 'files' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-indigo-500" />
                <span>{isAr ? 'صندوق ملفات ومستندات العملاء العامة' : 'All Client Files Vault'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isAr
                  ? 'إدارة كافة العقود، مخرجات البرمجة، تقارير الفحص، وبيانات الدخول المرفقة للعملاء.'
                  : 'Manage all attached contracts, deliverables, security reports and credentials across all clients.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              {allSubscribers.length > 0 && (
                <select
                  value={selectedVaultClientEmail}
                  onChange={(e) => setSelectedVaultClientEmail(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500 max-w-[230px]"
                >
                  <option value="">
                    {isAr ? '-- اختر العميل المستهدف --' : '-- Select Target Client --'}
                  </option>
                  {allSubscribers.map((sub) => (
                    <option key={sub.email} value={sub.email}>
                      {sub.name ? `${sub.name} (${sub.email})` : sub.email}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => {
                  if (allSubscribers.length === 0) {
                    showToast(isAr ? 'لا يوجد عملاء مسجلين حالياً' : 'No clients registered', 'info');
                    return;
                  }
                  if (!selectedVaultClientEmail) {
                    showToast(
                      isAr ? 'يرجى اختيار العميل من القائمة أولاً لإرفاق الملف له' : 'Please select a client first',
                      'warning'
                    );
                    return;
                  }
                  const target = allSubscribers.find(
                    (s) => s.email?.toLowerCase() === selectedVaultClientEmail.toLowerCase()
                  );
                  if (target) {
                    setOpenProfileInUploadMode(true);
                    setSelectedClientForProfile(target);
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إرفاق ملف للعميل' : 'Attach File to Client'}</span>
              </button>
            </div>
          </div>

          {clientFiles.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-center space-y-3 shadow-sm">
              <FolderOpen className="w-12 h-12 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {isAr ? 'لا توجد ملفات مرفقة حالياً' : 'No files in client vault yet'}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isAr
                  ? 'يمكنك فتح بروفايل أي عميل وإرفاق الملفات، العقود، والتقارير الفنية الخاصة به.'
                  : 'Open any client profile to attach files, contracts, and technical deliverables.'}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111318] rounded-3xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-4 text-start">{isAr ? 'عنوان الملف' : 'File Title'}</th>
                      <th className="p-4 text-start">{isAr ? 'العميل المفوتر' : 'Client'}</th>
                      <th className="p-4 text-center">{isAr ? 'التصنيف' : 'Category'}</th>
                      <th className="p-4 text-center">{isAr ? 'الحجم والتاريخ' : 'Size & Date'}</th>
                      <th className="p-4 text-end">{isAr ? 'الإجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {clientFiles.map((file) => (
                      <tr key={file.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="p-4">
                          <span className="font-bold text-slate-900 dark:text-white block">{file.title}</span>
                          <span className="text-[11px] text-slate-400 font-mono">{file.fileName}</span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => {
                              const c = allSubscribers.find((u) => u.email?.toLowerCase() === file.userEmail?.toLowerCase());
                              if (c) setSelectedClientForProfile(c);
                            }}
                            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline block text-start"
                          >
                            {file.userName || file.userEmail}
                          </button>
                          <span className="text-[10px] text-slate-400 font-mono">{file.userEmail}</span>
                        </td>
                        <td className="p-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                            {file.category}
                          </span>
                        </td>
                        <td className="p-4 text-center font-mono text-[11px] text-slate-500">
                          {file.fileSize || '-'} • {new Date(file.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            {file.fileUrl && (
                              <a
                                href={file.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                download={file.fileName}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>{isAr ? 'تحميل' : 'Download'}</span>
                              </a>
                            )}
                            <button
                              onClick={() => deleteClientFile(file.id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. CLIENTS MESSAGES TAB */}
      {activeSubTab === 'messages' && (
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-500" />
              <span>{isAr ? 'سجل المراسلات والتحديثات المباشرة مع العملاء' : 'Direct Messages Hub'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isAr
                ? 'متابعة رسائل الدعم الفني، التحديثات المرسلة، واستفسارات المشتركين.'
                : 'Track customer support messages, system notifications, and inquiries.'}
            </p>
          </div>

          {clientDirectMessages.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-center space-y-3 shadow-sm">
              <MessageSquare className="w-12 h-12 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {isAr ? 'لا توجد رسائل مسجلة' : 'No direct messages yet'}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isAr
                  ? 'يمكنك إرسال رسائل وتحديثات للمشتركين من خلال صفحة ملف العميل.'
                  : 'You can send updates and direct notices from any client profile.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {clientDirectMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-5 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          msg.sender === 'admin'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {msg.sender === 'admin' ? (isAr ? 'صادرة من المشرف' : 'From Admin') : (isAr ? 'واردة من العميل' : 'From Client')}
                      </span>
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {msg.subject || (isAr ? 'تحديث ومتابعة' : 'Update')}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {msg.userEmail}
                      </span>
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
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/20 hover:underline dir-ltr"
                          dir="ltr"
                        >
                          <Globe className="w-2.5 h-2.5" />
                          <span>{msg.domain}</span>
                          <ExternalLink className="w-2 h-2" />
                        </a>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {msg.message}
                    </p>

                    <span className="text-[10px] font-mono text-slate-400 block">
                      {new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <button
                      onClick={() => {
                        const c = allSubscribers.find((u) => u.email?.toLowerCase() === msg.userEmail?.toLowerCase());
                        if (c) setSelectedClientForProfile(c);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs font-bold transition-all"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>{isAr ? 'فتح المحادثة والملفات' : 'Open Vault'}</span>
                    </button>

                    <button
                      onClick={() => deleteClientDirectMessage(msg.id)}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title={isAr ? 'حذف الرسالة' : 'Delete'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. INVOICES TAB */}
      {activeSubTab === 'invoices' && (
        <div className="space-y-4">
          {/* Invoices Header & Search Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#111318] p-4 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
            <div className="relative flex-1">
              <Search className={`w-4 h-4 text-slate-400 absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2`} />
              <input
                type="text"
                value={invoiceSearchTerm}
                onChange={(e) => setInvoiceSearchTerm(e.target.value)}
                placeholder={
                  isAr
                    ? 'بحث برقم الفاتورة، اسم المشترك، البريد، أو بيان الخدمة...'
                    : 'Search by invoice #, client name, email, or item...'
                }
                className={`w-full ${isAr ? 'pr-9 pl-4' : 'pl-9 pr-4'} py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500`}
              />
              {invoiceSearchTerm && (
                <button
                  onClick={() => setInvoiceSearchTerm('')}
                  className={`absolute ${isAr ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                {filteredInvoices.length} {isAr ? 'فاتورة' : 'invoices'}
              </span>
              <div className="relative group">
                <button
                  onClick={openCreateInvoiceModal}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                  aria-label={isAr ? 'إصدار فاتورة جديدة' : 'New Invoice'}
                >
                  <DollarSign className="w-4 h-4" />
                </button>
                <div className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-30">
                  {isAr ? 'إصدار فاتورة جديدة' : 'New Invoice'}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-800" />
                </div>
              </div>
            </div>
          </div>

          {filteredInvoices.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-center space-y-3 shadow-sm">
              <FileText className="w-12 h-12 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {isAr ? 'لا توجد فواتير مطابقة للبحث' : 'No matching invoices found'}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isAr
                  ? 'يمكنك إصدار فاتورة جديدة لأي عميل أو تعديل كلمات البحث.'
                  : 'You can issue a new invoice or adjust your search filters.'}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111318] rounded-3xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-4 text-start">{isAr ? 'رقم الفاتورة' : 'Invoice #'}</th>
                      <th className="p-4 text-start">{isAr ? 'المشترك' : 'Client'}</th>
                      <th className="p-4 text-start">{isAr ? 'بيان الخدمات والبنود' : 'Services & Items'}</th>
                      <th className="p-4 text-end">{isAr ? 'المبلغ الإجمالي' : 'Total Amount'}</th>
                      <th className="p-4 text-center">{isAr ? 'طريقة الدفع' : 'Payment Method'}</th>
                      <th className="p-4 text-center">{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                      <th className="p-4 text-center">{isAr ? 'حالة السداد' : 'Status'}</th>
                      <th className="p-4 text-end">{isAr ? 'الإجراءات والطباعة' : 'Actions & Print'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="p-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {inv.invoiceNumber}
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-slate-900 dark:text-white block">
                            {inv.userName || inv.userEmail}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono block">
                            {inv.userEmail}
                          </span>
                        </td>
                        <td className="p-4 max-w-xs">
                          {inv.items && inv.items.length > 0 ? (
                            <div className="space-y-0.5">
                              <span className="font-medium text-slate-900 dark:text-white block truncate">
                                {inv.items[0].description}
                              </span>
                              {inv.items.length > 1 && (
                                <span className="inline-block text-[10px] text-indigo-600 dark:text-indigo-400 font-bold">
                                  +{inv.items.length - 1} {isAr ? 'بنود / خدمات إضافية' : 'more items'}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="p-4 text-end font-mono font-bold text-slate-900 dark:text-white">
                          {inv.total || inv.totalAmount || inv.subtotal} {inv.currency || '$'}
                        </td>
                        <td className="p-4 text-center">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            <CreditCard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span>{inv.paymentMethod || (isAr ? 'تحويل بنكي' : 'Bank Transfer')}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center text-slate-500 font-mono">
                          {new Date(inv.dueDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                        </td>
                        <td className="p-4 text-center">
                          <select
                            value={inv.status}
                            onChange={(e) =>
                              updateInvoice(inv.id, { status: e.target.value as any })
                            }
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border focus:outline-none cursor-pointer ${
                              inv.status === 'paid'
                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                : inv.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                            }`}
                          >
                            <option value="pending">{isAr ? 'بانتظار السداد' : 'Pending'}</option>
                            <option value="paid">{isAr ? 'تم السداد (مدفوعة)' : 'Paid'}</option>
                            <option value="cancelled">{isAr ? 'ملغية' : 'Cancelled'}</option>
                          </select>
                        </td>
                        <td className="p-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Direct Print Button */}
                            <button
                              onClick={() => printInvoice(inv, language)}
                              className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-xs"
                              title={isAr ? 'طباعة الفاتورة فوراً' : 'Print Invoice'}
                              aria-label={isAr ? 'طباعة الفاتورة فوراً' : 'Print Invoice'}
                            >
                              <Printer className="w-4 h-4" />
                            </button>

                            {/* Preview Modal Button */}
                            <button
                              onClick={() => setSelectedInvoiceForPreview(inv)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-500/10 transition-colors"
                              title={isAr ? 'معاينة الفاتورة كاملة' : 'Preview'}
                              aria-label={isAr ? 'معاينة الفاتورة كاملة' : 'Preview'}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Edit Invoice Button */}
                            <button
                              onClick={() => openEditInvoiceModal(inv)}
                              className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors"
                              title={isAr ? 'تعديل بيانات الفاتورة والبنود' : 'Edit Invoice'}
                              aria-label={isAr ? 'تعديل بيانات الفاتورة والبنود' : 'Edit Invoice'}
                            >
                              <FileEdit className="w-4 h-4" />
                            </button>

                            {/* Download HTML Button */}
                            <button
                              onClick={() => downloadInvoiceHtml(inv, language)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-500/10 transition-colors"
                              title={isAr ? 'تحميل الفاتورة' : 'Download'}
                              aria-label={isAr ? 'تحميل الفاتورة' : 'Download'}
                            >
                              <Download className="w-4 h-4" />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => {
                                setConfirmDeleteType('invoice');
                                setDeleteTargetId(inv.id);
                              }}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 transition-colors"
                              title={isAr ? 'حذف الفاتورة' : 'Delete'}
                              aria-label={isAr ? 'حذف الفاتورة' : 'Delete'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT SUBSCRIPTION WITH ADVANCED TIMELINE & PRICING */}
      {/* ============================================================== */}
      {isSubscriptionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white dark:bg-[#12151C] rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-2xl flex flex-col overflow-hidden space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>
                  {editingSubscription
                    ? isAr
                      ? 'تعديل بيانات ومواعيد وأسعار الاشتراك'
                      : 'Edit Subscription, Pricing & Timeline'
                    : isAr
                    ? 'تفعيل اشتراك خدمة جديد'
                    : 'Activate New Service Subscription'}
                </span>
              </h3>
              <button
                onClick={() => setIsSubscriptionModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSubscriptionSubmit} className="flex-1 overflow-y-auto space-y-4 pe-2">
              {/* Client Selector / Custom fields */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {isAr ? '1. بيانات العميل / المشترك' : '1. Client Information'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'البريد الإلكتروني للعميل' : 'Client Email'} *
                    </label>
                    <input
                      type="email"
                      required
                      value={subModalUserEmail}
                      onChange={(e) => setSubModalUserEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'اسم العميل / المؤسسة' : 'Client Name / Org'}
                    </label>
                    <input
                      type="text"
                      value={subModalUserName}
                      onChange={(e) => setSubModalUserName(e.target.value)}
                      placeholder={isAr ? 'أحمد محمود' : 'Client Name'}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'رقم الهاتف / الواتساب' : 'Phone / WhatsApp'}
                    </label>
                    <input
                      type="tel"
                      value={subModalUserPhone}
                      onChange={(e) => setSubModalUserPhone(e.target.value)}
                      placeholder="+966 50 123 4567"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'اسم الشركة' : 'Company Name'}
                    </label>
                    <input
                      type="text"
                      value={subModalCompany}
                      onChange={(e) => setSubModalCompany(e.target.value)}
                      placeholder={isAr ? 'شركة الأعمال الرقمية' : 'Company Name'}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Linked Domain Input */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{isAr ? 'دومين الموقع المرتبط بالخدمة (Domain)' : 'Linked Website Domain'}</span>
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono select-none">
                      https://
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      value={subModalDomain}
                      onChange={(e) => setSubModalDomain(e.target.value)}
                      placeholder="example.com"
                      className="w-full ps-16 pe-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500 text-start"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {isAr ? 'اختياري — اربط الخدمة بدومين العميل لتسهيل إدارة الدعم والتجديدات ومراسلات العميل.' : 'Optional — Link subscription to client domain.'}
                  </span>
                </div>
              </div>

              {/* Service & Plan Type Selection */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {isAr ? '2. اختيار الخدمة ونوع الخطة' : '2. Service & Plan Details'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'الخدمة الرقمية' : 'Digital Service'} *
                    </label>
                    <select
                      value={subModalServiceId}
                      onChange={(e) => handleServiceOrPlanChange(e.target.value, subModalPlanType)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.id}>
                          {srv.title?.ar || srv.title?.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'نوع دورة الاشتراك' : 'Subscription Cycle'}
                    </label>
                    <select
                      value={subModalPlanType}
                      onChange={(e) => handleServiceOrPlanChange(subModalServiceId, e.target.value as SubscriptionCycle)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="monthly">{isAr ? 'اشتراك شهري (Monthly)' : 'Monthly Plan'}</option>
                      <option value="annual">{isAr ? 'اشتراك سنوي (Annual)' : 'Annual Plan'}</option>
                      <option value="once">{isAr ? 'تنفيذ لمرة واحدة (One-Time)' : 'One-Time Project'}</option>
                      <option value="custom">{isAr ? 'خطة مخصصة (Custom)' : 'Custom Plan'}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'سعر الاشتراك المتفق عليه' : 'Subscription Price'} *
                    </label>
                    <div className="relative">
                      <span className="absolute start-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-500">
                        {subModalCurrency}
                      </span>
                      <input
                        type="number"
                        min={0}
                        required
                        value={subModalPrice}
                        onChange={(e) => setSubModalPrice(Number(e.target.value))}
                        className="w-full ps-8 pe-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'رمز العملة' : 'Currency Symbol'}
                    </label>
                    <input
                      type="text"
                      value={subModalCurrency}
                      onChange={(e) => setSubModalCurrency(e.target.value)}
                      placeholder="$ / SAR / EGP"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Subscription Timeline, Dates & Duration */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{isAr ? '3. مواعيد الاشتراك والمدة الزمنية' : '3. Dates & Subscription Duration'}</span>
                  </h4>

                  {/* Quick Duration Preset Buttons */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400">{isAr ? 'تحديد سريع:' : 'Quick:'}</span>
                    <button
                      type="button"
                      onClick={() => applyDurationPreset(1)}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50"
                    >
                      {isAr ? '1 شهر' : '1 Mo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDurationPreset(3)}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50"
                    >
                      {isAr ? '3 أشهر' : '3 Mo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDurationPreset(6)}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50"
                    >
                      {isAr ? '6 أشهر' : '6 Mo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDurationPreset(12)}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50"
                    >
                      {isAr ? '1 سنة' : '1 Yr'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'تاريخ بدء الاشتراك' : 'Subscription Start Date'} *
                    </label>
                    <input
                      type="date"
                      required
                      value={subModalStartDate}
                      onChange={(e) => {
                        setSubModalStartDate(e.target.value);
                        setSubModalEndDate(computeEndDate(e.target.value, subModalDurationMonths));
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'تاريخ انتهاء / تجديد الاشتراك' : 'Subscription End / Renewal Date'} *
                    </label>
                    <input
                      type="date"
                      required
                      value={subModalEndDate}
                      onChange={(e) => setSubModalEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'حالة الاشتراك' : 'Subscription Status'}
                    </label>
                    <select
                      value={subModalStatus}
                      onChange={(e) => setSubModalStatus(e.target.value as SubscriptionStatus)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="active">{isAr ? 'نشط (ساري المفعول)' : 'Active'}</option>
                      <option value="pending">{isAr ? 'بانتظار التفعيل' : 'Pending'}</option>
                      <option value="suspended">{isAr ? 'معلق / موقوف مؤقتاً' : 'Suspended'}</option>
                      <option value="expired">{isAr ? 'منتهي الصلاحية' : 'Expired'}</option>
                      <option value="cancelled">{isAr ? 'ملغي' : 'Cancelled'}</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="autoRenewCheck"
                      checked={subModalAutoRenew}
                      onChange={(e) => setSubModalAutoRenew(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="autoRenewCheck" className="text-xs font-semibold text-slate-700 dark:text-zinc-300 cursor-pointer">
                      {isAr ? 'تجديد الاشتراك تلقائياً عند الانتهاء' : 'Auto-renew on expiry'}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'ملاحظات أو شروط خاصة بالاشتراك' : 'Special Notes / SLA'}
                  </label>
                  <textarea
                    rows={2}
                    value={subModalNotes}
                    onChange={(e) => setSubModalNotes(e.target.value)}
                    placeholder={isAr ? 'يشمل 4 ساعات دعم فني شهرياً والتحديثات الدورية...' : 'Includes 4 hours monthly maintenance...'}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsSubscriptionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSavingSubscription || subCooldownSeconds > 0}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSavingSubscription ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{isAr ? 'جاري تأكيد وحفظ الاشتراك...' : 'Saving & Confirming...'}</span>
                    </>
                  ) : subCooldownSeconds > 0 ? (
                    <>
                      <Clock className="w-4 h-4" />
                      <span>{isAr ? `انتظر (${subCooldownSeconds} ث)...` : `Wait (${subCooldownSeconds}s)...`}</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>{isAr ? 'حفظ وتأكيد الاشتراك' : 'Save & Confirm Subscription'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT SUBSCRIBER */}
      {isSubscriberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#12151C] w-full max-w-lg rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              {editingSubscriber ? (isAr ? 'تعديل بيانات المشترك' : 'Edit Subscriber') : (isAr ? 'إضافة مشترك جديد' : 'New Subscriber')}
            </h3>
            <form onSubmit={handleSaveSubscriber} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                  {isAr ? 'الاسم بالكامل' : 'Full Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={subFormName}
                  onChange={(e) => setSubFormName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                  {isAr ? 'البريد الإلكتروني' : 'Email'} *
                </label>
                <input
                  type="email"
                  required
                  value={subFormEmail}
                  onChange={(e) => setSubFormEmail(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'الهاتف' : 'Phone'}
                  </label>
                  <input
                    type="tel"
                    value={subFormPhone}
                    onChange={(e) => setSubFormPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'الشركة' : 'Company'}
                  </label>
                  <input
                    type="text"
                    value={subFormCompany}
                    onChange={(e) => setSubFormCompany(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'نوع الصلاحية' : 'Role'}
                  </label>
                  <select
                    value={subFormRole}
                    onChange={(e) => setSubFormRole(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="subscriber">{isAr ? 'مشترك (عميل)' : 'Subscriber'}</option>
                    <option value="admin">{isAr ? 'مدير نظام (Admin)' : 'Admin'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'الحالة' : 'Status'}
                  </label>
                  <select
                    value={subFormActive ? 'active' : 'suspended'}
                    onChange={(e) => setSubFormActive(e.target.value === 'active')}
                    className="w-full px-3 py-2 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="active">{isAr ? 'نشط' : 'Active'}</option>
                    <option value="suspended">{isAr ? 'معلق / موقوف' : 'Suspended'}</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsSubscriberModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25"
                >
                  {isAr ? 'حفظ البيانات' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ISSUE INVOICE (MULTI-SERVICE & DYNAMIC ITEMS) */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white dark:bg-[#12151C] rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-2xl flex flex-col overflow-hidden space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                {editingInvoiceId ? (
                  <FileEdit className="w-5 h-5 text-indigo-500 shrink-0" />
                ) : (
                  <DollarSign className="w-5 h-5 text-emerald-500 shrink-0" />
                )}
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>
                      {editingInvoiceId
                        ? isAr
                          ? `تعديل بيانات الفاتورة (${editingInvoiceNumber || ''})`
                          : `Edit Invoice (${editingInvoiceNumber || ''})`
                        : isAr
                        ? 'إصدار فاتورة رسمية متقدمة (خدمات متعددة)'
                        : 'Issue Official Multi-Item Invoice'}
                    </span>
                    {editingInvoiceId && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        {isAr ? 'وضع التعديل' : 'Edit Mode'}
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {editingInvoiceId
                      ? isAr
                        ? 'يمكنك تعديل بيانات العميل، البنود، الأسعار، طريقة الدفع وموعد الاستحقاق'
                        : 'Update client details, line items, pricing, payment method, and due date'
                      : isAr
                      ? 'إنشاء فاتورة جديدة مع حساب تلقائي للمجاميع وإرفاق وسائل الدفع'
                      : 'Create new invoice with auto-total calculation and payment methods'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInvoiceModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit} className="space-y-4 overflow-y-auto flex-1 pe-1">
              {/* 1. Client Selection & Details */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-indigo-500" />
                  <span>{isAr ? 'بيانات العميل المفوتر' : 'Client & Billing Details'}</span>
                </h4>

                {/* Quick Pick Existing Subscriber */}
                {allSubscribers.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {isAr ? 'اختيار سريع من قائمة المشتركين المسجلين' : 'Quick select registered client'}
                    </label>
                    <select
                      onChange={(e) => {
                        const client = allSubscribers.find((s) => s.email === e.target.value);
                        if (client) {
                          setInvoiceUserEmail(client.email);
                          setInvoiceUserName(client.name);
                        }
                      }}
                      value={allSubscribers.some((s) => s.email === invoiceUserEmail) ? invoiceUserEmail : ''}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">{isAr ? '-- اختر عميل مسجل أو اكتب يدويًا --' : '-- Select client or enter manually --'}</option>
                      {allSubscribers.map((client) => (
                        <option key={client.uid} value={client.email}>
                          {client.name} ({client.email}){client.company ? ` - ${client.company}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'البريد الإلكتروني للعميل' : 'Client Email'} *
                    </label>
                    <input
                      type="email"
                      required
                      value={invoiceUserEmail}
                      onChange={(e) => setInvoiceUserEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                      {isAr ? 'اسم العميل / الشركة' : 'Client Name / Company'}
                    </label>
                    <input
                      type="text"
                      value={invoiceUserName}
                      onChange={(e) => setInvoiceUserName(e.target.value)}
                      placeholder={isAr ? 'محمد أحمد / شركة الرؤية' : 'John Doe / TechCorp'}
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Currency, Due Date, Status & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'عملة الفاتورة' : 'Invoice Currency'}
                  </label>
                  <select
                    value={invoiceCurrency}
                    onChange={(e) => setInvoiceCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-bold"
                  >
                    <option value="USD">USD ($) — دولار أمريكي</option>
                    <option value="EGP">EGP (ج.م) — جنيه مصري</option>
                    <option value="AED">AED (د.إ) — درهم إماراتي</option>
                    <option value="SAR">SAR (ر.س) — ريال سعودي</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'طريقة الدفع' : 'Payment Method'} *
                  </label>
                  <select
                    value={invoicePaymentMethod}
                    onChange={(e) => setInvoicePaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-semibold"
                  >
                    {PAYMENT_METHOD_PRESETS.map((pm) => (
                      <option key={pm.id} value={pm.id}>
                        {isAr ? pm.labelAr : pm.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'تاريخ الاستحقاق' : 'Due Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={invoiceDueDate}
                    onChange={(e) => setInvoiceDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                    {isAr ? 'حالة السداد' : 'Initial Status'}
                  </label>
                  <select
                    value={invoiceStatus}
                    onChange={(e) => setInvoiceStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="pending">{isAr ? 'بانتظار السداد (Pending)' : 'Pending'}</option>
                    <option value="paid">{isAr ? 'تم السداد (Paid)' : 'Paid'}</option>
                    <option value="cancelled">{isAr ? 'ملغية (Cancelled)' : 'Cancelled'}</option>
                  </select>
                </div>
              </div>

              {/* Custom Payment Method Input (Conditional) */}
              {invoicePaymentMethod === 'custom' && (
                <div className="p-3 rounded-2xl bg-indigo-500/5 border border-indigo-500/20">
                  <label className="block text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                    {isAr ? 'اكتب اسم طريقة الدفع المخصصة' : 'Enter Custom Payment Method Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={invoiceCustomPaymentMethod}
                    onChange={(e) => setInvoiceCustomPaymentMethod(e.target.value)}
                    placeholder={isAr ? 'مثال: ويسترن يونيون، شيك مصرفي، أو تحويل محلي خاص' : 'e.g., Western Union, Bank Cheque, Crypto'}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {/* 3. Multi-Line Services & Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-500" />
                    <span>{isAr ? 'بنود الخدمات والأسعار المفوترة' : 'Invoice Items & Services'}</span>
                  </label>
                  <button
                    type="button"
                    onClick={addInvoiceItem}
                    className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إضافة بند / خدمة أخرى' : 'Add Item'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {invoiceItems.map((item, index) => {
                    const lineTotal = (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5 space-y-2.5 relative"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {isAr ? `البند #${index + 1}` : `Item #${index + 1}`}
                          </span>
                          {invoiceItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeInvoiceItem(item.id)}
                              className="text-rose-500 hover:text-rose-600 text-xs flex items-center gap-1"
                              title={isAr ? 'حذف هذا البند' : 'Remove Item'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span className="text-[10px]">{isAr ? 'حذف البند' : 'Delete'}</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                          {/* Service Selector */}
                          <div className="sm:col-span-6">
                            <label className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                              {isAr ? 'نوع الخدمة' : 'Service Type'}
                            </label>
                            <select
                              value={item.serviceId}
                              onChange={(e) => updateInvoiceItem(item.id, { serviceId: e.target.value })}
                              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                            >
                              {services.map((svc) => (
                                <option key={svc.id} value={svc.id}>
                                  {svc.title[language] || svc.title.ar} ({svc.price})
                                </option>
                              ))}
                              <option value="custom">
                                {isAr ? '✨ إضافة خدمة مخصصة (كتابة يدويًا)' : '✨ Custom Custom Service (Manual)'}
                              </option>
                            </select>
                          </div>

                          {/* Unit Price */}
                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                              {isAr ? `السعر (${invoiceCurrency})` : `Price (${invoiceCurrency})`}
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={item.unitPrice}
                              onChange={(e) => updateInvoiceItem(item.id, { unitPrice: Number(e.target.value) })}
                              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>

                          {/* Quantity */}
                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                              {isAr ? 'الكمية' : 'Qty'}
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) => updateInvoiceItem(item.id, { quantity: Number(e.target.value) })}
                              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>
                        </div>

                        {/* Custom Name / Description Field */}
                        {item.serviceId === 'custom' && (
                          <div>
                            <label className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                              {isAr ? 'اسم وبيان الخدمة المخصصة' : 'Custom Service Name & Description'} *
                            </label>
                            <input
                              type="text"
                              required
                              value={item.customName || ''}
                              onChange={(e) => updateInvoiceItem(item.id, { customName: e.target.value })}
                              placeholder={isAr ? 'مثال: استشارات أمن سيبراني وصيانة سيرفرات خاصة' : 'e.g., Dedicated Server Maintenance'}
                              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#181B22] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                        )}

                        <div className="text-end text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {isAr ? 'الإجمالي للبند:' : 'Line Total:'}{' '}
                          <span className="font-bold text-slate-900 dark:text-white">
                            {lineTotal} {invoiceCurrency}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Notes & Remarks */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-[#C5C9D3] mb-1">
                  {isAr ? 'ملاحظات وتفاصيل الفاتورة' : 'Invoice Notes'}
                </label>
                <textarea
                  rows={2}
                  value={invoiceNotes}
                  onChange={(e) => setInvoiceNotes(e.target.value)}
                  placeholder={isAr ? 'فاتورة رسمية صادرة من محمد جمعة' : 'Official invoice issued by Mohamed Gomaa'}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* 5. Live Total Summary Box */}
              <div className="p-4 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">{isAr ? 'إجمالي قيمة الفاتورة المطلوب سدادها:' : 'Total Amount Due:'}</span>
                  <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
                    {invoiceItems.reduce((acc, it) => acc + (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0), 0)}{' '}
                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{invoiceCurrency}</span>
                  </span>
                </div>
                <div className="text-end text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{invoiceItems.length} {isAr ? 'بنود مفوترة' : 'items'}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all ${
                    editingInvoiceId
                      ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
                      : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25'
                  }`}
                >
                  {editingInvoiceId ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حفظ تعديلات الفاتورة' : 'Save Invoice Changes'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إصدار الفاتورة وتثبيتها' : 'Issue & Save Invoice'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        isOpen={Boolean(confirmDeleteType && deleteTargetId)}
        title={isAr ? 'تأكيد الحذف النهائي' : 'Confirm Permanent Deletion'}
        message={
          isAr
            ? 'هل أنت متأكد من رغبتك في حذف هذا العنصر؟ لا يمكن التراجع عن هذه الخطوة.'
            : 'Are you sure you want to delete this record permanently?'
        }
        confirmText={isAr ? 'نعم، حذف' : 'Delete'}
        cancelText={isAr ? 'إلغاء' : 'Cancel'}
        onConfirm={executeDelete}
        onCancel={() => {
          setConfirmDeleteType(null);
          setDeleteTargetId(null);
        }}
      />

      {/* CLIENT PROFILE & FILE BOX MODAL */}
      {selectedClientForProfile && (
        <ClientProfileFileBoxModal
          client={selectedClientForProfile}
          language={language}
          initialOpenUpload={openProfileInUploadMode}
          onClose={() => {
            setSelectedClientForProfile(null);
            setOpenProfileInUploadMode(false);
          }}
          onOpenIssueInvoice={(clientEmail, clientName) => {
            openInvoiceForSubscriber(clientEmail, clientName);
          }}
          onEditInvoice={(inv) => {
            openEditInvoiceModal(inv);
          }}
        />
      )}

      {/* INVOICE PREVIEW & PRINT MODAL */}
      {selectedInvoiceForPreview && (
        <InvoicePreviewModal
          invoice={selectedInvoiceForPreview}
          language={language}
          onClose={() => setSelectedInvoiceForPreview(null)}
        />
      )}
    </div>
  );
};

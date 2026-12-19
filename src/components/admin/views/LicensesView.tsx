import React, { useMemo, useState } from 'react';
import {
  KeyRound,
  Plus,
  Search,
  Copy,
  Check,
  Download,
  Smartphone,
  Globe,
  Layers,
  ShieldCheck,
  Ban,
  Clock,
  Edit,
  Trash2,
  RefreshCw,
  FileJson,
  UploadCloud,
  ExternalLink,
  X,
  Sparkles,
  User,
  Link2,
  Flame,
  UserCog,
  Eye,
  EyeOff,
  ClipboardPaste,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import {
  ClientLicense,
  Language,
  LicenseFirebaseConfig,
  LicensePlatform,
  LicenseStatus,
  LicenseSystemAdmin,
} from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';
import { uploadFileToPhpHost } from '../../../services/uploaderService';
import { cmsService } from '../../../services/cmsService';
import {
  generateLicenseKey,
  generateActivationCode,
  generateStrongPassword,
  parseFirebaseConfigSnippet,
  buildDefaultConfigJson,
  downloadLicenseConfigFile,
} from '../../../utils/licenseHelpers';

interface LicensesViewProps {
  language: Language;
}

const EMPTY_FIREBASE_CONFIG: LicenseFirebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
  measurementId: '',
  databaseId: '(default)',
};

const EMPTY_SYSTEM_ADMIN: LicenseSystemAdmin = {
  email: '',
  password: '',
  name: '',
  role: 'admin',
};

interface LicenseFormState {
  id?: string;
  clientId: string;
  userEmail: string;
  userName: string;
  subscriptionId: string;
  appName: string;
  platform: LicensePlatform;
  packageId: string;
  domain: string;
  licenseKey: string;
  activationCode: string;
  status: LicenseStatus;
  expiresAt: string;
  maxDevices: string;
  appDownloadUrl: string;
  configFileName: string;
  configJson: string;
  configFileUrl: string;
  includeFirebaseConfig: boolean;
  firebaseConfig: LicenseFirebaseConfig;
  includeSystemAdmin: boolean;
  systemAdmin: LicenseSystemAdmin;
  notes: string;
}

const createEmptyForm = (): LicenseFormState => {
  const key = generateLicenseKey('android');
  const code = generateActivationCode();
  return {
    clientId: '',
    userEmail: '',
    userName: '',
    subscriptionId: '',
    appName: '',
    platform: 'android',
    packageId: '',
    domain: '',
    licenseKey: key,
    activationCode: code,
    status: 'active',
    expiresAt: '',
    maxDevices: '1',
    appDownloadUrl: '',
    configFileName: 'app-config.json',
    configJson: buildDefaultConfigJson({
      appName: '',
      platform: 'android',
      licenseKey: key,
      activationCode: code,
      maxDevices: 1,
    }),
    configFileUrl: '',
    includeFirebaseConfig: false,
    firebaseConfig: { ...EMPTY_FIREBASE_CONFIG },
    includeSystemAdmin: false,
    systemAdmin: { ...EMPTY_SYSTEM_ADMIN },
    notes: '',
  };
};

export const LicensesView: React.FC<LicensesViewProps> = ({ language }) => {
  const isAr = language === 'ar';
  const {
    clientLicenses,
    subscribers,
    subscriptions,
    settings,
    createClientLicense,
    updateClientLicense,
    deleteClientLicense,
    showToast,
  } = useCms();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LicenseStatus>('all');
  const [platformFilter, setPlatformFilter] = useState<'all' | LicensePlatform>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClientLicense | null>(null);

  // Modal Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LicenseFormState>(createEmptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingConfig, setIsUploadingConfig] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [firebasePasteRaw, setFirebasePasteRaw] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);

  // Build deduplicated subscriber choices from subscribers + subscriptions
  const subscriberOptions = useMemo(() => {
    const map = new Map<string, { uid: string; email: string; name: string }>();
    subscribers.forEach((s) => {
      if (s.email) {
        map.set(s.email.toLowerCase(), {
          uid: s.uid,
          email: s.email,
          name: s.name || s.email.split('@')[0],
        });
      }
    });
    subscriptions.forEach((sub) => {
      if (sub.userEmail && !map.has(sub.userEmail.toLowerCase())) {
        map.set(sub.userEmail.toLowerCase(), {
          uid: sub.userId,
          email: sub.userEmail,
          name: sub.userName || sub.userEmail.split('@')[0],
        });
      }
    });
    return Array.from(map.values());
  }, [subscribers, subscriptions]);

  // Subscriptions belonging to currently selected subscriber in modal
  const selectedClientSubscriptions = useMemo(() => {
    if (!form.userEmail && !form.clientId) return [];
    return subscriptions.filter(
      (s) =>
        (form.clientId && s.userId === form.clientId) ||
        (form.userEmail && s.userEmail?.toLowerCase() === form.userEmail.toLowerCase())
    );
  }, [subscriptions, form.clientId, form.userEmail]);

  const filteredLicenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clientLicenses.filter((lic) => {
      if (statusFilter !== 'all' && lic.status !== statusFilter) return false;
      if (platformFilter !== 'all' && lic.platform !== platformFilter) return false;
      if (!q) return true;
      const haystack = [
        lic.appName,
        lic.userName,
        lic.userEmail,
        lic.licenseKey,
        lic.activationCode,
        lic.domain,
        lic.packageId,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [clientLicenses, statusFilter, platformFilter, searchQuery]);

  const stats = useMemo(
    () => ({
      total: clientLicenses.length,
      active: clientLicenses.filter((l) => l.status === 'active').length,
      android: clientLicenses.filter((l) => l.platform === 'android' || l.platform === 'both').length,
      web: clientLicenses.filter((l) => l.platform === 'web' || l.platform === 'both').length,
      inactive: clientLicenses.filter((l) => l.status !== 'active').length,
    }),
    [clientLicenses]
  );

  const openNewModal = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setJsonError(null);
    setFirebasePasteRaw('');
    setShowAdminPass(false);
    setIsModalOpen(true);
  };

  const openEditModal = (lic: ClientLicense) => {
    setEditingId(lic.id);
    setForm({
      id: lic.id,
      clientId: lic.clientId || '',
      userEmail: lic.userEmail || '',
      userName: lic.userName || '',
      subscriptionId: lic.subscriptionId || '',
      appName: lic.appName || '',
      platform: lic.platform || 'android',
      packageId: lic.packageId || '',
      domain: lic.domain || '',
      licenseKey: lic.licenseKey || '',
      activationCode: lic.activationCode || '',
      status: lic.status || 'active',
      expiresAt: lic.expiresAt ? lic.expiresAt.slice(0, 10) : '',
      maxDevices: lic.maxDevices ? String(lic.maxDevices) : '1',
      appDownloadUrl: lic.appDownloadUrl || '',
      configFileName: lic.configFileName || 'app-config.json',
      configJson: lic.configJson || '',
      configFileUrl: lic.configFileUrl || '',
      includeFirebaseConfig: Boolean(lic.includeFirebaseConfig || lic.firebaseConfig?.apiKey),
      firebaseConfig: {
        ...EMPTY_FIREBASE_CONFIG,
        ...(lic.firebaseConfig || {}),
      },
      includeSystemAdmin: Boolean(lic.includeSystemAdmin || lic.systemAdmin?.email),
      systemAdmin: {
        ...EMPTY_SYSTEM_ADMIN,
        ...(lic.systemAdmin || {}),
      },
      notes: lic.notes || '',
    });
    setJsonError(null);
    setFirebasePasteRaw('');
    setShowAdminPass(false);
    setIsModalOpen(true);
  };

  const handleSelectSubscriber = (email: string) => {
    const matched = subscriberOptions.find((s) => s.email.toLowerCase() === email.toLowerCase());
    if (matched) {
      setForm((prev) => ({
        ...prev,
        clientId: matched.uid,
        userEmail: matched.email,
        userName: matched.name,
        subscriptionId: '',
        systemAdmin: {
          ...prev.systemAdmin,
          email:
            !prev.systemAdmin.email || prev.systemAdmin.email === prev.userEmail
              ? matched.email
              : prev.systemAdmin.email,
          name:
            !prev.systemAdmin.name || prev.systemAdmin.name === prev.userName
              ? matched.name
              : prev.systemAdmin.name,
        },
      }));
    } else {
      setForm((prev) => ({ ...prev, userEmail: email }));
    }
  };

  const handleLinkSubscription = (subId: string) => {
    const sub = selectedClientSubscriptions.find((s) => s.id === subId);
    if (!sub) {
      setForm((prev) => ({ ...prev, subscriptionId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      subscriptionId: sub.id,
      appName: prev.appName || sub.serviceTitle[language] || sub.serviceTitle.ar,
      domain: sub.domain || prev.domain,
      expiresAt: sub.endDate ? sub.endDate.slice(0, 10) : prev.expiresAt,
    }));
  };

  const handleExtractFirebaseSnippet = () => {
    const parsed = parseFirebaseConfigSnippet(firebasePasteRaw);
    if (!parsed) {
      showToast(
        isAr
          ? 'تعذر قراءة بيانات Firebase — الصق كود firebaseConfig أو JSON صحيح'
          : 'Could not parse Firebase config snippet',
        'error'
      );
      return;
    }
    setForm((prev) => ({
      ...prev,
      includeFirebaseConfig: true,
      firebaseConfig: {
        ...prev.firebaseConfig,
        ...parsed,
      },
    }));
    setFirebasePasteRaw('');
    showToast(
      isAr ? 'تم استخراج بيانات Firebase Web App وتعبئتها بنجاح' : 'Firebase Web App config extracted!',
      'success'
    );
  };

  const handleRebuildJson = () => {
    const rebuilt = buildDefaultConfigJson({
      licenseId: editingId || form.id || undefined,
      appName: form.appName,
      platform: form.platform,
      packageId: form.packageId,
      domain: form.domain,
      licenseKey: form.licenseKey,
      activationCode: form.activationCode,
      status: form.status,
      clientName: form.userName,
      clientEmail: form.userEmail,
      expiresAt: form.expiresAt || undefined,
      maxDevices: Number(form.maxDevices) || 1,
      includeFirebaseConfig: form.includeFirebaseConfig,
      firebaseConfig: form.includeFirebaseConfig ? form.firebaseConfig : undefined,
      includeSystemAdmin: form.includeSystemAdmin,
      systemAdmin: form.includeSystemAdmin
        ? {
            ...form.systemAdmin,
            email: form.systemAdmin.email.trim() || form.userEmail.trim(),
            name: form.systemAdmin.name?.trim() || form.userName.trim(),
          }
        : undefined,
    });
    setForm((prev) => ({ ...prev, configJson: rebuilt }));
    setJsonError(null);
    showToast(isAr ? 'تم توليد ملف التكوين JSON تلقائياً من البيانات' : 'JSON config generated from fields', 'info');
  };

  const handleUploadConfigFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // If it's a JSON/text config file under 200KB, we can also load its text into configJson!
    if (
      (file.name.endsWith('.json') || file.type === 'application/json') &&
      file.size < 200 * 1024
    ) {
      try {
        const text = await file.text();
        setForm((prev) => ({
          ...prev,
          configFileName: file.name,
          configJson: text,
        }));
        try {
          JSON.parse(text);
          setJsonError(null);
        } catch {
          setJsonError(isAr ? 'تنبيه: محتوى الملف ليس JSON قياسياً' : 'Note: File content is not strict JSON');
        }
        showToast(isAr ? `تم قراءة ملف التكوين "${file.name}" بنجاح` : `Loaded config file "${file.name}"`, 'success');
        return;
      } catch {
        // fall through to upload
      }
    }

    setIsUploadingConfig(true);
    try {
      const res = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (res.url) {
        setForm((prev) => ({
          ...prev,
          configFileName: file.name,
          configFileUrl: res.url,
        }));
        showToast(isAr ? 'تم رفع ملف التكوين على السيرفر بنجاح' : 'Config file uploaded successfully', 'success');
      }
    } catch (err: any) {
      showToast(err?.message || (isAr ? 'فشل رفع الملف' : 'Upload failed'), 'error');
    } finally {
      setIsUploadingConfig(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.userEmail.trim() || !form.appName.trim() || !form.licenseKey.trim()) {
      showToast(
        isAr
          ? 'يرجى إدخال بريد المشترك، اسم التطبيق/الموقع، ومفتاح التفعيل'
          : 'Please enter client email, app name, and license key',
        'error'
      );
      return;
    }

    if (form.includeFirebaseConfig) {
      if (!form.firebaseConfig.apiKey.trim() || !form.firebaseConfig.projectId.trim()) {
        showToast(
          isAr
            ? 'يرجى إدخال apiKey و projectId لبيانات Firebase Web App أو إلغاء تفعيل خيار Firebase'
            : 'Please enter Firebase apiKey & projectId or disable the Firebase option',
          'error'
        );
        return;
      }
    }

    if (form.includeSystemAdmin) {
      const adminEmailVal = form.systemAdmin.email.trim() || form.userEmail.trim();
      if (!adminEmailVal || !form.systemAdmin.password.trim()) {
        showToast(
          isAr
            ? 'يرجى إدخال إيميل وكلمة مرور مدير النظام للمشروع أو إلغاء تفعيل هذا الخيار'
            : 'Please enter system admin email and password or disable the option',
          'error'
        );
        return;
      }
    }

    let finalConfigJson = form.configJson.trim();
    if (finalConfigJson) {
      try {
        const parsed = JSON.parse(finalConfigJson);
        // Keep core license, Firebase, and System Admin blocks synchronized with form inputs
        const expiresIso = form.expiresAt
          ? new Date(`${form.expiresAt}T23:59:59.000Z`).toISOString()
          : null;
        parsed.appName = form.appName.trim();
        parsed.platform = form.platform;
        parsed.licenseKey = form.licenseKey.trim();
        parsed.activationCode = form.activationCode.trim();
        parsed.license = {
          ...(parsed.license || {}),
          key: form.licenseKey.trim(),
          activationCode: form.activationCode.trim(),
          status: form.status,
          lifetime: !expiresIso,
          expiresAt: expiresIso,
          maxDevices: Number(form.maxDevices) || 1,
        };
        parsed.limits = {
          ...(parsed.limits || {}),
          maxDevices: Number(form.maxDevices) || 1,
          expiresAt: expiresIso,
        };
        if (form.includeFirebaseConfig) {
          parsed.firebase = {
            apiKey: form.firebaseConfig.apiKey.trim(),
            authDomain: form.firebaseConfig.authDomain.trim(),
            projectId: form.firebaseConfig.projectId.trim(),
            storageBucket: form.firebaseConfig.storageBucket.trim(),
            messagingSenderId: form.firebaseConfig.messagingSenderId.trim(),
            appId: form.firebaseConfig.appId.trim(),
            ...(form.firebaseConfig.measurementId?.trim()
              ? { measurementId: form.firebaseConfig.measurementId.trim() }
              : {}),
            databaseId: form.firebaseConfig.databaseId?.trim() || '(default)',
          };
        }
        if (form.includeSystemAdmin) {
          parsed.systemAdmin = {
            email: form.systemAdmin.email.trim() || form.userEmail.trim(),
            password: form.systemAdmin.password.trim(),
            name: form.systemAdmin.name?.trim() || form.userName.trim() || 'System Admin',
            role: form.systemAdmin.role?.trim() || 'admin',
          };
        }
        finalConfigJson = JSON.stringify(parsed, null, 2);
        setJsonError(null);
      } catch {
        setJsonError(
          isAr
            ? 'يوجد خطأ في صيغة JSON داخل ملف التكوين — يرجى تصحيحه أو الضغط على "توليد تلقائي"'
            : 'Invalid JSON syntax in config file'
        );
        return;
      }
    }

    setIsSaving(true);
    try {
      const resolvedClientId =
        form.clientId.trim() || `user-${form.userEmail.trim().replace(/[^a-zA-Z0-9]/g, '')}`;
      const cleanFirebaseConfig: LicenseFirebaseConfig | undefined = form.includeFirebaseConfig
        ? {
            apiKey: form.firebaseConfig.apiKey.trim(),
            authDomain: form.firebaseConfig.authDomain.trim(),
            projectId: form.firebaseConfig.projectId.trim(),
            storageBucket: form.firebaseConfig.storageBucket.trim(),
            messagingSenderId: form.firebaseConfig.messagingSenderId.trim(),
            appId: form.firebaseConfig.appId.trim(),
            measurementId: form.firebaseConfig.measurementId?.trim() || undefined,
            databaseId: form.firebaseConfig.databaseId?.trim() || '(default)',
          }
        : undefined;

      const cleanSystemAdmin: LicenseSystemAdmin | undefined = form.includeSystemAdmin
        ? {
            email: form.systemAdmin.email.trim() || form.userEmail.trim(),
            password: form.systemAdmin.password.trim(),
            name: form.systemAdmin.name?.trim() || form.userName.trim() || 'System Admin',
            role: form.systemAdmin.role?.trim() || 'admin',
          }
        : undefined;

      const payload = {
        clientId: resolvedClientId,
        userEmail: form.userEmail.trim(),
        userName: form.userName.trim() || form.userEmail.trim().split('@')[0],
        subscriptionId: form.subscriptionId || undefined,
        appName: form.appName.trim(),
        platform: form.platform,
        packageId: form.packageId.trim() || undefined,
        domain: form.domain.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '') || undefined,
        licenseKey: form.licenseKey.trim(),
        activationCode: form.activationCode.trim() || undefined,
        status: form.status,
        expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59.000Z`).toISOString() : undefined,
        maxDevices: Number(form.maxDevices) || 1,
        appDownloadUrl: form.appDownloadUrl.trim() || undefined,
        configFileName: form.configFileName.trim() || 'app-config.json',
        configJson: finalConfigJson || undefined,
        configFileUrl: form.configFileUrl.trim() || undefined,
        includeFirebaseConfig: form.includeFirebaseConfig,
        firebaseConfig: cleanFirebaseConfig,
        includeSystemAdmin: form.includeSystemAdmin,
        systemAdmin: cleanSystemAdmin,
        notes: form.notes.trim() || undefined,
      };

      if (editingId) {
        await updateClientLicense(editingId, payload);
      } else {
        await createClientLicense(payload);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      showToast(err?.message || (isAr ? 'فشل حفظ كود التفعيل' : 'Failed to save license'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (lic: ClientLicense) => {
    const nextStatus: LicenseStatus = lic.status === 'active' ? 'suspended' : 'active';
    await updateClientLicense(lic.id, { status: nextStatus });
  };

  const handleCopy = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(keyId);
    setTimeout(() => setCopiedId(null), 1800);
    showToast(isAr ? 'تم النسخ إلى الحافظة' : 'Copied to clipboard', 'info');
  };

  const getStatusBadge = (status: LicenseStatus) => {
    switch (status) {
      case 'active':
        return {
          label: isAr ? 'مفعّل ونشط' : 'Active',
          cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        };
      case 'suspended':
        return {
          label: isAr ? 'موقوف مؤقتاً' : 'Suspended',
          cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
        };
      case 'expired':
        return {
          label: isAr ? 'منتهي الصلاحية' : 'Expired',
          cls: 'bg-zinc-700/60 text-zinc-300 border-zinc-600',
        };
      case 'revoked':
        return {
          label: isAr ? 'ملغى نهائياً' : 'Revoked',
          cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        };
    }
  };

  const getPlatformBadge = (platform: LicensePlatform) => {
    if (platform === 'android') {
      return {
        label: isAr ? 'تطبيق أندرويد' : 'Android App',
        icon: Smartphone,
        cls: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
      };
    }
    if (platform === 'web') {
      return {
        label: isAr ? 'تطبيق ويب' : 'Web App',
        icon: Globe,
        cls: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
      };
    }
    return {
      label: isAr ? 'أندرويد + ويب' : 'Android + Web',
      icon: Layers,
      cls: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic flex items-center gap-2.5">
            <KeyRound className="w-6 h-6 text-emerald-400" />
            <span>{isAr ? 'أكواد التفعيل وملفات التكوين للمشتركين' : 'Subscriber Activation Keys & Config Files'}</span>
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'أصدر مفاتيح تفعيل وملفات JSON جاهزة لتطبيقات الأندرويد وتطبيقات الويب الموحدة، وتحكم في تفعيلها أو إيقافها لحظياً.'
              : 'Issue activation keys and ready-to-download config files for unified Android & Web apps, and manage access in real time.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إصدار كود وملف تكوين جديد' : 'Issue License & Config'}</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: isAr ? 'إجمالي التراخيص' : 'Total Licenses', value: stats.total, color: 'text-white' },
          { label: isAr ? 'مفعّلة ونشطة' : 'Active Keys', value: stats.active, color: 'text-emerald-400' },
          { label: isAr ? 'تطبيقات أندرويد' : 'Android Apps', value: stats.android, color: 'text-teal-400' },
          { label: isAr ? 'تطبيقات الويب' : 'Web Apps', value: stats.web, color: 'text-cyan-400' },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-[#111318] border border-white/5 flex flex-col justify-between"
          >
            <span className="text-[11px] text-[#9297A3]">{stat.label}</span>
            <span className={`text-2xl font-extrabold font-mono mt-1 ${stat.color}`}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Search & Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-[#111318] border border-white/5 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث بالمشترك، الإيميل، مفتاح التفعيل، اسم التطبيق، أو الدومين...'
                  : 'Search by client, email, key, app name, or domain...'
              }
              className="w-full ps-9 pe-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {(
              [
                { id: 'all', label: isAr ? 'الكل' : 'All' },
                { id: 'active', label: isAr ? 'مفعّل' : 'Active' },
                { id: 'suspended', label: isAr ? 'موقوف' : 'Suspended' },
                { id: 'expired', label: isAr ? 'منتهي' : 'Expired' },
                { id: 'revoked', label: isAr ? 'ملغى' : 'Revoked' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {(
            [
              { id: 'all', label: isAr ? 'جميع المنصات' : 'All Platforms' },
              { id: 'android', label: isAr ? 'أندرويد فقط' : 'Android' },
              { id: 'web', label: isAr ? 'ويب فقط' : 'Web' },
              { id: 'both', label: isAr ? 'أندرويد + ويب' : 'Android + Web' },
            ] as const
          ).map((pf) => (
            <button
              key={pf.id}
              type="button"
              onClick={() => setPlatformFilter(pf.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                platformFilter === pf.id
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-[#9297A3] hover:text-white'
              }`}
            >
              {pf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Licenses List */}
      {filteredLicenses.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-[#111318] border border-white/5 space-y-3">
          <KeyRound className="w-10 h-10 mx-auto text-emerald-400 opacity-30" />
          <p className="text-xs text-[#9297A3]">
            {isAr
              ? 'لا توجد أكواد تفعيل مضافة حالياً. اضغط لإصدار أول كود وملف تكوين لمشترك.'
              : 'No activation licenses found. Issue your first license key & config file.'}
          </p>
          <button
            type="button"
            onClick={openNewModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {isAr ? 'إصدار أول كود تفعيل' : 'Issue First License'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredLicenses.map((lic) => {
            const statusInfo = getStatusBadge(lic.status);
            const platformInfo = getPlatformBadge(lic.platform);
            const PlatformIcon = platformInfo.icon;
            const hasConfig = Boolean(lic.configJson?.trim() || lic.configFileUrl?.trim());

            return (
              <div
                key={lic.id}
                className="p-5 rounded-2xl bg-[#111318] border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top Row: App Name + Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-white truncate font-arabic">
                          {lic.appName}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border ${platformInfo.cls}`}
                        >
                          <PlatformIcon className="w-3 h-3" />
                          <span>{platformInfo.label}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-[#9297A3] flex-wrap">
                        <span className="inline-flex items-center gap-1 text-zinc-200 font-medium">
                          <User className="w-3 h-3 text-indigo-400" />
                          {lic.userName || lic.userEmail}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-[10px]">{lic.userEmail}</span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${statusInfo.cls}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* License Key & Activation Code Box */}
                  <div className="p-3 rounded-xl bg-[#08090B] border border-white/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] text-zinc-500 block">
                          {isAr ? 'مفتاح التفعيل (License Key)' : 'License Key'}
                        </span>
                        <code className="text-xs sm:text-sm font-mono font-bold text-emerald-400 break-all" dir="ltr">
                          {lic.licenseKey}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(lic.licenseKey, `${lic.id}-key`)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-emerald-600 text-zinc-300 hover:text-white transition-colors shrink-0 cursor-pointer"
                        title={isAr ? 'نسخ المفتاح' : 'Copy Key'}
                      >
                        {copiedId === `${lic.id}-key` ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {lic.activationCode && (
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-zinc-500">
                            {isAr ? 'كود التفعيل السريع:' : 'Activation Code:'}
                          </span>
                          <code className="text-xs font-mono font-bold text-cyan-300" dir="ltr">
                            {lic.activationCode}
                          </code>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(lic.activationCode!, `${lic.id}-code`)}
                          className="text-[10px] text-zinc-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === `${lic.id}-code` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{isAr ? 'نسخ' : 'Copy'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#9297A3]">
                    {lic.domain && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono text-[10px]" dir="ltr">
                        <Globe className="w-3 h-3" />
                        {lic.domain}
                      </span>
                    )}
                    {lic.packageId && (
                      <span className="px-2 py-0.5 rounded-lg bg-white/5 text-zinc-300 border border-white/10 font-mono text-[10px]" dir="ltr">
                        {lic.packageId}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 text-zinc-400 border border-white/5 text-[10px]">
                      <Clock className="w-3 h-3" />
                      {lic.expiresAt
                        ? `${isAr ? 'ينتهي:' : 'Exp:'} ${new Date(lic.expiresAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}`
                        : isAr
                        ? 'مدى الحياة'
                        : 'Lifetime'}
                    </span>
                    {lic.maxDevices && (
                      <span className="px-2 py-0.5 rounded-lg bg-white/5 text-zinc-400 border border-white/5 text-[10px]">
                        {isAr ? `الأجهزة: ${lic.maxDevices}` : `Devices: ${lic.maxDevices}`}
                      </span>
                    )}
                    {hasConfig && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-mono">
                        <FileJson className="w-3 h-3" />
                        {lic.configFileName || 'app-config.json'}
                      </span>
                    )}
                    {lic.includeFirebaseConfig && lic.firebaseConfig?.projectId && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] font-mono">
                        <Flame className="w-3 h-3" />
                        Firebase: {lic.firebaseConfig.projectId}
                      </span>
                    )}
                    {lic.includeSystemAdmin && lic.systemAdmin?.email && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-violet-500/10 text-violet-300 border border-violet-500/20 text-[10px]">
                        <UserCog className="w-3 h-3" />
                        {isAr ? 'حساب مدير مرفق' : 'Admin Account'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {hasConfig && (
                      <button
                        type="button"
                        onClick={() => {
                          void cmsService.publishLicenseStatus(lic);
                          downloadLicenseConfigFile(lic);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-[11px] font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تحميل ملف التكوين' : 'Download Config'}</span>
                      </button>
                    )}

                    {lic.appDownloadUrl && (
                      <a
                        href={lic.appDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 text-[11px] font-semibold transition-colors inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{isAr ? 'رابط التطبيق' : 'App Link'}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(lic)}
                      className={`p-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                        lic.status === 'active'
                          ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20'
                          : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                      }`}
                      title={
                        lic.status === 'active'
                          ? isAr
                            ? 'إيقاف التفعيل مؤقتاً'
                            : 'Suspend License'
                          : isAr
                          ? 'إعادة التفعيل'
                          : 'Activate License'
                      }
                    >
                      {lic.status === 'active' ? (
                        <Ban className="w-3.5 h-3.5" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(lic)}
                      className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
                      title={isAr ? 'تعديل' : 'Edit'}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(lic)}
                      className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                      title={isAr ? 'حذف' : 'Delete'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Issue / Edit License Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#111318] border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white font-arabic">
                    {editingId
                      ? isAr
                        ? 'تعديل كود التفعيل وملف التكوين'
                        : 'Edit Activation License & Config'
                      : isAr
                      ? 'إصدار كود تفعيل وملف تكوين جديد'
                      : 'Issue New License Key & Config'}
                  </h2>
                  <p className="text-[11px] text-[#9297A3]">
                    {isAr
                      ? 'سيظهر الكود وملف التكوين فوراً في لوحة تحكم المشترك'
                      : 'Key & config file will appear immediately in the subscriber portal'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Section 1: Subscriber & Linked Subscription */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  {isAr ? '1. بيانات المشترك' : '1. Subscriber Info'}
                </div>

                {subscriberOptions.length > 0 && (
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'اختر من المشتركين المسجلين:' : 'Pick Registered Subscriber:'}
                    </label>
                    <select
                      value={
                        subscriberOptions.some(
                          (s) => s.email.toLowerCase() === form.userEmail.toLowerCase()
                        )
                          ? subscriberOptions.find(
                              (s) => s.email.toLowerCase() === form.userEmail.toLowerCase()
                            )!.email
                          : ''
                      }
                      onChange={(e) => handleSelectSubscriber(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">
                        {isAr ? '-- اختر مشتركاً أو أدخل البريد يدوياً بالأسفل --' : '-- Choose subscriber or type below --'}
                      </option>
                      {subscriberOptions.map((s) => (
                        <option key={s.email} value={s.email}>
                          {s.name} ({s.email})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'بريد المشترك الإلكتروني *' : 'Subscriber Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={form.userEmail}
                      onChange={(e) => setForm((p) => ({ ...p, userEmail: e.target.value }))}
                      placeholder="client@example.com"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'اسم المشترك' : 'Subscriber Name'}
                    </label>
                    <input
                      type="text"
                      value={form.userName}
                      onChange={(e) => setForm((p) => ({ ...p, userName: e.target.value }))}
                      placeholder={isAr ? 'اسم العميل أو الشركة' : 'Client or company name'}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {selectedClientSubscriptions.length > 0 && (
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'ربط باشتراك حالي للعميل (اختياري):' : 'Link to Client Subscription (Optional):'}
                    </label>
                    <select
                      value={form.subscriptionId}
                      onChange={(e) => handleLinkSubscription(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">{isAr ? '-- بدون ربط باشتراك محدد --' : '-- No linked subscription --'}</option>
                      {selectedClientSubscriptions.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.serviceTitle[language] || sub.serviceTitle.ar}
                          {sub.domain ? ` — (${sub.domain})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Section 2: App & Platform Details */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  {isAr ? '2. تفاصيل التطبيق أو الموقع الموحد' : '2. App / Web Platform Details'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'اسم التطبيق أو الموقع *' : 'App / Website Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.appName}
                      onChange={(e) => setForm((p) => ({ ...p, appName: e.target.value }))}
                      placeholder={isAr ? 'مثال: تطبيق المتجر الذكي' : 'e.g. Smart Store App'}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'المنصة المستهدفة *' : 'Target Platform *'}
                    </label>
                    <select
                      value={form.platform}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, platform: e.target.value as LicensePlatform }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="android">{isAr ? 'تطبيق أندرويد (Android APK)' : 'Android App'}</option>
                      <option value="web">{isAr ? 'تطبيق ويب (Web App)' : 'Web App'}</option>
                      <option value="both">{isAr ? 'أندرويد + ويب معاً' : 'Android + Web'}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'الدومين المرتبط (Domain)' : 'Bound Domain'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.domain}
                      onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))}
                      placeholder="app.clientbrand.com"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'معرّف الحزمة (Package ID / Slug)' : 'Package ID / Slug'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.packageId}
                      onChange={(e) => setForm((p) => ({ ...p, packageId: e.target.value }))}
                      placeholder="com.mgstudio.store"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    {isAr ? 'رابط تحميل التطبيق الموحد أو الموقع (اختياري):' : 'Unified App APK / Web URL (Optional):'}
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={form.appDownloadUrl}
                    onChange={(e) => setForm((p) => ({ ...p, appDownloadUrl: e.target.value }))}
                    placeholder="https://downloads.yourdomain.com/app-v1.apk"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Section 3: Activation Key, Code & Limits */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  {isAr ? '3. مفاتيح التفعيل والصلاحية' : '3. Keys & Validity'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'مفتاح التفعيل (License Key) *' : 'License Key *'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        required
                        dir="ltr"
                        value={form.licenseKey}
                        onChange={(e) => setForm((p) => ({ ...p, licenseKey: e.target.value }))}
                        className="flex-1 px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-emerald-400 font-mono font-bold focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, licenseKey: generateLicenseKey(p.platform) }))
                        }
                        title={isAr ? 'توليد مفتاح جديد' : 'Generate new key'}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-emerald-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'كود التفعيل السريع (اختياري)' : 'Quick Activation Code'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={form.activationCode}
                        onChange={(e) => setForm((p) => ({ ...p, activationCode: e.target.value }))}
                        placeholder="ACT-123456"
                        className="flex-1 px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-cyan-300 font-mono font-bold focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, activationCode: generateActivationCode() }))
                        }
                        title={isAr ? 'توليد كود جديد' : 'Generate code'}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-cyan-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'الحالة' : 'Status'}
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as LicenseStatus }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="active">{isAr ? 'مفعّل ونشط' : 'Active'}</option>
                      <option value="suspended">{isAr ? 'موقوف مؤقتاً' : 'Suspended'}</option>
                      <option value="expired">{isAr ? 'منتهي الصلاحية' : 'Expired'}</option>
                      <option value="revoked">{isAr ? 'ملغى نهائياً' : 'Revoked'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'تاريخ الانتهاء (فارغ = مدى الحياة)' : 'Expires At (Empty = Lifetime)'}
                    </label>
                    <input
                      type="date"
                      dir="ltr"
                      value={form.expiresAt}
                      onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'عدد الأجهزة المسموحة' : 'Max Devices'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={form.maxDevices}
                      onChange={(e) => setForm((p) => ({ ...p, maxDevices: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Optional Firebase Web App Config */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? '4. بيانات Firebase Web App (اختياري)'
                        : '4. Firebase Web App Config (Optional)'}
                    </span>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.includeFirebaseConfig}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, includeFirebaseConfig: e.target.checked }))
                      }
                      className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
                    />
                    <span className="text-[11px] text-zinc-200 font-semibold">
                      {isAr ? 'تضمين بيانات Firebase في ملف التفعيل' : 'Include Firebase Config'}
                    </span>
                  </label>
                </div>

                {form.includeFirebaseConfig && (
                  <div className="p-4 rounded-2xl bg-[#0B0D12] border border-amber-500/20 space-y-3">
                    {/* Quick paste box */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] text-amber-300/90 font-medium">
                        {isAr
                          ? 'لصق سريع لكود firebaseConfig من Firebase Console (اختياري):'
                          : 'Quick Paste firebaseConfig snippet from Firebase Console:'}
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <textarea
                          rows={2}
                          dir="ltr"
                          value={firebasePasteRaw}
                          onChange={(e) => setFirebasePasteRaw(e.target.value)}
                          placeholder={`const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "..." };`}
                          className="flex-1 p-2.5 rounded-xl bg-[#08090B] border border-white/10 text-zinc-200 font-mono text-[10px] focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={handleExtractFirebaseSnippet}
                          className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <ClipboardPaste className="w-3.5 h-3.5" />
                          <span>{isAr ? 'استخراج تلقائي' : 'Extract'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">apiKey *</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.apiKey}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, apiKey: e.target.value },
                            }))
                          }
                          placeholder="AIzaSy..."
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">projectId *</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.projectId}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, projectId: e.target.value },
                            }))
                          }
                          placeholder="client-project-id"
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">authDomain</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.authDomain}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, authDomain: e.target.value },
                            }))
                          }
                          placeholder="client-project.firebaseapp.com"
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">storageBucket</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.storageBucket}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, storageBucket: e.target.value },
                            }))
                          }
                          placeholder="client-project.firebasestorage.app"
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">messagingSenderId</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.messagingSenderId}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: {
                                ...p.firebaseConfig,
                                messagingSenderId: e.target.value,
                              },
                            }))
                          }
                          placeholder="123456789012"
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">appId</label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.appId}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, appId: e.target.value },
                            }))
                          }
                          placeholder="1:123456789012:web:abcdef..."
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">
                          measurementId ({isAr ? 'اختياري' : 'Optional'})
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.measurementId || ''}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, measurementId: e.target.value },
                            }))
                          }
                          placeholder="G-XXXXXXXXXX"
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-400 mb-1">
                          Firestore Database ID
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={form.firebaseConfig.databaseId || '(default)'}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              firebaseConfig: { ...p.firebaseConfig, databaseId: e.target.value },
                            }))
                          }
                          placeholder="(default)"
                          className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono text-[11px] focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 5: Optional System Admin Credentials for Sold App */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
                    <UserCog className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? '5. حساب مدير النظام للمشروع المبيع (اختياري)'
                        : '5. Sold App System Admin Account (Optional)'}
                    </span>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.includeSystemAdmin}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setForm((p) => ({
                          ...p,
                          includeSystemAdmin: checked,
                          systemAdmin: checked
                            ? {
                                ...p.systemAdmin,
                                email: p.systemAdmin.email || p.userEmail,
                                name: p.systemAdmin.name || p.userName,
                                password: p.systemAdmin.password || generateStrongPassword(12),
                              }
                            : p.systemAdmin,
                        }));
                      }}
                      className="w-4 h-4 rounded accent-violet-500 cursor-pointer"
                    />
                    <span className="text-[11px] text-zinc-200 font-semibold">
                      {isAr ? 'إنشاء مدير النظام بإيميل المشترك وكلمة سر' : 'Include System Admin Login'}
                    </span>
                  </label>
                </div>

                {form.includeSystemAdmin && (
                  <div className="p-4 rounded-2xl bg-[#0B0D12] border border-violet-500/20 space-y-3">
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      {isAr
                        ? 'سيتم تضمين هذه البيانات في ملف التفعيل ليقوم المشروع المبيع تلقائياً بإنشاء أو تفعيل حساب مدير النظام (Admin) للعميل عند رفع الملف لأول مرة.'
                        : 'These credentials are embedded in the config file so the target app automatically sets up the client as System Admin upon first activation.'}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[11px] text-zinc-400">
                            {isAr ? 'بريد مدير النظام *' : 'Admin Email *'}
                          </label>
                          {form.userEmail && form.systemAdmin.email !== form.userEmail && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((p) => ({
                                  ...p,
                                  systemAdmin: { ...p.systemAdmin, email: p.userEmail },
                                }))
                              }
                              className="text-[10px] text-violet-400 hover:underline cursor-pointer"
                            >
                              {isAr ? 'استخدام إيميل المشترك' : 'Use subscriber email'}
                            </button>
                          )}
                        </div>
                        <input
                          type="email"
                          dir="ltr"
                          value={form.systemAdmin.email}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              systemAdmin: { ...p.systemAdmin, email: e.target.value },
                            }))
                          }
                          placeholder={form.userEmail || 'admin@client.com'}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-violet-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-zinc-400 mb-1">
                          {isAr ? 'كلمة مرور مدير النظام *' : 'Admin Password *'}
                        </label>
                        <div className="flex items-center gap-1.5">
                          <div className="relative flex-1">
                            <input
                              type={showAdminPass ? 'text' : 'password'}
                              dir="ltr"
                              value={form.systemAdmin.password}
                              onChange={(e) =>
                                setForm((p) => ({
                                  ...p,
                                  systemAdmin: { ...p.systemAdmin, password: e.target.value },
                                }))
                              }
                              placeholder="••••••••••••"
                              className="w-full ps-3 pe-9 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-violet-300 font-mono font-bold focus:outline-none focus:border-violet-500"
                            />
                            <button
                              type="button"
                              onClick={() => setShowAdminPass((s) => !s)}
                              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                            >
                              {showAdminPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((p) => ({
                                ...p,
                                systemAdmin: {
                                  ...p.systemAdmin,
                                  password: generateStrongPassword(12),
                                },
                              }))
                            }
                            title={isAr ? 'توليد كلمة مرور قوية' : 'Generate strong password'}
                            className="p-2.5 rounded-xl bg-white/5 hover:bg-violet-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        {isAr ? 'اسم مدير النظام (اختياري)' : 'Admin Display Name (Optional)'}
                      </label>
                      <input
                        type="text"
                        value={form.systemAdmin.name || ''}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            systemAdmin: { ...p.systemAdmin, name: e.target.value },
                          }))
                        }
                        placeholder={form.userName || (isAr ? 'المدير العام' : 'System Admin')}
                        className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 6: Config File Builder / Upload */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileJson className="w-3.5 h-3.5" />
                    <span>{isAr ? '6. ملف التكوين والتفعيل (Config File)' : '6. Configuration File'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRebuildJson}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{isAr ? 'توليد JSON تلقائي' : 'Auto-Generate JSON'}</span>
                    </button>

                    <label className="px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                      <UploadCloud className="w-3 h-3" />
                      <span>
                        {isUploadingConfig
                          ? isAr
                            ? 'جاري الرفع...'
                            : 'Uploading...'
                          : isAr
                          ? 'استيراد / رفع ملف'
                          : 'Import / Upload'}
                      </span>
                      <input
                        type="file"
                        accept=".json,.cfg,.conf,.env,.xml,.txt"
                        onChange={handleUploadConfigFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'اسم ملف التكوين عند التحميل' : 'Config File Name'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.configFileName}
                      onChange={(e) => setForm((p) => ({ ...p, configFileName: e.target.value }))}
                      placeholder="app-config.json"
                      className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      {isAr ? 'أو رابط مباشر لملف تكوين خارجي (اختياري)' : 'Or External Config File URL'}
                    </label>
                    <div className="relative">
                      <Link2 className="w-3.5 h-3.5 absolute start-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="url"
                        dir="ltr"
                        value={form.configFileUrl}
                        onChange={(e) => setForm((p) => ({ ...p, configFileUrl: e.target.value }))}
                        placeholder="https://.../config.json"
                        className="w-full ps-8 pe-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-white font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    {isAr
                      ? 'محتوى ملف التكوين (JSON — يمكنك تعديل أي حقل بحرية مثل رابط الـ API والألوان):'
                      : 'Config File JSON Content (fully customizable):'}
                  </label>
                  <textarea
                    rows={8}
                    dir="ltr"
                    value={form.configJson}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, configJson: e.target.value }));
                      setJsonError(null);
                    }}
                    className="w-full p-3 rounded-xl bg-[#08090B] border border-white/10 text-emerald-300 font-mono text-[11px] leading-relaxed focus:outline-none focus:border-emerald-500"
                  />
                  {jsonError && (
                    <p className="text-[11px] text-rose-400 mt-1 font-medium">{jsonError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    {isAr ? 'تعليمات التفعيل للعميل (تظهر له في لوحة التحكم):' : 'Setup Instructions for Client:'}
                  </label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder={
                      isAr
                        ? 'مثال: افتح التطبيق واضغط استيراد ملف التكوين ثم اختر ملف app-config.json أو أدخل مفتاح التفعيل.'
                        : 'e.g. Open the app, choose Import Config, select app-config.json or paste your License Key.'
                    }
                    className="w-full p-3 rounded-xl bg-[#08090B] border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold transition-colors cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors shadow-lg shadow-emerald-950/40 disabled:opacity-50 cursor-pointer"
                >
                  {isSaving
                    ? isAr
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : editingId
                    ? isAr
                      ? 'حفظ التعديلات'
                      : 'Save Changes'
                    : isAr
                    ? 'إصدار وإرسال للمشترك'
                    : 'Issue & Send to Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف كود التفعيل نهائياً' : 'Delete License Permanently'}
        message={
          isAr
            ? `هل أنت متأكد من حذف مفتاح التفعيل الخاص بـ "${deleteTarget?.appName}" للمشترك (${deleteTarget?.userEmail})؟`
            : `Are you sure you want to delete the license for "${deleteTarget?.appName}" (${deleteTarget?.userEmail})?`
        }
        confirmLabel={isAr ? 'نعم، احذف الكود' : 'Yes, Delete'}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteClientLicense(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

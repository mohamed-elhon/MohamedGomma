import React, { useState } from 'react';
import {
  KeyRound,
  Copy,
  Check,
  Download,
  Smartphone,
  Globe,
  Layers,
  Eye,
  EyeOff,
  FileJson,
  ExternalLink,
  Clock,
  ShieldCheck,
  AlertTriangle,
  MessageSquare,
  Plus,
  Code2,
  ChevronDown,
  ChevronUp,
  Flame,
  UserCog,
} from 'lucide-react';
import { ClientLicense, Language, LicensePlatform, LicenseStatus } from '../../types';
import {
  downloadLicenseConfigFile,
  injectLicenseServerIntoConfigJson,
} from '../../utils/licenseHelpers';
import { cmsService } from '../../services/cmsService';

interface ClientLicensesTabProps {
  licenses: ClientLicense[];
  language: Language;
  onContactSupport: () => void;
  onBrowseServices: () => void;
  onShowToast: (text: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const ClientLicensesTab: React.FC<ClientLicensesTabProps> = ({
  licenses,
  language,
  onContactSupport,
  onBrowseServices,
  onShowToast,
}) => {
  const isAr = language === 'ar';
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealedAdminPassIds, setRevealedAdminPassIds] = useState<Record<string, boolean>>({});
  const [expandedJsonIds, setExpandedJsonIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleRevealAdminPass = (id: string) => {
    setRevealedAdminPassIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleJsonPreview = (id: string) => {
    setExpandedJsonIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (value: string, tag: string, successText: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(tag);
    setTimeout(() => setCopiedId(null), 1800);
    onShowToast(successText, 'success');
  };

  const handleDownloadConfig = (lic: ClientLicense) => {
    void cmsService.publishLicenseStatus(lic);
    const ok = downloadLicenseConfigFile(lic);
    if (ok) {
      onShowToast(
        isAr
          ? `تم تحميل ملف التكوين "${lic.configFileName || 'app-config.json'}" بنجاح`
          : `Downloaded config file "${lic.configFileName || 'app-config.json'}"`,
        'success'
      );
    } else {
      onShowToast(
        isAr ? 'لا يوجد ملف تكوين مرفق لهذا الترخيص حالياً' : 'No config file attached yet',
        'warning'
      );
    }
  };

  const maskKey = (key: string) => {
    if (key.length <= 10) return '••••••••••';
    return `${key.slice(0, 7)}••••-••••-${key.slice(-4)}`;
  };

  const getStatusMeta = (status: LicenseStatus) => {
    switch (status) {
      case 'active':
        return {
          label: isAr ? 'مفعّل ونشط' : 'Active',
          cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
        };
      case 'suspended':
        return {
          label: isAr ? 'موقوف مؤقتاً' : 'Suspended',
          cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
        };
      case 'expired':
        return {
          label: isAr ? 'منتهي الصلاحية' : 'Expired',
          cls: 'bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-300 dark:border-zinc-700',
        };
      case 'revoked':
        return {
          label: isAr ? 'ملغى' : 'Revoked',
          cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
        };
    }
  };

  const getPlatformMeta = (platform: LicensePlatform) => {
    if (platform === 'android') {
      return {
        label: isAr ? 'تطبيق أندرويد (APK)' : 'Android App',
        icon: Smartphone,
        cls: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
      };
    }
    if (platform === 'web') {
      return {
        label: isAr ? 'تطبيق ويب (Web)' : 'Web App',
        icon: Globe,
        cls: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
      };
    }
    return {
      label: isAr ? 'أندرويد + ويب' : 'Android + Web',
      icon: Layers,
      cls: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
    };
  };

  const activeCount = licenses.filter((l) => l.status === 'active').length;
  const androidCount = licenses.filter((l) => l.platform === 'android' || l.platform === 'both').length;
  const webCount = licenses.filter((l) => l.platform === 'web' || l.platform === 'both').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 font-arabic">
            <KeyRound className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{isAr ? 'أكواد التفعيل وملفات التكوين' : 'Activation Keys & Config Files'}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#9297A3] mt-0.5">
            {isAr
              ? 'انسخ مفتاح التفعيل أو حمّل ملف التكوين الجاهز لتشغيل تطبيق الأندرويد أو تطبيق الويب ببياناتك مباشرة.'
              : 'Copy your activation key or download your ready config file to activate your Android or Web application.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onContactSupport}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-emerald-600 text-slate-700 dark:text-zinc-200 hover:text-white border border-slate-200 dark:border-white/10 text-xs font-bold transition-all cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{isAr ? 'مساعدة في التفعيل' : 'Activation Help'}</span>
        </button>
      </div>

      {/* Summary Strip */}
      {licenses.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10">
            <div className="text-[11px] text-slate-500 dark:text-[#9297A3]">
              {isAr ? 'التراخيص النشطة' : 'Active Licenses'}
            </div>
            <div className="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
              {activeCount} / {licenses.length}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10">
            <div className="text-[11px] text-slate-500 dark:text-[#9297A3]">
              {isAr ? 'تطبيقات أندرويد' : 'Android Apps'}
            </div>
            <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
              {androidCount}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10">
            <div className="text-[11px] text-slate-500 dark:text-[#9297A3]">
              {isAr ? 'تطبيقات ويب' : 'Web Apps'}
            </div>
            <div className="text-xl font-extrabold font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">
              {webCount}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {licenses.length === 0 ? (
        <div className="p-10 text-center rounded-3xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <KeyRound className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white font-arabic">
            {isAr ? 'لا توجد أكواد تفعيل أو ملفات تكوين مضافة لحسابك بعد' : 'No activation keys assigned yet'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-[#9297A3] max-w-md mx-auto leading-relaxed">
            {isAr
              ? 'بمجرد اشتراكك في أحد تطبيقات الأندرويد أو تطبيقات الويب وتفعيلها من الإدارة، سيظهر هنا مفتاح التفعيل وملف التكوين الجاهز للتحميل فوراً.'
              : 'Once you subscribe to an Android or Web application, your license key and ready-to-download configuration file will appear right here.'}
          </p>
          <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
            <button
              type="button"
              onClick={onBrowseServices}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصفح التطبيقات والخدمات' : 'Browse Services'}</span>
            </button>
            <button
              type="button"
              onClick={onContactSupport}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/10 text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{isAr ? 'طلب تفعيل من الإدارة' : 'Request Activation'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* License Cards */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {licenses.map((lic) => {
            const isActive = lic.status === 'active';
            const statusMeta = getStatusMeta(lic.status);
            const platformMeta = getPlatformMeta(lic.platform);
            const PlatformIcon = platformMeta.icon;
            const isRevealed = Boolean(revealedIds[lic.id]);
            const isJsonOpen = Boolean(expandedJsonIds[lic.id]);
            const hasConfig = Boolean(lic.configJson?.trim() || lic.configFileUrl?.trim());

            return (
              <div
                key={lic.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-4">
                  {/* Top Title & Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white font-arabic truncate">
                        {lic.appName}
                      </h4>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${platformMeta.cls}`}
                        >
                          <PlatformIcon className="w-3 h-3" />
                          <span>{platformMeta.label}</span>
                        </span>

                        {lic.domain && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-cyan-300 border border-slate-200 dark:border-white/10 text-[10px] font-mono"
                            dir="ltr"
                          >
                            <Globe className="w-3 h-3" />
                            {lic.domain}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${statusMeta.cls}`}
                    >
                      {isActive ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  {/* Inactive Notice */}
                  {!isActive && (
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between gap-2">
                      <span>
                        {isAr
                          ? 'هذا الترخيص غير نشط حالياً. يرجى التواصل مع الإدارة لتجديده أو إعادة تفعيله.'
                          : 'This license is currently inactive. Contact support to reactivate.'}
                      </span>
                      <button
                        type="button"
                        onClick={onContactSupport}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        {isAr ? 'تواصل' : 'Support'}
                      </button>
                    </div>
                  )}

                  {/* License Key & Activation Code Box */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#08090B] border border-slate-200 dark:border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 block mb-0.5">
                          {isAr ? 'مفتاح التفعيل (License Key)' : 'License Key'}
                        </span>
                        <code
                          className="text-xs sm:text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400 break-all"
                          dir="ltr"
                        >
                          {isRevealed ? lic.licenseKey : maskKey(lic.licenseKey)}
                        </code>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleReveal(lic.id)}
                          className="p-2 rounded-xl bg-white dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/10 transition-colors cursor-pointer"
                          title={isRevealed ? (isAr ? 'إخفاء المفتاح' : 'Hide key') : isAr ? 'إظهار المفتاح' : 'Reveal key'}
                        >
                          {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          disabled={!isActive}
                          onClick={() =>
                            handleCopy(
                              lic.licenseKey,
                              `${lic.id}-key`,
                              isAr ? 'تم نسخ مفتاح التفعيل بنجاح' : 'License key copied!'
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          {copiedId === `${lic.id}-key` ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{isAr ? 'نسخ' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>

                    {lic.activationCode && (
                      <div className="pt-2.5 border-t border-slate-200 dark:border-white/5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {isAr ? 'كود التفعيل السريع:' : 'Activation Code:'}
                          </span>
                          <code
                            className="text-xs font-mono font-bold text-indigo-700 dark:text-cyan-300 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-cyan-500/10"
                            dir="ltr"
                          >
                            {lic.activationCode}
                          </code>
                        </div>
                        <button
                          type="button"
                          disabled={!isActive}
                          onClick={() =>
                            handleCopy(
                              lic.activationCode!,
                              `${lic.id}-code`,
                              isAr ? 'تم نسخ كود التفعيل السريع' : 'Activation code copied!'
                            )
                          }
                          className="text-[11px] font-bold text-indigo-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          {copiedId === `${lic.id}-code` ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{isAr ? 'نسخ الكود' : 'Copy Code'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Specs Row */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-[#9297A3]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      {lic.expiresAt
                        ? `${isAr ? 'صالح حتى:' : 'Valid until:'} ${new Date(lic.expiresAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}`
                        : isAr
                        ? 'ترخيص مدى الحياة'
                        : 'Lifetime License'}
                    </span>

                    {lic.maxDevices && (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                        {isAr ? `حد الأجهزة: ${lic.maxDevices}` : `Max Devices: ${lic.maxDevices}`}
                      </span>
                    )}

                    {lic.packageId && (
                      <span
                        className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 font-mono text-[10px]"
                        dir="ltr"
                      >
                        {lic.packageId}
                      </span>
                    )}

                    {lic.includeFirebaseConfig && lic.firebaseConfig?.projectId && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-[10px] font-bold">
                        <Flame className="w-3 h-3" />
                        {isAr ? 'متصل بـ Firebase جاهز' : 'Firebase Ready'}
                      </span>
                    )}
                  </div>

                  {/* System Admin Credentials Box (when attached by admin) */}
                  {isActive && lic.includeSystemAdmin && lic.systemAdmin?.email && (
                    <div className="p-3.5 rounded-2xl bg-violet-50/70 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-800 dark:text-violet-300">
                        <UserCog className="w-3.5 h-3.5" />
                        <span>
                          {isAr
                            ? 'بيانات دخول مدير النظام (للمشروع بعد التفعيل):'
                            : 'System Admin Credentials (after activation):'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-[#08090B] border border-violet-200/80 dark:border-white/10">
                          <div className="min-w-0">
                            <span className="block text-[9px] text-slate-500 dark:text-zinc-400">
                              {isAr ? 'البريد الإلكتروني' : 'Admin Email'}
                            </span>
                            <code className="font-mono font-bold text-slate-800 dark:text-zinc-100 truncate block" dir="ltr">
                              {lic.systemAdmin.email}
                            </code>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                lic.systemAdmin!.email,
                                `${lic.id}-admin-email`,
                                isAr ? 'تم نسخ بريد مدير النظام' : 'Admin email copied!'
                              )
                            }
                            className="p-1.5 rounded-lg hover:bg-violet-500/15 text-violet-600 dark:text-violet-300 shrink-0 cursor-pointer"
                          >
                            {copiedId === `${lic.id}-admin-email` ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {lic.systemAdmin.password && (
                          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-[#08090B] border border-violet-200/80 dark:border-white/10">
                            <div className="min-w-0">
                              <span className="block text-[9px] text-slate-500 dark:text-zinc-400">
                                {isAr ? 'كلمة المرور' : 'Admin Password'}
                              </span>
                              <code className="font-mono font-bold text-violet-700 dark:text-violet-300 truncate block" dir="ltr">
                                {revealedAdminPassIds[lic.id]
                                  ? lic.systemAdmin.password
                                  : '••••••••••••'}
                              </code>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleRevealAdminPass(lic.id)}
                                className="p-1.5 rounded-lg hover:bg-violet-500/15 text-slate-500 dark:text-zinc-400 cursor-pointer"
                                title={revealedAdminPassIds[lic.id] ? (isAr ? 'إخفاء' : 'Hide') : isAr ? 'إظهار' : 'Reveal'}
                              >
                                {revealedAdminPassIds[lic.id] ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    lic.systemAdmin!.password,
                                    `${lic.id}-admin-pass`,
                                    isAr ? 'تم نسخ كلمة مرور مدير النظام' : 'Admin password copied!'
                                  )
                                }
                                className="p-1.5 rounded-lg hover:bg-violet-500/15 text-violet-600 dark:text-violet-300 cursor-pointer"
                              >
                                {copiedId === `${lic.id}-admin-pass` ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Admin Setup Instructions */}
                  {lic.notes && (
                    <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
                      <span className="font-bold block text-[11px] mb-0.5">
                        {isAr ? 'طريقة التفعيل والتشغيل:' : 'Setup Instructions:'}
                      </span>
                      {lic.notes}
                    </div>
                  )}

                  {/* Expandable Config JSON Preview */}
                  {lic.configJson && isJsonOpen && isActive && (
                    <div className="rounded-2xl bg-slate-900 dark:bg-[#07080B] border border-slate-800 dark:border-white/10 overflow-hidden">
                      <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-emerald-400 flex items-center gap-1.5">
                          <FileJson className="w-3.5 h-3.5" />
                          {lic.configFileName || 'app-config.json'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              injectLicenseServerIntoConfigJson(
                                lic.configJson,
                                lic.id,
                                lic.licenseKey
                              ) || lic.configJson!,
                              `${lic.id}-json`,
                              isAr ? 'تم نسخ محتوى ملف التكوين JSON' : 'Config JSON copied!'
                            )
                          }
                          className="text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === `${lic.id}-json` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{isAr ? 'نسخ JSON' : 'Copy JSON'}</span>
                        </button>
                      </div>
                      <pre
                        dir="ltr"
                        className="p-3.5 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-56 leading-relaxed"
                      >
                        {injectLicenseServerIntoConfigJson(
                          lic.configJson,
                          lic.id,
                          lic.licenseKey
                        ) || lic.configJson}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center gap-2">
                  {hasConfig && (
                    <button
                      type="button"
                      disabled={!isActive}
                      onClick={() => handleDownloadConfig(lic)}
                      className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-md shadow-emerald-950/25 transition-all cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {isAr
                          ? `تحميل ملف التكوين (${lic.configFileName || 'config.json'})`
                          : `Download Config (${lic.configFileName || 'config.json'})`}
                      </span>
                    </button>
                  )}

                  {lic.configJson && isActive && (
                    <button
                      type="button"
                      onClick={() => toggleJsonPreview(lic.id)}
                      className="py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/10 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{isAr ? 'معاينة' : 'Preview'}</span>
                      {isJsonOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}

                  {lic.appDownloadUrl && (
                    <a
                      href={lic.appDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-700 dark:text-indigo-300 hover:text-white border border-indigo-500/20 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تحميل التطبيق / الموقع' : 'Download App / Site'}</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Building,
  Calendar,
  FolderOpen,
  Upload,
  FileText,
  FileCode,
  FileSpreadsheet,
  FileCheck,
  Shield,
  Palette,
  Send,
  Trash2,
  Download,
  ExternalLink,
  Plus,
  Clock,
  CheckCircle2,
  DollarSign,
  Printer,
  MessageSquare,
  Sparkles,
  Paperclip,
  Check,
  Copy,
  FileEdit,
  Globe,
} from 'lucide-react';
import {
  UserProfile,
  Language,
  ClientFile,
  ClientDirectMessage,
  ClientSubscription,
  Invoice,
} from '../../../types';
import { useCms } from '../../../context/CmsContext';
import { printInvoice, downloadInvoiceHtml } from '../../../utils/printInvoice';
import { uploadFileToPhpHost } from '../../../services/uploaderService';

interface ClientProfileFileBoxModalProps {
  client: UserProfile | null;
  language: Language;
  initialOpenUpload?: boolean;
  onClose: () => void;
  onOpenIssueInvoice?: (clientEmail: string, clientName: string) => void;
  onEditInvoice?: (invoice: Invoice) => void;
}

export const ClientProfileFileBoxModal: React.FC<ClientProfileFileBoxModalProps> = ({
  client,
  language,
  initialOpenUpload = false,
  onClose,
  onOpenIssueInvoice,
  onEditInvoice,
}) => {
  if (!client) return null;

    const isAr = language === 'ar';
  const {
    clientFiles,
    clientDirectMessages,
    subscriptions,
    invoices,
    settings,
    uploadClientFile,
    deleteClientFile,
    sendClientDirectMessage,
    deleteClientDirectMessage,
    updateSubscriber,
    showToast,
  } = useCms();

  const [activeTab, setActiveTab] = useState<'files' | 'messages' | 'subscriptions' | 'invoices' | 'profile'>('files');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // File Upload Form State
  const [isUploadOpen, setIsUploadOpen] = useState(initialOpenUpload);
  const [fileTitle, setFileTitle] = useState('');
  const [fileCategory, setFileCategory] = useState<ClientFile['category']>('deliverable');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState<ClientFile['fileType']>('pdf');
  const [fileSize, setFileSize] = useState('1.2 MB');
  const [fileNotes, setFileNotes] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isServerUploading, setIsServerUploading] = useState(false);

  // Direct Message Form State
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  const normalizedClientEmail = client.email?.trim().toLowerCase() || '';

  // Filter client-specific records
  const userFiles = clientFiles.filter(
    (f) =>
      (Boolean(client.uid) && Boolean(f.clientId) && f.clientId === client.uid) ||
      (Boolean(normalizedClientEmail) && f.userEmail?.trim().toLowerCase() === normalizedClientEmail)
  );

  const userMessages = clientDirectMessages
    .filter(
      (m) =>
        (Boolean(client.uid) && Boolean(m.clientId) && m.clientId === client.uid) ||
        (Boolean(normalizedClientEmail) && m.userEmail?.trim().toLowerCase() === normalizedClientEmail)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const userSubs = subscriptions.filter(
    (s) =>
      (Boolean(client.uid) && Boolean(s.userId) && s.userId === client.uid) ||
      (Boolean(normalizedClientEmail) && s.userEmail?.trim().toLowerCase() === normalizedClientEmail)
  );

  const userInvoices = invoices.filter(
    (inv) =>
      (Boolean(client.uid) && Boolean(inv.userId) && inv.userId === client.uid) ||
      (Boolean(normalizedClientEmail) && inv.userEmail?.trim().toLowerCase() === normalizedClientEmail)
  );

  const totalSpent = userInvoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + (inv.total || 0), 0);

  // Handle local file picking & upload to store.hea-eg.com PHP server
  const handleNativeFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    if (!fileTitle) {
      setFileTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    // Determine type
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf') setFileType('pdf');
    else if (['zip', 'rar', 'tar', '7z', 'gz'].includes(ext)) setFileType('zip');
    else if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(ext)) setFileType('image');
    else if (['js', 'ts', 'jsx', 'tsx', 'html', 'json', 'py'].includes(ext)) setFileType('code');
    else if (['xls', 'xlsx', 'csv'].includes(ext)) setFileType('excel');
    else if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) setFileType('doc');
    else setFileType('other');

    // Format size
    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB < 0.1) {
      setFileSize(`${Math.round(file.size / 1024)} KB`);
    } else {
      setFileSize(`${sizeInMB.toFixed(1)} MB`);
    }

    setIsServerUploading(true);
    try {
      showToast(isAr ? 'جاري رفع الملف إلى الخادم (store.hea-eg.com)...' : 'Uploading file to server...', 'info');
      const result = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (result.url) {
        setFileUrl(result.url);
        if (result.fileName) {
          setFileName(result.fileName);
        }
        showToast(
          isAr
            ? result.source === 'remote-server'
              ? 'تم رفع الملف بنجاح وتوليد الرابط المباشر من السيرفر!'
              : 'تم تجهيز الملف محلياً بنجاح!'
            : 'File uploaded and direct link generated!',
          'success'
        );
      }
    } catch {
      showToast(isAr ? 'فشل الرفع المباشر للخادم' : 'Failed to upload to server', 'error');
    } finally {
      setIsServerUploading(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isServerUploading) {
      showToast(isAr ? 'يرجى الانتظار حتى يكتمل رفع الملف للخادم' : 'Please wait for the file upload to finish', 'warning');
      return;
    }
    if (!fileTitle.trim()) {
      showToast(isAr ? 'يرجى إدخال عنوان الملف' : 'Please enter file title', 'error');
      return;
    }

    setIsUploading(true);
    try {
      await uploadClientFile({
        clientId: client.uid || `user-${(client.email || '').trim().replace(/[^a-zA-Z0-9]/g, '')}`,
        userEmail: (client.email || '').trim(),
        userName: (client.name || client.email?.split('@')[0] || 'Client').trim(),
        title: fileTitle.trim(),
        fileName: fileName.trim() || `${fileTitle.trim().replace(/\s+/g, '_')}.${fileType === 'pdf' ? 'pdf' : fileType === 'zip' ? 'zip' : 'file'}`,
        fileUrl: fileUrl.trim() || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType,
        fileSize,
        category: fileCategory,
        uploadedBy: 'admin',
        uploaderName: 'م. محمد جمعة (المشرف)',
        notes: fileNotes.trim(),
        downloadCount: 0,
      });

      // Reset form
      setFileTitle('');
      setFileName('');
      setFileUrl('');
      setFileNotes('');
      setIsUploadOpen(false);
    } catch (err: any) {
      showToast(
        err?.message || (isAr ? 'تعذر إرسال الملف للعميل، يرجى المحاولة مجدداً' : 'Failed to send file to client'),
        'error'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgBody.trim()) return;

    setIsSendingMsg(true);
    try {
      await sendClientDirectMessage({
        clientId: client.uid,
        userEmail: client.email,
        sender: 'admin',
        senderName: 'م. محمد جمعة',
        senderEmail: 'mohamed.elhon@gmail.com',
        subject: msgSubject.trim() || (isAr ? 'تحديث ومتابعة من فريق العمل' : 'Project Update'),
        message: msgBody.trim(),
        read: false,
      });

      setMsgSubject('');
      setMsgBody('');
    } finally {
      setIsSendingMsg(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast(isAr ? 'تم نسخ الرابط بنجاح' : 'Link copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCategoryBadge = (cat: ClientFile['category']) => {
    switch (cat) {
      case 'contract':
        return {
          label: isAr ? 'عقد واتفاقية' : 'Contract',
          icon: Shield,
          color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
        };
      case 'deliverable':
        return {
          label: isAr ? 'تسليم برمجي' : 'Deliverable',
          icon: FileCode,
          color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
        };
      case 'report':
        return {
          label: isAr ? 'تقرير وفحص' : 'Report',
          icon: FileText,
          color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        };
      case 'credentials':
        return {
          label: isAr ? 'بيانات وصول' : 'Credentials',
          icon: Shield,
          color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
        };
      case 'design':
        return {
          label: isAr ? 'تصاميم وملحقات' : 'Design Assets',
          icon: Palette,
          color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
        };
      case 'invoice':
        return {
          label: isAr ? 'فاتورة' : 'Invoice',
          icon: DollarSign,
          color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        };
      default:
        return {
          label: isAr ? 'ملف ومستند' : 'File',
          icon: FileText,
          color: 'text-slate-500 bg-slate-500/10 border-slate-500/20',
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div
        id={`client-profile-modal-${client.uid}`}
        className="bg-white dark:bg-[#101217] w-full max-w-4xl max-h-[92vh] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-white"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* TOP HEADER: Client Profile Banner */}
        <div className="p-6 bg-slate-50/80 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Avatar & Basic Info */}
            <div className="flex items-start md:items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-indigo-600/30 shrink-0">
                {client.name ? client.name.charAt(0).toUpperCase() : client.email.charAt(0).toUpperCase()}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    {client.name || (isAr ? 'عميل غير مسمى' : 'Unnamed Client')}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      client.active
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {client.active ? (isAr ? 'عميل نشط' : 'Active') : (isAr ? 'غير نشط' : 'Inactive')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    {client.role === 'admin' ? (isAr ? 'مدير نظام' : 'Admin') : (isAr ? 'مشترك مميز' : 'Subscriber')}
                  </span>
                </div>

                <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                  <span className="flex items-center gap-1 font-mono">
                    <Mail className="w-3.5 h-3.5 text-indigo-500" />
                    {client.email}
                  </span>
                  {client.phone && (
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3.5 h-3.5 text-emerald-500" />
                      {client.phone}
                    </span>
                  )}
                  {client.company && (
                    <span className="flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-amber-500" />
                      {client.company}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions & Close */}
            <div className="flex items-center gap-2 self-end md:self-center">
              {onOpenIssueInvoice && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenIssueInvoice(client.email, client.name || '');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
                  title={isAr ? 'إصدار فاتورة لهذا العميل' : 'Issue Invoice'}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إصدار فاتورة' : 'Invoice'}</span>
                </button>
              )}

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-200 dark:border-white/5">
            <div className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
              <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">
                {isAr ? 'إجمالي المدفوعات المسددة' : 'Total Revenue'}
              </span>
              <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                ${totalSpent}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
              <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">
                {isAr ? 'الاشتراكات النشطة' : 'Active Subscriptions'}
              </span>
              <span className="text-base font-bold font-mono text-indigo-600 dark:text-indigo-400">
                {userSubs.length}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
              <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">
                {isAr ? 'الملفات المرفقة بالصندوق' : 'Files in Vault'}
              </span>
              <span className="text-base font-bold font-mono text-slate-900 dark:text-white">
                {userFiles.length}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
              <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">
                {isAr ? 'الرسائل والمحادثات' : 'Direct Messages'}
              </span>
              <span className="text-base font-bold font-mono text-purple-600 dark:text-purple-400">
                {userMessages.length}
              </span>
            </div>
          </div>
        </div>

        {/* MODAL TABS NAVIGATION */}
        <div className="flex items-center gap-1.5 px-6 pt-3 border-b border-slate-200 dark:border-white/10 overflow-x-auto bg-slate-100/50 dark:bg-black/20">
          <button
            onClick={() => setActiveTab('files')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'files'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-white/5 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>{isAr ? 'صندوق الملفات والمستندات' : 'Files Vault'}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-500/10 font-mono">
              {userFiles.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'messages'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-white/5 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{isAr ? 'الرسائل والتحديثات المباشرة' : 'Direct Chat & Messages'}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-500/10 font-mono">
              {userMessages.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'subscriptions'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-white/5 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{isAr ? 'الاشتراكات والخدمات' : 'Subscriptions'}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-500/10 font-mono">
              {userSubs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'invoices'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-white/5 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>{isAr ? 'الفواتير والمدفوعات' : 'Invoices & Billing'}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-500/10 font-mono">
              {userInvoices.length}
            </span>
          </button>
        </div>

        {/* TAB 1: FILES VAULT */}
        {activeTab === 'files' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Action Bar */}
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-indigo-500" />
                  <span>{isAr ? 'صندوق ملفات ومستندات العميل' : 'Client Files & Deliverables Box'}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isAr
                    ? 'يمكنك إرفاق العقود، مخرجات المشاريع، تقارير الأمان، وبيانات الدخول ليطلع عليها العميل.'
                    : 'Attach contracts, project deliverables, security reports, and credentials for client.'}
                </p>
              </div>

              <button
                onClick={() => setIsUploadOpen(!isUploadOpen)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition-all"
              >
                {isUploadOpen ? (
                  <>
                    <X className="w-4 h-4" />
                    <span>{isAr ? 'إغلاق النموذج' : 'Close Form'}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>{isAr ? 'إرفاق ملف جديد للعميل' : 'Attach New File'}</span>
                  </>
                )}
              </button>
            </div>

            {/* UPLOAD FORM COLLAPSIBLE */}
            {isUploadOpen && (
              <form
                onSubmit={handleUploadSubmit}
                className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/20 space-y-4 animate-fadeIn"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    <span>{isAr ? 'إضافة مستند أو ملف للمشترك' : 'Upload File to Client Vault'}</span>
                  </h4>
                  <span className="text-[11px] text-indigo-500 font-medium">
                    {client.name || client.email}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {isAr ? 'عنوان الملف والمستند' : 'File Title'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={fileTitle}
                      onChange={(e) => setFileTitle(e.target.value)}
                      placeholder={isAr ? 'مثال: عقد الصيانة السنوي SLA 2025' : 'e.g. Annual Maintenance SLA'}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {isAr ? 'تصنيف الملف' : 'Category'}
                    </label>
                    <select
                      value={fileCategory}
                      onChange={(e) => setFileCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="contract">{isAr ? 'عقد واتفاقية (Contract)' : 'Contract'}</option>
                      <option value="deliverable">{isAr ? 'تسليم ومخرجات برمجية (Deliverable)' : 'Deliverable'}</option>
                      <option value="report">{isAr ? 'تقرير أداء وأمان (Report)' : 'Report'}</option>
                      <option value="credentials">{isAr ? 'بيانات وصول وخوادم (Credentials)' : 'Credentials'}</option>
                      <option value="design">{isAr ? 'تصاميم وملحقات (Design)' : 'Design Assets'}</option>
                      <option value="invoice">{isAr ? 'مستند فاتورة (Invoice)' : 'Invoice'}</option>
                      <option value="other">{isAr ? 'أخرى (Other)' : 'Other'}</option>
                    </select>
                  </div>
                </div>

                {/* File picker & URL option */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                      <span>{isAr ? 'اختيار ورفع ملف (سيرفر store.hea-eg.com)' : 'Choose & Upload File'}</span>
                      {isServerUploading && (
                        <span className="text-[10px] text-indigo-500 flex items-center gap-1 font-bold animate-pulse">
                          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                          {isAr ? 'جاري الرفع...' : 'Uploading...'}
                        </span>
                      )}
                    </label>
                    <input
                      type="file"
                      disabled={isServerUploading}
                      onChange={handleNativeFileSelect}
                      className="w-full text-xs file:me-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {isAr ? 'رابط الملف المباشر (يتم توليده تلقائياً أو إدخاله يدوياً)' : 'Direct File URL'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={fileUrl}
                      onChange={(e) => setFileUrl(e.target.value)}
                      placeholder="https://store.hea-eg.com/upload/..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isAr ? 'ملاحظات أو إرشادات للعميل (اختياري)' : 'Notes / Instructions (Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    value={fileNotes}
                    onChange={(e) => setFileNotes(e.target.value)}
                    placeholder={isAr ? 'مثال: يرجى تنزيل الملف ومراجعته قبل بدء مرحلة الاختبار.' : 'Add notes...'}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsUploadOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading || isServerUploading}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {isServerUploading
                        ? isAr
                          ? 'جاري رفع الملف...'
                          : 'Uploading file...'
                        : isUploading
                        ? isAr
                          ? 'جاري الحفظ...'
                          : 'Saving...'
                        : isAr
                        ? 'تأكيد وإرفاق الملف'
                        : 'Upload to Vault'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* FILES LIST */}
            {userFiles.length === 0 ? (
              <div className="p-10 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 text-center space-y-2">
                <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isAr ? 'صندوق ملفات العميل فارغ حالياً' : 'Client files vault is empty'}
                </h4>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  {isAr
                    ? 'اضغط على "إرفاق ملف جديد للعميل" لمشاركة العقود، الأكواد، أو تقارير المشاريع.'
                    : 'Click "Attach New File" to share contracts, deliverables, or project files.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {userFiles.map((file) => {
                  const badge = getCategoryBadge(file.category);
                  const Icon = badge.icon;

                  return (
                    <div
                      key={file.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-indigo-500/30 transition-all flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.color}`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{badge.label}</span>
                          </span>

                          <span className="text-[10px] font-mono text-slate-400">
                            {new Date(file.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {file.title}
                        </h4>

                        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                          <Paperclip className="w-3 h-3 text-slate-400" />
                          <span className="truncate max-w-[180px]">{file.fileName}</span>
                          {file.fileSize && (
                            <span className="px-1.5 py-0.2 rounded bg-slate-200 dark:bg-white/10 text-[9px]">
                              {file.fileSize}
                            </span>
                          )}
                        </div>

                        {file.notes && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-white/50 dark:bg-black/20 p-2 rounded-xl border border-slate-100 dark:border-white/5">
                            {file.notes}
                          </p>
                        )}
                      </div>

                      {/* File Card Actions */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/5">
                        <span className="text-[10px] text-slate-400">
                          {isAr ? `بواسطة: ${file.uploaderName || file.uploadedBy}` : `By: ${file.uploaderName || file.uploadedBy}`}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {file.fileUrl && (
                            <>
                              <button
                                onClick={() => handleCopy(file.fileUrl!, file.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                                title={isAr ? 'نسخ رابط الملف' : 'Copy link'}
                              >
                                {copiedId === file.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <a
                                href={file.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                download={file.fileName}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-all"
                              >
                                <Download className="w-3 h-3" />
                                <span>{isAr ? 'تحميل' : 'Download'}</span>
                              </a>
                            </>
                          )}

                          <button
                            onClick={() => deleteClientFile(file.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title={isAr ? 'حذف الملف' : 'Delete file'}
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
          </div>
        )}

        {/* TAB 2: DIRECT MESSAGES */}
        {activeTab === 'messages' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-500" />
                    <span>{isAr ? 'المراسلات والتحديثات المباشرة مع المشترك' : 'Client Direct Messages'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isAr
                      ? 'أرسل إشعارات التقدم، الملاحظات الفنية، واستقبل ردود العميل مباشرة.'
                      : 'Send progress updates, tech notices, and receive client inquiries.'}
                  </p>
                </div>
              </div>

              {/* Messages Stream */}
              {userMessages.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 text-center text-slate-400 text-xs">
                  {isAr ? 'لا توجد رسائل سابقة. يمكنك إرسال أول رسالة من النموذج أدناه.' : 'No messages yet. Send the first message below.'}
                </div>
              ) : (
                <div className="space-y-3 max-h-[340px] overflow-y-auto pe-2">
                  {userMessages.map((msg) => {
                    const isAdmin = msg.sender === 'admin';
                    return (
                      <div
                        key={msg.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isAdmin
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-500/20 me-4'
                            : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 ms-4'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isAdmin
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {isAdmin ? (isAr ? 'أنت (المشرف)' : 'You (Admin)') : (isAr ? 'العميل' : 'Client')}
                            </span>
                            {msg.subject && (
                              <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                                {msg.subject}
                              </h5>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400">
                              {new Date(msg.createdAt).toLocaleDateString()}{' '}
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <button
                              onClick={() => deleteClientDirectMessage(msg.id)}
                              className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                              title={isAr ? 'حذف الرسالة' : 'Delete'}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {msg.message}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SEND MESSAGE FORM */}
            <form onSubmit={handleSendMessageSubmit} className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
              <input
                type="text"
                value={msgSubject}
                onChange={(e) => setMsgSubject(e.target.value)}
                placeholder={isAr ? 'موضوع الرسالة (مثال: تم الانتهاء من مرحلة التصميم)' : 'Message Subject...'}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-bold"
              />

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  required
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder={isAr ? 'اكتب رسالتك المباشرة للعميل هنا...' : 'Type direct message to client here...'}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
                <button
                  type="submit"
                  disabled={isSendingMsg || !msgBody.trim()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-600/25 flex items-center justify-center gap-1.5 self-end"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إرسال' : 'Send'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: SUBSCRIPTIONS */}
        {activeTab === 'subscriptions' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-500" />
              <span>{isAr ? 'اشتراكات وباقات هذا العميل' : 'Client Subscriptions & Plans'}</span>
            </h3>

            {userSubs.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 text-center text-slate-400 text-xs">
                {isAr ? 'لا توجد اشتراكات مسجلة لهذا العميل حالياً.' : 'No active subscriptions found for this client.'}
              </div>
            ) : (
              <div className="space-y-3">
                {userSubs.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {sub.serviceTitle[language] || sub.serviceTitle.ar}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          {sub.cycle === 'monthly'
                            ? isAr ? 'شهري' : 'Monthly'
                            : isAr ? 'سنوي' : 'Annual'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500 mt-1 flex-wrap">
                        <span>{isAr ? `البدء: ${new Date(sub.startDate).toLocaleDateString()}` : `Start: ${new Date(sub.startDate).toLocaleDateString()}`}</span>
                        <span>{isAr ? `الانتهاء: ${new Date(sub.endDate).toLocaleDateString()}` : `End: ${new Date(sub.endDate).toLocaleDateString()}`}</span>
                        {sub.domain && (
                          <a
                            href={sub.domain.startsWith('http') ? sub.domain : `https://${sub.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold hover:underline dir-ltr"
                            dir="ltr"
                          >
                            <Globe className="w-2.5 h-2.5" />
                            <span>{sub.domain}</span>
                            <ExternalLink className="w-2 h-2" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                        ${sub.price} {sub.currency}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          sub.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {sub.status === 'active' ? (isAr ? 'نشط' : 'Active') : sub.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INVOICES & BILLING */}
        {activeTab === 'invoices' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span>{isAr ? 'فواتير وسجل مدفوعات العميل' : 'Client Invoices & Billing Records'}</span>
              </h3>
            </div>

            {userInvoices.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 text-center text-slate-400 text-xs">
                {isAr ? 'لا توجد فواتير صادرة لهذا العميل بعد.' : 'No invoices issued for this client yet.'}
              </div>
            ) : (
              <div className="space-y-3">
                {userInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400">
                          {inv.invoiceNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.status === 'paid'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {inv.status === 'paid' ? (isAr ? 'مدفوعة' : 'Paid') : (isAr ? 'بانتظار السداد' : 'Pending')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                        {inv.items?.[0]?.description || (isAr ? 'خدمات برمجية رقمية' : 'Digital Services')}
                      </p>
                      <span className="text-[10px] font-mono text-slate-400">
                        {isAr ? 'استحقاق:' : 'Due:'} {new Date(inv.dueDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-base text-slate-900 dark:text-white">
                        ${inv.total} {inv.currency}
                      </span>

                      {/* Edit Invoice Button */}
                      {onEditInvoice && (
                        <button
                          onClick={() => {
                            onEditInvoice(inv);
                            onClose();
                          }}
                          className="p-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition-colors"
                          title={isAr ? 'تعديل بيانات الفاتورة' : 'Edit Invoice'}
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Instant Print Button */}
                      <button
                        onClick={() => printInvoice(inv, language)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
                        title={isAr ? 'طباعة الفاتورة' : 'Print Invoice'}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{isAr ? 'طباعة' : 'Print'}</span>
                      </button>

                      {/* Download HTML Button */}
                      <button
                        onClick={() => downloadInvoiceHtml(inv, language)}
                        className="p-1.5 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 transition-colors"
                        title={isAr ? 'تحميل ملف الفاتورة' : 'Download Invoice'}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MODAL FOOTER */}
        <div className="p-4 bg-slate-50/80 dark:bg-white/[0.02] border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
          <span className="text-slate-400 text-[11px] font-mono">
            ID: {client.uid}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 font-bold transition-all"
          >
            {isAr ? 'إغلاق النافذة' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

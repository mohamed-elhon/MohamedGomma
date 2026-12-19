import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  ExternalLink,
  Archive,
  Reply,
  X,
  User,
  Send,
  Bell,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldAlert,
  Globe,
  Layers,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { ContactMessage, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';
import { soundManager } from '../../../utils/soundEffects';

interface MessagesViewProps {
  language: Language;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ language }) => {
  const {
    messages,
    showToast,
    soundEnabled,
    desktopNotifEnabled,
    toggleSound,
    requestDesktopNotifications,
  } = useCms();
  const isAr = language === 'ar';

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'read' | 'replied' | 'archived'>('all');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const filteredMessages = messages.filter((m) => {
    const queryMatch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.email && m.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.phone && m.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.message.toLowerCase().includes(searchQuery.toLowerCase());

    const statusMatch = statusFilter === 'all' || m.status === statusFilter;
    return queryMatch && statusMatch;
  });

  const handleOpenDetail = async (msg: ContactMessage) => {
    setSelectedMessage(msg);
    if (msg.status === 'new') {
      try {
        await cmsService.updateMessageStatus(msg.id, 'read');
      } catch {
        // ignore
      }
    }
  };

  const handleUpdateStatus = async (id: string, status: ContactMessage['status'], e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await cmsService.updateMessageStatus(id, status);
      showToast(isAr ? 'تم تحديث حالة الرسالة' : 'Message status updated', 'success');
      if (selectedMessage?.id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, status } : null));
      }
    } catch {
      showToast(isAr ? 'فشل التحديث' : 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsService.deleteMessage(deleteTarget.id);
      showToast(isAr ? 'تم حذف الرسالة' : 'Message deleted', 'success');
      if (selectedMessage?.id === deleteTarget.id) {
        setSelectedMessage(null);
      }
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف الرسالة' : 'Failed to delete message', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic flex items-center gap-2.5">
            <span>{isAr ? 'صندوق الرسائل والطلبات' : 'Inbox & Client Inquiries'}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? `إجمالي الرسائل: ${messages.length} | نظام التنبيهات الفورية (الصوتية والإشعارات) يعمل تلقائياً عند وصول أي طلب جديد.`
              : `Total inquiries: ${messages.length} | Real-time live chime and push notifications on incoming requests.`}
          </p>
        </div>

        {/* Quick notification actions */}
        <div className="flex items-center gap-2">
          {/* Test Chime button */}
          <button
            type="button"
            onClick={() => {
              soundManager.playNotificationChime();
              showToast(
                isAr ? 'تم تشغيل نغمة التنبيه التجريبية بنجاح 🔔' : 'Test notification sound played 🔔',
                'info',
                isAr ? 'اختبار نظام التنبيهات' : 'Alert System Test'
              );
            }}
            className="px-3 py-1.5 rounded-xl bg-[#111318] border border-white/10 hover:bg-white/10 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title={isAr ? 'تجربة نغمة التنبيه الصوتي' : 'Test Alert Sound'}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isAr ? 'تجربة نغمة التنبيه' : 'Test Sound'}</span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              soundEnabled
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-[#111318] border-white/10 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{isAr ? (soundEnabled ? 'الصوت مفعّل' : 'الصوت معطّل') : soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          {/* Desktop Push Permissions */}
          {!desktopNotifEnabled && (
            <button
              type="button"
              onClick={async () => {
                const granted = await requestDesktopNotifications();
                if (granted) {
                  showToast(
                    isAr ? 'تم تفعيل إشعارات سطح المكتب بنجاح!' : 'Desktop notifications enabled!',
                    'success'
                  );
                } else {
                  showToast(
                    isAr ? 'يرجى السماح بالإشعارات من إعدادات المتصفح' : 'Please allow notifications in browser',
                    'warning'
                  );
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{isAr ? 'تفعيل إشعارات المتصفح' : 'Enable Push'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="p-4 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث بالاسم، البريد، الهاتف، المحتوى...' : 'Search messages by name, email, phone...'}
              className="w-full ps-9 pe-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'all', labelAr: 'الكل', labelEn: 'All' },
              { id: 'new', labelAr: 'جديدة 🔴', labelEn: 'New 🔴' },
              { id: 'read', labelAr: 'تمت القراءة', labelEn: 'Read' },
              { id: 'replied', labelAr: 'تم الرد ✅', labelEn: 'Replied ✅' },
              { id: 'archived', labelAr: 'مؤرشفة', labelEn: 'Archived' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === f.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#08090B] text-[#9297A3] hover:text-white border border-white/5'
                }`}
              >
                {isAr ? f.labelAr : f.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages List */}
      {filteredMessages.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-[#111318] border border-white/5 space-y-2 text-[#9297A3]">
          <Mail className="w-10 h-10 mx-auto opacity-30" />
          <p className="text-xs">{isAr ? 'لا توجد رسائل مطابقة حالياً.' : 'No messages found.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMessages.map((msg) => {
            const isNew = msg.status === 'new';

            return (
              <div
                key={msg.id}
                onClick={() => handleOpenDetail(msg)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isNew
                    ? 'bg-indigo-950/20 border-indigo-500/30 hover:border-indigo-500/50'
                    : 'bg-[#111318] border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isNew
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        : 'bg-[#08090B] text-[#9297A3] border border-white/5'
                    }`}
                  >
                    <User className="w-5 h-5" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-white font-arabic">
                        {msg.name}
                      </span>
                      {isNew && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                          {isAr ? 'جديد' : 'New'}
                        </span>
                      )}
                      {msg.status === 'replied' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          {isAr ? 'تم الرد' : 'Replied'}
                        </span>
                      )}
                      <span className="text-[11px] text-indigo-400 font-mono">
                        {msg.email || msg.phone}
                      </span>
                      {msg.serviceTitle && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/30 flex items-center gap-1">
                          <Layers className="w-2.5 h-2.5 text-indigo-400" />
                          <span>{msg.serviceTitle}</span>
                        </span>
                      )}
                      {msg.domain && (
                        <a
                          href={msg.domain.startsWith('http') ? msg.domain : `https://${msg.domain}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/30 flex items-center gap-1 hover:underline dir-ltr"
                          dir="ltr"
                        >
                          <Globe className="w-2.5 h-2.5 text-emerald-400" />
                          <span>{msg.domain}</span>
                          <ExternalLink className="w-2 h-2" />
                        </a>
                      )}
                    </div>

                    <p className="text-xs text-[#9297A3] line-clamp-1 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 self-end sm:self-center shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[10px] text-zinc-500 font-mono me-2">
                    {new Date(msg.createdAt).toLocaleString(isAr ? 'ar-EG' : 'en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>

                  <button
                    onClick={() => setDeleteTarget(msg)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                    title={isAr ? 'حذف' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Message Detail Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-[#111318] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white font-arabic">
                  {selectedMessage.name}
                </h3>
                <span className="text-[10px] text-zinc-500 font-mono">
                  {new Date(selectedMessage.createdAt).toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sender Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-[#08090B] border border-white/5 space-y-1">
                <span className="text-[10px] text-[#9297A3]">{isAr ? 'البريد / الهاتف' : 'Contact Info'}</span>
                <div className="font-mono text-white truncate">{selectedMessage.email || selectedMessage.phone || 'N/A'}</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#08090B] border border-white/5 space-y-1">
                <span className="text-[10px] text-[#9297A3]">{isAr ? 'نوع المشروع / الخدمة' : 'Project / Service'}</span>
                <div className="font-semibold text-indigo-400">{selectedMessage.serviceTitle || selectedMessage.projectType || 'General'}</div>
              </div>
            </div>

            {/* Linked Service and Domain Details (if present) */}
            {(selectedMessage.serviceTitle || selectedMessage.domain) && (
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-2 text-xs text-start">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-indigo-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{isAr ? 'الخدمة والدومين المرتبطان بالطلب:' : 'Linked Service & Domain:'}</span>
                  </span>
                  {selectedMessage.domain && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                      {isAr ? 'دومين موثّق' : 'Verified Domain'}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
                  {selectedMessage.serviceTitle && (
                    <span className="text-white font-bold">
                      {selectedMessage.serviceTitle}
                    </span>
                  )}

                  {selectedMessage.domain && (
                    <a
                      href={selectedMessage.domain.startsWith('http') ? selectedMessage.domain : `https://${selectedMessage.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-mono text-xs font-bold transition-colors flex items-center gap-1.5 dir-ltr ms-auto"
                      dir="ltr"
                    >
                      <Globe className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{selectedMessage.domain}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Full Message Body */}
            <div className="space-y-1.5 text-start">
              <label className="text-xs font-semibold text-zinc-300">{isAr ? 'نص الرسالة' : 'Message Body'}</label>
              <div className="p-4 rounded-2xl bg-[#08090B] border border-white/5 text-xs text-zinc-200 leading-relaxed max-h-56 overflow-y-auto whitespace-pre-wrap">
                {selectedMessage.message}
              </div>
            </div>

            {/* Quick Actions: Direct Reply Email & WhatsApp */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/5 flex-wrap">
              {selectedMessage.email && (
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: Your Inquiry on Mohamed Gomaa Studio`}
                  onClick={() => handleUpdateStatus(selectedMessage.id, 'replied')}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-900/30"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{isAr ? 'رد عبر البريد' : 'Reply via Mail'}</span>
                </a>
              )}

              {selectedMessage.phone && (
                <a
                  href={`https://wa.me/${selectedMessage.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleUpdateStatus(selectedMessage.id, 'replied')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-900/30"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{isAr ? 'محادثة WhatsApp' : 'Open WhatsApp'}</span>
                </a>
              )}

              <button
                type="button"
                onClick={() =>
                  handleUpdateStatus(
                    selectedMessage.id,
                    selectedMessage.status === 'archived' ? 'read' : 'archived'
                  )
                }
                className="px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>
                  {selectedMessage.status === 'archived'
                    ? isAr
                      ? 'إلغاء الأرشفة'
                      : 'Unarchive'
                    : isAr
                    ? 'أرشفة'
                    : 'Archive'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف الرسالة' : 'Delete Message'}
        message={isAr ? 'هل أنت متأكد من حذف هذه الرسالة نهائياً؟' : 'Are you sure you want to delete this message?'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

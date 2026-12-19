import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  X,
  Send,
  Sparkles,
  ShieldCheck,
  Vibrate,
  MessageSquare,
  Briefcase,
  Layers,
} from 'lucide-react';
import { soundManager, ManagerNotificationPreferences } from '../../../utils/soundEffects';
import { Language } from '../../../types';
import { useCms } from '../../../context/CmsContext';

interface ManagerNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenInstallModal?: () => void;
}

export const ManagerNotificationModal: React.FC<ManagerNotificationModalProps> = ({
  isOpen,
  onClose,
  language,
  onOpenInstallModal,
}) => {
  const isAr = language === 'ar';
  const { showToast, soundEnabled, toggleSound } = useCms();
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [prefs, setPrefs] = useState<ManagerNotificationPreferences>(soundManager.getManagerPreferences());
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPermission(soundManager.getPermission());
      setPrefs(soundManager.getManagerPreferences());
    }
  }, [isOpen]);

  const handleRequestPermission = async () => {
    const result = await soundManager.requestNotificationPermission();
    setPermission(result);

    if (result === 'granted') {
      soundManager.playNotificationChime();
      soundManager.saveManagerPreferences({ enabled: true });
      setPrefs((prev) => ({ ...prev, enabled: true }));
      showToast(
        isAr ? 'تم تفعيل إشعارات المتصفح للمدير بنجاح!' : 'Manager notifications successfully enabled!',
        'success',
        '🔔 تم التفعيل'
      );

      // Send initial welcome notification
      await soundManager.showSystemNotification(
        isAr ? '🔔 إشعارات المدير المسؤول مفعّلة' : '🔔 Manager Notifications Active',
        {
          body: isAr
            ? 'مرحباً أستاذ محمد! ستصلك هنا تنبيهات فورية عند وصول أي رسائل أو طلبات جديدة.'
            : 'Welcome! You will receive instant alerts here for new inquiries and client messages.',
        }
      );
    } else if (result === 'denied') {
      showToast(
        isAr ? 'تم حظر الإشعارات في إعدادات المتصفح. يرجى السماح بها من قفل الأمان في شريط الرابط.' : 'Notifications blocked in browser settings. Please allow them from site permissions.',
        'warning',
        '⚠️ الإذن مرفوض'
      );
    }
  };

  const handleTogglePref = (key: keyof ManagerNotificationPreferences) => {
    const nextVal = !prefs[key];
    const updated = soundManager.saveManagerPreferences({ [key]: nextVal });
    setPrefs(updated);
    showToast(
      isAr ? 'تم تحديث تفضيلات إشعارات المدير' : 'Manager notification preferences updated',
      'info'
    );
  };

  const handleSendTestNotification = async () => {
    setIsTesting(true);

    // Play chime if enabled
    if (prefs.soundAlerts || soundEnabled) {
      soundManager.playNotificationChime();
    }

    // Trigger push notification
    await soundManager.showSystemNotification(
      isAr ? '📩 تجربة إشعار المدير المسؤول' : '📩 Manager Alert Test',
      {
        body: isAr
          ? 'استوديو محمد جمعة: نظام الإشعارات الفورية متصل ويعمل بكفاءة على هذا الجهاز.'
          : 'Mohamed Gomaa Studio: Instant alert system is connected and working perfectly.',
        tag: `test-notif-${Date.now()}`,
      }
    );

    showToast(
      isAr ? 'تم إرسال الإشعار التجريبي للمدير بنجاح!' : 'Test notification sent successfully!',
      'success',
      '⚡ اختبار الإشعار'
    );

    setTimeout(() => {
      setIsTesting(false);
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-lg bg-[#0E1015] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden z-10 text-white"
          >
            {/* Ambient Header Glow */}
            <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-indigo-500/15 via-emerald-500/10 to-transparent pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 end-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-5 sm:p-7 relative z-10">
              {/* Header */}
              <div className="flex items-center gap-3.5 mb-6 text-start">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-950/40">
                  <BellRing className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>{isAr ? 'إشعارات المدير المسؤول' : 'Responsible Manager Notifications'}</span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-mono border border-indigo-500/30">
                      LIVE
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {isAr
                      ? 'تفعيل وتخصيص تنبيهات الهاتف والمتصفح الفورية للرسائل والطلبات'
                      : 'Enable and configure push & sound alerts for incoming messages and leads'}
                  </p>
                </div>
              </div>

              {/* Permission Status Banner */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-5 text-start">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-zinc-400" />
                    <span>{isAr ? 'حالة إذن الإشعارات في هذا الجهاز:' : 'Device Permission Status:'}</span>
                  </div>

                  {permission === 'granted' && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مفعّلة ومصرح بها' : 'Granted & Active'}</span>
                    </span>
                  )}

                  {permission === 'denied' && (
                    <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-[11px] font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{isAr ? 'محظورة بالمتصفح' : 'Blocked'}</span>
                    </span>
                  )}

                  {(permission === 'default' || permission === 'unsupported') && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5" />
                      <span>{isAr ? 'في انتظار التفعيل' : 'Action Required'}</span>
                    </span>
                  )}
                </div>

                {permission !== 'granted' ? (
                  <div className="mt-3">
                    <button
                      onClick={handleRequestPermission}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <BellRing className="w-4 h-4" />
                      <span>{isAr ? 'تفعيل إذن الإشعارات للمدير الآن' : 'Enable Manager Notifications Now'}</span>
                    </button>
                    {permission === 'denied' && (
                      <p className="text-[11px] text-rose-300/80 mt-2 text-center">
                        {isAr
                          ? 'تنبيه: تم حظر الإشعارات مسبقاً. انقر على أيقونة القفل أو الإعدادات بجانب رابط الموقع في المتصفح وقم بتعيين الإشعارات إلى "سماح" (Allow).'
                          : 'Notifications are blocked. Click the lock icon in your address bar and change Notifications to "Allow".'}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-300 mt-1">
                    {isAr
                      ? 'جهازك جاهز ومصرح له باستقبال إشعارات النظام حتى عند تصغير المتصفح أو قفل الشاشة.'
                      : 'Your device is authorized to receive alerts even when backgrounded.'}
                  </p>
                )}
              </div>

              {/* Notification Category Toggles */}
              <div className="space-y-2 mb-5 text-start">
                <h4 className="text-xs font-semibold text-zinc-400 px-1">
                  {isAr ? 'أنواع التنبيهات المستهدفة للمدير:' : 'Target Alert Types:'}
                </h4>

                {/* 1. Client Direct Messages */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white">
                        {isAr ? 'رسائل واستفسارات العملاء المباشرة' : 'Direct Client Messages'}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {isAr ? 'تنبيه فوري عند كتابة أي عميل في المحادثة' : 'Alert on chat or inbox submission'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleTogglePref('notifyOnClientMessages')}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      prefs.notifyOnClientMessages ? 'bg-emerald-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        prefs.notifyOnClientMessages
                          ? isAr
                            ? '-translate-x-5'
                            : 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 2. Project Inquiries */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white">
                        {isAr ? 'طلبات المشاريع والعروض الجديدة' : 'Project & Quote Inquiries'}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {isAr ? 'تنبيه عند ملء استمارة طلب موقع أو مشروع' : 'Alert when contact form is submitted'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleTogglePref('notifyOnInquiries')}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      prefs.notifyOnInquiries ? 'bg-emerald-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        prefs.notifyOnInquiries
                          ? isAr
                            ? '-translate-x-5'
                            : 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 3. Subscriptions */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white">
                        {isAr ? 'طلبات اشتراكات الخدمات' : 'Service Subscriptions'}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {isAr ? 'تنبيه عند طلب عميل باقة أو فحص مجاني' : 'Alert on service package request'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleTogglePref('notifyOnSubscriptions')}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      prefs.notifyOnSubscriptions ? 'bg-emerald-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        prefs.notifyOnSubscriptions
                          ? isAr
                            ? '-translate-x-5'
                            : 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 4. Audible Sound Chimes */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white">
                        {isAr ? 'رنين نغمة التنبيه الصوتي' : 'Audible Sound Alert'}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {isAr ? 'نغمة موسيقية لطيفة عند كل تنبيه' : 'Pleasant chime when alert fires'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      toggleSound();
                      handleTogglePref('soundAlerts');
                    }}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      soundEnabled ? 'bg-emerald-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        soundEnabled
                          ? isAr
                            ? '-translate-x-5'
                            : 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 5. Vibration Alerts */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                      <Vibrate className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white">
                        {isAr ? 'اهتزاز الهاتف عند وصول التنبيه' : 'Phone Vibration'}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {isAr ? 'نبضات اهتزاز على الهواتف المحمولة' : 'Vibrate phone on notification'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleTogglePref('vibrationAlerts')}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      prefs.vibrationAlerts ? 'bg-emerald-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                        prefs.vibrationAlerts
                          ? isAr
                            ? '-translate-x-5'
                            : 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 border-t border-white/10">
                <button
                  onClick={handleSendTestNotification}
                  disabled={isTesting}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-950/40 active:scale-95 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isTesting ? (isAr ? 'جاري الاختبار...' : 'Testing...') : (isAr ? 'إرسال إشعار تجريبي للمدير الآن' : 'Send Test Notification')}</span>
                </button>

                {onOpenInstallModal && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenInstallModal();
                    }}
                    className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isAr ? 'تثبيت التطبيق على الهاتف' : 'Install App'}</span>
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-xs transition-colors"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

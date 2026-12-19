import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Camera,
  Copy,
  FileText,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Printer,
  MousePointer,
  Code2,
} from 'lucide-react';
import { ContentProtectionConfig, Language } from '../../../types';

interface ProtectionSettingsTabProps {
  formData: {
    contentProtection?: ContentProtectionConfig;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  language: Language;
  onInstantSave?: () => void;
}

export const ProtectionSettingsTab: React.FC<ProtectionSettingsTabProps> = ({
  formData,
  setFormData,
  language,
  onInstantSave,
}) => {
  const isAr = language === 'ar';
  const protection = formData.contentProtection || {
    enabled: true,
    disableRightClick: true,
    disableDragDrop: true,
    disableImageSaving: true,
    disableTextSelection: false,
    disableDevToolsShortcuts: false,
    disablePrint: true,
    enableImageWatermark: true,
    watermarkText: {
      ar: '© محمد جمعة — جميع الحقوق محفوظة',
      en: '© Mohamed Gomaa — All Rights Reserved',
    },
    watermarkOpacity: 0.15,
    allowAdminBypass: true,
    customWarningToast: true,
    warningToastMessage: {
      ar: '🛡️ المحتوى والصور محمية بحقوق الملكية الفكرية لمحمد جمعة',
      en: '🛡️ Content & imagery are protected by copyright — Mohamed Gomaa',
    },
  };

  const updateProtection = (changes: Partial<ContentProtectionConfig>) => {
    setFormData((prev: any) => ({
      ...prev,
      contentProtection: {
        ...(prev.contentProtection || protection),
        ...changes,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Main Master Control Banner */}
      <div className="p-6 rounded-3xl bg-[#111318] border border-white/5 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-2xl transition-colors ${
                protection.enabled
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-zinc-800/60 text-zinc-400 border border-white/5'
              }`}
            >
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white font-arabic">
                  {isAr ? 'منظومة حماية المحتوى والصور من السرقة والاستنساخ' : 'Anti-Theft Content & Image Protection Engine'}
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    protection.enabled
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {protection.enabled ? (isAr ? 'درع الحماية نشط' : 'Active') : (isAr ? 'معطل' : 'Disabled')}
                </span>
              </div>
              <p className="text-xs text-[#9297A3] mt-0.5">
                {isAr
                  ? 'حماية متقدمة لمنع حفظ الصور وسحبها بالماوس، حجب النقر الأيمن وقوائم الفحص، وإضافة علامات مائية رقمية لحفظ حقوق الملكية الفكرية.'
                  : 'Protect assets from right-click saving, image dragging, dev inspection shortcuts, and watermark stamping.'}
              </p>
            </div>
          </div>

          {/* Master Enable Toggle */}
          <button
            type="button"
            onClick={() => updateProtection({ enabled: !protection.enabled })}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg ${
              protection.enabled
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40 ring-1 ring-emerald-400/40'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 shadow-black/40'
            }`}
          >
            {protection.enabled ? (
              <>
                <ToggleRight className="w-5 h-5 text-emerald-200" />
                <span>{isAr ? 'الحماية مفعّلة (Active)' : 'Protection Active'}</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-5 h-5 text-zinc-400" />
                <span>{isAr ? 'الحماية معطّلة' : 'Protection Off'}</span>
              </>
            )}
          </button>
        </div>

        {/* Protection Shield Matrix (4 Core Pillars) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pillar 1: Image & Media Protection */}
          <div className="p-4 rounded-2xl bg-[#161922] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-400">
                <Camera className="w-4 h-4" />
                <h3 className="text-xs font-bold text-white font-arabic">
                  {isAr ? 'حماية الصور وتصاميم المعرض' : 'Image & Visual Assets Security'}
                </h3>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-zinc-200 font-arabic block">
                    {isAr ? 'منع سحب وإفلات الصور (Drag & Drop)' : 'Disable Image Drag & Drop'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {isAr ? 'يمنع الزائر من سحب الصورة لسطح المكتب أو شريط البحث' : 'Prevents dragging pictures to desktop or search tabs'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={protection.disableDragDrop ?? true}
                  onChange={(e) => updateProtection({ disableDragDrop: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-[#111318] text-indigo-500 focus:ring-indigo-400"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-zinc-200 font-arabic block">
                    {isAr ? 'حظر اختصار حفظ الصفحة (Ctrl+S / Cmd+S)' : 'Block Save Webpage Shortcut'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {isAr ? 'يمنع تنزيل وتخزين عناصر الموقع على جهاز الزائر' : 'Blocks browser page archiving shortcut'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={protection.disableImageSaving ?? true}
                  onChange={(e) => updateProtection({ disableImageSaving: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-[#111318] text-indigo-500 focus:ring-indigo-400"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-zinc-200 font-arabic block">
                    {isAr ? 'إظهار علامة مائية عائمة عند تمرير الفأرة' : 'Dynamic Watermark Tagging'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {isAr ? 'تثبيت شارة توثيق حقوق محمد جمعة على كافة الصور' : 'Overlays copyright watermark tag on image hover'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={protection.enableImageWatermark ?? true}
                  onChange={(e) => updateProtection({ enableImageWatermark: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-[#111318] text-indigo-500 focus:ring-indigo-400"
                />
              </label>
            </div>
          </div>

          {/* Pillar 2: Mouse & Context Menu */}
          <div className="p-4 rounded-2xl bg-[#161922] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-400">
                <MousePointer className="w-4 h-4" />
                <h3 className="text-xs font-bold text-white font-arabic">
                  {isAr ? 'التحكم في الفأرة والقائمة السريعة' : 'Mouse & Context Controls'}
                </h3>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-zinc-200 font-arabic block">
                    {isAr ? 'قفل زر الفأرة الأيمن (Right-Click Lock)' : 'Disable Right Click (Context Menu)'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {isAr ? 'يمنع قائمة "حفظ الصورة كـ" مع استثناء حقول الكتابة' : 'Disables right-click menu except in text inputs'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={protection.disableRightClick ?? true}
                  onChange={(e) => updateProtection({ disableRightClick: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-[#111318] text-indigo-500 focus:ring-indigo-400"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-zinc-200 font-arabic block">
                    {isAr ? 'منع تحديد وتظليل النصوص (Text Select)' : 'Disable Text Highlighting / Selection'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {isAr ? 'حماية النصوص والمقالات من النسخ السريع' : 'Prevents text selection across pages'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={protection.disableTextSelection ?? false}
                  onChange={(e) => updateProtection({ disableTextSelection: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-[#111318] text-indigo-500 focus:ring-indigo-400"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-zinc-200 font-arabic block">
                    {isAr ? 'حظر طباعة الصفحة (Ctrl+P / Print Screen)' : 'Block Print Command'}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {isAr ? 'يمنع تحويل صفحات الموقع ومحتواها إلى PDF للطباعة' : 'Disables browser print & hides content in print view'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={protection.disablePrint ?? true}
                  onChange={(e) => updateProtection({ disablePrint: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-[#111318] text-indigo-500 focus:ring-indigo-400"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Developer Tools & Admin Rules */}
        <div className="p-4 rounded-2xl bg-[#161922] border border-white/5 space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Code2 className="w-4 h-4" />
            <h3 className="text-xs font-bold text-white font-arabic">
              {isAr ? 'حماية الشيفرة واستثناء الإدارة' : 'Source Code & Admin Rules'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer">
              <div className="space-y-0.5">
                <span className="text-xs font-medium text-zinc-200 font-arabic block">
                  {isAr ? 'حظر اختصارات الفحص (F12, Ctrl+Shift+I, Ctrl+U)' : 'Block Inspection Shortcuts (F12, Ctrl+U)'}
                </span>
                <span className="text-[10px] text-zinc-400 block">
                  {isAr ? 'يعرقل محاولات سرقة كود المصدر عبر أدوات التفتيش' : 'Restricts inspect element and view-source hotkeys'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={protection.disableDevToolsShortcuts ?? false}
                onChange={(e) => updateProtection({ disableDevToolsShortcuts: e.target.checked })}
                className="w-4 h-4 rounded border-white/20 bg-[#111318] text-amber-500 focus:ring-amber-400"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer">
              <div className="space-y-0.5">
                <span className="text-xs font-medium text-emerald-300 font-arabic block">
                  {isAr ? 'استثناء وتجاوز الحماية للمشرفين والمسؤولين' : 'Admin Bypass for Authenticated Admins'}
                </span>
                <span className="text-[10px] text-zinc-400 block">
                  {isAr ? 'يتيح لك كمشرف استخدام النقر الأيمن ونسخ الروابط بحرية' : 'Allows admins to copy and right-click freely'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={protection.allowAdminBypass ?? true}
                onChange={(e) => updateProtection({ allowAdminBypass: e.target.checked })}
                className="w-4 h-4 rounded border-white/20 bg-[#111318] text-emerald-500 focus:ring-emerald-400"
              />
            </label>
          </div>
        </div>

        {/* Copyright Notice & Warning Toast Customization */}
        <div className="p-4 rounded-2xl bg-[#161922] border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <h3 className="text-xs font-bold text-white font-arabic">
                {isAr ? 'رسالة التنبيه الذكية وشعار حقوق الملكية' : 'Warning Toast & Watermark Branding'}
              </h3>
            </div>

            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={protection.customWarningToast ?? true}
                onChange={(e) => updateProtection({ customWarningToast: e.target.checked })}
                className="w-4 h-4 rounded border-white/20 bg-[#111318] text-rose-500"
              />
              <span>{isAr ? 'تفعيل إشعار التنبيه عند محاولة السرقة' : 'Show warning toast on theft attempts'}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-300 font-arabic">
                {isAr ? 'نص إشعار الحماية (بالعربية)' : 'Warning Message (Arabic)'}
              </label>
              <input
                type="text"
                value={
                  protection.warningToastMessage?.ar ||
                  '🛡️ المحتوى والصور محمية بحقوق الملكية الفكرية لمحمد جمعة'
                }
                onChange={(e) =>
                  updateProtection({
                    warningToastMessage: {
                      ar: e.target.value,
                      en:
                        protection.warningToastMessage?.en ||
                        '🛡️ Content & imagery are protected by copyright — Mohamed Gomaa',
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:border-indigo-500 font-arabic"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-300 font-arabic">
                {isAr ? 'نص إشعار الحماية (بالإنجليزية)' : 'Warning Message (English)'}
              </label>
              <input
                type="text"
                value={
                  protection.warningToastMessage?.en ||
                  '🛡️ Content & imagery are protected by copyright — Mohamed Gomaa'
                }
                onChange={(e) =>
                  updateProtection({
                    warningToastMessage: {
                      ar:
                        protection.warningToastMessage?.ar ||
                        '🛡️ المحتوى والصور محمية بحقوق الملكية الفكرية لمحمد جمعة',
                      en: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:border-indigo-500 font-latin"
              />
            </div>
          </div>

          {/* Watermark Tag Text */}
          <div className="pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-300 font-arabic">
                {isAr ? 'نص العلامة المائية للصور (بالعربية)' : 'Image Watermark Stamp (Arabic)'}
              </label>
              <input
                type="text"
                value={protection.watermarkText?.ar || '© محمد جمعة — جميع الحقوق محفوظة'}
                onChange={(e) =>
                  updateProtection({
                    watermarkText: {
                      ar: e.target.value,
                      en: protection.watermarkText?.en || '© Mohamed Gomaa — All Rights Reserved',
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:border-indigo-500 font-arabic"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-300 font-arabic">
                {isAr ? 'نص العلامة المائية للصور (بالإنجليزية)' : 'Image Watermark Stamp (English)'}
              </label>
              <input
                type="text"
                value={protection.watermarkText?.en || '© Mohamed Gomaa — All Rights Reserved'}
                onChange={(e) =>
                  updateProtection({
                    watermarkText: {
                      ar: protection.watermarkText?.ar || '© محمد جمعة — جميع الحقوق محفوظة',
                      en: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:border-indigo-500 font-latin"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

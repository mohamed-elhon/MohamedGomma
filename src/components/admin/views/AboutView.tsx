import React, { useState } from 'react';
import {
  Save,
  User,
  Image as ImageIcon,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  Phone,
  Mail,
  Award,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { AboutConfig, Language } from '../../../types';
import { MediaPickerModal } from '../MediaPickerModal';

interface AboutViewProps {
  language: Language;
}

export const AboutView: React.FC<AboutViewProps> = ({ language }) => {
  const { about, showToast } = useCms();
  const isAr = language === 'ar';

  const [formData, setFormData] = useState<AboutConfig>(() => ({
    avatar: about?.avatar || '',
    expYears: about?.expYears || '+18',
    sitesCount: about?.sitesCount || '+35',
    videosCount: about?.videosCount || '+120',
    bioParagraph1: about?.bioParagraph1 || { ar: '', en: '' },
    bioParagraph2: about?.bioParagraph2 || { ar: '', en: '' },
    p1: about?.p1 || (about as any)?.bioParagraph1 || { ar: '', en: '' },
    p2: about?.p2 || (about as any)?.bioParagraph2 || { ar: '', en: '' },
    p3: about?.p3 || { ar: '', en: '' },
    skills: about?.skills || [],
    domains: about?.domains || [],
  }));
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState(90);

  const handleAddSkill = () => {
    if (!skillName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      skills: [...(prev.skills || []), { name: skillName.trim(), level: Number(skillLevel) }],
    }));
    setSkillName('');
    setSkillLevel(90);
  };

  const handleRemoveSkill = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills?.filter((_, i) => i !== index) || [],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await cmsService.saveAbout(formData);
      showToast(isAr ? 'تم حفظ وتحديث صفحة من أنا بنجاح!' : 'About section updated successfully!', 'success');
    } catch {
      showToast(isAr ? 'فشل حفظ البيانات' : 'Failed to save about data', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header & Save button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'إدارة صفحة من أنا والسيرة المهنية' : 'About Me & Biography'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'تخصيص النبذة التعريفية، الصورة الشخصية، سنوات الخبرة والمهارات الرئيسية.'
              : 'Customize biographical intro, avatar photo, experience counters, and skills.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ التعديلات' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Avatar & Quick Info */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Avatar Card */}
          <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              {isAr ? 'الصورة الشخصية' : 'Profile Picture'}
            </h3>

            <div className="flex flex-col items-center gap-3">
              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-indigo-500/40 bg-[#08090B] p-1 relative shadow-xl flex items-center justify-center">
                <img
                  src={formData.avatarUrl}
                  alt="Mohamed Gomaa"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>

              <div className="w-full space-y-2">
                <input
                  type="url"
                  value={formData.avatarUrl}
                  onChange={(e) => setFormData((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setIsMediaModalOpen(true)}
                  className="w-full py-2 rounded-xl bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{isAr ? 'اختيار من مكتبة الصور' : 'Browse Media'}</span>
                </button>
              </div>
            </div>

            {/* Availability Toggle */}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">{isAr ? 'حالة التفرغ للعمل' : 'Availability Status'}</div>
                <div className="text-[10px] text-[#9297A3]">{isAr ? 'متاح للمشاريع الجديدة' : 'Available for new work'}</div>
              </div>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, availableStatus: !prev.availableStatus }))}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  formData.availableStatus ? 'bg-emerald-600' : 'bg-zinc-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    formData.availableStatus ? 'start-6' : 'start-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Quick Metrics Counters */}
          <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              {isAr ? 'أرقام وإحصائيات الخبرة' : 'Experience Numbers'}
            </h3>

            <div className="space-y-3">
              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">{isAr ? 'سنوات الخبرة' : 'Years of Exp'}</label>
                <input
                  type="text"
                  value={formData.expYears}
                  onChange={(e) => setFormData((prev) => ({ ...prev, expYears: e.target.value }))}
                  placeholder="+8"
                  className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">{isAr ? 'مواقع وأنظمة منجزة' : 'Websites Built'}</label>
                <input
                  type="text"
                  value={formData.sitesCount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, sitesCount: e.target.value }))}
                  placeholder="+35"
                  className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">{isAr ? 'فيديوهات وإعلانات AI' : 'AI Videos Produced'}</label>
                <input
                  type="text"
                  value={formData.videosCount}
                  onChange={(e) => setFormData((prev) => ({ ...prev, videosCount: e.target.value }))}
                  placeholder="+120"
                  className="w-full px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Bio Paragraphs (AR & EN) & Skills */}
        <div className="lg:col-span-8 space-y-5">
          
          {/* Paragraph 1 */}
          <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              {isAr ? 'الفقرة الأولى (التعريف والمجال)' : 'First Narrative Paragraph'}
            </h3>

            <div className="space-y-3">
              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">بالعربية</label>
                <textarea
                  rows={3}
                  value={formData.p1?.ar || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, p1: { ...(prev.p1 || { ar: '', en: '' }), ar: e.target.value } }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">In English</label>
                <textarea
                  rows={3}
                  value={formData.p1?.en || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, p1: { ...(prev.p1 || { ar: '', en: '' }), en: e.target.value } }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Paragraph 2 */}
          <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              {isAr ? 'الفقرة الثانية (الدمج التقني والذكاء الاصطناعي)' : 'Second Narrative Paragraph'}
            </h3>

            <div className="space-y-3">
              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">بالعربية</label>
                <textarea
                  rows={3}
                  value={formData.p2?.ar || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, p2: { ...(prev.p2 || { ar: '', en: '' }), ar: e.target.value } }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">In English</label>
                <textarea
                  rows={3}
                  value={formData.p2?.en || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, p2: { ...(prev.p2 || { ar: '', en: '' }), en: e.target.value } }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Paragraph 3 */}
          <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-3">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              {isAr ? 'الفقرة الثالثة (الرؤية والهدف الشامل)' : 'Third Narrative Paragraph'}
            </h3>

            <div className="space-y-3">
              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">بالعربية</label>
                <textarea
                  rows={3}
                  value={formData.p3?.ar || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, p3: { ...(prev.p3 || { ar: '', en: '' }), ar: e.target.value } }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1 text-start">
                <label className="text-xs font-semibold text-zinc-300">In English</label>
                <textarea
                  rows={3}
                  value={formData.p3?.en || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, p3: { ...(prev.p3 || { ar: '', en: '' }), en: e.target.value } }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Proficiency Bars */}
          <div className="p-5 rounded-3xl bg-[#111318] border border-white/5 space-y-4">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              {isAr ? 'مؤشرات الإتقان والمهارات' : 'Proficiency Bars'}
            </h3>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder={isAr ? 'اسم المهارة...' : 'Skill name...'}
                className="flex-1 px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <input
                type="number"
                min={50}
                max={100}
                value={skillLevel}
                onChange={(e) => setSkillLevel(parseInt(e.target.value) || 90)}
                placeholder="%"
                className="w-20 px-3 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 pt-2">
              {formData.skills?.map((sk, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-[#08090B] border border-white/5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-white">
                      <span>{sk.name}</span>
                      <span className="font-mono text-indigo-400">{sk.level}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#111318] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                        style={{ width: `${sk.level}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(idx)}
                    className="text-zinc-500 hover:text-rose-400 transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      <MediaPickerModal
        isOpen={isMediaModalOpen}
        onClose={() => setIsMediaModalOpen(false)}
        onSelectImage={(url) => setFormData((prev) => ({ ...prev, avatarUrl: url }))}
        language={language}
      />
    </form>
  );
};

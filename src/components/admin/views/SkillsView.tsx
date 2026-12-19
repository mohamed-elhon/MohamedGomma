import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Sparkles,
  Code2,
  Server,
  Shield,
  Palette,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { TechItem, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface SkillsViewProps {
  language: Language;
}

const CATEGORY_OPTIONS = [
  { id: 'frontend', nameAr: 'واجهات وهيكلة', nameEn: 'Frontend & Semantics' },
  { id: 'backend', nameAr: 'برمجة الأنظمة الخلفية', nameEn: 'Backend Systems' },
  { id: 'devops', nameAr: 'إدارة السيرفرات والحماية', nameEn: 'DevOps & Security' },
  { id: 'design', nameAr: 'تصميم وهوية بصرية', nameEn: 'Design & Visual Systems' },
  { id: 'ai', nameAr: 'ذكاء اصطناعي وإنتاج', nameEn: 'Generative AI & Media' },
];

export const SkillsView: React.FC<SkillsViewProps> = ({ language }) => {
  const { skills, saveSkill, deleteSkill, showToast } = useCms();
  const isAr = language === 'ar';

  const [editingSkill, setEditingSkill] = useState<TechItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TechItem | null>(null);

  const [formData, setFormData] = useState<TechItem>({
    id: '',
    name: '',
    category: 'frontend',
    categoryLabel: { ar: 'واجهات وهيكلة', en: 'Frontend & Semantics' },
    experience: '',
    icon: 'Code2',
    color: '#6366F1',
    level: 95,
    sortOrder: 1,
    published: true,
  });

  const handleOpenNew = () => {
    setEditingSkill(null);
    setFormData({
      id: `skill-${Date.now()}`,
      name: '',
      category: 'frontend',
      categoryLabel: { ar: 'واجهات وهيكلة', en: 'Frontend & Semantics' },
      experience: '',
      icon: 'Code2',
      color: '#6366F1',
      level: 95,
      sortOrder: skills.length + 1,
      published: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (skill: TechItem) => {
    setEditingSkill(skill);
    setFormData({ ...skill });
    setIsModalOpen(true);
  };

  const handleSelectCategory = (catId: string) => {
    const matched = CATEGORY_OPTIONS.find((c) => c.id === catId);
    setFormData((prev) => ({
      ...prev,
      category: catId as any,
      categoryLabel: matched ? { ar: matched.nameAr, en: matched.nameEn } : prev.categoryLabel,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast(isAr ? 'يرجى إدخال اسم المهارة' : 'Please enter skill name', 'error');
      return;
    }

    try {
      await saveSkill(formData);
      setIsModalOpen(false);
    } catch {
      showToast(isAr ? 'فشل حفظ المهارة' : 'Failed to save skill', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    try {
      await deleteSkill(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف المهارة' : 'Failed to delete', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'المهارات والتقنيات (Tech Stack)' : 'Tech Stack & Capabilities'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'إدارة بطاقات التقنيات المعروضة في قسم كوكبة التقنيات.'
              : 'Manage technologies and tools shown in the Tech Constellation section.'}
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة تقنية / مهارة' : 'Add Tech'}</span>
        </button>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <div
            key={skill.id || skill.name}
            className="p-5 rounded-2xl bg-[#111318] border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between gap-4 group"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-indigo-400 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">
                  {isAr
                    ? skill.categoryLabel?.ar || skill.categoryLabel?.en || ''
                    : skill.categoryLabel?.en || skill.categoryLabel?.ar || ''}
                </span>
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: skill.color || '#6366F1' }}
                />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors font-arabic">
                  {skill.name}
                </h3>
                <p className="text-xs text-[#9297A3] mt-1 leading-relaxed line-clamp-2">
                  {skill.experience}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
              <button
                onClick={() => handleOpenEdit(skill)}
                className="p-2 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                title={isAr ? 'تعديل' : 'Edit'}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeleteTarget(skill)}
                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                title={isAr ? 'حذف' : 'Delete'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Skill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-[#111318] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-arabic">
                {editingSkill
                  ? isAr
                    ? 'تعديل التقنية'
                    : 'Edit Tech'
                  : isAr
                  ? 'إضافة تقنية جديدة'
                  : 'New Tech'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  اسم التقنية / الأداة <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="مثال: React / TypeScript"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">التصنيف</label>
                <select
                  value={formData.category}
                  onChange={(e) => handleSelectCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  {isAr ? 'طبيعة الاستخدام والخبرة' : 'Experience & Usage Description'}
                </label>
                <textarea
                  rows={2}
                  value={formData.experience}
                  onChange={(e) => setFormData((prev) => ({ ...prev, experience: e.target.value }))}
                  placeholder="بناء هياكل متوافقة مع معايير الويب وسريعة التحميل..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">لون الأيقونة (Hex)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formData.color || '#6366F1'}
                      onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                      className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.color}
                      onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">الترتيب</label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sortOrder: parseInt(e.target.value) || 1 }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-zinc-300 text-xs font-semibold hover:bg-white/10 transition-colors"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-md shadow-indigo-900/30"
                >
                  {isAr ? 'حفظ التقنية' : 'Save Tech'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف التقنية' : 'Delete Tech'}
        message={
          isAr
            ? `هل أنت متأكد من حذف تقنية "${deleteTarget?.name}"؟`
            : `Are you sure you want to delete "${deleteTarget?.name}"?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

import React, { useState } from 'react';
import { Plus, Edit, Trash2, Milestone, Clock, X } from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { TimelineMilestone, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface TimelineViewProps {
  language: Language;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ language }) => {
  const { timeline, saveTimelineMilestone, deleteTimelineMilestone, showToast } = useCms();
  const isAr = language === 'ar';

  const [editingMilestone, setEditingMilestone] = useState<TimelineMilestone | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TimelineMilestone | null>(null);

  const [formData, setFormData] = useState<TimelineMilestone>({
    id: '',
    period: { ar: '', en: '' },
    title: { ar: '', en: '' },
    desc: { ar: '', en: '' },
    badge: { ar: '', en: '' },
    color: 'border-indigo-500 text-indigo-400 bg-indigo-500/10',
    sortOrder: 1,
  });

  const handleOpenNew = () => {
    setEditingMilestone(null);
    setFormData({
      id: `era-${Date.now()}`,
      period: { ar: '2024 - الآن', en: '2024 - Present' },
      title: { ar: '', en: '' },
      desc: { ar: '', en: '' },
      badge: { ar: 'مرحلة جديدة', en: 'New Era' },
      color: 'border-indigo-500 text-indigo-400 bg-indigo-500/10',
      sortOrder: timeline.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: TimelineMilestone) => {
    setEditingMilestone(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.ar.trim() && !formData.title.en.trim()) {
      showToast(isAr ? 'يرجى كتابة عنوان المرحلة' : 'Please enter milestone title', 'error');
      return;
    }

    try {
      await saveTimelineMilestone(formData);
      setIsModalOpen(false);
    } catch {
      showToast(isAr ? 'فشل حفظ المرحلة' : 'Failed to save milestone', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    try {
      await deleteTimelineMilestone(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف المرحلة' : 'Failed to delete', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'المسار الزمني والمراحل المهنية' : 'Career Timeline & Eras'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'إدارة محطات التطور والخبرة المعروضة في قسم مسار الخبرة والتطور.'
              : 'Manage milestones and evolution stages in the Approach & Timeline section.'}
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة مرحلة جديدة' : 'Add Milestone'}</span>
        </button>
      </div>

      {/* Timeline Cards */}
      <div className="space-y-4">
        {timeline.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-3xl bg-[#111318] border border-white/5 hover:border-white/10 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
          >
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#08090B] border border-white/10 text-indigo-400">
                  {isAr ? (item.period?.ar || item.period?.en || '') : (item.period?.en || item.period?.ar || '')}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${item.color || 'border-indigo-500 text-indigo-400'}`}>
                  {isAr ? (item.badge?.ar || item.badge?.en || '') : (item.badge?.en || item.badge?.ar || '')}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-indigo-300 transition-colors font-arabic">
                  {isAr ? (item.title?.ar || item.title?.en || '') : (item.title?.en || item.title?.ar || '')}
                </h3>
                <p className="text-xs text-[#9297A3] leading-relaxed line-clamp-2">
                  {isAr ? (item.desc?.ar || (item as any).description?.ar || '') : (item.desc?.en || (item as any).description?.en || '')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                onClick={() => handleOpenEdit(item)}
                className="p-2 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                title={isAr ? 'تعديل' : 'Edit'}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeleteTarget(item)}
                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                title={isAr ? 'حذف' : 'Delete'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Milestone Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-[#111318] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-arabic">
                {editingMilestone
                  ? isAr
                    ? 'تعديل المرحلة الزمنية'
                    : 'Edit Milestone'
                  : isAr
                  ? 'إضافة مرحلة زمنية'
                  : 'New Milestone'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">الفترة الزمنية بالعربية</label>
                  <input
                    type="text"
                    required
                    value={formData.period.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        period: { ...prev.period, ar: e.target.value },
                      }))
                    }
                    placeholder="2020 - الآن"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Period in English</label>
                  <input
                    type="text"
                    required
                    value={formData.period.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        period: { ...prev.period, en: e.target.value },
                      }))
                    }
                    placeholder="2020 - Present"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">شارة التميز بالعربية</label>
                  <input
                    type="text"
                    value={formData.badge.ar}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        badge: { ...prev.badge, ar: e.target.value },
                      }))
                    }
                    placeholder="الريادة والحلول الذكية"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">Badge in English</label>
                  <input
                    type="text"
                    value={formData.badge.en}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        badge: { ...prev.badge, en: e.target.value },
                      }))
                    }
                    placeholder="Modern Stack & AI"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">العنوان المهني بالعربية</label>
                <input
                  type="text"
                  required
                  value={formData.title.ar}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      title: { ...prev.title, ar: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">Title in English</label>
                <input
                  type="text"
                  required
                  value={formData.title.en}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      title: { ...prev.title, en: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">تفاصيل المرحلة بالعربية</label>
                <textarea
                  rows={3}
                  value={formData.desc.ar}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      desc: { ...prev.desc, ar: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">Description in English</label>
                <textarea
                  rows={3}
                  value={formData.desc.en}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      desc: { ...prev.desc, en: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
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
                  {isAr ? 'حفظ المرحلة' : 'Save Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف المرحلة' : 'Delete Milestone'}
        message={
          isAr
            ? `هل أنت متأكد من حذف مرحلة "${deleteTarget?.title.ar}"؟`
            : `Are you sure you want to delete "${deleteTarget?.title.en}"?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

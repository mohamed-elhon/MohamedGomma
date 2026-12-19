import React, { useState } from 'react';
import { Plus, Edit, Trash2, Check, Layers, ArrowUpDown, X } from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { CategoryItem, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface CategoriesViewProps {
  language: Language;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({ language }) => {
  const { categories, saveCategory, deleteCategory, showToast } = useCms();
  const isAr = language === 'ar';

  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);

  const [formData, setFormData] = useState<CategoryItem>({
    id: '',
    name: { ar: '', en: '' },
    slug: '',
    sortOrder: 1,
    active: true,
  });

  const handleOpenNew = () => {
    setEditingCategory(null);
    setFormData({
      id: `cat-${Date.now()}`,
      name: { ar: '', en: '' },
      slug: '',
      sortOrder: categories.length + 1,
      active: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setFormData({ ...cat });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.ar.trim() && !formData.name.en.trim()) {
      showToast(isAr ? 'يرجى كتابة اسم التصنيف' : 'Please enter category name', 'error');
      return;
    }

    const slug = formData.slug.trim() || formData.name.en.toLowerCase().replace(/[^a-z0-9]/g, '-') || `cat-${Date.now()}`;

    try {
      await saveCategory({
        ...formData,
        slug,
        id: formData.id || slug,
      });
      setIsModalOpen(false);
    } catch {
      showToast(isAr ? 'فشل حفظ التصنيف' : 'Failed to save category', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف التصنيف' : 'Failed to delete', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'تصنيفات المشاريع والأعمال' : 'Project Categories'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? 'إدارة تبويبات الفلترة في معرض الأعمال الرئيسي.'
              : 'Manage filter tabs shown on the public project explorer.'}
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة تصنيف' : 'New Category'}</span>
        </button>
      </div>

      {/* Categories Grid / List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="p-5 rounded-2xl bg-[#111318] border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#08090B] border border-white/10 text-zinc-400">
                  slug: {cat.slug}
                </span>
                <span className="text-xs font-mono text-indigo-400 font-semibold">
                  #{cat.sortOrder}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-bold text-white font-arabic">{cat.name?.ar || cat.name?.en || ''}</div>
                <div className="text-xs text-[#9297A3]">{cat.name?.en || cat.name?.ar || ''}</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
              <button
                onClick={() => handleOpenEdit(cat)}
                className="p-2 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                title={isAr ? 'تعديل' : 'Edit'}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeleteTarget(cat)}
                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                title={isAr ? 'حذف' : 'Delete'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-[#111318] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-arabic">
                {editingCategory
                  ? isAr
                    ? 'تعديل التصنيف'
                    : 'Edit Category'
                  : isAr
                  ? 'إضافة تصنيف جديد'
                  : 'New Category'}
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
                  الاسم بالعربية <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name.ar}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      name: { ...prev.name, ar: e.target.value },
                    }))
                  }
                  placeholder="مثال: مواقع وأنظمة CRM"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5 text-start">
                <label className="text-xs font-semibold text-zinc-300">
                  Name in English <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name.en}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      name: { ...prev.name, en: e.target.value },
                    }))
                  }
                  placeholder="e.g. Web & CRM Systems"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">
                    الرمز البرمجي (Slug)
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                    placeholder="web"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5 text-start">
                  <label className="text-xs font-semibold text-zinc-300">
                    الترتيب (Order)
                  </label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sortOrder: parseInt(e.target.value) || 1 }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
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
                  {isAr ? 'حفظ التصنيف' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف التصنيف' : 'Delete Category'}
        message={
          isAr
            ? `هل أنت متأكد من حذف تصنيف "${deleteTarget?.name?.ar || deleteTarget?.name?.en || ''}"؟`
            : `Are you sure you want to delete category "${deleteTarget?.name?.en || deleteTarget?.name?.ar || ''}"?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

import React, { useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Eye,
  Search,
  X,
} from 'lucide-react';
import { useCms } from '../../../context/CmsContext';
import { cmsService } from '../../../services/cmsService';
import { uploadFileToPhpHost } from '../../../services/uploaderService';
import { MediaAsset, Language } from '../../../types';
import { ConfirmDialog } from '../ConfirmDialog';

interface MediaViewProps {
  language: Language;
}

export const MediaView: React.FC<MediaViewProps> = ({ language }) => {
  const { media, settings, showToast } = useCms();
  const isAr = language === 'ar';

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const filteredMedia = media.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileUpload = async (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'application/pdf', 'image/x-icon'];
    if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
      showToast(isAr ? 'يرجى اختيار ملف صورة أو مستند صالح.' : 'Please select a valid image or file.', 'error');
      return;
    }

    const maxMB = settings?.uploadServer?.maxSizeMB || 20;
    if (file.size > maxMB * 1024 * 1024) {
      showToast(
        isAr ? `حجم الملف يجب أن لا يتجاوز ${maxMB}MB.` : `File size must not exceed ${maxMB}MB.`,
        'error'
      );
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (result.url) {
        await cmsService.saveMediaAsset({
          name: result.fileName || file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
          url: result.url,
          size: file.size,
          type: file.type,
          createdAt: new Date().toISOString(),
        });
        showToast(
          isAr
            ? result.source === 'remote-server'
              ? 'تم رفع الملف بنجاح إلى خادم الرفع (store.hea-eg.com)!'
              : 'تم حفظ الملف بنجاح محلياً!'
            : 'File uploaded successfully!',
          'success'
        );
      }
    } catch {
      showToast(isAr ? 'فشل رفع الصورة' : 'Failed to upload', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    showToast(isAr ? 'تم نسخ رابط الصورة إلى الحافظة' : 'Image URL copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await cmsService.deleteMediaAsset(deleteTarget.id);
      showToast(isAr ? 'تم حذف الصورة' : 'Image deleted', 'success');
      setDeleteTarget(null);
    } catch {
      showToast(isAr ? 'فشل حذف الصورة' : 'Failed to delete image', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-arabic">
            {isAr ? 'مكتبة الوسائط والصور السحابية' : 'Media Library & Assets'}
          </h1>
          <p className="text-xs text-[#9297A3] mt-1">
            {isAr
              ? `إجمالي الملفات: ${media.length} ملف | رفع مباشر ونسخ للروابط.`
              : `Total files: ${media.length} assets | Direct upload & link copying.`}
          </p>
        </div>
      </div>

      {/* Upload Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
          }
        }}
        className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center space-y-3 transition-colors ${
          dragActive
            ? 'border-indigo-500 bg-indigo-500/10'
            : 'border-white/10 hover:border-white/20 bg-[#111318]'
        }`}
      >
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
          <Upload className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-white">
            {isAr ? 'اسحب وأفلت ملف الصورة أو المستند هنا' : 'Drag & drop image or document here'}
          </p>
          <p className="text-[11px] text-[#9297A3] mt-1">
            {isAr
              ? `يتم الرفع المباشر إلى: store.hea-eg.com/upload/upload.php (حتى ${settings?.uploadServer?.maxSizeMB || 20}MB)`
              : `Direct upload to: store.hea-eg.com/upload/upload.php (up to ${settings?.uploadServer?.maxSizeMB || 20}MB)`}
          </p>
        </div>

        <label className="inline-block px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md shadow-indigo-900/30">
          <span>{isUploading ? (isAr ? 'جاري الرفع إلى السيرفر...' : 'Uploading to Server...') : isAr ? 'استعراض من الجهاز ورفع' : 'Browse Computer & Upload'}</span>
          <input
            type="file"
            accept="image/*,.pdf,.zip"
            className="hidden"
            disabled={isUploading}
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />
        </label>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isAr ? 'ابحث عن صورة باسمها...' : 'Search media by file name...'}
          className="w-full ps-9 pe-4 py-2.5 rounded-xl bg-[#111318] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Media Grid */}
      {filteredMedia.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-[#111318] border border-white/5 space-y-2 text-[#9297A3]">
          <ImageIcon className="w-10 h-10 mx-auto opacity-30" />
          <p className="text-xs">
            {isAr ? 'لا توجد صور في المكتبة حالياً.' : 'No media assets found.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredMedia.map((asset) => (
            <div
              key={asset.id}
              className="rounded-2xl bg-[#111318] border border-white/5 overflow-hidden flex flex-col justify-between group hover:border-indigo-500/30 transition-all shadow-lg"
            >
              <div
                className="aspect-video bg-[#08090B] overflow-hidden relative cursor-pointer flex items-center justify-center p-1.5"
                onClick={() => setPreviewAsset(asset)}
              >
                <img
                  src={asset.url}
                  alt={asset.name}
                  className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <span className="p-2 rounded-xl bg-black/60 text-white">
                    <Eye className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div className="p-3 space-y-2">
                <div className="text-[11px] font-mono text-zinc-300 truncate" title={asset.name}>
                  {asset.name}
                </div>

                <div className="flex items-center justify-between gap-1 pt-2 border-t border-white/5">
                  <button
                    onClick={() => handleCopy(asset.url, asset.id)}
                    className="p-1.5 rounded-lg bg-[#08090B] border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                    title={isAr ? 'نسخ الرابط' : 'Copy URL'}
                  >
                    {copiedId === asset.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() => setDeleteTarget(asset)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-colors"
                    title={isAr ? 'حذف' : 'Delete'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Lightbox Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative max-w-4xl max-h-[90vh] bg-[#111318] border border-white/10 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-300 truncate">{previewAsset.name}</span>
              <button
                onClick={() => setPreviewAsset(null)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-hidden rounded-2xl bg-[#08090B] flex items-center justify-center p-2">
              <img
                src={previewAsset.url}
                alt={previewAsset.name}
                className="max-h-[70vh] object-contain rounded-xl"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] text-zinc-500 font-mono">
                {Math.round((previewAsset.size || 0) / 1024)} KB
              </span>
              <button
                onClick={() => handleCopy(previewAsset.url, previewAsset.id)}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{isAr ? 'نسخ الرابط' : 'Copy URL'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={isAr ? 'حذف الصورة' : 'Delete Image'}
        message={
          isAr
            ? `هل أنت متأكد من رغبتك في حذف صورة "${deleteTarget?.name}"؟`
            : `Are you sure you want to delete "${deleteTarget?.name}"?`
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        language={language}
      />
    </div>
  );
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Check,
  Search,
  Link2,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { cmsService } from '../../services/cmsService';
import { uploadFileToPhpHost } from '../../services/uploaderService';
import { Language } from '../../types';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (url: string) => void;
  title?: string;
  language?: Language;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  title,
  language = 'ar',
}) => {
  const { media, settings, showToast } = useCms();
  const [activeTab, setActiveTab] = useState<'library' | 'upload' | 'url'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const isAr = language === 'ar';

  if (!isOpen) return null;

  const filteredMedia = media.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileUpload = async (file: File) => {
    // Validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'application/pdf'];
    if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
      showToast(
        isAr ? 'يرجى اختيار ملف صورة صالح (JPEG, PNG, WEBP, SVG).' : 'Please select a valid image file.',
        'error'
      );
      return;
    }

    const maxMB = settings?.uploadServer?.maxSizeMB || 20;
    if (file.size > maxMB * 1024 * 1024) {
      showToast(
        isAr ? `حجم الملف يجب أن لا يتجاوز ${maxMB} ميغابايت.` : `File size must not exceed ${maxMB}MB.`,
        'error'
      );
      return;
    }

    setIsUploading(true);

    try {
      const result = await uploadFileToPhpHost(file, settings?.uploadServer);
      if (result.url) {
        await cmsService.saveMediaAsset({
          name: file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
          url: result.url,
          size: file.size,
          type: file.type,
          createdAt: new Date().toISOString(),
        });
        showToast(
          isAr
            ? result.source === 'remote-server'
              ? 'تم رفع الصورة بنجاح إلى السيرفر (store.hea-eg.com)!'
              : 'تم حفظ الصورة بنجاح!'
            : 'Image uploaded successfully!',
          'success'
        );
        onSelectImage(result.url);
        onClose();
      }
    } catch (err) {
      showToast(isAr ? 'فشل رفع الصورة.' : 'Failed to upload image.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCustomUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    onSelectImage(customUrl.trim());
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-2xl max-h-[85vh] bg-[#111318] border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold text-white font-arabic">
                {title || (isAr ? 'مكتبة واختيار الوسائط' : 'Media Library & Picker')}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 px-5 sm:px-6 pt-3 border-b border-white/5 bg-[#08090B]">
            <button
              onClick={() => setActiveTab('library')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'library'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-[#9297A3] hover:text-white'
              }`}
            >
              {isAr ? 'المكتبة السحابية' : 'Media Assets'} ({media.length})
            </button>

            <button
              onClick={() => setActiveTab('upload')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'upload'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-[#9297A3] hover:text-white'
              }`}
            >
              {isAr ? 'رفع ملف جديد' : 'Upload Image'}
            </button>

            <button
              onClick={() => setActiveTab('url')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'url'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-[#9297A3] hover:text-white'
              }`}
            >
              {isAr ? 'رابط مباشر (URL)' : 'Direct URL'}
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {activeTab === 'library' && (
              <div className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isAr ? 'البحث باسم الصورة...' : 'Search media by name...'}
                    className="w-full ps-9 pe-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {filteredMedia.length === 0 ? (
                  <div className="py-12 text-center text-[#9297A3] space-y-3">
                    <ImageIcon className="w-10 h-10 mx-auto opacity-30" />
                    <p className="text-xs">
                      {isAr
                        ? 'لا توجد صور مخزنة بعد. يمكنك رفع صورة أو إدخال رابط مباشر.'
                        : 'No media uploaded yet. You can upload a new image or paste a URL.'}
                    </p>
                    <button
                      onClick={() => setActiveTab('upload')}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                    >
                      {isAr ? 'رفع صورة الآن' : 'Upload Image'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filteredMedia.map((asset) => (
                      <div
                        key={asset.id}
                        className="group relative rounded-2xl bg-[#08090B] border border-white/5 overflow-hidden aspect-video cursor-pointer hover:border-indigo-500/50 transition-all flex items-center justify-center p-1.5"
                        onClick={() => {
                          onSelectImage(asset.url);
                          onClose();
                        }}
                      >
                        <img
                          src={asset.url}
                          alt={asset.name}
                          className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                          <span className="self-end p-1 rounded-lg bg-indigo-600 text-white">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-[10px] text-white font-mono truncate">
                            {asset.name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'upload' && (
              <div className="space-y-4">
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
                  className={`border-2 border-dashed rounded-3xl p-8 text-center space-y-3 transition-colors ${
                    dragActive
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-white/10 hover:border-white/20 bg-[#08090B]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {isAr ? 'اسحب وأفلت ملف الصورة هنا' : 'Drag & drop image here'}
                    </p>
                    <p className="text-[11px] text-[#9297A3] mt-1">
                      {isAr ? 'يدعم PNG, JPG, WEBP, SVG حتى 5MB' : 'Supports PNG, JPG, WEBP, SVG up to 5MB'}
                    </p>
                  </div>

                  <label className="inline-block px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md shadow-indigo-900/30">
                    <span>{isUploading ? (isAr ? 'جاري الرفع...' : 'Uploading...') : isAr ? 'استعراض من الجهاز' : 'Browse Computer'}</span>
                    <input
                      type="file"
                      accept="image/*"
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
              </div>
            )}

            {activeTab === 'url' && (
              <form onSubmit={handleCustomUrlSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    {isAr ? 'أدخل رابط الصورة المباشر' : 'Direct Image URL'}
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
                    <input
                      type="url"
                      required
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      placeholder="https://example.com/image.webp"
                      className="w-full ps-9 pe-4 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {customUrl && (
                  <div className="rounded-2xl bg-[#08090B] border border-white/5 p-2 aspect-video max-h-40 overflow-hidden flex items-center justify-center">
                    <img
                      src={customUrl}
                      alt="Preview"
                      className="max-h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-md shadow-indigo-900/30"
                  >
                    {isAr ? 'استخدام هذا الرابط' : 'Use This Image'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

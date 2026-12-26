import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Check,
  Search,
  Link2,
  Loader2,
  Images,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { cmsService } from '../../services/cmsService';
import { uploadFileToPhpHost } from '../../services/uploaderService';
import { Language } from '../../types';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (url: string) => void;
  onSelectMultiple?: (urls: string[]) => void;
  multiple?: boolean;
  selectedUrls?: string[];
  title?: string;
  language?: Language;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  onSelectMultiple,
  multiple = false,
  selectedUrls = [],
  title,
  language = 'ar',
}) => {
  const { media, settings, showToast } = useCms();
  const [activeTab, setActiveTab] = useState<'library' | 'upload' | 'url'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [pickedUrls, setPickedUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const isAr = language === 'ar';

  useEffect(() => {
    if (isOpen) {
      setPickedUrls([]);
      setCustomUrl('');
      setUploadProgress(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredMedia = media.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const togglePickedUrl = (url: string) => {
    setPickedUrls((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]
    );
  };

  const handleConfirmMultiple = () => {
    if (pickedUrls.length === 0) return;
    if (onSelectMultiple) {
      onSelectMultiple(pickedUrls);
    } else {
      pickedUrls.forEach((url) => onSelectImage(url));
    }
    onClose();
  };

  const handleFilesUpload = async (fileList: File[]) => {
    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml',
      'image/gif',
      'application/pdf',
    ];
    const maxMB = settings?.uploadServer?.maxSizeMB || 20;

    const filesToProcess = (multiple ? fileList : fileList.slice(0, 1)).filter((file) => {
      if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
        showToast(
          isAr ? `تم تجاهل ${file.name}: ليس ملف صورة صالح.` : `Skipped ${file.name}: invalid image file.`,
          'error'
        );
        return false;
      }
      if (file.size > maxMB * 1024 * 1024) {
        showToast(
          isAr
            ? `تم تجاهل ${file.name}: يتجاوز الحد الأقصى ${maxMB}MB.`
            : `Skipped ${file.name}: exceeds ${maxMB}MB.`,
          'error'
        );
        return false;
      }
      return true;
    });

    if (filesToProcess.length === 0) return;

    setIsUploading(true);
    setUploadProgress({ current: 0, total: filesToProcess.length });

    const uploadedUrls: string[] = [];
    try {
      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        setUploadProgress({ current: i + 1, total: filesToProcess.length });
        const result = await uploadFileToPhpHost(file, settings?.uploadServer);
        if (result.url) {
          uploadedUrls.push(result.url);
          await cmsService.saveMediaAsset({
            name: file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
            url: result.url,
            size: file.size,
            type: file.type,
            createdAt: new Date().toISOString(),
          });
        }
      }

      if (uploadedUrls.length > 0) {
        showToast(
          isAr
            ? uploadedUrls.length === 1
              ? 'تم رفع الصورة بنجاح!'
              : `تم رفع ${uploadedUrls.length} صور بنجاح!`
            : `Uploaded ${uploadedUrls.length} image(s) successfully!`,
          'success'
        );

        if (multiple && onSelectMultiple) {
          onSelectMultiple(uploadedUrls);
        } else {
          uploadedUrls.forEach((url) => onSelectImage(url));
        }
        onClose();
      }
    } catch {
      showToast(isAr ? 'فشل رفع بعض الصور.' : 'Failed to upload image(s).', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const handleCustomUrlSubmit = () => {
    const raw = customUrl.trim();
    if (!raw) return;

    if (multiple) {
      const urls = Array.from(
        new Set(
          raw
            .split(/[\n,]+/)
            .map((line) => line.trim())
            .filter((line) => /^https?:\/\//i.test(line))
        )
      );
      if (urls.length === 0) {
        showToast(
          isAr ? 'يرجى إدخال رابط صورة صالح يبدأ بـ http أو https' : 'Please enter valid http(s) image URLs',
          'error'
        );
        return;
      }
      if (onSelectMultiple) {
        onSelectMultiple(urls);
      } else {
        urls.forEach((url) => onSelectImage(url));
      }
      onClose();
    } else {
      onSelectImage(raw);
      onClose();
    }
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
              {multiple ? (
                <Images className="w-5 h-5 text-emerald-400" />
              ) : (
                <ImageIcon className="w-5 h-5 text-indigo-400" />
              )}
              <div>
                <h3 className="text-base font-bold text-white font-arabic">
                  {title ||
                    (multiple
                      ? isAr
                        ? 'اختيار صور متعددة للمشروع'
                        : 'Select Multiple Project Images'
                      : isAr
                      ? 'مكتبة واختيار الوسائط'
                      : 'Media Library & Picker')}
                </h3>
                {multiple && (
                  <p className="text-[11px] text-emerald-300/80">
                    {isAr
                      ? 'يمكنك تحديد أكثر من صورة دفعة واحدة أو رفع عدة صور معاً'
                      : 'Click multiple images to select them at once, or upload a batch'}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 px-5 sm:px-6 pt-3 border-b border-white/5 bg-[#08090B]">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'library'
                  ? 'border-emerald-400 text-emerald-400'
                  : 'border-transparent text-[#9297A3] hover:text-white'
              }`}
            >
              {isAr ? 'المكتبة السحابية' : 'Media Assets'} ({media.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'upload'
                  ? 'border-emerald-400 text-emerald-400'
                  : 'border-transparent text-[#9297A3] hover:text-white'
              }`}
            >
              {multiple
                ? isAr
                  ? 'رفع صور متعددة'
                  : 'Upload Multiple'
                : isAr
                ? 'رفع ملف جديد'
                : 'Upload Image'}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'url'
                  ? 'border-emerald-400 text-emerald-400'
                  : 'border-transparent text-[#9297A3] hover:text-white'
              }`}
            >
              {multiple
                ? isAr
                  ? 'روابط مباشرة (URLs)'
                  : 'Direct URLs'
                : isAr
                ? 'رابط مباشر (URL)'
                : 'Direct URL'}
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
                    className="w-full ps-9 pe-4 py-2 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {filteredMedia.length === 0 ? (
                  <div className="py-12 text-center text-[#9297A3] space-y-3">
                    <ImageIcon className="w-10 h-10 mx-auto opacity-30" />
                    <p className="text-xs">
                      {isAr
                        ? 'لا توجد صور مخزنة بعد. يمكنك رفع صورة أو إدخال رابط مباشر.'
                        : 'No media uploaded yet. You can upload new images or paste URLs.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('upload')}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                    >
                      {isAr ? 'رفع صور الآن' : 'Upload Images'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filteredMedia.map((asset) => {
                      const pickIndex = pickedUrls.indexOf(asset.url);
                      const isPicked = pickIndex !== -1;
                      const isAlreadyAdded = selectedUrls.includes(asset.url);

                      return (
                        <div
                          key={asset.id}
                          className={`group relative rounded-2xl bg-[#08090B] border overflow-hidden aspect-video cursor-pointer transition-all flex items-center justify-center p-1.5 ${
                            isPicked
                              ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                              : isAlreadyAdded
                              ? 'border-indigo-400/50'
                              : 'border-white/5 hover:border-emerald-400/50'
                          }`}
                          onClick={() => {
                            if (multiple) {
                              togglePickedUrl(asset.url);
                            } else {
                              onSelectImage(asset.url);
                              onClose();
                            }
                          }}
                        >
                          <img
                            src={asset.url}
                            alt={asset.name}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                            loading="lazy"
                          />

                          {isAlreadyAdded && !isPicked && (
                            <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-indigo-600/90 text-[10px] font-semibold text-white">
                              {isAr ? 'مضافة' : 'Added'}
                            </span>
                          )}

                          {isPicked && (
                            <span className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold flex items-center justify-center shadow-lg">
                              {pickIndex + 1}
                            </span>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2 pointer-events-none">
                            <span className="text-[10px] text-white font-mono truncate">
                              {asset.name}
                            </span>
                          </div>
                        </div>
                      );
                    })}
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
                    const files: File[] = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
                    if (files.length > 0) {
                      handleFilesUpload(files);
                    }
                  }}
                  className={`border-2 border-dashed rounded-3xl p-8 text-center space-y-3 transition-colors ${
                    dragActive
                      ? 'border-emerald-400 bg-emerald-500/10'
                      : 'border-white/10 hover:border-white/20 bg-[#08090B]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
                    {isUploading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <Upload className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {multiple
                        ? isAr
                          ? 'اسحب وأفلت عدة صور هنا دفعة واحدة'
                          : 'Drag & drop multiple images here'
                        : isAr
                        ? 'اسحب وأفلت ملف الصورة هنا'
                        : 'Drag & drop image here'}
                    </p>
                    <p className="text-[11px] text-[#9297A3] mt-1">
                      {uploadProgress
                        ? isAr
                          ? `جاري رفع الصورة ${uploadProgress.current} من ${uploadProgress.total}...`
                          : `Uploading image ${uploadProgress.current} of ${uploadProgress.total}...`
                        : isAr
                        ? 'يدعم PNG, JPG, WEBP, SVG'
                        : 'Supports PNG, JPG, WEBP, SVG'}
                    </p>
                  </div>

                  <label className="inline-block px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md">
                    <span>
                      {isUploading
                        ? isAr
                          ? 'جاري الرفع...'
                          : 'Uploading...'
                        : multiple
                        ? isAr
                          ? 'اختيار صور من الجهاز'
                          : 'Browse Multiple Images'
                        : isAr
                        ? 'استعراض من الجهاز'
                        : 'Browse Computer'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple={multiple}
                      className="hidden"
                      disabled={isUploading}
                      onChange={(e) => {
                        const files: File[] = e.target.files ? Array.from(e.target.files) : [];
                        if (files.length > 0) {
                          handleFilesUpload(files);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'url' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    {multiple
                      ? isAr
                        ? 'أدخل رابط صورة أو عدة روابط (كل رابط في سطر منفصل)'
                        : 'Enter one or multiple image URLs (one per line)'
                      : isAr
                      ? 'أدخل رابط الصورة المباشر'
                      : 'Direct Image URL'}
                  </label>
                  <div className="relative">
                    {multiple ? (
                      <textarea
                        rows={4}
                        dir="ltr"
                        value={customUrl}
                        onChange={(e) => setCustomUrl(e.target.value)}
                        placeholder={'https://example.com/screen-1.webp\nhttps://example.com/screen-2.webp'}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    ) : (
                      <>
                        <Link2 className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#9297A3]" />
                        <input
                          type="url"
                          dir="ltr"
                          value={customUrl}
                          onChange={(e) => setCustomUrl(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCustomUrlSubmit();
                            }
                          }}
                          placeholder="https://example.com/image.webp"
                          className="w-full ps-9 pe-4 py-2.5 rounded-xl bg-[#08090B] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                        />
                      </>
                    )}
                  </div>
                </div>

                {!multiple && customUrl && (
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
                    type="button"
                    onClick={handleCustomUrlSubmit}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-md"
                  >
                    {multiple
                      ? isAr
                        ? 'إضافة الروابط للمعرض'
                        : 'Add URLs to Gallery'
                      : isAr
                      ? 'استخدام هذا الرابط'
                      : 'Use This Image'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Multi-select Footer Bar */}
          {multiple && activeTab === 'library' && (
            <div className="px-5 sm:px-6 py-3.5 border-t border-white/10 bg-[#08090B] flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-300">
                {pickedUrls.length > 0
                  ? isAr
                    ? `تم تحديد ${pickedUrls.length} صورة`
                    : `${pickedUrls.length} image(s) selected`
                  : isAr
                  ? 'انقر على الصور التي تريد إضافتها'
                  : 'Click images to select them'}
              </span>
              <div className="flex items-center gap-2">
                {pickedUrls.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPickedUrls([])}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold transition-colors"
                  >
                    {isAr ? 'مسح' : 'Clear'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={pickedUrls.length === 0}
                  onClick={handleConfirmMultiple}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {isAr
                      ? `إضافة الصور المحددة (${pickedUrls.length})`
                      : `Add Selected (${pickedUrls.length})`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

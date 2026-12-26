import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { Language } from '../types';

interface ImageGalleryCarouselProps {
  images: string[];
  alt: string;
  language: Language;
  protectedImage?: boolean;
  maxHeightClass?: string;
  topRightOverlay?: React.ReactNode;
  className?: string;
}

export const ImageGalleryCarousel: React.FC<ImageGalleryCarouselProps> = ({
  images,
  alt,
  language,
  protectedImage = false,
  maxHeightClass = 'max-h-[420px] sm:max-h-[460px]',
  topRightOverlay,
  className = '',
}) => {
  const isAr = language === 'ar';
  const cleanImages = React.useMemo(() => {
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const raw of images) {
      const url = (raw || '').trim();
      if (url && !seen.has(url)) {
        seen.add(url);
        unique.push(url);
      }
    }
    return unique;
  }, [images]);

  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [cleanImages.join('|')]);

  const total = cleanImages.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;

  const goPrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  useEffect(() => {
    if (total <= 1) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (isAr) goPrev();
        else goNext();
      } else if (e.key === 'ArrowLeft') {
        if (isAr) goNext();
        else goPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [total, isAr]);

  if (total === 0) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) {
      if (isAr) goNext();
      else goPrev();
    } else {
      if (isAr) goPrev();
      else goNext();
    }
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Main Full-Image Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full bg-slate-100 dark:bg-[#08090B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden flex items-center justify-center p-2.5 sm:p-3 select-none"
      >
        <img
          key={cleanImages[safeIndex]}
          src={cleanImages[safeIndex]}
          alt={`${alt} - ${safeIndex + 1}`}
          className={`w-full ${maxHeightClass} h-auto object-contain rounded-xl transition-opacity duration-200 ${
            protectedImage ? 'protected-image select-none' : ''
          }`}
          loading="lazy"
          referrerPolicy="no-referrer"
          draggable={false}
          onContextMenu={protectedImage ? (e) => e.preventDefault() : undefined}
        />

        {/* Optional Top-End Overlay (e.g. Close Button) */}
        {topRightOverlay && (
          <div className="absolute top-3 end-3 z-20">{topRightOverlay}</div>
        )}

        {/* Image Counter Badge */}
        {total > 1 && (
          <div className="absolute top-3 start-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 dark:bg-black/75 backdrop-blur-md text-white text-[11px] font-bold border border-white/15">
            <Images className="w-3.5 h-3.5 text-indigo-300" />
            <span dir="ltr">
              {safeIndex + 1} / {total}
            </span>
          </div>
        )}

        {/* Prev / Next Navigation Buttons */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={isAr ? 'الصورة السابقة' : 'Previous image'}
              className="absolute start-2.5 sm:start-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/75 hover:bg-slate-900/95 text-white border border-white/15 backdrop-blur-md flex items-center justify-center shadow-lg transition-all cursor-pointer"
            >
              {isAr ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label={isAr ? 'الصورة التالية' : 'Next image'}
              className="absolute end-2.5 sm:end-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/75 hover:bg-slate-900/95 text-white border border-white/15 backdrop-blur-md flex items-center justify-center shadow-lg transition-all cursor-pointer"
            >
              {isAr ? (
                <ChevronLeft className="w-5 h-5" />
              ) : (
                <ChevronRight className="w-5 h-5" />
              )}
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {total > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {cleanImages.map((imgUrl, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`${isAr ? 'صورة' : 'Image'} ${idx + 1}`}
                className={`relative w-16 h-12 sm:w-20 sm:h-14 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-[#08090B] flex items-center justify-center p-1 border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/30 opacity-100'
                    : 'border-slate-200 dark:border-white/10 opacity-65 hover:opacity-100 hover:border-slate-400 dark:hover:border-white/30'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${alt} thumbnail ${idx + 1}`}
                  className="w-full h-full object-contain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  draggable={false}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

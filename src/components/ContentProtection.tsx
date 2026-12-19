import React, { useEffect, useRef } from 'react';
import { ShieldCheck, ShieldAlert, Lock } from 'lucide-react';
import { ContentProtectionConfig, Language } from '../types';

interface ContentProtectionProps {
  config?: ContentProtectionConfig;
  isAdmin?: boolean;
  language: Language;
  onShowToast: (message: string, type: 'info' | 'warning' | 'error' | 'success', title?: string) => void;
}

export const ContentProtection: React.FC<ContentProtectionProps> = ({
  config,
  isAdmin = false,
  language,
  onShowToast,
}) => {
  const isAr = language === 'ar';
  const isEnabled = config?.enabled !== false;
  const allowAdminBypass = config?.allowAdminBypass !== false;
  const shouldBypass = isAdmin && allowAdminBypass;

  const lastToastTimeRef = useRef<number>(0);

  const triggerWarning = (reasonKey: 'right_click' | 'save_image' | 'dev_tools' | 'copy') => {
    if (!config?.customWarningToast) return;
    const now = Date.now();
    // Throttle toasts so they don't spam the user
    if (now - lastToastTimeRef.current < 2500) return;
    lastToastTimeRef.current = now;

    let msg = '';
    if (config?.warningToastMessage) {
      msg = isAr ? config.warningToastMessage.ar : config.warningToastMessage.en;
    }

    if (!msg) {
      switch (reasonKey) {
        case 'right_click':
          msg = isAr
            ? '🛡️ تم قفل القائمة السريعة لحماية حقوق النشر والصور الخاصة بمحمد جمعة'
            : '🛡️ Right-click is disabled to protect copyrighted images and creative assets.';
          break;
        case 'copy':
          msg = isAr
            ? '🛡️ المحتوى النصي والتصميم محمي بموجب حقوق الملكية الفكرية'
            : '🛡️ Content & design assets are protected by intellectual property laws.';
          break;
        case 'dev_tools':
          msg = isAr
            ? '🛡️ أدوات المطورين محجوبة لمنع نسخ الشيفرة البرمجية'
            : '🛡️ Developer shortcuts are restricted to prevent source code duplication.';
          break;
        default:
          msg = isAr
            ? '🛡️ المحتوى والصور محمية بحقوق الملكية الفكرية لمحمد جمعة'
            : '🛡️ All media and intellectual content are copyright protected.';
      }
    }

    onShowToast(msg, 'warning', isAr ? '🛡️ حماية المحتوى والوسائط' : '🛡️ Content Security Active');
  };

  useEffect(() => {
    if (!isEnabled || shouldBypass) {
      document.body.classList.remove('protection-active', 'protection-no-print', 'select-none');
      return;
    }

    // Add CSS body class for protection
    document.body.classList.add('protection-active');

    if (config?.disablePrint) {
      document.body.classList.add('protection-no-print');
    } else {
      document.body.classList.remove('protection-no-print');
    }

    if (config?.disableTextSelection) {
      document.body.classList.add('select-none');
    } else {
      document.body.classList.remove('select-none');
    }

    // 1. Right Click Protection Handler
    const handleContextMenu = (e: MouseEvent) => {
      if (!config?.disableRightClick) return;

      // Allow right-click on input, textarea or editable elements so users can paste/edit forms
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable ||
        target.closest('input') ||
        target.closest('textarea')
      ) {
        return;
      }

      e.preventDefault();
      triggerWarning('right_click');
    };

    // 2. Drag & Drop Protection Handler (Prevents dragging images to desktop or search bar)
    const handleDragStart = (e: DragEvent) => {
      if (!config?.disableDragDrop) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG' || target.closest('img') || target.tagName === 'VIDEO') {
        e.preventDefault();
      }
    };

    // 3. Keyboard Shortcuts Blocker (F12, Ctrl+U, Ctrl+S, Ctrl+P, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C)
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;

      // Disable DevTools shortcuts
      if (config?.disableDevToolsShortcuts) {
        // F12
        if (e.key === 'F12' || e.keyCode === 123) {
          e.preventDefault();
          triggerWarning('dev_tools');
          return;
        }

        // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C
        if (isCtrl && e.shiftKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) {
          e.preventDefault();
          triggerWarning('dev_tools');
          return;
        }

        // Ctrl+U (View Source)
        if (isCtrl && ['u', 'U'].includes(e.key)) {
          e.preventDefault();
          triggerWarning('dev_tools');
          return;
        }
      }

      // Disable Save Webpage (Ctrl+S)
      if (config?.disableImageSaving && isCtrl && ['s', 'S'].includes(e.key)) {
        e.preventDefault();
        triggerWarning('save_image');
        return;
      }

      // Disable Print (Ctrl+P)
      if (config?.disablePrint && isCtrl && ['p', 'P'].includes(e.key)) {
        e.preventDefault();
        triggerWarning('save_image');
        return;
      }
    };

    // 4. Attach Listeners
    window.addEventListener('contextmenu', handleContextMenu, { capture: true });
    window.addEventListener('dragstart', handleDragStart, { capture: true });
    window.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
      window.removeEventListener('dragstart', handleDragStart, { capture: true });
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.body.classList.remove('protection-active', 'protection-no-print', 'select-none');
    };
  }, [isEnabled, shouldBypass, config, isAr]);

  // If Admin is logged in and bypassing, we can display a floating indicator if desired, or return null
  if (!isEnabled) return null;

  return null;
};

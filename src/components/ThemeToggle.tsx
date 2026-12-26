import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Language } from '../types';

interface ThemeToggleProps {
  language: Language;
  size?: 'sm' | 'md';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ language, size = 'md', className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border transition-all duration-300 flex items-center justify-center group shadow-xs active:scale-95 flex-shrink-0 cursor-pointer ${
        isDark
          ? 'bg-[#0A1E21]/90 border-emerald-400/25 text-amber-300 hover:bg-emerald-500/15 hover:border-emerald-400/50'
          : 'bg-slate-100/90 border-slate-200/80 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300'
      } ${className}`}
      title={
        language === 'ar'
          ? isDark
            ? 'التبديل إلى الوضع النهاري'
            : 'التبديل إلى الوضع الليلي'
          : isDark
          ? 'Switch to Light Mode'
          : 'Switch to Dark Mode'
      }
      aria-label="Toggle Theme Mode"
    >
      {isDark ? (
        <Sun className="w-4 h-4 transition-transform group-hover:rotate-45 duration-300" />
      ) : (
        <Moon className="w-4 h-4 transition-transform group-hover:-rotate-12 duration-300" />
      )}
    </button>
  );
};


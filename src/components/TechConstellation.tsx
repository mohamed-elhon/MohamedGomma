import React, { useState } from 'react';
import { motion } from 'motion/react';
import { techStackData } from '../data/techStack';
import { translations } from '../data/translations';
import { Language } from '../types';
import {
  Code2,
  FileCode2,
  Server,
  Database,
  Flame,
  GitBranch,
  Shield,
  HardDrive,
  Sparkles,
  Palette,
  Cpu,
} from 'lucide-react';

interface TechConstellationProps {
  language: Language;
}

const iconMap: Record<string, any> = {
  FileCode2,
  Code2,
  Server,
  Database,
  Flame,
  GitBranch,
  Shield,
  HardDrive,
  Sparkles,
  Palette,
};

export const TechConstellation: React.FC<TechConstellationProps> = ({ language }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const t = translations[language];

  const categories = [
    { id: 'all', label: language === 'ar' ? 'جميع التقنيات' : 'All Ecosystem' },
    { id: 'frontend', label: t.tech.frontend },
    { id: 'backend', label: t.tech.backend },
    { id: 'devops', label: t.tech.devops },
    { id: 'design', label: t.tech.design },
    { id: 'ai', label: t.tech.ai },
  ];

  const filteredTech =
    selectedCategory === 'all'
      ? techStackData
      : techStackData.filter((item) => item.category === selectedCategory);

  return (
    <section id="tech" className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 relative">
      <div className="relative rounded-3xl emerald-glass-card p-6 sm:p-8 lg:p-10 overflow-hidden">
        {/* Specular emerald top border glow */}
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
        <div className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[500px] h-40 bg-emerald-500/12 blur-[90px] rounded-full" />

        {/* Centered Section Header */}
        <div className="relative z-10 text-center max-w-2xl mx-auto mb-7 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <Cpu className="w-3.5 h-3.5" />
            <span>{t.tech.sectionLabel}</span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-arabic text-balance">
            {t.tech.title}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/65 leading-relaxed">
            {t.tech.subtitle}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="relative z-10 flex items-center justify-center gap-1.5 flex-wrap mb-7">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#041312] font-extrabold shadow-[0_0_20px_-4px_rgba(16,185,129,0.55)] keep-obsidian'
                    : 'bg-slate-100/90 dark:bg-[#051214]/90 text-slate-600 dark:text-emerald-100/70 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/45 font-semibold'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Tech Stack Interactive Grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {filteredTech.map((tech, idx) => {
            const Icon = iconMap[tech.icon] || Code2;
            return (
              <motion.div
                key={tech.name}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, delay: idx * 0.025 }}
                className="p-4 rounded-2xl bg-white/80 dark:bg-[#051214]/85 border border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/55 flex flex-col justify-between glass-card-hover group relative overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110 border border-white/10"
                    style={{ backgroundColor: `${tech.color}18`, color: tech.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <span className="text-[10px] font-semibold text-slate-500 dark:text-emerald-200/60 truncate">
                    {tech.categoryLabel[language]}
                  </span>
                </div>

                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                    {tech.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-emerald-100/60 mt-1 line-clamp-2 leading-relaxed">
                    {tech.experience}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

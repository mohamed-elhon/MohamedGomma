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
  Terminal,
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

  const filteredTech = selectedCategory === 'all'
    ? techStackData
    : techStackData.filter((item) => item.category === selectedCategory);

  return (
    <section id="tech" className="py-14 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 relative">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>{t.tech.sectionLabel}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white font-arabic">
            {t.tech.title}
          </h2>

          <p className="text-xs sm:text-sm text-[#9297A3] mt-2 leading-relaxed">
            {t.tech.subtitle}
          </p>
        </div>

        {/* Category switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-950/40'
                    : 'bg-[#111318] text-[#9297A3] hover:text-white border border-white/5'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tech Stack Interactive Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {filteredTech.map((tech, idx) => {
          const Icon = iconMap[tech.icon] || Code2;
          return (
            <motion.div
              key={tech.name}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
              className="p-4 rounded-2xl bg-[#111318] border border-white/5 hover:border-emerald-500/30 flex flex-col justify-between glass-card-hover group relative overflow-hidden"
            >
              {/* Subtle top indicator bar */}
              <div
                className="absolute top-0 inset-x-0 h-0.5 opacity-40 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: tech.color }}
              />

              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${tech.color}15`, color: tech.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300">
                  {tech.categoryLabel[language]}
                </span>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-zinc-100 tracking-tight leading-snug group-hover:text-white">
                  {tech.name}
                </h3>
                <p className="text-[10px] text-[#9297A3] mt-1 line-clamp-2 leading-relaxed">
                  {tech.experience}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

    </section>
  );
};

import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { Layers, Sparkles, Clock, CheckCircle } from 'lucide-react';

interface QuickStatsProps {
  language: Language;
}

export const QuickStats: React.FC<QuickStatsProps> = ({ language }) => {
  const t = translations[language].stats;

  const stats = [
    {
      number: t.stat1.number,
      label: t.stat1.label,
      desc: t.stat1.desc,
      icon: Layers,
      color: 'from-emerald-500/10 to-emerald-500/0',
      border: 'border-white/5 hover:border-emerald-500/30',
      textAccent: 'text-emerald-400',
    },
    {
      number: t.stat2.number,
      label: t.stat2.label,
      desc: t.stat2.desc,
      icon: CheckCircle,
      color: 'from-cyan-500/10 to-cyan-500/0',
      border: 'border-white/5 hover:border-cyan-500/30',
      textAccent: 'text-cyan-400',
    },
    {
      number: t.stat3.number,
      label: t.stat3.label,
      desc: t.stat3.desc,
      icon: Sparkles,
      color: 'from-amber-500/10 to-amber-500/0',
      border: 'border-white/5 hover:border-amber-500/30',
      textAccent: 'text-amber-400',
    },
    {
      number: t.stat4.number,
      label: t.stat4.label,
      desc: t.stat4.desc,
      icon: Clock,
      color: 'from-teal-500/10 to-teal-500/0',
      border: 'border-white/5 hover:border-teal-500/30',
      textAccent: 'text-teal-400',
    },
  ];

  return (
    <section className="py-6 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-[#111318] bg-gradient-to-b ${item.color} border ${item.border} flex flex-col justify-between glass-card-hover group`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight ${item.textAccent}`}>
                  {item.number}
                </span>
                <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-[#9297A3] group-hover:text-white transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight leading-snug">
                  {item.label}
                </h3>
                <p className="text-[11px] text-[#9297A3] mt-1 leading-normal line-clamp-2">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

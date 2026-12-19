import React, { useState } from 'react';
import { motion } from 'motion/react';
import { approachSteps } from '../data/approach';
import { translations } from '../data/translations';
import { Language } from '../types';
import {
  Compass,
  Target,
  Layers,
  Terminal,
  CheckCircle2,
  Rocket,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

interface ApproachTimelineProps {
  language: Language;
}

const iconMap: Record<string, any> = {
  Compass,
  Target,
  Layers,
  Terminal,
  CheckCircle2,
  Rocket,
  ShieldCheck,
};

export const ApproachTimeline: React.FC<ApproachTimelineProps> = ({ language }) => {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const t = translations[language];
  const isRtl = language === 'ar';

  return (
    <section id="approach" className="py-14 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 relative">
      
      {/* Section Header */}
      <div className="text-start mb-8 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.approach.sectionLabel}</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white font-arabic">
          {t.approach.title}
        </h2>

        <p className="text-xs sm:text-sm text-[#9297A3] mt-2 max-w-2xl leading-relaxed">
          {t.approach.subtitle}
        </p>
      </div>

      {/* Horizontal Interactive Steps Ribbon (Mobile Scroll + Desktop Stepper) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
        {approachSteps.map((step, idx) => {
          const isActive = activeStepIndex === idx;
          const Icon = iconMap[step.icon] || Compass;

          return (
            <button
              key={step.step}
              onClick={() => setActiveStepIndex(idx)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl transition-all shrink-0 select-none ${
                isActive
                  ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950/40 border border-emerald-400/30'
                  : 'bg-[#111318] text-[#9297A3] hover:text-white border border-white/5'
              }`}
            >
              <span className={`font-mono text-xs ${isActive ? 'text-white font-extrabold' : 'text-emerald-400'}`}>
                {step.step}
              </span>
              <Icon className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold font-arabic whitespace-nowrap">
                {step.title[language]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Step Feature Box */}
      <motion.div
        key={activeStepIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="p-6 sm:p-8 rounded-[32px] bg-[#111318] border border-white/5 shadow-2xl relative overflow-hidden"
      >
        {/* Glow ambient background */}
        <div className="absolute top-0 end-0 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xl sm:text-2xl font-black text-emerald-400">
                {approachSteps[activeStepIndex].step}
              </span>
              <h3 className="text-lg sm:text-2xl font-bold text-white font-arabic">
                {approachSteps[activeStepIndex].title[language]}
              </h3>
            </div>

            <p className="text-xs sm:text-base text-zinc-300 leading-relaxed ps-1">
              {approachSteps[activeStepIndex].description[language]}
            </p>
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center gap-2 self-end md:self-center shrink-0">
            <button
              onClick={() => setActiveStepIndex((prev) => (prev > 0 ? prev - 1 : approachSteps.length - 1))}
              className="p-2.5 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
              aria-label="Previous step"
            >
              {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            </button>

            <span className="text-xs font-mono text-[#9297A3] px-2">
              {activeStepIndex + 1} / {approachSteps.length}
            </span>

            <button
              onClick={() => setActiveStepIndex((prev) => (prev < approachSteps.length - 1 ? prev + 1 : 0))}
              className="p-2.5 rounded-xl bg-[#08090B] border border-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
              aria-label="Next step"
            >
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.div>

    </section>
  );
};

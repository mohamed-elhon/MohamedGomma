import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Sparkles,
  Code2,
  Layers,
  Cpu,
  ShieldCheck,
  Globe,
  Video,
  Eye,
} from 'lucide-react';
import { Project, Language } from '../types';
import { translations } from '../data/translations';

interface CaseStudyModalProps {
  project: Project | null;
  onClose: () => void;
  language: Language;
  onContactClick: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  project,
  onClose,
  language,
  onContactClick,
}) => {
  const [activeStep, setActiveStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const t = translations[language];
  const isRtl = language === 'ar';

  if (!project) return null;

  const steps = [
    {
      id: 0,
      tab: t.caseStudy.tabChallenge,
      title: t.caseStudy.challengeTitle,
      content:
        project.caseStudy?.challenge?.[language] ||
        project.caseStudy?.challenge?.ar ||
        project.caseStudy?.challenge?.en ||
        project.shortDescription?.[language] ||
        '',
      icon: Layers,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-500/10 border border-rose-500/20',
    },
    {
      id: 1,
      tab: t.caseStudy.tabConcept,
      title: t.caseStudy.conceptTitle,
      content:
        project.caseStudy?.concept?.[language] ||
        project.caseStudy?.concept?.ar ||
        project.caseStudy?.concept?.en ||
        '',
      icon: Sparkles,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10 border border-amber-500/20',
    },
    {
      id: 2,
      tab: t.caseStudy.tabDesign,
      title: t.caseStudy.designTitle,
      content:
        project.caseStudy?.design?.[language] ||
        project.caseStudy?.design?.ar ||
        project.caseStudy?.design?.en ||
        '',
      icon: Cpu,
      color: 'text-sky-600 dark:text-sky-400',
      bg: 'bg-sky-500/10 border border-sky-500/20',
    },
    {
      id: 3,
      tab: t.caseStudy.tabDev,
      title: t.caseStudy.devTitle,
      content:
        project.caseStudy?.development?.[language] ||
        project.caseStudy?.development?.ar ||
        project.caseStudy?.development?.en ||
        '',
      icon: Code2,
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-500/10 border border-purple-500/20',
    },
    {
      id: 4,
      tab: t.caseStudy.tabResult,
      title: t.caseStudy.resultTitle,
      content:
        project.caseStudy?.result?.[language] ||
        project.caseStudy?.result?.ar ||
        project.caseStudy?.result?.en ||
        '',
      icon: ShieldCheck,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10 border border-emerald-500/20',
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 dark:bg-black/80 backdrop-blur-md">
        
        {/* Backdrop click dismiss */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0"
        />

        {/* Modal / Bottom Sheet Container */}
        <motion.div
          initial={{ y: '100%', opacity: 0.5 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="relative w-full max-w-3xl max-h-[90vh] sm:max-h-[85vh] bg-white dark:bg-[#0E1015] border border-slate-200 dark:border-white/10 rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Mobile Handle Indicator */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-zinc-700 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

          {/* Modal Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-white/5">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20">
                {project.categoryLabel?.[language] || project.categoryLabel?.ar || project.categoryLabel?.en || ''}
              </span>
              <span className="text-xs text-slate-500 dark:text-[#9297A3] font-mono">
                {project.year} • {project.status?.[language] || project.status?.ar || project.status?.en || ''}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
              aria-label={t.work.closeModal}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
            
            {/* Project Hero preview */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug font-arabic">
                {project.title?.[language] || project.title?.ar || project.title?.en || ''}
              </h2>

              <p className="text-sm text-slate-600 dark:text-[#9297A3] leading-relaxed">
                {project.shortDescription?.[language] || project.shortDescription?.ar || project.shortDescription?.en || ''}
              </p>

              {/* Live Links & External Badges */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {project.demoUrl && project.demoUrl !== '#' && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-900/30 keep-white"
                  >
                    <Globe className="w-3.5 h-3.5 text-white" />
                    <span className="text-white">{language === 'ar' ? 'معاينة الموقع الحي' : 'Live Website'}</span>
                    <ExternalLink className="w-3 h-3 text-white" />
                  </a>
                )}

                {project.behanceUrl && (
                  <a
                    href={project.behanceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-600/20 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white border border-blue-200 dark:border-blue-500/30 text-xs font-bold transition-all"
                  >
                    <span>{language === 'ar' ? 'مشاهدة على Behance' : 'View on Behance'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {project.videoUrl && (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-50 dark:bg-red-600/20 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-200 dark:border-red-500/30 text-xs font-bold transition-all"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'مشاهدة الفيديو' : 'Watch Video'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {project.metrics && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{project.metrics[language]}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Project Image Banner */}
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-100 dark:bg-[#08090B] border border-slate-200 dark:border-white/10">
              <img
                src={project.image}
                alt={project.title[language]}
                className="w-full h-full object-cover protected-image select-none"
                loading="lazy"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 dark:from-[#0E1015] via-transparent to-transparent opacity-80 pointer-events-none" />
            </div>

            {/* Editorial 5-Step Case Study Navigator */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {steps.map((step) => {
                  const isActive = activeStep === step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => setActiveStep(step.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-500/25 keep-white'
                          : 'bg-slate-100 dark:bg-[#111318] text-slate-600 dark:text-[#9297A3] hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/5'
                      }`}
                    >
                      <span>{step.tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Step Panel */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#111318] border border-slate-200 dark:border-white/5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${steps[activeStep].bg} ${steps[activeStep].color}`}>
                      {React.createElement(steps[activeStep].icon, { className: 'w-4 h-4' })}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                      {steps[activeStep].title}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed ps-7">
                    {steps[activeStep].content}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Technologies Grid */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-slate-500 dark:text-[#9297A3]">
                {t.work.technologiesUsed}
              </div>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#111318] border border-slate-200 dark:border-white/5 text-[11px] font-mono text-slate-700 dark:text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Modal Footer with Actions */}
          <div className="px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-white/5 bg-slate-50/90 dark:bg-[#08090B]/80 flex items-center justify-between gap-3 safe-pb">
            <button
              onClick={() => {
                onClose();
                onContactClick();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-md shadow-indigo-900/30 transition-all keep-white cursor-pointer"
            >
              <span className="text-white">{t.caseStudy.requestSimilar}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4 text-white" /> : <ArrowRight className="w-4 h-4 text-white" />}
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#111318] border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-300 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              {t.work.closeModal}
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

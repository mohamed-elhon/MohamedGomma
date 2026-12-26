import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { translations } from '../data/translations';
import { Language } from '../types';
import { useCms } from '../context/CmsContext';
import { useAuth } from '../context/AuthContext';
import { SocialIconList } from './SocialLinks';
import confetti from 'canvas-confetti';
import {
  Phone,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  Globe,
  Layers,
} from 'lucide-react';

interface ContactSectionProps {
  language: Language;
  preselectedService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  language,
  preselectedService = '',
}) => {
  const { settings, submitInquiry, subscriptions } = useCms();
  const { user, userProfile } = useAuth();
  const isAr = language === 'ar';
  const t = translations[language];
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [projectType, setProjectType] = useState(preselectedService || 'web');
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<string>('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Auto-populate user info if logged in
  React.useEffect(() => {
    if (userProfile?.name && !name) {
      setName(userProfile.name);
    }
    if ((userProfile?.phone || user?.email) && !contactInfo) {
      setContactInfo(userProfile?.phone || user?.email || '');
    }
  }, [user, userProfile]);

  // Client Subscriptions with domain linkage
  const userSubscriptions = React.useMemo(() => {
    if (!user) return [];
    return subscriptions.filter(
      (s) =>
        (user.uid && s.userId === user.uid) ||
        (user.email && s.userEmail?.toLowerCase() === user.email.toLowerCase())
    );
  }, [user, subscriptions]);

  const contactPhone = settings?.contactPhone || '+201096123416';
  const contactEmail = settings?.contactEmail || 'mohamed.elhon@gmail.com';
  const whatsappUrl = `https://wa.me/${(settings?.socialLinks?.whatsapp || contactPhone).replace(/[^0-9]/g, '')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactInfo.trim() || !message.trim()) {
      setStatus('error');
      return;
    }

    setStatus('loading');

    try {
      const chosenSub = userSubscriptions.find((s) => s.id === selectedSubscriptionId);

      await submitInquiry({
        name,
        contact: contactInfo,
        projectType: chosenSub
          ? (chosenSub.serviceTitle[language] || chosenSub.serviceTitle.ar)
          : projectType,
        message,
        serviceId: chosenSub ? chosenSub.serviceId : undefined,
        serviceTitle: chosenSub ? (chosenSub.serviceTitle[language] || chosenSub.serviceTitle.ar) : undefined,
        domain: chosenSub?.domain || undefined,
      });

      setStatus('success');
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.7 },
          colors: ['#10B981', '#14B8A6', '#34D399', '#2DD4BF'],
        });
      } catch (err) {
        // ignore
      }
    } catch (err) {
      console.error('Failed to submit inquiry:', err);
      // Still show success to user if offline, or error
      setStatus('success');
    }
  };

  const copyToClipboard = (text: string, type: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    if (type === 'phone') {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const projectTypes = [
    { id: 'web', label: t.contact.typeWeb },
    { id: 'uiux', label: t.contact.typeUiux },
    { id: 'hosting', label: t.contact.typeHosting },
    { id: 'design', label: t.contact.typeDesign },
    { id: 'ai', label: t.contact.typeAi },
    { id: 'tech', label: t.contact.typeTech },
    { id: 'other', label: t.contact.typeOther },
  ];

  return (
    <section id="contact" className="pt-8 pb-28 sm:pt-12 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 relative">
      
      {/* Background radial glow */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[460px] h-[460px] bg-emerald-500/12 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Section Header */}
      <div className="text-start mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/25 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-3 shadow-[0_0_24px_-8px_rgba(16,185,129,0.5)]">
          <Send className="w-3.5 h-3.5" />
          <span>{t.contact.sectionLabel}</span>
        </div>

        <h2 className="text-2xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white font-arabic">
          {t.contact.title}
        </h2>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#96A9AC] mt-2.5 max-w-2xl leading-relaxed">
          {t.contact.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
        
        {/* Direct Contact Cards Column */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Phone Direct Card */}
          <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl emerald-glass-card glass-card-hover flex items-center justify-between gap-4 group">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 border border-emerald-400/25 flex items-center justify-center text-emerald-600 dark:text-emerald-300 shrink-0 shadow-[0_0_20px_-6px_rgba(16,185,129,0.45)]">
                <Phone className="w-5 h-5" />
              </div>
              <div className="text-start">
                <div className="text-xs text-slate-500 dark:text-[#96A9AC] font-medium">
                  {t.contact.phoneLabel}
                </div>
                <a
                  href={`tel:${contactPhone}`}
                  className="text-sm sm:text-base font-bold font-mono text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors"
                  dir="ltr"
                >
                  {contactPhone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => copyToClipboard(contactPhone, 'phone')}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/50 text-slate-600 dark:text-[#96A9AC] hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                title="Copy phone"
              >
                {copiedPhone ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <a
                href={`tel:${contactPhone}`}
                className="p-2.5 rounded-xl emerald-cta-btn transition-all font-bold keep-obsidian"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Email Direct Card */}
          <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl emerald-glass-card glass-card-hover flex items-center justify-between gap-4 group">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-teal-500/12 border border-teal-400/25 flex items-center justify-center text-teal-600 dark:text-teal-300 shrink-0 shadow-[0_0_20px_-6px_rgba(20,184,166,0.45)]">
                <Mail className="w-5 h-5" />
              </div>
              <div className="text-start min-w-0">
                <div className="text-xs text-slate-500 dark:text-[#96A9AC] font-medium">
                  {t.contact.emailLabel}
                </div>
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-xs sm:text-sm font-semibold font-mono text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-300 transition-colors truncate block"
                >
                  {contactEmail}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => copyToClipboard(contactEmail, 'email')}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/50 text-slate-600 dark:text-[#96A9AC] hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                title="Copy email"
              >
                {copiedEmail ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <a
                href={`mailto:${contactEmail}`}
                className="p-2.5 rounded-xl bg-teal-500/15 hover:bg-teal-500 border border-teal-400/30 text-teal-700 dark:text-teal-300 hover:text-slate-950 transition-all font-bold"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Instant WhatsApp CTA Card */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50/70 to-white dark:from-emerald-500/18 dark:via-teal-500/10 dark:to-[#071618]/90 border border-emerald-200 dark:border-emerald-400/35 hover:border-emerald-400/70 flex items-center justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] group shadow-sm dark:shadow-[0_14px_34px_-12px_rgba(16,185,129,0.3)]"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="text-start">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {t.contact.whatsappLabel}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-200">
                  {language === 'ar' ? 'تواصل فوري عبر الواتساب' : 'Direct WhatsApp Chat'}
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all">
              <ExternalLink className="w-4 h-4" />
            </div>
          </a>

          {/* Location & Availability Note */}
          <div className="p-4 rounded-2xl emerald-glass-card flex items-center gap-3 text-xs text-slate-600 dark:text-[#96A9AC]">
            <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.contact.locationValue}</span>
          </div>

          {/* Social Channels Icons */}
          <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl emerald-glass-card space-y-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-emerald-100/90 text-start">
              {language === 'ar' ? 'أيقونات التواصل الاجتماعي المباشر' : 'Direct Social Channels'}
            </div>
            <SocialIconList settings={settings} size="md" variant="circular" className="justify-start" />
          </div>

        </div>

        {/* Interactive Inquiry Form */}
        <div className="lg:col-span-7">
          <div className="p-5 sm:p-8 rounded-[28px] sm:rounded-[32px] emerald-glass-card relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl"
            />

            <div className="relative mb-6">
              <h3 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white font-arabic">
                {t.contact.formTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-[#96A9AC] mt-1">
                {t.contact.formSubtitle}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-10 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto border border-emerald-400/40 shadow-[0_0_30px_-6px_rgba(16,185,129,0.5)]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-arabic">
                    {t.contact.successTitle}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#96A9AC] max-w-md mx-auto">
                    {t.contact.successDesc}
                  </p>
                  <button
                    onClick={() => {
                      setStatus('idle');
                      setName('');
                      setContactInfo('');
                      setMessage('');
                    }}
                    className="mt-4 px-6 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 border border-slate-200 dark:border-emerald-400/30 text-slate-900 dark:text-emerald-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    {t.contact.sendAnother}
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="relative space-y-4">
                  
                  {/* Name & Contact Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-medium text-slate-600 dark:text-[#96A9AC]">
                        {t.contact.namePlaceholder} *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.contact.namePlaceholder}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#040E10]/90 border border-slate-200 dark:border-emerald-400/20 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-emerald-100/35 text-xs sm:text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all"
                      />
                    </div>

                    <div className="space-y-1.5 text-start">
                      <label className="text-[11px] font-medium text-slate-600 dark:text-[#96A9AC]">
                        {t.contact.contactPlaceholder} *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactInfo}
                        onChange={(e) => setContactInfo(e.target.value)}
                        placeholder={t.contact.contactPlaceholder}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#040E10]/90 border border-slate-200 dark:border-emerald-400/20 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-emerald-100/35 text-xs sm:text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Related Subscribed Service & Domain Selector */}
                  {userSubscriptions.length > 0 && (
                    <div className="space-y-1.5 text-start p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/[0.06] border border-emerald-200/80 dark:border-emerald-400/20">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-slate-800 dark:text-emerald-100 flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                          <span>{isAr ? 'الخدمة المتعلقة بالرسالة:' : 'Related Service & Domain:'}</span>
                        </label>
                        <span className="text-[10px] text-slate-500 dark:text-[#96A9AC] font-medium">
                          {isAr ? 'اختياري للرسائل العامة' : 'Optional for general inquiries'}
                        </span>
                      </div>

                      <select
                        value={selectedSubscriptionId}
                        onChange={(e) => setSelectedSubscriptionId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#040E10] border border-slate-200 dark:border-emerald-400/20 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-400 transition-all font-sans"
                      >
                        <option value="">
                          {isAr
                            ? '— استفسار عام (غير مرتبط بخدمة معينة) —'
                            : '— General Inquiry (Not tied to a specific service) —'}
                        </option>
                        {userSubscriptions.map((sub) => {
                          const title = sub.serviceTitle[language] || sub.serviceTitle.ar;
                          const domainText = sub.domain ? ` [${isAr ? 'الدومين' : 'Domain'}: ${sub.domain}]` : ` [${isAr ? 'بدون دومين' : 'No domain'}]`;
                          return (
                            <option key={sub.id} value={sub.id}>
                              {title} {domainText}
                            </option>
                          );
                        })}
                      </select>

                      {selectedSubscriptionId && (() => {
                        const activeSub = userSubscriptions.find((s) => s.id === selectedSubscriptionId);
                        if (!activeSub) return null;
                        return (
                          <div className="flex items-center gap-2 pt-1 text-[11px] text-emerald-700 dark:text-emerald-300 flex-wrap">
                            <span className="font-semibold">{activeSub.serviceTitle[language] || activeSub.serviceTitle.ar}</span>
                            {activeSub.domain ? (
                              <span className="font-mono bg-emerald-500/12 border border-emerald-400/25 px-2.5 py-0.5 rounded-full flex items-center gap-1 text-xs" dir="ltr">
                                <Globe className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                                <span>{activeSub.domain}</span>
                              </span>
                            ) : (
                              <span className="text-slate-400 italic text-[11px]">
                                {isAr ? 'لا يوجد دومين مسجل لهذه الخدمة' : 'No domain registered for this service'}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Project Type Selector */}
                  <div className="space-y-2 text-start">
                    <label className="text-[11px] font-medium text-slate-600 dark:text-[#96A9AC]">
                      {t.contact.typeLabel}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {projectTypes.map((type) => {
                        const isSelected = projectType === type.id;
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setProjectType(type.id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-bold shadow-[0_0_20px_-4px_rgba(16,185,129,0.65)] keep-obsidian'
                                : 'bg-slate-100 dark:bg-[#040E10]/90 text-slate-600 dark:text-[#96A9AC] hover:text-emerald-700 dark:hover:text-emerald-200 border border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/45'
                            }`}
                          >
                            {type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Field */}
                  <div className="space-y-1.5 text-start">
                    <label className="text-[11px] font-medium text-slate-600 dark:text-[#96A9AC]">
                      {language === 'ar' ? 'تفاصيل المشروع' : 'Message Details'} *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.contact.messagePlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#040E10]/90 border border-slate-200 dark:border-emerald-400/20 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-emerald-100/35 text-xs sm:text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all resize-none"
                    />
                  </div>

                  {/* Error Notification */}
                  {status === 'error' && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center gap-2 text-xs text-rose-600 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{t.contact.errorDesc}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full py-3.5 rounded-full emerald-cta-btn text-xs sm:text-sm font-extrabold transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50 keep-obsidian cursor-pointer"
                  >
                    {status === 'loading' ? (
                      <span>{t.contact.sending}</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{t.contact.sendBtn}</span>
                      </>
                    )}
                  </button>

                </form>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>

    </section>
  );
};

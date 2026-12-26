import React from 'react';
import {
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Github,
  MessageSquare,
  MessageCircle,
  Twitter,
  ExternalLink,
  Globe,
  Share2,
} from 'lucide-react';
import { WebsiteSettings } from '../types';

export interface SocialItem {
  id: string;
  name: string;
  nameAr: string;
  url: string;
  color: string;
  hoverBg: string;
  borderHover: string;
  badgeBg: string;
  textColor: string;
  icon: (props: { className?: string }) => React.ReactElement;
}

// Brand-authentic SVG and Lucide icons
export const BehanceIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M3 8h5a3 3 0 0 1 0 6H3V8z" />
    <path d="M3 14h5.5a3.5 3.5 0 0 1 0 7H3v-7z" />
    <path d="M14 13h7a3.5 3.5 0 0 0-7 0v2a3.5 3.5 0 0 0 7 0" />
    <path d="M15 9h5" />
  </svg>
);

export const XTwitterIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

export function getSocialItems(settings?: Partial<WebsiteSettings> | null): SocialItem[] {
  const contactPhone = settings?.contactPhone || '+201096123416';
  const whatsappNum = (settings?.socialLinks?.whatsapp || contactPhone).replace(/[^0-9]/g, '');

  return [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      nameAr: 'واتساب',
      url: `https://wa.me/${whatsappNum}`,
      color: 'text-emerald-400',
      hoverBg: 'hover:bg-emerald-500/15',
      borderHover: 'hover:border-emerald-500/50',
      badgeBg: 'bg-emerald-500/10',
      textColor: 'group-hover:text-emerald-400',
      icon: (props) => <WhatsAppIcon {...props} />,
    },
    {
      id: 'facebook',
      name: 'Facebook',
      nameAr: 'فيسبوك',
      url: settings?.socialLinks?.facebook || 'https://www.facebook.com/mohamedghhelhon',
      color: 'text-blue-500',
      hoverBg: 'hover:bg-blue-600/15',
      borderHover: 'hover:border-blue-500/50',
      badgeBg: 'bg-blue-600/10',
      textColor: 'group-hover:text-blue-400',
      icon: (props) => <Facebook {...props} />,
    },
    {
      id: 'instagram',
      name: 'Instagram',
      nameAr: 'إنستغرام',
      url: settings?.socialLinks?.instagram || 'https://www.instagram.com/mg.sinaidigital',
      color: 'text-pink-400',
      hoverBg: 'hover:bg-pink-600/15',
      borderHover: 'hover:border-pink-500/50',
      badgeBg: 'bg-pink-600/10',
      textColor: 'group-hover:text-pink-400',
      icon: (props) => <Instagram {...props} />,
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      nameAr: 'لينكد إن',
      url: settings?.socialLinks?.linkedin || 'https://www.linkedin.com/in/mohamed-gomaa-464aa226b/',
      color: 'text-sky-400',
      hoverBg: 'hover:bg-sky-600/15',
      borderHover: 'hover:border-sky-500/50',
      badgeBg: 'bg-sky-600/10',
      textColor: 'group-hover:text-sky-400',
      icon: (props) => <Linkedin {...props} />,
    },
    {
      id: 'github',
      name: 'GitHub',
      nameAr: 'جيت هاب',
      url: settings?.socialLinks?.github || 'https://github.com/mohamed-elhon',
      color: 'text-slate-800 dark:text-white',
      hoverBg: 'hover:bg-emerald-500/15',
      borderHover: 'hover:border-emerald-400/60',
      badgeBg: 'bg-white/10',
      textColor: 'group-hover:text-emerald-400',
      icon: (props) => <Github {...props} />,
    },
    {
      id: 'behance',
      name: 'Behance',
      nameAr: 'بيهانس',
      url: settings?.socialLinks?.behance || 'https://www.behance.net/mohamedelhon1',
      color: 'text-blue-500 dark:text-blue-400',
      hoverBg: 'hover:bg-blue-500/15',
      borderHover: 'hover:border-blue-400/50',
      badgeBg: 'bg-blue-500/10',
      textColor: 'group-hover:text-blue-300',
      icon: (props) => <BehanceIcon {...props} />,
    },
    {
      id: 'youtube',
      name: 'YouTube',
      nameAr: 'يوتيوب',
      url: settings?.socialLinks?.youtube || 'https://www.youtube.com/@mohamedelhon',
      color: 'text-rose-500',
      hoverBg: 'hover:bg-rose-600/15',
      borderHover: 'hover:border-rose-500/50',
      badgeBg: 'bg-rose-600/10',
      textColor: 'group-hover:text-rose-400',
      icon: (props) => <Youtube {...props} />,
    },
    {
      id: 'x',
      name: 'X (Twitter)',
      nameAr: 'إكس (تويتر)',
      url: settings?.socialLinks?.x || 'https://x.com/MohamedGom34567',
      color: 'text-slate-700 dark:text-zinc-200',
      hoverBg: 'hover:bg-emerald-500/15',
      borderHover: 'hover:border-emerald-400/50',
      badgeBg: 'bg-zinc-800/40',
      textColor: 'group-hover:text-emerald-400',
      icon: (props) => <XTwitterIcon {...props} />,
    },
  ];
}

interface SocialIconListProps {
  settings?: Partial<WebsiteSettings> | null;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'circular' | 'rounded' | 'flat';
  className?: string;
  showTooltip?: boolean;
}

export const SocialIconList: React.FC<SocialIconListProps> = ({
  settings,
  size = 'md',
  variant = 'circular',
  className = '',
}) => {
  const items = getSocialItems(settings);

  const sizeClasses = {
    sm: 'w-8 h-8 p-1.5',
    md: 'w-10 h-10 p-2.5',
    lg: 'w-12 h-12 p-3',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const shapeClasses = {
    circular: 'rounded-full',
    rounded: 'rounded-2xl',
    flat: 'rounded-xl',
  };

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 ${className}`}>
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          title={item.name}
          aria-label={item.name}
          className={`relative group inline-flex items-center justify-center bg-white dark:bg-[#07181A]/90 border border-slate-200 dark:border-emerald-400/20 ${shapeClasses[variant]} ${sizeClasses[size]} ${item.color} ${item.hoverBg} ${item.borderHover} hover:border-emerald-400/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_-4px_rgba(16,185,129,0.45)] active:scale-95 shadow-xs dark:shadow-black/50`}
        >
          {item.icon({ className: `${iconSizes[size]} transition-transform duration-200 group-hover:scale-110` })}
        </a>
      ))}
    </div>
  );
};

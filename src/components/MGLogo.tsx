import React from 'react';

interface MGLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  language?: 'ar' | 'en';
  className?: string;
  animate?: boolean;
  withContainer?: boolean;
}

export const MGLogo: React.FC<MGLogoProps> = ({
  size = 'md',
  showText = false,
  language = 'ar',
  className = '',
  animate = false,
  withContainer = false,
}) => {
  const sizeMap = {
    xs: { box: 'h-6', svg: 'w-8 h-6', text: 'text-xs' },
    sm: { box: 'h-8', svg: 'w-11 h-8', text: 'text-sm' },
    md: { box: 'h-10', svg: 'w-14 h-10', text: 'text-base' },
    lg: { box: 'h-14', svg: 'w-20 h-14', text: 'text-lg' },
    xl: { box: 'h-20', svg: 'w-28 h-20', text: 'text-2xl' },
    '2xl': { box: 'h-28', svg: 'w-40 h-28', text: 'text-3xl' },
  };

  const currentSize = sizeMap[size];

  const logoSvg = (
    <svg
      className={`${currentSize.svg} ${animate ? 'transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_16px_rgba(245,180,36,0.5)]' : ''}`}
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/* Main 3D Gold Gradient for Top Surfaces */}
        <linearGradient id="goldSurface" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF4BD" />
          <stop offset="15%" stopColor="#F9D768" />
          <stop offset="35%" stopColor="#E2A62C" />
          <stop offset="55%" stopColor="#FFEF9E" />
          <stop offset="75%" stopColor="#C98914" />
          <stop offset="90%" stopColor="#8A5506" />
          <stop offset="100%" stopColor="#553000" />
        </linearGradient>

        {/* Diagonal Sheen Gradient */}
        <linearGradient id="goldSheen" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFFAEA" />
          <stop offset="20%" stopColor="#FAD365" />
          <stop offset="45%" stopColor="#C78615" />
          <stop offset="60%" stopColor="#FFECA5" />
          <stop offset="80%" stopColor="#A86B0D" />
          <stop offset="100%" stopColor="#663A00" />
        </linearGradient>

        {/* 3D Bevel / Depth Shade */}
        <linearGradient id="goldBevelDark" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#3C1E01" />
          <stop offset="50%" stopColor="#7A4B07" />
          <stop offset="100%" stopColor="#BF841A" />
        </linearGradient>

        {/* High Gloss Edge Highlight */}
        <linearGradient id="goldEdgeHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFDE8" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#FAD872" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFFDE8" stopOpacity="0.9" />
        </linearGradient>

        {/* Dynamic Swoosh Gradient */}
        <linearGradient id="swooshGrad" x1="0%" y1="80%" x2="100%" y2="10%">
          <stop offset="0%" stopColor="#875107" />
          <stop offset="25%" stopColor="#E4AA30" />
          <stop offset="50%" stopColor="#FFF6CA" />
          <stop offset="70%" stopColor="#E2A52A" />
          <stop offset="90%" stopColor="#965D0A" />
          <stop offset="100%" stopColor="#5D3501" />
        </linearGradient>

        {/* Soft Gold Drop Shadow */}
        <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#B8770E" floodOpacity="0.35" />
          <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#000000" floodOpacity="0.6" />
        </filter>

        {/* Specular Highlight Filter */}
        <linearGradient id="sparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#FFEAA7" />
          <stop offset="100%" stopColor="#F5B025" />
        </linearGradient>
      </defs>

      {/* Main Group with Filter */}
      <g filter="url(#goldGlow)">
        
        {/* ==================== 1. LETTER 'M' ==================== */}
        {/* Beveled Extrusion Underlayer (Dark 3D Base) */}
        <path
          d="M 28 55 L 28 165 L 42 165 L 76 172 L 122 125 L 152 110 L 168 55 L 152 90 L 122 120 L 76 85 L 42 55 Z"
          fill="url(#goldBevelDark)"
          opacity="0.7"
        />

        {/* 'M' Left Main Stem & Sharp Peaks */}
        <path
          d="M 28 55 L 122 125 L 168 55 L 152 110 L 122 120 L 76 85 L 42 165 L 28 165 Z"
          fill="url(#goldSurface)"
          stroke="#472601"
          strokeWidth="0.8"
        />

        {/* 'M' Beveled Facets (Left Flange & Chamfer) */}
        <path
          d="M 28 55 L 76 85 L 42 165 L 28 165 Z"
          fill="url(#goldSheen)"
        />

        {/* 'M' Center Inner Diagonal Valley */}
        <path
          d="M 76 85 L 122 125 L 152 110 L 122 120 Z"
          fill="url(#goldBevelDark)"
          opacity="0.85"
        />

        {/* 'M' Right Upward Peak */}
        <path
          d="M 122 125 L 168 55 L 152 110 Z"
          fill="url(#goldSurface)"
        />


        {/* ==================== 2. LETTER 'G' ==================== */}
        {/* 'G' Top Outer Arc & Bevel */}
        <path
          d="M 172 82 C 182 62 208 55 235 57 C 255 58 268 67 274 77 C 265 72 248 68 230 68 C 196 68 178 88 174 108 Z"
          fill="url(#goldSurface)"
          stroke="#472601"
          strokeWidth="0.6"
        />

        {/* 'G' Bottom Main Sweeping Loop */}
        <path
          d="M 166 118 C 174 148 200 168 236 168 C 264 168 288 152 296 128 L 296 120 L 228 120 L 228 108 L 298 108 C 298 108 300 142 272 165 C 248 184 206 182 178 156 C 160 138 156 118 166 118 Z"
          fill="url(#goldSurface)"
          stroke="#472601"
          strokeWidth="0.8"
        />

        {/* 'G' Inner Bevel Shading & Contrast Ring */}
        <path
          d="M 180 125 C 186 148 206 160 236 160 C 260 160 280 148 286 130 L 286 124 L 236 124 L 236 118 L 288 118 C 284 140 262 152 236 152 C 212 152 194 140 188 122 Z"
          fill="url(#goldSheen)"
          opacity="0.9"
        />

        {/* 'G' Horizontal Spur / Shelf Bar */}
        <path
          d="M 235 108 L 298 108 L 296 126 L 246 126 Z"
          fill="url(#goldSurface)"
          stroke="#472601"
          strokeWidth="0.6"
        />
        <path
          d="M 246 126 L 296 126 L 294 130 L 248 130 Z"
          fill="url(#goldBevelDark)"
        />


        {/* ==================== 3. DYNAMIC GOLDEN SWOOSH / BLADE ==================== */}
        {/* Dynamic Sweeping Arc Slicing through 'M' into 'G' */}
        <path
          d="M 28 165 C 80 140 145 95 310 82 C 240 88 150 115 76 172 Z"
          fill="url(#swooshGrad)"
          stroke="#472601"
          strokeWidth="0.8"
        />

        {/* Swoosh Upper Edge Glint Highlight */}
        <path
          d="M 28 165 C 90 135 160 92 310 82 C 230 87 140 110 76 172 Z"
          fill="url(#goldEdgeHighlight)"
          opacity="0.85"
        />

        {/* Swoosh Underside Bevel */}
        <path
          d="M 76 172 C 145 118 230 90 305 83 C 240 92 165 122 76 172 Z"
          fill="url(#goldBevelDark)"
          opacity="0.7"
        />

        {/* ==================== 4. SPECULAR STAR SPARKLES ==================== */}
        {/* Star Glint on Top-Left M Point */}
        <g transform="translate(32, 60)">
          <path
            d="M 0 -8 Q 0 0 8 0 Q 0 0 0 8 Q 0 0 -8 0 Q 0 0 0 -8 Z"
            fill="url(#sparkleGrad)"
            opacity="0.95"
          />
          <circle cx="0" cy="0" r="1.5" fill="#FFFFFF" />
        </g>

        {/* Star Glint on Swoosh Apex */}
        <g transform="translate(195, 102)">
          <path
            d="M 0 -6 Q 0 0 6 0 Q 0 0 0 6 Q 0 0 -6 0 Q 0 0 0 -6 Z"
            fill="url(#sparkleGrad)"
            opacity="0.8"
          />
          <circle cx="0" cy="0" r="1.2" fill="#FFFFFF" />
        </g>

        {/* Soft Glint on G Rim */}
        <g transform="translate(268, 70)">
          <circle cx="0" cy="0" r="1.5" fill="#FFFDE8" />
        </g>
      </g>
    </svg>
  );

  if (withContainer) {
    return (
      <div className={`inline-flex items-center gap-3 select-none ${className}`}>
        <div
          className={`relative flex items-center justify-center rounded-2xl bg-[#111318] border border-amber-500/20 shadow-xl shadow-black/60 p-1.5 ${currentSize.box} ${
            animate ? 'hover:border-amber-400/40 hover:scale-105 transition-all duration-300' : ''
          }`}
        >
          {/* Subtle warm golden ambient backdrop glow */}
          <div className="absolute inset-0 rounded-2xl bg-amber-500/10 blur-md -z-10 pointer-events-none" />
          {logoSvg}
        </div>

        {showText && (
          <div className="flex flex-col leading-tight text-start">
            <span className={`font-bold tracking-tight text-white font-arabic ${currentSize.text}`}>
              {language === 'ar' ? 'محمد جمعه' : 'Mohamed Gomaa'}
            </span>
            <span className="text-[10px] tracking-widest text-amber-400 font-semibold uppercase">
              {language === 'ar' ? 'حلول رقمية وتصميم' : 'Digital Solutions'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {logoSvg}
      {showText && (
        <div className="flex flex-col leading-tight text-start">
          <span className={`font-bold tracking-tight text-white font-arabic ${currentSize.text}`}>
            {language === 'ar' ? 'محمد جمعه' : 'Mohamed Gomaa'}
          </span>
          <span className="text-[10px] tracking-widest text-amber-400 font-semibold uppercase">
            {language === 'ar' ? 'حلول رقمية وتصميم' : 'Digital Solutions'}
          </span>
        </div>
      )}
    </div>
  );
};

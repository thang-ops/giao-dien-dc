import React from 'react';
import { Story } from '../types';

interface InkBrushButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'pill' | 'genre' | 'lang';
  className?: string;
  shapeSeed?: number;
}

/* Asymmetric hand-painted vermilion calligraphy brush stroke:
   angled brush entry on left (khởi bút), subtle mid-stroke wave, irregular bristle-feathered exit on right (thu bút) */
const VermilionBrushStrokeBg: React.FC = () => (
  <svg
    viewBox="0 0 260 44"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="vermilionPigment" x1="0" y1="0" x2="1" y2="0.15">
        <stop offset="0%" stopColor="#94160f" />
        <stop offset="20%" stopColor="#ad2017" />
        <stop offset="56%" stopColor="#9c1811" />
        <stop offset="85%" stopColor="#a71d14" />
        <stop offset="100%" stopColor="#89130c" />
      </linearGradient>
    </defs>
    {/* Asymmetric brush stroke: tilted blunt entry on left, tapering ragged dry-bristle exit on right */}
    <path
      d="
        M 19 4.5
        C 68 2.8, 128 4.4, 188 3.2
        C 216 2.6, 236 4.2, 249 7.8
        C 256 9.8, 258 15.5, 254.5 21.5
        C 258 26.5, 253 33.5, 245 36.2
        C 231 40.5, 194 38.8, 134 39.6
        C 82 40.2, 34 39.5, 14 37.8
        C 6.5 37, 2.5 31.5, 4.5 24.5
        C 2 18.5, 5.5 10.5, 11.5 6.8
        C 14 5.2, 16.5 4.7, 19 4.5
        Z
      "
      fill="url(#vermilionPigment)"
      filter="url(#vermilionCalligraphy)"
    />
    {/* Tiny scattered ink flecks at brush entry & exit */}
    <circle cx="3.2" cy="14" r="1.2" fill="#9c1811" opacity="0.65" />
    <circle cx="256.8" cy="17.5" r="1.1" fill="#8e140d" opacity="0.58" />
    <circle cx="253" cy="31.5" r="0.9" fill="#9c1811" opacity="0.5" />
    {/* Subtle darker vermilion center stroke pooling */}
    <path
      d="M 28 11.5 C 84 9.5, 178 10.5, 230 11.8 C 239 13, 242 18, 240 23 C 239 27.5, 234 32, 224 32.8 C 174 34, 82 34.5, 29 32.5 C 21 31.5, 17 26.5, 18 21.5 C 18.5 16.5, 22 12.2, 28 11.5 Z"
      fill="#7d110b"
      fillOpacity="0.22"
    />
  </svg>
);

/* Shared calligraphy brush outline (used by Format, Genre, and Language rows):
   asymmetric contours, wet ink pool at top-left, smoothly tapering & fading toward bottom-right */
const FormatPillInkBg: React.FC<{ variantSeed?: number; compact?: boolean }> = ({
  variantSeed = 0,
  compact = false,
}) => {
  const isAlt = variantSeed % 2 === 1;
  const reactId = React.useId().replace(/:/g, '');
  const uid = `${compact ? 'c' : 'w'}_${reactId}`;

  if (compact) {
    return (
      <svg
        viewBox="0 0 136 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`formatPaperGrad_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fdfaf3" stopOpacity="0.96" />
            <stop offset="65%" stopColor="#f6eee0" stopOpacity="0.93" />
            <stop offset="100%" stopColor="#efe2cc" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={`formatInkSweep_${uid}`} x1="0.03" y1="0.05" x2="0.97" y2="0.95">
            <stop offset="0%" stopColor="#14110e" stopOpacity="0.98" />
            <stop offset="32%" stopColor="#1e1a16" stopOpacity="0.92" />
            <stop offset="62%" stopColor="#352e27" stopOpacity="0.68" />
            <stop offset="85%" stopColor="#5b5044" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#7a6d5d" stopOpacity="0.2" />
          </linearGradient>
          <filter id={`wetInkBleed_${uid}`} x="-8%" y="-14%" width="116%" height="128%">
            <feGaussianBlur stdDeviation="0.9" />
          </filter>
        </defs>

        <path
          d={
            isAlt
              ? 'M10 3.4 C44 2.2, 96 2.6, 124 3.4 C131.5 4.2, 134 11, 133 20.5 C132 29.5, 130 35.8, 123 36.8 C95 38, 42 37.6, 12 37 C5 36.2, 2.5 29.5, 3.2 19.5 C3.8 11, 5 4.2, 10 3.4 Z'
              : 'M12 2.8 C42 2.2, 98 1.8, 125 3.6 C132 4.6, 133.5 12, 132.5 20 C131.5 29, 129 36.2, 123.5 37 C96 37.8, 40 38.2, 10.5 36.6 C4.2 35.6, 2.6 28.5, 3 20 C3.5 11, 6 3.4, 12 2.8 Z'
          }
          fill={`url(#formatPaperGrad_${uid})`}
        />

        <path
          d={
            isAlt
              ? 'M4.5 28 C2.5 19, 3.5 9, 9 4 C14 2, 48 2.2, 90 2.8'
              : 'M4.2 30 C2.4 20, 3 9.5, 8.5 4.2 C13 1.8, 50 1.8, 96 2.4'
          }
          fill="none"
          stroke="#231e18"
          strokeOpacity="0.24"
          strokeWidth="4.2"
          strokeLinecap="round"
          filter={`url(#wetInkBleed_${uid})`}
        />

        <path
          d={
            isAlt
              ? `
                M 10.5 1.8
                C 44 1.2, 96 1.6, 124.5 2.8
                C 132.5 3.6, 135 10.5, 134 20.5
                C 133 30, 130.5 36.4, 123.5 37.3
                C 95 38.4, 42 38.2, 12 37.6
                C 4.6 36.8, 1.8 29.8, 2.4 19.5
                C 3.0 10.2, 4.8 2.4, 10.5 1.8
                Z
                M 11.8 5.2
                C 7.2 5.6, 5.8 11, 5.4 19.6
                C 4.8 28.2, 7.2 34.4, 12.6 35.4
                C 42 36.4, 95 36.8, 123.0 36.3
                C 129.2 35.6, 131.6 29.5, 132.6 20.5
                C 133.5 11.4, 131.2 4.8, 124.2 4.0
                C 96 3.4, 44 4.2, 11.8 5.2
                Z
              `
              : `
                M 12.5 1.6
                C 42 1.4, 98 1.2, 125.5 3.1
                C 133 4.2, 134.5 11.8, 133.5 20.0
                C 132.5 29.5, 129.6 36.6, 124 37.4
                C 96 38.2, 40 38.6, 10.5 37.2
                C 3.8 36.2, 2.0 28.6, 2.4 20.0
                C 2.8 10.2, 5.8 2.0, 12.5 1.6
                Z
                M 13.6 5.0
                C 8.2 5.5, 5.8 10.8, 5.4 20.0
                C 4.8 28.0, 6.8 34.2, 11.6 35.4
                C 40 36.8, 96 36.8, 123.4 36.4
                C 128.6 35.7, 131.0 29.0, 132.0 20.0
                C 133.0 12.2, 131.2 5.2, 125.0 4.4
                C 98 3.2, 42 4.0, 13.6 5.0
                Z
              `
          }
          fill={`url(#formatInkSweep_${uid})`}
          fillRule="evenodd"
          filter="url(#sumiDryBrush)"
        />
        <circle cx={isAlt ? '8' : '9.5'} cy="3.9" r="2.0" fill="#161310" opacity="0.88" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 260 42"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`formatPaperGrad_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdfaf3" stopOpacity="0.96" />
          <stop offset="65%" stopColor="#f6eee0" stopOpacity="0.93" />
          <stop offset="100%" stopColor="#efe2cc" stopOpacity="0.88" />
        </linearGradient>

        <linearGradient id={`formatInkSweep_${uid}`} x1="0.03" y1="0.05" x2="0.97" y2="0.95">
          <stop offset="0%" stopColor="#14110e" stopOpacity="0.98" />
          <stop offset="30%" stopColor="#1e1a16" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#352e27" stopOpacity="0.7" />
          <stop offset="84%" stopColor="#5b5044" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#7a6d5d" stopOpacity="0.2" />
        </linearGradient>

        <filter id={`wetInkBleed_${uid}`} x="-6%" y="-12%" width="112%" height="124%">
          <feGaussianBlur stdDeviation="0.95" />
        </filter>
      </defs>

      {/* Asymmetric cream rice-paper interior */}
      <path
        d={
          isAlt
            ? 'M12 3.8 C74 2.2, 186 2.8, 243 3.4 C253 4.2, 257.5 11, 255.5 22 C254 31, 251 37.2, 241 38.4 C185 39.8, 70 39.2, 16 38.8 C6.5 38.2, 2.8 30.5, 4.2 19.5 C5 11.5, 6.2 4.5, 12 3.8 Z'
            : 'M15 3 C68 2.4, 190 1.8, 245 3.8 C254.5 5, 256.5 13, 255 21.5 C253.5 30.5, 249.5 37.8, 242 38.6 C192 39.6, 66 40.2, 13.5 38.4 C5 37.2, 3.2 29, 3.8 20 C4.5 11, 7.5 3.6, 15 3 Z'
        }
        fill={`url(#formatPaperGrad_${uid})`}
      />

      {/* Soft wet-ink bleed halo strictly at top-left start press */}
      <path
        d={
          isAlt
            ? 'M6 29 C3 20, 4.5 9, 11 4.2 C18 2, 78 2.2, 160 2.8'
            : 'M5.5 31 C2.8 21, 3.5 10, 10 4.5 C16 1.8, 82 1.8, 172 2.4'
        }
        fill="none"
        stroke="#231e18"
        strokeOpacity="0.24"
        strokeWidth="4.6"
        strokeLinecap="round"
        filter={`url(#wetInkBleed_${uid})`}
      />

      {/* Asymmetric variable-width calligraphy ribbon */}
      <path
        d={
          isAlt
            ? `
              M 12.5 2.0
              C 74 1.2, 186 1.8, 243.5 2.9
              C 254 3.6, 258.2 10.5, 256.4 22.0
              C 254.8 31.5, 251.5 37.8, 241.5 38.9
              C 185 40.2, 70 39.8, 16 39.4
              C 6.2 38.8, 2.0 30.8, 3.2 19.5
              C 4.2 10.5, 6.2 2.6, 12.5 2.0
              Z
              M 14.2 5.7
              C 8.5 6.2, 7.0 11.8, 6.4 19.8
              C 5.6 28.8, 8.8 35.8, 16.8 37.0
              C 70 38.0, 185 38.4, 241.0 37.9
              C 249.8 37.1, 253.6 30.8, 255.0 21.8
              C 256.5 11.6, 252.8 4.8, 243.2 4.1
              C 186 3.5, 74 4.4, 14.2 5.7
              Z
            `
            : `
              M 15.5 1.7
              C 68 1.4, 190 1.2, 245.5 3.3
              C 255.2 4.4, 257.4 12.5, 256.0 21.5
              C 254.5 31.2, 250.2 38.2, 242.4 39.0
              C 192 40.0, 66 40.4, 13.5 39.0
              C 4.8 37.8, 2.4 29.2, 3.0 20.0
              C 3.6 10.2, 7.5 2.2, 15.5 1.7
              Z
              M 17.0 5.4
              C 10.2 5.9, 7.0 11.2, 6.4 20.0
              C 5.8 28.5, 8.2 35.4, 14.8 36.8
              C 66 38.4, 192 38.4, 241.8 38.0
              C 249.0 37.2, 253.0 30.4, 254.6 21.5
              C 256.0 13.0, 253.8 5.4, 245.0 4.6
              C 190 3.2, 68 4.2, 17.0 5.4
              Z
            `
        }
        fill={`url(#formatInkSweep_${uid})`}
        fillRule="evenodd"
        filter="url(#sumiDryBrush)"
      />

      {/* Brush-start ink dot / overlap on top-left corner */}
      <circle cx={isAlt ? '9.5' : '11.5'} cy="4.2" r="2.2" fill="#161310" opacity="0.88" />
    </svg>
  );
};

export const InkBrushButton: React.FC<InkBrushButtonProps> = ({
  active,
  onClick,
  children,
  variant = 'pill',
  className = '',
  shapeSeed = 0,
}) => {
  if (active) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`relative inline-flex min-h-[36px] items-center justify-center px-4 py-1.5 text-[13px] font-medium text-[#fdf8ee] whitespace-nowrap shrink-0 transition-transform duration-150 hover:brightness-105 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e1b18] cursor-pointer ${className}`}
      >
        <VermilionBrushStrokeBg />
        <span className="relative z-10">{children}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative inline-flex min-h-[35px] items-center justify-center px-3.5 py-1.5 text-[13px] font-medium text-[#24201c] whitespace-nowrap shrink-0 transition-transform duration-150 hover:brightness-97 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer ${className}`}
    >
      <FormatPillInkBg variantSeed={shapeSeed} compact={variant === 'lang'} />
      <span className="relative z-10">{children}</span>
    </button>
  );
};

/* Distinct irregular parchment silhouettes & dry-brush ink distributions (never CSS rectangles) */
export const DryBrushScrollBorder: React.FC<{
  mode?: 'search' | 'compact_top' | 'compact_reads' | 'wide_banner';
}> = ({ mode = 'wide_banner' }) => {
  const reactId = React.useId().replace(/:/g, '');

  if (mode === 'search') {
    return (
      <svg
        viewBox="0 0 720 48"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`searchAgedFill_${reactId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d3b482" />
            <stop offset="10%" stopColor="#e7d0a8" />
            <stop offset="50%" stopColor="#f0e1c4" />
            <stop offset="90%" stopColor="#e6cea4" />
            <stop offset="100%" stopColor="#cfa972" />
          </linearGradient>
          <linearGradient id={`searchInkSweep_${reactId}`} x1="0.03" y1="0.05" x2="0.97" y2="0.95">
            <stop offset="0%" stopColor="#15120f" stopOpacity="0.98" />
            <stop offset="38%" stopColor="#211d18" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#352e27" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#635749" stopOpacity="0.34" />
          </linearGradient>
          <filter id={`searchBleed_${reactId}`} x="-6%" y="-12%" width="112%" height="124%">
            <feGaussianBlur stdDeviation="0.9" />
          </filter>
        </defs>

        <path
          d="M 21 3.2 C 165 2.0, 555 2.4, 694 3.4 C 708 4.2, 717 11.2, 716.2 23.5 C 715.4 35.5, 707.5 43.2, 692 44.6 C 555 45.8, 165 46.2, 24 44.8 C 10.5 43.5, 3.2 35.2, 3.6 22.8 C 4.0 10.8, 9.8 4.0, 21 3.2 Z"
          fill={`url(#searchAgedFill_${reactId})`}
        />
        <path
          d="M 23 5.2 C 165 4.2, 555 4.4, 692 5.4 C 704 6.2, 712 12.2, 711.5 23.5 C 711 34.2, 703.5 41.2, 690 42.6 C 555 43.8, 165 44.2, 25 42.8 C 13.5 41.6, 7.2 34.4, 7.6 22.8 C 8.0 11.8, 13.2 5.8, 23 5.2 Z"
          fill="none"
          stroke="#6b512c"
          strokeOpacity="0.22"
          strokeWidth="2.5"
        />
        <path
          d="M 6 33 C 3 23, 4.5 10, 14 4.5 C 24 2, 180 2.2, 420 2.8"
          fill="none"
          stroke="#231e18"
          strokeOpacity="0.22"
          strokeWidth="4.6"
          strokeLinecap="round"
          filter={`url(#searchBleed_${reactId})`}
        />
        <path
          d="
            M 21 1.8
            C 165 1.2, 555 1.6, 694 3.0
            C 709 3.8, 718 11.0, 717.2 23.5
            C 716.4 36.0, 708.5 43.8, 692 45.1
            C 555 46.2, 165 46.6, 24 45.4
            C 9.5 44.2, 2.2 35.8, 2.6 22.8
            C 3.0 10.2, 9.0 2.4, 21 1.8
            Z
            M 22.5 5.4
            C 12.5 5.9, 6.8 11.8, 6.4 22.8
            C 6.0 34.2, 12.5 41.8, 25.0 43.0
            C 165 44.4, 555 44.4, 691.5 43.8
            C 705.5 42.6, 714.0 35.0, 714.8 23.5
            C 715.5 12.2, 707.0 5.0, 693.5 4.2
            C 555 3.4, 165 4.2, 22.5 5.4
            Z
          "
          fill={`url(#searchInkSweep_${reactId})`}
          fillRule="evenodd"
          filter="url(#sumiDryBrush)"
        />
      </svg>
    );
  }

  if (mode === 'compact_top' || mode === 'compact_reads') {
    const isReads = mode === 'compact_reads';
    const paperPath = isReads
      ? 'M 6 6.2 C 96 7.8, 220 4.0, 326 4.6 C 378 5.0, 412 3.4, 434 5.2 C 429 18, 427.5 34, 433 49.5 C 392 51.8, 286 49.6, 178 51.2 C 95 52.4, 34 50.2, 5.5 50.8 C 8.2 36, 4.2 19, 6 6.2 Z'
      : 'M 4.5 5.0 C 110 2.8, 245 5.4, 348 3.6 C 390 2.8, 418 4.4, 435 4.8 C 431 19, 433.5 36, 430.5 50.2 C 372 52.2, 265 49.5, 160 51.4 C 82 52.6, 26 50.4, 6.8 51.0 C 4.5 36, 6.5 19, 4.5 5.0 Z';

    return (
      <svg
        viewBox="0 0 440 56"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_2px_3px_rgba(38,26,12,0.14)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bannerPaper_${reactId}`} x1="0" y1="0" x2="1" y2="0.08">
            <stop offset="0%" stopColor="#d3b482" />
            <stop offset="8%" stopColor="#e7d1aa" />
            <stop offset="48%" stopColor="#f0e1c4" />
            <stop offset="86%" stopColor="#e6cea4" />
            <stop offset="100%" stopColor="#ceb07c" />
          </linearGradient>
          <linearGradient id={`bannerCurlShade_${reactId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6a4f2a" stopOpacity="0.24" />
            <stop offset="5%" stopColor="#6a4f2a" stopOpacity="0" />
            <stop offset="93%" stopColor="#6a4f2a" stopOpacity="0" />
            <stop offset="100%" stopColor="#6a4f2a" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {/* Irregular torn parchment scroll strip */}
        <path d={paperPath} fill={`url(#bannerPaper_${reactId})`} />
        <path d={paperPath} fill={`url(#bannerCurlShade_${reactId})`} />

        {/* Organic hand-brushed ink borders: flared left entry, wavy top & bottom, flared/broken right curl */}
        <path
          d={
            isReads
              ? 'M 5.5 51.5 C 4.0 36, 7.6 18, 5.2 5.4 C 4.8 4.2, 7.5 4.2, 11 5.0'
              : 'M 7.2 51.8 C 4.4 36, 6.6 18, 3.8 4.8 C 3.4 3.4, 6.2 3.4, 9.5 4.4'
          }
          stroke="#1c1814"
          strokeWidth="3.6"
          strokeLinecap="round"
          fill="none"
          filter="url(#sumiDryBrush)"
        />
        <path
          d={
            isReads
              ? 'M 6 5.8 C 96 7.8, 220 4.0, 326 4.6 C 378 5.0, 412 3.4, 437 5.0'
              : 'M 4.5 4.8 C 110 2.8, 245 5.4, 348 3.6 C 390 2.8, 418 4.4, 437 4.4'
          }
          stroke="#211c17"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          filter="url(#sumiDryBrush)"
        />
        <path
          d={
            isReads
              ? 'M 5.5 50.8 C 34 50.2, 95 52.4, 178 51.2 C 286 49.6, 392 51.8, 435 49.2'
              : 'M 6.8 51.0 C 26 50.4, 82 52.6, 160 51.4 C 265 49.5, 372 52.2, 434 50.8'
          }
          stroke="#221d18"
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
          filter="url(#sumiDryBrush)"
        />
        {/* Feathered broken ink & curl shadow on right edge */}
        <path
          d={
            isReads
              ? 'M 434 5.2 C 429 18, 427.5 34, 433 49.5'
              : 'M 435 4.8 C 431 19, 433.5 36, 430.5 50.2'
          }
          stroke="#463b2f"
          strokeOpacity="0.52"
          strokeWidth="1.25"
          strokeDasharray="8 3 4 5"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    );
  }

  /* wide_banner (Khám phá & Đề cử + story cards): irregular weathered parchment sheet
     with heavy organic charcoal brush strokes on top, left, and right + blotched ink corners */
  const widePaperPath =
    'M 4.5 5.2 C 130 2.6, 295 4.8, 445 3.4 C 525 2.6, 572 4.6, 595.5 5.4 C 597.2 26, 594.5 55, 596.2 79.5 C 460 81.2, 295 79.2, 145 81.0 C 65 81.8, 22 80.2, 5.2 79.6 C 3.2 54, 5.8 28, 4.5 5.2 Z';

  return (
    <svg
      viewBox="0 0 600 84"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_3px_5px_rgba(36,24,10,0.14)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`widePaper_${reactId}`} x1="0" y1="0" x2="1" y2="0.06">
          <stop offset="0%" stopColor="#cfa972" />
          <stop offset="9%" stopColor="#e4cb9f" />
          <stop offset="48%" stopColor="#eeddc0" />
          <stop offset="88%" stopColor="#e2c697" />
          <stop offset="100%" stopColor="#c8a067" />
        </linearGradient>
        <radialGradient id={`wideMottle_${reactId}`} cx="52%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#f5ead4" stopOpacity="0.45" />
          <stop offset="72%" stopColor="#d4b37e" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#94713f" stopOpacity="0.28" />
        </radialGradient>
      </defs>

      <path d={widePaperPath} fill={`url(#widePaper_${reactId})`} />
      <path d={widePaperPath} fill={`url(#wideMottle_${reactId})`} />

      {/* Heavy dry-brush inverted-U stroke with organic thickness variation */}
      <path
        d="M 5.4 79.5 C 2.8 54, 6.2 28, 4.4 5.0 C 130 2.6, 295 4.8, 445 3.4 C 525 2.6, 572 4.6, 595.5 5.4 C 597.4 26, 594.4 55, 596.2 79.5"
        stroke="#1b1713"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#sumiDryBrush)"
      />
      {/* Top-right & top-left brush corner ink pooling */}
      <path
        d="M 562 4.2 C 580 4.6, 592 5.0, 595.8 6.0 C 596.5 14, 596.2 24, 595.4 33"
        stroke="#161310"
        strokeWidth="5.2"
        strokeLinecap="round"
        fill="none"
        filter="url(#sumiDryBrush)"
      />
      {/* Subtle broken bottom ink line */}
      <path
        d="M 5.2 79.6 C 145 81.2, 440 79.5, 595.8 79.6"
        stroke="#2f2820"
        strokeOpacity="0.62"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        filter="url(#sumiDryBrush)"
      />
    </svg>
  );
};

/* Aged horizontal scroll banner rendered as organic irregular parchment silhouette */
export const ParchmentScrollBox: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  borderMode?: 'compact_top' | 'compact_reads' | 'wide_banner';
}> = ({ children, className = '', onClick, borderMode = 'wide_banner' }) => {
  const inner = (
    <>
      <DryBrushScrollBorder mode={borderMode} />
      <div className="relative z-10">{children}</div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`relative w-full px-4 py-3 text-left text-[#231f1a] transition-transform duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer ${className}`}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={`relative px-4 py-3 text-[#231f1a] ${className}`}>
      {inner}
    </div>
  );
};

/* Bespoke inline SVG ink-wash & crimson seal book cover artwork */
export const StoryCoverArt: React.FC<{
  variant: Story['coverVariant'];
  sealText: string;
  title: string;
  format: Story['format'];
  customCoverUrl?: string;
}> = ({ variant, sealText, title, format, customCoverUrl }) => {
  const palettes: Record<
    Story['coverVariant'],
    { bg: string; mountain: string; accent: string; sun: string }
  > = {
    crimson_peak: {
      bg: 'from-[#efe2c7] via-[#e2cba2] to-[#ceb07e]',
      mountain: '#2c2721',
      accent: '#a41d17',
      sun: '#c23a2c',
    },
    bamboo_moon: {
      bg: 'from-[#f1e7d1] via-[#dfd2b7] to-[#c7b694]',
      mountain: '#2a332b',
      accent: '#8d241b',
      sun: '#e6d3a7',
    },
    jade_sword: {
      bg: 'from-[#eae4d4] via-[#d5ccb8] to-[#b7ab94]',
      mountain: '#1e2524',
      accent: '#28594e',
      sun: '#9a7736',
    },
    lotus_scroll: {
      bg: 'from-[#f4e7d4] via-[#e8cdb3] to-[#d4ad8b]',
      mountain: '#3e2926',
      accent: '#a41d17',
      sun: '#d46b5c',
    },
    ink_phoenix: {
      bg: 'from-[#ebe0ca] via-[#d7c29e] to-[#bfa072]',
      mountain: '#261e1b',
      accent: '#a62019',
      sun: '#c85028',
    },
    azure_sea: {
      bg: 'from-[#ece6d6] via-[#d3cfbe] to-[#b5b29f]',
      mountain: '#222b32',
      accent: '#274d63',
      sun: '#b58d46',
    },
  };

  const p = palettes[variant];

  if (customCoverUrl) {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-[#2c251e] bg-[#2a241e] shadow-sm">
        <img src={customCoverUrl} alt={title} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-[#2c251e] bg-gradient-to-b ${p.bg} shadow-sm`}
    >
      <svg viewBox="0 0 150 200" className="h-full w-full" fill="none" aria-hidden="true">
        <circle cx="105" cy="48" r="22" fill={p.sun} opacity="0.72" />
        <path
          d="M0 150 C35 120, 62 96, 86 118 C110 140, 128 92, 150 105 L150 200 L0 200 Z"
          fill={p.mountain}
          opacity="0.32"
        />
        <path
          d="M0 168 C42 135, 76 128, 108 148 C126 158, 138 132, 150 138 L150 200 L0 200 Z"
          fill={p.mountain}
          opacity="0.62"
        />
        {variant === 'bamboo_moon' || variant === 'jade_sword' ? (
          <g stroke={p.mountain} strokeWidth="2.5" strokeLinecap="round" opacity="0.82">
            <path d="M36 190 L42 62" />
            <path d="M41 112 L58 98" />
            <path d="M39 144 L23 130" />
            <path d="M54 190 L58 88" strokeWidth="1.8" />
          </g>
        ) : (
          <path
            d="M25 65 C48 45, 78 52, 92 75"
            stroke={p.accent}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        )}
        <ellipse cx="75" cy="145" rx="70" ry="12" fill="#f5ecd9" opacity="0.48" />
      </svg>

      <div
        className="font-serif-literary absolute top-2 left-2 flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#8e1711] bg-[#a41d17] text-[11px] font-bold text-[#faf4e8] shadow-sm"
        title={title}
      >
        {sealText}
      </div>

      <div className="absolute right-1.5 bottom-1.5 rounded-[2px] bg-[#1e1b18]/80 px-1.5 py-0.5 text-[9px] font-medium text-[#f7f0e2]">
        {format === 'truyen_tranh' ? 'Tranh' : 'Chữ'}
      </div>
    </div>
  );
};

/* Primary Vermilion Calligraphy Action Button (replaces CSS-only pill buttons) */
export const VermilionSealButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
}> = ({ children, onClick, type = 'button', disabled = false, className = '' }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`relative inline-flex min-h-[42px] items-center justify-center gap-2 px-5 py-2 text-[13.5px] font-semibold text-[#fdf8ee] whitespace-nowrap shrink-0 transition-transform duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e1b18] cursor-pointer ${className}`}
  >
    <VermilionBrushStrokeBg />
    <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
  </button>
);

/* Secondary Sumi-Ink Rice-Paper Action Button */
export const SumiBrushButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  shapeSeed?: number;
}> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  shapeSeed = 0,
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`relative inline-flex min-h-[40px] items-center justify-center gap-1.5 px-4 py-1.5 text-[13px] font-semibold text-[#24201c] whitespace-nowrap shrink-0 transition-transform duration-150 hover:brightness-97 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer ${className}`}
  >
    <FormatPillInkBg variantSeed={shapeSeed} />
    <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
  </button>
);

/* Sub-screen Header with hand-brushed Back button */
export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, onBack, backLabel = 'Quay lại', rightSlot }) => (
  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2a241e]/15 pb-3.5">
    <div className="min-w-0 flex-1">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-2 inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-[#8e1711] transition-colors hover:text-[#63100b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer"
        >
          <span aria-hidden="true">←</span>
          <span>{backLabel}</span>
        </button>
      )}
      <h1 className="font-serif-literary text-[22px] font-bold tracking-tight text-[#1c1916] sm:text-[25px]">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-0.5 text-[13.5px] leading-relaxed text-[#4e463c]">{subtitle}</p>
      )}
    </div>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </div>
);

/* Square Vermilion Seal Stamp (Triện Đỏ) */
export const SealStampBadge: React.FC<{
  text: string;
  size?: 'sm' | 'md';
}> = ({ text, size = 'sm' }) => (
  <span
    className={`font-serif-literary inline-flex items-center justify-center rounded-[2px] border border-[#8e1711] bg-[#a41d17] font-bold text-[#faf4e8] shadow-xs select-none ${
      size === 'md' ? 'px-2.5 py-1 text-[12px]' : 'px-1.5 py-0.5 text-[10.5px]'
    }`}
  >
    {text}
  </span>
);

/* Reusable Parchment Modal / Bottom Sheet Shell */
export const ParchmentModalShell: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  headerRight?: React.ReactNode;
}> = ({
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-2xl',
  headerRight,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-5"
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div
      className={`parchment-canvas relative flex max-h-[92vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-t-2xl border-2 border-[#2a241e] shadow-2xl sm:rounded-lg`}
    >
      {/* Top Drag Handle on mobile */}
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#2a241e]/25 sm:hidden" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3 border-b border-[#2a241e]/20 px-5 py-3.5">
        <div className="min-w-0">
          <h2 className="font-serif-literary truncate text-[18px] font-bold text-[#1e1b18] sm:text-[20px]">
            {title}
          </h2>
          {subtitle && (
            <p className="truncate text-[12px] text-[#5e5446]">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {headerRight}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#1e1b18] transition-colors hover:bg-[#1e1b18]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
    </div>
  </div>
);

/* Reusable Tab Bar using InkBrushButton */
export const InkSegmentedTabs: React.FC<{
  tabs: { key: string; label: string }[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}> = ({ tabs, activeKey, onChange, className = '' }) => (
  <div className={`no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap ${className}`}>
    {tabs.map((tab, idx) => (
      <InkBrushButton
        key={tab.key}
        active={activeKey === tab.key}
        onClick={() => onChange(tab.key)}
        shapeSeed={idx}
      >
        {tab.label}
      </InkBrushButton>
    ))}
  </div>
);

/* Dark Charcoal Sumi-Ink Hero Card matching Sáng tác ("KÝ QUỸ TÁC PHẨM") & Hồ sơ ("CHỨNG CHỈ HIỆU LỰC") */
export const DarkInkCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl bg-[#2c2720] px-5 py-4 text-[#f5ebd6] shadow-[0_6px_18px_rgba(24,18,12,0.22)] ${className}`}
  >
    {children}
  </div>
);

/* Soft Translucent Cream Parchment Card matching Tủ sách KPI bar & empty states */
export const SoftCreamCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-2xl border border-[#cbb793] bg-[#f7efde]/88 px-4 py-3.5 text-[#1e1b18] shadow-[0_2px_8px_rgba(52,38,18,0.06)] ${className}`}
  >
    {children}
  </div>
);

/* Full-width Golden Aged Scroll Brush Button matching "Xem chi tiết" inside DarkInkCard */
export const GoldenBrushButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}> = ({ children, onClick, type = 'button', className = '' }) => (
  <button
    type={type}
    onClick={onClick}
    className={`relative flex min-h-[40px] w-full items-center justify-center gap-2 px-4 py-2 text-[13.5px] font-semibold text-[#1e1b18] transition-transform duration-150 hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e7d1aa] cursor-pointer ${className}`}
  >
    <DryBrushScrollBorder mode="search" />
    <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
  </button>
);

/* Segmented Tab Bar wrapped inside a continuous aged dry-brush scroll track (matching Tủ sách & Sáng tác) */
export const SegmentedInkTrack: React.FC<{
  tabs: { key: string; label: string }[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}> = ({ tabs, activeKey, onChange, className = '' }) => (
  <div className={`relative flex min-h-[46px] items-center rounded-full p-1 ${className}`}>
    <DryBrushScrollBorder mode="search" />
    <div
      className="no-scrollbar relative z-10 grid w-full auto-cols-fr grid-flow-col items-center gap-1 overflow-x-auto"
    >
      {tabs.map((tab, idx) => {
        const isActive = activeKey === tab.key;
        if (isActive) {
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChange(tab.key)}
              className="relative inline-flex min-h-[36px] items-center justify-center px-3 py-1.5 text-[12.5px] font-semibold text-[#fdf8ee] whitespace-nowrap transition-transform active:scale-[0.98] cursor-pointer sm:text-[13px]"
            >
              <VermilionBrushStrokeBg />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        }
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className="relative inline-flex min-h-[36px] items-center justify-center px-2.5 py-1.5 text-[12.5px] font-medium text-[#24201c] whitespace-nowrap transition-colors hover:text-[#8e1711] cursor-pointer sm:text-[13px]"
          >
            {tabs.length <= 4 && idx > 0 && (
              <span className="sr-only">|</span>
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  </div>
);



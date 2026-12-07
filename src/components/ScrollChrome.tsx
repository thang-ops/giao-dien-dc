import React from 'react';
import { Bell } from 'lucide-react';
import { TabKey } from '../types';

/* Multi-stage SVG filters: true dry-brush bristle tearing & rice-paper tooth granulation */
export const InkSvgFilters: React.FC = () => (
  <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
    <defs>
      {/* 1. Vermilion calligraphy brush: anisotropic bristle streaks + ragged paper-tooth edge */}
      <filter id="vermilionCalligraphy" x="-12%" y="-24%" width="124%" height="148%" colorInterpolationFilters="sRGB">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.025 0.28"
          numOctaves="4"
          seed="11"
          result="bristleNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="bristleNoise"
          scale="7.5"
          xChannelSelector="R"
          yChannelSelector="G"
          result="bristledShape"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.32 0.45"
          numOctaves="3"
          seed="29"
          result="toothNoise"
        />
        <feComponentTransfer in="toothNoise" result="toothMask">
          <feFuncA type="linear" slope="3.4" intercept="-1.05" />
        </feComponentTransfer>
        <feComposite in="bristledShape" in2="toothMask" operator="in" result="granulatedRim" />
        <feMorphology in="bristledShape" operator="erode" radius="1.8" result="innerBody" />
        <feDisplacementMap
          in="innerBody"
          in2="bristleNoise"
          scale="2.2"
          xChannelSelector="R"
          yChannelSelector="G"
          result="organicCore"
        />
        <feMerge>
          <feMergeNode in="granulatedRim" />
          <feMergeNode in="organicCore" />
        </feMerge>
      </filter>

      {/* 2. Sumi-ink dry charcoal brush for borders & frames: hand-drawn wobble + dry-brush tooth dropouts */}
      <filter id="sumiDryBrush" x="-10%" y="-20%" width="120%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.032 0.09"
          numOctaves="3"
          seed="7"
          result="handWobble"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="handWobble"
          scale="4.2"
          xChannelSelector="R"
          yChannelSelector="G"
          result="wobbledStroke"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.42 0.52"
          numOctaves="3"
          seed="19"
          result="charcoalGrain"
        />
        <feComponentTransfer in="charcoalGrain" result="charcoalMask">
          <feFuncA type="linear" slope="3.0" intercept="-0.75" />
        </feComponentTransfer>
        <feComposite in="wobbledStroke" in2="charcoalMask" operator="in" result="dryGranulated" />
        <feMorphology in="wobbledStroke" operator="erode" radius="0.65" result="thinSpine" />
        <feMerge>
          <feMergeNode in="dryGranulated" />
          <feMergeNode in="thinSpine" />
        </feMerge>
      </filter>

      {/* 3. Matte sumi-ink block texture for INK KHẢ DỤNG badge */}
      <filter id="sumiBlockBrush" x="-10%" y="-18%" width="120%" height="136%" colorInterpolationFilters="sRGB">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.04 0.18"
          numOctaves="3"
          seed="14"
          result="edgeNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="edgeNoise"
          scale="4.5"
          xChannelSelector="R"
          yChannelSelector="G"
          result="roughBlock"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.35 0.35"
          numOctaves="2"
          seed="4"
          result="inkMottle"
        />
        <feColorMatrix
          in="inkMottle"
          type="matrix"
          values="0 0 0 0 0.14  0 0 0 0 0.12  0 0 0 0 0.10  0 0 0 0.22 0"
          result="mottleTint"
        />
        <feComposite in="mottleTint" in2="roughBlock" operator="atop" result="mottledOverlay" />
        <feMerge>
          <feMergeNode in="roughBlock" />
          <feMergeNode in="mottledOverlay" />
        </feMerge>
      </filter>

      {/* 3b. Sumi-ink brush filter (#inkBrushFilter) calibrated for crisp 32x32 hand-drawn calligraphy icons */}
      <filter id="inkBrushFilter" x="-18%" y="-18%" width="136%" height="136%" colorInterpolationFilters="sRGB">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.16 0.28"
          numOctaves="3"
          seed="11"
          result="iconBrushWobble"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="iconBrushWobble"
          scale="1.15"
          xChannelSelector="R"
          yChannelSelector="G"
          result="brushedIcon"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.52 0.62"
          numOctaves="2"
          seed="23"
          result="iconPaperTooth"
        />
        <feComponentTransfer in="iconPaperTooth" result="iconToothMask">
          <feFuncA type="linear" slope="2.6" intercept="-0.4" />
        </feComponentTransfer>
        <feComposite in="brushedIcon" in2="iconToothMask" operator="in" result="granulatedIcon" />
        <feColorMatrix
          in="brushedIcon"
          type="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.78 0"
          result="softInkCore"
        />
        <feMerge>
          <feMergeNode in="granulatedIcon" />
          <feMergeNode in="softInkCore" />
        </feMerge>
      </filter>

      {/* 4. Subtle rice-paper texture overlay */}
      <filter id="paperGrain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="3"
          seed="3"
          result="grain"
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 0.045 0"
        />
      </filter>
    </defs>
  </svg>
);

export const TopScrollRoller: React.FC = () => {
  return (
    <div className="relative z-30 w-full select-none pt-0.5" aria-hidden="true">
      {/* Realistic Top Cylindrical Parchment Scroll with Turned Wooden Finials */}
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="block h-7 w-full sm:h-8 drop-shadow-[0_4px_6px_rgba(40,28,14,0.28)]"
      >
        <defs>
          {/* Cylindrical parchment lighting */}
          <linearGradient id="topScrollPaper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9c39e" />
            <stop offset="18%" stopColor="#efe2c8" />
            <stop offset="34%" stopColor="#faf3e4" />
            <stop offset="58%" stopColor="#e8d5b3" />
            <stop offset="84%" stopColor="#c5aa80" />
            <stop offset="100%" stopColor="#94764c" />
          </linearGradient>

          {/* Horizontal parchment roll end shading */}
          <linearGradient id="topScrollEndShadeL" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6f5330" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#a7895c" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#a7895c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="topScrollEndShadeR" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#6f5330" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#a7895c" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#a7895c" stopOpacity="0" />
          </linearGradient>

          {/* Turned walnut wood cylindrical gradient */}
          <linearGradient id="woodRodTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7a5632" />
            <stop offset="28%" stopColor="#c9a273" />
            <stop offset="52%" stopColor="#9a7043" />
            <stop offset="82%" stopColor="#5c3c1e" />
            <stop offset="100%" stopColor="#3c240f" />
          </linearGradient>

          {/* Darker wooden collar ring */}
          <linearGradient id="woodCollar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f3318" />
            <stop offset="32%" stopColor="#986f42" />
            <stop offset="68%" stopColor="#5e3e20" />
            <stop offset="100%" stopColor="#2e1b0a" />
          </linearGradient>
        </defs>

        {/* Left protruding wooden axle & finial */}
        <rect x="2" y="13" width="18" height="16" rx="5" fill="url(#woodRodTop)" />
        <ellipse cx="4" cy="21" rx="2.5" ry="7.5" fill="#462c14" />
        {/* Left wooden collar */}
        <rect x="17" y="8" width="8" height="26" rx="2.5" fill="url(#woodCollar)" />

        {/* Right protruding wooden axle & finial */}
        <rect x="1180" y="13" width="18" height="16" rx="5" fill="url(#woodRodTop)" />
        <ellipse cx="1196" cy="21" rx="2.5" ry="7.5" fill="#462c14" />
        {/* Right wooden collar */}
        <rect x="1175" y="8" width="8" height="26" rx="2.5" fill="url(#woodCollar)" />

        {/* Main rolled parchment cylinder */}
        <rect x="24" y="6" width="1152" height="30" rx="2" fill="url(#topScrollPaper)" />
        {/* End roll ambient shading */}
        <rect x="24" y="6" width="60" height="30" fill="url(#topScrollEndShadeL)" />
        <rect x="1116" y="6" width="60" height="30" fill="url(#topScrollEndShadeR)" />

        {/* Rolled parchment overlap seam & grain lines */}
        <line x1="25" y1="14" x2="1175" y2="14" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="25" y1="26" x2="1175" y2="26" stroke="#8a6c42" strokeOpacity="0.32" strokeWidth="1" />
        <line x1="25" y1="32" x2="1175" y2="32" stroke="#6f522d" strokeOpacity="0.28" strokeWidth="1.2" />
      </svg>
    </div>
  );
};

export const InkBayLogo: React.FC<{ onClick?: () => void }> = ({ onClick }) => {
  const logoUid = React.useId().replace(/:/g, '');
  const meanderAngles = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="InkBay — Đọc · Viết · Sở hữu"
      className="group relative flex shrink-0 items-center gap-2 rounded-md py-0.5 text-left transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer sm:gap-2.5"
    >
      {/* Circular crimson key-fret seal with ink splatters, Pi-anchor & diagonal pen-nib brush */}
      <svg
        viewBox="0 0 132 132"
        className="h-[54px] w-[54px] shrink-0 overflow-visible sm:h-[64px] sm:w-[64px]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sealCrimson_${logoUid}`} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
            <stop offset="0%" stopColor="#b92a1e" />
            <stop offset="35%" stopColor="#9c1a13" />
            <stop offset="72%" stopColor="#7b130e" />
            <stop offset="100%" stopColor="#580d09" />
          </linearGradient>
          <linearGradient id={`bronzeGold_${logoUid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#dfbc89" />
            <stop offset="45%" stopColor="#a76f43" />
            <stop offset="100%" stopColor="#62321e" />
          </linearGradient>
          <linearGradient id={`anchorIron_${logoUid}`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#423531" />
            <stop offset="48%" stopColor="#261f1d" />
            <stop offset="85%" stopColor="#7c1d16" />
            <stop offset="100%" stopColor="#43100d" />
          </linearGradient>
          <linearGradient id={`nibLeft_${logoUid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8d3328" />
            <stop offset="55%" stopColor="#3e1b17" />
            <stop offset="100%" stopColor="#1e1513" />
          </linearGradient>
          <linearGradient id={`nibRight_${logoUid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c95b45" />
            <stop offset="50%" stopColor="#72231c" />
            <stop offset="100%" stopColor="#281816" />
          </linearGradient>
          <linearGradient id={`brushHair_${logoUid}`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#2c2422" />
            <stop offset="55%" stopColor="#1b1715" />
            <stop offset="100%" stopColor="#0f0d0c" />
          </linearGradient>
        </defs>

        {/* Corner sumi-ink splatters radiating behind the seal */}
        <g fill="#1c1715" opacity="0.92">
          {/* Top-left splatter */}
          <path d="M27 33 C20 26, 13 18, 9 12 C13 16, 18 20, 23 24 C20 18, 17 12, 16 8 C20 13, 24 19, 29 25 C28 19, 28 14, 29 11 C31 17, 33 23, 35 28 Z" />
          <circle cx="8" cy="21" r="1.4" />
          <circle cx="14" cy="7" r="1.1" />
          <circle cx="5" cy="14" r="0.9" />
          {/* Top-right splatter */}
          <path d="M98 28 C105 21, 113 13, 120 8 C116 14, 111 20, 106 25 C112 22, 119 19, 123 18 C117 22, 110 26, 104 31 C110 30, 116 30, 119 32 C113 33, 106 34, 101 35 Z" />
          <circle cx="123" cy="12" r="1.5" />
          <circle cx="126" cy="24" r="1.1" />
          <circle cx="115" cy="6" r="0.9" />
          {/* Bottom-left splatter */}
          <path d="M31 99 C24 106, 16 114, 10 120 C15 113, 20 107, 24 101 C18 104, 12 108, 7 109 C13 105, 19 101, 25 97 C19 98, 13 97, 9 96 C15 95, 22 94, 28 93 Z" />
          <circle cx="17" cy="121" r="1.4" />
          <circle cx="6" cy="102" r="1.1" />
          <circle cx="24" cy="117" r="0.9" />
          {/* Bottom-right splatter */}
          <path d="M97 98 C104 105, 113 113, 120 119 C114 113, 109 107, 104 101 C111 104, 117 108, 122 110 C116 106, 109 101, 103 97 C109 98, 114 98, 118 97 C112 95, 106 94, 101 93 Z" />
          <circle cx="110" cy="121" r="1.5" />
          <circle cx="124" cy="103" r="1.1" />
          <circle cx="98" cy="119" r="0.9" />
        </g>

        {/* Outer concentric crimson seal rings */}
        <circle
          cx="66"
          cy="66"
          r="53.5"
          stroke={`url(#sealCrimson_${logoUid})`}
          strokeWidth="2.4"
        />
        <circle
          cx="66"
          cy="66"
          r="46.2"
          stroke={`url(#sealCrimson_${logoUid})`}
          strokeWidth="9.5"
        />
        <circle
          cx="66"
          cy="66"
          r="39.5"
          stroke={`url(#sealCrimson_${logoUid})`}
          strokeWidth="2.1"
        />

        {/* Repeating traditional meander / hồi văn key-fret border motif */}
        <g stroke="#f6efe2" strokeWidth="1.25" strokeLinecap="square" strokeLinejoin="miter" opacity="0.88">
          {meanderAngles.map((deg) => (
            <path
              key={deg}
              d="M 59.5 16.5 H 72.5 V 22.8 H 63.2 V 19.3 H 68.8"
              transform={`rotate(${deg} 66 66)`}
            />
          ))}
        </g>

        {/* Anchor & Pi (π) emblem inside the seal */}
        <g>
          {/* Anchor top shackle ring (angled slightly right) */}
          <circle
            cx="79"
            cy="35"
            r="6.2"
            stroke={`url(#sealCrimson_${logoUid})`}
            strokeWidth="3.2"
          />
          <circle
            cx="79"
            cy="35"
            r="6.2"
            stroke="#e8c391"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />

          {/* Pi (π) symbol seated above the anchor crossbar */}
          <g fill={`url(#sealCrimson_${logoUid})`}>
            <rect x="57" y="34" width="13.5" height="2.6" rx="1.2" />
            <path d="M 60 36.2 H 62.6 V 47 H 59.8 Z" />
            <path d="M 65.8 36.2 H 68.4 V 45.2 C 68.4 46.2, 69.2 46.8, 70.2 46.4 L 70.8 48 C 68.2 48.8, 65.8 47.6, 65.8 45.2 Z" />
          </g>

          {/* Horizontal antique-bronze crossbar with rounded ball finials */}
          <path
            d="M 48 48.5 H 84"
            stroke={`url(#bronzeGold_${logoUid})`}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx="47.5" cy="48.5" r="2.9" fill={`url(#bronzeGold_${logoUid})`} />
          <circle cx="84.5" cy="48.5" r="2.9" fill={`url(#bronzeGold_${logoUid})`} />

          {/* Vertical anchor shaft */}
          <path
            d="M 63.2 48.5 H 68.8 L 69.5 91 H 62.5 Z"
            fill={`url(#anchorIron_${logoUid})`}
          />

          {/* Heavy anchor curved arms + barbed arrowhead flukes */}
          <path
            d="M 66 105.5 C 50 100.5, 39 90.5, 36.5 73 L 32 76.5 L 38 64 L 46.5 74 L 41.5 72.5 C 44 85.5, 53.5 93, 66 95.5 C 78.5 93, 88 85.5, 90.5 72.5 L 85.5 74 L 94 64 L 100 76.5 L 95.5 73 C 93 90.5, 82 100.5, 66 105.5 Z"
            fill={`url(#anchorIron_${logoUid})`}
            stroke="#9c1a13"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Subtle metallic crimson-gold specular edge on anchor flukes */}
          <path
            d="M 42 78 C 46 89, 55 96.5, 66 99 C 77 96.5, 86 89, 90 78"
            stroke="#c44432"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* Diagonal Fountain Pen Nib + Calligraphy Brush Hair (42 deg from bottom-left to top-right) */}
        <g transform="translate(65, 67) rotate(42) translate(-66, -66)">
          {/* Nib metallic drop shadow */}
          <path
            d="M 66 25 L 77.5 47.5 L 74.2 63.5 H 57.8 L 54.5 47.5 Z"
            fill="#161110"
            fillOpacity="0.35"
            transform="translate(1.5, 1.8)"
          />
          {/* Left nib bevel */}
          <path
            d="M 66 25 L 66 63.5 H 57.8 L 54.5 47.5 Z"
            fill={`url(#nibLeft_${logoUid})`}
            stroke="#241513"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Right nib bevel */}
          <path
            d="M 66 25 L 77.5 47.5 L 74.2 63.5 H 66 Z"
            fill={`url(#nibRight_${logoUid})`}
            stroke="#241513"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Crisp nib edge rim highlight */}
          <path
            d="M 55.8 47.5 L 66 26.8 L 76.2 47.5"
            stroke="#f0d3b2"
            strokeOpacity="0.72"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          {/* Nib ink slit & breather hole */}
          <line x1="66" y1="27" x2="66" y2="46.5" stroke="#181210" strokeWidth="1.5" />
          <line x1="66.7" y1="29" x2="66.7" y2="46.5" stroke="#f5e6d2" strokeOpacity="0.55" strokeWidth="0.7" />
          <circle cx="66" cy="49.5" r="2.7" fill="#f6efe2" stroke="#241513" strokeWidth="1.2" />

          {/* Ribbed crimson-gold collar / ferrule */}
          <rect
            x="56.5"
            y="62.5"
            width="19"
            height="4.2"
            rx="2"
            fill={`url(#sealCrimson_${logoUid})`}
            stroke="#e4bf91"
            strokeWidth="0.7"
          />
          <rect
            x="57.2"
            y="66.8"
            width="17.6"
            height="3.4"
            rx="1.6"
            fill={`url(#bronzeGold_${logoUid})`}
          />

          {/* Sweeping S-curved calligraphy brush hairs extending out bottom-left */}
          <path
            d="M 58 70.2 C 52.5 81, 52.5 94, 59 104.5 C 62 109.5, 63 113.5, 59.5 117.5 C 66.5 113.5, 72 106, 73.5 96.5 C 75 87, 74.5 77.5, 73.8 70.2 Z"
            fill={`url(#brushHair_${logoUid})`}
            stroke="#161210"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Silvery highlight streaks along the brush bristles */}
          <path
            d="M 62 72.5 C 58 82.5, 58.2 93.5, 62.5 103.5"
            stroke="#ede4d5"
            strokeOpacity="0.68"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M 66.2 72.5 C 64.5 82, 65 93, 66.5 103"
            stroke="#d7ccba"
            strokeOpacity="0.45"
            strokeWidth="1.0"
            strokeLinecap="round"
          />
          <path
            d="M 69.8 73 C 70.5 82, 70 90.5, 68.5 98"
            stroke="#f5efe4"
            strokeOpacity="0.4"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Hand-brushed calligraphy "InkBay" + crisp "ĐỌC · VIẾT · SỞ HỮU" with zero background */}
      <div className="flex flex-col leading-none">
        <div className="relative">
          <svg
            viewBox="0 0 212 60"
            className="h-[40px] w-auto overflow-visible sm:h-[48px]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`wordInk_${logoUid}`} x1="0" y1="0.1" x2="1" y2="0.85">
                <stop offset="0%" stopColor="#1f1916" />
                <stop offset="46%" stopColor="#2a1916" />
                <stop offset="68%" stopColor="#6c1812" />
                <stop offset="86%" stopColor="#2c1714" />
                <stop offset="100%" stopColor="#1b1614" />
              </linearGradient>
            </defs>

            <g fill={`url(#wordInk_${logoUid})`}>
              {/* Brush-stroke I */}
              <path d="M 3 10.5 C 12 8.2, 23 8.0, 30.5 9.8 C 32 10.3, 31.8 13.8, 28.5 14.3 C 21 15.2, 11 15.0, 4.5 14.2 C 2.2 13.8, 1.5 11.2, 3 10.5 Z" />
              <path d="M 14.2 12.8 C 13.8 22, 13.8 33, 13.2 41.8 C 13.0 43.8, 18.8 44.2, 19.6 41.8 C 20.2 32.5, 20.0 22, 19.6 12.8 Z" />

              {/* Brush-stroke n */}
              <path d="M 32.5 22.8 C 31.8 30, 31.5 37, 32.0 42.5 C 32.2 44.2, 36.8 44.0, 37.4 41.2 C 38.4 33.8, 42.0 27.6, 47.4 26.8 C 51.0 26.3, 52.2 30.2, 51.6 36.8 C 51.3 40.5, 52.8 43.6, 55.6 42.8 C 57.6 42.2, 58.2 39.2, 57.5 34.2 C 56.8 25.8, 54.0 21.4, 47.8 22.0 C 43.0 22.5, 39.2 26.0, 37.8 29.2 L 37.8 23.0 C 37.4 21.0, 32.8 21.2, 32.5 22.8 Z" />

              {/* Brush-stroke k */}
              <path d="M 66.2 7.5 C 64.5 18.5, 63.2 31.5, 62.6 42.2 C 62.5 44.0, 67.5 44.2, 68.4 41.8 C 69.2 30.5, 70.8 18.5, 72.2 9.0 C 72.5 6.8, 66.8 6.2, 66.2 7.5 Z" />
              <path d="M 85.2 20.5 C 79.0 24.5, 71.8 29.0, 67.6 31.6 C 73.5 35.2, 80.2 40.2, 86.2 43.2 C 88.8 44.4, 91.5 41.6, 89.0 39.2 C 83.8 35.8, 78.2 32.4, 73.6 30.2 C 78.8 27.2, 83.8 24.2, 87.8 22.4 C 89.6 21.4, 87.6 19.2, 85.2 20.5 Z" />

              {/* Brush-stroke B (rich ink + crimson highlight) */}
              <path d="M 101.8 9.8 C 100.8 20.2, 100.2 32.5, 100.4 42.8 C 100.8 44.6, 105.8 44.5, 106.4 42.2 C 106.8 31.5, 107.2 19.8, 107.6 11.2 C 107.6 9.2, 102.2 8.6, 101.8 9.8 Z" />
              <path d="M 95.8 12.6 C 107.2 8.0, 126.8 7.0, 130.5 14.2 C 133.2 19.4, 125.0 24.8, 114.2 27.2 C 127.0 27.8, 136.2 32.4, 134.2 38.8 C 131.6 44.8, 114.8 45.8, 103.0 43.2 C 101.8 41.2, 103.5 39.0, 107.2 39.6 C 116.8 40.8, 126.6 39.6, 128.0 35.6 C 129.0 32.0, 122.0 29.4, 110.8 29.8 C 108.8 29.8, 108.5 25.8, 111.2 24.8 C 119.8 22.4, 125.4 18.4, 124.4 14.8 C 122.8 11.0, 109.5 12.4, 98.5 15.6 C 96.0 16.4, 94.0 13.6, 95.8 12.6 Z" />

              {/* Brush-stroke a (hollow counter via fillRule evenodd) */}
              <path
                fillRule="evenodd"
                d="M 161.2 24.6 C 155.0 21.0, 144.8 23.0, 141.2 30.6 C 138.2 37.2, 142.2 44.2, 149.8 43.6 C 154.4 43.2, 158.0 40.2, 160.0 37.2 C 160.2 40.8, 161.6 43.8, 164.6 43.2 C 167.2 42.8, 167.2 39.2, 166.2 35.2 C 165.8 30.6, 166.2 26.2, 166.8 23.6 C 166.8 21.6, 162.2 22.0, 161.2 24.6 Z M 159.6 33.2 C 157.6 37.2, 154.0 39.6, 150.4 39.4 C 146.4 39.2, 145.2 34.6, 147.0 30.8 C 148.8 27.0, 154.4 26.0, 158.8 28.6 C 160.0 29.6, 160.2 31.4, 159.6 33.2 Z"
              />

              {/* Brush-stroke y with expressive descender tail */}
              <path d="M 176.5 22.8 C 175.8 29.0, 177.8 36.8, 181.8 38.8 C 185.4 40.6, 190.2 37.8, 193.8 33.2 C 193.2 42.5, 190.6 50.8, 187.0 55.8 C 184.4 59.4, 180.6 60.8, 178.4 58.6 C 176.8 57.0, 179.4 53.4, 182.0 54.4 C 183.2 54.8, 184.8 52.0, 186.4 48.0 C 188.0 43.8, 188.6 40.8, 189.0 38.8 C 185.0 42.4, 179.8 44.4, 176.2 41.4 C 171.6 37.8, 170.6 29.0, 171.8 22.8 C 172.2 20.8, 176.8 20.8, 176.5 22.8 Z" />
              <path d="M 193.2 22.4 C 192.6 28.6, 192.0 34.8, 192.0 38.8 L 197.2 36.8 C 198.0 30.6, 198.8 25.4, 199.2 22.4 C 199.2 20.4, 193.8 20.4, 193.2 22.4 Z" />
            </g>
          </svg>
          <span className="font-serif-literary -mt-1.5 block pl-1 text-[9.5px] font-semibold tracking-[0.11em] text-[#211c18] sm:-mt-2 sm:text-[11px]">
            ĐỌC · VIẾT · SỞ HỮU
          </span>
        </div>
      </div>
    </button>
  );
};

interface HeaderBarProps {
  inkBalance: number;
  unreadCount: number;
  onOpenWallet: () => void;
  onOpenNotifications: () => void;
  onLogoClick: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  inkBalance,
  unreadCount,
  onOpenWallet,
  onOpenNotifications,
  onLogoClick,
}) => {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-4xl items-center justify-between gap-2 px-4 pt-1.5 pb-1 sm:gap-4 sm:px-8 sm:pt-2">
      <InkBayLogo onClick={onLogoClick} />

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        {/* Hand-painted dark sumi-ink INK KHẢ DỤNG brush block */}
        <button
          type="button"
          onClick={onOpenWallet}
          className="relative flex min-h-[46px] flex-col justify-center px-4 py-1.5 text-left transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer"
        >
          <svg
            viewBox="0 0 180 54"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_2px_4px_rgba(24,20,16,0.22)]"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="sumiPool" cx="48%" cy="45%" r="65%">
                <stop offset="0%" stopColor="#35322e" />
                <stop offset="72%" stopColor="#262320" />
                <stop offset="100%" stopColor="#1b1917" />
              </radialGradient>
            </defs>
            <path
              d="M10 6 C38 4, 138 4, 168 5.5 C174 6.5, 176 12, 175.5 27 C175 41, 172.5 47.5, 166 48.5 C132 50, 38 50, 12 48.5 C5.5 47.5, 3.5 40, 4 27 C4.2 13, 5.5 7, 10 6 Z"
              fill="url(#sumiPool)"
              filter="url(#sumiBlockBrush)"
            />
          </svg>
          <span className="relative z-10 text-[10px] font-medium tracking-[0.07em] text-[#e7decb] whitespace-nowrap">
            INK KHẢ DỤNG
          </span>
          <span className="font-mono-web3 relative z-10 text-[13.5px] font-semibold text-[#faf4e8] whitespace-nowrap sm:text-[14px]">
            {inkBalance.toLocaleString('en-US')} INK
          </span>
        </button>

        {/* Clean dark Bell icon */}
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Thông báo"
          className="relative flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full text-[#24201c] transition-colors duration-150 hover:bg-[#352e27]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer"
        >
          <Bell className="h-6 w-6 fill-[#24201c] stroke-[#24201c]" />
          {unreadCount > 0 && (
            <span className="font-mono-web3 absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#a41d17] px-1 text-[9px] font-bold text-[#faf4e8]">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

/* Misty ink-wash mountain, pine trees & stream landscape backdrop (Ảnh 1) */
export const InkMountainBackdrop: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#f6efe2] select-none"
      aria-hidden="true"
    >
      <img
        src="/assets/aistudio/image_29213b05.png"
        alt=""
        className="h-full w-full object-cover object-[right_52%] opacity-95"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#f6efe2]/30 via-transparent to-[#f3ead8]/25" />
    </div>
  );
};

interface NavGiayDoShape {
  paperPath: string;
  leftStroke: string;
  topStroke: string;
  bottomStroke: string;
  rightCurl: string;
  vermilionFill: string;
  vermilionPool: string;
}

/* 5 distinct flowing, naturally torn giay do silhouettes modeled after compact_reads ("Đọc nhiều nhất") */
const NAV_GIAY_DO_SHAPES: NavGiayDoShape[] = [
  {
    paperPath:
      'M 5.5 6.8 C 40 8.5, 86 4.2, 124 5.2 C 138 5.6, 146 4.4, 151 6.2 C 147 22, 148 42, 150.5 61.5 C 122 64.2, 74 61.5, 36 63.6 C 18 64.6, 9 62.6, 4.8 63.2 C 7.2 44, 3.8 24, 5.5 6.8 Z',
    leftStroke: 'M 4.8 63.6 C 3.5 44, 6.8 23, 4.6 6.0 C 4.4 4.8, 7.2 4.8, 10.5 5.6',
    topStroke: 'M 5.5 6.4 C 40 8.5, 86 4.2, 124 5.2 C 138 5.6, 146 4.4, 152 6.0',
    bottomStroke: 'M 4.8 63.2 C 9 62.6, 18 64.6, 36 63.6 C 74 61.5, 122 64.2, 151.5 61.2',
    rightCurl: 'M 151 6.2 C 147 22, 148 42, 150.5 61.5',
    vermilionFill:
      'M 9 6.2 C 42 7.8, 88 4.4, 124 5.4 C 138 5.8, 145 5.0, 150 6.8 C 147 23, 148 43, 149.5 61 C 122 63.5, 74 61, 36 63 C 18 64, 9.5 62, 5.5 62.6 C 7.6 43, 4.5 23, 6 7.5 C 6.6 6.4, 7.8 6.2, 9 6.2 Z',
    vermilionPool:
      'M 18 14 C 52 12, 100 13, 134 14.5 C 139 17, 139 46, 133 54 C 98 56, 52 56, 19 54 C 13 51, 13 20, 18 14 Z',
  },
  {
    paperPath:
      'M 4.2 5.4 C 36 3.6, 84 7.0, 120 4.6 C 136 3.8, 144 5.4, 151.5 5.8 C 149 24, 151 44, 148.5 62.4 C 118 64.6, 72 61.8, 34 64.0 C 16 64.8, 8 62.8, 5.8 63.4 C 4.2 44, 6.2 24, 4.2 5.4 Z',
    leftStroke: 'M 6.2 63.8 C 4.0 44, 6.4 24, 3.8 5.2 C 3.5 3.8, 6.5 3.8, 9.8 4.8',
    topStroke: 'M 4.2 5.2 C 36 3.6, 84 7.0, 120 4.6 C 136 3.8, 144 5.4, 152.2 5.4',
    bottomStroke: 'M 5.8 63.4 C 8 62.8, 16 64.8, 34 64.0 C 72 61.8, 118 64.6, 149.8 62.0',
    rightCurl: 'M 151.5 5.8 C 149 24, 151 44, 148.5 62.4',
    vermilionFill:
      'M 8.5 5.2 C 38 3.8, 84 6.6, 120 4.8 C 136 4.0, 144 5.4, 150.5 6.0 C 148.5 24, 150 44, 147.8 62 C 118 64, 72 61.5, 34 63.5 C 16 64.2, 8.5 62.4, 6.2 62.8 C 4.8 44, 6.8 24, 5.0 6.8 C 5.8 5.6, 7.0 5.3, 8.5 5.2 Z',
    vermilionPool:
      'M 17 13.5 C 50 14.5, 98 12.5, 133 14 C 138 17, 137 46, 132 54.5 C 96 56.5, 50 55.5, 18 54 C 13 50, 14 19, 17 13.5 Z',
  },
  {
    paperPath:
      'M 6.2 6.0 C 44 7.4, 90 4.0, 128 5.8 C 140 6.4, 147 4.6, 150.8 6.4 C 147.5 25, 149.5 43, 151.2 61.8 C 120 63.4, 70 64.4, 32 62.4 C 16 61.6, 8 63.4, 4.6 62.6 C 7.4 43, 4.4 23, 6.2 6.0 Z',
    leftStroke: 'M 4.6 63.0 C 7.2 43, 4.4 23, 5.8 5.4 C 5.4 4.0, 8.0 4.2, 11.2 5.2',
    topStroke: 'M 6.2 5.8 C 44 7.4, 90 4.0, 128 5.8 C 140 6.4, 147 4.6, 151.6 6.2',
    bottomStroke: 'M 4.6 62.6 C 8 63.4, 16 61.6, 32 62.4 C 70 64.4, 120 63.4, 151.8 61.4',
    rightCurl: 'M 150.8 6.4 C 147.5 25, 149.5 43, 151.2 61.8',
    vermilionFill:
      'M 9.2 5.8 C 44 7.2, 90 4.2, 128 5.8 C 140 6.2, 146 4.8, 150 6.4 C 147 25, 148.8 43, 150.2 61.4 C 120 63, 70 63.8, 32 62 C 16 61.4, 8.5 63, 5.4 62.2 C 7.8 43, 5.0 23, 6.8 6.8 C 7.4 6.0, 8.2 5.8, 9.2 5.8 Z',
    vermilionPool:
      'M 18.5 14 C 54 12.5, 102 14, 134 15 C 139 18, 138 47, 133 54.5 C 98 56, 50 56.5, 18.5 54 C 14 51, 14 20, 18.5 14 Z',
  },
  {
    paperPath:
      'M 4.8 6.4 C 38 4.4, 82 4.6, 118 6.6 C 134 7.4, 143 4.8, 151.2 5.6 C 148 23, 147 42, 150.2 62.2 C 116 64.6, 68 62.0, 30 63.8 C 14 64.4, 8 62.4, 5.2 63.0 C 3.8 43, 6.4 23, 4.8 6.4 Z',
    leftStroke: 'M 5.4 63.4 C 3.6 43, 6.4 23, 4.4 5.8 C 4.0 4.4, 6.8 4.2, 10.2 5.0',
    topStroke: 'M 4.8 6.0 C 38 4.4, 82 4.6, 118 6.6 C 134 7.4, 143 4.8, 152.0 5.4',
    bottomStroke: 'M 5.2 63.0 C 8 62.4, 14 64.4, 30 63.8 C 68 62.0, 116 64.6, 151.0 61.8',
    rightCurl: 'M 151.2 5.6 C 148 23, 147 42, 150.2 62.2',
    vermilionFill:
      'M 8.6 6.0 C 38 4.6, 82 4.8, 118 6.4 C 134 7.2, 143 5.0, 150.2 5.8 C 147.6 23, 146.8 42, 149.6 61.8 C 116 64, 68 61.8, 30 63.2 C 14 63.8, 8.5 62, 5.8 62.6 C 4.4 43, 6.8 23, 5.4 7.2 C 6.2 6.2, 7.4 6.0, 8.6 6.0 Z',
    vermilionPool:
      'M 17.5 14 C 52 13, 98 13.5, 132 14.5 C 137 17, 137 46, 132 54.5 C 96 56, 50 55.5, 18 54 C 13 51, 14 20, 17.5 14 Z',
  },
  {
    paperPath:
      'M 5.8 5.2 C 42 6.8, 88 3.6, 126 4.8 C 139 5.2, 146 3.8, 150.8 6.0 C 148.5 22, 150.5 41, 148.0 61.6 C 118 63.6, 74 64.6, 36 62.2 C 18 61.2, 9 63.2, 4.8 62.8 C 6.8 43, 4.0 23, 5.8 5.2 Z',
    leftStroke: 'M 4.8 63.2 C 6.8 43, 3.8 23, 5.2 4.8 C 4.8 3.6, 7.6 3.8, 10.8 4.6',
    topStroke: 'M 5.8 5.0 C 42 6.8, 88 3.6, 126 4.8 C 139 5.2, 146 3.8, 151.6 5.6',
    bottomStroke: 'M 4.8 62.8 C 9 63.2, 18 61.2, 36 62.2 C 74 64.6, 118 63.6, 149.2 61.2',
    rightCurl: 'M 150.8 6.0 C 148.5 22, 150.5 41, 148.0 61.6',
    vermilionFill:
      'M 8.8 5.2 C 42 6.6, 88 3.8, 126 4.8 C 139 5.2, 146 4.0, 149.8 6.0 C 147.8 22, 149.6 41, 147.2 61.2 C 118 63.2, 74 64, 36 61.8 C 18 61, 9.2 62.8, 5.6 62.4 C 7.2 43, 4.6 23, 6.4 6.2 C 7.0 5.4, 7.8 5.2, 8.8 5.2 Z',
    vermilionPool:
      'M 18 13.5 C 54 13, 100 12.5, 133 14 C 138 17, 138 45, 132 53.5 C 98 55.5, 52 56, 18 53.5 C 13 50, 14 19, 18 13.5 Z',
  },
];

interface BottomScrollNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

export const BottomScrollNav: React.FC<BottomScrollNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const [pressedTab, setPressedTab] = React.useState<TabKey | null>(null);
  const pressTimerRef = React.useRef<number | null>(null);
  const navId = React.useId().replace(/:/g, '');

  React.useEffect(() => {
    return () => {
      if (pressTimerRef.current !== null) {
        window.clearTimeout(pressTimerRef.current);
      }
    };
  }, []);

  const handleSelectTab = (key: TabKey) => {
    setPressedTab(key);
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
    }
    pressTimerRef.current = window.setTimeout(() => {
      setPressedTab(null);
    }, 280);
    onSelectTab(key);
  };

  const navItems: {
    key: TabKey;
    label: string;
    renderIcon: (isActive: boolean) => React.ReactNode;
  }[] = [
    {
      key: 'kham_pha',
      label: 'Khám phá',
      renderIcon: (isActive) => {
        const ink = isActive ? '#fdf8ee' : '#1a1714';
        const innerFill = isActive ? '#9c1811' : '#f4ead6';
        return (
          <svg viewBox="0 0 32 32" className="h-[25px] w-[25px] sm:h-7 sm:w-7" fill="none">
            <g filter={isActive ? 'url(#inkBrushFilter)' : undefined}>
              <circle cx="16" cy="16" r="10.8" stroke={ink} strokeWidth="2.0" />
              <path
                d="M16 5.5V7.5M16 24.5V26.5M5.5 16H7.5M24.5 16H26.5"
                stroke={ink}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M21.2 10.8L18.1 18.1L13.9 13.9L21.2 10.8Z"
                fill={ink}
                stroke={ink}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M10.8 21.2L13.9 13.9L18.1 18.1L10.8 21.2Z"
                fill={innerFill}
                stroke={ink}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="16" r="1.25" fill={innerFill} stroke={ink} strokeWidth="0.9" />
            </g>
          </svg>
        );
      },
    },
    {
      key: 'tu_sach',
      label: 'Tủ sách',
      renderIcon: (isActive) => {
        const ink = isActive ? '#fdf8ee' : '#1a1714';
        const pageFill = isActive ? '#9c1811' : '#f4ead6';
        return (
          <svg viewBox="0 0 32 32" className="h-[25px] w-[25px] sm:h-7 sm:w-7" fill="none">
            <g filter={isActive ? 'url(#inkBrushFilter)' : undefined}>
              <path
                d="M3.4 9.5V23.4C7.5 22.4 11.8 22.8 16 24.7C20.2 22.8 24.5 22.4 28.6 23.4V9.5"
                stroke={ink}
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4.8 7.8C8.2 6.6 12.2 7.0 16 9.2C19.8 7.0 23.8 6.6 27.2 7.8V21.7C23.8 20.6 19.8 21.0 16 23.0C12.2 21.0 8.2 20.6 4.8 21.7V7.8Z"
                fill={pageFill}
                fillOpacity={isActive ? '0.28' : '0.45'}
                stroke={ink}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <line x1="16" y1="9.2" x2="16" y2="23.0" stroke={ink} strokeWidth="1.75" />
              <path
                d="M7.4 10.6C9.6 10.1 11.8 10.3 13.7 11.1M7.4 13.3C9.6 12.8 11.8 13.0 13.7 13.8M7.4 16.0C9.6 15.5 11.8 15.7 13.7 16.5M7.4 18.7C9.6 18.2 11.8 18.4 13.7 19.2"
                stroke={ink}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M18.3 11.1C20.2 10.3 22.4 10.1 24.6 10.6M18.3 13.8C20.2 13.0 22.4 12.8 24.6 13.3M18.3 16.5C20.2 15.7 22.4 15.5 24.6 16.0M18.3 19.2C20.2 18.4 22.4 18.2 24.6 18.7"
                stroke={ink}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          </svg>
        );
      },
    },
    {
      key: 'sang_tac',
      label: 'Sáng tác',
      renderIcon: (isActive) => {
        const ink = isActive ? '#fdf8ee' : '#1a1714';
        const inner = isActive ? '#9c1811' : '#f4ead6';
        return (
          <svg viewBox="0 0 32 32" className="h-[25px] w-[25px] sm:h-7 sm:w-7" fill="none">
            <g filter={isActive ? 'url(#inkBrushFilter)' : undefined}>
              <path
                d="M25.2 5.4C26.0 4.6 27.3 5.9 26.5 6.8L15.4 18.2L13.6 16.4L25.2 5.4Z"
                fill={inner}
                fillOpacity={isActive ? '0.32' : '0.55'}
                stroke={ink}
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M12.6 15.5L16.3 19.2L15.0 20.5L11.3 16.8L12.6 15.5Z"
                fill={inner}
                stroke={ink}
                strokeWidth="1.65"
                strokeLinejoin="round"
              />
              <path
                d="M11.3 16.8C9.0 18.3 7.6 20.8 6.9 23.2C6.4 24.8 5.6 26.1 4.7 26.9C6.2 26.6 8.3 25.8 10.1 24.7C12.3 23.4 13.9 22.0 15.0 20.5L11.3 16.8Z"
                fill={ink}
                stroke={ink}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path
                d="M10.8 19.3C9.6 20.4 8.7 21.8 8.0 23.2"
                stroke={inner}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </g>
          </svg>
        );
      },
    },
    {
      key: 'vi',
      label: 'Ví',
      renderIcon: (isActive) => {
        const ink = isActive ? '#fdf8ee' : '#1a1714';
        const bodyFill = isActive ? '#9c1811' : '#f4ead6';
        const claspFill = isActive ? '#a41d17' : '#f0e2c6';
        return (
          <svg viewBox="0 0 32 32" className="h-[25px] w-[25px] sm:h-7 sm:w-7" fill="none">
            <g filter={isActive ? 'url(#inkBrushFilter)' : undefined}>
              <path
                d="M6.8 9.2V7.2C6.8 6.2 7.6 5.5 8.6 5.6L21.4 6.8C22.3 6.9 23.0 7.6 23.0 8.5V9.2"
                stroke={ink}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="4.8"
                y="9.2"
                width="20.4"
                height="15.0"
                rx="2.8"
                fill={bodyFill}
                fillOpacity={isActive ? '0.28' : '0.45'}
                stroke={ink}
                strokeWidth="1.85"
              />
              <rect
                x="18.2"
                y="14.2"
                width="8.6"
                height="5.2"
                rx="2.2"
                fill={claspFill}
                stroke={ink}
                strokeWidth="1.8"
              />
              <circle cx="21.5" cy="16.8" r="1.25" fill={ink} />
            </g>
          </svg>
        );
      },
    },
    {
      key: 'ho_so',
      label: 'Hồ sơ',
      renderIcon: (isActive) => {
        const ink = isActive ? '#fdf8ee' : '#1a1714';
        return (
          <svg viewBox="0 0 32 32" className="h-[25px] w-[25px] sm:h-7 sm:w-7" fill="none">
            <g filter={isActive ? 'url(#inkBrushFilter)' : undefined}>
              <circle cx="16" cy="10.8" r="4.5" stroke={ink} strokeWidth="2.0" />
              <path
                d="M7.0 24.6C7.8 19.3 11.4 17.0 16 17.0C20.6 17.0 24.2 19.3 25.0 24.6"
                stroke={ink}
                strokeWidth="2.0"
                strokeLinecap="round"
              />
            </g>
          </svg>
        );
      },
    },
  ];

  const subtleTilts = ['-0.45deg', '0.35deg', '-0.25deg', '0.4deg', '-0.35deg'];

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-40 px-1.5 pb-2 pt-1 sm:px-6 sm:pb-3"
    >
      <div className="mx-auto grid w-full max-w-4xl grid-cols-5 items-end gap-1 sm:gap-2.5">
        {navItems.map((item, idx) => {
          const isActive = activeTab === item.key;
          const isPressed = pressedTab === item.key;
          const shape = NAV_GIAY_DO_SHAPES[idx];

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectTab(item.key)}
              style={{ transform: isPressed ? 'scale(0.95)' : `rotate(${subtleTilts[idx]})` }}
              className="group relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1.5 py-2 transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.94] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a41d17] cursor-pointer sm:min-h-[64px] sm:px-3"
            >
              {/* Flowing, naturally torn giay do piece per section (modeled after "Đọc nhiều nhất") */}
              <svg
                viewBox="0 0 156 70"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_3px_5px_rgba(38,26,12,0.18)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={`navPaper_${navId}_${idx}`} x1="0" y1="0" x2="1" y2="0.1">
                    <stop offset="0%" stopColor="#d3b482" />
                    <stop offset="10%" stopColor="#e7d1aa" />
                    <stop offset="50%" stopColor="#f0e1c4" />
                    <stop offset="88%" stopColor="#e6cea4" />
                    <stop offset="100%" stopColor="#ceb07c" />
                  </linearGradient>
                  <linearGradient id={`navCurlShade_${navId}_${idx}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6a4f2a" stopOpacity="0.24" />
                    <stop offset="7%" stopColor="#6a4f2a" stopOpacity="0" />
                    <stop offset="91%" stopColor="#6a4f2a" stopOpacity="0" />
                    <stop offset="100%" stopColor="#6a4f2a" stopOpacity="0.28" />
                  </linearGradient>
                  <linearGradient id={`navVermilion_${navId}_${idx}`} x1="0" y1="0" x2="1" y2="0.15">
                    <stop offset="0%" stopColor="#94160f" />
                    <stop offset="22%" stopColor="#ad2017" />
                    <stop offset="56%" stopColor="#9c1811" />
                    <stop offset="85%" stopColor="#a71d14" />
                    <stop offset="100%" stopColor="#89130c" />
                  </linearGradient>
                </defs>

                {/* Torn giay do parchment silhouette */}
                <path d={shape.paperPath} fill={`url(#navPaper_${navId}_${idx})`} />
                <path d={shape.paperPath} fill={`url(#navCurlShade_${navId}_${idx})`} />

                {isActive ? (
                  <>
                    {/* Vivid vermilion red brush stroke matching the active filter pills above language row */}
                    <path
                      d={shape.vermilionFill}
                      fill={`url(#navVermilion_${navId}_${idx})`}
                      filter="url(#vermilionCalligraphy)"
                    />
                    <path
                      d={shape.vermilionPool}
                      fill="#7d110b"
                      fillOpacity={isPressed ? '0.32' : '0.22'}
                    />
                    <circle cx="3.8" cy="20" r="1.15" fill="#9c1811" opacity="0.65" />
                    <circle cx="152.2" cy="22" r="1.05" fill="#8e140d" opacity="0.58" />
                    <circle cx="149.8" cy="52" r="0.95" fill="#9c1811" opacity="0.52" />
                  </>
                ) : (
                  <>
                    {/* Black sumi-ink dry-brush borders echoing "Đọc nhiều nhất" torn edge strokes */}
                    <path
                      d={shape.leftStroke}
                      stroke="#1c1814"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      fill="none"
                      filter="url(#sumiDryBrush)"
                    />
                    <path
                      d={shape.topStroke}
                      stroke="#211c17"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      fill="none"
                      filter="url(#sumiDryBrush)"
                    />
                    <path
                      d={shape.bottomStroke}
                      stroke="#221d18"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      fill="none"
                      filter="url(#sumiDryBrush)"
                    />
                    <path
                      d={shape.rightCurl}
                      stroke="#463b2f"
                      strokeOpacity="0.52"
                      strokeWidth="1.25"
                      strokeDasharray="7 3 4 5"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                )}
              </svg>

              <span
                className={`relative z-10 flex items-center justify-center transition-transform duration-150 ${
                  isPressed ? 'scale-95' : 'group-hover:scale-[1.05]'
                }`}
              >
                {item.renderIcon(isActive)}
              </span>
              <span
                className={`font-serif-literary relative z-10 text-[11.5px] leading-tight whitespace-nowrap sm:text-[13px] ${
                  isActive ? 'font-semibold text-[#fdf8ee]' : 'font-medium text-[#1e1b18]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

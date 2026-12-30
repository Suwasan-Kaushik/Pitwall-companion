import React from 'react';

interface PitWallLogoProps {
  className?: string;
  size?: number;
}

export const PitWallLogo: React.FC<PitWallLogoProps> = ({
  className = 'w-8 h-8',
  size,
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-xl overflow-hidden shadow-glow-red/25 border border-slate-700/60 bg-[#0A0A0C] shrink-0 select-none ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <svg
        viewBox="0 0 1024 1024"
        className="w-full h-full object-cover block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="pwNavBgGlow" cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#141926" />
            <stop offset="50%" stopColor="#0c0e14" />
            <stop offset="100%" stopColor="#06070a" />
          </radialGradient>

          <linearGradient id="pwNavRedP" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF2A4B" />
            <stop offset="45%" stopColor="#E10600" />
            <stop offset="100%" stopColor="#A80000" />
          </linearGradient>

          <linearGradient id="pwNavWhiteW" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          <linearGradient id="pwNavCyanPulse" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00C8FF" />
            <stop offset="50%" stopColor="#00F0FF" />
            <stop offset="100%" stopColor="#70FFFF" />
          </linearGradient>
        </defs>

        {/* Solid Dark Background */}
        <rect width="1024" height="1024" fill="#0A0A0C" />
        <rect width="1024" height="1024" fill="url(#pwNavBgGlow)" />

        {/* Ambient Halos */}
        <circle cx="340" cy="420" r="260" fill="#E10600" opacity="0.22" />
        <circle cx="700" cy="560" r="280" fill="#00F0FF" opacity="0.16" />

        {/* Monogram Group with 14-Degree Racing Slant */}
        <g transform="translate(512, 512) skewX(-14) translate(-512, -512)">
          {/* Shadows */}
          <g opacity="0.4" transform="translate(10, 16)">
            <path
              d="M 185 230 L 400 230 C 465 230 495 260 495 365 C 495 470 460 500 400 500 L 295 500 L 295 794 L 185 794 Z M 295 325 L 390 325 C 420 325 435 340 435 365 C 435 400 420 415 390 415 L 295 415 Z"
              fill="#000000"
            />
            <polygon
              points="465,230 550,794 635,794 695,440 755,794 840,794 925,230 830,230 785,620 730,280 660,280 605,620 560,230"
              fill="#000000"
            />
          </g>

          {/* Capital "P" in Bold Racing Red */}
          <path
            d="M 185 230 L 405 230 C 468 230 500 262 500 365 C 500 468 468 505 405 505 L 295 505 L 295 794 L 185 794 Z M 295 325 L 395 325 C 425 325 440 338 440 365 C 440 398 425 415 395 415 L 295 415 Z"
            fill="url(#pwNavRedP)"
          />

          {/* "P" Chamfer Highlight */}
          <polygon points="185,230 405,230 440,250 205,250" fill="#FF8599" opacity="0.4" />

          {/* Capital "W" in High-Contrast Crisp White/Silver */}
          <polygon
            points="465,230 550,794 635,794 695,440 755,794 840,794 925,230 830,230 785,620 730,280 660,280 605,620 560,230"
            fill="url(#pwNavWhiteW)"
          />

          {/* "W" Wing Chamfer */}
          <polygon points="830,230 925,230 900,265 820,265" fill="#FFFFFF" opacity="0.7" />

          {/* Razor Velocity Slit */}
          <polygon points="150,622 950,568 950,598 150,652" fill="#0A0A0C" />

          {/* Electric Cyan Telemetry Pulse Line (#00F0FF) */}
          <path
            d="M 140 660 L 320 635 L 430 622 L 490 545 L 530 665 L 570 580 L 615 620 L 730 600 L 820 645 L 940 610"
            stroke="#00F0FF"
            strokeWidth="24"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.45"
            fill="none"
          />
          <path
            d="M 140 660 L 320 635 L 430 622 L 490 545 L 530 665 L 570 580 L 615 620 L 730 600 L 820 645 L 940 610"
            stroke="url(#pwNavCyanPulse)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Pulse Nodes */}
          <circle cx="490" cy="545" r="9" fill="#FFFFFF" />
          <circle cx="530" cy="665" r="8" fill="#00F0FF" />
          <circle cx="570" cy="580" r="9" fill="#FFFFFF" />

          {/* Racing Red Apex Triangle */}
          <polygon points="695,385 715,425 675,425" fill="#E10600" />
        </g>
      </svg>
    </div>
  );
};

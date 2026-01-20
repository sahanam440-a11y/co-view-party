export const MountainSilhouette = () => {
  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none overflow-hidden">
      <svg
        viewBox="0 0 1440 320"
        className="w-full h-auto min-h-[200px] md:min-h-[280px] lg:min-h-[320px]"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Mountain gradients */}
          <linearGradient id="mountain-back" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
          </linearGradient>
          
          <linearGradient id="mountain-mid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--secondary))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(var(--secondary))" stopOpacity="0.25" />
          </linearGradient>
          
          <linearGradient id="mountain-front" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.15" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.08" />
          </linearGradient>

          {/* Snow caps gradient */}
          <linearGradient id="snow-cap" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--background))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--background))" stopOpacity="0" />
          </linearGradient>

          {/* Stars filter */}
          <filter id="mountain-glow">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
          </filter>
        </defs>

        {/* Back mountain range - tallest, furthest */}
        <path
          d="M0,320 L0,180 L80,140 L160,170 L240,100 L320,150 L400,80 L480,130 L560,60 L640,120 L720,90 L800,140 L880,70 L960,130 L1040,85 L1120,145 L1200,95 L1280,155 L1360,110 L1440,160 L1440,320 Z"
          fill="url(#mountain-back)"
          className="animate-mountain-subtle"
        />

        {/* Snow caps on back mountains */}
        <path
          d="M240,100 L260,115 L220,115 Z M400,80 L425,100 L375,100 Z M560,60 L590,85 L530,85 Z M720,90 L745,110 L695,110 Z M880,70 L910,95 L850,95 Z M1040,85 L1065,105 L1015,105 Z M1200,95 L1225,115 L1175,115 Z"
          fill="url(#snow-cap)"
          opacity="0.6"
        />

        {/* Middle mountain range */}
        <path
          d="M0,320 L0,220 L100,180 L200,210 L300,160 L400,200 L500,140 L600,190 L700,150 L800,195 L900,155 L1000,200 L1100,165 L1200,205 L1300,170 L1440,210 L1440,320 Z"
          fill="url(#mountain-mid)"
          className="animate-mountain-subtle"
          style={{ animationDelay: '0.5s' }}
        />

        {/* Snow caps on middle mountains */}
        <path
          d="M300,160 L320,175 L280,175 Z M500,140 L525,160 L475,160 Z M700,150 L720,165 L680,165 Z M900,155 L920,170 L880,170 Z M1100,165 L1120,180 L1080,180 Z"
          fill="url(#snow-cap)"
          opacity="0.4"
        />

        {/* Front mountain range - closest, darkest */}
        <path
          d="M0,320 L0,250 L120,220 L240,260 L360,210 L480,250 L600,200 L720,240 L840,195 L960,245 L1080,210 L1200,255 L1320,215 L1440,260 L1440,320 Z"
          fill="url(#mountain-front)"
          className="animate-mountain-subtle"
          style={{ animationDelay: '1s' }}
        />

        {/* Trees silhouette on front mountains */}
        <g fill="hsl(var(--foreground))" opacity="0.08">
          {/* Tree clusters */}
          <path d="M50,260 L55,240 L60,260 Z" />
          <path d="M60,260 L67,235 L74,260 Z" />
          <path d="M70,260 L78,230 L86,260 Z" />
          
          <path d="M200,265 L207,245 L214,265 Z" />
          <path d="M210,265 L219,240 L228,265 Z" />
          
          <path d="M400,255 L408,235 L416,255 Z" />
          <path d="M410,255 L420,230 L430,255 Z" />
          <path d="M420,255 L432,225 L444,255 Z" />
          
          <path d="M620,245 L630,220 L640,245 Z" />
          <path d="M635,245 L647,215 L659,245 Z" />
          
          <path d="M850,250 L858,230 L866,250 Z" />
          <path d="M860,250 L870,225 L880,250 Z" />
          <path d="M870,250 L882,220 L894,250 Z" />
          
          <path d="M1050,260 L1060,240 L1070,260 Z" />
          <path d="M1065,260 L1077,235 L1089,260 Z" />
          
          <path d="M1250,265 L1260,245 L1270,265 Z" />
          <path d="M1265,265 L1278,238 L1291,265 Z" />
          <path d="M1280,265 L1295,232 L1310,265 Z" />
        </g>

        {/* Twinkling stars above mountains */}
        <g className="animate-twinkle">
          <circle cx="150" cy="100" r="1.5" fill="hsl(var(--foreground))" opacity="0.4" />
          <circle cx="350" cy="50" r="1" fill="hsl(var(--foreground))" opacity="0.3" />
          <circle cx="550" cy="80" r="1.2" fill="hsl(var(--foreground))" opacity="0.35" />
          <circle cx="750" cy="40" r="1.5" fill="hsl(var(--foreground))" opacity="0.4" />
          <circle cx="950" cy="70" r="1" fill="hsl(var(--foreground))" opacity="0.3" />
          <circle cx="1150" cy="55" r="1.3" fill="hsl(var(--foreground))" opacity="0.35" />
          <circle cx="1350" cy="85" r="1" fill="hsl(var(--foreground))" opacity="0.3" />
        </g>
      </svg>
    </div>
  );
};

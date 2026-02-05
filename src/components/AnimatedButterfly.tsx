import { cn } from '@/lib/utils';

interface AnimatedButterflyProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AnimatedButterfly = ({ className, size = 'lg' }: AnimatedButterflyProps) => {
  const sizeClasses = {
    sm: 'w-20 h-20',
    md: 'w-28 h-28',
    lg: 'w-36 h-36 md:w-44 md:h-44 lg:w-52 lg:h-52',
  };

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      {/* Multi-layer glow effects */}
      <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl scale-[2] animate-pulse" />
      <div className="absolute inset-0 bg-secondary/15 rounded-full blur-2xl scale-150 animate-pulse" style={{ animationDelay: '0.5s' }} />
      
      {/* SVG Butterfly */}
      <svg
        viewBox="0 0 120 100"
        className="relative w-full h-full"
        style={{ 
          filter: 'drop-shadow(0 0 15px hsl(212 26% 83% / 0.5)) drop-shadow(0 0 30px hsl(215 19% 34% / 0.3))'
        }}
      >
        <defs>
          {/* Main wing gradient - matches theme primary/secondary */}
          <linearGradient id="wingGradientMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(212, 26%, 83%)" />
            <stop offset="40%" stopColor="hsl(215, 19%, 65%)" />
            <stop offset="70%" stopColor="hsl(215, 19%, 34%)" />
            <stop offset="100%" stopColor="hsl(216, 19%, 26%)" />
          </linearGradient>
          
          {/* Inner wing gradient - lighter */}
          <linearGradient id="wingGradientInner" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0.9" />
            <stop offset="50%" stopColor="hsl(212, 26%, 83%)" stopOpacity="0.7" />
            <stop offset="100%" stopColor="hsl(215, 20%, 65%)" stopOpacity="0.5" />
          </linearGradient>
          
          {/* Shimmer effect */}
          <linearGradient id="shimmerEffect" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0" />
            <stop offset="30%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0.6" />
            <stop offset="50%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0.8" />
            <stop offset="70%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0" />
          </linearGradient>
          
          {/* Radial glow for spots */}
          <radialGradient id="spotGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(210, 40%, 98%)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(212, 26%, 83%)" stopOpacity="0.3" />
          </radialGradient>
          
          {/* Glow filter */}
          <filter id="butterflyGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          {/* Soft shadow filter */}
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="hsl(222, 47%, 11%)" floodOpacity="0.3"/>
          </filter>
        </defs>
        
        {/* === LEFT WINGS === */}
        {/* Left Upper Wing */}
        <g className="origin-[60px_50px] animate-wing-flap">
          {/* Main wing shape */}
          <path
            d="M60 50 
               C50 40, 35 25, 20 20 
               C10 18, 5 30, 8 42 
               C12 55, 25 65, 40 62 
               C50 60, 55 55, 60 50"
            fill="url(#wingGradientMain)"
            filter="url(#butterflyGlow)"
          />
          {/* Wing inner detail */}
          <path
            d="M58 50 
               C50 42, 38 30, 25 27 
               C18 26, 15 35, 18 44 
               C22 54, 35 60, 45 58 
               C52 56, 55 53, 58 50"
            fill="url(#wingGradientInner)"
            opacity="0.7"
          />
          {/* Shimmer overlay */}
          <path
            d="M55 48 C48 42, 40 35, 30 32 C25 35, 28 45, 38 50 C45 52, 50 50, 55 48"
            fill="url(#shimmerEffect)"
            opacity="0.5"
          />
          {/* Decorative spots */}
          <circle cx="28" cy="35" r="5" fill="url(#spotGlow)" opacity="0.8" />
          <circle cx="22" cy="45" r="3.5" fill="url(#spotGlow)" opacity="0.6" />
          <circle cx="35" cy="28" r="2.5" fill="url(#spotGlow)" opacity="0.5" />
        </g>
        
        {/* Left Lower Wing */}
        <g className="origin-[60px_50px] animate-wing-flap" style={{ animationDelay: '0.03s' }}>
          <path
            d="M60 50 
               C52 55, 40 62, 30 72 
               C25 78, 28 85, 38 84 
               C50 82, 55 70, 58 60 
               C59 55, 60 52, 60 50"
            fill="url(#wingGradientMain)"
            filter="url(#butterflyGlow)"
            opacity="0.9"
          />
          <path
            d="M58 52 
               C52 56, 42 62, 35 70 
               C32 74, 35 78, 42 77 
               C50 75, 54 66, 56 58 
               C57 55, 58 53, 58 52"
            fill="url(#wingGradientInner)"
            opacity="0.6"
          />
          <circle cx="38" cy="68" r="4" fill="url(#spotGlow)" opacity="0.7" />
          <circle cx="45" cy="60" r="2.5" fill="url(#spotGlow)" opacity="0.5" />
        </g>
        
        {/* === RIGHT WINGS === */}
        {/* Right Upper Wing */}
        <g className="origin-[60px_50px] animate-wing-flap-right">
          <path
            d="M60 50 
               C70 40, 85 25, 100 20 
               C110 18, 115 30, 112 42 
               C108 55, 95 65, 80 62 
               C70 60, 65 55, 60 50"
            fill="url(#wingGradientMain)"
            filter="url(#butterflyGlow)"
          />
          <path
            d="M62 50 
               C70 42, 82 30, 95 27 
               C102 26, 105 35, 102 44 
               C98 54, 85 60, 75 58 
               C68 56, 65 53, 62 50"
            fill="url(#wingGradientInner)"
            opacity="0.7"
          />
          <path
            d="M65 48 C72 42, 80 35, 90 32 C95 35, 92 45, 82 50 C75 52, 70 50, 65 48"
            fill="url(#shimmerEffect)"
            opacity="0.5"
          />
          <circle cx="92" cy="35" r="5" fill="url(#spotGlow)" opacity="0.8" />
          <circle cx="98" cy="45" r="3.5" fill="url(#spotGlow)" opacity="0.6" />
          <circle cx="85" cy="28" r="2.5" fill="url(#spotGlow)" opacity="0.5" />
        </g>
        
        {/* Right Lower Wing */}
        <g className="origin-[60px_50px] animate-wing-flap-right" style={{ animationDelay: '0.03s' }}>
          <path
            d="M60 50 
               C68 55, 80 62, 90 72 
               C95 78, 92 85, 82 84 
               C70 82, 65 70, 62 60 
               C61 55, 60 52, 60 50"
            fill="url(#wingGradientMain)"
            filter="url(#butterflyGlow)"
            opacity="0.9"
          />
          <path
            d="M62 52 
               C68 56, 78 62, 85 70 
               C88 74, 85 78, 78 77 
               C70 75, 66 66, 64 58 
               C63 55, 62 53, 62 52"
            fill="url(#wingGradientInner)"
            opacity="0.6"
          />
          <circle cx="82" cy="68" r="4" fill="url(#spotGlow)" opacity="0.7" />
          <circle cx="75" cy="60" r="2.5" fill="url(#spotGlow)" opacity="0.5" />
        </g>
        
        {/* === BODY === */}
        {/* Body shadow */}
        <ellipse
          cx="60"
          cy="51"
          rx="4"
          ry="16"
          fill="hsl(222, 47%, 11%)"
          opacity="0.3"
        />
        {/* Main body */}
        <ellipse
          cx="60"
          cy="50"
          rx="3.5"
          ry="15"
          fill="hsl(216, 19%, 26%)"
        />
        {/* Body highlight */}
        <ellipse
          cx="59"
          cy="48"
          rx="1.5"
          ry="10"
          fill="hsl(215, 19%, 34%)"
          opacity="0.6"
        />
        
        {/* === HEAD === */}
        <circle
          cx="60"
          cy="33"
          r="4.5"
          fill="hsl(216, 19%, 26%)"
        />
        <circle
          cx="59"
          cy="32"
          r="2"
          fill="hsl(212, 26%, 83%)"
          opacity="0.4"
        />
        
        {/* === ANTENNAE === */}
        <path
          d="M57 30 Q52 22, 48 18"
          stroke="hsl(215, 19%, 34%)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="48" cy="18" r="2" fill="hsl(212, 26%, 83%)" className="animate-pulse" />
        
        <path
          d="M63 30 Q68 22, 72 18"
          stroke="hsl(215, 19%, 34%)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="72" cy="18" r="2" fill="hsl(212, 26%, 83%)" className="animate-pulse" />
        
        {/* Wing vein details */}
        <g opacity="0.2" stroke="hsl(210, 40%, 98%)" strokeWidth="0.5" fill="none">
          <path d="M58 50 Q45 45, 30 35" className="origin-[60px_50px] animate-wing-flap" />
          <path d="M58 50 Q48 55, 38 65" className="origin-[60px_50px] animate-wing-flap" />
          <path d="M62 50 Q75 45, 90 35" className="origin-[60px_50px] animate-wing-flap-right" />
          <path d="M62 50 Q72 55, 82 65" className="origin-[60px_50px] animate-wing-flap-right" />
        </g>
      </svg>
      
      {/* Sparkle particles around butterfly */}
      <div className="absolute -top-3 left-1/4 w-1.5 h-1.5 bg-primary rounded-full animate-ping opacity-60" />
      <div className="absolute -top-1 right-1/4 w-1 h-1 bg-foreground/60 rounded-full animate-ping opacity-50" style={{ animationDelay: '0.4s' }} />
      <div className="absolute top-1/3 -left-3 w-1 h-1 bg-secondary rounded-full animate-ping opacity-40" style={{ animationDelay: '0.8s' }} />
      <div className="absolute top-1/3 -right-3 w-1.5 h-1.5 bg-primary rounded-full animate-ping opacity-50" style={{ animationDelay: '1.2s' }} />
      <div className="absolute bottom-1/4 -left-2 w-1 h-1 bg-foreground/50 rounded-full animate-ping opacity-40" style={{ animationDelay: '0.6s' }} />
      <div className="absolute bottom-1/4 -right-2 w-1 h-1 bg-secondary rounded-full animate-ping opacity-50" style={{ animationDelay: '1s' }} />
    </div>
  );
};
import { cn } from '@/lib/utils';

interface AnimatedButterflyProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AnimatedButterfly = ({ className, size = 'md' }: AnimatedButterflyProps) => {
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16 md:w-20 md:h-20',
    lg: 'w-24 h-24 md:w-28 md:h-28',
  };

  return (
    <div className={cn("relative", sizeClasses[size], className)} style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
      {/* Soft moonlit aura */}
      <div 
        className="absolute inset-0 rounded-full blur-xl scale-150 opacity-45" 
        style={{ background: 'radial-gradient(circle, hsl(var(--aura-primary) / 0.45), hsl(var(--aura-secondary) / 0.24) 45%, transparent 75%)' }} 
      />

      <svg
        viewBox="0 0 120 100"
        className="relative w-full h-full will-change-transform"
        style={{ transform: 'translateZ(0)' }}
      >
        <defs>
          {/* Left wing gradient - moonlit blue to lavender */}
          <linearGradient id="leftWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--aura-primary))" stopOpacity="1" />
            <stop offset="50%" stopColor="hsl(var(--aura-secondary))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Right wing gradient - mirrored */}
          <linearGradient id="rightWingGrad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--aura-primary))" stopOpacity="1" />
            <stop offset="50%" stopColor="hsl(var(--aura-secondary))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        
        {/* Left upper wing */}
        <g className="origin-[60px_50px] animate-wing-flap">
          <path 
            d="M60 50 Q30 20 15 35 Q5 50 20 65 Q35 75 55 55 Z" 
            fill="url(#leftWingGrad)" 
          />
          {/* Wing patterns */}
          <circle cx="35" cy="45" r="6" fill="hsl(var(--foreground))" opacity="0.4"/>
          <circle cx="30" cy="55" r="4" fill="hsl(var(--aura-secondary))" opacity="0.5"/>
        </g>
        
        {/* Left lower wing */}
        <g className="origin-[60px_50px] animate-wing-flap">
          <path 
            d="M60 50 Q40 60 25 75 Q20 85 35 88 Q50 85 58 60 Z" 
            fill="url(#leftWingGrad)" 
            opacity="0.85"
          />
          <circle cx="40" cy="72" r="4" fill="hsl(var(--foreground))" opacity="0.4"/>
        </g>
        
        {/* Right upper wing */}
        <g className="origin-[60px_50px] animate-wing-flap-right">
          <path 
            d="M60 50 Q90 20 105 35 Q115 50 100 65 Q85 75 65 55 Z" 
            fill="url(#rightWingGrad)" 
          />
          <circle cx="85" cy="45" r="6" fill="hsl(var(--foreground))" opacity="0.4"/>
          <circle cx="90" cy="55" r="4" fill="hsl(var(--aura-secondary))" opacity="0.5"/>
        </g>
        
        {/* Right lower wing */}
        <g className="origin-[60px_50px] animate-wing-flap-right">
          <path 
            d="M60 50 Q80 60 95 75 Q100 85 85 88 Q70 85 62 60 Z" 
            fill="url(#rightWingGrad)" 
            opacity="0.85"
          />
          <circle cx="80" cy="72" r="4" fill="hsl(var(--foreground))" opacity="0.4"/>
        </g>
        
        {/* Body */}
        <ellipse cx="60" cy="50" rx="4" ry="20" fill="hsl(var(--background))"/>
        <ellipse cx="60" cy="38" rx="3" ry="4" fill="hsl(var(--background))"/>
        <ellipse cx="60" cy="50" rx="3.5" ry="5" fill="hsl(var(--background))"/>
        <ellipse cx="60" cy="62" rx="3" ry="4" fill="hsl(var(--background))"/>
        
        {/* Head */}
        <circle cx="60" cy="30" r="5" fill="hsl(var(--background))"/>
        
        {/* Eyes */}
        <circle cx="57" cy="28" r="1.5" fill="hsl(var(--aura-primary))"/>
        <circle cx="63" cy="28" r="1.5" fill="hsl(var(--aura-primary))"/>
        
        {/* Antennae */}
        <path d="M58 26 Q52 18 48 15" stroke="hsl(var(--foreground))" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        <path d="M62 26 Q68 18 72 15" stroke="hsl(var(--foreground))" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        <circle cx="48" cy="15" r="2" fill="hsl(var(--aura-primary))"/>
        <circle cx="72" cy="15" r="2" fill="hsl(var(--aura-primary))"/>
      </svg>
    </div>
  );
};
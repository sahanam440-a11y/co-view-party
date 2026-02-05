import { cn } from '@/lib/utils';

interface AnimatedButterflyProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AnimatedButterfly = ({ className, size = 'md' }: AnimatedButterflyProps) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16 md:w-20 md:h-20',
    lg: 'w-24 h-24 md:w-28 md:h-28',
  };

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      {/* Soft ambient glow */}
      <div className="absolute inset-0 bg-primary/30 rounded-full blur-xl scale-150 animate-pulse" style={{ animationDuration: '3s' }} />
      
      <svg
        viewBox="0 0 100 80"
        className="relative w-full h-full"
        style={{ filter: 'drop-shadow(0 0 8px hsl(var(--primary) / 0.4))' }}
      >
        <defs>
          {/* Wing gradient using theme colors */}
          <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.5" />
          </linearGradient>
          
          {/* Inner wing accent */}
          <linearGradient id="wingInner" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.1" />
          </linearGradient>
          
          {/* Body gradient */}
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--foreground))" />
            <stop offset="100%" stopColor="hsl(var(--muted-foreground))" />
          </linearGradient>
          
          {/* Glow filter */}
          <filter id="wingGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Left Upper Wing */}
        <g className="origin-[50px_40px] animate-wing-flap">
          <path
            d="M50,40 C40,30 25,18 15,15 C8,14 5,22 10,32 C15,42 30,48 42,45 C47,44 50,42 50,40"
            fill="url(#wingGrad)"
            filter="url(#wingGlow)"
          />
          <path
            d="M50,40 C42,32 30,22 22,20 C18,22 20,30 28,36 C36,42 45,42 50,40"
            fill="url(#wingInner)"
          />
          {/* Wing spots */}
          <circle cx="25" cy="28" r="4" fill="hsl(var(--foreground))" fillOpacity="0.2" />
          <circle cx="18" cy="35" r="2.5" fill="hsl(var(--foreground))" fillOpacity="0.15" />
        </g>
        
        {/* Left Lower Wing */}
        <g className="origin-[50px_40px] animate-wing-flap" style={{ animationDelay: '0.02s' }}>
          <path
            d="M50,40 C45,48 35,58 28,65 C22,70 25,75 32,73 C42,70 48,55 50,45 C50,42 50,40 50,40"
            fill="url(#wingGrad)"
            filter="url(#wingGlow)"
            opacity="0.85"
          />
          <circle cx="35" cy="58" r="3" fill="hsl(var(--foreground))" fillOpacity="0.15" />
        </g>
        
        {/* Right Upper Wing */}
        <g className="origin-[50px_40px] animate-wing-flap-right">
          <path
            d="M50,40 C60,30 75,18 85,15 C92,14 95,22 90,32 C85,42 70,48 58,45 C53,44 50,42 50,40"
            fill="url(#wingGrad)"
            filter="url(#wingGlow)"
          />
          <path
            d="M50,40 C58,32 70,22 78,20 C82,22 80,30 72,36 C64,42 55,42 50,40"
            fill="url(#wingInner)"
          />
          <circle cx="75" cy="28" r="4" fill="hsl(var(--foreground))" fillOpacity="0.2" />
          <circle cx="82" cy="35" r="2.5" fill="hsl(var(--foreground))" fillOpacity="0.15" />
        </g>
        
        {/* Right Lower Wing */}
        <g className="origin-[50px_40px] animate-wing-flap-right" style={{ animationDelay: '0.02s' }}>
          <path
            d="M50,40 C55,48 65,58 72,65 C78,70 75,75 68,73 C58,70 52,55 50,45 C50,42 50,40 50,40"
            fill="url(#wingGrad)"
            filter="url(#wingGlow)"
            opacity="0.85"
          />
          <circle cx="65" cy="58" r="3" fill="hsl(var(--foreground))" fillOpacity="0.15" />
        </g>
        
        {/* Body */}
        <ellipse cx="50" cy="40" rx="2.5" ry="12" fill="url(#bodyGrad)" />
        
        {/* Head */}
        <circle cx="50" cy="27" r="3.5" fill="url(#bodyGrad)" />
        
        {/* Eyes */}
        <circle cx="48.5" cy="26" r="0.8" fill="hsl(var(--primary))" />
        <circle cx="51.5" cy="26" r="0.8" fill="hsl(var(--primary))" />
        
        {/* Antennae */}
        <path d="M48,24 Q44,18 40,14" stroke="hsl(var(--muted-foreground))" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        <path d="M52,24 Q56,18 60,14" stroke="hsl(var(--muted-foreground))" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        <circle cx="40" cy="14" r="1.5" fill="hsl(var(--primary))" className="animate-pulse" />
        <circle cx="60" cy="14" r="1.5" fill="hsl(var(--primary))" className="animate-pulse" />
      </svg>
      
      {/* Subtle sparkles */}
      <div className="absolute -top-1 left-1/2 w-1 h-1 bg-primary/50 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
      <div className="absolute top-1/2 -left-1 w-0.5 h-0.5 bg-foreground/30 rounded-full animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
      <div className="absolute top-1/2 -right-1 w-0.5 h-0.5 bg-foreground/30 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
    </div>
  );
};
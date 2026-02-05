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
    <div className={cn("relative", sizeClasses[size], className)}>
      {/* Purple-pink ambient glow */}
      <div className="absolute inset-0 rounded-full blur-xl scale-150 animate-pulse opacity-60" 
           style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)', animationDuration: '3s' }} />
      
      <svg
        viewBox="0 0 120 100"
        className="relative w-full h-full"
        style={{ filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.5))' }}
      >
        <defs>
          {/* Left wing gradient - purple to pink */}
          <linearGradient id="leftWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="1" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#EC4899" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Right wing gradient - mirrored */}
          <linearGradient id="rightWingGrad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="1" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#EC4899" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Glow filter */}
          <filter id="butterflyGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Left upper wing */}
        <g className="origin-[60px_50px] animate-wing-flap">
          <path 
            d="M60 50 Q30 20 15 35 Q5 50 20 65 Q35 75 55 55 Z" 
            fill="url(#leftWingGrad)" 
            filter="url(#butterflyGlow)"
          />
          {/* Wing patterns */}
          <circle cx="35" cy="45" r="6" fill="#8B5CF6" opacity="0.4"/>
          <circle cx="30" cy="55" r="4" fill="#A855F7" opacity="0.5"/>
        </g>
        
        {/* Left lower wing */}
        <g className="origin-[60px_50px] animate-wing-flap" style={{ animationDelay: '0.02s' }}>
          <path 
            d="M60 50 Q40 60 25 75 Q20 85 35 88 Q50 85 58 60 Z" 
            fill="url(#leftWingGrad)" 
            opacity="0.85"
          />
          <circle cx="40" cy="72" r="4" fill="#EC4899" opacity="0.4"/>
        </g>
        
        {/* Right upper wing */}
        <g className="origin-[60px_50px] animate-wing-flap-right">
          <path 
            d="M60 50 Q90 20 105 35 Q115 50 100 65 Q85 75 65 55 Z" 
            fill="url(#rightWingGrad)" 
            filter="url(#butterflyGlow)"
          />
          <circle cx="85" cy="45" r="6" fill="#8B5CF6" opacity="0.4"/>
          <circle cx="90" cy="55" r="4" fill="#A855F7" opacity="0.5"/>
        </g>
        
        {/* Right lower wing */}
        <g className="origin-[60px_50px] animate-wing-flap-right" style={{ animationDelay: '0.02s' }}>
          <path 
            d="M60 50 Q80 60 95 75 Q100 85 85 88 Q70 85 62 60 Z" 
            fill="url(#rightWingGrad)" 
            opacity="0.85"
          />
          <circle cx="80" cy="72" r="4" fill="#EC4899" opacity="0.4"/>
        </g>
        
        {/* Body */}
        <ellipse cx="60" cy="50" rx="4" ry="20" fill="#1a1a2e"/>
        <ellipse cx="60" cy="38" rx="3" ry="4" fill="#1a1a2e"/>
        <ellipse cx="60" cy="50" rx="3.5" ry="5" fill="#1a1a2e"/>
        <ellipse cx="60" cy="62" rx="3" ry="4" fill="#1a1a2e"/>
        
        {/* Head */}
        <circle cx="60" cy="30" r="5" fill="#1a1a2e"/>
        
        {/* Eyes */}
        <circle cx="57" cy="28" r="1.5" fill="#8B5CF6"/>
        <circle cx="63" cy="28" r="1.5" fill="#8B5CF6"/>
        
        {/* Antennae */}
        <path d="M58 26 Q52 18 48 15" stroke="#1a1a2e" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        <path d="M62 26 Q68 18 72 15" stroke="#1a1a2e" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        <circle cx="48" cy="15" r="2" fill="#8B5CF6" className="animate-pulse"/>
        <circle cx="72" cy="15" r="2" fill="#8B5CF6" className="animate-pulse"/>
      </svg>
      
      {/* Sparkle particles */}
      <div className="absolute -top-1 left-1/3 w-1 h-1 rounded-full animate-ping opacity-60" style={{ background: '#A855F7', animationDuration: '2s' }} />
      <div className="absolute top-1/2 -right-1 w-0.5 h-0.5 rounded-full animate-ping opacity-50" style={{ background: '#EC4899', animationDuration: '2.5s', animationDelay: '0.5s' }} />
      <div className="absolute bottom-1/4 -left-1 w-0.5 h-0.5 rounded-full animate-ping opacity-50" style={{ background: '#8B5CF6', animationDuration: '3s', animationDelay: '1s' }} />
    </div>
  );
};
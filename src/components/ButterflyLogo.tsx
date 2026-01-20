import { cn } from "@/lib/utils";

interface ButterflyLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const ButterflyLogo = ({ className, size = "md" }: ButterflyLogoProps) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14"
  };

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      {/* Subtle glow effect */}
      <div className="absolute inset-0 bg-primary/30 rounded-full blur-md" />
      
      <svg
        viewBox="0 0 120 100"
        className="w-full h-full drop-shadow-lg relative z-10"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gradient for left wing */}
          <linearGradient id="logoLeftWingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
            <stop offset="50%" stopColor="hsl(280, 70%, 60%)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(320, 80%, 55%)" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Gradient for right wing */}
          <linearGradient id="logoRightWingGradient" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
            <stop offset="50%" stopColor="hsl(280, 70%, 60%)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(320, 80%, 55%)" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Drop shadow filter */}
          <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Left upper wing */}
        <path
          d="M60 50 Q30 20 15 35 Q5 50 20 65 Q35 75 55 55 Z"
          fill="url(#logoLeftWingGradient)"
          filter="url(#logoGlow)"
        />
        
        {/* Left lower wing */}
        <path
          d="M60 50 Q40 60 25 75 Q20 85 35 88 Q50 85 58 60 Z"
          fill="url(#logoLeftWingGradient)"
          opacity="0.85"
        />
        
        {/* Right upper wing */}
        <path
          d="M60 50 Q90 20 105 35 Q115 50 100 65 Q85 75 65 55 Z"
          fill="url(#logoRightWingGradient)"
          filter="url(#logoGlow)"
        />
        
        {/* Right lower wing */}
        <path
          d="M60 50 Q80 60 95 75 Q100 85 85 88 Q70 85 62 60 Z"
          fill="url(#logoRightWingGradient)"
          opacity="0.85"
        />
        
        {/* Wing patterns - left */}
        <circle cx="35" cy="45" r="6" fill="hsl(var(--primary))" opacity="0.4" />
        <circle cx="30" cy="55" r="4" fill="hsl(280, 70%, 60%)" opacity="0.5" />
        <circle cx="40" cy="72" r="4" fill="hsl(320, 80%, 55%)" opacity="0.4" />
        
        {/* Wing patterns - right */}
        <circle cx="85" cy="45" r="6" fill="hsl(var(--primary))" opacity="0.4" />
        <circle cx="90" cy="55" r="4" fill="hsl(280, 70%, 60%)" opacity="0.5" />
        <circle cx="80" cy="72" r="4" fill="hsl(320, 80%, 55%)" opacity="0.4" />
        
        {/* Body */}
        <ellipse cx="60" cy="50" rx="4" ry="20" fill="hsl(var(--foreground))" opacity="0.9" />
        
        {/* Body segments */}
        <ellipse cx="60" cy="38" rx="3" ry="4" fill="hsl(var(--foreground))" />
        <ellipse cx="60" cy="50" rx="3.5" ry="5" fill="hsl(var(--foreground))" />
        <ellipse cx="60" cy="62" rx="3" ry="4" fill="hsl(var(--foreground))" />
        
        {/* Head */}
        <circle cx="60" cy="30" r="5" fill="hsl(var(--foreground))" />
        
        {/* Eyes */}
        <circle cx="57" cy="28" r="1.5" fill="hsl(var(--primary))" />
        <circle cx="63" cy="28" r="1.5" fill="hsl(var(--primary))" />
        
        {/* Antennae */}
        <path
          d="M58 26 Q52 18 48 15"
          stroke="hsl(var(--foreground))"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M62 26 Q68 18 72 15"
          stroke="hsl(var(--foreground))"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        
        {/* Antennae tips */}
        <circle cx="48" cy="15" r="2" fill="hsl(var(--primary))" />
        <circle cx="72" cy="15" r="2" fill="hsl(var(--primary))" />
      </svg>
    </div>
  );
};

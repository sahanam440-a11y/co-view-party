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
      <div className="absolute inset-0 bg-primary/25 rounded-full blur-lg scale-125" />
      
      <svg
        viewBox="0 0 120 100"
        className="w-full h-full relative z-10"
        style={{ filter: 'drop-shadow(0 2px 8px hsl(var(--primary) / 0.3))' }}
      >
        <defs>
          {/* Wing gradients using theme tokens */}
          <linearGradient id="logoWingLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.95" />
            <stop offset="55%" stopColor="hsl(var(--secondary))" stopOpacity="0.88" />
            <stop offset="100%" stopColor="hsl(var(--border))" stopOpacity="0.65" />
          </linearGradient>
          
          <linearGradient id="logoWingRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.95" />
            <stop offset="55%" stopColor="hsl(var(--secondary))" stopOpacity="0.88" />
            <stop offset="100%" stopColor="hsl(var(--border))" stopOpacity="0.65" />
          </linearGradient>

          {/* Inner glow */}
          <radialGradient id="logoInnerGlow" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(var(--secondary))" stopOpacity="0.1" />
          </radialGradient>
          
          {/* Body gradient */}
          <linearGradient id="logoBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.95" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.7" />
          </linearGradient>
          
          <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Left upper wing */}
        <path
          d="M60 52 C48 38, 32 24, 16 26 C6 28, 4 42, 10 54 C17 68, 35 77, 50 70 C56 67, 60 60, 60 52"
          fill="url(#logoWingLeft)"
          filter="url(#logoGlow)"
          stroke="hsl(var(--border))"
          strokeOpacity="0.3"
          strokeWidth="0.8"
        />
        <path
          d="M58 52 C48 42, 36 32, 24 34 C18 35, 17 44, 21 52 C26 63, 40 69, 50 64 C55 62, 58 58, 58 52"
          fill="url(#logoInnerGlow)"
          opacity="0.8"
        />
        
        {/* Left lower wing */}
        <path
          d="M60 52 C54 60, 44 72, 34 82 C26 90, 30 98, 42 94 C54 90, 60 76, 62 64 C62 58, 61 55, 60 52"
          fill="url(#logoWingLeft)"
          opacity="0.85"
          stroke="hsl(var(--border))"
          strokeOpacity="0.25"
          strokeWidth="0.7"
        />
        
        {/* Right upper wing */}
        <path
          d="M60 52 C72 38, 88 24, 104 26 C114 28, 116 42, 110 54 C103 68, 85 77, 70 70 C64 67, 60 60, 60 52"
          fill="url(#logoWingRight)"
          filter="url(#logoGlow)"
          stroke="hsl(var(--border))"
          strokeOpacity="0.3"
          strokeWidth="0.8"
        />
        <path
          d="M62 52 C72 42, 84 32, 96 34 C102 35, 103 44, 99 52 C94 63, 80 69, 70 64 C65 62, 62 58, 62 52"
          fill="url(#logoInnerGlow)"
          opacity="0.8"
        />
        
        {/* Right lower wing */}
        <path
          d="M60 52 C66 60, 76 72, 86 82 C94 90, 90 98, 78 94 C66 90, 60 76, 58 64 C58 58, 59 55, 60 52"
          fill="url(#logoWingRight)"
          opacity="0.85"
          stroke="hsl(var(--border))"
          strokeOpacity="0.25"
          strokeWidth="0.7"
        />
        
        {/* Body */}
        <ellipse cx="60" cy="56" rx="4" ry="17" fill="url(#logoBody)" />
        <ellipse cx="60" cy="43" rx="3.2" ry="4.5" fill="hsl(var(--foreground))" fillOpacity="0.9" />
        <ellipse cx="60" cy="65" rx="3.2" ry="4.5" fill="hsl(var(--foreground))" fillOpacity="0.85" />
        
        {/* Head */}
        <circle cx="60" cy="37" r="5.5" fill="hsl(var(--foreground))" fillOpacity="0.95" />
        <circle cx="58" cy="36" r="1.2" fill="hsl(var(--primary))" fillOpacity="0.8" />
        <circle cx="62" cy="36" r="1.2" fill="hsl(var(--primary))" fillOpacity="0.8" />
        
        {/* Antennae */}
        <path d="M58 32 Q52 23 48 17" stroke="hsl(var(--foreground))" strokeOpacity="0.75" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M62 32 Q68 23 72 17" stroke="hsl(var(--foreground))" strokeOpacity="0.75" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <circle cx="48" cy="17" r="2" fill="hsl(var(--primary))" filter="url(#logoGlow)" />
        <circle cx="72" cy="17" r="2" fill="hsl(var(--primary))" filter="url(#logoGlow)" />
      </svg>
    </div>
  );
};

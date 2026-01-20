import { cn } from "@/lib/utils";

interface ButterflyLoaderProps {
  className?: string;
  message?: string;
}

export const ButterflyLoader = ({ className, message = "Loading..." }: ButterflyLoaderProps) => {
  return (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      {/* Butterfly container with float animation */}
      <div className="relative w-24 h-24 mb-6 animate-[float_2s_ease-in-out_infinite]">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
        
        <svg
          viewBox="0 0 120 100"
          className="w-full h-full drop-shadow-lg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Gradient for left wing */}
            <linearGradient id="leftWingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
              <stop offset="50%" stopColor="hsl(280, 70%, 60%)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="hsl(320, 80%, 55%)" stopOpacity="0.8" />
            </linearGradient>
            
            {/* Gradient for right wing */}
            <linearGradient id="rightWingGradient" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
              <stop offset="50%" stopColor="hsl(280, 70%, 60%)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="hsl(320, 80%, 55%)" stopOpacity="0.8" />
            </linearGradient>
            
            {/* Shimmer effect */}
            <linearGradient id="shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity="0">
                <animate attributeName="offset" values="-1;2" dur="2s" repeatCount="indefinite" />
              </stop>
              <stop offset="50%" stopColor="white" stopOpacity="0.3">
                <animate attributeName="offset" values="-0.5;2.5" dur="2s" repeatCount="indefinite" />
              </stop>
              <stop offset="100%" stopColor="white" stopOpacity="0">
                <animate attributeName="offset" values="0;3" dur="2s" repeatCount="indefinite" />
              </stop>
            </linearGradient>
            
            {/* Drop shadow filter */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Left upper wing */}
          <path
            d="M60 50 Q30 20 15 35 Q5 50 20 65 Q35 75 55 55 Z"
            fill="url(#leftWingGradient)"
            className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite]"
            filter="url(#glow)"
          />
          
          {/* Left lower wing */}
          <path
            d="M60 50 Q40 60 25 75 Q20 85 35 88 Q50 85 58 60 Z"
            fill="url(#leftWingGradient)"
            opacity="0.85"
            className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite_0.05s]"
          />
          
          {/* Right upper wing */}
          <path
            d="M60 50 Q90 20 105 35 Q115 50 100 65 Q85 75 65 55 Z"
            fill="url(#rightWingGradient)"
            className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite]"
            filter="url(#glow)"
          />
          
          {/* Right lower wing */}
          <path
            d="M60 50 Q80 60 95 75 Q100 85 85 88 Q70 85 62 60 Z"
            fill="url(#rightWingGradient)"
            opacity="0.85"
            className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite_0.05s]"
          />
          
          {/* Wing patterns - left */}
          <circle cx="32" cy="42" r="8" fill="hsl(var(--background))" opacity="0.4" className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite]" />
          <circle cx="28" cy="52" r="5" fill="hsl(var(--background))" opacity="0.3" className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite]" />
          <circle cx="40" cy="38" r="4" fill="white" opacity="0.5" className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite]" />
          <circle cx="38" cy="72" r="4" fill="hsl(var(--background))" opacity="0.3" className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite]" />
          
          {/* Wing patterns - right */}
          <circle cx="88" cy="42" r="8" fill="hsl(var(--background))" opacity="0.4" className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite]" />
          <circle cx="92" cy="52" r="5" fill="hsl(var(--background))" opacity="0.3" className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite]" />
          <circle cx="80" cy="38" r="4" fill="white" opacity="0.5" className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite]" />
          <circle cx="82" cy="72" r="4" fill="hsl(var(--background))" opacity="0.3" className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite]" />
          
          {/* Shimmer overlay on wings */}
          <path
            d="M60 50 Q30 20 15 35 Q5 50 20 65 Q35 75 55 55 Z"
            fill="url(#shimmer)"
            className="origin-[60px_50px] animate-[flapLeft_0.5s_ease-in-out_infinite]"
          />
          <path
            d="M60 50 Q90 20 105 35 Q115 50 100 65 Q85 75 65 55 Z"
            fill="url(#shimmer)"
            className="origin-[60px_50px] animate-[flapRight_0.5s_ease-in-out_infinite]"
          />
          
          {/* Body */}
          <ellipse
            cx="60"
            cy="55"
            rx="4"
            ry="18"
            fill="hsl(var(--foreground))"
          />
          
          {/* Body segments */}
          <ellipse cx="60" cy="45" rx="3" ry="4" fill="hsl(var(--foreground))" opacity="0.9" />
          <ellipse cx="60" cy="52" rx="3.5" ry="5" fill="hsl(var(--foreground))" opacity="0.95" />
          <ellipse cx="60" cy="62" rx="3" ry="5" fill="hsl(var(--foreground))" opacity="0.9" />
          
          {/* Head */}
          <circle
            cx="60"
            cy="35"
            r="5"
            fill="hsl(var(--foreground))"
          />
          
          {/* Eyes */}
          <circle cx="58" cy="34" r="1.5" fill="hsl(var(--primary))" opacity="0.8" />
          <circle cx="62" cy="34" r="1.5" fill="hsl(var(--primary))" opacity="0.8" />
          
          {/* Antennae */}
          <path
            d="M57 32 Q52 22 48 18"
            stroke="hsl(var(--foreground))"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M63 32 Q68 22 72 18"
            stroke="hsl(var(--foreground))"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          
          {/* Antennae tips */}
          <circle cx="48" cy="18" r="2" fill="hsl(var(--primary))" />
          <circle cx="72" cy="18" r="2" fill="hsl(var(--primary))" />
        </svg>
        
        {/* Sparkle particles */}
        <div className="absolute top-0 left-2 w-1.5 h-1.5 bg-primary rounded-full animate-[sparkle_1.5s_ease-in-out_infinite]" />
        <div className="absolute top-4 right-0 w-1 h-1 bg-primary/80 rounded-full animate-[sparkle_1.5s_ease-in-out_infinite_0.3s]" />
        <div className="absolute bottom-4 left-0 w-1 h-1 bg-primary/60 rounded-full animate-[sparkle_1.5s_ease-in-out_infinite_0.6s]" />
        <div className="absolute bottom-2 right-2 w-1.5 h-1.5 bg-primary/70 rounded-full animate-[sparkle_1.5s_ease-in-out_infinite_0.9s]" />
      </div>
      
      {message && (
        <p className="text-muted-foreground text-sm font-medium animate-pulse">{message}</p>
      )}
      
      <style>{`
        @keyframes flapLeft {
          0%, 100% {
            transform: scaleX(1) rotateY(0deg) rotate(-5deg);
          }
          50% {
            transform: scaleX(0.4) rotateY(-50deg) rotate(5deg);
          }
        }
        
        @keyframes flapRight {
          0%, 100% {
            transform: scaleX(1) rotateY(0deg) rotate(5deg);
          }
          50% {
            transform: scaleX(0.4) rotateY(50deg) rotate(-5deg);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(-2deg);
          }
          50% {
            transform: translateY(-8px) rotate(2deg);
          }
        }
        
        @keyframes sparkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

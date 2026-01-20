import { cn } from '@/lib/utils';

interface AnimatedHeroBackgroundProps {
  className?: string;
}

export const AnimatedHeroBackground = ({ className }: AnimatedHeroBackgroundProps) => {
  return (
    <div className={cn("absolute inset-0 overflow-hidden pointer-events-none", className)}>
      <svg
        className="absolute w-full h-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gradient definitions */}
          <linearGradient id="wave-gradient-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
            <stop offset="50%" stopColor="hsl(var(--secondary))" stopOpacity="0.1" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.05" />
          </linearGradient>
          
          <linearGradient id="wave-gradient-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--secondary))" stopOpacity="0.1" />
            <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
            <stop offset="100%" stopColor="hsl(var(--muted))" stopOpacity="0.05" />
          </linearGradient>
          
          <linearGradient id="wave-gradient-3" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.08" />
            <stop offset="100%" stopColor="hsl(var(--secondary))" stopOpacity="0.12" />
          </linearGradient>

          {/* Blur filter for soft glow effect */}
          <filter id="soft-blur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
          </filter>
        </defs>

        {/* Background base gradient */}
        <rect width="100%" height="100%" fill="url(#wave-gradient-3)" opacity="0.5" />

        {/* Animated wave layer 1 - slowest, back */}
        <g className="animate-wave-slow">
          <path
            d="M0,400 C150,350 300,450 450,400 C600,350 750,450 900,400 C1050,350 1200,450 1350,400 L1440,400 L1440,800 L0,800 Z"
            fill="url(#wave-gradient-1)"
            opacity="0.6"
          />
        </g>

        {/* Animated wave layer 2 - medium speed */}
        <g className="animate-wave-medium">
          <path
            d="M0,500 C200,450 350,550 550,500 C750,450 900,550 1100,500 C1250,450 1350,520 1440,480 L1440,800 L0,800 Z"
            fill="url(#wave-gradient-2)"
            opacity="0.5"
          />
        </g>

        {/* Animated wave layer 3 - fastest, front */}
        <g className="animate-wave-fast">
          <path
            d="M0,580 C180,550 320,620 500,580 C680,540 850,620 1020,580 C1190,540 1320,600 1440,560 L1440,800 L0,800 Z"
            fill="url(#wave-gradient-1)"
            opacity="0.4"
          />
        </g>

        {/* Floating circles/orbs */}
        <g filter="url(#soft-blur)">
          <circle
            cx="200"
            cy="300"
            r="80"
            fill="hsl(var(--primary))"
            opacity="0.08"
            className="animate-float-orb-1"
          />
          <circle
            cx="1200"
            cy="200"
            r="120"
            fill="hsl(var(--secondary))"
            opacity="0.06"
            className="animate-float-orb-2"
          />
          <circle
            cx="700"
            cy="150"
            r="60"
            fill="hsl(var(--primary))"
            opacity="0.1"
            className="animate-float-orb-3"
          />
          <circle
            cx="1000"
            cy="500"
            r="100"
            fill="hsl(var(--muted))"
            opacity="0.05"
            className="animate-float-orb-1"
          />
          <circle
            cx="150"
            cy="600"
            r="70"
            fill="hsl(var(--secondary))"
            opacity="0.07"
            className="animate-float-orb-2"
          />
        </g>

        {/* Decorative lines */}
        <g opacity="0.1">
          <path
            d="M0,200 Q400,100 800,200 T1440,200"
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            fill="none"
            className="animate-line-draw"
          />
          <path
            d="M0,300 Q500,200 1000,300 T1440,280"
            stroke="hsl(var(--secondary))"
            strokeWidth="1.5"
            fill="none"
            className="animate-line-draw-delayed"
          />
        </g>

        {/* Subtle grid pattern */}
        <g opacity="0.03">
          {Array.from({ length: 15 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 100}
              y1="0"
              x2={i * 100}
              y2="800"
              stroke="hsl(var(--foreground))"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1="0"
              y1={i * 100}
              x2="1440"
              y2={i * 100}
              stroke="hsl(var(--foreground))"
              strokeWidth="1"
            />
          ))}
        </g>
      </svg>

      {/* Gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background opacity-60" />
    </div>
  );
};

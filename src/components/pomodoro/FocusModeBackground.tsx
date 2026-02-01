import type { PomodoroMode } from './PomodoroTimer';

interface FocusModeBackgroundProps {
  mode: PomodoroMode;
}

/**
 * Dynamic background that changes based on Pomodoro mode:
 * - idle: Neutral calm
 * - focus: Deep concentration visuals (calm, minimal)
 * - break: Energetic, playful visuals
 */
export const FocusModeBackground = ({ mode }: FocusModeBackgroundProps) => {
  if (mode === 'idle') {
    return null; // Use default room background
  }

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[1] transition-all duration-1000">
      {mode === 'focus' && (
        <>
          {/* Deep focus gradient - calming deep blue/purple */}
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(230,50%,5%)] via-[hsl(250,40%,8%)] to-[hsl(260,35%,12%)] opacity-80" />
          
          {/* Subtle vignette for focus */}
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black/40" 
               style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.4) 100%)' }} />
          
          {/* Minimal floating particles - very subtle */}
          <div className="absolute inset-0">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-primary/20 rounded-full animate-pulse"
                style={{
                  left: `${15 + i * 15}%`,
                  top: `${20 + (i % 3) * 25}%`,
                  animationDelay: `${i * 0.5}s`,
                  animationDuration: `${3 + i * 0.5}s`,
                }}
              />
            ))}
          </div>
          
          {/* Focus indicator glow at top */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-32 bg-gradient-to-b from-primary/10 to-transparent blur-3xl" />
        </>
      )}

      {mode === 'break' && (
        <>
          {/* Break mode gradient - warmer, more inviting */}
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(280,30%,12%)] via-[hsl(320,25%,15%)] to-[hsl(350,20%,10%)] opacity-80" />
          
          {/* Playful floating elements */}
          <div className="absolute inset-0 overflow-hidden">
            {/* Floating circles */}
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full animate-bounce"
                style={{
                  width: `${20 + i * 8}px`,
                  height: `${20 + i * 8}px`,
                  left: `${10 + i * 12}%`,
                  top: `${60 + Math.sin(i) * 20}%`,
                  background: `linear-gradient(135deg, 
                    hsl(${280 + i * 20}, 60%, 50%, 0.15), 
                    hsl(${300 + i * 20}, 50%, 60%, 0.1))`,
                  animationDelay: `${i * 0.3}s`,
                  animationDuration: `${2 + i * 0.3}s`,
                }}
              />
            ))}
            
            {/* Gentle sparkles */}
            {[...Array(12)].map((_, i) => (
              <div
                key={`sparkle-${i}`}
                className="absolute w-0.5 h-0.5 bg-white/40 rounded-full animate-pulse"
                style={{
                  left: `${5 + i * 8}%`,
                  top: `${10 + (i % 4) * 20}%`,
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: `${1.5 + (i % 3) * 0.5}s`,
                }}
              />
            ))}
          </div>
          
          {/* Warm glow at bottom */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-48 bg-gradient-to-t from-pink-500/5 to-transparent blur-3xl" />
          
          {/* Coffee emoji hint */}
          <div className="absolute bottom-8 right-8 text-4xl opacity-20 animate-bounce" style={{ animationDuration: '3s' }}>
            ☕
          </div>
        </>
      )}
    </div>
  );
};

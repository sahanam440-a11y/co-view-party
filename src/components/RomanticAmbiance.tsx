import { useState, useEffect } from 'react';
import { Heart, Sparkles, Moon, Flame, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type AmbianceTheme = 'none' | 'candlelight' | 'starryNight' | 'roseGarden' | 'dreamy';

interface RomanticAmbianceProps {
  theme: AmbianceTheme;
  onThemeChange: (theme: AmbianceTheme) => void;
}

const THEMES = [
  { id: 'none' as const, name: 'Off', icon: X, color: 'from-muted to-muted' },
  { id: 'candlelight' as const, name: 'Candlelight', icon: Flame, color: 'from-secondary to-primary' },
  { id: 'starryNight' as const, name: 'Starry Night', icon: Moon, color: 'from-primary to-secondary' },
  { id: 'roseGarden' as const, name: 'Rose Garden', icon: Heart, color: 'from-secondary to-primary' },
  { id: 'dreamy' as const, name: 'Dreamy', icon: Sparkles, color: 'from-primary to-secondary' },
];

export const RomanticAmbianceToggle = ({ theme, onThemeChange }: RomanticAmbianceProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const currentTheme = THEMES.find(t => t.id === theme) || THEMES[0];

  return (
    <div className="relative">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="outline"
        size="sm"
        className={cn(
          "gap-2 border-border hover:border-primary/50",
          theme !== 'none' && "bg-gradient-to-r text-primary-foreground border-0",
          theme !== 'none' && currentTheme.color
        )}
      >
        <currentTheme.icon className="w-4 h-4" />
        <span className="hidden sm:inline">Ambiance</span>
      </Button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-50 bg-card/95 backdrop-blur-md border border-border rounded-xl p-3 shadow-cinematic min-w-[200px] animate-fade-in">
            <p className="text-xs text-muted-foreground mb-2 px-1">Romantic Ambiance</p>
            <div className="space-y-1">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onThemeChange(t.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all",
                    "hover:bg-primary/10",
                    theme === t.id && "bg-primary/15"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    t.id === 'none' ? "bg-muted" : `bg-gradient-to-br ${t.color}`
                  )}>
                    <t.icon className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <span className="text-sm font-medium">{t.name}</span>
                  {theme === t.id && (
                    <Heart className="w-3 h-3 text-primary ml-auto" fill="currentColor" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Floating Hearts Effect
const FloatingHearts = () => {
  const [hearts, setHearts] = useState<Array<{ id: number; left: number; delay: number; size: number; duration: number }>>([]);

  useEffect(() => {
    const newHearts = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      size: 12 + Math.random() * 16,
      duration: 8 + Math.random() * 6,
    }));
    setHearts(newHearts);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((heart) => (
        <Heart
          key={heart.id}
          className="absolute text-secondary/30 animate-float-up"
          style={{
            left: `${heart.left}%`,
            bottom: '-50px',
            width: heart.size,
            height: heart.size,
            animationDelay: `${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
          }}
          fill="currentColor"
        />
      ))}
    </div>
  );
};

// Candlelight Effect
const CandlelightEffect = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Warm overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-secondary/10 via-transparent to-primary/5" />
      
      {/* Flickering candle glow spots */}
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-secondary/15 blur-3xl animate-pulse"
          style={{
            width: `${150 + Math.random() * 100}px`,
            height: `${150 + Math.random() * 100}px`,
            left: `${10 + i * 20}%`,
            bottom: `${5 + Math.random() * 20}%`,
            animationDelay: `${i * 0.3}s`,
            animationDuration: `${2 + Math.random()}s`,
          }}
        />
      ))}
      
      {/* Warm vignette */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 0%, hsl(var(--background) / 0.25) 100%)' }} />
    </div>
  );
};

// Starry Night Effect
const StarryNightEffect = () => {
  const [stars, setStars] = useState<Array<{ id: number; left: number; top: number; size: number; delay: number }>>([]);

  useEffect(() => {
    const newStars = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 1 + Math.random() * 3,
      delay: Math.random() * 3,
    }));
    setStars(newStars);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Deep night gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-accent/25 to-transparent" />
      
      {/* Twinkling stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-foreground animate-twinkle"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
      
      {/* Shooting stars */}
      <div className="absolute top-[20%] left-[10%] w-1 h-1 bg-foreground rounded-full animate-shooting-star" />
      <div className="absolute top-[30%] left-[60%] w-1 h-1 bg-foreground rounded-full animate-shooting-star" style={{ animationDelay: '3s' }} />
    </div>
  );
};

// Rose Garden Effect
const RoseGardenEffect = () => {
  const [petals, setPetals] = useState<Array<{ id: number; left: number; delay: number; rotate: number; duration: number }>>([]);

  useEffect(() => {
    const newPetals = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 8,
      rotate: Math.random() * 360,
      duration: 10 + Math.random() * 8,
    }));
    setPetals(newPetals);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Rose tint overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 via-transparent to-primary/10" />
      
      {/* Falling rose petals */}
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="absolute w-4 h-3 bg-gradient-to-br from-secondary/70 to-primary/60 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] opacity-40 animate-fall-rotate"
          style={{
            left: `${petal.left}%`,
            top: '-20px',
            transform: `rotate(${petal.rotate}deg)`,
            animationDelay: `${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
          }}
        />
      ))}
      
      {/* Soft pink glow */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-secondary/10 to-transparent" />
    </div>
  );
};

// Dreamy Effect
const DreamyEffect = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Dreamy gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background/10 to-secondary/10" />
      
      {/* Floating orbs */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full animate-float-slow blur-2xl"
          style={{
            width: `${80 + Math.random() * 60}px`,
            height: `${80 + Math.random() * 60}px`,
            left: `${i * 18}%`,
            top: `${20 + Math.random() * 50}%`,
            background: 'radial-gradient(circle, hsl(var(--secondary) / 0.2), transparent)',
            animationDelay: `${i * 0.8}s`,
            animationDuration: `${6 + Math.random() * 4}s`,
          }}
        />
      ))}
      
      {/* Sparkles */}
      {[...Array(12)].map((_, i) => (
        <Sparkles
          key={i}
          className="absolute text-secondary/40 animate-pulse"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: 16 + Math.random() * 12,
            height: 16 + Math.random() * 12,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
      
      {/* Soft vignette */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 0%, hsl(var(--background) / 0.2) 100%)' }} />
    </div>
  );
};

// Main Ambiance Background Component
export const RomanticAmbianceBackground = ({ theme }: { theme: AmbianceTheme }) => {
  if (theme === 'none') return null;

  return (
    <>
      {theme === 'candlelight' && <CandlelightEffect />}
      {theme === 'starryNight' && <StarryNightEffect />}
      {theme === 'roseGarden' && (
        <>
          <RoseGardenEffect />
          <FloatingHearts />
        </>
      )}
      {theme === 'dreamy' && <DreamyEffect />}
    </>
  );
};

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
  { id: 'candlelight' as const, name: 'Candlelight', icon: Flame, color: 'from-amber-500 to-orange-500' },
  { id: 'starryNight' as const, name: 'Starry Night', icon: Moon, color: 'from-indigo-500 to-purple-500' },
  { id: 'roseGarden' as const, name: 'Rose Garden', icon: Heart, color: 'from-pink-500 to-rose-500' },
  { id: 'dreamy' as const, name: 'Dreamy', icon: Sparkles, color: 'from-violet-500 to-fuchsia-500' },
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
          "gap-2 border-pink-500/30 hover:border-pink-500/50",
          theme !== 'none' && "bg-gradient-to-r text-white border-0",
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
          <div className="absolute right-0 top-full mt-2 z-50 bg-card/95 backdrop-blur-md border border-pink-500/30 rounded-xl p-3 shadow-xl min-w-[200px] animate-fade-in">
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
                    "hover:bg-pink-500/10",
                    theme === t.id && "bg-pink-500/20"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    t.id === 'none' ? "bg-muted" : `bg-gradient-to-br ${t.color}`
                  )}>
                    <t.icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium">{t.name}</span>
                  {theme === t.id && (
                    <Heart className="w-3 h-3 text-pink-500 ml-auto" fill="currentColor" />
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
          className="absolute text-pink-500/30 animate-float-up"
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
      <div className="absolute inset-0 bg-gradient-to-t from-amber-900/20 via-transparent to-orange-900/10" />
      
      {/* Flickering candle glow spots */}
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-amber-500/20 blur-3xl animate-pulse"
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(120,53,15,0.2)_100%)]" />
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
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/40 via-purple-950/20 to-transparent" />
      
      {/* Twinkling stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white animate-twinkle"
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
      <div className="absolute top-[20%] left-[10%] w-1 h-1 bg-white rounded-full animate-shooting-star" />
      <div className="absolute top-[30%] left-[60%] w-1 h-1 bg-white rounded-full animate-shooting-star" style={{ animationDelay: '3s' }} />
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
      <div className="absolute inset-0 bg-gradient-to-br from-rose-900/10 via-transparent to-pink-900/10" />
      
      {/* Falling rose petals */}
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="absolute w-4 h-3 bg-gradient-to-br from-rose-400 to-pink-500 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] opacity-40 animate-fall-rotate"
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
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-rose-500/10 to-transparent" />
    </div>
  );
};

// Dreamy Effect
const DreamyEffect = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Dreamy gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 via-fuchsia-900/10 to-purple-900/20" />
      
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
            background: `radial-gradient(circle, ${
              ['rgba(167,139,250,0.3)', 'rgba(232,121,249,0.3)', 'rgba(192,132,252,0.3)'][i % 3]
            }, transparent)`,
            animationDelay: `${i * 0.8}s`,
            animationDuration: `${6 + Math.random() * 4}s`,
          }}
        />
      ))}
      
      {/* Sparkles */}
      {[...Array(12)].map((_, i) => (
        <Sparkles
          key={i}
          className="absolute text-violet-300/40 animate-pulse"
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(88,28,135,0.15)_100%)]" />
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

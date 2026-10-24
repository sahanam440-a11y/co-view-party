import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flower2, Heart, Sparkles, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { LoveEffectType } from '@/lib/loveEffects';

export interface EffectBurst {
  id: number;
  type: LoveEffectType;
}

const BURST_DURATION_MS: Record<LoveEffectType, number> = {
  flowers: 11500,
  hearts: 8500,
  kisses: 8500,
  loveWords: 9500,
};

/** Hook that manages timed effect bursts for the proposal room. */
export const useLoveEffects = () => {
  const [bursts, setBursts] = useState<EffectBurst[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const trigger = useCallback((type: LoveEffectType) => {
    const id = nextIdRef.current++;
    setBursts((prev) => [...prev.slice(-4), { id, type }]);
    const timer = window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, BURST_DURATION_MS[type]);
    timersRef.current.push(timer);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  return { bursts, trigger };
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

const FLOWER_EMOJIS = ['🌸', '🌹', '🌷', '🌺', '💐', '🌼'];
const HEART_EMOJIS = ['❤️', '💖', '💕', '💗', '💞'];
const LOVE_PHRASES = [
  'I love you',
  'You mean everything',
  'Forever us',
  'My jaan 💕',
  'Kiss me 😘',
  'You & me',
  'Always yours',
  'My moonlight',
];

/** Falling flower petals. */
const FlowersLayer = () => {
  const petals = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        emoji: FLOWER_EMOJIS[i % FLOWER_EMOJIS.length],
        left: rand(0, 96),
        fall: rand(5, 9),
        delay: rand(0, 3.5),
        sway: rand(1.6, 2.6),
      })),
    []
  );
  return (
    <div className="fixed inset-0 z-[25] pointer-events-none overflow-hidden">
      {petals.map((p, i) => (
        <div
          key={i}
          className="absolute top-[-6vh]"
          style={{ left: `${p.left}%`, animation: `love-petal-fall ${p.fall}s linear ${p.delay}s forwards` }}
        >
          <div
            className="text-2xl md:text-3xl"
            style={{ animation: `love-sway ${p.sway}s ease-in-out infinite` }}
          >
            {p.emoji}
          </div>
        </div>
      ))}
    </div>
  );
};

/** Rising hearts. */
const HeartsLayer = () => {
  const hearts = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
        left: rand(2, 90),
        rise: rand(4, 6.5),
        delay: rand(0, 2),
        sway: rand(1.5, 2.5),
      })),
    []
  );
  return (
    <div className="fixed inset-0 z-[25] pointer-events-none overflow-hidden">
      {hearts.map((h, i) => (
        <div
          key={i}
          className="absolute bottom-[-8vh]"
          style={{ left: `${h.left}%`, animation: `love-rise ${h.rise}s ease-out ${h.delay}s forwards` }}
        >
          <span
            className="inline-block text-2xl md:text-3xl"
            style={{ animation: `love-sway ${h.sway}s ease-in-out infinite` }}
          >
            {h.emoji}
          </span>
        </div>
      ))}
    </div>
  );
};

/** Floating kisses. */
const KissesLayer = () => {
  const kisses = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: rand(3, 92),
        rise: rand(4, 6),
        delay: rand(0, 2.2),
        sway: rand(1.4, 2.2),
      })),
    []
  );
  return (
    <div className="fixed inset-0 z-[25] pointer-events-none overflow-hidden">
      {kisses.map((k, i) => (
        <div
          key={i}
          className="absolute bottom-[-8vh]"
          style={{ left: `${k.left}%`, animation: `love-rise ${k.rise}s ease-out ${k.delay}s forwards` }}
        >
          <span
            className="inline-block text-3xl md:text-4xl"
            style={{ animation: `love-sway ${k.sway}s ease-in-out infinite` }}
          >
            💋
          </span>
        </div>
      ))}
    </div>
  );
};

/** Floating love-word chips. */
const LoveWordsLayer = () => {
  const words = useMemo(
    () =>
      LOVE_PHRASES.map((phrase, i) => ({
        phrase,
        left: 3 + ((i * 23) % 68),
        rise: rand(4.5, 7),
        delay: rand(0, 2.5),
      })),
    []
  );
  return (
    <div className="fixed inset-0 z-[25] pointer-events-none overflow-hidden">
      {words.map((w, i) => (
        <div
          key={i}
          className="absolute bottom-[-6vh] flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm glass-premium text-primary border border-primary/30"
          style={{ left: `${w.left}%`, animation: `love-rise ${w.rise}s ease-out ${w.delay}s forwards` }}
        >
          <Heart className="h-3.5 w-3.5" fill="currentColor" />
          {w.phrase}
        </div>
      ))}
    </div>
  );
};

/** Full-screen overlay rendering all active effect bursts. */
export const LoveEffectsOverlay = ({ bursts }: { bursts: EffectBurst[] }) => (
  <>
    {bursts.map((b) => (
      <div key={b.id} className="contents">
        {b.type === 'flowers' && <FlowersLayer />}
        {b.type === 'hearts' && <HeartsLayer />}
        {b.type === 'kisses' && <KissesLayer />}
        {b.type === 'loveWords' && <LoveWordsLayer />}
      </div>
    ))}
  </>
);

const EFFECT_OPTIONS: Array<{ type: LoveEffectType; label: string; icon: typeof Heart }> = [
  { type: 'flowers', label: 'Falling Flowers', icon: Flower2 },
  { type: 'hearts', label: 'Heart Rain', icon: Heart },
  { type: 'kisses', label: 'Kisses', icon: Sparkles },
  { type: 'loveWords', label: 'Love Words', icon: Gift },
];

/** Header picker to trigger love effects manually. */
export const LoveEffectsPicker = ({ onTrigger }: { onTrigger: (type: LoveEffectType) => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 border-border hover:border-primary/50">
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Effects</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-44 p-2 bg-card/95">
        {EFFECT_OPTIONS.map((o) => (
          <button
            key={o.type}
            onClick={() => {
              onTrigger(o.type);
              setOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-primary/10 text-sm transition-colors"
          >
            <o.icon className="h-4 w-4 text-primary" />
            {o.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

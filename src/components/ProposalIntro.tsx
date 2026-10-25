import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { triggerLegacyBurst } from '@/lib/loveEffects';
import { LoveEffectsOverlay, useLoveEffects } from '@/components/LoveEffects';

const SEEN_KEY = 'proposal-intro-seen';

/**
 * Cinematic one-time intro for the proposal room (Jaa Bebulu).
 * Shows once per browser session when she first steps into the room.
 */
export const ProposalIntro = () => {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { bursts, trigger } = useLoveEffects();

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY) !== '1') setVisible(true);
    } catch {
      /* storage unavailable — skip intro */
    }
  }, []);

  const enter = () => {
    trigger('flowers');
    setLeaving(true);
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
    setTimeout(() => setVisible(false), 900);
  };

  if (!visible) {
    return <LoveEffectsOverlay bursts={bursts} />;
  }

  return (
    <>
      <LoveEffectsOverlay bursts={bursts} />
      <div
        className={cn(
          'fixed inset-0 z-[80] flex flex-col items-center justify-center px-6 text-center',
          'bg-gradient-to-b from-background via-background to-secondary/30 backdrop-blur-sm',
          'transition-opacity duration-700',
          leaving && 'opacity-0 pointer-events-none'
        )}
      >
        {/* Glowing heart */}
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-full bg-primary/30 blur-2xl animate-pulse-soft" />
          <div className="relative rounded-full p-5 border border-primary/40 bg-card/60 shadow-cinematic">
            <Heart className="h-8 w-8 text-primary fill-current" />
          </div>
        </div>

        <p className="font-serif italic text-lg md:text-xl text-muted-foreground mb-3 animate-fade-in">
          Hey you…
        </p>
        <h2
          className="font-serif text-3xl md:text-5xl font-light text-foreground leading-snug animate-fade-in"
          style={{ animationDelay: '0.4s', animationFillMode: 'backwards' }}
        >
          Someone built this little corner
          <br />
          <span className="text-luxe">of the moon, just for you.</span>
        </h2>
        <p
          className="mt-5 text-sm md:text-base text-muted-foreground max-w-md animate-fade-in"
          style={{ animationDelay: '0.9s', animationFillMode: 'backwards' }}
        >
          Take your time. Explore everything. There might be a few secrets waiting.
        </p>

        <button
          onClick={enter}
          className="group mt-10 rounded-full px-8 py-3 text-sm font-medium tracking-wide
                     bg-primary text-primary-foreground shadow-cinematic
                     hover:scale-105 transition-transform duration-300 animate-fade-in"
          style={{ animationDelay: '1.3s', animationFillMode: 'backwards' }}
        >
          Step Inside
          <span className="ml-2 inline-block group-hover:translate-x-1 transition-transform">→</span>
        </button>
      </div>
    </>
  );
};

// Keep the legacy helper referenced so tree-shaking never breaks its consumers.
export { triggerLegacyBurst };

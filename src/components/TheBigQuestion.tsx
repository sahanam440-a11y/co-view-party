import { useCallback, useRef, useState } from 'react';
import { Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * "The Big Question" — a playful full-screen proposal moment for the
 * Jaa Bebulu room. The "No" button dodges the cursor/finger; "Yes"
 * celebrates with a burst and posts the answer into the room chat.
 */
export const TheBigQuestion = ({
  onYes,
}: {
  onYes: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const dodgeCount = useRef(0);

  const dodge = useCallback(() => {
    dodgeCount.current += 1;
    const range = Math.min(60 + dodgeCount.current * 18, 220);
    setNoPos({
      x: (Math.random() - 0.5) * range * 2,
      y: (Math.random() - 0.5) * range,
    });
  }, []);

  const sayYes = () => {
    setAnswered(true);
    onYes();
  };

  const close = () => {
    setOpen(false);
    setAnswered(false);
    dodgeCount.current = 0;
    setNoPos({ x: 0, y: 0 });
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2 border-primary/40 hover:border-primary/60 hover:bg-primary/10"
      >
        <Heart className="h-4 w-4 text-primary fill-current" />
        <span className="hidden sm:inline">The Question</span>
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center px-6 text-center
                     bg-gradient-to-b from-background/95 via-background to-secondary/40 backdrop-blur-md"
        >
          <button
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {!answered ? (
            <>
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-full bg-primary/30 blur-3xl animate-pulse-soft" />
                <Heart className="relative h-14 w-14 text-primary fill-current animate-heartbeat" />
              </div>

              <p className="font-serif italic text-lg text-muted-foreground mb-3">
                Before you go back to the videos…
              </p>
              <h2 className="font-serif text-4xl md:text-6xl font-light text-foreground leading-tight">
                Will you <span className="text-luxe">marry me?</span>
              </h2>

              <div className="mt-12 flex items-center gap-6 relative">
                <Button
                  size="lg"
                  onClick={sayYes}
                  className="rounded-full px-10 py-6 text-lg shadow-cinematic hover:scale-110 transition-transform duration-300"
                >
                  Yes 💍
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onMouseEnter={dodge}
                  onTouchStart={dodge}
                  onClick={dodge}
                  style={{ transform: `translate(${noPos.x}px, ${noPos.y}px)` }}
                  className="rounded-full px-8 py-6 text-lg transition-transform duration-300 ease-out"
                >
                  No
                </Button>
              </div>
              {dodgeCount.current > 2 && (
                <p className="mt-6 text-xs text-muted-foreground animate-fade-in">
                  That button really doesn't want to be clicked 💔
                </p>
              )}
            </>
          ) : (
            <>
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-full bg-primary/40 blur-3xl" />
                <Heart className="relative h-16 w-16 text-primary fill-current animate-pulse-soft" />
              </div>
              <h2 className="font-serif text-4xl md:text-6xl font-light text-foreground leading-tight">
                She said <span className="text-luxe">YES.</span>
              </h2>
              <p className="mt-6 font-serif italic text-lg text-muted-foreground">
                Forever starts now. 🥂
              </p>
              <Button
                variant="outline"
                onClick={close}
                className="mt-10 rounded-full border-primary/40 hover:border-primary/60"
              >
                Back to our room
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );
};

export const bigQuestionClass = cn('');

import { useState } from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WouldYouRatherGameProps {
  roomId: string;
  sessionId: string;
  userName: string;
}

const SCENARIOS = [
  { a: "Go on a romantic beach vacation", b: "Go on a cozy mountain cabin getaway" },
  { a: "Receive breakfast in bed every day", b: "Have a surprise date planned every week" },
  { a: "Have a love song written about you", b: "Star in a romantic movie together" },
  { a: "Spend a whole day cuddling", b: "Have a full day adventure together" },
  { a: "Get matching tattoos", b: "Write love letters to each other forever" },
  { a: "Have the perfect first kiss again", b: "Recreate your best date ever" },
  { a: "Cook dinner together every night", b: "Go out for romantic dinners" },
  { a: "Dance in the rain together", b: "Watch the sunrise together" },
  { a: "Have a private concert from their favorite artist", b: "Travel the world together" },
  { a: "Know exactly what your partner is thinking", b: "Always know how to make them smile" },
  { a: "Never argue again", b: "Always make up in the sweetest way" },
  { a: "Have matching pajamas forever", b: "Have matching couple outfits" },
  { a: "Slow dance at every opportunity", b: "Have spontaneous adventures" },
  { a: "Fall asleep cuddling every night", b: "Wake up to kisses every morning" },
  { a: "Have a love story like a movie", b: "Have a unique love story no one's heard before" },
  { a: "Remember every detail of your relationship", b: "Always feel butterflies when you see them" },
  { a: "Have unlimited date nights", b: "Have unlimited cozy nights in" },
  { a: "Finish each other's sentences", b: "Always know when they need a hug" },
  { a: "Celebrate every month anniversary", b: "Make every regular day special" },
  { a: "Have a secret love language only you two understand", b: "Have the most public displays of affection" },
];

export const WouldYouRatherGame = ({ roomId, sessionId, userName }: WouldYouRatherGameProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [choices, setChoices] = useState<{ a: number; b: number }>({ a: 0, b: 0 });
  const [selected, setSelected] = useState<'a' | 'b' | null>(null);
  const [revealed, setRevealed] = useState(false);

  const currentScenario = SCENARIOS[currentIndex];

  const handleChoice = (choice: 'a' | 'b') => {
    if (selected) return;
    setSelected(choice);
    setChoices(prev => ({
      ...prev,
      [choice]: prev[choice] + 1
    }));
    
    // Auto reveal after selection
    setTimeout(() => setRevealed(true), 500);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % SCENARIOS.length);
    setSelected(null);
    setRevealed(false);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
          <h3 className="text-lg font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
            Would You Rather
          </h3>
          <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
        </div>
        <p className="text-muted-foreground text-xs">Discuss together and pick! 💕</p>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => handleChoice('a')}
          disabled={selected !== null}
          className={cn(
            "w-full p-4 rounded-xl border-2 text-left transition-all duration-300",
            "hover:scale-[1.02] active:scale-[0.98]",
            selected === 'a' 
              ? "border-pink-500 bg-pink-500/20" 
              : selected === 'b'
              ? "border-border/30 opacity-50"
              : "border-pink-500/30 hover:border-pink-500/60 bg-pink-500/5"
          )}
        >
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 font-bold">
              A
            </span>
            <p className="text-sm pt-1">{currentScenario.a}</p>
          </div>
        </button>

        <div className="flex items-center justify-center">
          <span className="text-muted-foreground text-xs font-medium px-3 py-1 rounded-full bg-muted/50">
            OR
          </span>
        </div>

        <button
          onClick={() => handleChoice('b')}
          disabled={selected !== null}
          className={cn(
            "w-full p-4 rounded-xl border-2 text-left transition-all duration-300",
            "hover:scale-[1.02] active:scale-[0.98]",
            selected === 'b' 
              ? "border-rose-500 bg-rose-500/20" 
              : selected === 'a'
              ? "border-border/30 opacity-50"
              : "border-rose-500/30 hover:border-rose-500/60 bg-rose-500/5"
          )}
        >
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 font-bold">
              B
            </span>
            <p className="text-sm pt-1">{currentScenario.b}</p>
          </div>
        </button>
      </div>

      {revealed && (
        <div className="text-center pt-4 animate-fade-in">
          <p className="text-sm text-muted-foreground mb-3">
            Great choice! Discuss why you picked that one 💬
          </p>
          <Button
            onClick={handleNext}
            className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
          >
            Next Question
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}

      <div className="text-center pt-2">
        <span className="text-xs text-muted-foreground">
          Question {currentIndex + 1} of {SCENARIOS.length}
        </span>
      </div>
    </div>
  );
};

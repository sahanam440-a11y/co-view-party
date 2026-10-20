import { useState } from 'react';
import { RotateCcw, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PROMPTS = [
  "Who's most likely to become famous?",
  "Who's most likely to survive a zombie apocalypse?",
  "Who's most likely to cry during a movie?",
  "Who's most likely to become a millionaire?",
  "Who's most likely to forget their own birthday?",
  "Who's most likely to laugh at the worst times?",
  "Who's most likely to go viral on social media?",
  "Who's most likely to win a reality TV show?",
  "Who's most likely to become a stand-up comedian?",
  "Who's most likely to text back immediately?",
  "Who's most likely to sleep through an alarm?",
  "Who's most likely to eat the last slice of pizza?",
  "Who's most likely to get lost in their own city?",
  "Who's most likely to become a world traveler?",
  "Who's most likely to adopt 10 pets?",
  "Who's most likely to start a food fight?",
  "Who's most likely to binge an entire series in one night?",
  "Who's most likely to become a TikTok star?",
  "Who's most likely to give the best advice?",
  "Who's most likely to talk their way out of anything?",
  "Who's most likely to fall asleep at a party?",
  "Who's most likely to be late to their own wedding?",
  "Who's most likely to win a cooking competition?",
  "Who's most likely to dance in the rain?",
  "Who's most likely to become president?",
  "Who's most likely to trip on a flat surface?",
  "Who's most likely to start laughing for no reason?",
  "Who's most likely to cry at a commercial?",
  "Who's most likely to forget where they parked?",
  "Who's most likely to have the best glow-up?",
];

export const WhosMostLikelyTo = () => {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isRevealing, setIsRevealing] = useState(false);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [promptCount, setPromptCount] = useState(0);

  const getNext = () => {
    setIsRevealing(true);
    setTimeout(() => {
      const available = PROMPTS.map((_, i) => i).filter(i => !usedIndices.has(i));
      if (available.length === 0) {
        setUsedIndices(new Set());
        setCurrentIndex(Math.floor(Math.random() * PROMPTS.length));
      } else {
        const idx = available[Math.floor(Math.random() * available.length)];
        setUsedIndices(prev => new Set(prev).add(idx));
        setCurrentIndex(idx);
      }
      setPromptCount(prev => prev + 1);
      setIsRevealing(false);
    }, 400);
  };

  if (currentIndex === -1) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <div className="text-5xl">👉</div>
        <h3 className="text-2xl font-bold text-foreground">Who's Most Likely To</h3>
        <p className="text-muted-foreground text-sm text-center max-w-xs">
          Read the prompt aloud. Everyone points to the person they think fits best!
        </p>
        <Button size="lg" onClick={getNext} className="px-8 py-6 text-lg bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0">
          <Users className="h-5 w-5 mr-2" />
          Start Playing
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 p-4 w-full max-w-md mx-auto">
      {/* Prompt number */}
      <span className="text-xs text-muted-foreground">Question #{promptCount}</span>

      {/* Prompt card */}
      <div className={cn(
        "bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-8 text-center w-full transition-all duration-300",
        isRevealing ? "opacity-0 scale-95" : "opacity-100 scale-100"
      )}>
        <div className="text-4xl mb-4">👉</div>
        <p className="text-xl font-medium text-foreground leading-relaxed">
          {PROMPTS[currentIndex]}
        </p>
      </div>

      <p className="text-sm text-muted-foreground text-center">
        Everyone point to someone! 🫵
      </p>

      {/* Next */}
      <Button onClick={getNext} size="lg" className="gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0">
        <RotateCcw className="h-4 w-4" />
        Next Question
      </Button>
    </div>
  );
};

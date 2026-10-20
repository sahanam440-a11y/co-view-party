import { useState } from 'react';
import { Flame, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const HOT_TAKES = [
  "Pineapple belongs on pizza",
  "Morning people are more successful",
  "Social media does more harm than good",
  "Money can buy happiness",
  "It's okay to ghost someone",
  "Texting is better than calling",
  "Breakfast is the most overrated meal",
  "Dogs are better than cats",
  "Online dating is the best way to meet people",
  "Everyone should try living alone at least once",
  "It's okay to lie to spare someone's feelings",
  "Cold weather is better than hot weather",
  "Reading the book is always better than watching the movie",
  "You should always split the bill on a first date",
  "Working from home is better than office work",
  "Astrology is real and matters",
  "Couples should have separate bank accounts",
  "It's okay to check your partner's phone",
  "Long-distance relationships can work",
  "Being single is better than being in a bad relationship",
  "Cereal is a soup",
  "You should always say what you think",
  "Forgiveness is overrated",
  "Everyone has a soulmate",
  "The toilet seat should always be down",
  "Naps are a sign of laziness",
  "It's okay to eat in bed",
  "School doesn't prepare you for real life",
  "You should always follow your passion, not the money",
  "Rebound relationships can actually work",
];

export const HotTakesParty = () => {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [agreeCount, setAgreeCount] = useState(0);
  const [disagreeCount, setDisagreeCount] = useState(0);
  const [voted, setVoted] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());

  const getNext = () => {
    setIsRevealing(true);
    setVoted(false);
    setTimeout(() => {
      const available = HOT_TAKES.map((_, i) => i).filter(i => !usedIndices.has(i));
      if (available.length === 0) {
        setUsedIndices(new Set());
        setCurrentIndex(Math.floor(Math.random() * HOT_TAKES.length));
      } else {
        const idx = available[Math.floor(Math.random() * available.length)];
        setUsedIndices(prev => new Set(prev).add(idx));
        setCurrentIndex(idx);
      }
      setIsRevealing(false);
    }, 400);
  };

  const handleVote = (agree: boolean) => {
    if (voted) return;
    setVoted(true);
    if (agree) setAgreeCount(prev => prev + 1);
    else setDisagreeCount(prev => prev + 1);
  };

  if (currentIndex === -1) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <div className="text-5xl">🔥</div>
        <h3 className="text-2xl font-bold text-foreground">Hot Takes</h3>
        <p className="text-muted-foreground text-sm text-center max-w-xs">
          Unpopular opinions! Vote agree or disagree and debate with friends.
        </p>
        <Button size="lg" onClick={getNext} className="px-8 py-6 text-lg bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0">
          <Flame className="h-5 w-5 mr-2" />
          Start Debating
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 p-4 w-full max-w-md mx-auto">
      {/* Hot take card */}
      <div className={cn(
        "bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-8 text-center w-full transition-all duration-300",
        isRevealing ? "opacity-0 scale-95" : "opacity-100 scale-100"
      )}>
        <div className="text-3xl mb-3">🔥</div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Hot Take</p>
        <p className="text-xl font-semibold text-foreground leading-relaxed">
          "{HOT_TAKES[currentIndex]}"
        </p>
      </div>

      {/* Vote buttons */}
      <div className="flex gap-4">
        <Button
          size="lg"
          onClick={() => handleVote(true)}
          disabled={voted}
          className={cn(
            "px-6 py-5 text-base gap-2",
            !voted ? "bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0" : "bg-muted"
          )}
        >
          <ThumbsUp className="h-5 w-5" />
          Agree
        </Button>
        <Button
          size="lg"
          onClick={() => handleVote(false)}
          disabled={voted}
          className={cn(
            "px-6 py-5 text-base gap-2",
            !voted ? "bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-primary-foreground border-0" : "bg-muted"
          )}
        >
          <ThumbsDown className="h-5 w-5" />
          Disagree
        </Button>
      </div>

      {voted && (
        <p className="text-sm text-muted-foreground animate-fade-in">
          Now debate with your friends! 🗣️
        </p>
      )}

      {/* Next */}
      <Button onClick={getNext} variant="outline" className="gap-2">
        <RotateCcw className="h-4 w-4" />
        Next Hot Take
      </Button>

      {/* Stats */}
      <div className="flex gap-6 text-sm text-muted-foreground">
        <span>👍 Agreed: <strong className="text-foreground">{agreeCount}</strong></span>
        <span>👎 Disagreed: <strong className="text-foreground">{disagreeCount}</strong></span>
      </div>
    </div>
  );
};

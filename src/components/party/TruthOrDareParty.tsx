import { useState } from 'react';
import { Flame, RotateCcw, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const TRUTHS = [
  "What's your most embarrassing moment?",
  "What's the biggest lie you've ever told?",
  "What's your guilty pleasure?",
  "Have you ever stalked someone on social media?",
  "What's the most childish thing you still do?",
  "What's a secret you've never told anyone?",
  "Have you ever pretended to like a gift?",
  "What's the worst date you've been on?",
  "What's the most embarrassing thing in your phone?",
  "Have you ever had a crush on a friend's partner?",
  "What's the weirdest dream you've had about someone here?",
  "What's the most awkward text you've sent to the wrong person?",
  "If you could switch lives with someone for a day, who would it be?",
  "What's your biggest fear that you've never admitted?",
  "Have you ever lied to get out of plans?",
  "What's the most cringe thing you've done to impress someone?",
  "What's the last thing you searched on Google?",
  "Have you ever eavesdropped on a conversation?",
  "What's your most unpopular opinion?",
  "If you could un-send one message, what would it be about?",
];

const DARES = [
  "Send a heart emoji to the 5th person in your contacts",
  "Do your best celebrity impression",
  "Speak in an accent for the next 3 rounds",
  "Share the last photo in your gallery",
  "Let someone write your next social media status",
  "Call a friend and sing happy birthday",
  "Do 10 pushups right now",
  "Talk without closing your mouth for 1 minute",
  "Let the group pick your profile picture for 24 hours",
  "Send a voice note saying 'I love you' to a random contact",
  "Dance for 30 seconds with no music",
  "Say the alphabet backwards",
  "Let someone go through your recent chats for 30 seconds",
  "Do your best impression of another player",
  "Eat a spoonful of something spicy",
  "Post something embarrassing on your story for 1 hour",
  "Speak only in questions for the next 2 rounds",
  "Let someone pick a song and you have to sing it",
  "Do a dramatic reading of your last text conversation",
  "Hold an ice cube until it melts",
];

type Category = 'truth' | 'dare';

export const TruthOrDareParty = () => {
  const [category, setCategory] = useState<Category | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string | null>(null);
  const [usedTruths, setUsedTruths] = useState<Set<number>>(new Set());
  const [usedDares, setUsedDares] = useState<Set<number>>(new Set());
  const [isRevealing, setIsRevealing] = useState(false);

  const getRandomPrompt = (type: Category) => {
    const pool = type === 'truth' ? TRUTHS : DARES;
    const used = type === 'truth' ? usedTruths : usedDares;
    
    const available = pool.map((_, i) => i).filter(i => !used.has(i));
    if (available.length === 0) {
      // Reset
      if (type === 'truth') setUsedTruths(new Set());
      else setUsedDares(new Set());
      return pool[Math.floor(Math.random() * pool.length)];
    }
    
    const idx = available[Math.floor(Math.random() * available.length)];
    if (type === 'truth') setUsedTruths(prev => new Set(prev).add(idx));
    else setUsedDares(prev => new Set(prev).add(idx));
    return pool[idx];
  };

  const handlePick = (type: Category) => {
    setIsRevealing(true);
    setCategory(type);
    setTimeout(() => {
      setCurrentPrompt(getRandomPrompt(type));
      setIsRevealing(false);
    }, 500);
  };

  const handleNext = () => {
    if (category) handlePick(category);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      {/* Pick Truth or Dare */}
      {!currentPrompt && !isRevealing ? (
        <div className="flex flex-col items-center gap-6 py-8">
          <h3 className="text-2xl font-bold text-foreground">Truth or Dare?</h3>
          <p className="text-muted-foreground text-sm text-center">Pick one and face the challenge!</p>
          <div className="flex gap-4">
            <Button
              size="lg"
              onClick={() => handlePick('truth')}
              className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0 px-8 py-6 text-lg"
            >
              <Zap className="h-5 w-5 mr-2" />
              Truth
            </Button>
            <Button
              size="lg"
              onClick={() => handlePick('dare')}
              className="bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-primary-foreground border-0 px-8 py-6 text-lg"
            >
              <Flame className="h-5 w-5 mr-2" />
              Dare
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 py-6 w-full max-w-md">
          {/* Category badge */}
          <span className={cn(
            "px-4 py-1.5 rounded-full text-sm font-semibold uppercase tracking-wider text-primary-foreground",
            category === 'truth' ? "bg-gradient-to-r from-primary to-secondary" : "bg-gradient-to-r from-secondary to-primary"
          )}>
            {category === 'truth' ? '🔵 Truth' : '🔴 Dare'}
          </span>

          {/* Prompt card */}
          <div className={cn(
            "bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-8 text-center w-full transition-all duration-300",
            isRevealing ? "opacity-0 scale-95" : "opacity-100 scale-100"
          )}>
            <p className="text-xl font-medium text-foreground leading-relaxed">
              {currentPrompt}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => { setCurrentPrompt(null); setCategory(null); }}>
              Back
            </Button>
            <Button onClick={handleNext} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Next {category === 'truth' ? 'Truth' : 'Dare'}
            </Button>
          </div>

          {/* Stats */}
          <p className="text-xs text-muted-foreground">
            {usedTruths.size} truths · {usedDares.size} dares used
          </p>
        </div>
      )}
    </div>
  );
};

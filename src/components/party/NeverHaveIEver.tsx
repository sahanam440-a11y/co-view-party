import { useState } from 'react';
import { Hand, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const PROMPTS = [
  "Never have I ever ghosted someone",
  "Never have I ever lied about my age",
  "Never have I ever sent a text to the wrong person",
  "Never have I ever pretended to be sick to skip work/school",
  "Never have I ever stalked an ex on social media",
  "Never have I ever eaten food off the floor",
  "Never have I ever forgotten someone's name right after meeting them",
  "Never have I ever had a crush on a teacher",
  "Never have I ever re-gifted a present",
  "Never have I ever cried during a movie",
  "Never have I ever said 'I love you' without meaning it",
  "Never have I ever been on a blind date",
  "Never have I ever broken something and blamed someone else",
  "Never have I ever stayed up all night binge-watching a show",
  "Never have I ever laughed so hard I cried",
  "Never have I ever faked being good at something",
  "Never have I ever had a wardrobe malfunction in public",
  "Never have I ever secretly read someone's messages",
  "Never have I ever danced alone in my room",
  "Never have I ever accidentally liked a very old post while stalking",
  "Never have I ever practiced a conversation in the mirror",
  "Never have I ever pretended not to see someone I know in public",
  "Never have I ever told a secret I promised to keep",
  "Never have I ever had an imaginary friend",
  "Never have I ever been scared of the dark as an adult",
  "Never have I ever fallen asleep in class or a meeting",
  "Never have I ever worn the same outfit two days in a row",
  "Never have I ever tripped in public and pretended nothing happened",
  "Never have I ever had a celebrity crush so intense I looked up everything about them",
  "Never have I ever cried over a song",
];

export const NeverHaveIEver = () => {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [iHaveCount, setIHaveCount] = useState(0);
  const [iHaveNotCount, setIHaveNotCount] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());

  const getNext = () => {
    setIsRevealing(true);
    setAnswered(false);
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
      setIsRevealing(false);
    }, 400);
  };

  const handleAnswer = (iHave: boolean) => {
    if (answered) return;
    setAnswered(true);
    if (iHave) setIHaveCount(prev => prev + 1);
    else setIHaveNotCount(prev => prev + 1);
  };

  if (currentIndex === -1) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <div className="text-5xl">🙅</div>
        <h3 className="text-2xl font-bold text-foreground">Never Have I Ever</h3>
        <p className="text-muted-foreground text-sm text-center max-w-xs">
          Read the statement aloud. Put a finger down if you HAVE done it!
        </p>
        <Button size="lg" onClick={getNext} className="px-8 py-6 text-lg bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0">
          <Hand className="h-5 w-5 mr-2" />
          Start Playing
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 p-4 w-full max-w-md mx-auto">
      {/* Prompt card */}
      <div className={cn(
        "bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-8 text-center w-full transition-all duration-300",
        isRevealing ? "opacity-0 scale-95" : "opacity-100 scale-100"
      )}>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Never Have I Ever...</p>
        <p className="text-xl font-medium text-foreground leading-relaxed">
          {PROMPTS[currentIndex].replace('Never have I ever ', '')}
        </p>
      </div>

      {/* Answer buttons */}
      <div className="flex gap-4">
        <Button
          size="lg"
          variant={answered ? "outline" : "default"}
          onClick={() => handleAnswer(true)}
          disabled={answered}
          className={cn(
            "px-6 py-5 text-base gap-2",
            !answered && "bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-primary-foreground border-0"
          )}
        >
          <ThumbsDown className="h-5 w-5" />
          I Have 😅
        </Button>
        <Button
          size="lg"
          variant={answered ? "outline" : "default"}
          onClick={() => handleAnswer(false)}
          disabled={answered}
          className={cn(
            "px-6 py-5 text-base gap-2",
            !answered && "bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground border-0"
          )}
        >
          <ThumbsUp className="h-5 w-5" />
          Never! 😇
        </Button>
      </div>

      {/* Next */}
      <Button onClick={getNext} variant="outline" className="gap-2">
        <RotateCcw className="h-4 w-4" />
        Next Statement
      </Button>

      {/* Score */}
      <div className="flex gap-6 text-sm text-muted-foreground">
        <span>😅 Done it: <strong className="text-foreground">{iHaveCount}</strong></span>
        <span>😇 Never: <strong className="text-foreground">{iHaveNotCount}</strong></span>
      </div>
    </div>
  );
};

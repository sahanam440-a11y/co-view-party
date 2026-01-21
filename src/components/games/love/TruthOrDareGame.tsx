import { useState, useEffect } from 'react';
import { Heart, RefreshCw, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TruthOrDareGameProps {
  roomId: string;
  sessionId: string;
  userName: string;
}

const TRUTHS = [
  "What's your favorite thing about your partner?",
  "What was your first impression of me?",
  "What's the most romantic dream you've had about us?",
  "What's one thing I do that makes you feel loved?",
  "What's your favorite memory of us together?",
  "When did you first realize you had feelings for me?",
  "What's something you've never told me?",
  "What's your favorite physical feature of mine?",
  "What song reminds you of us?",
  "What's the sweetest thing I've ever done for you?",
  "What do you love most about our relationship?",
  "What's your favorite way to spend time together?",
  "What's one thing you want us to do together someday?",
  "What makes you feel most connected to me?",
  "What's your favorite pet name for me?",
  "What do you think makes our relationship special?",
  "What's something about me that always makes you smile?",
  "What's your favorite date we've been on?",
  "What do you look forward to most when we're together?",
  "What's the best surprise I've ever given you?",
];

const DARES = [
  "Give your partner a 30-second kiss 💋",
  "Whisper something sweet in their ear",
  "Give your partner a back massage for 1 minute",
  "Slow dance together to the next song",
  "Feed your partner their favorite snack",
  "Write a love note on their hand",
  "Give your partner 10 forehead kisses",
  "Hold hands and look into each other's eyes for 1 minute",
  "Tell your partner 5 things you love about them",
  "Recreate your first kiss",
  "Give your partner a warm hug for 30 seconds",
  "Serenade your partner with a love song",
  "Play with your partner's hair for 1 minute",
  "Give your partner butterfly kisses",
  "Cuddle for the next 2 minutes",
  "Tell your partner your favorite memory together",
  "Dance together without music",
  "Give your partner a hand massage",
  "Compliment your partner in 3 different languages",
  "Plan your dream date out loud together",
];

export const TruthOrDareGame = ({ roomId, sessionId, userName }: TruthOrDareGameProps) => {
  const [mode, setMode] = useState<'select' | 'truth' | 'dare'>('select');
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [usedTruths, setUsedTruths] = useState<Set<number>>(new Set());
  const [usedDares, setUsedDares] = useState<Set<number>>(new Set());

  const getRandomPrompt = (type: 'truth' | 'dare') => {
    const prompts = type === 'truth' ? TRUTHS : DARES;
    const used = type === 'truth' ? usedTruths : usedDares;
    const setUsed = type === 'truth' ? setUsedTruths : setUsedDares;
    
    // Reset if all used
    if (used.size >= prompts.length) {
      setUsed(new Set());
    }
    
    let index;
    do {
      index = Math.floor(Math.random() * prompts.length);
    } while (used.has(index) && used.size < prompts.length);
    
    setUsed(prev => new Set([...prev, index]));
    return prompts[index];
  };

  const handleChoice = (type: 'truth' | 'dare') => {
    setMode(type);
    setCurrentPrompt(getRandomPrompt(type));
  };

  const handleNext = () => {
    setCurrentPrompt(getRandomPrompt(mode as 'truth' | 'dare'));
  };

  const handleBack = () => {
    setMode('select');
    setCurrentPrompt('');
  };

  return (
    <div className="p-4 space-y-4">
      {mode === 'select' ? (
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="w-6 h-6 text-pink-500" fill="currentColor" />
            <h3 className="text-xl font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
              Truth or Dare
            </h3>
            <Heart className="w-6 h-6 text-pink-500" fill="currentColor" />
          </div>
          
          <p className="text-muted-foreground text-sm">Choose your destiny, lovebirds! 💕</p>
          
          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => handleChoice('truth')}
              size="lg"
              className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white px-8"
            >
              <Heart className="w-5 h-5 mr-2" />
              Truth
            </Button>
            <Button
              onClick={() => handleChoice('dare')}
              size="lg"
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8"
            >
              <Flame className="w-5 h-5 mr-2" />
              Dare
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center space-y-6">
          <div className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-full",
            mode === 'truth' ? "bg-pink-500/20 text-pink-400" : "bg-orange-500/20 text-orange-400"
          )}>
            {mode === 'truth' ? (
              <Heart className="w-4 h-4" fill="currentColor" />
            ) : (
              <Flame className="w-4 h-4" />
            )}
            <span className="font-semibold uppercase tracking-wide text-sm">
              {mode}
            </span>
          </div>
          
          <div className={cn(
            "p-6 rounded-xl border-2",
            mode === 'truth' 
              ? "bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-pink-500/30" 
              : "bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/30"
          )}>
            <p className="text-lg font-medium leading-relaxed">{currentPrompt}</p>
          </div>
          
          <div className="flex gap-3 justify-center">
            <Button
              onClick={handleBack}
              variant="outline"
              className="border-border/50"
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              className={cn(
                "text-white",
                mode === 'truth' 
                  ? "bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                  : "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              )}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Next {mode === 'truth' ? 'Truth' : 'Dare'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

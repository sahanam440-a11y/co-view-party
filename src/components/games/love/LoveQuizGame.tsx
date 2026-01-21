import { useState } from 'react';
import { Heart, ArrowRight, Check, X, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface LoveQuizGameProps {
  roomId: string;
  sessionId: string;
  userName: string;
}

const QUIZ_QUESTIONS = [
  { question: "What's your partner's favorite food?", category: "Favorites" },
  { question: "What's your partner's biggest fear?", category: "Deep" },
  { question: "What's their favorite movie?", category: "Favorites" },
  { question: "What makes your partner laugh the most?", category: "Personality" },
  { question: "What's their dream vacation destination?", category: "Dreams" },
  { question: "What's their favorite way to relax?", category: "Personality" },
  { question: "What's their biggest pet peeve?", category: "Personality" },
  { question: "What's their favorite song?", category: "Favorites" },
  { question: "What's one thing they're really good at?", category: "Skills" },
  { question: "What's their comfort food?", category: "Favorites" },
  { question: "What's their love language?", category: "Deep" },
  { question: "What's their favorite season?", category: "Favorites" },
  { question: "What always cheers them up when sad?", category: "Personality" },
  { question: "What's their most used emoji?", category: "Fun" },
  { question: "What's their morning routine like?", category: "Daily" },
  { question: "What's their guilty pleasure?", category: "Fun" },
  { question: "What's their childhood nickname?", category: "History" },
  { question: "What do they like on their pizza?", category: "Favorites" },
  { question: "What's their favorite way to say 'I love you'?", category: "Love" },
  { question: "What makes them feel most loved?", category: "Love" },
];

type Phase = 'answering' | 'guessing' | 'reveal';

export const LoveQuizGame = ({ roomId, sessionId, userName }: LoveQuizGameProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [answer, setAnswer] = useState('');
  const [guess, setGuess] = useState('');
  const [savedAnswer, setSavedAnswer] = useState('');
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];

  const handleSubmitAnswer = () => {
    if (!answer.trim()) return;
    setSavedAnswer(answer);
    setAnswer('');
    setPhase('guessing');
  };

  const handleSubmitGuess = () => {
    if (!guess.trim()) return;
    setPhase('reveal');
  };

  const handleVerdict = (correct: boolean) => {
    setIsCorrect(correct);
    setScore(prev => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1
    }));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
    setPhase('answering');
    setAnswer('');
    setGuess('');
    setSavedAnswer('');
    setIsCorrect(null);
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setPhase('answering');
    setAnswer('');
    setGuess('');
    setSavedAnswer('');
    setIsCorrect(null);
    setScore({ correct: 0, total: 0 });
  };

  return (
    <div className="p-4 space-y-4">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
          <h3 className="text-lg font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
            Love Quiz
          </h3>
          <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
        </div>
        <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <span>Score: {score.correct}/{score.total}</span>
          <span className="px-2 py-1 rounded-full bg-pink-500/20 text-pink-400">
            {currentQuestion.category}
          </span>
        </div>
      </div>

      <div className="bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-2 border-pink-500/30 rounded-xl p-6">
        <p className="text-center text-lg font-medium mb-4">
          {currentQuestion.question}
        </p>

        {phase === 'answering' && (
          <div className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Partner 1: Type your answer (don't let them see!)
            </p>
            <Input
              type="password"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer..."
              className="border-pink-500/30 focus:border-pink-500"
            />
            <Button
              onClick={handleSubmitAnswer}
              disabled={!answer.trim()}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
            >
              Lock In Answer
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {phase === 'guessing' && (
          <div className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Partner 2: Guess what they answered!
            </p>
            <Input
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Your guess..."
              className="border-pink-500/30 focus:border-pink-500"
            />
            <Button
              onClick={handleSubmitGuess}
              disabled={!guess.trim()}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
            >
              Submit Guess
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {phase === 'reveal' && (
          <div className="space-y-4 text-center">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Their answer:</p>
              <p className="text-xl font-bold text-pink-400">"{savedAnswer}"</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Your guess:</p>
              <p className="text-lg text-foreground">"{guess}"</p>
            </div>

            {isCorrect === null ? (
              <div className="pt-4">
                <p className="text-sm text-muted-foreground mb-3">Did they get it right?</p>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={() => handleVerdict(true)}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Correct!
                  </Button>
                  <Button
                    onClick={() => handleVerdict(false)}
                    variant="outline"
                    className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Not quite
                  </Button>
                </div>
              </div>
            ) : (
              <div className={cn(
                "pt-4 animate-fade-in",
                isCorrect ? "text-green-400" : "text-pink-400"
              )}>
                <p className="text-lg font-semibold">
                  {isCorrect ? "You know each other so well! 💕" : "Time to learn more about each other! 💖"}
                </p>
                <Button
                  onClick={handleNext}
                  className="mt-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
                >
                  Next Question
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-xs text-muted-foreground">
        <span>Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}</span>
        <Button
          onClick={handleReset}
          variant="ghost"
          size="sm"
          className="text-pink-400"
        >
          <RotateCcw className="w-3 h-3 mr-1" />
          Reset
        </Button>
      </div>
    </div>
  );
};

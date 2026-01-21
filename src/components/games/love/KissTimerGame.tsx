import { useState, useEffect, useRef } from 'react';
import { Heart, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface KissTimerGameProps {
  roomId: string;
  sessionId: string;
  userName: string;
}

const KISS_MESSAGES = [
  "Kiss now! 💋",
  "Time for a smooch! 😘",
  "Give them a kiss! 💕",
  "Surprise kiss time! 💋",
  "Kiss your love! 💖",
  "Pucker up! 😘",
  "Steal a kiss! 💋",
  "Kiss attack! 💕",
];

export const KissTimerGame = ({ roomId, sessionId, userName }: KissTimerGameProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [kissTime, setKissTime] = useState(false);
  const [message, setMessage] = useState('');
  const [nextKissIn, setNextKissIn] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const kissIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const getRandomInterval = () => {
    // Random interval between 30 seconds and 3 minutes
    return Math.floor(Math.random() * (180 - 30 + 1) + 30);
  };

  const triggerKiss = () => {
    const randomMessage = KISS_MESSAGES[Math.floor(Math.random() * KISS_MESSAGES.length)];
    setMessage(randomMessage);
    setKissTime(true);
    setCountdown(5);
    
    // Countdown animation
    let count = 5;
    const countdownInterval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(countdownInterval);
        setCountdown(null);
        // Reset after a moment
        setTimeout(() => {
          setKissTime(false);
          setMessage('');
          // Schedule next kiss
          if (isRunning) {
            const nextInterval = getRandomInterval();
            setNextKissIn(nextInterval);
          }
        }, 3000);
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  useEffect(() => {
    if (isRunning && !kissTime) {
      const interval = getRandomInterval();
      setNextKissIn(interval);
      
      timerRef.current = setTimeout(() => {
        triggerKiss();
      }, interval * 1000);
      
      // Countdown display
      kissIntervalRef.current = setInterval(() => {
        setNextKissIn(prev => Math.max(0, prev - 1));
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (kissIntervalRef.current) clearInterval(kissIntervalRef.current);
    };
  }, [isRunning, kissTime]);

  const handleToggle = () => {
    if (isRunning) {
      setIsRunning(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (kissIntervalRef.current) clearInterval(kissIntervalRef.current);
      setNextKissIn(0);
    } else {
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setKissTime(false);
    setCountdown(null);
    setMessage('');
    setNextKissIn(0);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (kissIntervalRef.current) clearInterval(kissIntervalRef.current);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 space-y-4">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
          <h3 className="text-lg font-bold bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
            Kiss Timer
          </h3>
          <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
        </div>
        <p className="text-muted-foreground text-xs">Random surprise kisses! 💋</p>
      </div>

      <div className={cn(
        "relative rounded-2xl p-8 text-center transition-all duration-500",
        kissTime 
          ? "bg-gradient-to-br from-pink-500/30 to-rose-500/30 border-2 border-pink-500 animate-pulse" 
          : "bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-2 border-pink-500/30"
      )}>
        {/* Floating hearts when kiss time */}
        {kissTime && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <Heart
                key={i}
                className="absolute text-pink-500 animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: `${16 + Math.random() * 16}px`,
                  height: `${16 + Math.random() * 16}px`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: `${0.5 + Math.random() * 0.5}s`,
                }}
                fill="currentColor"
              />
            ))}
          </div>
        )}

        {kissTime ? (
          <div className="relative z-10 space-y-4">
            <div className="text-6xl mb-2">💋</div>
            <h2 className="text-2xl font-bold text-pink-400 animate-pulse">
              {message}
            </h2>
            {countdown !== null && (
              <div className="text-5xl font-bold text-white">
                {countdown}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {isRunning ? (
              <>
                <div className="text-4xl mb-2">💕</div>
                <p className="text-sm text-muted-foreground">
                  Next surprise kiss in...
                </p>
                <div className="text-3xl font-bold text-pink-400">
                  {formatTime(nextKissIn)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Keep watching together!
                </p>
              </>
            ) : (
              <>
                <div className="text-4xl mb-2">😘</div>
                <p className="text-muted-foreground">
                  Start the timer for random surprise kisses!
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-center">
        <Button
          onClick={handleToggle}
          size="lg"
          className={cn(
            "text-white",
            isRunning 
              ? "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              : "bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
          )}
          disabled={kissTime}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 mr-2" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Start
            </>
          )}
        </Button>
        
        <Button
          onClick={handleReset}
          variant="outline"
          size="lg"
          className="border-pink-500/50"
        >
          <RotateCcw className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

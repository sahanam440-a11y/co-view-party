import { useEffect, useState } from 'react';
import { Sparkles, Trophy, Star } from 'lucide-react';

interface CycleCompletionToastProps {
  cyclesCompleted: number;
  show: boolean;
  onClose: () => void;
}

const motivationalMessages = [
  "Great job! You've completed a focus sprint! 🎉",
  "Amazing focus! Keep up the momentum! 💪",
  "You're on fire! Another cycle down! 🔥",
  "Excellent work! Your brain thanks you! 🧠",
  "Superstar! You're crushing it! ⭐",
  "Incredible discipline! Well done! 🏆",
  "Focus master! Take a well-deserved break! 😌",
  "You did it! Time to recharge! ⚡",
];

export const CycleCompletionToast = ({ 
  cyclesCompleted, 
  show, 
  onClose 
}: CycleCompletionToastProps) => {
  const [visible, setVisible] = useState(false);
  const [message] = useState(() => 
    motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]
  );

  useEffect(() => {
    if (show) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show && !visible) return null;

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Backdrop glow */}
      <div className="absolute inset-0 bg-primary/5 animate-pulse" />
      
      {/* Confetti-like particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-bounce"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 0.5}s`,
              animationDuration: `${1 + Math.random()}s`,
            }}
          >
            {i % 3 === 0 ? (
              <Star className="h-4 w-4 text-yellow-400/60" />
            ) : i % 3 === 1 ? (
              <Sparkles className="h-3 w-3 text-primary/60" />
            ) : (
              <div className="w-2 h-2 rounded-full bg-pink-400/40" />
            )}
          </div>
        ))}
      </div>
      
      {/* Main toast content */}
      <div 
        className={`relative bg-card/95 backdrop-blur-lg border-2 border-primary/50 rounded-2xl p-6 max-w-sm mx-4 shadow-2xl shadow-primary/20 transform transition-all duration-300 ${
          visible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
      >
        {/* Trophy icon */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2">
          <div className="bg-primary rounded-full p-3 shadow-lg">
            <Trophy className="h-6 w-6 text-primary-foreground" />
          </div>
        </div>
        
        <div className="text-center pt-4">
          {/* Cycle count */}
          <div className="text-4xl font-bold text-primary mb-2">
            🔥 {cyclesCompleted}
          </div>
          <div className="text-xs text-muted-foreground mb-3">
            {cyclesCompleted === 1 ? 'Focus Cycle Completed!' : 'Focus Cycles Completed!'}
          </div>
          
          {/* Motivational message */}
          <p className="text-sm text-foreground font-medium leading-relaxed">
            {message}
          </p>
          
          {/* Streak indicator for milestones */}
          {cyclesCompleted % 4 === 0 && cyclesCompleted > 0 && (
            <div className="mt-3 bg-gradient-to-r from-yellow-500/20 via-primary/20 to-pink-500/20 rounded-full px-3 py-1 inline-block">
              <span className="text-xs font-medium">
                🏆 Milestone: {cyclesCompleted} cycles!
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

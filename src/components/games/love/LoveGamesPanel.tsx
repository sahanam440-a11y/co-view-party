import { useState } from 'react';
import { Heart, Sparkles, Timer, HelpCircle, ArrowLeft, MessageCircleHeart, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { TruthOrDareGame } from './TruthOrDareGame';
import { WouldYouRatherGame } from './WouldYouRatherGame';
import { KissTimerGame } from './KissTimerGame';
import { LoveQuizGame } from './LoveQuizGame';
import { CoupleSelfieGame } from './CoupleSelfieGame';

interface LoveGamesPanelProps {
  roomId: string;
  sessionId: string;
  userName: string;
}

type GameType = 'select' | 'truth-or-dare' | 'would-you-rather' | 'kiss-timer' | 'love-quiz' | 'couple-selfie';

const GAMES = [
  {
    id: 'truth-or-dare' as const,
    name: 'Truth or Dare',
    icon: Heart,
    description: 'Romantic questions & fun dares',
    color: 'from-primary to-secondary',
  },
  {
    id: 'would-you-rather' as const,
    name: 'Would You Rather',
    icon: MessageCircleHeart,
    description: 'Romantic dilemmas to discuss',
    color: 'from-secondary to-primary',
  },
  {
    id: 'kiss-timer' as const,
    name: 'Kiss Timer',
    icon: Timer,
    description: 'Random surprise kiss alerts!',
    color: 'from-primary to-secondary',
  },
  {
    id: 'love-quiz' as const,
    name: 'Love Quiz',
    icon: HelpCircle,
    description: 'Test how well you know each other',
    color: 'from-secondary to-primary',
  },
  {
    id: 'couple-selfie' as const,
    name: 'Couple Selfie',
    icon: Camera,
    description: 'Synchronized selfie countdown!',
    color: 'from-primary to-secondary',
  },
];

export const LoveGamesPanel = ({ roomId, sessionId, userName }: LoveGamesPanelProps) => {
  const [activeGame, setActiveGame] = useState<GameType>('select');

  const renderGame = () => {
    switch (activeGame) {
      case 'truth-or-dare':
        return <TruthOrDareGame roomId={roomId} sessionId={sessionId} userName={userName} />;
      case 'would-you-rather':
        return <WouldYouRatherGame roomId={roomId} sessionId={sessionId} userName={userName} />;
      case 'kiss-timer':
        return <KissTimerGame roomId={roomId} sessionId={sessionId} userName={userName} />;
      case 'love-quiz':
        return <LoveQuizGame roomId={roomId} sessionId={sessionId} userName={userName} />;
      case 'couple-selfie':
        return <CoupleSelfieGame roomId={roomId} sessionId={sessionId} userName={userName} />;
      default:
        return null;
    }
  };

  return (
    <div className="relative glass-premium ring-luxe border border-border/60 rounded-2xl overflow-hidden shadow-cinematic">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-gradient-cinematic" />
      <div className="relative p-3 border-b border-border/60 bg-muted/20 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-secondary" fill="currentColor" />
            <span className="font-semibold text-primary">Love Games</span>
            <Sparkles className="w-4 h-4 text-secondary" />
          </div>
          {activeGame !== 'select' && (
            <Button
              onClick={() => setActiveGame('select')}
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary hover:bg-primary/10"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Games
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="relative h-[400px]">
        {activeGame === 'select' ? (
          <div className="p-4 grid grid-cols-2 gap-3">
            {GAMES.map((game) => (
              <button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className={cn(
                  "group/card relative overflow-hidden p-4 rounded-2xl border border-border/60 text-left transition-all duration-500 shimmer-overlay",
                  "hover:border-primary/40 hover:-translate-y-1 hover:shadow-glow-primary",
                  "bg-gradient-to-br from-primary/10 via-card/60 to-secondary/10 backdrop-blur-sm"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-3",
                  `bg-gradient-to-br ${game.color}`
                )}>
                  <game.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <h4 className="font-semibold text-sm mb-1">{game.name}</h4>
                <p className="text-xs text-muted-foreground">{game.description}</p>
              </button>
            ))}
          </div>
        ) : (
          renderGame()
        )}
      </ScrollArea>
    </div>
  );
};

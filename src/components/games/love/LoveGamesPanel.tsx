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
    color: 'from-pink-500 to-rose-500',
  },
  {
    id: 'would-you-rather' as const,
    name: 'Would You Rather',
    icon: MessageCircleHeart,
    description: 'Romantic dilemmas to discuss',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'kiss-timer' as const,
    name: 'Kiss Timer',
    icon: Timer,
    description: 'Random surprise kiss alerts!',
    color: 'from-red-500 to-pink-500',
  },
  {
    id: 'love-quiz' as const,
    name: 'Love Quiz',
    icon: HelpCircle,
    description: 'Test how well you know each other',
    color: 'from-rose-500 to-orange-500',
  },
  {
    id: 'couple-selfie' as const,
    name: 'Couple Selfie',
    icon: Camera,
    description: 'Synchronized selfie countdown!',
    color: 'from-fuchsia-500 to-pink-500',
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
    <div className="relative glass-premium ring-luxe border border-pink-500/25 rounded-2xl overflow-hidden shadow-[0_20px_60px_-25px_hsl(327_73%_55%/0.45)]">
      <div className="pointer-events-none absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_20%_0%,hsl(327_73%_65%/0.18),transparent_55%),radial-gradient(circle_at_80%_100%,hsl(345_82%_60%/0.15),transparent_55%)]" />
      <div className="relative p-3 border-b border-pink-500/20 bg-pink-500/10 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
            <span className="font-semibold text-pink-400">Love Games</span>
            <Sparkles className="w-4 h-4 text-pink-400" />
          </div>
          {activeGame !== 'select' && (
            <Button
              onClick={() => setActiveGame('select')}
              variant="ghost"
              size="sm"
              className="text-pink-400 hover:text-pink-300 hover:bg-pink-500/10"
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
                  "group/card relative overflow-hidden p-4 rounded-2xl border border-pink-500/25 text-left transition-all duration-500 shimmer-overlay",
                  "hover:border-pink-500/60 hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_hsl(327_73%_55%/0.5)]",
                  "bg-gradient-to-br from-pink-500/10 via-rose-500/5 to-fuchsia-500/10 backdrop-blur-sm"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-3",
                  `bg-gradient-to-br ${game.color}`
                )}>
                  <game.icon className="w-5 h-5 text-white" />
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

import { useState } from 'react';
import { ArrowLeft, Flame, Hand, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TruthOrDareParty } from './TruthOrDareParty';
import { NeverHaveIEver } from './NeverHaveIEver';
import { WhosMostLikelyTo } from './WhosMostLikelyTo';
import { HotTakesParty } from './HotTakesParty';

type PartyGame = 'truth-or-dare' | 'never-have-i-ever' | 'whos-most-likely' | 'hot-takes';

const GAMES = [
  {
    id: 'truth-or-dare' as PartyGame,
    name: 'Truth or Dare',
    emoji: '🎯',
    icon: Zap,
    color: 'from-blue-500 to-cyan-500',
    description: 'Pick truth or dare and face the challenge!',
  },
  {
    id: 'never-have-i-ever' as PartyGame,
    name: 'Never Have I Ever',
    emoji: '🙅',
    icon: Hand,
    color: 'from-emerald-500 to-teal-500',
    description: 'Put a finger down if you\'ve done it!',
  },
  {
    id: 'whos-most-likely' as PartyGame,
    name: "Who's Most Likely To",
    emoji: '👉',
    icon: Users,
    color: 'from-purple-500 to-pink-500',
    description: 'Point to who fits the prompt best!',
  },
  {
    id: 'hot-takes' as PartyGame,
    name: 'Hot Takes',
    emoji: '🔥',
    icon: Flame,
    color: 'from-orange-500 to-red-500',
    description: 'Unpopular opinions — agree or disagree?',
  },
];

export const PartyGamesRoom = () => {
  const [activeGame, setActiveGame] = useState<PartyGame | null>(null);

  if (activeGame) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-4">
        {/* Back to game selection */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveGame(null)}
          className="self-start gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Games
        </Button>

        {/* Game content */}
        <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-2xl overflow-hidden">
          {activeGame === 'truth-or-dare' && <TruthOrDareParty />}
          {activeGame === 'never-have-i-ever' && <NeverHaveIEver />}
          {activeGame === 'whos-most-likely' && <WhosMostLikelyTo />}
          {activeGame === 'hot-takes' && <HotTakesParty />}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="text-center py-6">
        <div className="text-5xl mb-3 animate-pulse" style={{ filter: 'drop-shadow(0 0 24px hsl(var(--aura-accent)/0.5))' }}>🎉</div>
        <h2 className="text-3xl font-semibold text-luxe mb-1 tracking-tight">Party Games</h2>
        <p className="text-sm text-muted-foreground">Pick a game and have fun with friends!</p>
      </div>

      {/* Game selection grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {GAMES.map(game => {
          const Icon = game.icon;
          return (
            <button
              key={game.id}
              onClick={() => setActiveGame(game.id)}
              className={cn(
                "group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-500 shimmer-overlay",
                "glass-premium ring-luxe border border-white/10",
                "hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_30px_60px_-25px_hsl(var(--aura-primary)/0.45)]"
              )}
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "p-3 rounded-xl bg-gradient-to-br text-white shrink-0",
                  game.color
                )}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{game.emoji} {game.name}</h3>
                  <p className="text-sm text-muted-foreground">{game.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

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
    color: 'from-primary to-secondary',
    description: 'Pick truth or dare and face the challenge!',
  },
  {
    id: 'never-have-i-ever' as PartyGame,
    name: 'Never Have I Ever',
    emoji: '🙅',
    icon: Hand,
    color: 'from-secondary to-primary',
    description: 'Put a finger down if you\'ve done it!',
  },
  {
    id: 'whos-most-likely' as PartyGame,
    name: "Who's Most Likely To",
    emoji: '👉',
    icon: Users,
    color: 'from-primary to-secondary',
    description: 'Point to who fits the prompt best!',
  },
  {
    id: 'hot-takes' as PartyGame,
    name: 'Hot Takes',
    emoji: '🔥',
    icon: Flame,
    color: 'from-secondary to-primary',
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
        <div className="glass-premium ring-luxe border border-border/60 rounded-2xl overflow-hidden shadow-cinematic">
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
                "glass-premium ring-luxe border border-border/60",
                "hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow-primary"
              )}
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "p-3 rounded-xl bg-gradient-to-br text-primary-foreground shrink-0",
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

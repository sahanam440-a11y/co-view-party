import { useState, useEffect, useCallback } from 'react';
import { Clock, Send, Trophy, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GameSession, GamePlayer, GameMove } from '@/hooks/useGames';
import { cn } from '@/lib/utils';

interface NPATGameProps {
  game: GameSession;
  players: GamePlayer[];
  moves: GameMove[];
  sessionId: string;
  isMyTurn: boolean;
  myPlayer?: GamePlayer;
  onMove: (moveType: string, moveData: Record<string, unknown>) => Promise<void>;
  onUpdateGame: (updates: Partial<GameSession>) => Promise<void>;
  onUpdatePlayer: (playerId: string, updates: Partial<GamePlayer>) => Promise<void>;
  onNextTurn: () => Promise<void>;
  onEndGame: (winnerId?: string) => Promise<void>;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const CATEGORIES = ['Name', 'Place', 'Animal', 'Thing'];

interface RoundSubmission {
  playerId: string;
  playerName: string;
  answers: Record<string, string>;
  submittedAt: number;
}

export const NPATGame = ({
  game,
  players,
  moves,
  sessionId,
  isMyTurn,
  myPlayer,
  onMove,
  onUpdateGame,
  onUpdatePlayer,
  onNextTurn,
  onEndGame,
}: NPATGameProps) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const gameState = game.game_state as {
    currentLetter?: string | null;
    round?: number;
    maxRounds?: number;
    timeLimit?: number;
    categories?: string[];
    roundSubmissions?: RoundSubmission[];
    roundStartedAt?: number;
  };

  const currentLetter = gameState.currentLetter;
  const round = gameState.round || 1;
  const maxRounds = gameState.maxRounds || 5;
  const categories = gameState.categories || CATEGORIES;
  const roundSubmissions = gameState.roundSubmissions || [];

  // Check if I already submitted this round
  useEffect(() => {
    const mySubmission = roundSubmissions.find(s => s.playerId === sessionId);
    setHasSubmitted(!!mySubmission);
  }, [roundSubmissions, sessionId]);

  // Start new round if needed
  useEffect(() => {
    if (game.status === 'playing' && !currentLetter) {
      startNewRound();
    }
  }, [game.status, currentLetter]);

  // Timer countdown
  useEffect(() => {
    if (game.status !== 'playing' || showResults) return;

    const startTime = gameState.roundStartedAt || Date.now();
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const remaining = Math.max(0, (gameState.timeLimit || 60) - elapsed);
    
    setTimeLeft(remaining);
    
    if (remaining === 0 && !hasSubmitted) {
      handleSubmit();
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!hasSubmitted) {
            handleSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [game.status, showResults, hasSubmitted, gameState.roundStartedAt]);

  // Check if all players submitted
  useEffect(() => {
    if (roundSubmissions.length === players.length && players.length > 0) {
      setShowResults(true);
    }
  }, [roundSubmissions.length, players.length]);

  const startNewRound = async () => {
    const randomLetter = LETTERS[Math.floor(Math.random() * LETTERS.length)];
    
    await onUpdateGame({
      game_state: {
        ...gameState,
        currentLetter: randomLetter,
        round: round,
        roundSubmissions: [],
        roundStartedAt: Date.now(),
      },
    });

    setAnswers({});
    setHasSubmitted(false);
    setShowResults(false);
    setTimeLeft(gameState.timeLimit || 60);
  };

  const handleSubmit = async () => {
    if (hasSubmitted) return;

    const submission: RoundSubmission = {
      playerId: sessionId,
      playerName: myPlayer?.user_name || 'Unknown',
      answers,
      submittedAt: Date.now(),
    };

    await onMove('npat_submit', submission as unknown as Record<string, unknown>);

    // Update game state with this submission
    await onUpdateGame({
      game_state: {
        ...gameState,
        roundSubmissions: [...roundSubmissions, submission],
      },
    });

    setHasSubmitted(true);
  };

  const calculateScores = () => {
    // Calculate scores for this round
    const scores: Record<string, number> = {};

    roundSubmissions.forEach(submission => {
      let roundScore = 0;
      
      categories.forEach(category => {
        const answer = submission.answers[category]?.trim().toUpperCase();
        if (!answer || !answer.startsWith(currentLetter?.toUpperCase() || '')) {
          return; // Invalid or empty answer
        }

        // Check if unique
        const othersWithSame = roundSubmissions.filter(
          s => s.playerId !== submission.playerId &&
               s.answers[category]?.trim().toUpperCase() === answer
        ).length;

        if (othersWithSame === 0) {
          roundScore += 10; // Unique answer
        } else {
          roundScore += 5; // Duplicate answer
        }
      });

      // Bonus for first to submit
      const submitOrder = roundSubmissions
        .sort((a, b) => a.submittedAt - b.submittedAt)
        .findIndex(s => s.playerId === submission.playerId);
      
      if (submitOrder === 0) roundScore += 5;

      scores[submission.playerId] = roundScore;
    });

    return scores;
  };

  const handleNextRound = async () => {
    const scores = calculateScores();

    // Update player scores
    for (const player of players) {
      const roundScore = scores[player.session_id] || 0;
      await onUpdatePlayer(player.id, {
        score: (player.score || 0) + roundScore,
      });
    }

    if (round >= maxRounds) {
      // Game over - find winner
      const winner = players.reduce((prev, curr) => 
        (curr.score || 0) > (prev.score || 0) ? curr : prev
      );
      await onEndGame(winner.session_id);
    } else {
      // Start next round
      await onUpdateGame({
        game_state: {
          ...gameState,
          round: round + 1,
          currentLetter: null,
          roundSubmissions: [],
        },
      });
      setShowResults(false);
    }
  };

  const roundScores = showResults ? calculateScores() : {};

  return (
    <div className="p-4 space-y-4">
      {/* Round info */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Round {round} of {maxRounds}
        </span>
        <div className="flex items-center gap-2">
          <Clock className={cn(
            "h-4 w-4",
            timeLeft <= 10 ? "text-destructive animate-pulse" : "text-muted-foreground"
          )} />
          <span className={cn(
            "font-mono font-bold",
            timeLeft <= 10 ? "text-destructive" : "text-foreground"
          )}>
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Current letter */}
      <div className="text-center">
        <div className="inline-flex flex-col items-center gap-2 p-4 bg-primary/10 rounded-xl">
          <span className="text-sm text-muted-foreground">Letter</span>
          <span className="text-5xl font-bold text-primary">
            {currentLetter || '?'}
          </span>
        </div>
      </div>

      {!showResults ? (
        <>
          {/* Answer inputs */}
          <div className="space-y-3">
            {categories.map(category => (
              <div key={category} className="space-y-1">
                <label className="text-sm font-medium">{category}</label>
                <Input
                  value={answers[category] || ''}
                  onChange={(e) => setAnswers(prev => ({
                    ...prev,
                    [category]: e.target.value,
                  }))}
                  placeholder={`${category} starting with ${currentLetter}...`}
                  disabled={hasSubmitted}
                  className={cn(
                    answers[category] && !answers[category].toUpperCase().startsWith(currentLetter?.toUpperCase() || '') &&
                    "border-destructive"
                  )}
                />
              </div>
            ))}
          </div>

          {/* Submit button */}
          <Button
            onClick={handleSubmit}
            disabled={hasSubmitted}
            className="w-full"
          >
            {hasSubmitted ? (
              <>Waiting for others... ({roundSubmissions.length}/{players.length})</>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Submit Answers
              </>
            )}
          </Button>
        </>
      ) : (
        <>
          {/* Results */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              Round Results
            </h4>
            
            {roundSubmissions
              .sort((a, b) => (roundScores[b.playerId] || 0) - (roundScores[a.playerId] || 0))
              .map((submission, idx) => (
                <div
                  key={submission.playerId}
                  className={cn(
                    "p-3 rounded-lg border",
                    idx === 0 && "border-primary bg-primary/10"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{submission.playerName}</span>
                    <span className="text-lg font-bold text-primary">
                      +{roundScores[submission.playerId] || 0}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {categories.map(cat => (
                      <div key={cat} className="flex justify-between">
                        <span className="text-muted-foreground">{cat}:</span>
                        <span className={cn(
                          submission.answers[cat]?.toUpperCase().startsWith(currentLetter?.toUpperCase() || '')
                            ? "text-green-500"
                            : "text-destructive"
                        )}>
                          {submission.answers[cat] || '-'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>

          {/* Next round button */}
          <Button onClick={handleNextRound} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            {round >= maxRounds ? 'See Final Results' : 'Next Round'}
          </Button>
        </>
      )}

      {/* Scoreboard */}
      <div className="border-t border-border/50 pt-3">
        <h4 className="text-sm font-medium mb-2">Scoreboard</h4>
        <div className="space-y-1">
          {players
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .map((player, idx) => (
              <div
                key={player.id}
                className="flex items-center justify-between text-sm p-2 rounded"
                style={{ backgroundColor: `${player.user_color}10` }}
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    #{idx + 1}
                  </span>
                  <span className="truncate">{player.user_name}</span>
                </span>
                <span className="font-bold">{player.score || 0}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

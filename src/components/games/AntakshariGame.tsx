import { useState, useEffect, useCallback } from 'react';
import { Music, Clock, Check, X, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GameSession, GamePlayer, GameMove } from '@/hooks/useGames';
import { cn } from '@/lib/utils';

interface AntakshariGameProps {
  game: GameSession;
  players: GamePlayer[];
  moves: GameMove[];
  sessionId: string;
  isMyTurn: boolean;
  myPlayer?: GamePlayer;
  onMove: (moveType: string, moveData: Record<string, unknown>) => Promise<void>;
  onUpdateGame: (updates: Partial<GameSession>) => Promise<void>;
  onNextTurn: () => Promise<void>;
  onEndGame: (winnerId?: string) => Promise<void>;
}

const HINDI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ए', 'ऐ', 'ओ', 'औ', 
                        'क', 'ख', 'ग', 'घ', 'च', 'छ', 'ज', 'झ', 'ट', 'ठ',
                        'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न', 'प', 'फ',
                        'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह'];

const ENGLISH_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const AntakshariGame = ({
  game,
  players,
  moves,
  sessionId,
  isMyTurn,
  myPlayer,
  onMove,
  onUpdateGame,
  onNextTurn,
  onEndGame,
}: AntakshariGameProps) => {
  const [songInput, setSongInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useHindi, setUseHindi] = useState(false); // Default to English

  const gameState = game.game_state as {
    currentLetter?: string | null;
    timeLimit?: number;
    songs?: Array<{ song: string; by: string; letter: string }>;
  };

  const currentLetter = gameState.currentLetter;
  const songs = gameState.songs || [];
  const currentTurnPlayer = players.find(p => p.session_id === game.current_turn);

  // Timer countdown
  useEffect(() => {
    if (!isMyTurn || game.status !== 'playing') return;

    setTimeLeft(gameState.timeLimit || 30);
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          // Auto-skip on timeout
          handleSkip();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isMyTurn, game.current_turn, game.status]);

  // Pick a random starting letter
  useEffect(() => {
    if (game.status === 'playing' && !currentLetter && songs.length === 0) {
      const letters = useHindi ? HINDI_LETTERS : ENGLISH_LETTERS;
      const randomLetter = letters[Math.floor(Math.random() * letters.length)];
      onUpdateGame({
        game_state: {
          ...gameState,
          currentLetter: randomLetter,
        },
      });
    }
  }, [game.status, currentLetter, songs.length, useHindi]);

  const getLastLetter = (text: string): string => {
    const cleaned = text.trim().toUpperCase();
    if (!cleaned) return '';
    return cleaned[cleaned.length - 1];
  };

  const handleSubmitSong = async () => {
    if (!songInput.trim() || !isMyTurn || isSubmitting) return;

    const song = songInput.trim();
    const firstLetter = song[0].toUpperCase();

    // Validate: song must start with current letter (if set)
    if (currentLetter && firstLetter !== currentLetter.toUpperCase()) {
      return; // Invalid - doesn't start with required letter
    }

    setIsSubmitting(true);

    const lastLetter = getLastLetter(song);
    
    await onMove('song_submit', {
      song,
      startLetter: firstLetter,
      endLetter: lastLetter,
    });

    // Update game state with new letter and song history
    await onUpdateGame({
      game_state: {
        ...gameState,
        currentLetter: lastLetter,
        songs: [...songs, { song, by: myPlayer?.user_name || 'Unknown', letter: firstLetter }],
      },
    });

    // Award points
    if (myPlayer) {
      // Points based on time remaining
      const points = Math.max(10, timeLeft);
      await onMove('score_update', { points });
    }

    setSongInput('');
    setIsSubmitting(false);
    await onNextTurn();
  };

  const handleSkip = async () => {
    if (!isMyTurn) return;

    await onMove('skip', { reason: 'timeout_or_pass' });
    
    // Penalty for skipping
    if (myPlayer) {
      await onMove('score_update', { points: -5 });
    }

    await onNextTurn();
  };

  const handleEndGame = async () => {
    // Find winner (highest scorer among songs submitted)
    const playerScores = players.map(p => ({
      ...p,
      songCount: songs.filter(s => s.by === p.user_name).length,
    }));
    
    const winner = playerScores.sort((a, b) => b.songCount - a.songCount)[0];
    await onEndGame(winner?.session_id);
  };

  return (
    <div className="p-4 space-y-4">
      {/* Current letter display */}
      <div className="text-center">
        <div className="inline-flex flex-col items-center gap-2 p-4 bg-primary/10 rounded-xl">
          <span className="text-sm text-muted-foreground">Current Letter</span>
          <span className="text-5xl font-bold text-primary">
            {currentLetter || '?'}
          </span>
          <span className="text-xs text-muted-foreground">
            Sing a song starting with this letter!
          </span>
        </div>
      </div>

      {/* Current turn indicator */}
      <div className="text-center">
        <span 
          className="px-3 py-1 rounded-full text-sm"
          style={{ 
            backgroundColor: `${currentTurnPlayer?.user_color || '#666'}30`,
            color: currentTurnPlayer?.user_color || '#666'
          }}
        >
          {isMyTurn ? "Your turn!" : `${currentTurnPlayer?.user_name}'s turn`}
        </span>
      </div>

      {/* Timer */}
      {isMyTurn && (
        <div className="flex items-center justify-center gap-2">
          <Clock className={cn(
            "h-5 w-5",
            timeLeft <= 10 ? "text-destructive animate-pulse" : "text-muted-foreground"
          )} />
          <span className={cn(
            "text-2xl font-mono font-bold",
            timeLeft <= 10 ? "text-destructive" : "text-foreground"
          )}>
            {timeLeft}s
          </span>
        </div>
      )}

      {/* Song input */}
      {isMyTurn && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={songInput}
              onChange={(e) => setSongInput(e.target.value)}
              placeholder={`Type a song starting with "${currentLetter || '?'}"...`}
              className="flex-1"
              disabled={isSubmitting}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmitSong()}
            />
            <Button
              onClick={handleSubmitSong}
              disabled={!songInput.trim() || isSubmitting}
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground"
            onClick={handleSkip}
          >
            <SkipForward className="h-4 w-4 mr-2" />
            Skip Turn (-5 points)
          </Button>
        </div>
      )}

      {/* Song history */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium flex items-center gap-2">
          <Music className="h-4 w-4" />
          Song History
        </h4>
        <div className="max-h-32 overflow-y-auto space-y-1">
          {songs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No songs yet. Start singing!
            </p>
          ) : (
            songs.slice(-10).reverse().map((song, idx) => (
              <div
                key={idx}
                className="text-sm p-2 bg-background/50 rounded flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-primary">{song.letter}</span>
                  <span className="truncate max-w-40">{song.song}</span>
                </span>
                <span className="text-xs text-muted-foreground">{song.by}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Player scores */}
      <div className="grid grid-cols-2 gap-2">
        {players.map(player => {
          const songCount = songs.filter(s => s.by === player.user_name).length;
          
          return (
            <div
              key={player.id}
              className={cn(
                "p-2 rounded-lg text-xs",
                player.session_id === game.current_turn && "ring-2 ring-primary"
              )}
              style={{ backgroundColor: `${player.user_color}20` }}
            >
              <div className="font-medium truncate">{player.user_name}</div>
              <div className="text-muted-foreground">
                {songCount} song{songCount !== 1 ? 's' : ''}
              </div>
            </div>
          );
        })}
      </div>

      {/* End game button */}
      {songs.length >= 5 && (
        <Button variant="outline" className="w-full" onClick={handleEndGame}>
          End Game & See Winner
        </Button>
      )}
    </div>
  );
};

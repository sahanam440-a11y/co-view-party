import { useState, useEffect } from 'react';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GameSession, GamePlayer, GameMove } from '@/hooks/useGames';
import { cn } from '@/lib/utils';

interface LudoGameProps {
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

const PLAYER_COLORS = ['#EF4444', '#22C55E', '#3B82F6', '#EAB308'];
const DiceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

// Ludo board positions (simplified - 4 home bases + 52 track positions)
const HOME_POSITIONS = [
  { x: 1, y: 1 }, // Red
  { x: 7, y: 1 }, // Green
  { x: 7, y: 7 }, // Blue
  { x: 1, y: 7 }, // Yellow
];

const START_POSITIONS = [0, 13, 26, 39]; // Starting track position for each player

export const LudoGame = ({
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
}: LudoGameProps) => {
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [selectedToken, setSelectedToken] = useState<number | null>(null);
  const [hasRolled, setHasRolled] = useState(false);

  const myPlayerIndex = players.findIndex(p => p.session_id === sessionId);
  const currentTurnPlayer = players.find(p => p.session_id === game.current_turn);

  // Reset dice when turn changes
  useEffect(() => {
    if (game.current_turn !== sessionId) {
      setDiceValue(null);
      setHasRolled(false);
      setSelectedToken(null);
    }
  }, [game.current_turn, sessionId]);

  // Listen for dice rolls from other players
  useEffect(() => {
    const lastMove = moves[moves.length - 1];
    if (lastMove && lastMove.move_type === 'dice_roll' && lastMove.session_id !== sessionId) {
      setDiceValue(lastMove.move_data.value as number);
    }
  }, [moves, sessionId]);

  const rollDice = async () => {
    if (!isMyTurn || isRolling || hasRolled) return;

    setIsRolling(true);
    
    // Animate dice roll
    const rollAnimation = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
    }, 100);

    setTimeout(async () => {
      clearInterval(rollAnimation);
      const finalValue = Math.floor(Math.random() * 6) + 1;
      setDiceValue(finalValue);
      setIsRolling(false);
      setHasRolled(true);

      await onMove('dice_roll', { value: finalValue });

      // Auto-end turn if no valid moves
      const tokens = (myPlayer?.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1];
      const hasValidMove = tokens.some((pos, idx) => {
        if (pos === -1 && finalValue === 6) return true; // Can move out of base
        if (pos >= 0 && pos < 52) return true; // Can move on track
        return false;
      });

      if (!hasValidMove) {
        setTimeout(async () => {
          await onNextTurn();
          setHasRolled(false);
          setDiceValue(null);
        }, 1500);
      }
    }, 800);
  };

  const moveToken = async (tokenIndex: number) => {
    if (!isMyTurn || !hasRolled || diceValue === null || !myPlayer) return;

    const tokens = [...((myPlayer.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1])];
    const currentPos = tokens[tokenIndex];

    let newPos: number;
    if (currentPos === -1) {
      // Moving out of base - need a 6
      if (diceValue !== 6) return;
      newPos = START_POSITIONS[myPlayerIndex];
    } else {
      // Moving on track
      newPos = currentPos + diceValue;
      if (newPos > 51) {
        newPos = newPos - 52; // Wrap around
      }
    }

    tokens[tokenIndex] = newPos;

    // Check for captures
    for (const player of players) {
      if (player.session_id === sessionId) continue;
      
      const otherTokens = [...((player.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1])];
      const safeSpots = (game.game_state as { safeSpots?: number[] })?.safeSpots || [];
      
      otherTokens.forEach((pos, idx) => {
        if (pos === newPos && !safeSpots.includes(pos)) {
          otherTokens[idx] = -1; // Send back to base
          onUpdatePlayer(player.id, { player_state: { tokens: otherTokens } });
        }
      });
    }

    await onMove('token_move', { tokenIndex, from: currentPos, to: newPos, diceValue });
    await onUpdatePlayer(myPlayer.id, { player_state: { tokens } });

    // Check win condition (all tokens at home)
    const allHome = tokens.every(t => t >= 52);
    if (allHome) {
      await onEndGame(sessionId);
      return;
    }

    // Extra turn if rolled 6
    if (diceValue !== 6) {
      await onNextTurn();
    }
    
    setHasRolled(false);
    setDiceValue(null);
    setSelectedToken(null);
  };

  const DiceIcon = diceValue ? DiceIcons[diceValue - 1] : Dice1;

  return (
    <div className="p-4 space-y-4">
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

      {/* Simplified Ludo Board */}
      <div className="relative mx-auto" style={{ width: '280px', height: '280px' }}>
        {/* Board background */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 to-amber-800/30 rounded-lg border border-border/50">
          {/* Center home */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-background/50 rounded border border-border/30" />
          
          {/* Player home bases */}
          {players.map((player, idx) => {
            const tokens = (player.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1];
            const homeTokens = tokens.filter(t => t === -1).length;
            const positions = [
              { top: '10%', left: '10%' },
              { top: '10%', right: '10%' },
              { bottom: '10%', right: '10%' },
              { bottom: '10%', left: '10%' },
            ];

            return (
              <div
                key={player.id}
                className="absolute w-20 h-20 rounded-lg border-2 flex flex-wrap items-center justify-center gap-1 p-2"
                style={{
                  ...positions[idx],
                  backgroundColor: `${PLAYER_COLORS[idx]}20`,
                  borderColor: `${PLAYER_COLORS[idx]}50`,
                }}
              >
                {tokens.map((pos, tokenIdx) => (
                  pos === -1 && (
                    <button
                      key={tokenIdx}
                      className={cn(
                        "w-6 h-6 rounded-full border-2 transition-all",
                        player.session_id === sessionId && isMyTurn && hasRolled && diceValue === 6 &&
                          "cursor-pointer hover:scale-110 ring-2 ring-white/50"
                      )}
                      style={{
                        backgroundColor: PLAYER_COLORS[idx],
                        borderColor: '#fff',
                      }}
                      onClick={() => player.session_id === sessionId && moveToken(tokenIdx)}
                      disabled={!isMyTurn || !hasRolled || diceValue !== 6}
                    />
                  )
                ))}
                <span className="absolute -bottom-5 text-xs text-muted-foreground truncate max-w-full px-1">
                  {player.user_name}
                </span>
              </div>
            );
          })}

          {/* Track tokens (simplified visualization) */}
          {players.map((player, playerIdx) => {
            const tokens = (player.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1];
            
            return tokens.map((pos, tokenIdx) => {
              if (pos < 0) return null;
              
              // Calculate position on a circular track
              const angle = (pos / 52) * Math.PI * 2 - Math.PI / 2;
              const radius = 100;
              const x = 140 + Math.cos(angle) * radius;
              const y = 140 + Math.sin(angle) * radius;

              return (
                <button
                  key={`${player.id}-${tokenIdx}`}
                  className={cn(
                    "absolute w-6 h-6 rounded-full border-2 -translate-x-1/2 -translate-y-1/2 transition-all z-10",
                    player.session_id === sessionId && isMyTurn && hasRolled &&
                      "cursor-pointer hover:scale-110 ring-2 ring-white/50"
                  )}
                  style={{
                    left: x,
                    top: y,
                    backgroundColor: PLAYER_COLORS[playerIdx],
                    borderColor: '#fff',
                  }}
                  onClick={() => player.session_id === sessionId && moveToken(tokenIdx)}
                  disabled={player.session_id !== sessionId || !isMyTurn || !hasRolled}
                />
              );
            });
          })}
        </div>
      </div>

      {/* Dice and controls */}
      <div className="flex flex-col items-center gap-3">
        <button
          onClick={rollDice}
          disabled={!isMyTurn || isRolling || hasRolled}
          className={cn(
            "p-4 rounded-xl transition-all",
            isMyTurn && !hasRolled
              ? "bg-primary/20 hover:bg-primary/30 cursor-pointer animate-pulse"
              : "bg-muted/20",
            isRolling && "animate-bounce"
          )}
        >
          <DiceIcon 
            className={cn(
              "h-12 w-12",
              isMyTurn && !hasRolled ? "text-primary" : "text-muted-foreground"
            )}
          />
        </button>
        
        {diceValue && (
          <span className="text-lg font-bold">
            You rolled: {diceValue}
          </span>
        )}

        {isMyTurn && hasRolled && (
          <p className="text-sm text-muted-foreground text-center">
            {diceValue === 6 && myPlayer?.player_state && 
             ((myPlayer.player_state as { tokens?: number[] })?.tokens || []).some(t => t === -1)
              ? "Click a token to move it out, or move a token on the track!"
              : "Click a token to move it!"
            }
          </p>
        )}
      </div>

      {/* Player scores/status */}
      <div className="grid grid-cols-2 gap-2">
        {players.map((player, idx) => {
          const tokens = (player.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1];
          const tokensOnTrack = tokens.filter(t => t >= 0).length;
          
          return (
            <div
              key={player.id}
              className={cn(
                "p-2 rounded-lg text-xs",
                player.session_id === game.current_turn && "ring-2 ring-primary"
              )}
              style={{ backgroundColor: `${PLAYER_COLORS[idx]}20` }}
            >
              <div className="font-medium truncate">{player.user_name}</div>
              <div className="text-muted-foreground">
                {tokensOnTrack}/4 on track
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

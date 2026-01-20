import { useState, useEffect } from 'react';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GameSession, GamePlayer, GameMove } from '@/hooks/useGames';
import { useGameSounds } from '@/hooks/useGameSounds';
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
const PLAYER_BG_COLORS = ['#FEE2E2', '#DCFCE7', '#DBEAFE', '#FEF9C3'];
const DiceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

const START_POSITIONS = [0, 13, 26, 39];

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

  const { playDiceRoll, playTokenMove, playCapture, playVictory, playSixRolled, isMuted, toggleMute } = useGameSounds();

  const myPlayerIndex = players.findIndex(p => p.session_id === sessionId);
  const currentTurnPlayer = players.find(p => p.session_id === game.current_turn);

  useEffect(() => {
    if (game.current_turn !== sessionId) {
      setDiceValue(null);
      setHasRolled(false);
      setSelectedToken(null);
    }
  }, [game.current_turn, sessionId]);

  useEffect(() => {
    const lastMove = moves[moves.length - 1];
    if (lastMove && lastMove.move_type === 'dice_roll' && lastMove.session_id !== sessionId) {
      setDiceValue(lastMove.move_data.value as number);
    }
  }, [moves, sessionId]);

  const rollDice = async () => {
    if (!isMyTurn || isRolling || hasRolled) return;

    setIsRolling(true);
    playDiceRoll(); // Play dice roll sound
    
    const rollAnimation = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
    }, 100);

    setTimeout(async () => {
      clearInterval(rollAnimation);
      const finalValue = Math.floor(Math.random() * 6) + 1;
      setDiceValue(finalValue);
      setIsRolling(false);
      setHasRolled(true);

      // Play special sound if rolled a 6
      if (finalValue === 6) {
        playSixRolled();
      }

      await onMove('dice_roll', { value: finalValue });

      const tokens = (myPlayer?.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1];
      const hasValidMove = tokens.some((pos) => {
        if (pos === -1 && finalValue === 6) return true;
        if (pos >= 0 && pos < 52) return true;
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
      if (diceValue !== 6) return;
      newPos = START_POSITIONS[myPlayerIndex];
    } else {
      newPos = currentPos + diceValue;
      if (newPos > 51) {
        newPos = newPos - 52;
      }
    }

    tokens[tokenIndex] = newPos;
    playTokenMove(); // Play token move sound

    let didCapture = false;
    for (const player of players) {
      if (player.session_id === sessionId) continue;
      
      const otherTokens = [...((player.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1])];
      const safeSpots = (game.game_state as { safeSpots?: number[] })?.safeSpots || [];
      
      otherTokens.forEach((pos, idx) => {
        if (pos === newPos && !safeSpots.includes(pos)) {
          otherTokens[idx] = -1;
          didCapture = true;
          onUpdatePlayer(player.id, { player_state: { tokens: otherTokens } });
        }
      });
    }

    // Play capture sound if we captured an opponent
    if (didCapture) {
      setTimeout(() => playCapture(), 150);
    }

    await onMove('token_move', { tokenIndex, from: currentPos, to: newPos, diceValue });
    await onUpdatePlayer(myPlayer.id, { player_state: { tokens } });

    const allHome = tokens.every(t => t >= 52);
    if (allHome) {
      playVictory(); // Play victory fanfare
      await onEndGame(sessionId);
      return;
    }

    if (diceValue !== 6) {
      await onNextTurn();
    }
    
    setHasRolled(false);
    setDiceValue(null);
    setSelectedToken(null);
  };

  const DiceIcon = diceValue ? DiceIcons[diceValue - 1] : Dice1;

  // Calculate token position on the board path
  const getTokenPosition = (trackPos: number) => {
    // Simplified path positions - a square path around the center
    const pathLength = 52;
    const segment = Math.floor(trackPos / 13);
    const posInSegment = trackPos % 13;
    
    // Each segment goes around the board
    let x = 0, y = 0;
    const cellSize = 16; // percentage
    const offset = 12; // starting offset
    
    switch (segment) {
      case 0: // Top side, left to right
        x = offset + posInSegment * 5.5;
        y = 8;
        break;
      case 1: // Right side, top to bottom
        x = 80;
        y = offset + posInSegment * 5.5;
        break;
      case 2: // Bottom side, right to left
        x = 80 - posInSegment * 5.5;
        y = 80;
        break;
      case 3: // Left side, bottom to top
        x = 8;
        y = 80 - posInSegment * 5.5;
        break;
    }
    
    return { x: `${x}%`, y: `${y}%` };
  };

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

      {/* Ludo Board */}
      <div className="relative mx-auto aspect-square max-w-[280px] w-full">
        {/* Main board background */}
        <div className="absolute inset-0 bg-background border-2 border-border rounded-lg overflow-hidden">
          
          {/* Cross pattern - horizontal arm */}
          <div className="absolute top-1/2 left-0 right-0 h-[20%] -translate-y-1/2 bg-muted/50" />
          
          {/* Cross pattern - vertical arm */}
          <div className="absolute left-1/2 top-0 bottom-0 w-[20%] -translate-x-1/2 bg-muted/50" />
          
          {/* Center home triangle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[20%] h-[20%] bg-background border border-border rounded-sm z-10 flex items-center justify-center">
            <span className="text-xs text-muted-foreground font-medium">HOME</span>
          </div>
          
          {/* Player home bases - corners */}
          {/* Red - Top Left */}
          <div 
            className="absolute top-[2%] left-[2%] w-[38%] h-[38%] rounded-lg border-2 flex flex-wrap items-center justify-center gap-1 p-2"
            style={{ backgroundColor: PLAYER_BG_COLORS[0], borderColor: PLAYER_COLORS[0] }}
          >
            {players[0] && (
              <>
                {((players[0].player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1]).map((pos, idx) => (
                  pos === -1 && (
                    <button
                      key={idx}
                      className={cn(
                        "w-5 h-5 rounded-full border-2 transition-all shadow-md",
                        players[0].session_id === sessionId && isMyTurn && hasRolled && diceValue === 6 &&
                          "cursor-pointer hover:scale-110 ring-2 ring-white/70 animate-pulse"
                      )}
                      style={{ backgroundColor: PLAYER_COLORS[0], borderColor: '#fff' }}
                      onClick={() => players[0].session_id === sessionId && moveToken(idx)}
                      disabled={!isMyTurn || !hasRolled || diceValue !== 6}
                    />
                  )
                ))}
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground truncate max-w-full">
                  {players[0].user_name}
                </span>
              </>
            )}
            {!players[0] && <div className="w-5 h-5 rounded-full border-2 border-dashed opacity-30" style={{ borderColor: PLAYER_COLORS[0] }} />}
          </div>
          
          {/* Green - Top Right */}
          <div 
            className="absolute top-[2%] right-[2%] w-[38%] h-[38%] rounded-lg border-2 flex flex-wrap items-center justify-center gap-1 p-2"
            style={{ backgroundColor: PLAYER_BG_COLORS[1], borderColor: PLAYER_COLORS[1] }}
          >
            {players[1] && (
              <>
                {((players[1].player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1]).map((pos, idx) => (
                  pos === -1 && (
                    <button
                      key={idx}
                      className={cn(
                        "w-5 h-5 rounded-full border-2 transition-all shadow-md",
                        players[1].session_id === sessionId && isMyTurn && hasRolled && diceValue === 6 &&
                          "cursor-pointer hover:scale-110 ring-2 ring-white/70 animate-pulse"
                      )}
                      style={{ backgroundColor: PLAYER_COLORS[1], borderColor: '#fff' }}
                      onClick={() => players[1].session_id === sessionId && moveToken(idx)}
                      disabled={!isMyTurn || !hasRolled || diceValue !== 6}
                    />
                  )
                ))}
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground truncate max-w-full">
                  {players[1].user_name}
                </span>
              </>
            )}
            {!players[1] && <div className="w-5 h-5 rounded-full border-2 border-dashed opacity-30" style={{ borderColor: PLAYER_COLORS[1] }} />}
          </div>
          
          {/* Blue - Bottom Right */}
          <div 
            className="absolute bottom-[2%] right-[2%] w-[38%] h-[38%] rounded-lg border-2 flex flex-wrap items-center justify-center gap-1 p-2"
            style={{ backgroundColor: PLAYER_BG_COLORS[2], borderColor: PLAYER_COLORS[2] }}
          >
            {players[2] && (
              <>
                {((players[2].player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1]).map((pos, idx) => (
                  pos === -1 && (
                    <button
                      key={idx}
                      className={cn(
                        "w-5 h-5 rounded-full border-2 transition-all shadow-md",
                        players[2].session_id === sessionId && isMyTurn && hasRolled && diceValue === 6 &&
                          "cursor-pointer hover:scale-110 ring-2 ring-white/70 animate-pulse"
                      )}
                      style={{ backgroundColor: PLAYER_COLORS[2], borderColor: '#fff' }}
                      onClick={() => players[2].session_id === sessionId && moveToken(idx)}
                      disabled={!isMyTurn || !hasRolled || diceValue !== 6}
                    />
                  )
                ))}
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground truncate max-w-full">
                  {players[2].user_name}
                </span>
              </>
            )}
            {!players[2] && <div className="w-5 h-5 rounded-full border-2 border-dashed opacity-30" style={{ borderColor: PLAYER_COLORS[2] }} />}
          </div>
          
          {/* Yellow - Bottom Left */}
          <div 
            className="absolute bottom-[2%] left-[2%] w-[38%] h-[38%] rounded-lg border-2 flex flex-wrap items-center justify-center gap-1 p-2"
            style={{ backgroundColor: PLAYER_BG_COLORS[3], borderColor: PLAYER_COLORS[3] }}
          >
            {players[3] && (
              <>
                {((players[3].player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1]).map((pos, idx) => (
                  pos === -1 && (
                    <button
                      key={idx}
                      className={cn(
                        "w-5 h-5 rounded-full border-2 transition-all shadow-md",
                        players[3].session_id === sessionId && isMyTurn && hasRolled && diceValue === 6 &&
                          "cursor-pointer hover:scale-110 ring-2 ring-white/70 animate-pulse"
                      )}
                      style={{ backgroundColor: PLAYER_COLORS[3], borderColor: '#fff' }}
                      onClick={() => players[3].session_id === sessionId && moveToken(idx)}
                      disabled={!isMyTurn || !hasRolled || diceValue !== 6}
                    />
                  )
                ))}
                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground truncate max-w-full">
                  {players[3].user_name}
                </span>
              </>
            )}
            {!players[3] && <div className="w-5 h-5 rounded-full border-2 border-dashed opacity-30" style={{ borderColor: PLAYER_COLORS[3] }} />}
          </div>
          
          {/* Tokens on track */}
          {players.map((player, playerIdx) => {
            const tokens = (player.player_state as { tokens?: number[] })?.tokens || [-1, -1, -1, -1];
            
            return tokens.map((pos, tokenIdx) => {
              if (pos < 0) return null;
              
              const position = getTokenPosition(pos);

              return (
                <button
                  key={`${player.id}-${tokenIdx}`}
                  className={cn(
                    "absolute w-5 h-5 rounded-full border-2 -translate-x-1/2 -translate-y-1/2 transition-all z-20 shadow-lg",
                    player.session_id === sessionId && isMyTurn && hasRolled &&
                      "cursor-pointer hover:scale-125 ring-2 ring-white/70 animate-pulse"
                  )}
                  style={{
                    left: position.x,
                    top: position.y,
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
        <div className="flex items-center gap-2">
          <button
            onClick={rollDice}
            disabled={!isMyTurn || isRolling || hasRolled}
            className={cn(
              "p-4 rounded-xl transition-all border-2",
              isMyTurn && !hasRolled
                ? "bg-primary/20 hover:bg-primary/30 cursor-pointer animate-pulse border-primary/50"
                : "bg-muted/20 border-border",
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
          
          {/* Sound toggle button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            className="h-10 w-10 rounded-full"
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-muted-foreground" />
            ) : (
              <Volume2 className="h-5 w-5 text-primary" />
            )}
          </Button>
        </div>
        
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
                "p-2 rounded-lg text-xs border",
                player.session_id === game.current_turn && "ring-2 ring-primary"
              )}
              style={{ 
                backgroundColor: `${PLAYER_COLORS[idx]}15`,
                borderColor: `${PLAYER_COLORS[idx]}40`
              }}
            >
              <div className="font-medium truncate" style={{ color: PLAYER_COLORS[idx] }}>
                {player.user_name}
              </div>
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

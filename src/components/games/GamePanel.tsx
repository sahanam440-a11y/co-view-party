import { useState, useEffect } from 'react';
import { Gamepad2, Users, Dice1, Music, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGames, GameType } from '@/hooks/useGames';
import { LudoGame } from './LudoGame';
import { AntakshariGame } from './AntakshariGame';
import { NPATGame } from './NPATGame';
import { cn } from '@/lib/utils';

interface GamePanelProps {
  roomId: string;
  sessionId: string;
  userName: string;
  userColor: string;
  participantCount: number;
}

const GAMES = [
  {
    id: 'ludo' as GameType,
    name: 'Ludo',
    icon: Dice1,
    minPlayers: 2,
    maxPlayers: 4,
    description: 'Classic board game - race your tokens home!',
  },
  {
    id: 'antakshari' as GameType,
    name: 'Antakshari',
    icon: Music,
    minPlayers: 2,
    maxPlayers: 10,
    description: 'Sing songs starting with the last letter!',
  },
  {
    id: 'npat' as GameType,
    name: 'Name Place Animal Thing',
    icon: FileText,
    minPlayers: 2,
    maxPlayers: 10,
    description: 'Fill categories before time runs out!',
  },
];

export const GamePanel = ({
  roomId,
  sessionId,
  userName,
  userColor,
  participantCount,
}: GamePanelProps) => {
  // Auto-expand when there are enough players for games
  const [isExpanded, setIsExpanded] = useState(participantCount >= 2);
  
  // Auto-expand when participant count reaches 2+
  useEffect(() => {
    if (participantCount >= 2) {
      setIsExpanded(true);
    }
  }, [participantCount]);
  const {
    activeGame,
    players,
    moves,
    loading,
    isMyTurn,
    myPlayer,
    createGame,
    joinGame,
    startGame,
    makeMove,
    updateGameState,
    updatePlayerState,
    endGame,
    nextTurn,
  } = useGames(roomId, sessionId, userName, userColor);

  const handleStartGame = async (gameType: GameType) => {
    await createGame(gameType);
  };

  const handleJoinGame = async () => {
    if (activeGame) {
      await joinGame(activeGame.id);
    }
  };

  const isPlayerInGame = players.some(p => p.session_id === sessionId);
  const canStartGame = activeGame?.status === 'waiting' && players.length >= 2;
  const availableGames = GAMES.filter(g => participantCount >= g.minPlayers);

  // Render active game
  if (activeGame && activeGame.status !== 'finished') {
    return (
      <div className="bg-card/40 backdrop-blur-md border border-border/50 h-full flex flex-col">
        <div className="p-3 border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">
              {GAMES.find(g => g.id === activeGame.game_type)?.name || 'Game'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {players.length} players
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7"
              onClick={() => endGame()}
            >
              End Game
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          {activeGame.status === 'waiting' ? (
            <div className="p-4 flex flex-col items-center justify-center h-full gap-4">
              <div className="text-center">
                <h3 className="font-semibold mb-2">Waiting for players...</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {players.length} player{players.length !== 1 ? 's' : ''} joined
                </p>
                <div className="flex flex-wrap gap-2 justify-center mb-4">
                  {players.map(p => (
                    <span
                      key={p.id}
                      className="px-2 py-1 rounded text-xs"
                      style={{ backgroundColor: `${p.user_color}30`, color: p.user_color }}
                    >
                      {p.user_name}
                    </span>
                  ))}
                </div>
              </div>
              
              {!isPlayerInGame && (
                <Button onClick={handleJoinGame} disabled={loading}>
                  Join Game
                </Button>
              )}
              
              {isPlayerInGame && canStartGame && (
                <Button onClick={startGame} disabled={loading}>
                  Start Game ({players.length} players)
                </Button>
              )}
              
              {isPlayerInGame && !canStartGame && (
                <p className="text-sm text-muted-foreground">
                  Need at least 2 players to start
                </p>
              )}
            </div>
          ) : (
            <ScrollArea className="h-full">
              {activeGame.game_type === 'ludo' && (
                <LudoGame
                  game={activeGame}
                  players={players}
                  moves={moves}
                  sessionId={sessionId}
                  isMyTurn={isMyTurn}
                  myPlayer={myPlayer}
                  onMove={makeMove}
                  onUpdateGame={updateGameState}
                  onUpdatePlayer={updatePlayerState}
                  onNextTurn={nextTurn}
                  onEndGame={endGame}
                />
              )}
              {activeGame.game_type === 'antakshari' && (
                <AntakshariGame
                  game={activeGame}
                  players={players}
                  moves={moves}
                  sessionId={sessionId}
                  isMyTurn={isMyTurn}
                  myPlayer={myPlayer}
                  onMove={makeMove}
                  onUpdateGame={updateGameState}
                  onNextTurn={nextTurn}
                  onEndGame={endGame}
                />
              )}
              {activeGame.game_type === 'npat' && (
                <NPATGame
                  game={activeGame}
                  players={players}
                  moves={moves}
                  sessionId={sessionId}
                  isMyTurn={isMyTurn}
                  myPlayer={myPlayer}
                  onMove={makeMove}
                  onUpdateGame={updateGameState}
                  onUpdatePlayer={updatePlayerState}
                  onNextTurn={nextTurn}
                  onEndGame={endGame}
                />
              )}
            </ScrollArea>
          )}
        </div>
      </div>
    );
  }

  // Game selection screen
  return (
    <div className="bg-card/40 backdrop-blur-md border border-border/50 h-full flex flex-col">
      <button
        className="p-3 border-b border-border/50 flex items-center justify-between w-full hover:bg-card/60 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">Games</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{participantCount}</span>
        </div>
      </button>

      <div className={cn(
        "transition-all duration-300 overflow-hidden",
        isExpanded ? "flex-1" : "h-0"
      )}>
        <ScrollArea className="h-full p-3">
          {availableGames.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <p>Need at least 2 players to play games!</p>
              <p className="text-xs mt-1">Invite friends to join the room</p>
            </div>
          ) : (
            <div className="space-y-2">
              {availableGames.map(game => {
                const Icon = game.icon;
                const isAvailable = participantCount >= game.minPlayers && 
                                   participantCount <= game.maxPlayers;
                
                return (
                  <button
                    key={game.id}
                    className={cn(
                      "w-full p-3 rounded-lg border text-left transition-all",
                      "hover:bg-primary/10 hover:border-primary/50",
                      "bg-background/50 border-border/50"
                    )}
                    onClick={() => handleStartGame(game.id)}
                    disabled={!isAvailable || loading}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-sm">{game.name}</h4>
                          <span className="text-xs text-muted-foreground">
                            {game.minPlayers}-{game.maxPlayers} players
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {game.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {!isExpanded && availableGames.length > 0 && (
        <div className="p-2 text-center">
          <span className="text-xs text-muted-foreground">
            {availableGames.length} game{availableGames.length !== 1 ? 's' : ''} available
          </span>
        </div>
      )}
    </div>
  );
};

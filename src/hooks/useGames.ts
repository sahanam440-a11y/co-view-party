import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type GameType = 'ludo' | 'antakshari' | 'npat';
export type GameStatus = 'waiting' | 'playing' | 'finished';

export interface GameSession {
  id: string;
  room_id: string;
  game_type: GameType;
  status: GameStatus;
  current_turn: string | null;
  turn_order: string[];
  game_state: Record<string, unknown>;
  winner_session_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface GamePlayer {
  id: string;
  game_id: string;
  session_id: string;
  user_name: string;
  user_color: string;
  score: number;
  player_state: Record<string, unknown>;
  joined_at: string;
}

export interface GameMove {
  id: string;
  game_id: string;
  session_id: string;
  user_name: string;
  move_type: string;
  move_data: Record<string, unknown>;
  created_at: string;
}

export const useGames = (roomId: string, sessionId: string, userName: string, userColor: string) => {
  const [activeGame, setActiveGame] = useState<GameSession | null>(null);
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [moves, setMoves] = useState<GameMove[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch active game for room
  const fetchActiveGame = useCallback(async () => {
    if (!roomId) return;

    const { data } = await supabase
      .from('game_sessions')
      .select('*')
      .eq('room_id', roomId)
      .in('status', ['waiting', 'playing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setActiveGame(data as unknown as GameSession);
    } else {
      setActiveGame(null);
    }
  }, [roomId]);

  // Fetch players for current game
  const fetchPlayers = useCallback(async () => {
    if (!activeGame?.id) return;

    const { data } = await supabase
      .from('game_players')
      .select('*')
      .eq('game_id', activeGame.id)
      .order('joined_at', { ascending: true });

    if (data) {
      setPlayers(data as unknown as GamePlayer[]);
    }
  }, [activeGame?.id]);

  // Fetch moves for current game
  const fetchMoves = useCallback(async () => {
    if (!activeGame?.id) return;

    const { data } = await supabase
      .from('game_moves')
      .select('*')
      .eq('game_id', activeGame.id)
      .order('created_at', { ascending: true });

    if (data) {
      setMoves(data as unknown as GameMove[]);
    }
  }, [activeGame?.id]);

  // Create a new game
  const createGame = useCallback(async (gameType: GameType) => {
    if (!roomId) return null;

    setLoading(true);
    
    // End any existing active games
    await supabase
      .from('game_sessions')
      .update({ status: 'finished' })
      .eq('room_id', roomId)
      .in('status', ['waiting', 'playing']);

    const { data, error } = await supabase
      .from('game_sessions')
      .insert({
        room_id: roomId,
        game_type: gameType,
        status: 'waiting',
        game_state: getInitialGameState(gameType) as unknown as Record<string, never>,
      } as never)
      .select()
      .single();

    if (error) {
      console.error('Failed to create game:', error);
      setLoading(false);
      return null;
    }

    const gameSession = data as unknown as GameSession;
    setActiveGame(gameSession);
    
    // Auto-join the game
    await joinGame(gameSession.id);
    
    setLoading(false);
    return gameSession;
  }, [roomId, sessionId, userName, userColor]);

  // Join the game
  const joinGame = useCallback(async (gameId: string) => {
    if (!sessionId || !userName) return;

    // Check if already joined
    const { data: existing } = await supabase
      .from('game_players')
      .select('id')
      .eq('game_id', gameId)
      .eq('session_id', sessionId)
      .maybeSingle();

    if (!existing) {
      const playerState = activeGame?.game_type === 'ludo' 
        ? { tokens: [-1, -1, -1, -1] } // -1 means in base
        : {};

      await supabase.from('game_players').insert({
        game_id: gameId,
        session_id: sessionId,
        user_name: userName,
        user_color: userColor,
        player_state: playerState,
      });
    }
  }, [sessionId, userName, userColor, activeGame?.game_type]);

  // Start the game
  const startGame = useCallback(async () => {
    if (!activeGame?.id || players.length < 2) return;

    const turnOrder = players.map(p => p.session_id);
    
    await supabase
      .from('game_sessions')
      .update({
        status: 'playing',
        current_turn: turnOrder[0],
        turn_order: turnOrder,
        game_state: {
          ...activeGame.game_state,
          round: 1,
          started_at: new Date().toISOString(),
        },
      })
      .eq('id', activeGame.id);
  }, [activeGame, players]);

  // Make a move
  const makeMove = useCallback(async (moveType: string, moveData: Record<string, unknown>) => {
    if (!activeGame?.id || !sessionId || !userName) return;

    await supabase.from('game_moves').insert({
      game_id: activeGame.id,
      session_id: sessionId,
      user_name: userName,
      move_type: moveType,
      move_data: moveData as never,
    } as never);
  }, [activeGame?.id, sessionId, userName]);

  // Update game state
  const updateGameState = useCallback(async (updates: Partial<GameSession>) => {
    if (!activeGame?.id) return;

    await supabase
      .from('game_sessions')
      .update(updates as never)
      .eq('id', activeGame.id);
  }, [activeGame?.id]);

  // Update player state
  const updatePlayerState = useCallback(async (playerId: string, updates: Partial<GamePlayer>) => {
    await supabase
      .from('game_players')
      .update(updates as never)
      .eq('id', playerId);
  }, []);

  // End game
  const endGame = useCallback(async (winnerId?: string) => {
    if (!activeGame?.id) return;

    await supabase
      .from('game_sessions')
      .update({
        status: 'finished',
        winner_session_id: winnerId || null,
      })
      .eq('id', activeGame.id);

    setActiveGame(null);
    setPlayers([]);
    setMoves([]);
  }, [activeGame?.id]);

  // Get next turn
  const getNextTurn = useCallback(() => {
    if (!activeGame?.turn_order || !activeGame.current_turn) return null;
    
    const currentIndex = activeGame.turn_order.indexOf(activeGame.current_turn);
    const nextIndex = (currentIndex + 1) % activeGame.turn_order.length;
    return activeGame.turn_order[nextIndex];
  }, [activeGame?.turn_order, activeGame?.current_turn]);

  // Advance to next turn
  const nextTurn = useCallback(async () => {
    const next = getNextTurn();
    if (next) {
      await updateGameState({ current_turn: next });
    }
  }, [getNextTurn, updateGameState]);

  // Initial fetch
  useEffect(() => {
    fetchActiveGame();
  }, [fetchActiveGame]);

  // Fetch players and moves when game changes
  useEffect(() => {
    if (activeGame?.id) {
      fetchPlayers();
      fetchMoves();
    }
  }, [activeGame?.id, fetchPlayers, fetchMoves]);

  // Real-time subscriptions
  useEffect(() => {
    if (!roomId) return;

    const channel = supabase
      .channel(`games-${roomId}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'game_sessions', filter: `room_id=eq.${roomId}` }, 
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const game = payload.new as unknown as GameSession;
            if (game.status !== 'finished') {
              setActiveGame(game);
            } else if (activeGame?.id === game.id) {
              setActiveGame(null);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, activeGame?.id]);

  // Subscribe to players and moves for active game
  useEffect(() => {
    if (!activeGame?.id) return;

    const channel = supabase
      .channel(`game-details-${activeGame.id}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'game_players', filter: `game_id=eq.${activeGame.id}` },
        () => fetchPlayers()
      )
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'game_moves', filter: `game_id=eq.${activeGame.id}` },
        (payload) => {
          setMoves(prev => [...prev, payload.new as unknown as GameMove]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeGame?.id, fetchPlayers]);

  return {
    activeGame,
    players,
    moves,
    loading,
    isMyTurn: activeGame?.current_turn === sessionId,
    myPlayer: players.find(p => p.session_id === sessionId),
    createGame,
    joinGame,
    startGame,
    makeMove,
    updateGameState,
    updatePlayerState,
    endGame,
    nextTurn,
    getNextTurn,
    fetchActiveGame,
  };
};

// Helper to get initial game state
function getInitialGameState(gameType: GameType): Record<string, unknown> {
  switch (gameType) {
    case 'ludo':
      return {
        board: Array(52).fill(null), // Main track
        safeSpots: [0, 8, 13, 21, 26, 34, 39, 47], // Star positions
      };
    case 'antakshari':
      return {
        currentLetter: null,
        timeLimit: 30, // seconds
        songs: [],
      };
    case 'npat':
      return {
        currentLetter: null,
        round: 0,
        maxRounds: 5,
        timeLimit: 60, // seconds
        categories: ['Name', 'Place', 'Animal', 'Thing'],
      };
    default:
      return {};
  }
}

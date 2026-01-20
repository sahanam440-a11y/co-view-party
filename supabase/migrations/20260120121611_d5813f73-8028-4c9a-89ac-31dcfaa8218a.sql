-- First create the update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create game_sessions table to track active games in rooms
CREATE TABLE public.game_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  game_type TEXT NOT NULL, -- 'ludo', 'antakshari', 'npat' (name-place-animal-thing)
  status TEXT NOT NULL DEFAULT 'waiting', -- 'waiting', 'playing', 'finished'
  current_turn TEXT, -- session_id of current player
  turn_order TEXT[] DEFAULT '{}', -- array of session_ids in turn order
  game_state JSONB DEFAULT '{}', -- flexible game-specific state
  winner_session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create game_players table to track players in a game
CREATE TABLE public.game_players (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  game_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_color TEXT NOT NULL DEFAULT '#8B5CF6',
  score INTEGER NOT NULL DEFAULT 0,
  player_state JSONB DEFAULT '{}', -- player-specific state (e.g., Ludo token positions)
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create game_moves table to track individual moves for real-time sync
CREATE TABLE public.game_moves (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  game_id UUID NOT NULL REFERENCES public.game_sessions(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  move_type TEXT NOT NULL, -- 'dice_roll', 'token_move', 'song_submit', 'npat_submit', etc.
  move_data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_moves ENABLE ROW LEVEL SECURITY;

-- RLS Policies for game_sessions (public access for room participants)
CREATE POLICY "Anyone can view game sessions" ON public.game_sessions FOR SELECT USING (true);
CREATE POLICY "Anyone can create game sessions" ON public.game_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update game sessions" ON public.game_sessions FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete game sessions" ON public.game_sessions FOR DELETE USING (true);

-- RLS Policies for game_players
CREATE POLICY "Anyone can view game players" ON public.game_players FOR SELECT USING (true);
CREATE POLICY "Anyone can join games" ON public.game_players FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update game players" ON public.game_players FOR UPDATE USING (true);
CREATE POLICY "Anyone can leave games" ON public.game_players FOR DELETE USING (true);

-- RLS Policies for game_moves
CREATE POLICY "Anyone can view game moves" ON public.game_moves FOR SELECT USING (true);
CREATE POLICY "Anyone can make moves" ON public.game_moves FOR INSERT WITH CHECK (true);

-- Create updated_at trigger for game_sessions
CREATE TRIGGER update_game_sessions_updated_at
BEFORE UPDATE ON public.game_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for game tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_moves;

-- Create index for faster queries
CREATE INDEX idx_game_sessions_room_id ON public.game_sessions(room_id);
CREATE INDEX idx_game_players_game_id ON public.game_players(game_id);
CREATE INDEX idx_game_moves_game_id ON public.game_moves(game_id);
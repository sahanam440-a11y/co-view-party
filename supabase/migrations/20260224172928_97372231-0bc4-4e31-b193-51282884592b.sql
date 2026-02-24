
-- Fix rooms table: drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Anyone can create rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can read rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can update rooms" ON public.rooms;
DROP POLICY IF EXISTS "Service role can delete rooms" ON public.rooms;

CREATE POLICY "Anyone can create rooms" ON public.rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read rooms" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "Anyone can update rooms" ON public.rooms FOR UPDATE USING (true);
CREATE POLICY "Service role can delete rooms" ON public.rooms FOR DELETE USING (true);

-- Fix room_participants table
DROP POLICY IF EXISTS "Anyone can join rooms" ON public.room_participants;
DROP POLICY IF EXISTS "Anyone can leave rooms" ON public.room_participants;
DROP POLICY IF EXISTS "Anyone can read participants" ON public.room_participants;
DROP POLICY IF EXISTS "Anyone can update participants" ON public.room_participants;

CREATE POLICY "Anyone can join rooms" ON public.room_participants FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can leave rooms" ON public.room_participants FOR DELETE USING (true);
CREATE POLICY "Anyone can read participants" ON public.room_participants FOR SELECT USING (true);
CREATE POLICY "Anyone can update participants" ON public.room_participants FOR UPDATE USING (true);

-- Fix chat_messages table
DROP POLICY IF EXISTS "Anyone can read messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Anyone can send messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can delete their own messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can hard delete their own messages" ON public.chat_messages;

CREATE POLICY "Anyone can read messages" ON public.chat_messages FOR SELECT USING (true);
CREATE POLICY "Anyone can send messages" ON public.chat_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can delete their own messages" ON public.chat_messages FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Users can hard delete their own messages" ON public.chat_messages FOR DELETE USING (true);

-- Fix playlist_items table
DROP POLICY IF EXISTS "Anyone can add to playlist" ON public.playlist_items;
DROP POLICY IF EXISTS "Anyone can read playlist" ON public.playlist_items;
DROP POLICY IF EXISTS "Anyone can remove from playlist" ON public.playlist_items;
DROP POLICY IF EXISTS "Anyone can update playlist" ON public.playlist_items;

CREATE POLICY "Anyone can add to playlist" ON public.playlist_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read playlist" ON public.playlist_items FOR SELECT USING (true);
CREATE POLICY "Anyone can remove from playlist" ON public.playlist_items FOR DELETE USING (true);
CREATE POLICY "Anyone can update playlist" ON public.playlist_items FOR UPDATE USING (true);

-- Fix game_sessions table
DROP POLICY IF EXISTS "Anyone can create game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Anyone can delete game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Anyone can update game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Anyone can view game sessions" ON public.game_sessions;

CREATE POLICY "Anyone can create game sessions" ON public.game_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can delete game sessions" ON public.game_sessions FOR DELETE USING (true);
CREATE POLICY "Anyone can update game sessions" ON public.game_sessions FOR UPDATE USING (true);
CREATE POLICY "Anyone can view game sessions" ON public.game_sessions FOR SELECT USING (true);

-- Fix game_moves table
DROP POLICY IF EXISTS "Anyone can make moves" ON public.game_moves;
DROP POLICY IF EXISTS "Anyone can view game moves" ON public.game_moves;

CREATE POLICY "Anyone can make moves" ON public.game_moves FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view game moves" ON public.game_moves FOR SELECT USING (true);

-- Fix game_players table
DROP POLICY IF EXISTS "Anyone can join games" ON public.game_players;
DROP POLICY IF EXISTS "Anyone can leave games" ON public.game_players;
DROP POLICY IF EXISTS "Anyone can update game players" ON public.game_players;
DROP POLICY IF EXISTS "Anyone can view game players" ON public.game_players;

CREATE POLICY "Anyone can join games" ON public.game_players FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can leave games" ON public.game_players FOR DELETE USING (true);
CREATE POLICY "Anyone can update game players" ON public.game_players FOR UPDATE USING (true);
CREATE POLICY "Anyone can view game players" ON public.game_players FOR SELECT USING (true);

-- Fix pomodoro_sessions table
DROP POLICY IF EXISTS "Anyone can create pomodoro sessions" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "Anyone can delete pomodoro sessions" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "Anyone can update their pomodoro session" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "Anyone can view pomodoro sessions" ON public.pomodoro_sessions;

CREATE POLICY "Anyone can create pomodoro sessions" ON public.pomodoro_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can delete pomodoro sessions" ON public.pomodoro_sessions FOR DELETE USING (true);
CREATE POLICY "Anyone can update their pomodoro session" ON public.pomodoro_sessions FOR UPDATE USING (true);
CREATE POLICY "Anyone can view pomodoro sessions" ON public.pomodoro_sessions FOR SELECT USING (true);

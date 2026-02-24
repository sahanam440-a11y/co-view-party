
-- Fix rooms table policies: drop restrictive, create permissive
DROP POLICY IF EXISTS "rooms_insert" ON public.rooms;
DROP POLICY IF EXISTS "rooms_select" ON public.rooms;
DROP POLICY IF EXISTS "rooms_update" ON public.rooms;
DROP POLICY IF EXISTS "rooms_delete" ON public.rooms;

CREATE POLICY "rooms_insert" ON public.rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "rooms_select" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "rooms_update" ON public.rooms FOR UPDATE USING (true);
CREATE POLICY "rooms_delete" ON public.rooms FOR DELETE USING (true);

-- Fix room_participants table policies
DROP POLICY IF EXISTS "participants_insert" ON public.room_participants;
DROP POLICY IF EXISTS "participants_select" ON public.room_participants;
DROP POLICY IF EXISTS "participants_update" ON public.room_participants;
DROP POLICY IF EXISTS "participants_delete" ON public.room_participants;

CREATE POLICY "participants_insert" ON public.room_participants FOR INSERT WITH CHECK (true);
CREATE POLICY "participants_select" ON public.room_participants FOR SELECT USING (true);
CREATE POLICY "participants_update" ON public.room_participants FOR UPDATE USING (true);
CREATE POLICY "participants_delete" ON public.room_participants FOR DELETE USING (true);

-- Fix chat_messages table policies
DROP POLICY IF EXISTS "messages_insert" ON public.chat_messages;
DROP POLICY IF EXISTS "messages_select" ON public.chat_messages;
DROP POLICY IF EXISTS "messages_update" ON public.chat_messages;
DROP POLICY IF EXISTS "messages_delete" ON public.chat_messages;

CREATE POLICY "messages_insert" ON public.chat_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "messages_select" ON public.chat_messages FOR SELECT USING (true);
CREATE POLICY "messages_update" ON public.chat_messages FOR UPDATE USING (true);
CREATE POLICY "messages_delete" ON public.chat_messages FOR DELETE USING (true);

-- Fix playlist_items table policies
DROP POLICY IF EXISTS "playlist_insert" ON public.playlist_items;
DROP POLICY IF EXISTS "playlist_select" ON public.playlist_items;
DROP POLICY IF EXISTS "playlist_update" ON public.playlist_items;
DROP POLICY IF EXISTS "playlist_delete" ON public.playlist_items;

CREATE POLICY "playlist_insert" ON public.playlist_items FOR INSERT WITH CHECK (true);
CREATE POLICY "playlist_select" ON public.playlist_items FOR SELECT USING (true);
CREATE POLICY "playlist_update" ON public.playlist_items FOR UPDATE USING (true);
CREATE POLICY "playlist_delete" ON public.playlist_items FOR DELETE USING (true);

-- Fix game_sessions table policies
DROP POLICY IF EXISTS "games_insert" ON public.game_sessions;
DROP POLICY IF EXISTS "games_select" ON public.game_sessions;
DROP POLICY IF EXISTS "games_update" ON public.game_sessions;
DROP POLICY IF EXISTS "games_delete" ON public.game_sessions;

CREATE POLICY "games_insert" ON public.game_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "games_select" ON public.game_sessions FOR SELECT USING (true);
CREATE POLICY "games_update" ON public.game_sessions FOR UPDATE USING (true);
CREATE POLICY "games_delete" ON public.game_sessions FOR DELETE USING (true);

-- Fix game_moves table policies
DROP POLICY IF EXISTS "moves_insert" ON public.game_moves;
DROP POLICY IF EXISTS "moves_select" ON public.game_moves;

CREATE POLICY "moves_insert" ON public.game_moves FOR INSERT WITH CHECK (true);
CREATE POLICY "moves_select" ON public.game_moves FOR SELECT USING (true);

-- Fix game_players table policies
DROP POLICY IF EXISTS "players_insert" ON public.game_players;
DROP POLICY IF EXISTS "players_select" ON public.game_players;
DROP POLICY IF EXISTS "players_update" ON public.game_players;
DROP POLICY IF EXISTS "players_delete" ON public.game_players;

CREATE POLICY "players_insert" ON public.game_players FOR INSERT WITH CHECK (true);
CREATE POLICY "players_select" ON public.game_players FOR SELECT USING (true);
CREATE POLICY "players_update" ON public.game_players FOR UPDATE USING (true);
CREATE POLICY "players_delete" ON public.game_players FOR DELETE USING (true);

-- Fix pomodoro_sessions table policies
DROP POLICY IF EXISTS "pomodoro_insert" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "pomodoro_select" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "pomodoro_update" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "pomodoro_delete" ON public.pomodoro_sessions;

CREATE POLICY "pomodoro_insert" ON public.pomodoro_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "pomodoro_select" ON public.pomodoro_sessions FOR SELECT USING (true);
CREATE POLICY "pomodoro_update" ON public.pomodoro_sessions FOR UPDATE USING (true);
CREATE POLICY "pomodoro_delete" ON public.pomodoro_sessions FOR DELETE USING (true);

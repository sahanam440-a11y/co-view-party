
-- Drop all RESTRICTIVE policies and recreate as PERMISSIVE for all tables

-- rooms
DROP POLICY IF EXISTS "allow_select" ON public.rooms;
DROP POLICY IF EXISTS "allow_insert" ON public.rooms;
DROP POLICY IF EXISTS "allow_update" ON public.rooms;
DROP POLICY IF EXISTS "allow_delete" ON public.rooms;
CREATE POLICY "allow_select" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.rooms FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.rooms FOR DELETE USING (true);

-- room_participants
DROP POLICY IF EXISTS "allow_select" ON public.room_participants;
DROP POLICY IF EXISTS "allow_insert" ON public.room_participants;
DROP POLICY IF EXISTS "allow_update" ON public.room_participants;
DROP POLICY IF EXISTS "allow_delete" ON public.room_participants;
CREATE POLICY "allow_select" ON public.room_participants FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.room_participants FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.room_participants FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.room_participants FOR DELETE USING (true);

-- chat_messages
DROP POLICY IF EXISTS "allow_select" ON public.chat_messages;
DROP POLICY IF EXISTS "allow_insert" ON public.chat_messages;
DROP POLICY IF EXISTS "allow_update" ON public.chat_messages;
DROP POLICY IF EXISTS "allow_delete" ON public.chat_messages;
CREATE POLICY "allow_select" ON public.chat_messages FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.chat_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.chat_messages FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.chat_messages FOR DELETE USING (true);

-- playlist_items
DROP POLICY IF EXISTS "allow_select" ON public.playlist_items;
DROP POLICY IF EXISTS "allow_insert" ON public.playlist_items;
DROP POLICY IF EXISTS "allow_update" ON public.playlist_items;
DROP POLICY IF EXISTS "allow_delete" ON public.playlist_items;
CREATE POLICY "allow_select" ON public.playlist_items FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.playlist_items FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.playlist_items FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.playlist_items FOR DELETE USING (true);

-- game_sessions
DROP POLICY IF EXISTS "allow_select" ON public.game_sessions;
DROP POLICY IF EXISTS "allow_insert" ON public.game_sessions;
DROP POLICY IF EXISTS "allow_update" ON public.game_sessions;
DROP POLICY IF EXISTS "allow_delete" ON public.game_sessions;
CREATE POLICY "allow_select" ON public.game_sessions FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.game_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.game_sessions FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.game_sessions FOR DELETE USING (true);

-- game_moves
DROP POLICY IF EXISTS "allow_select" ON public.game_moves;
DROP POLICY IF EXISTS "allow_insert" ON public.game_moves;
DROP POLICY IF EXISTS "allow_update" ON public.game_moves;
DROP POLICY IF EXISTS "allow_delete" ON public.game_moves;
CREATE POLICY "allow_select" ON public.game_moves FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.game_moves FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.game_moves FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.game_moves FOR DELETE USING (true);

-- game_players
DROP POLICY IF EXISTS "allow_select" ON public.game_players;
DROP POLICY IF EXISTS "allow_insert" ON public.game_players;
DROP POLICY IF EXISTS "allow_update" ON public.game_players;
DROP POLICY IF EXISTS "allow_delete" ON public.game_players;
CREATE POLICY "allow_select" ON public.game_players FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.game_players FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.game_players FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.game_players FOR DELETE USING (true);

-- pomodoro_sessions
DROP POLICY IF EXISTS "allow_select" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "allow_insert" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "allow_update" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "allow_delete" ON public.pomodoro_sessions;
CREATE POLICY "allow_select" ON public.pomodoro_sessions FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.pomodoro_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.pomodoro_sessions FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.pomodoro_sessions FOR DELETE USING (true);

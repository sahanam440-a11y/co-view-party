
-- Drop all existing RESTRICTIVE policies and recreate as explicitly PERMISSIVE

-- rooms
DROP POLICY IF EXISTS "rooms_insert" ON public.rooms;
DROP POLICY IF EXISTS "rooms_select" ON public.rooms;
DROP POLICY IF EXISTS "rooms_update" ON public.rooms;
DROP POLICY IF EXISTS "rooms_delete" ON public.rooms;

CREATE POLICY "rooms_insert" ON public.rooms AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "rooms_select" ON public.rooms AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "rooms_update" ON public.rooms AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "rooms_delete" ON public.rooms AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);

-- room_participants
DROP POLICY IF EXISTS "participants_insert" ON public.room_participants;
DROP POLICY IF EXISTS "participants_select" ON public.room_participants;
DROP POLICY IF EXISTS "participants_update" ON public.room_participants;
DROP POLICY IF EXISTS "participants_delete" ON public.room_participants;

CREATE POLICY "participants_insert" ON public.room_participants AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "participants_select" ON public.room_participants AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "participants_update" ON public.room_participants AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "participants_delete" ON public.room_participants AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);

-- chat_messages
DROP POLICY IF EXISTS "messages_insert" ON public.chat_messages;
DROP POLICY IF EXISTS "messages_select" ON public.chat_messages;
DROP POLICY IF EXISTS "messages_update" ON public.chat_messages;
DROP POLICY IF EXISTS "messages_delete" ON public.chat_messages;

CREATE POLICY "messages_insert" ON public.chat_messages AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "messages_select" ON public.chat_messages AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "messages_update" ON public.chat_messages AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "messages_delete" ON public.chat_messages AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);

-- playlist_items
DROP POLICY IF EXISTS "playlist_insert" ON public.playlist_items;
DROP POLICY IF EXISTS "playlist_select" ON public.playlist_items;
DROP POLICY IF EXISTS "playlist_update" ON public.playlist_items;
DROP POLICY IF EXISTS "playlist_delete" ON public.playlist_items;

CREATE POLICY "playlist_insert" ON public.playlist_items AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "playlist_select" ON public.playlist_items AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "playlist_update" ON public.playlist_items AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "playlist_delete" ON public.playlist_items AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);

-- game_sessions
DROP POLICY IF EXISTS "games_insert" ON public.game_sessions;
DROP POLICY IF EXISTS "games_select" ON public.game_sessions;
DROP POLICY IF EXISTS "games_update" ON public.game_sessions;
DROP POLICY IF EXISTS "games_delete" ON public.game_sessions;

CREATE POLICY "games_insert" ON public.game_sessions AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "games_select" ON public.game_sessions AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "games_update" ON public.game_sessions AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "games_delete" ON public.game_sessions AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);

-- game_moves
DROP POLICY IF EXISTS "moves_insert" ON public.game_moves;
DROP POLICY IF EXISTS "moves_select" ON public.game_moves;

CREATE POLICY "moves_insert" ON public.game_moves AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "moves_select" ON public.game_moves AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);

-- game_players
DROP POLICY IF EXISTS "players_insert" ON public.game_players;
DROP POLICY IF EXISTS "players_select" ON public.game_players;
DROP POLICY IF EXISTS "players_update" ON public.game_players;
DROP POLICY IF EXISTS "players_delete" ON public.game_players;

CREATE POLICY "players_insert" ON public.game_players AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "players_select" ON public.game_players AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "players_update" ON public.game_players AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "players_delete" ON public.game_players AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);

-- pomodoro_sessions
DROP POLICY IF EXISTS "pomodoro_insert" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "pomodoro_select" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "pomodoro_update" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "pomodoro_delete" ON public.pomodoro_sessions;

CREATE POLICY "pomodoro_insert" ON public.pomodoro_sessions AS PERMISSIVE FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "pomodoro_select" ON public.pomodoro_sessions AS PERMISSIVE FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "pomodoro_update" ON public.pomodoro_sessions AS PERMISSIVE FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "pomodoro_delete" ON public.pomodoro_sessions AS PERMISSIVE FOR DELETE TO anon, authenticated USING (true);


-- Drop ALL existing restrictive policies and recreate as PERMISSIVE

-- rooms
DROP POLICY IF EXISTS "Anyone can create rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can read rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can update rooms" ON public.rooms;
DROP POLICY IF EXISTS "Service role can delete rooms" ON public.rooms;

CREATE POLICY "rooms_insert" ON public.rooms FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "rooms_select" ON public.rooms FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "rooms_update" ON public.rooms FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "rooms_delete" ON public.rooms FOR DELETE TO anon, authenticated USING (true);

-- room_participants
DROP POLICY IF EXISTS "Anyone can join rooms" ON public.room_participants;
DROP POLICY IF EXISTS "Anyone can leave rooms" ON public.room_participants;
DROP POLICY IF EXISTS "Anyone can read participants" ON public.room_participants;
DROP POLICY IF EXISTS "Anyone can update participants" ON public.room_participants;

CREATE POLICY "participants_insert" ON public.room_participants FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "participants_select" ON public.room_participants FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "participants_update" ON public.room_participants FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "participants_delete" ON public.room_participants FOR DELETE TO anon, authenticated USING (true);

-- chat_messages
DROP POLICY IF EXISTS "Anyone can read messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Anyone can send messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can delete their own messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can hard delete their own messages" ON public.chat_messages;

CREATE POLICY "messages_insert" ON public.chat_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "messages_select" ON public.chat_messages FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "messages_update" ON public.chat_messages FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "messages_delete" ON public.chat_messages FOR DELETE TO anon, authenticated USING (true);

-- playlist_items
DROP POLICY IF EXISTS "Anyone can add to playlist" ON public.playlist_items;
DROP POLICY IF EXISTS "Anyone can read playlist" ON public.playlist_items;
DROP POLICY IF EXISTS "Anyone can remove from playlist" ON public.playlist_items;
DROP POLICY IF EXISTS "Anyone can update playlist" ON public.playlist_items;

CREATE POLICY "playlist_insert" ON public.playlist_items FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "playlist_select" ON public.playlist_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "playlist_update" ON public.playlist_items FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "playlist_delete" ON public.playlist_items FOR DELETE TO anon, authenticated USING (true);

-- game_sessions
DROP POLICY IF EXISTS "Anyone can create game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Anyone can delete game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Anyone can update game sessions" ON public.game_sessions;
DROP POLICY IF EXISTS "Anyone can view game sessions" ON public.game_sessions;

CREATE POLICY "games_insert" ON public.game_sessions FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "games_select" ON public.game_sessions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "games_update" ON public.game_sessions FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "games_delete" ON public.game_sessions FOR DELETE TO anon, authenticated USING (true);

-- game_moves
DROP POLICY IF EXISTS "Anyone can make moves" ON public.game_moves;
DROP POLICY IF EXISTS "Anyone can view game moves" ON public.game_moves;

CREATE POLICY "moves_insert" ON public.game_moves FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "moves_select" ON public.game_moves FOR SELECT TO anon, authenticated USING (true);

-- game_players
DROP POLICY IF EXISTS "Anyone can join games" ON public.game_players;
DROP POLICY IF EXISTS "Anyone can leave games" ON public.game_players;
DROP POLICY IF EXISTS "Anyone can update game players" ON public.game_players;
DROP POLICY IF EXISTS "Anyone can view game players" ON public.game_players;

CREATE POLICY "players_insert" ON public.game_players FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "players_select" ON public.game_players FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "players_update" ON public.game_players FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "players_delete" ON public.game_players FOR DELETE TO anon, authenticated USING (true);

-- pomodoro_sessions
DROP POLICY IF EXISTS "Anyone can create pomodoro sessions" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "Anyone can delete pomodoro sessions" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "Anyone can update their pomodoro session" ON public.pomodoro_sessions;
DROP POLICY IF EXISTS "Anyone can view pomodoro sessions" ON public.pomodoro_sessions;

CREATE POLICY "pomodoro_insert" ON public.pomodoro_sessions FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "pomodoro_select" ON public.pomodoro_sessions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "pomodoro_update" ON public.pomodoro_sessions FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "pomodoro_delete" ON public.pomodoro_sessions FOR DELETE TO anon, authenticated USING (true);

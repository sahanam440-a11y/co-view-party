-- Add music sync columns to pomodoro_sessions for realtime music synchronization
ALTER TABLE public.pomodoro_sessions
ADD COLUMN IF NOT EXISTS current_playlist text NOT NULL DEFAULT 'kpop-piano',
ADD COLUMN IF NOT EXISTS current_track_index integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS music_playing boolean NOT NULL DEFAULT false;
-- Add pomodoro_sessions table for individual timer tracking
CREATE TABLE public.pomodoro_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  
  -- Timer settings
  focus_duration INTEGER NOT NULL DEFAULT 25, -- minutes
  break_duration INTEGER NOT NULL DEFAULT 5, -- minutes
  
  -- Current state
  mode TEXT NOT NULL DEFAULT 'idle' CHECK (mode IN ('idle', 'focus', 'break')),
  started_at TIMESTAMP WITH TIME ZONE,
  cycles_completed INTEGER NOT NULL DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- One session per user per room
  UNIQUE(room_id, session_id)
);

-- Enable RLS
ALTER TABLE public.pomodoro_sessions ENABLE ROW LEVEL SECURITY;

-- Policies for public access (matching other room tables)
CREATE POLICY "Anyone can view pomodoro sessions"
  ON public.pomodoro_sessions FOR SELECT USING (true);

CREATE POLICY "Anyone can create pomodoro sessions"
  ON public.pomodoro_sessions FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update their pomodoro session"
  ON public.pomodoro_sessions FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete pomodoro sessions"
  ON public.pomodoro_sessions FOR DELETE USING (true);

-- Add updated_at trigger
CREATE TRIGGER update_pomodoro_sessions_updated_at
  BEFORE UPDATE ON public.pomodoro_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for pomodoro sessions
ALTER PUBLICATION supabase_realtime ADD TABLE public.pomodoro_sessions;
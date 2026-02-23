-- Add last_seen_at column for heartbeat-based presence tracking
ALTER TABLE public.room_participants
ADD COLUMN last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

-- Create index for efficient stale participant queries
CREATE INDEX idx_room_participants_last_seen ON public.room_participants (last_seen_at);

-- Create a function to clean up stale participants (not seen in 30 seconds)
CREATE OR REPLACE FUNCTION public.cleanup_stale_participants(p_room_id UUID)
RETURNS void
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM public.room_participants
  WHERE room_id = p_room_id
    AND last_seen_at < now() - interval '30 seconds';
END;
$$;
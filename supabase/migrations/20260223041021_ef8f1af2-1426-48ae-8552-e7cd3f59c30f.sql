-- Enable full replica identity so DELETE events broadcast the complete row (including user_name)
ALTER TABLE public.room_participants REPLICA IDENTITY FULL;
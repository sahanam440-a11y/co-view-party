-- Add room_type and max_participants columns to rooms table
ALTER TABLE public.rooms 
ADD COLUMN room_type text NOT NULL DEFAULT 'standard',
ADD COLUMN max_participants integer DEFAULT NULL;

-- Add comment for clarity
COMMENT ON COLUMN public.rooms.room_type IS 'Type of room: standard, lovebirds';
COMMENT ON COLUMN public.rooms.max_participants IS 'Maximum number of participants allowed (null = unlimited)';
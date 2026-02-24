-- Add password column to rooms table for private rooms
ALTER TABLE public.rooms ADD COLUMN IF NOT EXISTS room_password TEXT DEFAULT NULL;

-- Create the special Pranabhay Mansion House room
INSERT INTO public.rooms (code, name, host_id, playback_state, playback_position, room_type, room_password)
VALUES ('PRANABHAY', 'Pranabhay Mansion House', 'pranabhay_owner', 'paused', 0, 'private', 'SNEHA')
ON CONFLICT (code) DO UPDATE SET room_password = 'SNEHA', name = 'Pranabhay Mansion House';
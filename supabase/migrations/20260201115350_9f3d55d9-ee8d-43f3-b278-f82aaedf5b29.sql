-- Add input validation CHECK constraints to tables

-- Chat messages: limit message length
ALTER TABLE public.chat_messages ADD CONSTRAINT chat_message_length 
  CHECK (length(message) <= 2000);

ALTER TABLE public.chat_messages ADD CONSTRAINT chat_username_length 
  CHECK (length(user_name) BETWEEN 1 AND 50);

-- Room participants: validate username
ALTER TABLE public.room_participants ADD CONSTRAINT participant_username_length 
  CHECK (length(user_name) BETWEEN 1 AND 50);

-- Rooms: validate room name and code
ALTER TABLE public.rooms ADD CONSTRAINT room_name_length 
  CHECK (length(name) BETWEEN 1 AND 100);

ALTER TABLE public.rooms ADD CONSTRAINT room_code_length 
  CHECK (length(code) BETWEEN 4 AND 20);

-- Playlist items: validate title length and YouTube URL pattern (relaxed to support all YouTube URL formats)
ALTER TABLE public.playlist_items ADD CONSTRAINT playlist_title_length 
  CHECK (length(video_title) BETWEEN 1 AND 500);

ALTER TABLE public.playlist_items ADD CONSTRAINT playlist_url_valid 
  CHECK (video_url ~ '^https?://(www\.)?(youtube\.com|youtu\.be|music\.youtube\.com)');

-- Game players: validate username
ALTER TABLE public.game_players ADD CONSTRAINT game_player_username_length 
  CHECK (length(user_name) BETWEEN 1 AND 50);

-- Game moves: validate username
ALTER TABLE public.game_moves ADD CONSTRAINT game_move_username_length 
  CHECK (length(user_name) BETWEEN 1 AND 50);
-- Set REPLICA IDENTITY FULL on chat_messages so DELETE events include the full old row
ALTER TABLE public.chat_messages REPLICA IDENTITY FULL;
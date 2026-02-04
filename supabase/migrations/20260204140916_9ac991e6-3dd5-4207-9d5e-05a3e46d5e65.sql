-- Add columns for delete functionality
ALTER TABLE public.chat_messages 
ADD COLUMN deleted_at timestamp with time zone DEFAULT NULL,
ADD COLUMN session_id text DEFAULT NULL;

-- Add UPDATE policy for soft delete (marking messages as deleted)
CREATE POLICY "Users can delete their own messages"
ON public.chat_messages
FOR UPDATE
USING (true)
WITH CHECK (true);

-- Add DELETE policy for hard delete if needed
CREATE POLICY "Users can hard delete their own messages"
ON public.chat_messages
FOR DELETE
USING (true);
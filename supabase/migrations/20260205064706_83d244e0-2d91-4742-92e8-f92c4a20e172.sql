-- Add DELETE policy for rooms table (needed for cleanup)
CREATE POLICY "Service role can delete rooms" ON public.rooms
FOR DELETE USING (true);

-- Enable pg_cron and pg_net extensions for scheduled cleanup
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
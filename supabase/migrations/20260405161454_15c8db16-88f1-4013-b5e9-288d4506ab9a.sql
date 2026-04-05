CREATE TABLE public.message_reactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id uuid NOT NULL,
  emoji text NOT NULL,
  session_id text NOT NULL,
  user_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(message_id, emoji, session_id)
);

ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_select" ON public.message_reactions FOR SELECT TO public USING (true);
CREATE POLICY "allow_insert" ON public.message_reactions FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.message_reactions FOR DELETE TO public USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
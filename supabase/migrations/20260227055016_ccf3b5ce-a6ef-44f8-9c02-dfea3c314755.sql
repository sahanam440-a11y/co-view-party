
-- Drop all restrictive policies and recreate as permissive
DO $$
DECLARE
  t text;
  p record;
BEGIN
  FOR t IN SELECT unnest(ARRAY['rooms','room_participants','chat_messages','playlist_items','game_sessions','game_moves','game_players','pomodoro_sessions'])
  LOOP
    FOR p IN SELECT policyname FROM pg_policies WHERE tablename = t AND schemaname = 'public'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p.policyname, t);
    END LOOP;
    
    EXECUTE format('CREATE POLICY "allow_select" ON public.%I FOR SELECT TO public USING (true)', t);
    EXECUTE format('CREATE POLICY "allow_insert" ON public.%I FOR INSERT TO public WITH CHECK (true)', t);
    EXECUTE format('CREATE POLICY "allow_update" ON public.%I FOR UPDATE TO public USING (true) WITH CHECK (true)', t);
    EXECUTE format('CREATE POLICY "allow_delete" ON public.%I FOR DELETE TO public USING (true)', t);
  END LOOP;
END $$;

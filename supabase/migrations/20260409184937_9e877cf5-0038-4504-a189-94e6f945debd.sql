
CREATE TABLE public.access_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  session_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_select" ON public.access_requests FOR SELECT USING (true);
CREATE POLICY "allow_insert" ON public.access_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_update" ON public.access_requests FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON public.access_requests FOR DELETE USING (true);

CREATE UNIQUE INDEX idx_access_requests_session ON public.access_requests(session_id);

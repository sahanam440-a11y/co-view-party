-- Change host_id from uuid to text to store session IDs
ALTER TABLE public.rooms ALTER COLUMN host_id TYPE text;
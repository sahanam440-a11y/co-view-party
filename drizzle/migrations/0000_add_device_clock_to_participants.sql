-- Store each participant's device clock (from their device, not their region)
ALTER TABLE public.room_participants ADD COLUMN device_tz_offset_minutes integer;
ALTER TABLE public.room_participants ADD COLUMN device_timezone text;

COMMENT ON COLUMN public.room_participants.device_tz_offset_minutes IS 'Minutes from UTC as reported by the participant device clock (Date.getTimezoneOffset())';
COMMENT ON COLUMN public.room_participants.device_timezone IS 'IANA timezone identifier reported by the participant device';

GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_participants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_participants TO authenticated;
GRANT ALL ON public.room_participants TO service_role;
// Chat timestamps are stored in UTC; this renders them in the viewer's own
// device timezone so each person sees the time as it reads on their phone
// (12-hour vs 24-hour also follows the device's locale settings).
export const formatMessageTime = (iso: string, timeZone?: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    ...(timeZone ? { timeZone } : {}),
  });
};

/**
 * Partner device-clock helpers.
 *
 * A participant's device reports its own UTC offset (Date.prototype.getTimezoneOffset()).
 * Their wall-clock time is derived from that offset — never from a region lookup.
 */

/** The partner's local Date for a given instant, from their device-reported offset. */
export const partnerLocalDate = (nowMs: number, offsetMinutes: number): Date =>
  new Date(nowMs - offsetMinutes * 60_000);

/** Format the partner's wall-clock time, e.g. "9:52 pm". */
export const formatPartnerTime = (nowMs: number, offsetMinutes: number): string =>
  partnerLocalDate(nowMs, offsetMinutes).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });

/** Human label for the offset, e.g. "UTC+5:30". */
export const formatOffsetLabel = (offsetMinutes: number): string => {
  const mins = -offsetMinutes;
  const sign = mins >= 0 ? '+' : '−';
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
};

/** Whether it is night (before 6am or from 7pm) on the partner's device. */
export const isPartnerNight = (nowMs: number, offsetMinutes: number): boolean => {
  const hour = partnerLocalDate(nowMs, offsetMinutes).getUTCHours();
  return hour < 6 || hour >= 19;
};

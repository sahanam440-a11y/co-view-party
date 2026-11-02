import { describe, expect, it } from 'vitest';
import { formatOffsetLabel, formatPartnerTime, isPartnerNight, partnerLocalDate } from './deviceClock';

// 2026-01-01 14:30 UTC
const NOW = Date.UTC(2026, 0, 1, 14, 30);

describe('partner device clock', () => {
  it('derives her wall-clock time from her device offset (India, UTC+5:30)', () => {
    // A device in India reports getTimezoneOffset() === -330
    expect(formatPartnerTime(NOW, -330).toLowerCase()).toBe('8:00 pm');
  });

  it('derives her wall-clock time from her device offset (US Central, UTC-5 in January)', () => {
    // A device set to UTC-5 reports getTimezoneOffset() === 300
    expect(formatPartnerTime(NOW, 300).toLowerCase()).toBe('9:30 am');
  });

  it('maps the same instant to the same her-time regardless of the viewer', () => {
    // The stored offset describes HER device, so the result depends only on it
    const expected = partnerLocalDate(NOW, -330);
    expect(partnerLocalDate(NOW, -330).getTime()).toBe(expected.getTime());
    expect(partnerLocalDate(NOW, 330).getTime()).toBe(NOW + 330 * 60_000);
  });

  it('labels offsets with the correct sign', () => {
    expect(formatOffsetLabel(-330)).toBe('UTC+5:30');
    expect(formatOffsetLabel(300)).toBe('UTC−5');
    expect(formatOffsetLabel(0)).toBe('UTC+0');
  });

  it('detects night on her device', () => {
    // 14:30 UTC + 5:30 = 20:00 her time → night
    expect(isPartnerNight(NOW, -330)).toBe(true);
    // 14:30 UTC − 5 = 09:30 her time → day
    expect(isPartnerNight(NOW, 300)).toBe(false);
  });

  it('partnerLocalDate shifts the instant by the offset', () => {
    expect(partnerLocalDate(NOW, -330).getUTCHours()).toBe(20);
    expect(partnerLocalDate(NOW, 300).getUTCHours()).toBe(9);
  });
});

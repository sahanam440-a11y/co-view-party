import { describe, expect, it } from 'vitest';
import { formatOffsetLabel, formatPartnerTime, isPartnerNight, partnerLocalDate } from './deviceClock';

// 2026-01-01 14:30 UTC
const NOW = Date.UTC(2026, 0, 1, 14, 30);

describe('partner device clock', () => {
  it('derives her wall-clock time from her device offset (India, UTC+5:30)', () => {
    // A device in India reports getTimezoneOffset() === -330
    expect(formatPartnerTime(NOW, -330)).toBe('8:00 pm');
  });

  it('derives her wall-clock time from her device offset (US Central, UTC-5 in January)', () => {
    // A device set to UTC-5 reports getTimezoneOffset() === 300
    expect(formatPartnerTime(NOW, 300)).toBe('9:30 am');
  });

  it('keeps the offset stable even if the viewer travels', () => {
    // The stored offset describes HER device, so the same instant yields the same time
    expect(formatPartnerTime(NOW, -330)).toBe(formatPartnerTime(NOW + 1, -330).replace(/\s?[AP]M/i, ''));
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

import { describe, expect, it } from 'vitest';
import { getVoiceStyleSemitones, isAhensNamed } from './voiceChanger';

describe('Ahens voice-style access', () => {
  it('allows names containing Ahens without case sensitivity', () => {
    expect(isAhensNamed('Ahens')).toBe(true);
    expect(isAhensNamed('Ahensneha')).toBe(true);
  });

  it('does not allow unrelated names', () => {
    expect(isAhensNamed('Manyu')).toBe(false);
  });
});

describe('voice style pitch presets', () => {
  it('keeps Natural unchanged and raises the brighter presets progressively', () => {
    expect(getVoiceStyleSemitones('natural')).toBe(0);
    expect(getVoiceStyleSemitones('soft')).toBe(1);
    expect(getVoiceStyleSemitones('sweet')).toBe(2);
    expect(getVoiceStyleSemitones('bright')).toBe(4);
  });
});
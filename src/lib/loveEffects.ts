/**
 * Love-themed effect detection for the proposal room (Jaa Bebulu).
 * Detects romantic words/emojis in chat messages so the room can react
 * with falling flowers, heart rain, kisses or floating love words.
 */
export type LoveEffectType = 'flowers' | 'hearts' | 'kisses' | 'loveWords';

const WORD_PATTERNS: Array<{ type: LoveEffectType; regex: RegExp }> = [
  { type: 'kisses', regex: /\b(kiss\w*|mwah|smooch)\b/i },
  { type: 'loveWords', regex: /\b(love|loving|adore|jaan|janu|sweetheart|darling)\b/i },
  { type: 'hearts', regex: /\b(heart\w*|cutie|gorgeous|beautiful)\b/i },
  { type: 'flowers', regex: /\b(rose\w*|flower\w*|bouquet|bloom\w*)\b/i },
];

const KISS_EMOJIS = ['💋', '😘', '😗', '😙', '😚'];
const HEART_EMOJIS = ['❤️', '💕', '💖', '💗', '💓', '💞', '🩷'];
const FLOWER_EMOJIS = ['🌹', '🌸', '🌷', '🌺', '💐', '🌻', '🥀'];

/** Returns the effects a chat message should trigger, in trigger order. */
export function detectLoveEffects(text: string): LoveEffectType[] {
  const t = text || '';
  const found: LoveEffectType[] = [];
  const push = (type: LoveEffectType) => {
    if (!found.includes(type)) found.push(type);
  };
  for (const { type, regex } of WORD_PATTERNS) {
    if (regex.test(t)) push(type);
  }
  if (KISS_EMOJIS.some((e) => t.includes(e))) push('kisses');
  if (HEART_EMOJIS.some((e) => t.includes(e))) push('hearts');
  if (FLOWER_EMOJIS.some((e) => t.includes(e))) push('flowers');
  return found;
}

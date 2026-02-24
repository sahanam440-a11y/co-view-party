/**
 * Generate a random 6-character alphanumeric room code using crypto API.
 * Uses a restricted character set (no ambiguous chars like 0/O, 1/I/L).
 */
export const generateRoomCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const array = new Uint8Array(6);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => chars[byte % chars.length]).join('');
};

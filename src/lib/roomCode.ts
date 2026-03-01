/**
 * Generate a random 6-character alphanumeric room code.
 * Uses crypto API with Math.random fallback for older devices.
 */
const generateRandomCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  try {
    const array = new Uint8Array(6);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => chars[byte % chars.length]).join('');
  } catch {
    // Fallback for devices where crypto is unavailable
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
  }
};

/**
 * Generate an instant room code without network calls.
 * Collisions are handled at insert time by database unique constraints.
 */
export const generateUniqueRoomCode = async (): Promise<string> => {
  return generateRandomCode();
};

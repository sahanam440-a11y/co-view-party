import { supabase } from '@/integrations/supabase/client';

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
 * Generate a unique room code by checking the database to ensure no collision.
 * Retries up to `maxAttempts` times before throwing.
 */
export const generateUniqueRoomCode = async (maxAttempts = 5): Promise<string> => {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateRandomCode();

    const { data, error } = await supabase
      .from('rooms')
      .select('id')
      .eq('code', code)
      .maybeSingle();

    if (error) {
      console.error('[roomCode] DB check error:', error.message);
      // On error, just try a different code
      continue;
    }

    if (!data) {
      // Code is unique
      return code;
    }

    // Code already exists — loop and retry
    console.warn('[roomCode] Code collision on attempt', attempt + 1);
  }

  throw new Error('Failed to generate a unique room code. Please try again.');
};

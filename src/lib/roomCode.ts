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
 * Generate a unique room code with optimistic fallback.
 * If network checks fail, return a random code immediately to avoid blocking room creation.
 */
export const generateUniqueRoomCode = async (maxAttempts = 2): Promise<string> => {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateRandomCode();

    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('id')
        .eq('code', code)
        .maybeSingle();

      if (error) {
        console.warn('[roomCode] Network check failed, using optimistic code:', code);
        return code;
      }

      if (!data) return code;
    } catch {
      console.warn('[roomCode] Connectivity issue, using optimistic code:', code);
      return code;
    }
  }

  // Final fallback (extremely unlikely to collide)
  return generateRandomCode();
};

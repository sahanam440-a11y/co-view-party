/**
 * Retry wrapper for Supabase operations with fast timeouts.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 2,
  baseDelay = 500
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const result = await Promise.race([
        operation(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Request timed out. Please check your connection.')), 6000)
        ),
      ]);
      return result;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts - 1) {
        const jitter = Math.random() * 200;
        await new Promise((r) => setTimeout(r, baseDelay + jitter));
      }
    }
  }

  throw lastError;
}
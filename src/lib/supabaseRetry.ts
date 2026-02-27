/**
 * Retry wrapper for Supabase operations that may fail on unreliable networks.
 * Implements exponential backoff with jitter.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 3,
  baseDelay = 800
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const result = await Promise.race([
        operation(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Request timed out. Please check your connection.')), 12000)
        ),
      ]);
      return result;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts - 1) {
        const jitter = Math.random() * 400;
        await new Promise((r) => setTimeout(r, baseDelay * Math.pow(2, attempt) + jitter));
      }
    }
  }

  throw lastError;
}

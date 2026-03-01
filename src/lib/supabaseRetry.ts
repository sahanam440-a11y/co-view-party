/**
 * Retry wrapper for Supabase operations with fast timeouts.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 1,
  baseDelay = 500
): Promise<T> {
  let lastError: unknown;

  const isRetryableError = (err: unknown): boolean => {
    const message = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
    // Do NOT retry DB/business logic errors (e.g. unique/check violations)
    const hasPostgresCode = typeof err === 'object' && err !== null && 'code' in err;
    if (hasPostgresCode) return false;

    return (
      message.includes('timed out') ||
      message.includes('failed to fetch') ||
      message.includes('network') ||
      message.includes('fetch')
    );
  };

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
      const shouldRetry = attempt < maxAttempts - 1 && isRetryableError(err);
      if (shouldRetry) {
        const jitter = Math.random() * 200;
        await new Promise((r) => setTimeout(r, baseDelay + jitter));
      } else {
        break;
      }
    }
  }

  throw lastError;
}
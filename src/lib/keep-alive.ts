import prisma from "./prisma";

/**
 * Keep-alive function that performs a simple database query
 * to prevent Neon database from sleeping
 * Includes retry logic to handle Neon wake-up delays
 */
export async function keepAlive(maxRetries = 3) {
  const timestamp = new Date().toISOString();

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Perform a simple, lightweight query
      // This will automatically connect if not already connected
      // and wake up Neon if paused
      await prisma.$queryRaw`SELECT 1`;

      console.log(
        `[Keep-Alive] Database ping successful at ${timestamp} (attempt ${attempt})`
      );
      return { success: true, timestamp, attempt };
    } catch (error: any) {
      const errorMessage = error?.message || String(error);

      // If it's the last attempt, return failure
      if (attempt === maxRetries) {
        console.error(
          `[Keep-Alive] Database ping failed after ${maxRetries} attempts:`,
          errorMessage
        );
        return {
          success: false,
          error: errorMessage,
          timestamp,
          attempts: maxRetries,
        };
      }

      // Wait before retrying (exponential backoff: 2s, 4s, 8s)
      const waitTime = Math.min(2000 * Math.pow(2, attempt - 1), 10000);
      console.log(
        `[Keep-Alive] Attempt ${attempt} failed, retrying in ${waitTime}ms...`
      );

      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }

  return {
    success: false,
    error: "Max retries exceeded",
    timestamp,
    attempts: maxRetries,
  };
}

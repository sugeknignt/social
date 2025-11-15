import { keepAlive } from "./keep-alive";

/**
 * Server-side keep-alive service
 * Initializes an interval that pings the database every 4 minutes
 *
 * Note: In serverless environments, this will only run when the server is active.
 * For production, use a cron job to call /api/keep-alive instead.
 */
let keepAliveInterval: NodeJS.Timeout | null = null;
let isRunning = false;

const KEEP_ALIVE_INTERVAL_MS = 4 * 60 * 1000; // 4 minutes

export function startKeepAlive() {
  if (isRunning) {
    console.log("[Keep-Alive Service] Already running");
    return;
  }

  // Run immediately on start
  keepAlive();

  // Then run every 4 minutes
  keepAliveInterval = setInterval(() => {
    keepAlive();
  }, KEEP_ALIVE_INTERVAL_MS);

  isRunning = true;
  console.log(
    `[Keep-Alive Service] Started - will ping database every 4 minutes`
  );
}

export function stopKeepAlive() {
  if (keepAliveInterval) {
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
    isRunning = false;
    console.log("[Keep-Alive Service] Stopped");
  }
}

// Auto-start in development
if (process.env.NODE_ENV === "development" && typeof window === "undefined") {
  startKeepAlive();
}

#!/usr/bin/env node

/**
 * Standalone keep-alive script
 * Run this script to keep the database alive
 * 
 * Usage:
 *   node scripts/keep-alive.js
 * 
 * Or run in background:
 *   node scripts/keep-alive.js > keep-alive.log 2>&1 &
 */

require("dotenv").config({ path: ".env.local" });
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
// const KEEP_ALIVE_INTERVAL_MS = 4 * 60 * 1000; // 4 minutes
const KEEP_ALIVE_INTERVAL_MS = 15 * 1000;

async function pingDatabase(maxRetries = 3) {
  const timestamp = new Date().toISOString();
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Perform a simple, lightweight query
      // This will automatically connect if not already connected
      // and wake up Neon if paused
      await prisma.$queryRaw`SELECT 1`;
      
      console.log(`[${timestamp}] Keep-alive ping successful (attempt ${attempt})`);
      return true;
    } catch (error) {
      const errorMessage = error?.message || String(error);
      
      // If it's the last attempt, log failure
      if (attempt === maxRetries) {
        console.error(
          `[${timestamp}] Keep-alive ping failed after ${maxRetries} attempts:`,
          errorMessage
        );
        return false;
      }
      
      // Wait before retrying (exponential backoff: 2s, 4s, 8s)
      const waitTime = Math.min(2000 * Math.pow(2, attempt - 1), 10000);
      console.log(
        `[${timestamp}] Attempt ${attempt} failed, retrying in ${waitTime}ms...`
      );
      
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
  
  return false;
}

async function startKeepAlive() {
  console.log("Starting database keep-alive service...");
  console.log(`Will ping database every ${KEEP_ALIVE_INTERVAL_MS / 1000 / 60} minutes`);
  console.log("Press Ctrl+C to stop\n");

  // Run immediately
  await pingDatabase();

  // Then run every 4 minutes
  const interval = setInterval(async () => {
    await pingDatabase();
  }, KEEP_ALIVE_INTERVAL_MS);

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("\nShutting down keep-alive service...");
    clearInterval(interval);
    await prisma.$disconnect();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    console.log("\nShutting down keep-alive service...");
    clearInterval(interval);
    await prisma.$disconnect();
    process.exit(0);
  });
}

startKeepAlive().catch((error) => {
  console.error("Failed to start keep-alive service:", error);
  process.exit(1);
});


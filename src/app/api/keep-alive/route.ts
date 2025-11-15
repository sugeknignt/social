import { keepAlive } from "@/lib/keep-alive";
import { NextResponse } from "next/server";

/**
 * API route for database keep-alive
 * Can be called by cron jobs or monitoring services
 *
 * Example cron setup (Vercel):
 * In vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/keep-alive",
 *     "schedule": "*\/4 * * * *" //remove the \
 *   }]
 * }
 */
export async function GET() {
  const result = await keepAlive();

  if (result.success) {
    return NextResponse.json(result, { status: 200 });
  } else {
    return NextResponse.json(result, { status: 500 });
  }
}

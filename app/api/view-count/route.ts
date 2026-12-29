import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { nanoid } from "nanoid";

const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? Redis.fromEnv()
  : null;
const localVisitors = process.env.NODE_ENV === "development" ? new Set<string>() : null;

export async function GET() {
  if (!redis && !localVisitors) return new NextResponse(null, { status: 503 });

  const cookieStore = await cookies();
  let id = cookieStore.get("visitorId")?.value;
  if (!id) {
    id = nanoid();
    cookieStore.set("visitorId", id, {
      maxAge: 60 * 60 * 24 * 100,
      httpOnly: true,
      path: "/",
    });
  }

  try {
    let count: number;
    if (redis) {
      // Keep the existing visitor list and deduplicate concurrent requests atomically.
      count = await redis.eval<string[], number>(
        `if not redis.call("LPOS", KEYS[1], ARGV[1]) then
           return redis.call("LPUSH", KEYS[1], ARGV[1])
         end
         return redis.call("LLEN", KEYS[1])`,
        ["views"],
        [id],
      );
    } else {
      count = localVisitors!.add(id).size;
    }

    return NextResponse.json({ count }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}

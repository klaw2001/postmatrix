import { Redis } from "@upstash/redis";

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      throw new Error("Upstash Redis environment variables are not set");
    }
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return redis;
}

/**
 * Acquires a distributed lock for a post to prevent double-publishing.
 * Returns true if lock acquired, false if already locked.
 */
export async function acquirePostLock(postId: string): Promise<boolean> {
  try {
    const client = getRedis();
    const result = await client.set(`lock:post:${postId}`, "1", {
      nx: true,
      ex: 120, // 2 minute TTL
    });
    return result === "OK";
  } catch {
    // If Redis is unavailable, allow processing (graceful degradation)
    console.warn("Redis unavailable, proceeding without lock");
    return true;
  }
}

/**
 * Releases a post lock after processing.
 */
export async function releasePostLock(postId: string): Promise<void> {
  try {
    const client = getRedis();
    await client.del(`lock:post:${postId}`);
  } catch {
    console.warn("Redis unavailable, could not release lock");
  }
}

/**
 * Rate limiting check for social platform API calls.
 */
export async function checkRateLimit(
  platform: string,
  windowSeconds: number = 60,
  maxRequests: number = 10
): Promise<boolean> {
  try {
    const client = getRedis();
    const key = `ratelimit:${platform}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
    const current = await client.incr(key);
    if (current === 1) {
      await client.expire(key, windowSeconds);
    }
    return current <= maxRequests;
  } catch {
    return true; // Allow on Redis failure
  }
}

/**
 * Store a failed job for retry later.
 */
export async function queueRetry(postId: string, delaySeconds: number = 300): Promise<void> {
  try {
    const client = getRedis();
    const retryAt = Date.now() + delaySeconds * 1000;
    await client.zadd("retry:posts", { score: retryAt, member: postId });
  } catch {
    console.warn("Redis unavailable, could not queue retry");
  }
}

/**
 * Get posts due for retry.
 */
export async function getDueRetries(): Promise<string[]> {
  try {
    const client = getRedis();
    const now = Date.now();
    const postIds = await client.zrange("retry:posts", 0, now, { byScore: true });
    if (postIds.length > 0) {
      await client.zremrangebyscore("retry:posts", 0, now);
    }
    return postIds as string[];
  } catch {
    return [];
  }
}

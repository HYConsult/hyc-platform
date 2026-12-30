
import { createHash } from "node:crypto";
import prisma from "./prisma";

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const hashedKey = createHash("sha256")
    .update(key)
    .digest("hex");

  const records = await prisma.$queryRaw<
    { count: number; windowStartedAt: Date }[]
  >`
    INSERT INTO "RateLimitBucket" (
      "key",
      "count",
      "windowStartedAt",
      "updatedAt"
    )
    VALUES (
      ${hashedKey},
      1,
      NOW(),
      NOW()
    )
    ON CONFLICT ("key")
    DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."windowStartedAt"
          <= NOW() - (${windowMs} * INTERVAL '1 millisecond')
        THEN 1
        ELSE "RateLimitBucket"."count" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "RateLimitBucket"."windowStartedAt"
          <= NOW() - (${windowMs} * INTERVAL '1 millisecond')
        THEN NOW()
        ELSE "RateLimitBucket"."windowStartedAt"
      END,
      "updatedAt" = NOW()
    RETURNING "count", "windowStartedAt";
  `;

  const record = records[0];

  if (!record) {
    throw new Error("Rate limit check failed.");
  }

  const allowed = record.count <= limit;

  const elapsed =
    Date.now() - new Date(record.windowStartedAt).getTime();

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((windowMs - elapsed) / 1000)
  );

  return {
    allowed,
    remaining: Math.max(0, limit - record.count),
    retryAfterSeconds: allowed ? 0 : retryAfterSeconds,
  };
}

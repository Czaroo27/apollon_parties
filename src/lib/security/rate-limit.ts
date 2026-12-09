import { prisma } from "@/lib/prisma";

type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
  blockMs: number;
};

export async function enforceRateLimit({
  key,
  limit,
  windowMs,
  blockMs,
}: RateLimitOptions): Promise<{
  allowed: boolean;
  retryAfterSeconds?: number;
}> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.authRateLimit.findUnique({ where: { key } });

    if (!existing) {
      await tx.authRateLimit.create({
        data: {
          key,
          attempts: 1,
          windowStart: now,
        },
      });
      return { allowed: true } as const;
    }

    if (existing.blockedUntil && existing.blockedUntil > now) {
      return {
        allowed: false as const,
        retryAfterSeconds: Math.ceil(
          (existing.blockedUntil.getTime() - now.getTime()) / 1000,
        ),
      };
    }

    if (existing.windowStart < windowStart) {
      await tx.authRateLimit.update({
        where: { key },
        data: {
          attempts: 1,
          windowStart: now,
          blockedUntil: null,
        },
      });
      return { allowed: true } as const;
    }

    const nextAttempts = existing.attempts + 1;
    const shouldBlock = nextAttempts > limit;
    const blockedUntil = shouldBlock ? new Date(now.getTime() + blockMs) : null;

    await tx.authRateLimit.update({
      where: { key },
      data: {
        attempts: nextAttempts,
        blockedUntil,
      },
    });

    if (shouldBlock) {
      return {
        allowed: false as const,
        retryAfterSeconds: Math.ceil(blockMs / 1000),
      };
    }

    return { allowed: true } as const;
  });

  return result;
}

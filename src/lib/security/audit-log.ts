import { AuditResult, Prisma, UserRole } from "@prisma/client";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";

type AuditPayload = {
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorRole?: UserRole | null;
  targetUserId?: string | null;
  resourceType: string;
  resourceId?: string | null;
  operationType: string;
  oldValues?: Prisma.JsonValue | null;
  newValues?: Prisma.JsonValue | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  endpoint?: string | null;
  method?: string | null;
  requestId?: string | null;
  result: AuditResult;
  errorMessage?: string | null;
};

function stripSensitiveFields(
  value?: Prisma.JsonValue | null,
): Prisma.JsonValue | null {
  if (!value || typeof value !== "object") {
    return value ?? null;
  }

  const sensitiveKeys = new Set([
    "password",
    "passwordHash",
    "code",
    "codeHash",
    "token",
    "refresh_token",
    "access_token",
    "id_token",
    "twoFactorSecret",
    "sessionToken",
  ]);

  const cleanse = (input: unknown): unknown => {
    if (Array.isArray(input)) {
      return input.map(cleanse);
    }

    if (input && typeof input === "object") {
      const output: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(input)) {
        output[key] = sensitiveKeys.has(key) ? "[REDACTED]" : cleanse(val);
      }
      return output;
    }

    return input;
  };

  return cleanse(value) as Prisma.JsonValue;
}

export async function writeAuditLog(
  payload: AuditPayload,
  tx: Prisma.TransactionClient | typeof prisma = prisma,
) {
  await tx.auditLog.create({
    data: {
      eventId: randomUUID(),
      actorUserId: payload.actorUserId ?? null,
      actorEmail: payload.actorEmail ?? null,
      actorRole: payload.actorRole ?? null,
      targetUserId: payload.targetUserId ?? null,
      resourceType: payload.resourceType,
      resourceId: payload.resourceId ?? null,
      operationType: payload.operationType,
      oldValues: stripSensitiveFields(payload.oldValues),
      newValues: stripSensitiveFields(payload.newValues),
      ipAddress: payload.ipAddress ?? null,
      userAgent: payload.userAgent ?? null,
      endpoint: payload.endpoint ?? null,
      method: payload.method ?? null,
      requestId: payload.requestId ?? null,
      result: payload.result,
      errorMessage: payload.errorMessage ?? null,
    },
  });
}

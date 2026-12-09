import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { AuthenticatedUser, isAdminRole } from "@/lib/auth/guards";

const IMPERSONATION_COOKIE = "impersonation_session_id";

export async function createImpersonationSession(
  adminUserId: string,
  targetUserId: string,
) {
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  const session = await prisma.impersonationSession.create({
    data: {
      adminUserId,
      targetUserId,
      expiresAt,
    },
  });

  return session;
}

export async function revokeImpersonationSession(id: string) {
  await prisma.impersonationSession.updateMany({
    where: { id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function resolveEffectiveUserId(authUser: AuthenticatedUser) {
  const cookieStore = await cookies();
  const impersonationId = cookieStore.get(IMPERSONATION_COOKIE)?.value;

  if (!impersonationId || !isAdminRole(authUser.role)) {
    return {
      effectiveUserId: authUser.id,
      impersonation: null as null | { id: string; targetUserId: string },
    };
  }

  const session = await prisma.impersonationSession.findFirst({
    where: {
      id: impersonationId,
      adminUserId: authUser.id,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: {
      id: true,
      targetUserId: true,
    },
  });

  if (!session) {
    return {
      effectiveUserId: authUser.id,
      impersonation: null as null | { id: string; targetUserId: string },
    };
  }

  return {
    effectiveUserId: session.targetUserId,
    impersonation: session,
  };
}

export const impersonationCookieName = IMPERSONATION_COOKIE;

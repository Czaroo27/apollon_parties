import { getServerSession } from "next-auth";
import { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

const adminRoles: UserRole[] = ["ADMIN", "SUPER_ADMIN"];

export type AuthenticatedUser = {
  id: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  isVerified: boolean;
  sessionVersion: number;
  twoFactorEnabled: boolean;
};

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!session?.user || !userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      isBlocked: true,
      isVerified: true,
      sessionVersion: true,
      twoFactorEnabled: true,
    },
  });

  if (!user || user.isBlocked || !user.isVerified) {
    return null;
  }

  if ((session.user.sessionVersion ?? -1) !== user.sessionVersion) {
    return null;
  }

  return {
    session,
    user,
  };
}

export async function requireRole(roles: UserRole[]) {
  const auth = await requireAuth();
  if (!auth) {
    return null;
  }

  if (!roles.includes(auth.user.role)) {
    return null;
  }

  return auth;
}

export async function requireAdmin() {
  return requireRole(adminRoles);
}

export async function requireSuperAdmin() {
  return requireRole(["SUPER_ADMIN"]);
}

export function isAdminRole(role: UserRole) {
  return adminRoles.includes(role);
}

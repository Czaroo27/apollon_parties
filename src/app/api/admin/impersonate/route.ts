import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import {
  createImpersonationSession,
  impersonationCookieName,
  revokeImpersonationSession,
} from "@/lib/auth/impersonation";
import { isAdminRole } from "@/lib/auth/guards";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { userId } = await req.json();

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isBlocked: true,
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "Użytkownik nie istnieje" },
        { status: 404 },
      );
    }

    if (targetUser.isBlocked) {
      return NextResponse.json(
        { error: "Nie można impersonować zablokowanego konta" },
        { status: 400 },
      );
    }

    if (isAdminRole(targetUser.role)) {
      return NextResponse.json(
        { error: "Impersonacja kont administracyjnych jest zabroniona" },
        { status: 403 },
      );
    }

    const impersonationSession = await createImpersonationSession(
      auth.user.id,
      targetUser.id,
    );

    const response = NextResponse.json({
      success: true,
      user: {
        id: targetUser.id,
        email: targetUser.email,
        name: targetUser.name,
      },
    });

    response.cookies.set(impersonationCookieName, impersonationSession.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Error during impersonation:", error);
    return NextResponse.json(
      { error: "Failed to impersonate user" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cookie = req.cookies.get(impersonationCookieName)?.value;
  if (cookie) {
    await revokeImpersonationSession(cookie);
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(impersonationCookieName);
  return response;
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import { impersonationCookieName } from "@/lib/auth/impersonation";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth) {
      return NextResponse.json({ impersonating: false });
    }

    const sessionId = req.cookies.get(impersonationCookieName)?.value;
    if (!sessionId) {
      return NextResponse.json({ impersonating: false });
    }

    const session = await prisma.impersonationSession.findFirst({
      where: {
        id: sessionId,
        adminUserId: auth.user.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: { targetUserId: true },
    });

    if (!session) {
      return NextResponse.json({ impersonating: false });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.targetUserId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ impersonating: false });
    }

    return NextResponse.json({
      impersonating: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Error checking impersonation:", error);
    return NextResponse.json({ impersonating: false });
  }
}

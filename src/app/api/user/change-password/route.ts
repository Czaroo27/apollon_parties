import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireAuth } from "@/lib/auth/guards";
import { isStrongPassword } from "@/lib/auth/password-policy";
import { getRequestMeta } from "@/lib/security/request-context";
import { writeAuditLog } from "@/lib/security/audit-log";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (!auth) {
      return NextResponse.json(
        { error: "Nie jesteś zalogowany" },
        { status: 401 },
      );
    }

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Podaj aktualne i nowe hasło" },
        { status: 400 },
      );
    }

    if (!isStrongPassword(newPassword)) {
      return NextResponse.json(
        {
          error:
            "Nowe hasło musi mieć min. 10 znaków, wielką i małą literę, cyfrę oraz znak specjalny",
        },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.user.id },
      select: {
        id: true,
        password: true,
        email: true,
        role: true,
        sessionVersion: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Użytkownik nie znaleziony" },
        { status: 404 },
      );
    }

    if (!user.password) {
      return NextResponse.json(
        {
          error: "Konto używa logowania przez Google. Nie można zmienić hasła.",
        },
        { status: 400 },
      );
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: "Aktualne hasło jest nieprawidłowe" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const meta = getRequestMeta(req);
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { password: hashedPassword, sessionVersion: { increment: 1 } },
      });

      await writeAuditLog(
        {
          actorUserId: user.id,
          actorEmail: user.email,
          actorRole: user.role,
          targetUserId: user.id,
          resourceType: "user",
          resourceId: user.id,
          operationType: "PASSWORD_CHANGE",
          oldValues: { sessionVersion: user.sessionVersion },
          newValues: { sessionVersion: user.sessionVersion + 1 },
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
          endpoint: meta.endpoint,
          method: meta.method,
          requestId: meta.requestId,
          result: "SUCCESS",
        },
        tx,
      );
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json({ error: "Wystąpił błąd" }, { status: 500 });
  }
}

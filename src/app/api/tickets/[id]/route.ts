import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, isAdminRole } from "@/lib/auth/guards";
import { resolveEffectiveUserId } from "@/lib/auth/impersonation";
import { writeAuditLog } from "@/lib/security/audit-log";
import { getRequestMeta } from "@/lib/security/request-context";

// DELETE - Usuń bilet
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: ticketId } = await params;
    const { effectiveUserId } = await resolveEffectiveUserId(auth.user);
    const isAdmin = isAdminRole(auth.user.role);

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      select: {
        id: true,
        userId: true,
        status: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { error: "Bilet nie istnieje" },
        { status: 404 },
      );
    }

    if (ticket.userId !== effectiveUserId && !isAdmin) {
      return NextResponse.json({ error: "Brak uprawnień" }, { status: 403 });
    }

    if (ticket.status === "USED" && !isAdmin) {
      return NextResponse.json(
        { error: "Nie można usunąć wykorzystanego biletu" },
        { status: 400 },
      );
    }

    await prisma.ticket.delete({
      where: { id: ticketId },
    });

    const meta = getRequestMeta(req);
    await writeAuditLog({
      actorUserId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      targetUserId: ticket.userId,
      resourceType: "ticket",
      resourceId: ticket.id,
      operationType: "TICKET_DELETE",
      oldValues: { status: ticket.status },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      endpoint: meta.endpoint,
      method: meta.method,
      requestId: meta.requestId,
      result: "SUCCESS",
    });

    return NextResponse.json({ message: "Bilet usunięty" });
  } catch (error) {
    console.error("Error deleting ticket:", error);
    return NextResponse.json(
      { error: "Failed to delete ticket" },
      { status: 500 },
    );
  }
}

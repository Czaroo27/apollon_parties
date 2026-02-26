import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (admin?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { ticketId } = await params;
    const body = await req.json();

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      select: { id: true, status: true, logeType: true, eventId: true },
    });

    if (!ticket) {
      return NextResponse.json({ error: "Bilet nie istnieje" }, { status: 404 });
    }

    const data: { status?: "ACTIVE" | "USED" | "CANCELLED"; logeType?: "GOLD" | "DIAMOND" } = {};

    if (typeof body.status === "string" && ["ACTIVE", "USED", "CANCELLED"].includes(body.status)) {
      data.status = body.status as "ACTIVE" | "USED" | "CANCELLED";
    }

    if (body.logeType === "GOLD" || body.logeType === "DIAMOND") {
      data.logeType = body.logeType;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Brak zmian do zapisania" }, { status: 400 });
    }

    const updated = await prisma.ticket.update({
      where: { id: ticketId },
      data: data as Prisma.TicketUpdateInput,
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, title: true, date: true, location: true, price: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating ticket:", error);
    return NextResponse.json(
      { error: "Błąd podczas aktualizacji biletu" },
      { status: 500 }
    );
  }
}

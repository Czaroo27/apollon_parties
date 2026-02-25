import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// POST - Potwierdź wpuszczenie osoby i oznacz bilet jako wykorzystany
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: { role: true },
    });

    if (user?.role !== "ADMIN" && user?.role !== "BOUNCER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { ticketId } = await req.json();

    if (!ticketId) {
      return NextResponse.json(
        { error: "Ticket ID is required" },
        { status: 400 },
      );
    }

    // Znajdź bilet
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        event: {
          select: {
            id: true,
            title: true,
            date: true,
            location: true,
            price: true,
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json(
        {
          error: "Bilet nie został znaleziony",
          success: false,
        },
        { status: 404 },
      );
    }

    // Sprawdź czy bilet jest nadal aktywny
    if (ticket.status !== "ACTIVE") {
      return NextResponse.json(
        {
          error: "Bilet nie jest aktywny",
          success: false,
        },
        { status: 400 },
      );
    }

    // Oznacz bilet jako wykorzystany
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticket.id },
      data: { status: "USED" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        event: {
          select: {
            id: true,
            title: true,
            date: true,
            location: true,
            price: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Osoba została wpuszczona",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Error admitting ticket:", error);
    return NextResponse.json(
      { error: "Failed to admit ticket", success: false },
      { status: 500 },
    );
  }
}

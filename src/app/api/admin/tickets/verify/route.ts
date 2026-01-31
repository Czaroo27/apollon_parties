import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// POST - Zweryfikuj i wykorzystaj bilet po QR kodzie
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

    if (user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { qrCode } = await req.json();

    if (!qrCode) {
      return NextResponse.json(
        { error: "QR code is required" },
        { status: 400 },
      );
    }

    // Znajdź bilet po QR kodzie
    const ticket = await prisma.ticket.findUnique({
      where: { qrCode },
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

    // Sprawdź status biletu
    if (ticket.status === "USED") {
      return NextResponse.json(
        {
          error: "Bilet został już wykorzystany",
          success: false,
          ticket,
          alreadyUsed: true,
        },
        { status: 400 },
      );
    }

    if (ticket.status === "CANCELLED") {
      return NextResponse.json(
        {
          error: "Bilet został anulowany",
          success: false,
          ticket,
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
      message: "Bilet zweryfikowany pomyślnie",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Error verifying ticket:", error);
    return NextResponse.json(
      { error: "Failed to verify ticket", success: false },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Sprawdź uprawnienia - tylko BOUNCER lub ADMIN
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (!user || (user.role !== "BOUNCER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Brak uprawnień" }, { status: 403 });
    }

    const { qrCode } = await req.json();

    if (!qrCode) {
      return NextResponse.json({ error: "Brak kodu QR" }, { status: 400 });
    }

    // Znajdź bilet po kodzie QR
    const ticket = await prisma.ticket.findUnique({
      where: { qrCode },
      select: {
        id: true,
        status: true,
        attendeeFirstName: true,
        attendeeLastName: true,
        logeType: true,
        event: {
          select: {
            title: true,
            date: true,
            location: true,
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { error: "Bilet nie istnieje" },
        { status: 404 }
      );
    }

    if (ticket.status === "USED") {
      return NextResponse.json(
        { error: "Bilet już został wykorzystany" },
        { status: 400 }
      );
    }

    if (ticket.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Bilet został anulowany" },
        { status: 400 }
      );
    }

    // Oznacz bilet jako wykorzystany
    await prisma.ticket.update({
      where: { qrCode },
      data: { status: "USED" },
    });

    return NextResponse.json({
      success: true,
      ticket,
    });
  } catch (error) {
    console.error("Error validating ticket:", error);
    return NextResponse.json(
      { error: "Błąd podczas walidacji biletu" },
      { status: 500 }
    );
  }
}

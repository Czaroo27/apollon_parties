import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { eventId, logeType, alcoholType, alcoholPrice, attendees, comment } =
      body;

    // Walidacja
    if (!eventId || !logeType || !alcoholType || !alcoholPrice) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Walidacja attendees
    if (!attendees || !Array.isArray(attendees) || attendees.length === 0) {
      return NextResponse.json(
        { error: "Attendees data required" },
        { status: 400 },
      );
    }

    // Sprawdź czy wszystkie attendees mają imię i nazwisko
    for (const attendee of attendees) {
      if (!attendee.firstName?.trim() || !attendee.lastName?.trim()) {
        return NextResponse.json(
          { error: "First name and last name required for all attendees" },
          { status: 400 },
        );
      }
    }

    // Znajdź użytkownika
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Znajdź event i sprawdź dostępność lóż
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        title: true,
        goldLogesAvailable: true,
        diamondLogesAvailable: true,
        salesEnabled: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Sprawdź czy sprzedaż jest włączona
    if (!event.salesEnabled) {
      return NextResponse.json(
        { error: "Loge sales are currently disabled for this event" },
        { status: 403 },
      );
    }

    // Sprawdź dostępność
    if (logeType === "GOLD" && event.goldLogesAvailable <= 0) {
      return NextResponse.json(
        { error: "Gold loges sold out" },
        { status: 400 },
      );
    }

    if (logeType === "DIAMOND" && event.diamondLogesAvailable <= 0) {
      return NextResponse.json(
        { error: "Diamond loges sold out" },
        { status: 400 },
      );
    }

    // Oblicz całkowitą cenę
    const logePrice = logeType === "GOLD" ? 700 : 1400;
    const totalPrice = logePrice + Number(alcoholPrice);

    // Generuj unikalny QR kod
    const qrCode = randomBytes(16).toString("hex");

    // Utwórz rezerwację loży
    const booking = await prisma.logeBooking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        logeType,
        alcoholType,
        alcoholPrice: Number(alcoholPrice),
        totalPrice,
        qrCode,
        attendees: JSON.stringify(attendees),
        comment: comment?.trim() || null,
      },
      include: {
        event: {
          select: {
            title: true,
            date: true,
            location: true,
          },
        },
      },
    });

    // Generuj bilet VIP dla loży
    const ticketQrCode = randomBytes(16).toString("hex");
    await prisma.ticket.create({
      data: {
        userId: user.id,
        eventId: event.id,
        logeType: logeType as "GOLD" | "DIAMOND",
        qrCode: ticketQrCode,
        status: "ACTIVE",
      },
    });

    // Zmniejsz dostępność lóż
    if (logeType === "GOLD") {
      await prisma.event.update({
        where: { id: eventId },
        data: { goldLogesAvailable: { decrement: 1 } },
      });
    } else {
      await prisma.event.update({
        where: { id: eventId },
        data: { diamondLogesAvailable: { decrement: 1 } },
      });
    }

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Error creating loge booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const bookings = await prisma.logeBooking.findMany({
      where: { userId: user.id },
      include: {
        event: {
          select: {
            title: true,
            date: true,
            location: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching loge bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 },
    );
  }
}

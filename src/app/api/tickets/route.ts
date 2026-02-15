import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { Event } from "@prisma/client";
import { cookies } from "next/headers";

// GET - Pobierz bilety użytkownika
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Sprawdź czy jesteśmy w trybie impersonation
    const cookieStore = await cookies();
    const impersonateUserId = cookieStore.get("impersonate_user_id")?.value;

    let userId: string;
    
    if (impersonateUserId) {
      userId = impersonateUserId;
    } else {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      
      userId = user.id;
    }

    const tickets = await prisma.ticket.findMany({
      where: { userId },
      select: {
        id: true,
        qrCode: true,
        status: true,
        logeType: true,
        attendeeFirstName: true,
        attendeeLastName: true,
        purchaseId: true,
        createdAt: true,
        isFree: true,
        event: {
          select: {
            id: true,
            title: true,
            date: true,
            location: true,
            image: true,
            price: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(tickets);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}

// POST - Kup bilety
export async function POST(req: NextRequest) {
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

    const data = await req.json();

    // Walidacja
    if (!data.eventId || !data.quantity || data.quantity < 1) {
      return NextResponse.json(
        { error: "Invalid request data" },
        { status: 400 },
      );
    }

    // Walidacja attendees
    if (
      !data.attendees ||
      !Array.isArray(data.attendees) ||
      data.attendees.length !== data.quantity
    ) {
      return NextResponse.json(
        { error: "Attendees data required for all tickets" },
        { status: 400 },
      );
    }

    // Sprawdź czy wszystkie attendees mają imię i nazwisko
    for (const attendee of data.attendees) {
      if (!attendee.firstName?.trim() || !attendee.lastName?.trim()) {
        return NextResponse.json(
          { error: "First name and last name required for all attendees" },
          { status: 400 },
        );
      }
    }

    // Sprawdź czy event istnieje
    const event: Event | null = await prisma.event.findUnique({
      where: { id: data.eventId },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Sprawdź czy sprzedaż jest włączona
    if (!event.salesEnabled) {
      return NextResponse.json(
        { error: "Ticket sales are currently disabled for this event" },
        { status: 403 },
      );
    }

    // Sprawdź dostępność miejsc
    const soldTickets = await prisma.ticket.count({
      where: { eventId: data.eventId },
    });

    if (soldTickets + data.quantity > event.capacity) {
      return NextResponse.json(
        { error: "Not enough tickets available" },
        { status: 400 },
      );
    }

    // Utwórz bilety z grupowaniem
    const purchaseId = randomBytes(8).toString("hex"); // Unikalny ID zakupu
    const tickets = [];
    for (let i = 0; i < data.quantity; i++) {
      const qrCode = randomBytes(16).toString("hex");
      const attendee = data.attendees[i];

      const ticket = await prisma.ticket.create({
        data: {
          userId: user.id,
          eventId: data.eventId,
          qrCode: qrCode,
          status: "ACTIVE",
          attendeeFirstName: attendee.firstName.trim(),
          attendeeLastName: attendee.lastName.trim(),
          purchaseId: purchaseId, // Grupuj bilety z tego samego zakupu
        },
        include: {
          event: {
            select: {
              title: true,
              date: true,
              location: true,
              price: true,
            },
          },
        },
      });

      tickets.push(ticket);
    }

    console.log(
      `✅ Created ${tickets.length} tickets for event ${data.eventId}`,
    );

    return NextResponse.json(
      {
        success: true,
        tickets,
        message: `Successfully purchased ${tickets.length} ticket(s)`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating tickets:", error);
    return NextResponse.json(
      { error: "Failed to create tickets" },
      { status: 500 },
    );
  }
}

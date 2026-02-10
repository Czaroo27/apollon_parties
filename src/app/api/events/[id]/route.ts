import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// GET - Pobierz pojedynczy event
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const event = await prisma.event.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        date: true,
        location: true,
        image: true,
        capacity: true,
        price: true,
        status: true,
        salesEnabled: true,
        goldLogesAvailable: true,
        diamondLogesAvailable: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Policz sprzedane bilety
    const soldTickets = await prisma.ticket.count({
      where: { eventId: id },
    });

    return NextResponse.json({ ...event, soldTickets });
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 },
    );
  }
}

// PATCH - Aktualizuj event
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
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

    const data = await req.json();

    const event = await prisma.event.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description && { description: data.description }),
        ...(data.date && { date: new Date(data.date) }),
        ...(data.location && { location: data.location }),
        ...(data.image !== undefined && { image: data.image }),
        ...(data.capacity && { capacity: parseInt(data.capacity) }),
        ...(data.price && { price: parseFloat(data.price) }),
        ...(data.status && { status: data.status }),
        ...(data.salesEnabled !== undefined && {
          salesEnabled: data.salesEnabled,
        }),
        ...(data.goldLogesAvailable !== undefined && {
          goldLogesAvailable: data.goldLogesAvailable,
        }),
        ...(data.diamondLogesAvailable !== undefined && {
          diamondLogesAvailable: data.diamondLogesAvailable,
        }),
      },
    });

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 },
    );
  }
}

// PUT - Pełna aktualizacja eventu
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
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

    const data = await req.json();

    const event = await prisma.event.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        date: new Date(data.date),
        location: data.location,
        image: data.image || null,
        capacity: parseInt(data.capacity),
        price: parseFloat(data.price),
        goldLogesAvailable: parseInt(data.goldLogesAvailable) || 0,
        diamondLogesAvailable: parseInt(data.diamondLogesAvailable) || 0,
        isSecret: data.isSecret !== undefined ? !!data.isSecret : undefined,
        revealAt: data.revealAt !== undefined ? (data.revealAt ? new Date(data.revealAt) : null) : undefined,
      },
    });

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 },
    );
  }
}

// DELETE - Usuń event (kaskadowo: bilety, rezerwacje lóż, ulubione)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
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

    // Sprawdź czy event istnieje
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: {
          select: { tickets: true, logeBookings: true, favorites: true },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Wydarzenie nie istnieje" },
        { status: 404 },
      );
    }

    // Kaskadowe usuwanie w transakcji (na wypadek gdyby DB cascade nie zadziałało)
    await prisma.$transaction(async (tx) => {
      // 1. Usuń TicketEditRequests powiązane z biletami tego eventu
      await tx.ticketEditRequest.deleteMany({
        where: { ticket: { eventId: id } },
      });
      // 2. Usuń bilety
      await tx.ticket.deleteMany({ where: { eventId: id } });
      // 3. Usuń rezerwacje lóż
      await tx.logeBooking.deleteMany({ where: { eventId: id } });
      // 4. Usuń ulubione
      await tx.favorite.deleteMany({ where: { eventId: id } });
      // 5. Usuń event
      await tx.event.delete({ where: { id } });
    });

    console.log(
      `Event deleted: ${event.title} (${event._count.tickets} tickets, ${event._count.logeBookings} loge bookings removed)`,
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { error: "Nie udało się usunąć wydarzenia" },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// GET - Pobierz wszystkie eventy
export async function GET(req: NextRequest) {
  try {
    // Od 10:00 w dniu następnym po evencie: oznacz bilety z minionych wydarzeń jako USED
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const tenToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0, 0);
    if (now >= tenToday) {
      const pastEvents = await prisma.event.findMany({
        where: { date: { lt: startOfToday } },
        select: { id: true },
      });
      for (const ev of pastEvents) {
        await prisma.ticket.updateMany({
          where: { eventId: ev.id, status: "ACTIVE" },
          data: { status: "USED" },
        });
      }
    }

    const events = await prisma.event.findMany({
      include: {
        _count: {
          select: { tickets: true },
        },
      },
      orderBy: { date: "asc" },
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 },
    );
  }
}

// POST - Utwórz nowy event
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Sprawdź czy użytkownik jest adminem
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: { role: true },
    });

    if (user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden - Admin only" },
        { status: 403 },
      );
    }

    const data = await req.json();

    // Walidacja danych
    if (
      !data.title ||
      !data.date ||
      !data.location ||
      !data.price ||
      !data.capacity
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description || "",
        date: new Date(data.date),
        location: data.location,
        image: data.image || null,
        capacity: parseInt(data.capacity),
        price: parseFloat(data.price),
        status: "UPCOMING",
        goldLogesAvailable: parseInt(data.goldLogesAvailable) || 0,
        diamondLogesAvailable: parseInt(data.diamondLogesAvailable) || 0,
      },
    });

    console.log("✅ Event created:", event);

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 },
    );
  }
}

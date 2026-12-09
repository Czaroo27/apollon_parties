import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { isRevenueTicket } from "@/lib/ticket-revenue";

// GET - Pobierz wszystkie bilety (admin)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    console.log("🎫 Admin Tickets - Session:", session);

    if (!session?.user) {
      console.log("❌ Brak sesji użytkownika");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("📧 Sprawdzam użytkownika:", session.user.email);

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: { role: true },
    });

    console.log("👤 Znaleziony user z rolą:", user);

    if (user?.role !== "ADMIN") {
      console.log("❌ Użytkownik nie jest ADMIN, rola:", user?.role);
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.log("✅ Użytkownik jest ADMIN, pobieram bilety");

    // Sprawdź, czy filtrować po eventId
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId");

    // Pobierz wszystkie bilety z danymi użytkownika i eventu
    const tickets = await prisma.ticket.findMany({
      where: eventId ? { eventId } : undefined,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    // Statystyki
    const stats = {
      totalTickets: tickets.length,
      activeTickets: tickets.filter((t) => t.status === "ACTIVE").length,
      usedTickets: tickets.filter((t) => t.status === "USED").length,
      cancelledTickets: tickets.filter((t) => t.status === "CANCELLED").length,
      totalRevenue: tickets
        .filter(isRevenueTicket)
        .reduce((sum, ticket) => sum + Number(ticket.event.price), 0),
    };

    return NextResponse.json({ tickets, stats });
  } catch (error) {
    console.error("Error fetching admin tickets:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}

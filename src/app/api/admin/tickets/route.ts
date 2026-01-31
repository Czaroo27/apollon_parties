import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// GET - Pobierz wszystkie bilety (admin)
export async function GET(req: NextRequest) {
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

    // Pobierz wszystkie bilety z danymi użytkownika i eventu
    const tickets = await prisma.ticket.findMany({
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
        .filter((t) => t.status !== "CANCELLED")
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

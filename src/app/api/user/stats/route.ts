import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        vipPoints: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Count active tickets (future events)
    const activeTickets = await prisma.ticket.count({
      where: {
        userId: user.id,
        event: {
          date: {
            gte: new Date(),
          },
        },
      },
    });

    // Count upcoming events (user has tickets for)
    const upcomingEvents = await prisma.event.count({
      where: {
        date: {
          gte: new Date(),
        },
        tickets: {
          some: {
            userId: user.id,
          },
        },
      },
    });

    // Calculate total spent this month
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlyTickets = await prisma.ticket.findMany({
      where: {
        userId: user.id,
        createdAt: {
          gte: firstDayOfMonth,
        },
      },
      include: {
        event: {
          select: {
            price: true,
          },
        },
      },
    });

    const monthlySpending = monthlyTickets.reduce(
      (sum, ticket) => sum + Number(ticket.event.price),
      0,
    );

    return NextResponse.json({
      activeTickets,
      upcomingEvents,
      vipPoints: user.vipPoints,
      monthlySpending,
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

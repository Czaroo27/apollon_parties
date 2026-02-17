import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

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
      const sessionUser = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true },
      });

      if (!sessionUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      
      userId = sessionUser.id;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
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
        userId,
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
            userId,
          },
        },
      },
    });

    // Calculate total spent this month
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlyTickets = await prisma.ticket.findMany({
      where: {
        userId,
        createdAt: {
          gte: firstDayOfMonth,
        },
        isFree: false, // Nie wliczamy darmowych biletów do statystyk
      },
      include: {
        event: {
          select: {
            price: true,
          },
        },
      },
    });

    // Pobierz rezerwacje lóż z tego miesiąca
    const monthlyLoges = await prisma.logeBooking.findMany({
      where: {
        userId,
        createdAt: {
          gte: firstDayOfMonth,
        },
        status: {
          not: "CANCELLED",
        },
      },
      select: {
        logeType: true,
        securityIncluded: true,
        securityPrice: true,
      },
    });

    // Oblicz wydatki - bilety + loże (bez alkoholu) + ochrona
    const ticketsSpending = monthlyTickets.reduce(
      (sum, ticket) => sum + Number(ticket.event.price),
      0,
    );

    // Cena loży + ochrona (bez alkoholu): GOLD = 700 PLN, DIAMOND = 1400 PLN
    const logesSpending = monthlyLoges.reduce(
      (sum, loge) => {
        const logePrice = loge.logeType === "GOLD" ? 700 : 1400;
        const securityPrice = loge.securityIncluded ? Number(loge.securityPrice || 800) : 0;
        return sum + logePrice + securityPrice;
      },
      0,
    );

    const monthlySpending = ticketsSpending + logesSpending;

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

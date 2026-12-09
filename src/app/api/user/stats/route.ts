import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/guards";
import { resolveEffectiveUserId } from "@/lib/auth/impersonation";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { effectiveUserId } = await resolveEffectiveUserId(auth.user);

    const user = await prisma.user.findUnique({
      where: { id: effectiveUserId },
      select: {
        id: true,
        vipPoints: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Zamykanie biletów: event był wczoraj lub wcześniej; od 10:00 w dniu następnym bilety → USED
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0,
    );
    const tenToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      10,
      0,
      0,
      0,
    );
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

    // Liczba aktywnych biletów (status ACTIVE) – niezależnie od daty wydarzenia
    const activeTickets = await prisma.ticket.count({
      where: {
        userId: effectiveUserId,
        status: "ACTIVE",
      },
    });

    // Nadchodzące wydarzenia (data >= dziś 00:00), na które user ma bilety
    const upcomingEvents = await prisma.event.count({
      where: {
        date: { gte: startOfToday },
        tickets: {
          some: { userId: effectiveUserId },
        },
      },
    });

    // Calculate total spent this month
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlyTickets = await prisma.ticket.findMany({
      where: {
        userId: effectiveUserId,
        createdAt: {
          gte: firstDayOfMonth,
        },
        isFree: false, // Nie wliczamy darmowych biletów
        logeType: null, // Nie wliczamy biletów VIP z loży (są już wliczone w loży)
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
        userId: effectiveUserId,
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
        totalAlcoholPrice: true,
        totalPrice: true,
      },
    });

    // Oblicz wydatki z biletów (bez darmowych, bez VIP z loży)
    const ticketsSpending = monthlyTickets.reduce(
      (sum, ticket) => sum + Number(ticket.event.price),
      0,
    );

    // Oblicz wydatki z lóż - używamy totalPrice z bazy (to jest pełna cena: loża + alkohol + ochrona)
    const logesSpending = monthlyLoges.reduce(
      (sum, loge) => sum + Number(loge.totalPrice || 0),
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

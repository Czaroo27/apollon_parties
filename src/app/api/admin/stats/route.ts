import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      totalEvents,
      activeEvents,
      completedEvents,
      totalTickets,
      tickets,
      totalUsers,
      users,
      logeBookings,
    ] = await Promise.all([
      prisma.event.count(),
      prisma.event.count({ where: { status: "UPCOMING" } }),
      prisma.event.count({ where: { status: "COMPLETED" } }),
      prisma.ticket.count(),
      prisma.ticket.findMany({
        select: {
          id: true,
          status: true,
          createdAt: true,
          eventId: true,
          isFree: true,
          logeType: true,
          event: {
            select: {
              price: true,
              title: true,
              date: true,
            },
          },
        },
      }),
      prisma.user.count(),
      prisma.user.findMany({
        select: {
          createdAt: true,
        },
      }),
      prisma.logeBooking.findMany({
        select: {
          totalAlcoholPrice: true,
          logeType: true,
          securityIncluded: true,
          securityPrice: true,
          status: true,
        },
      }),
    ]);

    const activeTickets = tickets.filter((t) => t.status === "ACTIVE").length;
    const usedTickets = tickets.filter((t) => t.status === "USED").length;
    const cancelledTickets = tickets.filter(
      (t) => t.status === "CANCELLED",
    ).length;

    // Przychód z biletów (bez darmowych, bez VIP z loży)
    const ticketsRevenue = tickets
      .filter((t) => t.status !== "CANCELLED" && !t.isFree && !t.logeType)
      .reduce((sum, ticket) => sum + Number(ticket.event.price), 0);

    // Przychód z lóż (bez alkoholu, ale z ochroną)
    const logesRevenue = logeBookings
      .filter((b) => b.status !== "CANCELLED")
      .reduce((sum, booking) => {
        const logePrice = booking.logeType === "GOLD" ? 1000 : 2000;
        const securityPrice = booking.securityIncluded
          ? Number(booking.securityPrice || 800)
          : 0;
        return sum + logePrice + securityPrice;
      }, 0);

    // Całkowity przychód (bilety + loże z ochroną, bez alkoholu)
    const totalRevenue = ticketsRevenue + logesRevenue;

    // Przychód z alkoholu z lóż VIP
    const logeBottleRevenue = logeBookings
      .filter((b) => b.status !== "CANCELLED")
      .reduce((sum, booking) => sum + Number(booking.totalAlcoholPrice), 0);

    // Przychód z osobnej sprzedaży alkoholu (dodane ręcznie przez admina)
    const manualAlcoholSales = await prisma.alcoholSale.findMany({
      select: {
        totalValue: true,
      },
    });

    const manualAlcoholRevenue = manualAlcoholSales.reduce(
      (sum, sale) => sum + Number(sale.totalValue),
      0,
    );

    // Całkowity przychód z alkoholu
    const bottleRevenue = logeBottleRevenue + manualAlcoholRevenue;

    // Sales over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const salesByDate = tickets
      .filter(
        (t) =>
          new Date(t.createdAt) > thirtyDaysAgo && t.status !== "CANCELLED",
      )
      .reduce(
        (acc, ticket) => {
          const date = new Date(ticket.createdAt).toISOString().split("T")[0];
          if (!acc[date]) {
            acc[date] = { date, ticketsSold: 0, revenue: 0 };
          }
          acc[date].ticketsSold++;
          acc[date].revenue += Number(ticket.event.price);
          return acc;
        },
        {} as Record<
          string,
          { date: string; ticketsSold: number; revenue: number }
        >,
      );

    const salesOverTime = Object.values(salesByDate).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    // Top events by tickets sold (tylko nadchodzące – data >= dziś)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const eventTicketCounts = tickets.reduce(
      (acc, ticket) => {
        const eventId = ticket.eventId;
        const eventDate = new Date(ticket.event.date);
        if (eventDate < startOfToday) return acc; // pomiń minione
        if (!acc[eventId]) {
          acc[eventId] = {
            id: eventId,
            title: ticket.event.title,
            ticketsSold: 0,
            revenue: 0,
          };
        }
        if (ticket.status !== "CANCELLED") {
          acc[eventId].ticketsSold++;
          acc[eventId].revenue += Number(ticket.event.price);
        }
        return acc;
      },
      {} as Record<
        string,
        { id: string; title: string; ticketsSold: number; revenue: number }
      >,
    );

    const topEvents = Object.values(eventTicketCounts)
      .sort((a, b) => b.ticketsSold - a.ticketsSold)
      .slice(0, 5);

    return NextResponse.json({
      totalEvents,
      activeEvents,
      completedEvents,
      totalTickets,
      activeTickets,
      usedTickets,
      cancelledTickets,
      totalUsers,
      totalRevenue,
      bottleRevenue,
      salesOverTime,
      topEvents,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

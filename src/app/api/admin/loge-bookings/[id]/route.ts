import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// DELETE - Usuń rezerwację loży (jakby jej nie było)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const { id } = await params;

    const booking = await prisma.logeBooking.findUnique({
      where: { id },
      include: { event: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Rezerwacja nie istnieje" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      // Usuń powiązane bilety (przez logeBookingId lub fallback: ten sam user/event/loge w podobnym czasie)
      const twoMinutesAgo = new Date(booking.createdAt.getTime() - 2 * 60 * 1000);
      const twoMinutesLater = new Date(booking.createdAt.getTime() + 2 * 60 * 1000);

      await tx.ticket.deleteMany({
        where: {
          OR: [
            { logeBookingId: id },
            {
              userId: booking.userId,
              eventId: booking.eventId,
              logeType: booking.logeType,
              logeBookingId: null,
              createdAt: { gte: twoMinutesAgo, lte: twoMinutesLater },
            },
          ],
        },
      });

      // Przywróć dostępność loży
      if (booking.logeType === "GOLD") {
        await tx.event.update({
          where: { id: booking.eventId },
          data: { goldLogesAvailable: { increment: 1 } },
        });
      } else {
        await tx.event.update({
          where: { id: booking.eventId },
          data: { diamondLogesAvailable: { increment: 1 } },
        });
      }

      // Usuń rezerwację
      await tx.logeBooking.delete({
        where: { id },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting loge booking:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas usuwania" },
      { status: 500 }
    );
  }
}

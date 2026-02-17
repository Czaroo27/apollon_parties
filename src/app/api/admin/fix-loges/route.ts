import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Znajdź wszystkie loże z totalAlcoholPrice = 0 (stare rekordy)
    const oldLoges = await prisma.logeBooking.findMany({
      where: {
        totalAlcoholPrice: 0,
      },
    });

    console.log(`Found ${oldLoges.length} old loge bookings to fix`);

    let updated = 0;
    for (const loge of oldLoges) {
      // Dla starych rezerwacji: totalAlcoholPrice = alcoholPrice * bottleQuantity (domyślnie 1)
      const bottleQty = loge.bottleQuantity || 1;
      const totalAlcohol = Number(loge.alcoholPrice) * bottleQty;

      await prisma.logeBooking.update({
        where: { id: loge.id },
        data: {
          totalAlcoholPrice: totalAlcohol,
          bottleQuantity: bottleQty,
        },
      });
      updated++;
    }

    console.log(`Updated ${updated} loge bookings`);

    return NextResponse.json({
      success: true,
      message: `Zaktualizowano ${updated} rezerwacji lóż`,
      updated,
    });
  } catch (error) {
    console.error("Error fixing loges:", error);
    return NextResponse.json(
      { error: "Failed to fix loge bookings" },
      { status: 500 }
    );
  }
}

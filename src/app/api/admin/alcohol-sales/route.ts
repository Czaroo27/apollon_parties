import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const alcoholSaleSchema = z.object({
  userId: z.string(),
  alcoholName: z.string(),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
});

// GET - Pobierz wszystkie sprzedaże alkoholu
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Pobierz ręczne wpisy sprzedaży
    const manualSales = await prisma.alcoholSale.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Pobierz alkohole z lóż
    const logeBookings = await prisma.logeBooking.findMany({
      where: {
        alcoholList: {
          not: "[]",
        },
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        event: {
          select: {
            title: true,
          },
        },
      },
    });

    // Przekształć wpisy na wspólny format
    const allSales: any[] = [
      ...manualSales.map((sale) => ({
        id: sale.id,
        alcoholName: sale.alcoholName,
        price: Number(sale.price),
        quantity: sale.quantity,
        totalValue: Number(sale.totalValue),
        createdAt: sale.createdAt,
        source: "MANUAL",
        user: sale.user,
      })),
    ];

    // Dodaj alkohole z lóż
    for (const booking of logeBookings) {
      try {
        const alcoholList = JSON.parse(booking.alcoholList || "[]");
        for (const alcohol of alcoholList) {
          allSales.push({
            id: `loge-${booking.id}-${alcohol.name}`,
            alcoholName: alcohol.name,
            price: alcohol.price,
            quantity: alcohol.quantity,
            totalValue: alcohol.price * alcohol.quantity,
            createdAt: booking.createdAt,
            source: "LOGE",
            user: booking.user,
            event: booking.event,
          });
        }
      } catch (e) {
        console.error("Error parsing alcohol list:", e);
      }
    }

    // Sortuj po dacie (najnowsze najpierw)
    allSales.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json(allSales);
  } catch (error) {
    console.error("Error fetching alcohol sales:", error);
    return NextResponse.json(
      { error: "Failed to fetch alcohol sales" },
      { status: 500 }
    );
  }
}

// POST - Dodaj sprzedaż alkoholu
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validated = alcoholSaleSchema.parse(body);

    // Sprawdź czy użytkownik istnieje
    const user = await prisma.user.findUnique({
      where: { id: validated.userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Oblicz całkowitą wartość
    const totalValue = validated.price * validated.quantity;

    // Utwórz wpis sprzedaży
    const sale = await prisma.alcoholSale.create({
      data: {
        userId: validated.userId,
        alcoholName: validated.alcoholName,
        price: validated.price,
        quantity: validated.quantity,
        totalValue: totalValue,
      },
    });

    return NextResponse.json(sale, { status: 201 });
  } catch (error) {
    console.error("Error creating alcohol sale:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create alcohol sale" },
      { status: 500 }
    );
  }
}

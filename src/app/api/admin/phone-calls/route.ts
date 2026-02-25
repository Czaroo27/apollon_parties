import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// GET - Lista użytkowników z numerem telefonu
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      where: {
        phone: { not: null },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        lastCallAt: true,
        _count: { select: { tickets: true } },
      },
      orderBy: [{ lastCallAt: "asc" }, { name: "asc" }],
    });

    const filtered = users
      .filter((u) => u.phone?.trim())
      .map(({ _count, ...u }) => ({
        ...u,
        hasTickets: _count.tickets > 0,
      }));

    return NextResponse.json({ users: filtered });
  } catch (error) {
    console.error("Error fetching phone calls list:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas pobierania listy" },
      { status: 500 }
    );
  }
}

// PATCH - Odznacz wszystkich (zeruj lastCallAt dla wszystkich z telefonem)
export async function PATCH() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    await prisma.user.updateMany({
      where: { phone: { not: null } },
      data: { lastCallAt: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error resetting phone calls:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas resetowania" },
      { status: 500 }
    );
  }
}

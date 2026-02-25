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
      },
      orderBy: [{ lastCallAt: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({ users: users.filter((u) => u.phone?.trim()) });
  } catch (error) {
    console.error("Error fetching phone calls list:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas pobierania listy" },
      { status: 500 }
    );
  }
}

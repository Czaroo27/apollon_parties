import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// GET - sprawdź status 2FA
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { twoFactorEnabled: true, password: true },
    });

    return NextResponse.json({
      enabled: user?.twoFactorEnabled ?? false,
      hasPassword: !!user?.password,
    });
  } catch (error) {
    console.error("2FA status error:", error);
    return NextResponse.json({ error: "Wystąpił błąd" }, { status: 500 });
  }
}

// POST - włącz/wyłącz 2FA
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Nie jesteś zalogowany" }, { status: 401 });
    }

    const { enabled, password } = await req.json();

    if (typeof enabled !== "boolean") {
      return NextResponse.json({ error: "Nieprawidłowe dane" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, password: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Użytkownik nie znaleziony" }, { status: 404 });
    }

    // Potwierdź hasłem (jeśli użytkownik ma hasło)
    if (user.password) {
      if (!password) {
        return NextResponse.json(
          { error: "Podaj hasło aby zmienić ustawienia 2FA" },
          { status: 400 },
        );
      }
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return NextResponse.json({ error: "Nieprawidłowe hasło" }, { status: 400 });
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorEnabled: enabled },
    });

    return NextResponse.json({
      success: true,
      enabled,
    });
  } catch (error) {
    console.error("2FA toggle error:", error);
    return NextResponse.json({ error: "Wystąpił błąd" }, { status: 500 });
  }
}

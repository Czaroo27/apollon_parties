import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: "Brak danych" }, { status: 400 });
    }

    const verification = await prisma.emailVerification.findFirst({
      where: {
        email,
        code,
        expiresAt: { gt: new Date() },
      },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "Nieprawidłowy lub wygasły kod" },
        { status: 400 },
      );
    }

    // Usuń użyty kod
    await prisma.emailVerification.delete({
      where: { id: verification.id },
    });

    return NextResponse.json({ verified: true });
  } catch (error) {
    console.error("Verify 2FA error:", error);
    return NextResponse.json({ error: "Wystąpił błąd" }, { status: 500 });
  }
}

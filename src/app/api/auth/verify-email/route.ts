import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const verifySchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  code: z.string().length(6, "Kod musi mieć 6 cyfr"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Walidacja
    const validatedData = verifySchema.parse(body);

    // Znajdź użytkownika
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Użytkownik nie został znaleziony" },
        { status: 404 },
      );
    }

    if (user.isVerified) {
      return NextResponse.json(
        { error: "Konto jest już zweryfikowane" },
        { status: 400 },
      );
    }

    // Znajdź aktywny kod weryfikacyjny
    const verification = await prisma.emailVerification.findFirst({
      where: {
        email: validatedData.email,
        code: validatedData.code,
        verified: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "Nieprawidłowy lub wygasły kod weryfikacyjny" },
        { status: 400 },
      );
    }

    // Zweryfikuj użytkownika
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          isVerified: true,
          emailVerified: new Date(),
        },
      }),
      prisma.emailVerification.update({
        where: { id: verification.id },
        data: { verified: true },
      }),
    ]);

    return NextResponse.json(
      {
        message: "Email został pomyślnie zweryfikowany",
        success: true,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Verification error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "Błąd walidacji danych" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Wystąpił błąd podczas weryfikacji" },
      { status: 500 },
    );
  }
}

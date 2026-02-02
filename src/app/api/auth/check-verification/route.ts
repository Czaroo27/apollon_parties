import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const checkSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Walidacja
    const validatedData = checkSchema.parse(body);

    // Znajdź użytkownika
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
      select: {
        id: true,
        isVerified: true,
        password: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { exists: false, isVerified: false },
        { status: 200 },
      );
    }

    // Sprawdź czy to konto z hasłem (nie OAuth)
    if (!user.password) {
      return NextResponse.json(
        { exists: true, isVerified: true, isOAuth: true },
        { status: 200 },
      );
    }

    return NextResponse.json(
      {
        exists: true,
        isVerified: user.isVerified,
        isOAuth: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Check verification error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "Błąd walidacji danych" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Wystąpił błąd podczas sprawdzania weryfikacji" },
      { status: 500 },
    );
  }
}

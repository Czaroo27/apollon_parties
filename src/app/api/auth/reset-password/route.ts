import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const resetPasswordSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  code: z.string().length(6, "Kod musi mieć 6 cyfr"),
  newPassword: z.string().min(6, "Hasło musi mieć minimum 6 znaków"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Walidacja
    const validatedData = resetPasswordSchema.parse(body);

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

    // Sprawdź czy to nie konto OAuth
    if (!user.password) {
      return NextResponse.json(
        { error: "To konto używa logowania przez Google/Apple" },
        { status: 400 },
      );
    }

    // Znajdź aktywny kod resetujący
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
        { error: "Nieprawidłowy lub wygasły kod resetujący" },
        { status: 400 },
      );
    }

    // Hash nowego hasła
    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);

    // Zaktualizuj hasło i oznacz kod jako zużyty
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
        },
      }),
      prisma.emailVerification.update({
        where: { id: verification.id },
        data: { verified: true },
      }),
    ]);

    return NextResponse.json(
      {
        message: "Hasło zostało pomyślnie zresetowane",
        success: true,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Reset password error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "Błąd walidacji danych" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Wystąpił błąd podczas resetowania hasła" },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import {
  hashVerificationCode,
  normalizeEmail,
} from "@/lib/security/verification-code";
import { isStrongPassword } from "@/lib/auth/password-policy";

const resetPasswordSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  code: z.string().length(6, "Kod musi mieć 6 cyfr"),
  newPassword: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validatedData = resetPasswordSchema.parse(body);
    if (!isStrongPassword(validatedData.newPassword)) {
      return NextResponse.json(
        {
          error:
            "Hasło musi mieć min. 10 znaków, wielką i małą literę, cyfrę oraz znak specjalny",
        },
        { status: 400 },
      );
    }

    const email = normalizeEmail(validatedData.email);

    const user = await prisma.user.findUnique({
      where: { email },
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

    const codeHash = hashVerificationCode(validatedData.code);
    const verification = await prisma.emailVerification.findFirst({
      where: {
        email,
        codeHash,
        purpose: "PASSWORD_RESET",
        verified: false,
        expiresAt: {
          gt: new Date(),
        },
        attempts: { lt: 8 },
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

    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          sessionVersion: { increment: 1 },
        },
      }),
      prisma.emailVerification.update({
        where: { id: verification.id },
        data: { verified: true, attempts: { increment: 1 } },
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

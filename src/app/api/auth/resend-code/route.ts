import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import {
  sendEmail,
  generateVerificationCode,
  getVerificationEmailTemplate,
} from "@/lib/email";

const resendSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Walidacja
    const validatedData = resendSchema.parse(body);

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

    // Sprawdź czy ostatni kod nie został wysłany zbyt niedawno (rate limiting)
    const recentVerification = await prisma.emailVerification.findFirst({
      where: {
        email: validatedData.email,
        createdAt: {
          gt: new Date(Date.now() - 60 * 1000), // 1 minuta
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (recentVerification) {
      return NextResponse.json(
        { error: "Kod został niedawno wysłany. Spróbuj ponownie za chwilę." },
        { status: 429 },
      );
    }

    // Generuj nowy kod weryfikacyjny
    const verificationCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minut

    // Zapisz kod weryfikacyjny w bazie
    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        email: validatedData.email,
        code: verificationCode,
        expiresAt,
      },
    });

    // Wyślij email z kodem
    await sendEmail({
      to: validatedData.email,
      subject: "Nowy kod weryfikacyjny - Apollon Parties",
      html: getVerificationEmailTemplate(
        user.name || "Użytkowniku",
        verificationCode,
      ),
    });

    return NextResponse.json(
      {
        message: "Nowy kod weryfikacyjny został wysłany na Twój email",
        success: true,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Resend verification error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "Błąd walidacji danych" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Wystąpił błąd podczas wysyłania kodu" },
      { status: 500 },
    );
  }
}

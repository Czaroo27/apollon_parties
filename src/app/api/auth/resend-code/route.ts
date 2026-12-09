import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import {
  sendEmail,
  getVerificationEmailTemplate,
} from "@/lib/email";
import {
  generateVerificationCode,
  hashVerificationCode,
  normalizeEmail,
} from "@/lib/security/verification-code";
import { enforceRateLimit } from "@/lib/security/rate-limit";

const resendSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validatedData = resendSchema.parse(body);
    const email = normalizeEmail(validatedData.email);

    const rate = await enforceRateLimit({
      key: `resend-code:${email}`,
      limit: 6,
      windowMs: 15 * 60 * 1000,
      blockMs: 30 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Kod został niedawno wysłany. Spróbuj ponownie za chwilę." },
        { status: 429 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.isVerified) {
      return NextResponse.json(
        { message: "Jeśli konto istnieje i nie jest zweryfikowane, kod został wysłany." },
        { status: 200 },
      );
    }

    const recentVerification = await prisma.emailVerification.findFirst({
      where: {
        email,
        purpose: "EMAIL_VERIFICATION",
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

    const verificationCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minut
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minut

    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        email,
        codeHash,
        expiresAt,
      },
    });
    });

    await sendEmail({
      to: email,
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

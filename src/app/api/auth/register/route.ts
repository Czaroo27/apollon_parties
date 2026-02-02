import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  sendEmail,
  generateVerificationCode,
  getVerificationEmailTemplate,
} from "@/lib/email";

const registerSchema = z.object({
  name: z.string().min(2, "Imię musi mieć minimum 2 znaki"),
  email: z.string().email("Nieprawidłowy adres email"),
  phone: z.string().optional(),
  password: z.string().min(6, "Hasło musi mieć minimum 6 znaków"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Walidacja
    const validatedData = registerSchema.parse(body);

    // Sprawdź czy email już istnieje
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email jest już zarejestrowany" },
        { status: 400 },
      );
    }

    // Hash hasła
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Utwórz użytkownika (niezweryfikowanego)
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        password: hashedPassword,
        isVerified: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Generuj kod weryfikacyjny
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
    try {
      await sendEmail({
        to: validatedData.email,
        subject: "Potwierdź swój adres email - Apollon Parties",
        html: getVerificationEmailTemplate(
          validatedData.name,
          verificationCode,
        ),
      });
    } catch (emailError) {
      console.error("Error sending verification email:", emailError);
      // Usuń użytkownika jeśli email nie mógł być wysłany
      await prisma.user.delete({ where: { id: user.id } });
      return NextResponse.json(
        { error: "Nie udało się wysłać email weryfikacyjnego" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        message:
          "Konto zostało utworzone. Sprawdź swoją skrzynkę email i wprowadź kod weryfikacyjny.",
        user,
        requiresVerification: true,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "Błąd walidacji danych" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Wystąpił błąd podczas rejestracji" },
      { status: 500 },
    );
  }
}

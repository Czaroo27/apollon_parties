import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { sendEmail, getVerificationEmailTemplate } from "@/lib/email";
import { isStrongPassword } from "@/lib/auth/password-policy";
import {
  generateVerificationCode,
  hashVerificationCode,
  normalizeEmail,
  normalizeEmailForUniqueness,
} from "@/lib/security/verification-code";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { getRequestMeta } from "@/lib/security/request-context";
import { writeAuditLog } from "@/lib/security/audit-log";

const registerSchema = z.object({
  name: z.string().min(2, "Imię musi mieć minimum 2 znaki"),
  email: z.string().email("Nieprawidłowy adres email"),
  phone: z.string().optional(),
  password: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const meta = getRequestMeta(request);

    const validatedData = registerSchema.parse(body);
    if (!isStrongPassword(validatedData.password)) {
      return NextResponse.json(
        {
          error:
            "Hasło musi mieć min. 10 znaków, wielką i małą literę, cyfrę oraz znak specjalny",
        },
        { status: 400 },
      );
    }

    const email = normalizeEmail(validatedData.email);
    const rateLimitByIp = await enforceRateLimit({
      key: `register:ip:${meta.ipAddress ?? "unknown"}`,
      limit: 20,
      windowMs: 60 * 60 * 1000,
      blockMs: 2 * 60 * 60 * 1000,
    });

    if (!rateLimitByIp.allowed) {
      return NextResponse.json(
        { error: "Zbyt wiele prób. Spróbuj ponownie później." },
        { status: 429 },
      );
    }

    const rateLimitByEmail = await enforceRateLimit({
      key: `register:email:${email}`,
      limit: 5,
      windowMs: 60 * 60 * 1000,
      blockMs: 2 * 60 * 60 * 1000,
    });

    if (!rateLimitByEmail.allowed) {
      return NextResponse.json(
        { error: "Zbyt wiele prób. Spróbuj ponownie później." },
        { status: 429 },
      );
    }

    const fingerprint = normalizeEmailForUniqueness(email);
    const existingUsers = await prisma.user.findMany({
      where: {},
      select: { id: true, email: true },
    });

    const aliasConflict = existingUsers.find(
      (candidate) =>
        normalizeEmailForUniqueness(candidate.email) === fingerprint &&
        normalizeEmail(candidate.email) !== email,
    );

    if (aliasConflict) {
      await writeAuditLog({
        resourceType: "user",
        resourceId: null,
        operationType: "REGISTER_ALIAS_CONFLICT",
        newValues: { email },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        endpoint: meta.endpoint,
        method: meta.method,
        requestId: meta.requestId,
        result: "DENIED",
        errorMessage: "Potential gmail alias collision",
      });

      return NextResponse.json(
        { error: "Adres email wymaga ręcznej weryfikacji przez support." },
        { status: 409 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email jest już zarejestrowany" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email,
        phone: validatedData.phone,
        password: hashedPassword,
        isVerified: false,
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    const verificationCode = generateVerificationCode();
    const verificationCodeHash = hashVerificationCode(verificationCode);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minut

    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        email,
        codeHash: verificationCodeHash,
        purpose: "EMAIL_VERIFICATION",
        expiresAt,
      },
    });

    try {
      await sendEmail({
        to: email,
        subject: "Potwierdź swój adres email - Apollon Parties",
        html: getVerificationEmailTemplate(
          validatedData.name,
          verificationCode,
        ),
      });
    } catch (emailError) {
      console.error("Error sending verification email:", emailError);
      await prisma.user.delete({ where: { id: user.id } });
      return NextResponse.json(
        { error: "Nie udało się wysłać email weryfikacyjnego" },
        { status: 500 },
      );
    }

    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: "USER",
      targetUserId: user.id,
      resourceType: "user",
      resourceId: user.id,
      operationType: "REGISTER",
      newValues: { email: user.email },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      endpoint: meta.endpoint,
      method: meta.method,
      requestId: meta.requestId,
      result: "SUCCESS",
    });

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

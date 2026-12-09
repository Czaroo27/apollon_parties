import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import {
  hashVerificationCode,
  normalizeEmail,
} from "@/lib/security/verification-code";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { getRequestMeta } from "@/lib/security/request-context";
import { writeAuditLog } from "@/lib/security/audit-log";

const verifySchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  code: z.string().length(6, "Kod musi mieć 6 cyfr"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const meta = getRequestMeta(request);

    const validatedData = verifySchema.parse(body);
    const email = normalizeEmail(validatedData.email);
    const rate = await enforceRateLimit({
      key: `verify-email:${email}:${meta.ipAddress ?? "unknown"}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
      blockMs: 30 * 60 * 1000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Zbyt wiele prób. Spróbuj ponownie później." },
        { status: 429 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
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

    const codeHash = hashVerificationCode(validatedData.code);
    const verification = await prisma.emailVerification.findFirst({
      where: {
        email,
        codeHash,
        purpose: "EMAIL_VERIFICATION",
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
      await prisma.emailVerification.updateMany({
        where: {
          email,
          purpose: "EMAIL_VERIFICATION",
          verified: false,
          expiresAt: { gt: new Date() },
        },
        data: { attempts: { increment: 1 } },
      });

      return NextResponse.json(
        { error: "Nieprawidłowy lub wygasły kod weryfikacyjny" },
        { status: 400 },
      );
    }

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
        data: { verified: true, attempts: { increment: 1 } },
      }),
    ]);

    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      targetUserId: user.id,
      resourceType: "user",
      resourceId: user.id,
      operationType: "EMAIL_VERIFY",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      endpoint: meta.endpoint,
      method: meta.method,
      requestId: meta.requestId,
      result: "SUCCESS",
    });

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

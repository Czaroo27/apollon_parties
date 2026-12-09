import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { normalizeEmail } from "@/lib/security/verification-code";

const checkSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validatedData = checkSchema.parse(body);
    const email = normalizeEmail(validatedData.email);

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        isVerified: true,
      },
    });

    return NextResponse.json(
      {
        requiresVerification: !user?.isVerified,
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

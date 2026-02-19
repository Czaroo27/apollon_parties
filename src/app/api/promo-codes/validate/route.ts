import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { code, amount } = await req.json();

    if (!code || !amount) {
      return NextResponse.json(
        { error: "Missing code or amount" },
        { status: 400 }
      );
    }

    // Znajdź kod promocyjny
    const promoCode = await prisma.promoCode.findUnique({
      where: { code: code.toUpperCase().trim() },
      include: {
        usages: {
          where: { userId: user.id },
        },
      },
    });

    if (!promoCode) {
      return NextResponse.json(
        { error: "Nieprawidłowy kod promocyjny" },
        { status: 404 }
      );
    }

    // Sprawdź czy kod jest aktywny
    if (!promoCode.isActive) {
      return NextResponse.json(
        { error: "Ten kod jest nieaktywny" },
        { status: 400 }
      );
    }

    // Sprawdź czy nie wygasł
    if (promoCode.expiresAt && new Date(promoCode.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "Ten kod wygasł" },
        { status: 400 }
      );
    }

    // Sprawdź czy użytkownik już użył tego kodu
    if (promoCode.usages.length > 0) {
      return NextResponse.json(
        { error: "Już wykorzystałeś ten kod" },
        { status: 400 }
      );
    }

    // Sprawdź czy nie przekroczono limitu użyć
    if (promoCode.maxUses !== null && promoCode.usedCount >= promoCode.maxUses) {
      return NextResponse.json(
        { error: "Ten kod został już w pełni wykorzystany" },
        { status: 400 }
      );
    }

    // Oblicz zniżkę
    let discountAmount = 0;
    if (promoCode.discountType === "PERCENTAGE") {
      discountAmount = (Number(amount) * Number(promoCode.discountValue)) / 100;
    } else {
      discountAmount = Number(promoCode.discountValue);
    }

    // Upewnij się że zniżka nie jest większa niż kwota
    discountAmount = Math.min(discountAmount, Number(amount));

    return NextResponse.json({
      valid: true,
      promoCodeId: promoCode.id,
      discountType: promoCode.discountType,
      discountValue: Number(promoCode.discountValue),
      discountAmount: Math.round(discountAmount * 100) / 100,
      finalAmount: Math.max(0, Number(amount) - discountAmount),
    });
  } catch (error) {
    console.error("Error validating promo code:", error);
    return NextResponse.json(
      { error: "Failed to validate promo code" },
      { status: 500 }
    );
  }
}

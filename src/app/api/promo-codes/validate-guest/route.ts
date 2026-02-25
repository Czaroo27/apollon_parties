import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { code, amount, email } = await req.json();

    if (!code || amount === undefined || !email?.trim()) {
      return NextResponse.json(
        { error: "Podaj kod, kwotę i email" },
        { status: 400 }
      );
    }

    const promoCode = await prisma.promoCode.findUnique({
      where: { code: code.toUpperCase().trim() },
      include: {
        usages: true,
      },
    });

    if (!promoCode) {
      return NextResponse.json(
        { error: "Nieprawidłowy kod promocyjny" },
        { status: 404 }
      );
    }

    if (!promoCode.isActive) {
      return NextResponse.json(
        { error: "Ten kod jest nieaktywny" },
        { status: 400 }
      );
    }

    if (promoCode.expiresAt && new Date(promoCode.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "Ten kod wygasł" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { id: true },
    });

    if (user) {
      const userUsage = promoCode.usages.filter((u) => u.userId === user.id);
      if (userUsage.length > 0) {
        return NextResponse.json(
          { error: "Już wykorzystałeś ten kod" },
          { status: 400 }
        );
      }
    }

    if (promoCode.maxUses !== null && promoCode.usedCount >= promoCode.maxUses) {
      return NextResponse.json(
        { error: "Ten kod został już w pełni wykorzystany" },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (promoCode.discountType === "PERCENTAGE") {
      discountAmount = (Number(amount) * Number(promoCode.discountValue)) / 100;
    } else {
      discountAmount = Number(promoCode.discountValue);
    }
    discountAmount = Math.min(discountAmount, Number(amount));
    discountAmount = Math.round(discountAmount * 100) / 100;

    return NextResponse.json({
      valid: true,
      promoCodeId: promoCode.id,
      discountType: promoCode.discountType,
      discountValue: Number(promoCode.discountValue),
      discountAmount,
      finalAmount: Math.max(0, Number(amount) - discountAmount),
    });
  } catch (error) {
    console.error("Guest promo validation error:", error);
    return NextResponse.json(
      { error: "Błąd walidacji kodu" },
      { status: 500 }
    );
  }
}

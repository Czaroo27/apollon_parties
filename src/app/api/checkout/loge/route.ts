import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { randomBytes } from "crypto";
import { generateTicketPDF, getTicketFileName } from "@/lib/pdf-generator";
import { sendEmail, getTicketPurchaseEmailTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      eventId,
      logeType,
      alcoholList,
      totalAlcoholPrice,
      securityIncluded,
      attendees,
      comment,
      promoCodeId,
      discountAmount,
    } = body;

    // Walidacja
    if (
      !eventId ||
      !logeType ||
      !alcoholList ||
      !Array.isArray(alcoholList) ||
      alcoholList.length === 0
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Walidacja kodu promocyjnego (jeśli podany)
    let promoCodeData = null;
    if (promoCodeId && discountAmount) {
      const promoCode = await prisma.promoCode.findUnique({
        where: { id: promoCodeId },
        include: {
          usages: {
            where: { userId: user.id },
          },
        },
      });

      if (!promoCode || !promoCode.isActive) {
        return NextResponse.json(
          { error: "Nieprawidłowy kod promocyjny" },
          { status: 400 },
        );
      }

      if (promoCode.expiresAt && new Date(promoCode.expiresAt) < new Date()) {
        return NextResponse.json(
          { error: "Kod promocyjny wygasł" },
          { status: 400 },
        );
      }

      if (promoCode.usages.length > 0) {
        return NextResponse.json(
          { error: "Już wykorzystałeś ten kod" },
          { status: 400 },
        );
      }

      if (
        promoCode.maxUses !== null &&
        promoCode.usedCount >= promoCode.maxUses
      ) {
        return NextResponse.json(
          { error: "Kod został już w pełni wykorzystany" },
          { status: 400 },
        );
      }

      promoCodeData = {
        id: promoCode.id,
        code: promoCode.code,
        discountAmount: discountAmount,
      };
    }

    // Walidacja attendees
    if (!attendees || !Array.isArray(attendees) || attendees.length === 0) {
      return NextResponse.json(
        { error: "Attendees data required" },
        { status: 400 },
      );
    }

    // Sprawdź czy wszystkie attendees mają imię i nazwisko
    for (const attendee of attendees) {
      if (!attendee.firstName?.trim() || !attendee.lastName?.trim()) {
        return NextResponse.json(
          { error: "First name and last name required for all attendees" },
          { status: 400 },
        );
      }
    }

    // Znajdź event
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        title: true,
        salesEnabled: true,
        goldLogesAvailable: true,
        diamondLogesAvailable: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Sprawdź czy sprzedaż jest włączona
    if (!event.salesEnabled) {
      return NextResponse.json(
        { error: "Loge sales are currently disabled for this event" },
        { status: 403 },
      );
    }

    // Sprawdź dostępność
    if (logeType === "GOLD" && event.goldLogesAvailable <= 0) {
      return NextResponse.json(
        { error: "Gold loges sold out" },
        { status: 400 },
      );
    }

    if (logeType === "DIAMOND" && event.diamondLogesAvailable <= 0) {
      return NextResponse.json(
        { error: "Diamond loges sold out" },
        { status: 400 },
      );
    }

    // Oblicz całkowitą cenę
    const logePrice = logeType === "GOLD" ? 1000 : 2000;
    const alcoholPrice = Number(totalAlcoholPrice || 0);
    const securityPrice = securityIncluded ? 800 : 0;
    let totalPrice = logePrice + alcoholPrice + securityPrice;

    // Zastosuj zniżkę jeśli jest kod promocyjny
    if (promoCodeData) {
      totalPrice = Math.max(0, totalPrice - promoCodeData.discountAmount);
    }

    // Stripe metadata ma limit 500 znaków na wartość – zapisujemy pełne dane w DB
    const pending = await prisma.logePendingCheckout.create({
      data: {
        userId: user.id,
        eventId: eventId,
        logeType: logeType,
        alcoholList: JSON.stringify(alcoholList),
        totalAlcoholPrice: alcoholPrice,
        securityIncluded: !!securityIncluded,
        securityPrice: securityPrice,
        totalPrice: totalPrice,
        attendees: JSON.stringify(attendees),
        comment: comment?.trim() || null,
        promoCodeId: promoCodeData?.id || null,
        promoCodeCode: promoCodeData?.code || null,
        discountAmount: promoCodeData?.discountAmount ?? 0,
      },
    });

    // Utwórz sesję płatności Stripe – metadata zawiera tylko krótki pendingId
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "blik"],
      line_items: [
        {
          price_data: {
            currency: "pln",
            product_data: {
              name: `${event.title} - Loża VIP ${logeType}`,
              description: promoCodeData
                ? `Loża ${logeType} + alkohole${securityIncluded ? " + Ochrona VIP" : ""} (kod: ${promoCodeData.code}, zniżka: -${promoCodeData.discountAmount} PLN)`
                : `Loża ${logeType} + alkohole${securityIncluded ? " + Ochrona VIP" : ""}`,
            },
            unit_amount: totalPrice * 100, // w groszach
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/dashboard/tickets?success=true&type=loge&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/dashboard/vip?canceled=true`,
      customer_email: user.email,
      metadata: {
        type: "loge",
        pendingId: pending.id,
      },
    });

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (error) {
    console.error("Error creating loge checkout session:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 },
    );
  }
}

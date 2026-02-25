import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    if (!data.eventId || !data.email?.trim() || !data.firstName?.trim() || !data.lastName?.trim()) {
      return NextResponse.json(
        { error: "Wypełnij email, imię i nazwisko" },
        { status: 400 }
      );
    }

    const { eventId, email, firstName, lastName, promoCodeId, discountAmount } = data;
    const attendees = [{ firstName: firstName.trim(), lastName: lastName.trim() }];

    // Sprawdź czy event istnieje
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        title: true,
        price: true,
        capacity: true,
        salesEnabled: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Wydarzenie nie istnieje" }, { status: 404 });
    }

    if (!event.salesEnabled) {
      return NextResponse.json(
        { error: "Sprzedaż biletów jest wyłączona" },
        { status: 403 }
      );
    }

    const soldTickets = await prisma.ticket.count({
      where: { eventId },
    });

    if (soldTickets + 1 > event.capacity) {
      return NextResponse.json(
        { error: "Brak dostępnych biletów" },
        { status: 400 }
      );
    }

    // Znajdź lub utwórz użytkownika (gość)
    let user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { id: true, email: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: email.trim().toLowerCase(),
          name: `${firstName.trim()} ${lastName.trim()}`,
          password: randomBytes(32).toString("hex"),
        },
        select: { id: true, email: true },
      });
    }

    let baseAmount = Number(event.price);
    let finalAmount = baseAmount;
    let promoCodeData: { id: string; code: string; discountAmount: number } | null = null;

    if (promoCodeId && discountAmount != null && discountAmount > 0) {
      const promoCode = await prisma.promoCode.findUnique({
        where: { id: promoCodeId },
        include: { usages: { where: { userId: user.id } } },
      });
      if (promoCode?.isActive && promoCode.usages.length === 0) {
        const discount = Math.min(Number(discountAmount), baseAmount);
        finalAmount = Math.max(0, baseAmount - discount);
        promoCodeData = {
          id: promoCode.id,
          code: promoCode.code,
          discountAmount: discount,
        };
      }
    }

    const amountInGrosze = Math.round(finalAmount * 100);
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "blik"],
      line_items: [
        {
          price_data: {
            currency: "pln",
            product_data: {
              name: `${event.title} - Bilet (gość)`,
              description: promoCodeData
                ? `1x Bilet (kod: ${promoCodeData.code}, zniżka: -${promoCodeData.discountAmount} PLN)`
                : `1x Bilet na: ${event.title}`,
            },
            unit_amount: amountInGrosze,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/events/buy/${eventId}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/events/buy/${eventId}`,
      customer_email: user.email,
      metadata: {
        userId: user.id,
        eventId,
        quantity: "1",
        attendees: JSON.stringify(attendees),
        isGuest: "true",
        promoCodeId: promoCodeData?.id || "",
        promoCodeCode: promoCodeData?.code || "",
        discountAmount: promoCodeData?.discountAmount.toString() || "0",
      },
    });

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (error) {
    console.error("Guest checkout error:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas tworzenia sesji płatności" },
      { status: 500 }
    );
  }
}

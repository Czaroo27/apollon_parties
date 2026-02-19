import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import Stripe from "stripe";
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

    const data = await req.json();

    console.log("🎫 Creating tickets for:", user.email);
    console.log("📝 Attendees:", data.attendees);

    // Walidacja
    if (!data.eventId || !data.quantity || data.quantity < 1) {
      return NextResponse.json(
        { error: "Invalid request data" },
        { status: 400 },
      );
    }

    // Walidacja kodu promocyjnego (jeśli podany)
    let promoCodeData = null;
    if (data.promoCodeId && data.discountAmount) {
      const promoCode = await prisma.promoCode.findUnique({
        where: { id: data.promoCodeId },
        include: {
          usages: {
            where: { userId: user.id },
          },
        },
      });

      if (!promoCode || !promoCode.isActive) {
        return NextResponse.json(
          { error: "Nieprawidłowy kod promocyjny" },
          { status: 400 }
        );
      }

      if (promoCode.expiresAt && new Date(promoCode.expiresAt) < new Date()) {
        return NextResponse.json(
          { error: "Kod promocyjny wygasł" },
          { status: 400 }
        );
      }

      if (promoCode.usages.length > 0) {
        return NextResponse.json(
          { error: "Już wykorzystałeś ten kod" },
          { status: 400 }
        );
      }

      if (promoCode.maxUses !== null && promoCode.usedCount >= promoCode.maxUses) {
        return NextResponse.json(
          { error: "Kod został już w pełni wykorzystany" },
          { status: 400 }
        );
      }

      promoCodeData = {
        id: promoCode.id,
        code: promoCode.code,
        discountAmount: data.discountAmount,
      };
    }

    // Walidacja attendees
    if (
      !data.attendees ||
      !Array.isArray(data.attendees) ||
      data.attendees.length !== data.quantity
    ) {
      return NextResponse.json(
        { error: "Attendees data required for all tickets" },
        { status: 400 },
      );
    }

    // Sprawdź czy wszystkie attendees mają imię i nazwisko
    for (const attendee of data.attendees) {
      if (!attendee.firstName?.trim() || !attendee.lastName?.trim()) {
        return NextResponse.json(
          { error: "First name and last name required for all attendees" },
          { status: 400 },
        );
      }
    }

    // Sprawdź czy event istnieje
    const event = await prisma.event.findUnique({
      where: { id: data.eventId },
      select: {
        id: true,
        title: true,
        price: true,
        capacity: true,
        salesEnabled: true,
        image: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Sprawdź czy sprzedaż jest włączona
    if (!event.salesEnabled) {
      return NextResponse.json(
        { error: "Ticket sales are currently disabled for this event" },
        { status: 403 },
      );
    }

    // Sprawdź dostępność miejsc
    const soldTickets = await prisma.ticket.count({
      where: { eventId: data.eventId },
    });

    if (soldTickets + data.quantity > event.capacity) {
      return NextResponse.json(
        { error: "Not enough tickets available" },
        { status: 400 },
      );
    }

    // Konwertuj Decimal na number dla Stripe
    let baseAmount = Number(event.price) * data.quantity;
    let finalAmount = baseAmount;

    // Zastosuj zniżkę jeśli jest kod promocyjny
    if (promoCodeData) {
      finalAmount = Math.max(0, baseAmount - promoCodeData.discountAmount);
    }

    const unitAmount = Math.round((finalAmount / data.quantity) * 100); // w groszach na bilet

    // Utwórz sesję płatności Stripe
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "blik"],
      line_items: [
        {
          price_data: {
            currency: "pln",
            product_data: {
              name: `${event.title} - Bilet`,
              description: promoCodeData 
                ? `${data.quantity}x Bilet (kod: ${promoCodeData.code}, zniżka: -${promoCodeData.discountAmount} PLN)`
                : `${data.quantity}x Bilet na event: ${event.title}`,
            },
            unit_amount: unitAmount,
          },
          quantity: data.quantity,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/dashboard/tickets?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/events?canceled=true`,
      customer_email: user.email,
      metadata: {
        userId: user.id,
        eventId: data.eventId,
        quantity: data.quantity.toString(),
        attendees: JSON.stringify(data.attendees),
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
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 },
    );
  }
}

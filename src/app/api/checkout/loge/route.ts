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
    const { eventId, logeType, alcoholType, alcoholPrice, bottleQuantity, securityIncluded, attendees, comment } =
      body;

    // Walidacja
    if (!eventId || !logeType || !alcoholType || !alcoholPrice || !bottleQuantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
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
    const logePrice = logeType === "GOLD" ? 700 : 1400;
    const totalAlcoholPrice = Number(alcoholPrice) * Number(bottleQuantity);
    const securityPrice = securityIncluded ? 800 : 0;
    const totalPrice = logePrice + totalAlcoholPrice + securityPrice;

    // Utwórz sesję płatności Stripe
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "blik"],
      line_items: [
        {
          price_data: {
            currency: "pln",
            product_data: {
              name: `${event.title} - Loża VIP ${logeType}`,
              description: `Loża ${logeType} + ${bottleQuantity}x ${alcoholType}${securityIncluded ? " + Ochrona VIP" : ""}`,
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
        userId: user.id,
        eventId: eventId,
        logeType: logeType,
        alcoholType: alcoholType,
        alcoholPrice: alcoholPrice.toString(),
        bottleQuantity: bottleQuantity.toString(),
        totalAlcoholPrice: totalAlcoholPrice.toString(),
        securityIncluded: securityIncluded ? "true" : "false",
        securityPrice: securityPrice.toString(),
        totalPrice: totalPrice.toString(),
        attendees: JSON.stringify(attendees),
        comment: comment?.trim() || "",
        type: "loge",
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

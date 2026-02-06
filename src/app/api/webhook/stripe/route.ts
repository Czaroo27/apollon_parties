import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import Stripe from "stripe";
import { generateTicketPDF, getTicketFileName } from "@/lib/pdf-generator";
import { sendEmail, getTicketPurchaseEmailTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  console.log("🔔 Webhook received!");
  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");

  console.log("📝 Signature present:", !!signature);
  console.log(
    "📝 Webhook secret configured:",
    !!process.env.STRIPE_WEBHOOK_SECRET,
  );

  if (!signature) {
    console.error("❌ Missing stripe-signature header");
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  // ONLY FOR LOCAL DEVELOPMENT - Skip verification if using placeholder
  const isDevelopment =
    process.env.STRIPE_WEBHOOK_SECRET === "whsec_local_development";

  if (isDevelopment) {
    console.log(
      "⚠️ DEVELOPMENT MODE - Skipping webhook verification (INSECURE!)",
    );
    try {
      event = JSON.parse(body);
      console.log("✅ Parsed event directly, type:", event.type);
    } catch (err) {
      console.error("❌ Failed to parse webhook body:", err);
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
  } else {
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );
      console.log("✅ Webhook verified successfully, event type:", event.type);
    } catch (err) {
      console.error("❌ Webhook signature verification failed:", err);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
  }

  // Obsługa płatności zakończonej sukcesem
  if (event.type === "checkout.session.completed") {
    console.log("💳 Processing checkout.session.completed");
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const metadata = session.metadata!;

      // Sprawdź czy już przetworzyliśmy tę płatność
      let existingTickets = [];
      let existingLogeBookings = [];
      
      try {
        existingTickets = await prisma.ticket.findMany({
          where: { stripeSessionId: session.id },
        });

        existingLogeBookings = await prisma.logeBooking.findMany({
          where: { stripeSessionId: session.id },
        });
      } catch (error) {
        // Jeśli kolumna stripeSessionId nie istnieje jeszcze, pomiń sprawdzenie duplikatów
        console.log("⚠️ stripeSessionId column not found, skipping duplicate check");
      }

      if (existingTickets.length > 0 || existingLogeBookings.length > 0) {
        console.log(`⚠️ Payment ${session.id} already processed, skipping duplicate`);
        return NextResponse.json({ received: true, status: "already_processed" });
      }

      if (metadata.type === "loge") {
        // Rezerwacja loży VIP
        const attendees = JSON.parse(metadata.attendees);
        const qrCode = randomBytes(16).toString("hex");
        const stripeSessionId = session.id;

        // Pobierz dane eventu i użytkownika
        const event = await prisma.event.findUnique({
          where: { id: metadata.eventId },
          select: {
            title: true,
            date: true,
            location: true,
            price: true,
          },
        });

        const user = await prisma.user.findUnique({
          where: { id: metadata.userId },
          select: { email: true },
        });

        if (!event || !user) {
          throw new Error("Event or user not found");
        }

        // Utwórz rezerwację loży
        await prisma.logeBooking.create({
          data: {
            userId: metadata.userId,
            eventId: metadata.eventId,
            logeType: metadata.logeType as "GOLD" | "DIAMOND",
            alcoholType: metadata.alcoholType,
            alcoholPrice: Number(metadata.alcoholPrice),
            totalPrice: Number(metadata.totalPrice),
            qrCode: qrCode,
            attendees: JSON.stringify(attendees),
            comment: metadata.comment || undefined,
            ...(stripeSessionId && { stripeSessionId: session.id }),
          } as any,
        });

        // Dodaj 15 punktów VIP za loże
        await prisma.user.update({
          where: { id: metadata.userId },
          data: { vipPoints: { increment: 15 } },
        });

        // Utwórz bilet VIP
        const ticketQrCode = randomBytes(16).toString("hex");
        const vipTicket = await prisma.ticket.create({
          data: {
            userId: metadata.userId,
            eventId: metadata.eventId,
            logeType: metadata.logeType as "GOLD" | "DIAMOND",
            qrCode: ticketQrCode,
            status: "ACTIVE",
            attendeeFirstName: attendees[0].firstName,
            attendeeLastName: attendees[0].lastName,
            ...(stripeSessionId && { stripeSessionId: session.id }),
          },
        });

        // Zmniejsz dostępność lóż
        if (metadata.logeType === "GOLD") {
          await prisma.event.update({
            where: { id: metadata.eventId },
            data: { goldLogesAvailable: { decrement: 1 } },
          });
        } else {
          await prisma.event.update({
            where: { id: metadata.eventId },
            data: { diamondLogesAvailable: { decrement: 1 } },
          });
        }

        console.log(
          `✅ Created loge booking ${metadata.logeType} for event ${metadata.eventId} (Payment ID: ${session.payment_intent})`,
        );

        // Generuj PDF dla biletu VIP
        const pdfBuffer = await generateTicketPDF({
          id: vipTicket.id,
          qrCode: vipTicket.qrCode,
          eventTitle: event.title,
          eventDate: event.date,
          eventLocation: event.location,
          eventPrice: metadata.totalPrice.toString(),
          attendeeFirstName: attendees[0].firstName,
          attendeeLastName: attendees[0].lastName,
          logeType: metadata.logeType as "GOLD" | "DIAMOND",
        });

        const filename = getTicketFileName(
          event.title,
          attendees[0].firstName,
          attendees[0].lastName,
        );

        // Wyślij email z biletem VIP
        const emailHtml = getTicketPurchaseEmailTemplate(
          event.title,
          1,
          metadata.totalPrice,
          event.date,
          event.location,
        );

        await sendEmail({
          to: user.email!,
          subject: `Rezerwacja loży ${metadata.logeType} - ${event.title}`,
          html: emailHtml,
          attachments: [
            {
              filename,
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ],
        });

        console.log(`📧 Sent VIP loge confirmation email to ${user.email}`);
      } else {
        // Zakup biletów standardowych
        const { userId, eventId, quantity, attendees } = metadata;
        const parsedAttendees = JSON.parse(attendees);

        // Pobierz dane eventu i użytkownika
        const event = await prisma.event.findUnique({
          where: { id: eventId },
          select: {
            title: true,
            date: true,
            location: true,
            price: true,
          },
        });

        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        if (!event || !user) {
          throw new Error("Event or user not found");
        }

        // Utwórz bilety z grupowaniem
        const purchaseId = randomBytes(8).toString("hex");
        const stripeSessionId = session.id;
        const tickets = [];

        for (let i = 0; i < parseInt(quantity); i++) {
          const qrCode = randomBytes(16).toString("hex");
          const attendee = parsedAttendees[i];

          const ticket = await prisma.ticket.create({
            data: {
              userId: userId,
              eventId: eventId,
              qrCode: qrCode,
              status: "ACTIVE",
              attendeeFirstName: attendee.firstName.trim(),
              attendeeLastName: attendee.lastName.trim(),
              purchaseId: purchaseId,
              ...(stripeSessionId && { stripeSessionId }), // Dodaj tylko jeśli kolumna istnieje
            },
          });

          tickets.push(ticket);
        }

        console.log(
          `✅ Created ${tickets.length} tickets for event ${eventId} (Payment ID: ${session.payment_intent})`,
        );

        // Dodaj 5 punktów VIP za każdy bilet
        await prisma.user.update({
          where: { id: userId },
          data: { vipPoints: { increment: 5 * tickets.length } },
        });

        // Generuj PDFy dla każdego biletu
        const pdfAttachments = [];
        for (const ticket of tickets) {
          const pdfBuffer = await generateTicketPDF({
            id: ticket.id,
            qrCode: ticket.qrCode,
            eventTitle: event.title,
            eventDate: event.date,
            eventLocation: event.location,
            eventPrice: event.price.toString(),
            attendeeFirstName: ticket.attendeeFirstName || undefined,
            attendeeLastName: ticket.attendeeLastName || undefined,
            logeType: ticket.logeType || null,
          });

          const filename = getTicketFileName(
            event.title,
            ticket.attendeeFirstName || "Bilet",
            ticket.attendeeLastName || `${tickets.indexOf(ticket) + 1}`,
          );

          pdfAttachments.push({
            filename,
            content: pdfBuffer,
            contentType: "application/pdf",
          });
        }

        // Wyślij email z biletami
        const totalPrice = (Number(event.price) * tickets.length).toFixed(2);
        const emailHtml = getTicketPurchaseEmailTemplate(
          event.title,
          tickets.length,
          totalPrice,
          event.date,
          event.location,
        );

        await sendEmail({
          to: user.email!,
          subject: `Twoje bilety na ${event.title} - Apollon Parties`,
          html: emailHtml,
          attachments: pdfAttachments,
        });

        console.log(
          `📧 Sent confirmation email with ${pdfAttachments.length} tickets to ${user.email}`,
        );
      }
    } catch (error) {
      console.error("Error creating tickets/booking from webhook:", error);
      return NextResponse.json(
        { error: "Failed to create tickets/booking" },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ received: true });
}

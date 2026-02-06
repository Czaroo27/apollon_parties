import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import Stripe from "stripe";
import { generateTicketPDF, getTicketFileName } from "@/lib/pdf-generator";
import { sendEmail, getTicketPurchaseEmailTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  console.log("=".repeat(60));
  console.log("🔔 WEBHOOK RECEIVED at", new Date().toISOString());
  console.log("=".repeat(60));
  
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

  console.log("📦 Event type:", event.type);
  
  // Obsługa płatności zakończonej sukcesem
  if (event.type === "checkout.session.completed") {
    console.log("💳 Processing checkout.session.completed");
    const session = event.data.object as Stripe.Checkout.Session;
    console.log("💳 Session ID:", session.id);
    console.log("💳 Payment Intent:", session.payment_intent);
    console.log("💳 Metadata:", JSON.stringify(session.metadata, null, 2));

    try {
      const metadata = session.metadata;
      
      if (!metadata) {
        console.error("❌ No metadata in session!");
        throw new Error("Missing metadata in checkout session");
      }
      
      console.log("📦 Session metadata:", JSON.stringify(metadata, null, 2));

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
        console.log("🏆 Creating VIP loge booking...");
        console.log("🏆 Loge type:", metadata.logeType);
        console.log("🏆 Raw attendees string:", metadata.attendees);
        
        let attendees;
        try {
          attendees = JSON.parse(metadata.attendees);
          console.log("✅ Attendees parsed:", JSON.stringify(attendees));
        } catch (parseError) {
          console.error("❌ Failed to parse attendees JSON for loge:");
          console.error(parseError);
          throw new Error("Invalid attendees data for loge");
        }
        
        const qrCode = randomBytes(16).toString("hex");
        const stripeSessionId = session.id;

        // Pobierz dane eventu i użytkownika
        console.log("🔍 Fetching event and user data for loge...");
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
          console.error("❌ Event or user not found for loge!");
          throw new Error("Event or user not found");
        }
        
        console.log("✅ Event and user found for loge");
        console.log("📧 User email:", user.email);

        // Utwórz rezerwację loży
        console.log("🏆 Creating loge booking in database...");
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

        console.log("✅ Loge booking created");

        // Dodaj 15 punktów VIP za loże
        console.log("🌟 Adding VIP points for loge...");
        await prisma.user.update({
          where: { id: metadata.userId },
          data: { vipPoints: { increment: 15 } },
        });
        console.log("✅ Added 15 VIP points");

        // Utwórz bilet VIP
        console.log("🎫 Creating VIP ticket...");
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
        
        console.log("✅ VIP ticket created:", vipTicket.id);

        // Zmniejsz dostępność lóż
        console.log("📉 Decreasing loge availability...");
        if (metadata.logeType === "GOLD") {
          await prisma.event.update({
            where: { id: metadata.eventId },
            data: { goldLogesAvailable: { decrement: 1 } },
          });
          console.log("✅ Decreased GOLD loge availability");
        } else {
          await prisma.event.update({
            where: { id: metadata.eventId },
            data: { diamondLogesAvailable: { decrement: 1 } },
          });
          console.log("✅ Decreased DIAMOND loge availability");
        }

        console.log(
          `✅ Created loge booking ${metadata.logeType} for event ${metadata.eventId} (Payment ID: ${session.payment_intent})`,
        );

        // Wyślij email potwierdzający loże VIP (BEZ załączników PDF)
        try {
          console.log("📧 Preparing VIP loge confirmation email...");
          console.log("📧 To:", user.email);
          console.log("📧 Total price:", metadata.totalPrice, "PLN");
          
          const emailHtml = getTicketPurchaseEmailTemplate(
            `${event.title} - Loża ${metadata.logeType}`,
            1,
            metadata.totalPrice,
            event.date,
            event.location,
          );

          console.log("📧 Sending VIP loge confirmation email...");
          await sendEmail({
            to: user.email!,
            subject: `Zamówienie potwierdzone - Loża ${metadata.logeType} - ${event.title}`,
            html: emailHtml,
          });

          console.log(`✅ Successfully sent VIP loge confirmation email to ${user.email}`);
        } catch (emailError) {
          console.error("❌ Error sending VIP email:", emailError);
          console.log("⚠️ Email failed but loge booking was created successfully");
        }
      } else {
        // Zakup biletów standardowych
        console.log("🎫 Creating standard tickets...");
        const { userId, eventId, quantity, attendees } = metadata;
        console.log("🎫 User ID:", userId);
        console.log("🎫 Event ID:", eventId);
        console.log("🎫 Quantity:", quantity);
        console.log("🎫 Raw attendees string:", attendees);
        
        let parsedAttendees;
        try {
          parsedAttendees = JSON.parse(attendees);
          console.log("✅ Attendees parsed:", JSON.stringify(parsedAttendees));
        } catch (parseError) {
          console.error("❌ Failed to parse attendees JSON:");
          console.error(parseError);
          throw new Error("Invalid attendees data");
        }

        // Pobierz dane eventu i użytkownika
        console.log("🔍 Fetching event and user data...");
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

        if (!event) {
          console.error("❌ Event not found!");
          console.error("Event ID:", eventId);
          throw new Error(`Event not found: ${eventId}`);
        }
        
        if (!user) {
          console.error("❌ User not found!");
          console.error("User ID:", userId);
          throw new Error(`User not found: ${userId}`);
        }
        
        if (!user.email) {
          console.error("❌ User has no email!");
          console.error("User:", user);
          throw new Error("User has no email address");
        }

        console.log("✅ Event and user found");
        console.log("📧 User email:", user.email);
        console.log("🎉 Event title:", event.title);
        console.log("💰 Event price:", event.price);

        // Utwórz bilety z grupowaniem
        const purchaseId = randomBytes(8).toString("hex");
        const stripeSessionId = session.id;
        const tickets = [];
        
        console.log("🎫 Creating tickets with purchase ID:", purchaseId);
        console.log("🎫 Stripe Session ID:", stripeSessionId);

        for (let i = 0; i < parseInt(quantity); i++) {
          try {
            const qrCode = randomBytes(16).toString("hex");
            const attendee = parsedAttendees[i];
            
            console.log(`🎫 Creating ticket ${i + 1}/${quantity}...`);
            console.log(`   Attendee: ${attendee.firstName} ${attendee.lastName}`);

            const ticketData = {
              userId: userId,
              eventId: eventId,
              qrCode: qrCode,
              status: "ACTIVE" as const,
              attendeeFirstName: attendee.firstName?.trim() || "",
              attendeeLastName: attendee.lastName?.trim() || "",
              purchaseId: purchaseId,
              stripeSessionId: stripeSessionId,
            };
            
            console.log("   Ticket data:", JSON.stringify(ticketData, null, 2));

            const ticket = await prisma.ticket.create({
              data: ticketData,
            });

            console.log(`✅ Created ticket ${i + 1}/${quantity} - ID: ${ticket.id}`);
            tickets.push(ticket);
          } catch (ticketError) {
            console.error(`❌ Error creating ticket ${i + 1}/${quantity}:`);
            console.error(ticketError);
            if (ticketError instanceof Error) {
              console.error("Error name:", ticketError.name);
              console.error("Error message:", ticketError.message);
              console.error("Error stack:", ticketError.stack);
            }
            throw new Error(`Failed to create ticket ${i + 1}: ${ticketError instanceof Error ? ticketError.message : 'Unknown error'}`);
          }
        }

        console.log(
          `✅ All ${tickets.length} tickets created for event ${eventId} (Payment ID: ${session.payment_intent})`,
        );

        // Dodaj 5 punktów VIP za każdy bilet
        console.log("🌟 Adding VIP points...");
        await prisma.user.update({
          where: { id: userId },
          data: { vipPoints: { increment: 5 * tickets.length } },
        });
        console.log(`✅ Added ${5 * tickets.length} VIP points`);

        // Wyślij email potwierdzający (BEZ załączników PDF)
        // Użytkownicy mogą pobrać PDF z dashboardu
        try {
          const totalPrice = (Number(event.price) * tickets.length).toFixed(2);
          console.log("📧 Preparing confirmation email...");
          console.log("📧 To:", user.email);
          console.log("📧 Total price:", totalPrice, "PLN");
          
          const emailHtml = getTicketPurchaseEmailTemplate(
            event.title,
            tickets.length,
            totalPrice,
            event.date,
            event.location,
          );

          console.log("📧 Sending confirmation email (without PDF attachments)...");
          await sendEmail({
            to: user.email!,
            subject: `Zamówienie potwierdzone - ${event.title} - Apollon Parties`,
            html: emailHtml,
          });

          console.log(`✅ Successfully sent confirmation email to ${user.email}`);
        } catch (emailError) {
          console.error("❌ Error sending email:");
          console.error(emailError);
          if (emailError instanceof Error) {
            console.error("Email Error message:", emailError.message);
            console.error("Email Error stack:", emailError.stack);
          }
          // Nie rzucaj błędu - bilety są już utworzone
          console.log("⚠️ Email failed but tickets were created successfully");
        }
      }
    } catch (error) {
      console.error("=" .repeat(60));
      console.error("❌ FATAL ERROR creating tickets/booking from webhook");
      console.error("=" .repeat(60));
      console.error("Error object:", error);
      
      if (error instanceof Error) {
        console.error("Error type:", error.constructor.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }
      
      // Log metadata for debugging
      console.error("Session metadata:", JSON.stringify(session.metadata, null, 2));
      console.error("Session ID:", session.id);
      console.error("Payment Intent:", session.payment_intent);
      console.error("=" .repeat(60));
      
      return NextResponse.json(
        { 
          error: "Failed to create tickets/booking",
          details: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 },
      );
    }
  }

  const endTime = Date.now();
  if (event.type === "checkout.session.completed") {
    console.log("✅ WEBHOOK PROCESSED SUCCESSFULLY in", endTime - startTime, "ms");
  } else {
    console.log("ℹ️ Event type", event.type, "not handled (this is normal)");
  }
  console.log("=".repeat(60));
  return NextResponse.json({ received: true });
}

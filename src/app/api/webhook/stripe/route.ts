import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import Stripe from "stripe";
import { sendEmail, getTicketPurchaseEmailTemplate } from "@/lib/email";
import { generateTicketPDF, getTicketFileName } from "@/lib/pdf-generator";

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
      const metadata = session.metadata!;

      if (metadata.type === "loge") {
        // Rezerwacja loży VIP
        const attendees = JSON.parse(metadata.attendees);
        const qrCode = randomBytes(16).toString("hex");
        const purchaseId = randomBytes(8).toString("hex");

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
          console.error("❌ Event or user not found for loge!");
          throw new Error("Event or user not found");
        }
        
        console.log("✅ Event and user found for loge");
        console.log("📧 User email:", user.email);

        // Utwórz rezerwację loży
        console.log("🏆 Creating loge booking in database...");
        const alcoholListData = metadata.alcoholList ? JSON.parse(metadata.alcoholList) : [];
        
        const logeBooking = await prisma.logeBooking.create({
          data: {
            userId: metadata.userId,
            eventId: metadata.eventId,
            logeType: metadata.logeType as "GOLD" | "DIAMOND",
            alcoholList: metadata.alcoholList || "[]",
            totalAlcoholPrice: Number(metadata.totalAlcoholPrice || 0),
            securityIncluded: metadata.securityIncluded === "true",
            securityPrice: Number(metadata.securityPrice || 0),
            totalPrice: Number(metadata.totalPrice),
            qrCode: qrCode,
            attendees: JSON.stringify(attendees),
            comment: metadata.comment || undefined,
          } as any,
        });

        console.log("✅ Loge booking created");

        // Obsługa kodu promocyjnego
        if (metadata.promoCodeId && metadata.discountAmount) {
          console.log("🎁 Processing promo code usage...");
          try {
            await prisma.promoCodeUsage.create({
              data: {
                promoCodeId: metadata.promoCodeId,
                userId: metadata.userId,
                discountAmount: Number(metadata.discountAmount),
              },
            });

            await prisma.promoCode.update({
              where: { id: metadata.promoCodeId },
              data: { usedCount: { increment: 1 } },
            });

            console.log(`✅ Promo code ${metadata.promoCodeCode} usage recorded`);
          } catch (promoError) {
            console.error("❌ Error recording promo code usage:", promoError);
          }
        }

        // Dodaj 15 punktów VIP za loże
        console.log("🌟 Adding VIP points for loge...");
        await prisma.user.update({
          where: { id: metadata.userId },
          data: { vipPoints: { increment: 15 } },
        });
        console.log("✅ Added 15 VIP points");

        // Utwórz bilety VIP dla każdego uczestnika
        console.log(`🎫 Creating ${attendees.length} VIP tickets...`);
        for (const attendee of attendees) {
          const ticketQrCode = randomBytes(16).toString("hex");
          await prisma.ticket.create({
            data: {
              userId: metadata.userId,
              eventId: metadata.eventId,
              logeType: metadata.logeType as "GOLD" | "DIAMOND",
              qrCode: ticketQrCode,
              status: "ACTIVE",
              attendeeFirstName: attendee.firstName,
              attendeeLastName: attendee.lastName,
              purchaseId: purchaseId,
              stripeSessionId: session.id,
              logeBookingId: logeBooking.id,
            },
          });
        }
        
        console.log(`✅ Created ${attendees.length} VIP tickets grouped by purchaseId: ${purchaseId}`);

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

        // Wyślij email potwierdzający loże VIP
        try {
          console.log("📧 Sending VIP loge confirmation email to:", user.email);
          
          const emailHtml = getTicketPurchaseEmailTemplate({
            eventTitle: event.title,
            ticketCount: attendees.length,
            totalPrice: metadata.totalPrice,
            eventDate: event.date,
            eventLocation: event.location,
            attendees: attendees,
            logeType: metadata.logeType,
          });

          await sendEmail({
            to: user.email!,
            subject: `Potwierdzenie zakupu - Loza ${metadata.logeType} - ${event.title}`,
            html: emailHtml,
          });

          console.log(`✅ VIP loge email sent to ${user.email}`);
        } catch (emailError) {
          console.error("❌ Error sending VIP email:", emailError);
          if (emailError instanceof Error) {
            console.error("Email error details:", emailError.message);
          }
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

        if (!event || !user) {
          throw new Error("Event or user not found");
        }

        // Utwórz bilety z grupowaniem
        const purchaseId = randomBytes(8).toString("hex");
        const tickets = [];

        for (let i = 0; i < parseInt(quantity); i++) {
          const qrCode = randomBytes(16).toString("hex");
          const attendee = parsedAttendees[i];

          const ticket = await prisma.ticket.create({
            data: {
              userId: userId,
              eventId: eventId,
              qrCode: qrCode,
              status: "ACTIVE" as const,
              attendeeFirstName: attendee.firstName.trim(),
              attendeeLastName: attendee.lastName.trim(),
              purchaseId: purchaseId,
            },
          });

          console.log(`✅ Created ticket ${i + 1}/${quantity} - ID: ${ticket.id}`);
          tickets.push(ticket);
        }

        console.log(
          `✅ All ${tickets.length} tickets created for event ${eventId} (Payment ID: ${session.payment_intent})`,
        );

        // Obsługa kodu promocyjnego
        if (metadata.promoCodeId && metadata.discountAmount) {
          console.log("🎁 Processing promo code usage...");
          try {
            await prisma.promoCodeUsage.create({
              data: {
                promoCodeId: metadata.promoCodeId,
                userId: userId,
                discountAmount: Number(metadata.discountAmount),
              },
            });

            await prisma.promoCode.update({
              where: { id: metadata.promoCodeId },
              data: { usedCount: { increment: 1 } },
            });

            console.log(`✅ Promo code ${metadata.promoCodeCode} usage recorded`);
          } catch (promoError) {
            console.error("❌ Error recording promo code usage:", promoError);
          }
        }

        // Dodaj 5 punktów VIP za każdy bilet
        console.log("🌟 Adding VIP points...");
        await prisma.user.update({
          where: { id: userId },
          data: { vipPoints: { increment: 5 * tickets.length } },
        });
        console.log(`✅ Added ${5 * tickets.length} VIP points`);

        // Wyślij email potwierdzający (z załącznikami PDF dla gości)
        try {
          const discount = Number(metadata.discountAmount || 0);
          const totalPrice = (Number(event.price) * tickets.length - discount).toFixed(2);
          const isGuest = metadata.isGuest === "true";
          console.log("📧 Sending confirmation email to:", user.email, isGuest ? "(guest - with PDF)" : "");
          
          const emailHtml = getTicketPurchaseEmailTemplate({
            eventTitle: event.title,
            ticketCount: tickets.length,
            totalPrice: totalPrice,
            eventDate: event.date,
            eventLocation: event.location,
            attendees: parsedAttendees,
            isGuest,
          });

          const emailPayload: Parameters<typeof sendEmail>[0] = {
            to: user.email!,
            subject: `Potwierdzenie zakupu - ${event.title} - Apollon Parties`,
            html: emailHtml,
          };

          if (isGuest && tickets.length > 0) {
            const attachments = [];
            for (let i = 0; i < tickets.length; i++) {
              const t = tickets[i];
              const pdfBuffer = await generateTicketPDF({
                id: t.id,
                qrCode: t.qrCode,
                eventTitle: event.title,
                eventDate: event.date,
                eventLocation: event.location,
                eventPrice: String(event.price),
                attendeeFirstName: t.attendeeFirstName ?? undefined,
                attendeeLastName: t.attendeeLastName ?? undefined,
              });
              const fileName = getTicketFileName(
                event.title,
                t.attendeeFirstName || "Bilet",
                t.attendeeLastName || `${i + 1}`,
              );
              attachments.push({ filename: fileName, content: pdfBuffer });
            }
            emailPayload.attachments = attachments;
          }

          await sendEmail(emailPayload);

          console.log(`✅ Confirmation email sent to ${user.email}`);
        } catch (emailError) {
          console.error("❌ Error sending email:", emailError);
          if (emailError instanceof Error) {
            console.error("Email error details:", emailError.message, emailError.stack);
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

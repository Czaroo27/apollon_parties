import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { generateTicketPDF, getTicketFileName } from "@/lib/pdf-generator";
import { sendEmail, getTicketPurchaseEmailTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    console.log("🎫 Fulfill endpoint called");
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      console.error("❌ Unauthorized - no session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("👤 User:", session.user.email);

    const { sessionId } = await req.json();

    if (!sessionId) {
      console.error("❌ Missing sessionId");
      return NextResponse.json(
        { error: "Missing sessionId" },
        { status: 400 },
      );
    }

    console.log("🔍 Checking Stripe session:", sessionId);

    // Pobierz sesję ze Stripe
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);

    console.log("📊 Stripe session status:", stripeSession.payment_status);
    console.log("📊 Metadata:", stripeSession.metadata);

    if (stripeSession.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment not completed" },
        { status: 400 },
      );
    }

    const metadata = stripeSession.metadata!;

    // Sprawdź czy bilety już istnieją (żeby nie tworzyć duplikatów)
    if (metadata.type === "loge") {
      const existingBooking = await prisma.logeBooking.findFirst({
        where: {
          userId: metadata.userId,
          eventId: metadata.eventId,
          createdAt: {
            gte: new Date(Date.now() - 10 * 60 * 1000), // ostatnie 10 minut
          },
        },
      });

      if (existingBooking) {
        console.log("✅ Loge booking already exists:", existingBooking.id);
        return NextResponse.json({
          success: true,
          message: "Booking already processed",
        });
      }

      // Utwórz rezerwację loży
      const attendees = JSON.parse(metadata.attendees);
      const qrCode = randomBytes(16).toString("hex");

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
        } as any,
      });

      // Dodaj punkty VIP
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
        },
      });

      // Zmniejsz dostępność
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

      console.log(`✅ Created loge booking for event ${metadata.eventId}`);

      // Generuj i wyślij PDF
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
      // Standardowe bilety
      const { userId, eventId, quantity, attendees } = metadata;

      // Sprawdź czy bilety już istnieją
      const existingTickets = await prisma.ticket.findMany({
        where: {
          userId: userId,
          eventId: eventId,
          createdAt: {
            gte: new Date(Date.now() - 10 * 60 * 1000),
          },
        },
      });

      if (existingTickets.length >= parseInt(quantity)) {
        console.log("✅ Tickets already exist");
        return NextResponse.json({
          success: true,
          message: "Tickets already processed",
        });
      }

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

      const parsedAttendees = JSON.parse(attendees);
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
            status: "ACTIVE",
            attendeeFirstName: attendee.firstName.trim(),
            attendeeLastName: attendee.lastName.trim(),
            purchaseId: purchaseId,
          },
        });

        tickets.push(ticket);
      }

      console.log(
        `✅ Created ${tickets.length} tickets for event ${eventId}`,
      );

      // Dodaj punkty VIP
      await prisma.user.update({
        where: { id: userId },
        data: { vipPoints: { increment: 5 * tickets.length } },
      });

      // Generuj PDFy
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

      // Wyślij email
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

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error fulfilling order:", error);
    return NextResponse.json(
      { error: "Failed to process order" },
      { status: 500 },
    );
  }
}

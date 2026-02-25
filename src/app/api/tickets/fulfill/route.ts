import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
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
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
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

    if (metadata.type === "loge") {
      const existingBooking = await prisma.logeBooking.findFirst({
        where: {
          userId: metadata.userId,
          eventId: metadata.eventId,
          createdAt: {
            gte: new Date(Date.now() - 10 * 60 * 1000),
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

      const attendees = JSON.parse(metadata.attendees);
      const qrCode = randomBytes(16).toString("hex");

      const event = await prisma.event.findUnique({
        where: { id: metadata.eventId },
        select: { title: true, date: true, location: true, price: true },
      });

      const user = await prisma.user.findUnique({
        where: { id: metadata.userId },
        select: { email: true },
      });

      if (!event || !user) {
        throw new Error("Event or user not found");
      }

      const logeBooking = await prisma.logeBooking.create({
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
          stripeSessionId: stripeSession.id,
        } as any,
      });

      await prisma.user.update({
        where: { id: metadata.userId },
        data: { vipPoints: { increment: 15 } },
      });

      const ticketQrCode = randomBytes(16).toString("hex");
      await prisma.ticket.create({
        data: {
          userId: metadata.userId,
          eventId: metadata.eventId,
          logeType: metadata.logeType as "GOLD" | "DIAMOND",
          qrCode: ticketQrCode,
          status: "ACTIVE",
          attendeeFirstName: attendees[0].firstName,
          attendeeLastName: attendees[0].lastName,
          stripeSessionId: stripeSession.id,
          logeBookingId: logeBooking.id,
        },
      });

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

      try {
        const emailHtml = getTicketPurchaseEmailTemplate({
          eventTitle: event.title,
          ticketCount: 1,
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
        console.log(`📧 Sent VIP loge email to ${user.email}`);
      } catch (emailError) {
        console.error("❌ Email failed:", emailError);
      }
    } else {
      // Standardowe bilety
      const { userId, eventId, quantity, attendees } = metadata;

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
        select: { title: true, date: true, location: true, price: true },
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
            stripeSessionId: stripeSession.id,
          },
        });

        tickets.push(ticket);
      }

      console.log(`✅ Created ${tickets.length} tickets for event ${eventId}`);

      await prisma.user.update({
        where: { id: userId },
        data: { vipPoints: { increment: 5 * tickets.length } },
      });

      try {
        const totalPrice = (Number(event.price) * tickets.length).toFixed(2);
        const emailHtml = getTicketPurchaseEmailTemplate({
          eventTitle: event.title,
          ticketCount: tickets.length,
          totalPrice: totalPrice,
          eventDate: event.date,
          eventLocation: event.location,
          attendees: parsedAttendees,
        });

        await sendEmail({
          to: user.email!,
          subject: `Potwierdzenie zakupu - ${event.title} - Apollon Parties`,
          html: emailHtml,
        });
        console.log(`📧 Sent confirmation email to ${user.email}`);
      } catch (emailError) {
        console.error("❌ Email failed:", emailError);
      }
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

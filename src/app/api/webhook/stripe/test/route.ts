import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { generateTicketPDF, getTicketFileName } from "@/lib/pdf-generator";
import { sendEmail, getTicketPurchaseEmailTemplate } from "@/lib/email";

/**
 * TEST ENDPOINT - symuluje przetwarzanie webhooka
 * URL: /api/webhook/stripe/test
 * 
 * Ten endpoint pozwala przetestować proces tworzenia biletów
 * bez faktycznego webhooka od Stripe.
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now();
  console.log("=" .repeat(60));
  console.log("🧪 TEST WEBHOOK ENDPOINT - Starting test");
  console.log("=" .repeat(60));

  try {
    // Przykładowe dane z nieudanego webhooka
    const testData = {
      userId: "cmlb00t8u00116mjarq66q9qc",
      eventId: "cmla0ta3c0005mterlpoatn6k",
      quantity: 2,
      attendees: [
        { firstName: "Emilia", lastName: "Woźniak" },
        { firstName: "Laura", lastName: "Iwańska" },
      ],
      stripeSessionId: "test_session_" + Date.now(),
    };

    console.log("📝 Test data:", JSON.stringify(testData, null, 2));

    // 1. Sprawdź czy user istnieje
    console.log("\n1️⃣ Checking if user exists...");
    const user = await prisma.user.findUnique({
      where: { id: testData.userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      throw new Error(`User not found: ${testData.userId}`);
    }
    console.log("✅ User found:", user.email);

    // 2. Sprawdź czy event istnieje
    console.log("\n2️⃣ Checking if event exists...");
    const event = await prisma.event.findUnique({
      where: { id: testData.eventId },
      select: {
        id: true,
        title: true,
        date: true,
        location: true,
        price: true,
      },
    });

    if (!event) {
      throw new Error(`Event not found: ${testData.eventId}`);
    }
    console.log("✅ Event found:", event.title);

    // 3. Utwórz bilety
    console.log("\n3️⃣ Creating tickets...");
    const purchaseId = randomBytes(8).toString("hex");
    const tickets = [];

    for (let i = 0; i < testData.quantity; i++) {
      const qrCode = randomBytes(16).toString("hex");
      const attendee = testData.attendees[i];

      console.log(`   Creating ticket ${i + 1}/${testData.quantity}...`);
      console.log(`   Attendee: ${attendee.firstName} ${attendee.lastName}`);

      try {
        const ticket = await prisma.ticket.create({
          data: {
            userId: testData.userId,
            eventId: testData.eventId,
            qrCode: qrCode,
            status: "ACTIVE",
            attendeeFirstName: attendee.firstName.trim(),
            attendeeLastName: attendee.lastName.trim(),
            purchaseId: purchaseId,
            stripeSessionId: testData.stripeSessionId,
          },
        });

        console.log(`   ✅ Ticket created: ${ticket.id}`);
        tickets.push(ticket);
      } catch (ticketError) {
        console.error(`   ❌ Error creating ticket ${i + 1}:`, ticketError);
        throw ticketError;
      }
    }

    console.log(`✅ Created ${tickets.length} tickets`);

    // 4. Dodaj VIP points
    console.log("\n4️⃣ Adding VIP points...");
    await prisma.user.update({
      where: { id: testData.userId },
      data: { vipPoints: { increment: 5 * tickets.length } },
    });
    console.log(`✅ Added ${5 * tickets.length} VIP points`);

    // 5. Generuj PDFy
    console.log("\n5️⃣ Generating PDF tickets...");
    const pdfAttachments = [];

    for (const ticket of tickets) {
      console.log(`   Generating PDF ${tickets.indexOf(ticket) + 1}/${tickets.length}...`);
      
      try {
        const pdfBuffer = await generateTicketPDF({
          id: ticket.id,
          qrCode: ticket.qrCode,
          eventTitle: event.title,
          eventDate: event.date,
          eventLocation: event.location,
          eventPrice: event.price.toString(),
          attendeeFirstName: ticket.attendeeFirstName || undefined,
          attendeeLastName: ticket.attendeeLastName || undefined,
          logeType: null,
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

        console.log(`   ✅ PDF generated`);
      } catch (pdfError) {
        console.error(`   ❌ Error generating PDF:`, pdfError);
        throw pdfError;
      }
    }

    console.log(`✅ Generated ${pdfAttachments.length} PDFs`);

    // 6. Wyślij email
    console.log("\n6️⃣ Sending email...");
    const totalPrice = (Number(event.price) * tickets.length).toFixed(2);
    console.log(`   To: ${user.email}`);
    console.log(`   Total price: ${totalPrice} PLN`);
    console.log(`   Attachments: ${pdfAttachments.length}`);

    try {
      const emailHtml = getTicketPurchaseEmailTemplate(
        event.title,
        tickets.length,
        totalPrice,
        event.date,
        event.location,
      );

      await sendEmail({
        to: user.email!,
        subject: `[TEST] Twoje bilety na ${event.title} - Apollon Parties`,
        html: emailHtml,
        attachments: pdfAttachments,
      });

      console.log(`✅ Email sent successfully`);
    } catch (emailError) {
      console.error(`❌ Error sending email:`, emailError);
      console.log("⚠️ Continuing despite email error (tickets are created)");
    }

    const endTime = Date.now();
    console.log("\n" + "=" .repeat(60));
    console.log(`✅ TEST COMPLETED SUCCESSFULLY in ${endTime - startTime}ms`);
    console.log("=" .repeat(60));

    return NextResponse.json({
      success: true,
      message: "Test webhook processed successfully",
      tickets: tickets.map(t => ({
        id: t.id,
        attendee: `${t.attendeeFirstName} ${t.attendeeLastName}`,
      })),
      email: user.email,
      processingTime: endTime - startTime,
    });
  } catch (error) {
    console.error("\n" + "=" .repeat(60));
    console.error("❌ TEST FAILED");
    console.error("=" .repeat(60));
    console.error(error);
    
    if (error instanceof Error) {
      console.error("Error type:", error.constructor.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    
    console.error("=" .repeat(60));

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}

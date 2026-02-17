import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { z } from "zod";

const newsletterSchema = z.object({
  recipientType: z.enum(["ALL", "SPECIFIC", "VIP", "ADMIN", "EXCLUDE_EVENT"]),
  userId: z.string().optional(),
  eventId: z.string().optional(),
  subject: z.string().min(1),
  message: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { recipientType, userId, eventId, subject, message } = newsletterSchema.parse(body);

    // Pobierz listę odbiorców
    let recipients: { email: string; name: string | null }[] = [];

    if (recipientType === "SPECIFIC") {
      if (!userId) {
        return NextResponse.json(
          { error: "User ID required for specific recipient" },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });

      if (!user) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        );
      }

      recipients = [user];
    } else if (recipientType === "ALL") {
      recipients = await prisma.user.findMany({
        select: { email: true, name: true },
      });
    } else if (recipientType === "VIP") {
      recipients = await prisma.user.findMany({
        where: { role: "VIP" },
        select: { email: true, name: true },
      });
    } else if (recipientType === "ADMIN") {
      recipients = await prisma.user.findMany({
        where: { role: "ADMIN" },
        select: { email: true, name: true },
      });
    } else if (recipientType === "EXCLUDE_EVENT") {
      if (!eventId) {
        return NextResponse.json(
          { error: "Event ID required for event exclusion" },
          { status: 400 }
        );
      }

      // Znajdź użytkowników, którzy NIE mają biletu na to wydarzenie
      const usersWithTickets = await prisma.ticket.findMany({
        where: { eventId: eventId },
        select: { userId: true },
        distinct: ['userId'],
      });

      const excludedUserIds = usersWithTickets.map(t => t.userId);

      recipients = await prisma.user.findMany({
        where: {
          id: {
            notIn: excludedUserIds,
          },
        },
        select: { email: true, name: true },
      });
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: "No recipients found" },
        { status: 400 }
      );
    }

    // Wyślij maile
    let sent = 0;
    let failed = 0;

    for (const recipient of recipients) {
      try {
        await sendEmail({
          to: recipient.email,
          subject: subject,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                  line-height: 1.6;
                  color: #333;
                  max-width: 600px;
                  margin: 0 auto;
                  padding: 20px;
                  background-color: #f5f5f5;
                }
                .container {
                  background-color: white;
                  padding: 40px;
                  border-radius: 8px;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .header {
                  text-align: center;
                  padding-bottom: 20px;
                  border-bottom: 2px solid #000;
                  margin-bottom: 30px;
                }
                .header h1 {
                  margin: 0;
                  font-size: 24px;
                  font-weight: 300;
                  letter-spacing: 0.2em;
                }
                .content {
                  margin-bottom: 30px;
                }
                .footer {
                  text-align: center;
                  padding-top: 20px;
                  border-top: 1px solid #eee;
                  margin-top: 30px;
                  font-size: 12px;
                  color: #999;
                }
                a {
                  color: #000;
                  text-decoration: underline;
                }
                p {
                  margin: 0 0 15px 0;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>APOLLON PARTIES</h1>
                </div>
                <div class="content">
                  ${message}
                </div>
                <div class="footer">
                  <p>© ${new Date().getFullYear()} Apollon Parties. Wszystkie prawa zastrzeżone.</p>
                  <p>
                    <a href="${process.env.NEXTAUTH_URL}">Odwiedź naszą stronę</a>
                  </p>
                </div>
              </div>
            </body>
            </html>
          `,
        });
        sent++;
      } catch (error) {
        console.error(`Failed to send email to ${recipient.email}:`, error);
        failed++;
      }
    }

    return NextResponse.json({
      success: true,
      sent,
      failed,
      total: recipients.length,
    });
  } catch (error) {
    console.error("Error sending newsletter:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to send newsletter" },
      { status: 500 }
    );
  }
}

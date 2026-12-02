import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message } = body;

    // Walidacja
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Wszystkie pola są wymagane" },
        { status: 400 },
      );
    }

    // Walidacja email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Nieprawidłowy adres email" },
        { status: 400 },
      );
    }

    // Wysyłanie emaila
    const emailHtml = `
      <!DOCTYPE html>
      <html lang="pl">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Nowa wiadomość kontaktowa</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;">
          <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #000000;" cellpadding="0" cellspacing="0">
            <tr>
              <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background: linear-gradient(135deg, #0a0a0a 0%, #000000 100%); border: 1px solid #1a1a1a; border-radius: 16px; overflow: hidden;" cellpadding="0" cellspacing="0">
                  
                  <tr>
                    <td style="padding: 48px 40px 32px; text-align: center; background: linear-gradient(180deg, #1a1a1a 0%, transparent 100%);">
                      <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #ffffff; letter-spacing: 0.1em;">
                        NOWA WIADOMOŚĆ
                      </h1>
                      <p style="margin: 12px 0 0; font-size: 14px; color: #999999;">
                        Formularz kontaktowy • Apollon Parties
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 0 40px;">
                      <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #ffffff 50%, transparent 100%); opacity: 0.15;"></div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 40px;">
                      <table role="presentation" style="width: 100%; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                        
                        <tr>
                          <td style="padding: 0 0 24px;">
                            <div style="font-size: 12px; font-weight: 600; color: #666666; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px;">
                              Nadawca
                            </div>
                            <div style="font-size: 18px; color: #ffffff; font-weight: 600;">
                              ${name}
                            </div>
                          </td>
                        </tr>

                        <tr>
                          <td style="padding: 0 0 24px;">
                            <div style="font-size: 12px; font-weight: 600; color: #666666; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px;">
                              Email
                            </div>
                            <div style="font-size: 16px; color: #ffffff;">
                              <a href="mailto:${email}" style="color: #ffffff; text-decoration: none;">${email}</a>
                            </div>
                          </td>
                        </tr>

                        ${
                          phone
                            ? `
                        <tr>
                          <td style="padding: 0 0 24px;">
                            <div style="font-size: 12px; font-weight: 600; color: #666666; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px;">
                              Telefon
                            </div>
                            <div style="font-size: 16px; color: #ffffff;">
                              ${phone}
                            </div>
                          </td>
                        </tr>
                        `
                            : ""
                        }

                        <tr>
                          <td style="padding: 0 0 24px;">
                            <div style="font-size: 12px; font-weight: 600; color: #666666; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px;">
                              Temat
                            </div>
                            <div style="font-size: 16px; color: #ffffff; font-weight: 600;">
                              ${subject}
                            </div>
                          </td>
                        </tr>

                        <tr>
                          <td style="padding: 24px 0 0; border-top: 1px solid #1a1a1a;">
                            <div style="font-size: 12px; font-weight: 600; color: #666666; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px;">
                              Wiadomość
                            </div>
                            <div style="font-size: 15px; line-height: 1.6; color: #cccccc; white-space: pre-wrap;">
                              ${message}
                            </div>
                          </td>
                        </tr>

                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 0 40px;">
                      <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #ffffff 50%, transparent 100%); opacity: 0.15;"></div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 32px 40px; text-align: center;">
                      <p style="margin: 0; font-size: 12px; color: #666666;">
                        Data: ${new Date().toLocaleString("pl-PL", { dateStyle: "full", timeStyle: "short" })}
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    await sendEmail({
      to: process.env.EMAIL_FROM || "info@apollonparties.com",
      subject: `[Kontakt] ${subject}`,
      html: emailHtml,
    });

    console.log("📧 Nowa wiadomość kontaktowa:", {
      name,
      email,
      phone,
      subject,
      message,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(
      { message: "Wiadomość została wysłana" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error handling contact form:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas wysyłania wiadomości" },
      { status: 500 },
    );
  }
}

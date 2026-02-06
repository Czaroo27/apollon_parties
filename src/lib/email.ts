import nodemailer from "nodemailer";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "465"),
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
  connectionTimeout: 30000, // 30 seconds
  socketTimeout: 30000, // 30 seconds
});

export async function sendEmail({
  to,
  subject,
  html,
  attachments,
}: SendEmailParams) {
  try {
    console.log("📧 Attempting to send email...");
    console.log("📧 To:", to);
    console.log("📧 Subject:", subject);
    console.log("📧 Attachments count:", attachments?.length || 0);
    
    const info = await transporter.sendMail({
      from: `"Apollon Parties" <info@apollonparties.pl>`,
      to,
      subject,
      html,
      attachments,
      headers: {
        "X-Priority": "1",
        "X-MSMail-Priority": "High",
        Importance: "high",
      },
    });

    console.log("✅ Email sent successfully! Message ID:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Error sending email:");
    console.error(error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error name:", error.name);
    }
    throw error;
  }
}

export function generateVerificationCode(): string {
  // Generuj 6-cyfrowy kod
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getVerificationEmailTemplate(
  name: string,
  code: string,
): string {
  return `
    <!DOCTYPE html>
    <html lang="pl">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="x-apple-disable-message-reformatting">
        <title>Weryfikacja Email - Apollon Parties</title>
        <!--[if mso]>
        <style type="text/css">
          body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
        </style>
        <![endif]-->
      </head>
      <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #000000;" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding: 40px 20px;">
              
              <!-- Main Container -->
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background: linear-gradient(135deg, #0a0a0a 0%, #000000 100%); border: 1px solid #1a1a1a; border-radius: 16px; overflow: hidden;" cellpadding="0" cellspacing="0">
                
                <!-- Header with Logo -->
                <tr>
                  <td style="padding: 48px 40px 32px; text-align: center; background: linear-gradient(180deg, #1a1a1a 0%, transparent 100%);">
                    <table role="presentation" style="width: 100%; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          <!-- Logo Image -->
                          <img src="${process.env.NEXTAUTH_URL}/A_digital_vector_graphic_features_a_monogram_logo_.png" alt="Apollon Parties" style="width: 120px; height: auto; display: block; margin: 0 auto;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Decorative Line -->
                <tr>
                  <td style="padding: 0 40px;">
                    <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #ffffff 50%, transparent 100%); opacity: 0.15;"></div>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 48px 40px;">
                    <table role="presentation" style="width: 100%; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          
                          <!-- Greeting -->
                          <h2 style="margin: 0 0 16px; font-size: 28px; font-weight: 700; color: #ffffff; line-height: 1.3;">
                            Witaj, ${name}!
                          </h2>
                          
                          <!-- Welcome Message -->
                          <p style="margin: 0 0 32px; font-size: 16px; line-height: 1.6; color: #cccccc;">
                            Dziękujemy za dołączenie do ekskluzywnej społeczności <strong style="color: #ffffff;">Apollon Parties</strong>. 
                            Aby dokończyć proces rejestracji i uzyskać dostęp do naszych wydarzeń VIP, potwierdź swój adres email.
                          </p>

                          <!-- Code Container -->
                          <table role="presentation" style="width: 100%; max-width: 400px; margin: 0 auto 32px; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="padding: 32px; background: #000000; border: 2px solid #ffffff; border-radius: 12px; text-align: center;">
                                <div style="margin-bottom: 12px; font-size: 12px; font-weight: 600; color: #999999; letter-spacing: 0.2em; text-transform: uppercase;">
                                  Twój Kod Weryfikacyjny
                                </div>
                                <div style="font-size: 48px; font-weight: 700; color: #ffffff; letter-spacing: 0.25em; font-family: 'Courier New', monospace;">
                                  ${code}
                                </div>
                              </td>
                            </tr>
                          </table>

                          <!-- Instructions -->
                          <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #999999;">
                            Wprowadź powyższy kod na stronie rejestracji, aby aktywować swoje konto.<br>
                            <strong style="color: #ffffff;">Kod jest ważny przez 15 minut.</strong>
                          </p>

                          <!-- Button -->
                          <table role="presentation" style="margin: 0 auto;" cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="border-radius: 4px; background: #ffffff;">
                                <a href="${process.env.NEXTAUTH_URL}/register" style="display: inline-block; padding: 16px 48px; font-size: 14px; font-weight: 600; color: #000000; text-decoration: none; letter-spacing: 0.1em; text-transform: uppercase;">
                                  Dokończ Rejestrację
                                </a>
                              </td>
                            </tr>
                          </table>

                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Decorative Line -->
                <tr>
                  <td style="padding: 0 40px;">
                    <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #ffffff 50%, transparent 100%); opacity: 0.15;"></div>
                  </td>
                </tr>

                <!-- Security Notice -->
                <tr>
                  <td style="padding: 32px 40px;">
                    <table role="presentation" style="width: 100%; border-collapse: collapse; background: #0a0a0a; border: 1px solid #1a1a1a; border-radius: 8px;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 24px;">
                          <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #ffffff;">
                            Bezpieczeństwo
                          </p>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #999999;">
                            Jeśli nie rejestrowałeś się w Apollon Parties, zignoruj tę wiadomość. 
                            Twoje konto jest bezpieczne i nie wymaga żadnych działań.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="padding: 32px 40px 48px; text-align: center; background: linear-gradient(180deg, transparent 0%, #0a0a0a 100%);">
                    
                    <!-- Social Links -->
                    <table role="presentation" style="margin: 0 auto 24px; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 0 8px;">
                          <a href="#" style="display: inline-block; width: 36px; height: 36px; border-radius: 50%; background: #1a1a1a; line-height: 36px; text-align: center; color: #ffffff; text-decoration: none; font-size: 18px;">
                            ƒ
                          </a>
                        </td>
                        <td style="padding: 0 8px;">
                          <a href="#" style="display: inline-block; width: 36px; height: 36px; border-radius: 50%; background: #1a1a1a; line-height: 36px; text-align: center; color: #ffffff; text-decoration: none; font-size: 18px;">
                            𝕏
                          </a>
                        </td>
                        <td style="padding: 0 8px;">
                          <a href="#" style="display: inline-block; width: 36px; height: 36px; border-radius: 50%; background: #1a1a1a; line-height: 36px; text-align: center; color: #ffffff; text-decoration: none; font-size: 18px;">
                            in
                          </a>
                        </td>
                      </tr>
                    </table>

                    <!-- Contact Info -->
                    <p style="margin: 0 0 16px; font-size: 13px; color: #666666;">
                      <a href="mailto:info@apollonparties.pl" style="color: #999999; text-decoration: none;">info@apollonparties.pl</a>
                      <span style="margin: 0 8px; color: #333333;">•</span>
                      <a href="tel:+48123456789" style="color: #999999; text-decoration: none;">+48 123 456 789</a>
                    </p>

                    <!-- Address -->
                    <p style="margin: 0 0 24px; font-size: 12px; line-height: 1.5; color: #666666;">
                      Apollon Parties Club<br>
                      ul. Ekskluzywna 1<br>
                      00-001 Warszawa, Polska
                    </p>

                    <!-- Copyright -->
                    <p style="margin: 0 0 16px; font-size: 11px; color: #333333;">
                      © ${new Date().getFullYear()} Apollon Parties. Wszelkie prawa zastrzeżone.
                    </p>

                    <!-- Links -->
                    <table role="presentation" style="margin: 0 auto; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 0 8px;">
                          <a href="${process.env.NEXTAUTH_URL}/polityka-prywatnosci" style="font-size: 11px; color: #666666; text-decoration: none;">
                            Polityka Prywatności
                          </a>
                        </td>
                        <td style="padding: 0 4px; font-size: 11px; color: #333333;">•</td>
                        <td style="padding: 0 8px;">
                          <a href="${process.env.NEXTAUTH_URL}/regulamin" style="font-size: 11px; color: #666666; text-decoration: none;">
                            Regulamin
                          </a>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export function getTicketPurchaseEmailTemplate(
  eventTitle: string,
  ticketCount: number,
  totalPrice: string,
  eventDate: Date,
  eventLocation: string,
): string {
  const formattedDate = eventDate.toLocaleDateString("pl-PL", {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `
    <!DOCTYPE html>
    <html lang="pl">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Zamówienie potwierdzone - Apollon Parties</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #000000;" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding: 40px 20px;">
              
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background: #000000; border: 1px solid #333333;" cellpadding="0" cellspacing="0">
                
                <!-- Header -->
                <tr>
                  <td style="padding: 40px 40px 20px; text-align: center; border-bottom: 1px solid #222222;">
                    <h1 style="margin: 0; font-size: 28px; font-weight: 300; color: #ffffff; letter-spacing: 2px;">
                      ZAMÓWIENIE POTWIERDZONE
                    </h1>
                  </td>
                </tr>

                <!-- Main Content -->
                <tr>
                  <td style="padding: 40px;">
                    
                    <!-- Success Message -->
                    <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 30px;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="text-align: center; padding: 20px; background: #0a0a0a; border: 1px solid #1a1a1a;">
                          <div style="font-size: 48px; margin-bottom: 10px;">✓</div>
                          <p style="margin: 0; font-size: 18px; color: #4ade80; font-weight: 500;">
                            Płatność zakończona pomyślnie
                          </p>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 0 0 30px; font-size: 16px; line-height: 1.6; color: #cccccc; text-align: center;">
                      Dziękujemy za zakup! Twoje bilety znajdują się w załącznikach tego emaila.
                    </p>

                    <!-- Event Details -->
                    <table role="presentation" style="width: 100%; border-collapse: collapse; background: #0a0a0a; border: 1px solid #222222; margin-bottom: 30px;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 30px;">
                          <h2 style="margin: 0 0 20px; font-size: 22px; font-weight: 400; color: #ffffff;">
                            ${eventTitle}
                          </h2>
                      
                          <table role="presentation" style="width: 100%; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="padding: 8px 0; color: #888888; font-size: 14px;">
                                📅 Data:
                              </td>
                              <td style="padding: 8px 0; color: #ffffff; font-size: 14px; text-align: right;">
                                ${formattedDate}, ${formattedTime}
                              </td>
                            </tr>
                            <tr>
                              <td style="padding: 8px 0; color: #888888; font-size: 14px;">
                                📍 Miejsce:
                              </td>
                              <td style="padding: 8px 0; color: #ffffff; font-size: 14px; text-align: right;">
                                ${eventLocation}
                              </td>
                            </tr>
                            <tr>
                              <td style="padding: 8px 0; color: #888888; font-size: 14px;">
                                🎫 Liczba biletów:
                              </td>
                              <td style="padding: 8px 0; color: #ffffff; font-size: 14px; text-align: right;">
                                ${ticketCount}
                              </td>
                            </tr>
                            <tr>
                              <td colspan="2" style="padding: 15px 0 10px; border-top: 1px solid #222222;">
                                <table role="presentation" style="width: 100%;" cellpadding="0" cellspacing="0">
                                  <tr>
                                    <td style="color: #ffffff; font-size: 18px; font-weight: 500;">
                                      Łączna kwota:
                                    </td>
                                    <td style="color: #ffffff; font-size: 24px; font-weight: 600; text-align: right;">
                                      ${totalPrice} PLN
                                    </td>
                                  </tr>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- Info Box -->
                    <table role="presentation" style="width: 100%; border-collapse: collapse; background: #0a0a0a; border: 1px solid #222222; margin-bottom: 30px;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 25px;">
                          <p style="margin: 0 0 15px; font-size: 15px; color: #ffffff; font-weight: 500;">
                            ℹ️ Ważne informacje:
                          </p>
                          <ul style="margin: 0; padding: 0 0 0 20px; color: #aaaaaa; font-size: 14px; line-height: 1.8;">
                            <li>Bilety w załącznikach PDF</li>
                            <li>Pokaż kod QR przy wejściu</li>
                            <li>Bilety dostępne też w panelu na stronie</li>
                          </ul>
                        </td>
                      </tr>
                    </table>

                    <!-- Footer -->
                    <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #888888; text-align: center;">
                      Do zobaczenia na wydarzeniu! 🎉<br>
                      <strong style="color: #ffffff;">Apollon Parties</strong>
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
}

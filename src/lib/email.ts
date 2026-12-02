import nodemailer from "nodemailer";

interface EmailAttachment {
  filename: string;
  content: Buffer;
}

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  /** Wersja tekstowa – zmniejsza ryzyko spamu i poprawia dostarczalność */
  text?: string;
  /** Adres odpowiedzi (np. info@domena.com) */
  replyTo?: string;
  /** URL rezygnacji z newslettera – silnie poprawia dostarczalność */
  listUnsubscribe?: string;
  /** Załączniki (np. PDF biletu) */
  attachments?: EmailAttachment[];
}

function createTransporter() {
  const host = process.env.EMAIL_SERVER_HOST;
  const port = parseInt(process.env.EMAIL_SERVER_PORT || "465");
  const user = process.env.EMAIL_SERVER_USER;
  const pass = process.env.EMAIL_SERVER_PASSWORD;

  console.log(
    "📧 SMTP config: host=" +
      host +
      " port=" +
      port +
      " user=" +
      user +
      " pass=" +
      (pass ? "***SET***" : "MISSING"),
  );

  if (!host || !user || !pass) {
    throw new Error(
      "Missing email config: HOST=" +
        !!host +
        " USER=" +
        !!user +
        " PASS=" +
        !!pass,
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
  });
}

/** Usuwa tagi HTML i zwraca wersję tekstową (dla multipart/alternative – mniej spamu). */
export function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<li>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  replyTo,
  listUnsubscribe,
  attachments,
}: SendEmailParams) {
  console.log("📧 sendEmail called - to:", to, "subject:", subject);

  const transporter = createTransporter();

  try {
    await transporter.verify();
    console.log("📧 SMTP connection verified OK");
  } catch (verifyError) {
    console.error("❌ SMTP connection FAILED:", verifyError);
    throw new Error(
      "SMTP connection failed: " +
        (verifyError instanceof Error
          ? verifyError.message
          : String(verifyError)),
    );
  }

  try {
    const fromAddress =
      process.env.EMAIL_SERVER_USER || "info@apollonparties.com";
    const baseUrl = process.env.NEXTAUTH_URL || "https://apollonparties.com";

    const mailOptions: Parameters<
      ReturnType<typeof createTransporter>["sendMail"]
    >[0] = {
      from: `"Apollon Parties" <${fromAddress}>`,
      to,
      subject,
      html,
      replyTo: replyTo || fromAddress,
      headers: {
        "X-Mailer": "Apollon-Parties",
        "List-Unsubscribe": listUnsubscribe
          ? `<${listUnsubscribe}>`
          : `<${baseUrl}/dashboard>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    };

    if (text) {
      mailOptions.text = text;
    }
    if (attachments && attachments.length > 0) {
      mailOptions.attachments = attachments.map((a) => ({
        filename: a.filename,
        content: a.content,
      }));
    }

    const info = await transporter.sendMail(mailOptions);

    console.log(
      "✅ Email SENT! MessageID:",
      info.messageId,
      "Response:",
      info.response,
    );
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ sendMail FAILED:", error);
    throw error;
  } finally {
    transporter.close();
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
                      <a href="mailto:info@apollonparties.com" style="color: #999999; text-decoration: none;">info@apollonparties.com</a>
                      <span style="margin: 0 8px; color: #333333;">•</span>
                      <a href="tel:+48123456789" style="color: #999999; text-decoration: none;">+48 123 456 789</a>
                    </p>

                    <!-- Address -->
                    <p style="margin: 0 0 24px; font-size: 12px; line-height: 1.5; color: #666666;">
                      Apollon Parties Club<br>
                     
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

export function getTicketPurchaseEmailTemplate(params: {
  eventTitle: string;
  ticketCount: number;
  totalPrice: string;
  eventDate: Date;
  eventLocation: string;
  attendees: Array<{ firstName: string; lastName: string }>;
  logeType?: string;
  isGuest?: boolean;
}): string {
  const {
    eventTitle,
    ticketCount,
    totalPrice,
    eventDate,
    eventLocation,
    attendees,
    logeType,
    isGuest,
  } = params;

  const formattedDate = eventDate.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const attendeesList = attendees
    .map((a, i) => `${i + 1}. ${a.firstName} ${a.lastName}`)
    .join("<br>");

  const baseUrl = process.env.NEXTAUTH_URL || "https://apollonparties.com";

  return `<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#000;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#000">
<tr><td align="center" style="padding:40px 20px">
<table width="600" cellpadding="0" cellspacing="0" style="background:#000;border:1px solid #333">

<tr><td style="padding:40px 40px 20px;text-align:center">
<h1 style="margin:0;font-size:24px;color:#fff;font-weight:normal;letter-spacing:2px">APOLLON PARTIES</h1>
</td></tr>

<tr><td style="padding:0 40px"><div style="height:1px;background:#333"></div></td></tr>

<tr><td style="padding:30px 40px 10px;text-align:center">
<p style="margin:0;font-size:18px;color:#fff">Potwierdzenie zakupu</p>
</td></tr>

<tr><td style="padding:20px 40px">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#111;border:1px solid #333">
<tr><td style="padding:25px">
<p style="margin:0 0 8px;color:#999;font-size:13px">Wydarzenie</p>
<p style="margin:0 0 15px;color:#fff;font-size:20px;font-weight:bold">${eventTitle}${logeType ? ` - Loza ${logeType}` : ""}</p>

<p style="margin:0 0 5px;color:#999;font-size:13px">Data</p>
<p style="margin:0 0 15px;color:#fff;font-size:15px">${formattedDate}, godz. ${formattedTime}</p>

<p style="margin:0 0 5px;color:#999;font-size:13px">Miejsce</p>
<p style="margin:0 0 15px;color:#fff;font-size:15px">${eventLocation}</p>

<p style="margin:0 0 5px;color:#999;font-size:13px">Liczba biletow</p>
<p style="margin:0 0 15px;color:#fff;font-size:15px">${ticketCount}</p>

<p style="margin:0 0 5px;color:#999;font-size:13px">Dane uczestnikow</p>
<p style="margin:0 0 15px;color:#fff;font-size:15px">${attendeesList}</p>

<div style="height:1px;background:#333;margin:15px 0"></div>
<p style="margin:0;color:#fff;font-size:20px;font-weight:bold">Razem: ${totalPrice} PLN</p>
</td></tr>
</table>
</td></tr>

<tr><td style="padding:20px 40px;text-align:center">
${
  isGuest
    ? `<p style="margin:0 0 15px;color:#999;font-size:14px">Bilet(y) PDF załączone do tej wiadomości.</p>`
    : `<p style="margin:0 0 15px;color:#999;font-size:14px">Pobierz bilety PDF ze swojego panelu:</p>
<a href="${baseUrl}/dashboard/tickets" style="display:inline-block;padding:14px 40px;background:#fff;color:#000;text-decoration:none;font-size:14px;font-weight:bold;letter-spacing:1px">POBIERZ BILETY</a>`
}
</td></tr>

<tr><td style="padding:20px 40px 30px;text-align:center">
<p style="margin:0;color:#666;font-size:12px">Pokaz kod QR z biletu przy wejsciu na wydarzenie.</p>
<p style="margin:10px 0 0;color:#666;font-size:12px">Apollon Parties | info@apollonparties.com</p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

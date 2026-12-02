import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendEmail, generateVerificationCode } from "@/lib/email";

const forgotPasswordSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Walidacja
    const validatedData = forgotPasswordSchema.parse(body);

    // Znajdź użytkownika
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (!user) {
      // Nie ujawniaj czy użytkownik istnieje
      return NextResponse.json(
        { message: "Jeśli konto istnieje, kod został wysłany na email" },
        { status: 200 },
      );
    }

    // Sprawdź czy to nie konto OAuth (bez hasła)
    if (!user.password) {
      return NextResponse.json(
        {
          error:
            "To konto używa logowania przez Google/Apple. Użyj odpowiedniej metody logowania.",
        },
        { status: 400 },
      );
    }

    // Sprawdź czy ostatni kod nie został wysłany zbyt niedawno (rate limiting)
    const recentVerification = await prisma.emailVerification.findFirst({
      where: {
        email: validatedData.email,
        createdAt: {
          gt: new Date(Date.now() - 60 * 1000), // 1 minuta
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (recentVerification) {
      return NextResponse.json(
        { error: "Kod został niedawno wysłany. Spróbuj ponownie za chwilę." },
        { status: 429 },
      );
    }

    // Generuj kod resetujący
    const resetCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minut

    // Zapisz kod w bazie
    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        email: validatedData.email,
        code: resetCode,
        expiresAt,
      },
    });

    // Wyślij email z kodem
    await sendEmail({
      to: validatedData.email,
      subject: "Reset hasła - Apollon Parties",
      html: getResetPasswordEmailTemplate(
        user.name || "Użytkowniku",
        resetCode,
      ),
    });

    return NextResponse.json(
      {
        message: "Kod resetujący został wysłany na Twój email",
        success: true,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Forgot password error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "Błąd walidacji danych" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Wystąpił błąd podczas wysyłania kodu" },
      { status: 500 },
    );
  }
}

function getResetPasswordEmailTemplate(name: string, code: string): string {
  return `
    <!DOCTYPE html>
    <html lang="pl">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Hasła - Apollon Parties</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #000000;" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center" style="padding: 40px 20px;">
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background: linear-gradient(135deg, #0a0a0a 0%, #000000 100%); border: 1px solid #1a1a1a; border-radius: 16px; overflow: hidden;" cellpadding="0" cellspacing="0">
                
                <tr>
                  <td style="padding: 48px 40px 32px; text-align: center; background: linear-gradient(180deg, #1a1a1a 0%, transparent 100%);">
                    <img src="${process.env.NEXTAUTH_URL}/A_digital_vector_graphic_features_a_monogram_logo_.png" alt="Apollon Parties" style="width: 120px; height: auto; display: block; margin: 0 auto;" />
                  </td>
                </tr>

                <tr>
                  <td style="padding: 0 40px;">
                    <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #ffffff 50%, transparent 100%); opacity: 0.15;"></div>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 48px 40px;">
                    <h2 style="margin: 0 0 16px; font-size: 28px; font-weight: 700; color: #ffffff; text-align: center;">
                      Reset Hasła
                    </h2>
                    
                    <p style="margin: 0 0 32px; font-size: 16px; line-height: 1.6; color: #cccccc; text-align: center;">
                      Cześć, ${name}!<br>
                      Otrzymaliśmy prośbę o zresetowanie hasła do Twojego konta. Użyj poniższego kodu, aby ustawić nowe hasło.
                    </p>

                    <table role="presentation" style="width: 100%; max-width: 400px; margin: 0 auto 32px; border-collapse: collapse;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 32px; background: #000000; border: 2px solid #ffffff; border-radius: 12px; text-align: center;">
                          <div style="margin-bottom: 12px; font-size: 12px; font-weight: 600; color: #999999; letter-spacing: 0.2em; text-transform: uppercase;">
                            Kod Resetujący
                          </div>
                          <div style="font-size: 48px; font-weight: 700; color: #ffffff; letter-spacing: 0.25em; font-family: 'Courier New', monospace;">
                            ${code}
                          </div>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #999999; text-align: center;">
                      Kod jest ważny przez <strong style="color: #ffffff;">15 minut</strong>.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 0 40px;">
                    <div style="height: 1px; background: linear-gradient(90deg, transparent 0%, #ffffff 50%, transparent 100%); opacity: 0.15;"></div>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 32px 40px;">
                    <table role="presentation" style="width: 100%; border-collapse: collapse; background: #0a0a0a; border: 1px solid #1a1a1a; border-radius: 8px;" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding: 24px;">
                          <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #ffffff;">
                            Bezpieczeństwo
                          </p>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #999999;">
                            Jeśli nie prosiłeś o reset hasła, zignoruj tę wiadomość. 
                            Twoje konto jest bezpieczne i hasło nie zostanie zmienione.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 32px 40px 48px; text-align: center;">
                    <p style="margin: 0 0 16px; font-size: 13px; color: #666666;">
                      <a href="mailto:info@apollonparties.com" style="color: #999999; text-decoration: none;">info@apollonparties.com</a>
                    </p>
                    <p style="margin: 0; font-size: 11px; color: #333333;">
                      © ${new Date().getFullYear()} Apollon Parties. Wszelkie prawa zastrzeżone.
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

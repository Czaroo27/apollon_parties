import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/email";
import { generateVerificationCode, getVerificationEmailTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Brak danych" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        twoFactorEnabled: true,
        isVerified: true,
      },
    });

    if (!user || !user.password) {
      // Nie ujawniaj czy user istnieje
      return NextResponse.json({ twoFactorRequired: false });
    }

    // Sprawdź hasło
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json({ twoFactorRequired: false });
    }

    // Sprawdź czy 2FA jest włączone
    if (!user.twoFactorEnabled) {
      return NextResponse.json({ twoFactorRequired: false });
    }

    // 2FA włączone - wyślij kod
    const code = generateVerificationCode();

    // Usuń stare kody 2FA
    await prisma.emailVerification.deleteMany({
      where: { email: user.email },
    });

    // Utwórz nowy kod
    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        email: user.email,
        code,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minut
      },
    });

    // Wyślij email
    try {
      await sendEmail({
        to: user.email,
        subject: "Kod weryfikacyjny 2FA - Apollon Parties",
        html: get2FAEmailTemplate(user.name || "Użytkowniku", code),
      });
    } catch (emailError) {
      console.error("Failed to send 2FA email:", emailError);
      return NextResponse.json(
        { error: "Nie udało się wysłać kodu weryfikacyjnego" },
        { status: 500 },
      );
    }

    return NextResponse.json({ twoFactorRequired: true });
  } catch (error) {
    console.error("Check 2FA error:", error);
    return NextResponse.json({ error: "Wystąpił błąd" }, { status: 500 });
  }
}

function get2FAEmailTemplate(name: string, code: string): string {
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
<tr><td style="padding:30px 40px;text-align:center">
<p style="margin:0 0 10px;font-size:16px;color:#999">Witaj, ${name}</p>
<p style="margin:0 0 25px;font-size:16px;color:#fff">Twoj kod weryfikacyjny 2FA:</p>
<div style="padding:20px;background:#111;border:2px solid #fff;display:inline-block;margin:0 auto 25px">
<span style="font-size:36px;font-weight:bold;color:#fff;letter-spacing:8px;font-family:monospace">${code}</span>
</div>
<p style="margin:0;font-size:13px;color:#666">Kod wygasa za 10 minut. Jesli to nie Ty - zignoruj te wiadomosc.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

import { NextRequest, NextResponse } from "next/server";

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

    // Tu możesz dodać wysyłanie emaila przez np. nodemailer, sendgrid, etc.
    // Na razie tylko logujemy
    console.log("📧 Nowa wiadomość kontaktowa:", {
      name,
      email,
      phone,
      subject,
      message,
      timestamp: new Date().toISOString(),
    });

    // Możesz też zapisać do bazy danych jeśli chcesz przechowywać wiadomości
    // await prisma.contactMessage.create({ data: { ... } });

    return NextResponse.json(
      { message: "Wiadomość została wysłana" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error handling contact form:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd serwera" },
      { status: 500 },
    );
  }
}

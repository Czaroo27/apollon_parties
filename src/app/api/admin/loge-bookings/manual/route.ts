import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (admin?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const {
      eventId,
      logeType,
      userEmail,
      attendees,
      alcoholList,
      securityIncluded,
      comment,
    } = body;

    if (
      !eventId ||
      !logeType ||
      !userEmail ||
      !attendees ||
      !Array.isArray(attendees) ||
      attendees.length === 0
    ) {
      return NextResponse.json(
        {
          error: "Brak wymaganych pól: eventId, logeType, userEmail, attendees",
        },
        { status: 400 },
      );
    }

    const validAttendees = attendees.filter(
      (a: { firstName?: string; lastName?: string }) =>
        a?.firstName?.trim() && a?.lastName?.trim(),
    );
    if (validAttendees.length === 0) {
      return NextResponse.json(
        { error: "Podaj imię i nazwisko dla co najmniej jednego uczestnika" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail.trim().toLowerCase() },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: `Nie znaleziono użytkownika z emailem: ${userEmail}` },
        { status: 404 },
      );
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        title: true,
        goldLogesAvailable: true,
        diamondLogesAvailable: true,
        salesEnabled: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Nie znaleziono wydarzenia" },
        { status: 404 },
      );
    }

    const alcoList =
      Array.isArray(alcoholList) && alcoholList.length > 0
        ? alcoholList
        : [{ name: "Belvedere", price: 500, quantity: 1 }];

    const totalAlcoholPrice = alcoList.reduce(
      (sum: number, item: { price: number; quantity?: number }) =>
        sum + (item.price || 0) * ((item.quantity as number) || 1),
      0,
    );

    const logePrice = logeType === "GOLD" ? 1000 : 2000;
    const securityPrice = securityIncluded ? 800 : 0;
    const totalPrice = logePrice + totalAlcoholPrice + securityPrice;

    if (logeType === "GOLD" && event.goldLogesAvailable <= 0) {
      return NextResponse.json(
        { error: "Brak dostępnych lóż GOLD dla tego wydarzenia" },
        { status: 400 },
      );
    }
    if (logeType === "DIAMOND" && event.diamondLogesAvailable <= 0) {
      return NextResponse.json(
        { error: "Brak dostępnych lóż DIAMOND dla tego wydarzenia" },
        { status: 400 },
      );
    }

    const qrCode = randomBytes(16).toString("hex");
    const purchaseId = randomBytes(8).toString("hex");

    const logeBooking = await prisma.logeBooking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        logeType: logeType as "GOLD" | "DIAMOND",
        alcoholList: JSON.stringify(alcoList),
        totalAlcoholPrice,
        securityIncluded: !!securityIncluded,
        securityPrice,
        totalPrice,
        qrCode,
        attendees: JSON.stringify(validAttendees),
        comment: comment?.trim() || undefined,
      } as any,
    });

    for (const attendee of validAttendees) {
      const ticketQrCode = randomBytes(16).toString("hex");
      await prisma.ticket.create({
        data: {
          userId: user.id,
          eventId: event.id,
          logeType: logeType as "GOLD" | "DIAMOND",
          qrCode: ticketQrCode,
          status: "ACTIVE",
          attendeeFirstName: attendee.firstName.trim(),
          attendeeLastName: attendee.lastName.trim(),
          purchaseId,
          logeBookingId: logeBooking.id,
        },
      });
    }

    if (logeType === "GOLD") {
      await prisma.event.update({
        where: { id: event.id },
        data: { goldLogesAvailable: { decrement: 1 } },
      });
    } else {
      await prisma.event.update({
        where: { id: event.id },
        data: { diamondLogesAvailable: { decrement: 1 } },
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { vipPoints: { increment: 15 } },
    });

    return NextResponse.json({
      success: true,
      message: "Rezerwacja loży utworzona (płatność gotówką)",
      bookingId: logeBooking.id,
    });
  } catch (error) {
    console.error("Error creating manual loge booking:", error);
    return NextResponse.json(
      { error: "Błąd podczas tworzenia rezerwacji" },
      { status: 500 },
    );
  }
}

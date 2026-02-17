import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET - Lista użytkowników
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role");
    const status = searchParams.get("status");

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    if (role && role !== "all") {
      where.role = role;
    }

    if (status === "blocked") {
      where.isBlocked = true;
    } else if (status === "active") {
      where.isBlocked = false;
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isVerified: true,
        isBlocked: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            tickets: true,
            logeBookings: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas pobierania użytkowników" },
      { status: 500 },
    );
  }
}

// POST - Operacje na użytkownikach
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const body = await request.json();
    const { action, userId, data } = body;

    switch (action) {
      case "block":
        await prisma.user.update({
          where: { id: userId },
          data: { isBlocked: true },
        });
        return NextResponse.json({ message: "Użytkownik zablokowany" });

      case "unblock":
        await prisma.user.update({
          where: { id: userId },
          data: { isBlocked: false },
        });
        return NextResponse.json({ message: "Użytkownik odblokowany" });

      case "changeRole":
        const roleSchema = z.enum(["USER", "VIP", "ADMIN", "BOUNCER"]);
        const validatedRole = roleSchema.parse(data.role);

        await prisma.user.update({
          where: { id: userId },
          data: { role: validatedRole },
        });
        return NextResponse.json({ message: "Rola zmieniona" });

      case "delete":
        // Usuń wszystkie powiązane dane
        await prisma.$transaction([
          prisma.ticket.deleteMany({ where: { userId } }),
          prisma.logeBooking.deleteMany({ where: { userId } }),
          prisma.favorite.deleteMany({ where: { userId } }),
          prisma.emailVerification.deleteMany({ where: { userId } }),
          prisma.session.deleteMany({ where: { userId } }),
          prisma.account.deleteMany({ where: { userId } }),
          prisma.user.delete({ where: { id: userId } }),
        ]);
        return NextResponse.json({ message: "Użytkownik usunięty" });

      case "giveFreeTicket":
        const ticketSchema = z.object({
          eventId: z.string(),
          quantity: z.number().min(1).max(10),
          attendeeFirstName: z.string().optional(),
          attendeeLastName: z.string().optional(),
          isFree: z.boolean().optional(),
        });
        const validatedTicket = ticketSchema.parse(data);

        // Sprawdź czy event istnieje
        const event = await prisma.event.findUnique({
          where: { id: validatedTicket.eventId },
        });

        if (!event) {
          return NextResponse.json(
            { error: "Wydarzenie nie istnieje" },
            { status: 404 },
          );
        }

        // Utwórz bilety
        const { randomBytes } = await import("crypto");
        const purchaseId = randomBytes(8).toString("hex");
        
        for (let i = 0; i < validatedTicket.quantity; i++) {
          await prisma.ticket.create({
            data: {
              userId,
              eventId: validatedTicket.eventId,
              status: "ACTIVE",
              qrCode: randomBytes(16).toString("hex"),
              purchaseId: validatedTicket.quantity > 1 ? purchaseId : undefined,
              attendeeFirstName: validatedTicket.attendeeFirstName || undefined,
              attendeeLastName: validatedTicket.attendeeLastName || undefined,
              isFree: validatedTicket.isFree ?? true,
            },
          });
        }

        return NextResponse.json({
          message: `Przyznano ${validatedTicket.quantity} darmowych biletów`,
        });

      case "giveFreeLoge":
        const logeSchema = z.object({
          eventId: z.string(),
          logeType: z.enum(["GOLD", "DIAMOND"]),
          attendees: z.array(z.object({
            firstName: z.string().min(1),
            lastName: z.string().min(1),
          })).min(1),
        });
        const validatedLoge = logeSchema.parse(data);

        // Sprawdź czy event istnieje
        const logeEvent = await prisma.event.findUnique({
          where: { id: validatedLoge.eventId },
        });

        if (!logeEvent) {
          return NextResponse.json(
            { error: "Wydarzenie nie istnieje" },
            { status: 404 },
          );
        }

        const { randomBytes: logeRandomBytes } = await import("crypto");
        const logePurchaseId = logeRandomBytes(8).toString("hex");
        const logeQrCode = logeRandomBytes(16).toString("hex");

        // Utwórz rezerwację loży (darmową)
        await prisma.logeBooking.create({
          data: {
            userId,
            eventId: validatedLoge.eventId,
            logeType: validatedLoge.logeType,
            alcoholList: "[]",
            totalAlcoholPrice: 0,
            securityIncluded: false,
            securityPrice: 0,
            totalPrice: 0, // Darmowa loża
            qrCode: logeQrCode,
            attendees: JSON.stringify(validatedLoge.attendees),
            status: "ACTIVE",
          },
        });

        // Utwórz bilety VIP dla każdego uczestnika
        for (const attendee of validatedLoge.attendees) {
          await prisma.ticket.create({
            data: {
              userId,
              eventId: validatedLoge.eventId,
              logeType: validatedLoge.logeType,
              status: "ACTIVE",
              qrCode: logeRandomBytes(16).toString("hex"),
              purchaseId: logePurchaseId,
              attendeeFirstName: attendee.firstName,
              attendeeLastName: attendee.lastName,
              isFree: true,
            },
          });
        }

        // Dodaj punkty VIP
        await prisma.user.update({
          where: { id: userId },
          data: { vipPoints: { increment: 15 } },
        });

        // Zmniejsz dostępność lóż
        if (validatedLoge.logeType === "GOLD") {
          await prisma.event.update({
            where: { id: validatedLoge.eventId },
            data: { goldLogesAvailable: { decrement: 1 } },
          });
        } else {
          await prisma.event.update({
            where: { id: validatedLoge.eventId },
            data: { diamondLogesAvailable: { decrement: 1 } },
          });
        }

        return NextResponse.json({
          message: `Przyznano darmową lożę ${validatedLoge.logeType} z ${validatedLoge.attendees.length} biletami`,
        });

      case "edit":
        const editSchema = z.object({
          name: z.string().min(1).max(100).optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
        });
        const validatedEdit = editSchema.parse(data);

        // Sprawdź czy email nie jest już zajęty (jeśli zmieniany)
        if (validatedEdit.email) {
          const existingUser = await prisma.user.findUnique({
            where: { email: validatedEdit.email },
          });
          if (existingUser && existingUser.id !== userId) {
            return NextResponse.json(
              { error: "Ten adres email jest już zajęty" },
              { status: 400 },
            );
          }
        }

        await prisma.user.update({
          where: { id: userId },
          data: validatedEdit,
        });

        return NextResponse.json({
          message: "Dane użytkownika zaktualizowane",
        });

      default:
        return NextResponse.json({ error: "Nieznana akcja" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error performing user action:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas wykonywania akcji" },
      { status: 500 },
    );
  }
}

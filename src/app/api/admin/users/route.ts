import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import { getRequestMeta } from "@/lib/security/request-context";
import { writeAuditLog } from "@/lib/security/audit-log";

const userEditSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

const changeRoleSchema = z.object({
  role: z.enum(["USER", "VIP", "ADMIN", "SUPER_ADMIN", "BOUNCER"]),
  reauthPassword: z.string().min(1),
});

const freeTicketSchema = z.object({
  eventId: z.string(),
  quantity: z.number().min(1).max(10),
  attendeeFirstName: z.string().optional(),
  attendeeLastName: z.string().optional(),
});

const actionSchema = z.object({
  action: z.string(),
  userId: z.string(),
  data: z.any().optional(),
});

async function verifyReauth(actorId: string, password: string) {
  const actor = await prisma.user.findUnique({
    where: { id: actorId },
    select: { password: true },
  });

  if (!actor?.password) {
    return false;
  }

  return bcrypt.compare(password, actor.password);
}

async function isLastSuperAdmin(userId: string) {
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, isBlocked: true },
  });

  if (!target || target.role !== "SUPER_ADMIN") {
    return false;
  }

  const superAdminCount = await prisma.user.count({
    where: { role: "SUPER_ADMIN", isBlocked: false },
  });

  return superAdminCount <= 1;
}

function canManageTarget(actorRole: UserRole, targetRole: UserRole) {
  if (actorRole === "SUPER_ADMIN") {
    return true;
  }
  if (actorRole === "ADMIN") {
    return !["ADMIN", "SUPER_ADMIN"].includes(targetRole);
  }
  return false;
}

export async function GET(request: Request) {
  try {
    const auth = await requireAdmin();
    if (!auth) {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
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
        twoFactorEnabled: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            tickets: true,
            logeBookings: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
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

export async function POST(request: Request) {
  const meta = getRequestMeta(request);

  try {
    const auth = await requireAdmin();
    if (!auth) {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const parsed = actionSchema.parse(await request.json());
    const { action, userId, data } = parsed;

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        email: true,
        isBlocked: true,
        sessionVersion: true,
      },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "Użytkownik nie istnieje" }, { status: 404 });
    }

    if (!canManageTarget(auth.user.role, targetUser.role)) {
      return NextResponse.json({ error: "Brak uprawnień do modyfikacji tego konta" }, { status: 403 });
    }

    switch (action) {
      case "block": {
        if (await isLastSuperAdmin(userId)) {
          return NextResponse.json({ error: "Nie można zablokować ostatniego konta SUPER_ADMIN" }, { status: 400 });
        }

        await prisma.$transaction(async (tx) => {
          await tx.user.update({
            where: { id: userId },
            data: { isBlocked: true, sessionVersion: { increment: 1 } },
          });
          await tx.session.deleteMany({ where: { userId } });
          await writeAuditLog(
            {
              actorUserId: auth.user.id,
              actorEmail: auth.user.email,
              actorRole: auth.user.role,
              targetUserId: userId,
              resourceType: "user",
              resourceId: userId,
              operationType: "USER_BLOCK",
              oldValues: { isBlocked: targetUser.isBlocked, sessionVersion: targetUser.sessionVersion },
              newValues: { isBlocked: true, sessionVersion: targetUser.sessionVersion + 1 },
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
              endpoint: meta.endpoint,
              method: meta.method,
              requestId: meta.requestId,
              result: "SUCCESS",
            },
            tx,
          );
        });

        return NextResponse.json({ message: "Użytkownik zablokowany" });
      }

      case "unblock":
        await prisma.user.update({
          where: { id: userId },
          data: { isBlocked: false, sessionVersion: { increment: 1 } },
        });
        return NextResponse.json({ message: "Użytkownik odblokowany" });

      case "changeRole": {
        const roleData = changeRoleSchema.parse(data);
        const targetRole = roleData.role;

        if (!(await verifyReauth(auth.user.id, roleData.reauthPassword))) {
          return NextResponse.json({ error: "Ponowne uwierzytelnienie nie powiodło się" }, { status: 401 });
        }

        if (auth.user.id === userId && targetRole !== auth.user.role) {
          return NextResponse.json({ error: "Nie możesz samodzielnie zmienić własnych uprawnień" }, { status: 403 });
        }

        if (["ADMIN", "SUPER_ADMIN"].includes(targetRole) && auth.user.role !== "SUPER_ADMIN") {
          return NextResponse.json({ error: "Tylko SUPER_ADMIN może nadawać role administracyjne" }, { status: 403 });
        }

        if (targetUser.role === "SUPER_ADMIN" && targetRole !== "SUPER_ADMIN" && await isLastSuperAdmin(userId)) {
          return NextResponse.json({ error: "Nie można zdegradować ostatniego konta SUPER_ADMIN" }, { status: 400 });
        }

        await prisma.$transaction(async (tx) => {
          await tx.user.update({
            where: { id: userId },
            data: { role: targetRole, sessionVersion: { increment: 1 } },
          });
          await tx.session.deleteMany({ where: { userId } });
          await writeAuditLog(
            {
              actorUserId: auth.user.id,
              actorEmail: auth.user.email,
              actorRole: auth.user.role,
              targetUserId: userId,
              resourceType: "user",
              resourceId: userId,
              operationType: "USER_ROLE_CHANGE",
              oldValues: { role: targetUser.role },
              newValues: { role: targetRole },
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
              endpoint: meta.endpoint,
              method: meta.method,
              requestId: meta.requestId,
              result: "SUCCESS",
            },
            tx,
          );
        });
        return NextResponse.json({ message: "Rola zmieniona" });
      }

      case "delete":
        if (await isLastSuperAdmin(userId)) {
          return NextResponse.json({ error: "Nie można usunąć ostatniego konta SUPER_ADMIN" }, { status: 400 });
        }

        await prisma.$transaction(async (tx) => {
          await writeAuditLog(
            {
              actorUserId: auth.user.id,
              actorEmail: auth.user.email,
              actorRole: auth.user.role,
              targetUserId: userId,
              resourceType: "user",
              resourceId: userId,
              operationType: "USER_DELETE",
              oldValues: { role: targetUser.role, email: targetUser.email },
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
              endpoint: meta.endpoint,
              method: meta.method,
              requestId: meta.requestId,
              result: "SUCCESS",
            },
            tx,
          );

          await tx.ticket.deleteMany({ where: { userId } });
          await tx.logeBooking.deleteMany({ where: { userId } });
          await tx.favorite.deleteMany({ where: { userId } });
          await tx.emailVerification.deleteMany({ where: { userId } });
          await tx.session.deleteMany({ where: { userId } });
          await tx.account.deleteMany({ where: { userId } });
          await tx.user.delete({ where: { id: userId } });
        });
        return NextResponse.json({ message: "Użytkownik usunięty" });

      case "giveFreeTicket": {
        const validatedTicket = freeTicketSchema.parse(data);
        const event = await prisma.event.findUnique({
          where: { id: validatedTicket.eventId },
          select: { id: true, capacity: true },
        });
        if (!event) {
          return NextResponse.json({ error: "Wydarzenie nie istnieje" }, { status: 404 });
        }
        const soldTickets = await prisma.ticket.count({ where: { eventId: event.id } });
        if (soldTickets + validatedTicket.quantity > event.capacity) {
          return NextResponse.json({ error: "Brak wystarczającej liczby miejsc" }, { status: 400 });
        }

        const { randomBytes } = await import("crypto");
        const purchaseId = randomBytes(8).toString("hex");
        await prisma.$transaction(async (tx) => {
          for (let i = 0; i < validatedTicket.quantity; i++) {
            await tx.ticket.create({
              data: {
                userId,
                eventId: validatedTicket.eventId,
                status: "ACTIVE",
                qrCode: randomBytes(16).toString("hex"),
                purchaseId: validatedTicket.quantity > 1 ? purchaseId : undefined,
                attendeeFirstName: validatedTicket.attendeeFirstName || undefined,
                attendeeLastName: validatedTicket.attendeeLastName || undefined,
                isFree: true,
              },
            });
          }
          await writeAuditLog(
            {
              actorUserId: auth.user.id,
              actorEmail: auth.user.email,
              actorRole: auth.user.role,
              targetUserId: userId,
              resourceType: "ticket",
              resourceId: validatedTicket.eventId,
              operationType: "ADMIN_FREE_TICKET_CREATE",
              newValues: { quantity: validatedTicket.quantity, eventId: validatedTicket.eventId },
              ipAddress: meta.ipAddress,
              userAgent: meta.userAgent,
              endpoint: meta.endpoint,
              method: meta.method,
              requestId: meta.requestId,
              result: "SUCCESS",
            },
            tx,
          );
        });

        return NextResponse.json({
          message: `Przyznano ${validatedTicket.quantity} darmowych biletów`,
        });
      }

      case "giveVIPTicket":
        if (auth.user.role !== "SUPER_ADMIN") {
          return NextResponse.json({ error: "Tylko SUPER_ADMIN może przyznawać bilety VIP ręcznie." }, { status: 403 });
        }
        return NextResponse.json({ error: "Operacja tymczasowo wyłączona ze względów bezpieczeństwa." }, { status: 403 });

      case "edit": {
        const validatedEdit = userEditSchema.parse(data);
        if (validatedEdit.email) {
          const existingUser = await prisma.user.findUnique({
            where: { email: validatedEdit.email.toLowerCase() },
            select: { id: true },
          });
          if (existingUser && existingUser.id !== userId) {
            return NextResponse.json({ error: "Ten adres email jest już zajęty" }, { status: 400 });
          }
        }
        await prisma.user.update({
          where: { id: userId },
          data: { ...validatedEdit, email: validatedEdit.email?.toLowerCase() },
        });
        return NextResponse.json({ message: "Dane użytkownika zaktualizowane" });
      }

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

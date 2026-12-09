import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdmin();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const updateSchema = z.object({
      role: z
        .enum(["USER", "VIP", "ADMIN", "SUPER_ADMIN", "BOUNCER"])
        .optional(),
      name: z.string().min(1).max(100).optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      isBlocked: z.boolean().optional(),
      isVerified: z.boolean().optional(),
    });

    const validatedData = updateSchema.parse(body);
    const targetUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, sessionVersion: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (
      validatedData.role &&
      ["ADMIN", "SUPER_ADMIN"].includes(validatedData.role) &&
      auth.user.role !== "SUPER_ADMIN"
    ) {
      return NextResponse.json(
        { error: "Tylko SUPER_ADMIN może nadawać role administracyjne" },
        { status: 403 },
      );
    }

    if (
      validatedData.role === "SUPER_ADMIN" &&
      auth.user.role !== "SUPER_ADMIN"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (validatedData.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: validatedData.email },
      });
      if (existingUser && existingUser.id !== id) {
        return NextResponse.json(
          { error: "Ten adres email jest już zajęty" },
          { status: 400 },
        );
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...validatedData,
        sessionVersion:
          validatedData.role !== undefined ||
          validatedData.isBlocked !== undefined
            ? { increment: 1 }
            : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isBlocked: true,
        isVerified: true,
        twoFactorEnabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Error updating user:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Nieprawidłowe dane", details: error.issues },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdmin();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const target = await prisma.user.findUnique({
      where: { id },
      select: { role: true, isBlocked: true },
    });

    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (
      (target.role === "ADMIN" || target.role === "SUPER_ADMIN") &&
      auth.user.role !== "SUPER_ADMIN"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.$transaction([
      prisma.ticket.deleteMany({ where: { userId: id } }),
      prisma.logeBooking.deleteMany({ where: { userId: id } }),
      prisma.favorite.deleteMany({ where: { userId: id } }),
      prisma.emailVerification.deleteMany({ where: { userId: id } }),
      prisma.session.deleteMany({ where: { userId: id } }),
      prisma.account.deleteMany({ where: { userId: id } }),
      prisma.user.delete({ where: { id } }),
    ]);

    return NextResponse.json({ message: "Użytkownik usunięty pomyślnie" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/guards";
import { resolveEffectiveUserId } from "@/lib/auth/impersonation";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: (await resolveEffectiveUserId(auth.user)).effectiveUserId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        password: true,
        tickets: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            attendeeFirstName: true,
            attendeeLastName: true,
            event: {
              select: {
                id: true,
                title: true,
                date: true,
                location: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      hasPassword: !!user.password,
      tickets: user.tickets,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

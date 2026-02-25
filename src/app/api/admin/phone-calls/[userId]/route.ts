import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// PATCH - Oznacz jako zadzwoniono / odznacz
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Brak dostępu" }, { status: 403 });
    }

    const { userId } = await params;
    const body = await req.json().catch(() => ({}));
    const called = body.called ?? true;

    await prisma.user.update({
      where: { id: userId },
      data: {
        lastCallAt: called ? new Date() : null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating call status:", error);
    return NextResponse.json(
      { error: "Wystąpił błąd podczas aktualizacji" },
      { status: 500 }
    );
  }
}

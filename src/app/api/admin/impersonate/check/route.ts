import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const impersonateUserId = cookieStore.get("impersonate_user_id")?.value;
    const impersonateAdminId = cookieStore.get("impersonate_admin_id")?.value;

    if (!impersonateUserId || !impersonateAdminId) {
      return NextResponse.json({ impersonating: false });
    }

    // Pobierz dane użytkownika jako którego jesteśmy zalogowani
    const user = await prisma.user.findUnique({
      where: { id: impersonateUserId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ impersonating: false });
    }

    return NextResponse.json({
      impersonating: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Error checking impersonation:", error);
    return NextResponse.json({ impersonating: false });
  }
}

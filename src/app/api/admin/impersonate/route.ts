import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Tylko admin może się logować jako inni użytkownicy
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: { id: true, role: true },
    });

    if (adminUser?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { userId } = await req.json();

    // Sprawdź czy użytkownik istnieje
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "Użytkownik nie istnieje" },
        { status: 404 },
      );
    }

    // Utwórz response z cookie impersonation
    const response = NextResponse.json({ 
      success: true,
      user: targetUser 
    });

    // Ustaw cookie z ID użytkownika jako którego się logujemy i admina
    response.cookies.set("impersonate_user_id", targetUser.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 godziny
      path: "/",
    });

    response.cookies.set("impersonate_admin_id", adminUser.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Error during impersonation:", error);
    return NextResponse.json(
      { error: "Failed to impersonate user" },
      { status: 500 },
    );
  }
}

// Endpoint do zakończenia impersonation
export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ success: true });
  
  response.cookies.delete("impersonate_user_id");
  response.cookies.delete("impersonate_admin_id");
  
  return response;
}

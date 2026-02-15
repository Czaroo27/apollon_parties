import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

// DELETE - Usuń bilet
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: ticketId } = await params;

    // Sprawdź czy jesteśmy w trybie impersonation
    const cookieStore = await cookies();
    const impersonateUserId = cookieStore.get("impersonate_user_id")?.value;
    const impersonateAdminId = cookieStore.get("impersonate_admin_id")?.value;

    let userId: string;
    let isAdmin = false;
    
    if (impersonateUserId && impersonateAdminId) {
      // Admin w trybie impersonation
      userId = impersonateUserId;
      isAdmin = true;
    } else {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, role: true },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      
      userId = user.id;
      isAdmin = user.role === "ADMIN";
    }

    // Pobierz bilet
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      select: {
        id: true,
        userId: true,
        status: true,
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "Bilet nie istnieje" }, { status: 404 });
    }

    // Sprawdź uprawnienia - tylko właściciel biletu lub admin może usunąć
    if (ticket.userId !== userId && !isAdmin) {
      return NextResponse.json({ error: "Brak uprawnień" }, { status: 403 });
    }

    // Nie można usunąć wykorzystanego biletu (chyba że admin)
    if (ticket.status === "USED" && !isAdmin) {
      return NextResponse.json(
        { error: "Nie można usunąć wykorzystanego biletu" },
        { status: 400 }
      );
    }

    // Usuń bilet (kaskadowo usuwa też edit requests)
    await prisma.ticket.delete({
      where: { id: ticketId },
    });

    return NextResponse.json({ message: "Bilet usunięty" });
  } catch (error) {
    console.error("Error deleting ticket:", error);
    return NextResponse.json(
      { error: "Failed to delete ticket" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// PUT - Zaakceptuj lub odrzuć żądanie edycji
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, role: true },
    });

    if (admin?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 },
      );
    }

    const { id: requestId } = await params;
    const data = await req.json();

    const { action } = data; // "approve" lub "reject"

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be 'approve' or 'reject'" },
        { status: 400 },
      );
    }

    // Pobierz żądanie edycji
    const editRequest = await prisma.ticketEditRequest.findUnique({
      where: { id: requestId },
      include: {
        ticket: true,
      },
    });

    if (!editRequest) {
      return NextResponse.json(
        { error: "Edit request not found" },
        { status: 404 },
      );
    }

    if (editRequest.status !== "PENDING") {
      return NextResponse.json(
        { error: "This request has already been processed" },
        { status: 400 },
      );
    }

    if (action === "approve") {
      // Zaktualizuj bilet i żądanie edycji w transakcji
      await prisma.$transaction([
        prisma.ticket.update({
          where: { id: editRequest.ticketId },
          data: {
            attendeeFirstName: editRequest.newFirstName,
            attendeeLastName: editRequest.newLastName,
          },
        }),
        prisma.ticketEditRequest.update({
          where: { id: requestId },
          data: {
            status: "APPROVED",
            reviewedBy: admin.id,
            reviewedAt: new Date(),
          },
        }),
      ]);

      console.log(
        `✅ Approved edit request ${requestId} for ticket ${editRequest.ticketId}`,
      );

      return NextResponse.json({
        success: true,
        message: "Edit request approved and ticket updated",
      });
    } else {
      // Odrzuć żądanie
      await prisma.ticketEditRequest.update({
        where: { id: requestId },
        data: {
          status: "REJECTED",
          reviewedBy: admin.id,
          reviewedAt: new Date(),
        },
      });

      console.log(`❌ Rejected edit request ${requestId}`);

      return NextResponse.json({
        success: true,
        message: "Edit request rejected",
      });
    }
  } catch (error) {
    console.error("Error processing edit request:", error);
    return NextResponse.json(
      { error: "Failed to process edit request" },
      { status: 500 },
    );
  }
}

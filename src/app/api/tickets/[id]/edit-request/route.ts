import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

// POST - Utwórz żądanie edycji biletu
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { id: ticketId } = await params;
    const data = await req.json();

    // Sprawdź czy bilet istnieje i należy do użytkownika
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      select: {
        userId: true,
        attendeeFirstName: true,
        attendeeLastName: true,
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    if (ticket.userId !== user.id) {
      return NextResponse.json(
        { error: "Not authorized to edit this ticket" },
        { status: 403 },
      );
    }

    // Walidacja danych
    if (!data.newFirstName?.trim() || !data.newLastName?.trim()) {
      return NextResponse.json(
        { error: "First and last names are required" },
        { status: 400 },
      );
    }

    // Sprawdź czy nie ma już oczekującego żądania edycji
    const existingRequest = await prisma.ticketEditRequest.findFirst({
      where: {
        ticketId,
        status: "PENDING",
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: "There is already a pending edit request for this ticket" },
        { status: 400 },
      );
    }

    // Utwórz żądanie edycji
    const editRequest = await prisma.ticketEditRequest.create({
      data: {
        ticketId,
        userId: user.id,
        oldFirstName: ticket.attendeeFirstName,
        oldLastName: ticket.attendeeLastName,
        newFirstName: data.newFirstName.trim(),
        newLastName: data.newLastName.trim(),
        reason: data.reason?.trim() || null,
        status: "PENDING",
      },
    });

    console.log(
      `✅ Created edit request for ticket ${ticketId} by user ${user.id}`,
    );

    return NextResponse.json(
      {
        success: true,
        message:
          "Edit request submitted successfully. Waiting for admin approval.",
        requestId: editRequest.id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating edit request:", error);
    return NextResponse.json(
      { error: "Failed to create edit request" },
      { status: 500 },
    );
  }
}

import type { Ticket } from "@prisma/client";

export function isRevenueTicket(
  ticket: Pick<Ticket, "isFree" | "logeType" | "status">,
): boolean {
  return (
    !ticket.isFree &&
    !ticket.logeType &&
    (ticket.status === "ACTIVE" || ticket.status === "USED")
  );
}

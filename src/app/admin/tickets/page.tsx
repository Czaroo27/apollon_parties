"use client";

import { useEffect, useState } from "react";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  capacity: number;
  price: number;
  status: string;
  _count: {
    tickets: number;
  };
}

interface Ticket {
  id: string;
  qrCode: string;
  isFree: boolean;
  status: "ACTIVE" | "USED" | "CANCELLED";
  logeType: "GOLD" | "DIAMOND" | null;
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
}

export default function AdminTicketsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "USED" | "CANCELLED" | "GIFTED">(
    "ALL",
  );
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null);
  const [deletingTicketId, setDeletingTicketId] = useState<string | null>(null);
  const [changingTypeTicketId, setChangingTypeTicketId] = useState<string | null>(null);
  const [openMenuTicketId, setOpenMenuTicketId] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch("/api/events");
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTicketsForEvent = async (eventId: string) => {
    try {
      setLoadingTickets(true);
      const response = await fetch(`/api/admin/tickets?eventId=${eventId}`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data.tickets || []);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleEventSelect = (event: Event) => {
    setSelectedEvent(event);
    fetchTicketsForEvent(event.id);
  };

  const updateTicketStatus = async (ticketId: string, newStatus: string) => {
    try {
      setUpdatingTicketId(ticketId);
      const response = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok && selectedEvent) {
        await fetchTicketsForEvent(selectedEvent.id);
      } else {
        console.error("Failed to update ticket");
      }
    } catch (error) {
      console.error("Error updating ticket:", error);
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const updateTicketLogeType = async (ticketId: string, logeType: "GOLD" | "DIAMOND") => {
    try {
      setChangingTypeTicketId(ticketId);
      const response = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ logeType }),
      });

      if (response.ok && selectedEvent) {
        await fetchTicketsForEvent(selectedEvent.id);
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.error || "Nie udało się zmienić typu biletu");
      }
    } catch (error) {
      console.error("Error updating ticket type:", error);
      alert("Błąd podczas zmiany typu biletu");
    } finally {
      setChangingTypeTicketId(null);
    }
  };

  const deleteTicket = async (ticketId: string) => {
    if (!confirm("Czy na pewno chcesz USUNĄĆ ten bilet? Tej operacji nie można cofnąć!")) {
      return;
    }

    try {
      setDeletingTicketId(ticketId);
      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: "DELETE",
      });

      if (response.ok && selectedEvent) {
        await fetchTicketsForEvent(selectedEvent.id);
      } else {
        const data = await response.json();
        alert(data.error || "Nie udało się usunąć biletu");
      }
    } catch (error) {
      console.error("Error deleting ticket:", error);
      alert("Błąd podczas usuwania biletu");
    } finally {
      setDeletingTicketId(null);
    }
  };

  const filteredTickets = tickets.filter((ticket) =>
    filter === "GIFTED" ? ticket.isFree : filter === "ALL" || ticket.status === filter,
  );

  const stats = {
    total: tickets.length,
    active: tickets.filter((t) => t.status === "ACTIVE").length,
    used: tickets.filter((t) => t.status === "USED").length,
    cancelled: tickets.filter((t) => t.status === "CANCELLED").length,
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <div className='text-white/60'>Ładowanie...</div>
      </div>
    );
  }

  // Widok wyboru wydarzenia
  if (!selectedEvent) {
    return (
      <div>
        {/* Header */}
        <div className='mb-8'>
          <h1
            className='text-4xl md:text-5xl font-light text-white mb-2'
            style={{ fontFamily: "Georgia, serif" }}
          >
            Bilety
          </h1>
          <p className='text-white/60 font-light'>
            Wybierz wydarzenie, aby zobaczyć bilety
          </p>
        </div>

        {/* Events List */}
        <div className='space-y-4'>
          {events.map((event) => (
            <button
              key={event.id}
              onClick={() => handleEventSelect(event)}
              className='w-full block border border-white/10 hover:border-white/30 transition-all duration-300 group text-left'
            >
              <div className='p-6 flex items-center justify-between'>
                <div className='flex-1'>
                  <h3 className='text-2xl font-light text-white mb-2 group-hover:text-white/80 transition-colors'>
                    {event.title}
                  </h3>
                  <div className='flex flex-wrap items-center gap-6 text-sm text-white/60'>
                    <div className='flex items-center gap-2'>
                      <svg
                        className='w-4 h-4'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
                        />
                      </svg>
                      <span>
                        {new Date(event.date).toLocaleDateString("pl-PL")}
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <svg
                        className='w-4 h-4'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
                        />
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
                        />
                      </svg>
                      <span>{event.location}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <svg
                        className='w-4 h-4'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z'
                        />
                      </svg>
                      <span>{event._count?.tickets || 0} biletów</span>
                    </div>
                  </div>
                </div>

                <svg
                  className='w-6 h-6 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 5l7 7-7 7'
                  />
                </svg>
              </div>
            </button>
          ))}
        </div>

        {events.length === 0 && (
          <div className='text-center py-20'>
            <p className='text-white/40 font-light'>Brak wydarzeń</p>
          </div>
        )}
      </div>
    );
  }

  // Widok biletów dla wybranego wydarzenia
  return (
    <div>
      {/* Header */}
      <div className='mb-8'>
        <button
          onClick={() => setSelectedEvent(null)}
          className='inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-4'
        >
          <svg
            className='w-5 h-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M15 19l-7-7 7-7'
            />
          </svg>
          <span className='text-sm font-light'>Zmień wydarzenie</span>
        </button>

        <h1
          className='text-4xl md:text-5xl font-light text-white mb-2'
          style={{ fontFamily: "Georgia, serif" }}
        >
          {selectedEvent.title}
        </h1>
        <div className='flex flex-wrap items-center gap-6 text-sm text-white/60 mb-8'>
          <div className='flex items-center gap-2'>
            <svg
              className='w-4 h-4'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
              />
            </svg>
            <span>
              {new Date(selectedEvent.date).toLocaleDateString("pl-PL")}
            </span>
          </div>
          <div className='flex items-center gap-2'>
            <svg
              className='w-4 h-4'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
              />
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
              />
            </svg>
            <span>{selectedEvent.location}</span>
          </div>
        </div>
      </div>

      {loadingTickets ? (
        <div className='text-center py-20'>
          <div className='text-white/60'>Ładowanie biletów...</div>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-12'>
            <div className='border border-white/10 p-6'>
              <div className='text-3xl font-light text-white mb-1'>
                {stats.total}
              </div>
              <div className='text-sm text-white/40'>Wszystkie</div>
            </div>
            <div className='border border-white/10 p-6'>
              <div className='text-3xl font-light text-white mb-1'>
                {stats.active}
              </div>
              <div className='text-sm text-white/40'>Aktywne</div>
            </div>
            <div className='border border-white/10 p-6'>
              <div className='text-3xl font-light text-white mb-1'>
                {stats.used}
              </div>
              <div className='text-sm text-white/40'>Użyte</div>
            </div>
            <div className='border border-white/10 p-6'>
              <div className='text-3xl font-light text-white mb-1'>
                {stats.cancelled}
              </div>
              <div className='text-sm text-white/40'>Anulowane</div>
            </div>
          </div>

          {/* Filters */}
          <div className='flex flex-wrap gap-2 mb-8'>
            {(["ALL", "ACTIVE", "USED", "CANCELLED", "GIFTED"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 text-sm font-light transition-all ${
                  filter === status
                    ? "bg-white text-black"
                    : "border border-white/20 text-white/60 hover:text-white hover:border-white/40"
                }`}
              >
                {status === "ALL"
                  ? "Wszystkie"
                  : status === "ACTIVE"
                    ? "Aktywne"
                    : status === "USED"
                      ? "Użyte"
                      : status === "GIFTED"
                        ? "Podarowane"
                        : "Anulowane"}
              </button>
            ))}
          </div>

          {/* Tickets List */}
          <div className='space-y-2'>
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className='border border-white/10 p-6 hover:border-white/20 transition-colors'
              >
                <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-4'>
                  <div className='flex-1'>
                    <div className='text-white font-light mb-1'>
                      {ticket.user.name || ticket.user.email}
                      {ticket.isFree ? (
                        <span className='ml-2 text-xs text-emerald-300'>Podarowany</span>
                      ) : null}
                    </div>
                    <div className='text-sm text-white/40'>
                      {ticket.user.email}
                    </div>
                  </div>

                  <div className='flex flex-wrap items-center gap-4'>
                    <div className='text-sm text-white/40'>
                      {new Date(ticket.createdAt).toLocaleDateString("pl-PL")}
                    </div>
                    {ticket.status === "ACTIVE" && (
                      <div className='relative'>
                        <button
                          onClick={() =>
                            setOpenMenuTicketId(openMenuTicketId === ticket.id ? null : ticket.id)
                          }
                          className='p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors'
                          aria-label='Menu'
                        >
                          <span className='text-lg leading-none'>⋯</span>
                        </button>
                        {openMenuTicketId === ticket.id && (
                          <>
                            <div
                              className='fixed inset-0 z-10'
                              onClick={() => setOpenMenuTicketId(null)}
                            />
                            <div className='absolute right-0 top-full mt-1 z-20 bg-black border border-white/20 py-1 min-w-[180px]'>
                              <button
                                onClick={() => {
                                  updateTicketLogeType(ticket.id, "GOLD");
                                  setOpenMenuTicketId(null);
                                }}
                                disabled={
                                  changingTypeTicketId === ticket.id ||
                                  updatingTicketId === ticket.id ||
                                  deletingTicketId === ticket.id
                                }
                                className='w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50'
                              >
                                Zmień na loża GOLD
                              </button>
                              <button
                                onClick={() => {
                                  updateTicketLogeType(ticket.id, "DIAMOND");
                                  setOpenMenuTicketId(null);
                                }}
                                disabled={
                                  changingTypeTicketId === ticket.id ||
                                  updatingTicketId === ticket.id ||
                                  deletingTicketId === ticket.id
                                }
                                className='w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50'
                              >
                                Zmień na loża DIAMOND
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    <div
                      className={`px-3 py-1 text-xs font-light ${
                        ticket.status === "ACTIVE"
                          ? "bg-white/10 text-white"
                          : ticket.status === "USED"
                            ? "bg-white/5 text-white/40"
                            : "bg-black/40 text-white/30"
                      }`}
                    >
                      {ticket.status === "ACTIVE"
                        ? "Aktywny"
                        : ticket.status === "USED"
                          ? "Użyty"
                          : "Anulowany"}
                    </div>

                    {/* Action Buttons */}
                    <div className='flex gap-2'>
                      {ticket.status === "ACTIVE" && (
                        <>
                          <button
                            onClick={() =>
                              updateTicketStatus(ticket.id, "USED")
                            }
                            disabled={updatingTicketId === ticket.id || deletingTicketId === ticket.id}
                            className='px-3 py-1 text-xs font-light border border-white/20 text-white hover:bg-white hover:text-black transition-colors disabled:opacity-50'
                          >
                            Użyj
                          </button>
                          <button
                            onClick={() =>
                              updateTicketStatus(ticket.id, "CANCELLED")
                            }
                            disabled={updatingTicketId === ticket.id || deletingTicketId === ticket.id}
                            className='px-3 py-1 text-xs font-light border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-colors disabled:opacity-50'
                          >
                            Anuluj
                          </button>
                        </>
                      )}
                      {(ticket.status === "USED" ||
                        ticket.status === "CANCELLED") && (
                        <button
                          onClick={() =>
                            updateTicketStatus(ticket.id, "ACTIVE")
                          }
                          disabled={updatingTicketId === ticket.id || deletingTicketId === ticket.id}
                          className='px-3 py-1 text-xs font-light border border-white/20 text-white hover:bg-white hover:text-black transition-colors disabled:opacity-50'
                        >
                          Przywróć
                        </button>
                      )}
                      <button
                        onClick={() => deleteTicket(ticket.id)}
                        disabled={updatingTicketId === ticket.id || deletingTicketId === ticket.id}
                        className='px-3 py-1 text-xs font-light border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50'
                      >
                        {deletingTicketId === ticket.id ? "Usuwanie..." : "Usuń"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredTickets.length === 0 && (
            <div className='text-center py-20'>
              <p className='text-white/40 font-light'>Brak biletów</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

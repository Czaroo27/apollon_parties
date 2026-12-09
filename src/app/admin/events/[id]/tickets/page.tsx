"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface Ticket {
  id: string;
  qrCode: string;
  isFree: boolean;
  status: "ACTIVE" | "USED" | "CANCELLED";
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
}

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
}

export default function EventTicketsPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "USED" | "CANCELLED" | "GIFTED">(
    "ALL",
  );

  useEffect(() => {
    fetchEventAndTickets();
  }, [eventId]);

  const fetchEventAndTickets = async () => {
    try {
      // Fetch event details
      const eventResponse = await fetch(`/api/events/${eventId}`);
      if (eventResponse.ok) {
        const eventData = await eventResponse.json();
        setEvent(eventData);
      }

      // Fetch tickets for this event
      const ticketsResponse = await fetch(
        `/api/admin/tickets?eventId=${eventId}`,
      );
      if (ticketsResponse.ok) {
        const ticketsData = await ticketsResponse.json();
        setTickets(ticketsData.tickets || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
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
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white/60'>Ładowanie...</div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-black'>
      <div className='max-w-7xl mx-auto px-6 py-12'>
        {/* Header */}
        <div className='mb-12'>
          <Link
            href='/admin/events'
            className='inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-6'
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
            <span className='text-sm font-light'>Wszystkie wydarzenia</span>
          </Link>

          {event && (
            <>
              <h1
                className='text-4xl md:text-5xl font-light text-white mb-2'
                style={{ fontFamily: "Georgia, serif" }}
              >
                {event.title}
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
              </div>
            </>
          )}
        </div>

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
              <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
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

                <div className='flex items-center gap-6'>
                  <div className='text-sm text-white/40'>
                    {new Date(ticket.createdAt).toLocaleDateString("pl-PL")}
                  </div>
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
      </div>
    </div>
  );
}

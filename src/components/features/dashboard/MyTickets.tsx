"use client";

import { useState, useEffect } from "react";
import QRCode from "react-qr-code";

type Ticket = {
  id: string;
  qrCode: string;
  status: "ACTIVE" | "USED" | "CANCELLED";
  createdAt: Date | string;
  event: {
    id: string;
    title: string;
    date: Date | string;
    location: string;
    image: string | null;
    price: number;
  };
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return (
        <span className='px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full border border-green-500/30'>
          Aktywny
        </span>
      );
    case "USED":
      return (
        <span className='px-3 py-1 bg-white/10 text-white/40 text-xs font-semibold rounded-full border border-white/10'>
          Wykorzystany
        </span>
      );
    case "CANCELLED":
      return (
        <span className='px-3 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full border border-red-500/30'>
          Anulowany
        </span>
      );
    default:
      return null;
  }
};

export const MyTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/tickets");
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-white/60'>Ładowanie biletów...</div>
      </div>
    );
  }

  const activeTickets = tickets.filter((t) => t.status === "ACTIVE");
  const totalSpent = tickets.reduce((sum, t) => sum + Number(t.event.price), 0);

  return (
    <div className='space-y-6 md:space-y-8'>
      <div>
        <h1 className='text-2xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
          Moje Bilety
        </h1>
        <p className='text-sm md:text-base text-white/60'>
          Zarządzaj swoimi biletami i uzyskaj dostęp do wydarzeń
        </p>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-3 gap-3 md:gap-4'>
        <div className='bg-white/5 rounded-lg border border-white/10 p-3 md:p-6'>
          <div className='text-2xl md:text-3xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
            {activeTickets.length}
          </div>
          <div className='text-xs md:text-sm text-white/60'>Aktywne Bilety</div>
        </div>
        <div className='bg-white/5 rounded-lg border border-white/10 p-3 md:p-6'>
          <div className='text-2xl md:text-3xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
            {tickets.length}
          </div>
          <div className='text-xs md:text-sm text-white/60'>
            Wszystkie Bilety
          </div>
        </div>
        <div className='bg-white/5 rounded-lg border border-white/10 p-3 md:p-6'>
          <div className='text-xl md:text-3xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
            {totalSpent.toLocaleString()} PLN
          </div>
          <div className='text-xs md:text-sm text-white/60'>Łącznie Wydano</div>
        </div>
      </div>

      {/* Tickets List */}
      <div className='space-y-4'>
        {tickets.length === 0 && (
          <div className='text-center py-12 text-white/40'>
            <svg
              className='w-16 h-16 mx-auto mb-4 opacity-20'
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
            <p>Nie masz jeszcze żadnych biletów.</p>
          </div>
        )}

        {tickets.map((ticket) => {
          const eventDate = new Date(ticket.event.date);
          const formattedDate = eventDate.toLocaleDateString("pl-PL", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <div
              key={ticket.id}
              className={`bg-gradient-to-br from-white/10 to-white/5 rounded-lg border overflow-hidden ${
                ticket.status === "ACTIVE"
                  ? "border-white/20"
                  : "border-white/10 opacity-60"
              }`}
            >
              <div className='p-4 md:p-8'>
                {/* Header */}
                <div className='flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4 md:mb-6'>
                  <div>
                    <h3 className='text-2xl md:text-3xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
                      {ticket.event.title}
                    </h3>
                    <p className='text-white/40 text-xs md:text-sm tracking-wider'>
                      #{ticket.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <div className='flex gap-2 flex-wrap'>
                    {getStatusBadge(ticket.status)}
                  </div>
                </div>

                {/* Details */}
                <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6 pb-4 md:pb-6 border-b border-white/10'>
                  <div>
                    <p className='text-white/40 text-xs uppercase tracking-wider mb-1'>
                      Data i Godzina
                    </p>
                    <p className='text-white font-medium'>{formattedDate}</p>
                    <p className='text-white/60 text-sm'>{formattedTime}</p>
                  </div>
                  <div>
                    <p className='text-white/40 text-xs uppercase tracking-wider mb-1'>
                      Lokalizacja
                    </p>
                    <p className='text-white font-medium'>
                      {ticket.event.location}
                    </p>
                  </div>
                  <div>
                    <p className='text-white/40 text-xs uppercase tracking-wider mb-1'>
                      Cena
                    </p>
                    <p className='text-white font-medium text-xl'>
                      {ticket.event.price} PLN
                    </p>
                  </div>
                </div>

                {/* QR Code Section */}
                {ticket.status === "ACTIVE" && (
                  <div className='flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4'>
                    <div className='flex items-center gap-4'>
                      <div className='w-20 h-20 md:w-24 md:h-24 bg-white p-2 rounded flex items-center justify-center flex-shrink-0'>
                        <QRCode value={ticket.qrCode} size={80} />
                      </div>
                      <div>
                        <p className='text-white font-medium mb-1 text-sm md:text-base'>
                          Kod QR
                        </p>
                        <p className='text-white/60 text-xs md:text-sm'>
                          Pokaż przy wejściu
                        </p>
                      </div>
                    </div>
                    <div className='flex gap-2 w-full sm:w-auto'>
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className='flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 bg-white text-black rounded-lg font-semibold hover:bg-white/90 transition-colors text-xs md:text-sm uppercase tracking-wider'
                      >
                        Pokaż QR
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Modal */}
      {selectedTicket && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm'
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className='bg-white rounded-2xl p-8 max-w-md w-full'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='text-center mb-6'>
              <h3 className='text-2xl font-bold text-black mb-2 font-[family-name:var(--font-heading)]'>
                {selectedTicket.event.title}
              </h3>
              <p className='text-black/60 text-sm'>
                #{selectedTicket.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
            <div className='bg-black/5 p-6 rounded-xl mb-6 flex justify-center'>
              <QRCode value={selectedTicket.qrCode} size={200} />
            </div>
            <p className='text-center text-black/60 text-sm mb-4'>
              Pokaż ten kod przy wejściu na wydarzenie
            </p>
            <button
              onClick={() => setSelectedTicket(null)}
              className='w-full py-3 bg-black text-white rounded-lg font-semibold hover:bg-black/90 transition-colors'
            >
              Zamknij
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

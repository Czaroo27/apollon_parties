"use client";

import { useState, useEffect } from "react";
import QRCode from "react-qr-code";

type LogeBooking = {
  id: string;
  qrCode: string;
  status: "ACTIVE" | "USED" | "CANCELLED";
  logeType: "GOLD" | "DIAMOND";
  alcoholType: string;
  alcoholPrice: number;
  totalPrice: number;
  attendees: string; // JSON string
  comment: string | null;
  createdAt: Date | string;
  event: {
    title: string;
    date: Date | string;
    location: string;
    image: string | null;
  };
};

export const MyLogeBookings = () => {
  const [bookings, setBookings] = useState<LogeBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<LogeBooking | null>(
    null,
  );

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/loges");
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "text-green-400 bg-green-500/10 border-green-500/20";
      case "USED":
        return "text-white/40 bg-white/5 border-white/10";
      case "CANCELLED":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      default:
        return "text-white/40 bg-white/5 border-white/10";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "AKTYWNA";
      case "USED":
        return "WYKORZYSTANA";
      case "CANCELLED":
        return "ANULOWANA";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-white/60 font-light'>Ładowanie rezerwacji...</div>
      </div>
    );
  }

  return (
    <div className='space-y-12'>
      {/* Header */}
      <div className='space-y-4'>
        <div className='inline-block'>
          <div className='text-xs tracking-[0.3em] text-white/30 mb-2'>
            VIP LOUNGE
          </div>
          <div className='w-12 h-px bg-white/20' />
        </div>
        <h1 className='text-4xl md:text-6xl font-light tracking-[0.15em] text-white'>
          TWOJE LOŻE
        </h1>
        <div className='text-white/40 text-sm'>
          {bookings.length} rezerwacji
        </div>
      </div>

      {/* Bookings List */}
      <div className='space-y-6'>
        {bookings.length === 0 && (
          <div className='py-24 text-center'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
            <p className='text-white/30 font-light tracking-wide'>
              Nie masz jeszcze żadnych rezerwacji lóż
            </p>
          </div>
        )}

        {bookings.map((booking) => {
          const eventDate = new Date(booking.event.date);
          const formattedDate = eventDate.toLocaleDateString("pl-PL", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
            hour: "2-digit",
            minute: "2-digit",
          });

          let attendeesList: Array<{ firstName: string; lastName: string }> =
            [];
          try {
            attendeesList = JSON.parse(booking.attendees);
          } catch (e) {
            console.error("Failed to parse attendees:", e);
          }

          return (
            <div
              key={booking.id}
              className='border border-white/10 hover:border-white/20 transition-all duration-500'
            >
              <div className='relative overflow-hidden'>
                {/* Background Image */}
                {booking.event.image && (
                  <div className='absolute inset-0 z-0'>
                    <div
                      className='absolute inset-0 bg-cover bg-center opacity-20'
                      style={{ backgroundImage: `url(${booking.event.image})` }}
                    />
                    <div className='absolute inset-0 bg-gradient-to-r from-black via-black/90 to-black' />
                  </div>
                )}

                {/* Content */}
                <div className='relative z-10 p-6 md:p-8'>
                  <div className='flex flex-col gap-6'>
                    {/* Header with Status */}
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-4'>
                        <div
                          className={`px-4 py-1.5 text-xs tracking-wider border ${
                            booking.logeType === "GOLD"
                              ? "text-yellow-400 bg-yellow-500/10 border-yellow-500/30"
                              : "text-purple-400 bg-purple-500/10 border-purple-500/30"
                          }`}
                        >
                          LOŻA {booking.logeType}
                        </div>
                        <div
                          className={`px-4 py-1.5 text-xs tracking-wider border ${getStatusColor(
                            booking.status,
                          )}`}
                        >
                          {getStatusText(booking.status)}
                        </div>
                      </div>
                    </div>

                    {/* Event Info */}
                    <div className='space-y-3'>
                      <div className='text-white/30 text-xs tracking-[0.2em]'>
                        {formattedDate} • {formattedTime}
                      </div>
                      <h2 className='text-2xl md:text-3xl font-light text-white'>
                        {booking.event.title}
                      </h2>
                      <div className='flex flex-wrap items-center gap-4 text-white/40 text-sm'>
                        <span className='flex items-center gap-1.5'>
                          <svg
                            className='w-3.5 h-3.5'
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
                          </svg>
                          {booking.event.location}
                        </span>
                        <span className='text-white/20'>•</span>
                        <span>{attendeesList.length} osób</span>
                      </div>
                    </div>

                    {/* Alcohol Info */}
                    <div className='bg-white/5 border border-white/10 p-4 space-y-2'>
                      <div className='text-xs tracking-wider text-white/40'>
                        WYBRANY ALKOHOL
                      </div>
                      <div className='flex items-center justify-between'>
                        <span className='text-lg font-light text-white'>
                          {booking.alcoholType}
                        </span>
                        <span className='text-lg font-light text-white'>
                          +{booking.alcoholPrice} PLN
                        </span>
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className='flex items-center justify-between pt-4 border-t border-white/10'>
                      <div className='text-right'>
                        <div className='text-xs text-white/40 uppercase tracking-wider mb-1'>
                          Całkowity koszt
                        </div>
                        <div className='text-3xl md:text-4xl font-light tabular-nums text-white'>
                          {booking.totalPrice}
                          <span className='text-lg text-white/40 ml-2'>
                            PLN
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className='px-6 py-3 text-xs tracking-[0.2em] bg-white text-black hover:bg-white/90 transition-colors'
                      >
                        POKAŻ QR
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Code Modal */}
      {selectedBooking && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90'
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className='bg-black border border-white/20 p-8 max-w-md w-full space-y-6'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='text-center space-y-4'>
              <h3 className='text-2xl font-light tracking-wide'>
                {selectedBooking.event.title}
              </h3>
              <div
                className={`inline-block px-4 py-1.5 text-xs tracking-wider ${
                  selectedBooking.logeType === "GOLD"
                    ? "text-yellow-400 bg-yellow-500/10 border border-yellow-500/30"
                    : "text-purple-400 bg-purple-500/10 border border-purple-500/30"
                }`}
              >
                LOŻA {selectedBooking.logeType}
              </div>
            </div>

            <div className='bg-white p-6 mx-auto w-fit'>
              <QRCode value={selectedBooking.qrCode} size={200} />
            </div>

            <div className='text-sm text-white/60 space-y-2 text-center'>
              <div className='text-xs tracking-wider text-white/40 mb-2'>
                ALKOHOL
              </div>
              <div className='text-white'>{selectedBooking.alcoholType}</div>
              {selectedBooking.comment && (
                <>
                  <div className='text-xs tracking-wider text-white/40 mt-4 mb-2'>
                    KOMENTARZ
                  </div>
                  <div className='text-white/60 text-xs italic'>
                    "{selectedBooking.comment}"
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className='w-full py-3 text-xs tracking-[0.2em] border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-colors'
            >
              ZAMKNIJ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

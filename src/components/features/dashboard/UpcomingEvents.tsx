"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Countdown, isEventSecret } from "@/components/ui/Countdown";

type Event = {
  id: string;
  title: string;
  description: string;
  date: Date | string;
  location: string;
  image: string | null;
  capacity: number;
  price: number;
  status: string;
  salesEnabled: boolean;
  isSecret?: boolean;
  revealAt?: string | null;
};

export const UpcomingEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events");
      if (res.ok) {
        const data = await res.json();
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const upcomingEvents = data.filter(
          (event: Event) =>
            (event.status === "ACTIVE" || event.status === "UPCOMING") &&
            new Date(event.date) >= startOfToday,
        );
        setEvents(upcomingEvents);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-white/60 font-light'>Ładowanie wydarzeń...</div>
      </div>
    );
  }

  return (
    <div className='space-y-16'>
      {/* Header */}
      <div className='space-y-4'>
        <div className='inline-block'>
          <div className='text-xs tracking-[0.3em] text-white/30 mb-2'>
            UPCOMING
          </div>
          <div className='w-12 h-px bg-white/20' />
        </div>
        <h1 className='text-4xl md:text-6xl font-light tracking-[0.15em] text-white'>
          WYDARZENIA
        </h1>
        <div className='text-white/40 text-sm'>
          {events.length} nadchodzących
        </div>
      </div>

      {/* Events List */}
      <div className='space-y-6'>
        {events.length === 0 && (
          <div className='py-24 text-center'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
            <p className='text-white/30 font-light tracking-wide'>
              Brak nadchodzących wydarzeń
            </p>
          </div>
        )}

        {events.map((event) => {
          const eventDate = new Date(event.date);
          const formattedDate = eventDate.toLocaleDateString("pl-PL", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
            hour: "2-digit",
            minute: "2-digit",
          });
          const secret = isEventSecret(event);

          return event.salesEnabled && !secret ? (
            <Link
              key={event.id}
              href={`/dashboard/buy/${event.id}`}
              className='group block border border-white/10 hover:border-white/20 transition-all duration-500'
            >
              <div className='relative overflow-hidden'>
                {/* Background Image with Gradient Fade */}
                {event.image && (
                  <div className='absolute inset-0 z-0'>
                    <div
                      className='absolute inset-0 bg-cover bg-center opacity-30 group-hover:opacity-40 transition-opacity duration-500'
                      style={{ backgroundImage: `url(${event.image})` }}
                    />
                    <div className='absolute inset-0 bg-gradient-to-r from-black/50 via-black/90 to-black' />
                  </div>
                )}
                {secret && (
                  <div className='absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-black/60 border border-white/20 z-10'>
                    <svg className='w-5 h-5 text-white/90' fill='none' stroke='currentColor' viewBox='0 0 24 24' strokeWidth={1.5}>
                      <path strokeLinecap='round' strokeLinejoin='round' d='M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z' />
                    </svg>
                  </div>
                )}

                {/* Content */}
                <div className='relative z-10 p-6 md:p-8'>
                  <div className='flex flex-col md:flex-row md:items-center justify-between gap-6'>
                    {/* Left: Event Info */}
                    <div className='space-y-3 flex-1'>
                      <div className='text-white/30 text-xs tracking-[0.2em]'>
                        {formattedDate} • {formattedTime}
                      </div>
                      <h2 className='text-2xl md:text-3xl font-light text-white group-hover:text-white/80 transition-colors'>
                        {secret ? "???" : event.title}
                      </h2>
                      {secret && event.revealAt && (
                        <Countdown revealAt={event.revealAt} label='Odsłonięcie za:' size='sm' />
                      )}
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
                          {event.location}
                        </span>
                        <span className='text-white/20'>•</span>
                        <span>Pojemność: {event.capacity} osób</span>
                      </div>
                    </div>

                    {/* Right: Price & CTA */}
                    {!secret && (
                      <div className='flex items-center gap-8 md:gap-12'>
                        <div className='text-right'>
                          <div className='text-4xl md:text-5xl font-light tabular-nums text-white'>
                            {event.price}
                            <span className='text-lg text-white/40 ml-2'>
                              PLN
                            </span>
                          </div>
                        </div>
                        <div className='text-xs tracking-[0.2em] text-white/60 group-hover:text-white transition-colors'>
                          KUP BILET →
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ) : secret ? (
            <div
              key={event.id}
              className='block border border-white/10 bg-black/50 cursor-not-allowed'
            >
              <div className='relative overflow-hidden'>
                {/* Background Image with Gradient Fade + Blur */}
                {event.image && (
                  <div className='absolute inset-0 z-0'>
                    <div
                      className='absolute inset-0 bg-cover bg-center opacity-20 blur-sm grayscale'
                      style={{ backgroundImage: `url(${event.image})` }}
                    />
                    <div className='absolute inset-0 bg-gradient-to-r from-black/50 via-black/90 to-black' />
                  </div>
                )}
                <div className='absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-black/60 border border-white/20 z-10'>
                  <svg className='w-5 h-5 text-white/90' fill='none' stroke='currentColor' viewBox='0 0 24 24' strokeWidth={1.5}>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z' />
                  </svg>
                </div>

                {/* Content */}
                <div className='relative z-10 p-6 md:p-8'>
                  <div className='flex flex-col md:flex-row md:items-center justify-between gap-6'>
                    {/* Left: Event Info */}
                    <div className='space-y-3 flex-1'>
                      <div className='flex items-center gap-3'>
                        <div className='text-white/30 text-xs tracking-[0.2em]'>
                          {formattedDate} • {formattedTime}
                        </div>
                        <div className='px-3 py-1 bg-white/10 border border-white/20 text-white/60 text-xs tracking-wider'>
                          WKRÓTCE
                        </div>
                      </div>
                      <h2 className='text-2xl md:text-3xl font-light text-white/80'>
                        ???
                      </h2>
                      {event.revealAt && (
                        <Countdown revealAt={event.revealAt} label='Odsłonięcie za:' size='sm' />
                      )}
                    </div>

                    {/* Right: Status */}
                    <div className='text-xs tracking-[0.2em] text-white/40'>
                      NIEDOSTĘPNE
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              key={event.id}
              className='block border border-red-500/20 bg-black/50 cursor-not-allowed'
            >
              <div className='relative overflow-hidden'>
                {/* Background Image with Gradient Fade */}
                {event.image && (
                  <div className='absolute inset-0 z-0'>
                    <div
                      className='absolute inset-0 bg-cover bg-center opacity-20'
                      style={{ backgroundImage: `url(${event.image})` }}
                    />
                    <div className='absolute inset-0 bg-gradient-to-r from-black/50 via-black/90 to-black' />
                  </div>
                )}

                {/* Content */}
                <div className='relative z-10 p-6 md:p-8'>
                  <div className='flex flex-col md:flex-row md:items-center justify-between gap-6'>
                    {/* Left: Event Info */}
                    <div className='space-y-3 flex-1'>
                      <div className='flex items-center gap-3'>
                        <div className='text-white/30 text-xs tracking-[0.2em]'>
                          {new Date(event.date).toLocaleDateString("pl-PL", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}{" "}
                          •{" "}
                          {new Date(event.date).toLocaleTimeString("pl-PL", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <div className='px-3 py-1 bg-red-500/20 border border-red-500/30 text-red-400 text-xs tracking-wider'>
                          SPRZEDAŻ WYŁĄCZONA
                        </div>
                      </div>
                      <h2 className='text-2xl md:text-3xl font-light text-white/50'>
                        {event.title}
                      </h2>
                      <div className='flex flex-wrap items-center gap-4 text-white/30 text-sm'>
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
                          {event.location}
                        </span>
                        <span className='text-white/20'>•</span>
                        <span>Pojemność: {event.capacity} osób</span>
                      </div>
                    </div>

                    {/* Right: Price & Status */}
                    <div className='flex items-center gap-8 md:gap-12'>
                      <div className='text-right'>
                        <div className='text-4xl md:text-5xl font-light tabular-nums text-white/50'>
                          {event.price}
                          <span className='text-lg text-white/30 ml-2'>
                            PLN
                          </span>
                        </div>
                      </div>
                      <div className='text-xs tracking-[0.2em] text-red-400'>
                        NIEDOSTĘPNE
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

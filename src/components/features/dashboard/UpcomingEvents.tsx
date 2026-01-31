"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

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
        // Filter tylko nadchodzące wydarzenia
        const upcomingEvents = data.filter(
          (event: Event) => event.status === "UPCOMING",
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
        <div className='text-white/60'>Ładowanie wydarzeń...</div>
      </div>
    );
  }

  return (
    <div className='space-y-6 md:space-y-8'>
      <div>
        <h1 className='text-2xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
          Nadchodzące Wydarzenia
        </h1>
        <p className='text-sm md:text-base text-white/60'>
          Odkryj ekskluzywne wydarzenia i zarezerwuj swoje miejsce
        </p>
      </div>

      {/* Events List */}
      <div className='space-y-4'>
        {events.length === 0 && (
          <div className='text-center py-12 text-white/40'>
            <p>Brak nadchodzących wydarzeń.</p>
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

          return (
            <div
              key={event.id}
              className='bg-white/5 rounded-lg border border-white/10 overflow-hidden hover:border-white/20 transition-all group'
            >
              <div className='flex flex-col sm:flex-row'>
                {/* Image */}
                <div className='w-full sm:w-48 h-48 flex-shrink-0 relative overflow-hidden'>
                  {event.image ? (
                    <>
                      <div
                        className='absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500'
                        style={{ backgroundImage: `url(${event.image})` }}
                      />
                      <div className='absolute inset-0 bg-gradient-to-r from-black/80 to-transparent' />
                    </>
                  ) : (
                    <div className='absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center'>
                      <svg
                        className='w-16 h-16 text-white/20'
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
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className='flex-1 p-6 flex flex-col justify-between'>
                  <div>
                    <h3 className='text-2xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
                      {event.title}
                    </h3>
                    <p className='text-white/60 text-sm mb-3 line-clamp-2'>
                      {event.description}
                    </p>
                    <div className='space-y-2 text-white/60 text-sm'>
                      <p className='flex items-center gap-2'>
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
                          {formattedDate} • {formattedTime}
                        </span>
                      </p>
                      <p className='flex items-center gap-2'>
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
                      </p>
                      <p className='flex items-center gap-2'>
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
                            d='M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z'
                          />
                        </svg>
                        <span>Pojemność: {event.capacity} osób</span>
                      </p>
                    </div>
                  </div>

                  <div className='flex items-center justify-between mt-4'>
                    <div>
                      <p className='text-white/60 text-sm'>Od</p>
                      <p className='text-3xl font-bold text-white font-[family-name:var(--font-heading)]'>
                        {event.price} PLN
                      </p>
                    </div>
                    <div className='flex gap-2'>
                      <button className='px-6 py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-colors'>
                        Szczegóły
                      </button>
                      <Link
                        href={`/dashboard/buy/${event.id}`}
                        className='px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-white/90 transition-colors inline-block'
                      >
                        Kup Bilet
                      </Link>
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

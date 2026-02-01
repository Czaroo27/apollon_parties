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
      <div className='border-t border-white/10 pt-12 space-y-8'>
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

          return (
            <Link
              key={event.id}
              href={`/dashboard/buy/${event.id}`}
              className='group block border border-white/10 hover:border-white/20 transition-all duration-500'
            >
              <div className='grid md:grid-cols-[300px,1fr] gap-0'>
                {/* Image */}
                <div className='relative aspect-[4/3] md:aspect-auto md:h-full overflow-hidden bg-black'>
                  {event.image ? (
                    <img
                      src={event.image}
                      alt={event.title}
                      className='absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
                    />
                  ) : (
                    <div className='absolute inset-0 flex items-center justify-center'>
                      <div className='text-white/20 text-xs tracking-[0.3em]'>
                        NO IMAGE
                      </div>
                    </div>
                  )}
                  <div className='absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-700' />
                </div>

                {/* Info */}
                <div className='p-8 flex flex-col justify-between'>
                  <div className='space-y-4'>
                    <div className='text-white/30 text-xs tracking-[0.2em]'>
                      {formattedDate} • {formattedTime}
                    </div>
                    <h2 className='text-3xl font-light tracking-wide'>
                      {event.title}
                    </h2>
                    <div className='text-white/40 text-sm space-y-1'>
                      <div>{event.location}</div>
                      <div>Pojemność: {event.capacity} osób</div>
                    </div>
                  </div>

                  <div className='flex items-end justify-between mt-8'>
                    <div>
                      <div className='text-white/30 text-xs mb-1'>Od</div>
                      <div className='text-3xl font-light tabular-nums'>
                        {event.price} PLN
                      </div>
                    </div>
                    <div className='text-xs tracking-[0.2em] text-white/60 group-hover:text-white transition-colors border-b border-white/20 group-hover:border-white pb-1'>
                      KUP BILET →
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

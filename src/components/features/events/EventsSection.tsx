"use client";

import Link from "next/link";
import { EventCard } from "./EventCard";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: string | null;
  price: number;
  status: string;
  isSecret?: boolean;
  revealAt?: string | null;
}

export const EventsSection = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("/api/events");
        if (response.ok) {
          const data = await response.json();
          const now = new Date();
          // Filtruj tylko nadchodzące wydarzenia (data w przyszłości) i weź 3 najnowsze
          const upcomingEvents = data
            .filter((event: Event) => new Date(event.date) > now)
            .sort(
              (a: Event, b: Event) =>
                new Date(a.date).getTime() - new Date(b.date).getTime(),
            )
            .slice(0, 3);
          setEvents(upcomingEvents);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("pl-PL", { day: "2-digit", month: "short" })
      .toUpperCase();
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };
  return (
    <motion.section
      className='py-32 bg-black'
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
    >
      <div className='container mx-auto px-6'>
        {/* Header */}
        <motion.div
          className='max-w-7xl mx-auto mb-20'
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
        >
          <div className='flex flex-col md:flex-row md:items-end md:justify-between gap-8'>
            <div className='space-y-4'>
              <p className='text-xs uppercase tracking-[0.4em] text-white/40'>
                Nadchodzące wydarzenia
              </p>
              <h2
                className='text-5xl md:text-6xl lg:text-7xl font-light text-white leading-tight'
                style={{ fontFamily: "Georgia, serif" }}
              >
                Najbliższe eventy
              </h2>
            </div>
            <Link
              href='/events'
              className='text-white/50 hover:text-white transition-colors flex items-center gap-2 group text-sm font-light tracking-wide'
            >
              <span>Zobacz wszystkie</span>
              <svg
                className='w-4 h-4 transition-transform group-hover:translate-x-1'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  d='M17 8l4 4m0 0l-4 4m4-4H3'
                />
              </svg>
            </Link>
          </div>
        </motion.div>

        {/* Events grid */}
        <motion.div
          className='max-w-7xl mx-auto'
          initial='hidden'
          whileInView='visible'
          viewport={{ once: true, margin: "-40px" }}
          variants={{
            visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
            hidden: {},
          }}
        >
          {loading ? (
            <div className='text-center py-20 text-white/40'>
              Ładowanie wydarzeń...
            </div>
          ) : events.length === 0 ? (
            <div className='text-center py-20 text-white/40'>
              Brak nadchodzących wydarzeń
            </div>
          ) : (
            <div
              className={`grid gap-12 ${
                events.length === 1
                  ? "grid-cols-1 max-w-md mx-auto"
                  : events.length === 2
                    ? "grid-cols-1 lg:grid-cols-2 max-w-4xl mx-auto"
                    : "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
              }`}
            >
              {events.map((event, i) => (
                <motion.div
                  key={event.id}
                  variants={{
                    visible: { opacity: 1, y: 0 },
                    hidden: { opacity: 0, y: 24 },
                  }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                >
                  <EventCard
                    image={
                      event.image ||
                      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80"
                    }
                    date={formatDate(event.date)}
                    title={event.title}
                    description={event.description}
                    time={formatTime(event.date)}
                    price={`Od ${event.price} PLN`}
                    isSecret={event.isSecret}
                    revealAt={event.revealAt}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
};

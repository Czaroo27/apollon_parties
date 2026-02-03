import Link from "next/link";
import { EventCard } from "./EventCard";

const upcomingEvents = [
  {
    image:
      "https://images.unsplash.com/photo-1571266028243-d220c6e2ca3b?w=800&q=80",
    date: "15 MAR",
    title: "Midnight Elegance",
    description: "Ekskluzywna noc z międzynarodowym DJ",
    time: "22:00 - 05:00",
    price: "Od 150 PLN",
  },
  {
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80",
    date: "22 MAR",
    title: "Black Gold Night",
    description: "Wieczór premium z degustacją szampana",
    time: "21:00 - 04:00",
    price: "Od 200 PLN",
  },
  {
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
    date: "29 MAR",
    title: "Velvet Sessions",
    description: "Wieczór z muzyką live i koktajlami",
    time: "20:00 - 03:00",
    price: "Od 120 PLN",
  },
];

export const EventsSection = () => {
  return (
    <section className='py-32 bg-black'>
      <div className='container mx-auto px-6'>
        {/* Header */}
        <div className='max-w-7xl mx-auto mb-20'>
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
        </div>

        {/* Events grid */}
        <div className='max-w-7xl mx-auto'>
          <div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-12'>
            {upcomingEvents.map((event, index) => (
              <EventCard key={index} {...event} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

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
    <section className='py-20 bg-black'>
      <div className='container mx-auto px-6'>
        {/* Header */}
        <div className='flex items-end justify-between mb-12'>
          <div>
            <p className='text-sm uppercase tracking-[0.3em] text-white/60 mb-2'>
              Nadchodzące
            </p>
            <h2 className='text-5xl md:text-6xl font-bold text-white font-[family-name:var(--font-heading)]'>
              Wydarzenia
            </h2>
          </div>
          <Link
            href='/wydarzenia'
            className='text-white hover:text-white/80 transition-colors flex items-center gap-2 group'
          >
            <span className='text-sm'>Zobacz wszystkie</span>
            <svg
              className='w-4 h-4 transition-transform group-hover:translate-x-1'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M17 8l4 4m0 0l-4 4m4-4H3'
              />
            </svg>
          </Link>
        </div>

        {/* Events grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
          {upcomingEvents.map((event, index) => (
            <EventCard key={index} {...event} />
          ))}
        </div>
      </div>
    </section>
  );
};

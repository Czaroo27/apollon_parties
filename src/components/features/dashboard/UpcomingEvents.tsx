const events = [
  {
    id: 1,
    title: "Midnight Elegance",
    date: "15 lutego 2026",
    time: "22:00",
    location: "NOIR Club, Warszawa",
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80",
    price: 250,
    spots: 12,
    type: "VIP",
  },
  {
    id: 2,
    title: "Black Gold Night",
    date: "22 lutego 2026",
    time: "23:00",
    location: "NOIR Club, Warszawa",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
    price: 180,
    spots: 25,
    type: "Premium",
  },
  {
    id: 3,
    title: "Velvet Sessions",
    date: "1 marca 2026",
    time: "21:00",
    location: "NOIR Club, Warszawa",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
    price: 150,
    spots: 45,
    type: "Standard",
  },
];

export const UpcomingEvents = () => {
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

      {/* Filters */}
      <div className='flex gap-2 overflow-x-auto pb-2 scrollbar-hide'>
        <button className='px-3 md:px-4 py-2 bg-white text-black rounded-lg font-medium text-xs md:text-sm whitespace-nowrap'>
          Wszystkie
        </button>
        <button className='px-3 md:px-4 py-2 bg-white/10 text-white rounded-lg font-medium text-xs md:text-sm hover:bg-white/20 transition-colors whitespace-nowrap'>
          VIP
        </button>
        <button className='px-3 md:px-4 py-2 bg-white/10 text-white rounded-lg font-medium text-xs md:text-sm hover:bg-white/20 transition-colors whitespace-nowrap'>
          Premium
        </button>
        <button className='px-3 md:px-4 py-2 bg-white/10 text-white rounded-lg font-medium text-xs md:text-sm hover:bg-white/20 transition-colors whitespace-nowrap'>
          Standard
        </button>
      </div>

      {/* Events List */}
      <div className='space-y-4'>
        {events.map((event) => (
          <div
            key={event.id}
            className='bg-white/5 rounded-lg border border-white/10 overflow-hidden hover:border-white/20 transition-all group'
          >
            <div className='flex flex-col sm:flex-row'>
              {/* Image */}
              <div className='w-full sm:w-48 h-48 flex-shrink-0 relative overflow-hidden'>
                <div
                  className='absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500'
                  style={{ backgroundImage: `url(${event.image})` }}
                />
                <div className='absolute inset-0 bg-gradient-to-r from-black/80 to-transparent' />
                <div className='absolute top-4 left-4'>
                  <span className='inline-block px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full'>
                    {event.type}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className='flex-1 p-6 flex flex-col justify-between'>
                <div>
                  <h3 className='text-2xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
                    {event.title}
                  </h3>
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
                        {event.date} • {event.time}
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
                      <span>Pozostało {event.spots} miejsc</span>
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
                    <button className='px-6 py-3 bg-white text-black rounded-lg font-semibold hover:bg-white/90 transition-colors'>
                      Kup Bilet
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

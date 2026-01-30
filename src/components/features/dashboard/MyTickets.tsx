const tickets = [
  {
    id: "TKT-2026-001",
    event: "Midnight Elegance",
    date: "15 lutego 2026",
    time: "22:00",
    location: "NOIR Club, Warszawa",
    status: "active",
    type: "VIP",
    price: 250,
  },
  {
    id: "TKT-2026-002",
    event: "Black Gold Night",
    date: "22 lutego 2026",
    time: "23:00",
    location: "NOIR Club, Warszawa",
    status: "active",
    type: "Premium",
    price: 180,
  },
  {
    id: "TKT-2026-003",
    event: "Velvet Sessions",
    date: "1 marca 2026",
    time: "21:00",
    location: "NOIR Club, Warszawa",
    status: "active",
    type: "Standard",
    price: 150,
  },
  {
    id: "TKT-2025-099",
    event: "New Year's Eve Gala",
    date: "31 grudnia 2025",
    time: "21:00",
    location: "NOIR Club, Warszawa",
    status: "used",
    type: "VIP",
    price: 500,
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return (
        <span className='px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full border border-green-500/30'>
          Aktywny
        </span>
      );
    case "used":
      return (
        <span className='px-3 py-1 bg-white/10 text-white/40 text-xs font-semibold rounded-full border border-white/10'>
          Wykorzystany
        </span>
      );
    default:
      return null;
  }
};

export const MyTickets = () => {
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
            3
          </div>
          <div className='text-xs md:text-sm text-white/60'>Aktywne Bilety</div>
        </div>
        <div className='bg-white/5 rounded-lg border border-white/10 p-3 md:p-6'>
          <div className='text-2xl md:text-3xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
            12
          </div>
          <div className='text-xs md:text-sm text-white/60'>
            Wszystkie Bilety
          </div>
        </div>
        <div className='bg-white/5 rounded-lg border border-white/10 p-3 md:p-6'>
          <div className='text-xl md:text-3xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
            3,420 PLN
          </div>
          <div className='text-xs md:text-sm text-white/60'>Łącznie Wydano</div>
        </div>
      </div>

      {/* Tickets List */}
      <div className='space-y-4'>
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className={`bg-gradient-to-br from-white/10 to-white/5 rounded-lg border overflow-hidden ${
              ticket.status === "active"
                ? "border-white/20"
                : "border-white/10 opacity-60"
            }`}
          >
            <div className='p-4 md:p-8'>
              {/* Header */}
              <div className='flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4 md:mb-6'>
                <div>
                  <h3 className='text-2xl md:text-3xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
                    {ticket.event}
                  </h3>
                  <p className='text-white/40 text-xs md:text-sm tracking-wider'>
                    {ticket.id}
                  </p>
                </div>
                <div className='flex gap-2 flex-wrap'>
                  {getStatusBadge(ticket.status)}
                  <span className='px-3 py-1 bg-white/10 text-white text-xs font-semibold rounded-full uppercase tracking-wider'>
                    {ticket.type}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6 pb-4 md:pb-6 border-b border-white/10'>
                <div>
                  <p className='text-white/40 text-xs uppercase tracking-wider mb-1'>
                    Data i Godzina
                  </p>
                  <p className='text-white font-medium'>{ticket.date}</p>
                  <p className='text-white/60 text-sm'>{ticket.time}</p>
                </div>
                <div>
                  <p className='text-white/40 text-xs uppercase tracking-wider mb-1'>
                    Lokalizacja
                  </p>
                  <p className='text-white font-medium'>{ticket.location}</p>
                </div>
                <div>
                  <p className='text-white/40 text-xs uppercase tracking-wider mb-1'>
                    Cena
                  </p>
                  <p className='text-white font-medium text-xl'>
                    {ticket.price} PLN
                  </p>
                </div>
              </div>

              {/* QR Code Section */}
              {ticket.status === "active" && (
                <div className='flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4'>
                  <div className='flex items-center gap-4'>
                    <div className='w-16 h-16 md:w-20 md:h-20 bg-white rounded flex items-center justify-center flex-shrink-0'>
                      <svg
                        className='w-12 h-12 md:w-16 md:h-16'
                        viewBox='0 0 100 100'
                      >
                        <rect width='100' height='100' fill='white' />
                        <path
                          d='M10 10h15v15h-15z M35 10h5v5h-5z M50 10h10v5h-10z M70 10h20v20h-20z M10 30h5v10h-5z M25 30h15v5h-15z M50 30h5v15h-5z M65 30h5v5h-5z M10 50h20v20h-20z M40 50h5v5h-5z M55 50h10v10h-10z M75 50h15v5h-15z M40 65h5v10h-5z M55 70h10v5h-10z M70 70h5v20h-5z M85 75h5v15h-5z'
                          fill='black'
                        />
                      </svg>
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
                    <button className='flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 bg-white text-black rounded-lg font-semibold hover:bg-white/90 transition-colors text-xs md:text-sm uppercase tracking-wider'>
                      Pobierz
                    </button>
                    <button className='flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-colors border border-white/20 text-xs md:text-sm uppercase tracking-wider'>
                      Udostępnij
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

"use client";

import { useState } from "react";

type TabType =
  | "dashboard"
  | "events"
  | "tickets"
  | "scanner"
  | "users"
  | "stats"
  | "logs";

type Event = {
  id: number;
  name: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  capacity: number;
  soldTickets: number;
  status: "planned" | "active" | "finished";
  salesEnabled: boolean;
  ticketTypes: { name: string; price: number; sold: number; limit: number }[];
};

export const AdminView = () => {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [events, setEvents] = useState<Event[]>([
    {
      id: 1,
      name: "Midnight Elegance",
      date: "2026-01-30",
      time: "22:00",
      venue: "NOIR Club, Warszawa",
      description: "Ekskluzywna impreza sylwestrowa",
      capacity: 200,
      soldTickets: 145,
      status: "active",
      salesEnabled: true,
      ticketTypes: [
        { name: "VIP", price: 250, sold: 45, limit: 50 },
        { name: "Premium", price: 180, sold: 60, limit: 80 },
        { name: "Standard", price: 150, sold: 40, limit: 70 },
      ],
    },
  ]);
  const [formData, setFormData] = useState({
    name: "",
    date: "",
    time: "",
    venue: "NOIR Club, Warszawa",
    description: "",
  });
  const [ticketTypes, setTicketTypes] = useState([
    { name: "VIP", price: 250, limit: 50 },
    { name: "Standard", price: 150, limit: 100 },
  ]);

  const openAddModal = () => {
    setEditingEvent(null);
    setFormData({
      name: "",
      date: "",
      time: "",
      venue: "NOIR Club, Warszawa",
      description: "",
    });
    setTicketTypes([
      { name: "VIP", price: 250, limit: 50 },
      { name: "Standard", price: 150, limit: 100 },
    ]);
    setShowEventModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalCapacity = ticketTypes.reduce((sum, t) => sum + t.limit, 0);
    const newEvent: Event = {
      id: Date.now(),
      ...formData,
      capacity: totalCapacity,
      soldTickets: 0,
      status: "planned",
      salesEnabled: false,
      ticketTypes: ticketTypes.map((t) => ({ ...t, sold: 0 })),
    };
    setEvents([...events, newEvent]);
    setShowEventModal(false);
  };

  const toggleSales = (id: number) => {
    setEvents(
      events.map((e) =>
        e.id === id ? { ...e, salesEnabled: !e.salesEnabled } : e,
      ),
    );
  };

  const deleteEvent = (id: number) => {
    if (confirm("Czy na pewno chcesz usunąć to wydarzenie?")) {
      setEvents(events.filter((e) => e.id !== id));
    }
  };

  return (
    <div className='min-h-screen bg-black'>
      {/* Luxury Header */}
      <div className='border-b border-white/10 bg-black/50 backdrop-blur-sm sticky top-0 z-50'>
        <div className='max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-16 md:h-20'>
            <div className='flex items-center gap-3'>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className='lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors'
              >
                <svg
                  className='w-6 h-6 text-white'
                  fill='none'
                  viewBox='0 0 24 24'
                  stroke='currentColor'
                >
                  {isMobileMenuOpen ? (
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M6 18L18 6M6 6l12 12'
                    />
                  ) : (
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M4 6h16M4 12h16M4 18h16'
                    />
                  )}
                </svg>
              </button>
              <h1 className='text-2xl md:text-3xl font-bold font-[family-name:var(--font-heading)]'>
                <span className='text-white'>NOIR</span>
                <span className='text-white/40 ml-3 font-light'>Admin</span>
              </h1>
            </div>
            <div className='hidden sm:flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-lg'>
              <div className='w-8 h-8 rounded-full bg-white flex items-center justify-center'>
                <svg
                  className='w-5 h-5 text-black'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                  />
                </svg>
              </div>
              <div className='text-left'>
                <div className='text-sm font-semibold text-white'>Admin</div>
                <div className='text-xs text-white/50'>Pełny dostęp</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8'>
        <div className='flex gap-6 relative'>
          {/* Sidebar */}
          <aside
            className={`
            fixed lg:sticky top-16 md:top-20 left-0 h-[calc(100vh-4rem)] lg:h-auto w-64 z-40
            transform transition-transform duration-300
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            bg-black lg:bg-transparent p-4 lg:p-0
          `}
          >
            <nav className='space-y-1'>
              <button
                onClick={() => {
                  setActiveTab("dashboard");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "dashboard"
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className='w-5 h-5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z'
                  />
                </svg>
                Dashboard
              </button>
              <button
                onClick={() => {
                  setActiveTab("events");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "events"
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className='w-5 h-5'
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
                Wydarzenia
              </button>
              <button
                onClick={() => {
                  setActiveTab("tickets");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "tickets"
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className='w-5 h-5'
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
                Bilety
              </button>
              <button
                onClick={() => {
                  setActiveTab("scanner");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === "scanner"
                    ? "bg-white text-black shadow-lg"
                    : "bg-white/10 text-white border border-white/20 hover:border-white/40 hover:bg-white/20"
                }`}
              >
                <svg
                  className='w-5 h-5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z'
                  />
                </svg>
                Skaner QR
              </button>
              <button
                onClick={() => {
                  setActiveTab("users");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "users"
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className='w-5 h-5'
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
                Użytkownicy
              </button>
              <button
                onClick={() => {
                  setActiveTab("stats");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "stats"
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className='w-5 h-5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                  />
                </svg>
                Statystyki
              </button>
              <button
                onClick={() => {
                  setActiveTab("logs");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "logs"
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <svg
                  className='w-5 h-5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                  />
                </svg>
                Historia
              </button>
            </nav>
            <div className='mt-6 pt-6 border-t border-white/10'>
              <button className='w-full flex items-center gap-3 px-4 py-3 text-white/60 hover:bg-white/5 hover:text-white rounded-lg transition-all text-sm font-medium'>
                <svg
                  className='w-5 h-5'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
                  />
                </svg>
                Wyloguj
              </button>
            </div>
          </aside>

          {/* Mobile Overlay */}
          {isMobileMenuOpen && (
            <div
              className='fixed inset-0 bg-black/80 z-30 lg:hidden'
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          {/* Content */}
          <main className='flex-1 min-w-0'>
            {activeTab === "dashboard" && (
              <div className='space-y-6'>
                <div>
                  <h1 className='text-4xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
                    Dashboard
                  </h1>
                  <p className='text-white/60'>
                    {new Date().toLocaleDateString("pl-PL", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                  <div className='bg-gradient-to-br from-blue-500/20 to-blue-900/20 border border-blue-500/30 rounded-xl p-6'>
                    <div className='text-blue-400 text-xs uppercase tracking-wider font-semibold mb-3'>
                      Dzisiejsze Eventy
                    </div>
                    <div className='text-5xl lg:text-6xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
                      2
                    </div>
                    <div className='text-xs text-white/60'>aktywne</div>
                  </div>
                  <div className='bg-gradient-to-br from-green-500/20 to-green-900/20 border border-green-500/30 rounded-xl p-6'>
                    <div className='text-green-400 text-xs uppercase tracking-wider font-semibold mb-3'>
                      Sprzedane Bilety
                    </div>
                    <div className='text-5xl lg:text-6xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
                      234
                    </div>
                    <div className='text-xs text-white/60'>dzisiaj</div>
                  </div>
                  <div className='bg-gradient-to-br from-purple-500/20 to-purple-900/20 border border-purple-500/30 rounded-xl p-6'>
                    <div className='text-purple-400 text-xs uppercase tracking-wider font-semibold mb-3'>
                      Zeskanowane QR
                    </div>
                    <div className='text-5xl lg:text-6xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
                      156
                    </div>
                    <div className='text-xs text-white/60'>wejść</div>
                  </div>
                  <div className='bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-xl p-6'>
                    <div className='text-white text-xs uppercase tracking-wider font-semibold mb-3'>
                      W Środku
                    </div>
                    <div className='text-5xl lg:text-6xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
                      142
                    </div>
                    <div className='text-xs text-white/60'>osób</div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "events" && (
              <div className='space-y-6'>
                <div className='flex items-center justify-between'>
                  <div>
                    <h1 className='text-4xl font-bold text-white font-[family-name:var(--font-heading)]'>
                      Wydarzenia
                    </h1>
                    <p className='text-white/60 mt-1'>
                      Zarządzaj eventami i kontroluj sprzedaż
                    </p>
                  </div>
                  <button
                    onClick={openAddModal}
                    className='px-6 py-3 bg-white text-black font-semibold rounded-lg hover:bg-white/90 transition-all flex items-center gap-2'
                  >
                    <svg
                      className='w-5 h-5'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M12 4v16m8-8H4'
                      />
                    </svg>
                    Dodaj Wydarzenie
                  </button>
                </div>

                {/* Events List */}
                <div className='space-y-4'>
                  {events.map((event) => (
                    <div
                      key={event.id}
                      className='bg-white/5 border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors'
                    >
                      <div className='flex items-start justify-between mb-4'>
                        <div className='flex-1'>
                          <h3 className='text-2xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
                            {event.name}
                          </h3>
                          <p className='text-white/60 text-sm mb-3'>
                            {event.description}
                          </p>
                          <div className='flex flex-wrap gap-4 text-sm text-white/50'>
                            <span className='flex items-center gap-2'>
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
                              {new Date(event.date).toLocaleDateString("pl-PL")}
                            </span>
                            <span className='flex items-center gap-2'>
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
                                  d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                                />
                              </svg>
                              {event.time}
                            </span>
                            <span className='flex items-center gap-2'>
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
                              </svg>
                              {event.venue}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            event.status === "active"
                              ? "bg-green-500/20 text-green-400 border border-green-500/30"
                              : event.status === "planned"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-white/10 text-white/40 border border-white/10"
                          }`}
                        >
                          {event.status === "active"
                            ? "Aktywny"
                            : event.status === "planned"
                              ? "Zaplanowany"
                              : "Zakończony"}
                        </span>
                      </div>

                      <div className='mb-4'>
                        <div className='flex justify-between items-center mb-2'>
                          <span className='text-sm text-white/60'>
                            Wypełnienie
                          </span>
                          <span className='text-white font-bold'>
                            {event.soldTickets} / {event.capacity}
                          </span>
                        </div>
                        <div className='h-2 bg-white/10 rounded-full overflow-hidden'>
                          <div
                            className='h-full bg-white'
                            style={{
                              width: `${(event.soldTickets / event.capacity) * 100}%`,
                            }}
                          />
                        </div>
                        <div className='text-right mt-1'>
                          <span className='text-sm font-bold text-white'>
                            {Math.round(
                              (event.soldTickets / event.capacity) * 100,
                            )}
                            %
                          </span>
                        </div>
                      </div>

                      <div className='mb-4'>
                        <h4 className='text-sm font-semibold text-white/80 mb-3 uppercase tracking-wider'>
                          Rodzaje Biletów
                        </h4>
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                          {event.ticketTypes.map((type, idx) => (
                            <div
                              key={idx}
                              className='bg-white/5 border border-white/10 rounded-lg p-4'
                            >
                              <div className='flex justify-between items-center mb-2'>
                                <span className='text-white font-semibold'>
                                  {type.name}
                                </span>
                                <span className='text-white font-bold'>
                                  {type.price} PLN
                                </span>
                              </div>
                              <div className='text-xs text-white/60 mb-2'>
                                {type.sold} / {type.limit} sprzedanych
                              </div>
                              <div className='h-1.5 bg-white/10 rounded-full overflow-hidden'>
                                <div
                                  className='h-full bg-white'
                                  style={{
                                    width: `${(type.sold / type.limit) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className='flex flex-wrap gap-3'>
                        <button className='px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-colors text-sm border border-white/20'>
                          Edytuj
                        </button>
                        <button
                          onClick={() => toggleSales(event.id)}
                          className={`px-4 py-2 font-medium rounded-lg transition-all text-sm ${
                            event.salesEnabled
                              ? "bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30"
                              : "bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30"
                          }`}
                        >
                          {event.salesEnabled
                            ? "Wyłącz Sprzedaż"
                            : "Włącz Sprzedaż"}
                        </button>
                        <button
                          onClick={() => deleteEvent(event.id)}
                          className='px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium rounded-lg transition-colors text-sm border border-red-500/30'
                        >
                          Usuń
                        </button>
                      </div>
                    </div>
                  ))}

                  {events.length === 0 && (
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
                          d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
                        />
                      </svg>
                      <p>Brak wydarzeń. Dodaj pierwsze wydarzenie.</p>
                    </div>
                  )}
                </div>

                {/* Event Modal */}
                {showEventModal && (
                  <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm'>
                    <div className='bg-[#0a0a0a] border border-white/10 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto'>
                      <div className='sticky top-0 bg-[#0a0a0a] border-b border-white/10 p-6 flex items-center justify-between'>
                        <h2 className='text-2xl font-bold text-white font-[family-name:var(--font-heading)]'>
                          Nowe Wydarzenie
                        </h2>
                        <button
                          onClick={() => setShowEventModal(false)}
                          className='p-2 hover:bg-white/10 rounded-lg transition-colors'
                        >
                          <svg
                            className='w-6 h-6 text-white'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                          >
                            <path
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M6 18L18 6M6 6l12 12'
                            />
                          </svg>
                        </button>
                      </div>

                      <form onSubmit={handleSubmit} className='p-6 space-y-6'>
                        <div>
                          <label className='block text-sm font-medium text-white/80 mb-2'>
                            Nazwa Wydarzenia
                          </label>
                          <input
                            type='text'
                            required
                            value={formData.name}
                            onChange={(e) =>
                              setFormData({ ...formData, name: e.target.value })
                            }
                            className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30'
                            placeholder='np. Midnight Elegance'
                          />
                        </div>

                        <div className='grid grid-cols-2 gap-4'>
                          <div>
                            <label className='block text-sm font-medium text-white/80 mb-2'>
                              Data
                            </label>
                            <input
                              type='date'
                              required
                              value={formData.date}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  date: e.target.value,
                                })
                              }
                              className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                            />
                          </div>
                          <div>
                            <label className='block text-sm font-medium text-white/80 mb-2'>
                              Godzina
                            </label>
                            <input
                              type='time'
                              required
                              value={formData.time}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  time: e.target.value,
                                })
                              }
                              className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                            />
                          </div>
                        </div>

                        <div>
                          <label className='block text-sm font-medium text-white/80 mb-2'>
                            Lokalizacja
                          </label>
                          <input
                            type='text'
                            required
                            value={formData.venue}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                venue: e.target.value,
                              })
                            }
                            className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30'
                          />
                        </div>

                        <div>
                          <label className='block text-sm font-medium text-white/80 mb-2'>
                            Opis
                          </label>
                          <textarea
                            required
                            value={formData.description}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                description: e.target.value,
                              })
                            }
                            rows={3}
                            className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 resize-none'
                            placeholder='Krótki opis wydarzenia...'
                          />
                        </div>

                        <div>
                          <div className='flex items-center justify-between mb-4'>
                            <h3 className='text-lg font-semibold text-white'>
                              Rodzaje Biletów
                            </h3>
                            <button
                              type='button'
                              onClick={() =>
                                setTicketTypes([
                                  ...ticketTypes,
                                  { name: "", price: 0, limit: 0 },
                                ])
                              }
                              className='px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg transition-colors'
                            >
                              + Dodaj Typ
                            </button>
                          </div>
                          <div className='space-y-3'>
                            {ticketTypes.map((ticket, index) => (
                              <div
                                key={index}
                                className='flex gap-3 items-start bg-white/5 border border-white/10 rounded-lg p-4'
                              >
                                <div className='flex-1 grid grid-cols-3 gap-3'>
                                  <input
                                    type='text'
                                    required
                                    value={ticket.name}
                                    onChange={(e) => {
                                      const updated = [...ticketTypes];
                                      updated[index].name = e.target.value;
                                      setTicketTypes(updated);
                                    }}
                                    className='px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-white/30 focus:outline-none focus:border-white/30'
                                    placeholder='Nazwa (np. VIP)'
                                  />
                                  <input
                                    type='number'
                                    required
                                    min='0'
                                    value={ticket.price || ""}
                                    onChange={(e) => {
                                      const updated = [...ticketTypes];
                                      updated[index].price =
                                        parseInt(e.target.value) || 0;
                                      setTicketTypes(updated);
                                    }}
                                    className='px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-white/30 focus:outline-none focus:border-white/30'
                                    placeholder='Cena (PLN)'
                                  />
                                  <input
                                    type='number'
                                    required
                                    min='1'
                                    value={ticket.limit || ""}
                                    onChange={(e) => {
                                      const updated = [...ticketTypes];
                                      updated[index].limit =
                                        parseInt(e.target.value) || 0;
                                      setTicketTypes(updated);
                                    }}
                                    className='px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-white/30 focus:outline-none focus:border-white/30'
                                    placeholder='Limit'
                                  />
                                </div>
                                {ticketTypes.length > 1 && (
                                  <button
                                    type='button'
                                    onClick={() =>
                                      setTicketTypes(
                                        ticketTypes.filter(
                                          (_, i) => i !== index,
                                        ),
                                      )
                                    }
                                    className='p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors'
                                  >
                                    <svg
                                      className='w-5 h-5'
                                      fill='none'
                                      stroke='currentColor'
                                      viewBox='0 0 24 24'
                                    >
                                      <path
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        strokeWidth={2}
                                        d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                                      />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                          <div className='mt-3 text-sm text-white/60'>
                            Całkowita pojemność:{" "}
                            <span className='text-white font-bold'>
                              {ticketTypes.reduce(
                                (sum, t) => sum + (t.limit || 0),
                                0,
                              )}
                            </span>{" "}
                            osób
                          </div>
                        </div>

                        <div className='flex gap-3 pt-4 border-t border-white/10'>
                          <button
                            type='button'
                            onClick={() => setShowEventModal(false)}
                            className='flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-colors'
                          >
                            Anuluj
                          </button>
                          <button
                            type='submit'
                            className='flex-1 px-6 py-3 bg-white hover:bg-white/90 text-black font-semibold rounded-lg transition-all'
                          >
                            Utwórz Wydarzenie
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === "tickets" && (
              <div>
                <h1 className='text-4xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
                  Bilety
                </h1>
                <div className='text-white/60'>
                  Zarządzanie biletami - funkcjonalność w budowie
                </div>
              </div>
            )}
            {activeTab === "scanner" && (
              <div>
                <h1 className='text-4xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
                  Skaner QR
                </h1>
                <div className='text-white/60'>
                  Skaner kodów QR - funkcjonalność w budowie
                </div>
              </div>
            )}
            {activeTab === "users" && (
              <div>
                <h1 className='text-4xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
                  Użytkownicy
                </h1>
                <div className='text-white/60'>
                  Zarządzanie użytkownikami - funkcjonalność w budowie
                </div>
              </div>
            )}
            {activeTab === "stats" && (
              <div>
                <h1 className='text-4xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
                  Statystyki
                </h1>
                <div className='text-white/60'>
                  Statystyki i analizy - funkcjonalność w budowie
                </div>
              </div>
            )}
            {activeTab === "logs" && (
              <div>
                <h1 className='text-4xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
                  Historia
                </h1>
                <div className='text-white/60'>
                  Logi systemu - funkcjonalność w budowie
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

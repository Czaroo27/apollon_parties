"use client";

import { useState } from "react";
import { EventsManager } from "@/components/features/admin/EventsManager";

type TabType =
  | "dashboard"
  | "events"
  | "tickets"
  | "scanner"
  | "users"
  | "stats"
  | "logs";

export const AdminView = () => {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
                <span className='text-white'>Apollon Parties</span>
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
            {activeTab === "events" && <EventsManager />}
            {activeTab === "tickets" && (
              <div>
                <iframe
                  src='/admin/tickets'
                  className='w-full h-[calc(100vh-8rem)] border-0'
                  title='Zarządzanie biletami'
                />
              </div>
            )}
            {activeTab === "scanner" && (
              <div>
                <iframe
                  src='/admin/scanner'
                  className='w-full h-[calc(100vh-8rem)] border-0'
                  title='Skaner QR'
                />
              </div>
            )}
            {activeTab === "users" && (
              <div className='text-center py-12 text-white/40'>
                <p>Zarządzanie użytkownikami - w budowie</p>
              </div>
            )}
            {activeTab === "stats" && (
              <div className='text-center py-12 text-white/40'>
                <p>Statystyki - w budowie</p>
              </div>
            )}
            {activeTab === "logs" && (
              <div className='text-center py-12 text-white/40'>
                <p>Historia - w budowie</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

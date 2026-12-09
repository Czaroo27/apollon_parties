"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  completedEvents: number;
  totalTickets: number;
  activeTickets: number;
  usedTickets: number;
  cancelledTickets: number;
  totalUsers: number;
  totalRevenue: number;
  bottleRevenue: number;
  salesOverTime: Array<{
    date: string;
    ticketsSold: number;
    revenue: number;
  }>;
  topEvents: Array<{
    id: string;
    title: string;
    ticketsSold: number;
    revenue: number;
  }>;
}

export default function AdminPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <div className='text-white/60'>Ładowanie...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className='mb-12'>
        <h1
          className='text-4xl md:text-5xl font-light text-white mb-2'
          style={{ fontFamily: "Georgia, serif" }}
        >
          Panel Administratora
        </h1>
        <p className='text-white/60 font-light'>
          Witaj, {session?.user?.name || session?.user?.email}
        </p>
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12'>
        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            PRZYCHÓD CAŁKOWITY
          </div>
          <div className='text-3xl text-white font-light mb-1'>
            {stats?.totalRevenue?.toLocaleString("pl-PL") || 0}{" "}
            <span className='text-xl text-white/40'>PLN</span>
          </div>
          <div className='text-white/40 text-xs'>
            Bilety + Loże (bez alkoholu)
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            ZAROBEK Z BUTELEK
          </div>
          <div className='text-3xl text-white font-light mb-1'>
            {stats?.bottleRevenue?.toLocaleString("pl-PL") || 0}{" "}
            <span className='text-xl text-white/40'>PLN</span>
          </div>
          <div className='text-white/40 text-xs'>
            Alkohole z Lóż VIP
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            WSZYSTKIE BILETY
          </div>
          <div className='text-4xl text-white font-light mb-1'>
            {stats?.totalTickets || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.activeTickets || 0} aktywnych • {stats?.usedTickets || 0}{" "}
            użytych
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            WYDARZENIA
          </div>
          <div className='text-4xl text-white font-light mb-1'>
            {stats?.totalEvents || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.activeEvents || 0} aktywnych • {stats?.completedEvents || 0}{" "}
            zakończonych
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            UŻYTKOWNICY
          </div>
          <div className='text-4xl text-white font-light mb-1'>
            {stats?.totalUsers || 0}
          </div>
          <div className='text-white/40 text-xs'>Zarejestrowanych</div>
        </div>
      </div>

      {/* Top Events */}
      {stats?.topEvents && stats.topEvents.length > 0 && (
        <div className='mb-12'>
          <h2 className='text-2xl font-light text-white mb-6'>
            Top 5 wydarzeń
          </h2>
          <div className='border border-white/10 overflow-hidden'>
            <table className='w-full'>
              <thead>
                <tr className='bg-white/5'>
                  <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                    WYDARZENIE
                  </th>
                  <th className='text-right text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                    SPRZEDANE BILETY
                  </th>
                  <th className='text-right text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                    PRZYCHÓD
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.topEvents.map((event, index) => (
                  <tr
                    key={event.id}
                    className='border-t border-white/10 hover:bg-white/5 transition-colors'
                  >
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-3'>
                        <div className='text-white/40 text-sm'>#{index + 1}</div>
                        <div className='text-white/80'>{event.title}</div>
                      </div>
                    </td>
                    <td className='px-4 py-3 text-right text-white/80'>
                      {event.ticketsSold}
                    </td>
                    <td className='px-4 py-3 text-right text-white/80'>
                      {event.revenue.toLocaleString("pl-PL")} PLN
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className='mb-8'>
        <h2 className='text-2xl font-light text-white mb-6'>Szybkie akcje</h2>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          <Link
            href='/admin/events'
            className='group border border-white/10 hover:border-white/30 transition-all duration-300 p-6'
          >
            <div className='flex items-center justify-between'>
              <div>
                <div className='text-white font-light mb-1'>
                  Zarządzaj wydarzeniami
                </div>
                <div className='text-white/40 text-sm'>
                  Dodaj, edytuj lub usuń wydarzenia
                </div>
              </div>
              <svg
                className='w-6 h-6 text-white/40 group-hover:text-white transition-colors'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M9 5l7 7-7 7'
                />
              </svg>
            </div>
          </Link>

          <Link
            href='/admin/tickets'
            className='group border border-white/10 hover:border-white/30 transition-all duration-300 p-6'
          >
            <div className='flex items-center justify-between'>
              <div>
                <div className='text-white font-light mb-1'>
                  Zarządzaj biletami
                </div>
                <div className='text-white/40 text-sm'>
                  Zobacz i edytuj bilety
                </div>
              </div>
              <svg
                className='w-6 h-6 text-white/40 group-hover:text-white transition-colors'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M9 5l7 7-7 7'
                />
              </svg>
            </div>
          </Link>

          <Link
            href='/admin/users'
            className='group border border-white/10 hover:border-white/30 transition-all duration-300 p-6'
          >
            <div className='flex items-center justify-between'>
              <div>
                <div className='text-white font-light mb-1'>
                  Zarządzaj użytkownikami
                </div>
                <div className='text-white/40 text-sm'>
                  Edytuj dane i role użytkowników
                </div>
              </div>
              <svg
                className='w-6 h-6 text-white/40 group-hover:text-white transition-colors'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M9 5l7 7-7 7'
                />
              </svg>
            </div>
          </Link>

          <Link
            href='/admin/scanner'
            className='group border border-white/10 hover:border-white/30 transition-all duration-300 p-6'
          >
            <div className='flex items-center justify-between'>
              <div>
                <div className='text-white font-light mb-1'>Skanuj bilety</div>
                <div className='text-white/40 text-sm'>Weryfikuj kody QR</div>
              </div>
              <svg
                className='w-6 h-6 text-white/40 group-hover:text-white transition-colors'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M9 5l7 7-7 7'
                />
              </svg>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

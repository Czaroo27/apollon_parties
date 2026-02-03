"use client";

import { useEffect, useState } from "react";

interface Stats {
  totalEvents: number;
  activeEvents: number;
  completedEvents: number;
  totalTickets: number;
  activeTickets: number;
  usedTickets: number;
  cancelledTickets: number;
  totalUsers: number;
  totalRevenue: number;
  averageTicketPrice: number;
  topEvents: Array<{
    id: string;
    title: string;
    ticketsSold: number;
    revenue: number;
  }>;
  recentActivity: Array<{
    date: string;
    ticketsSold: number;
    revenue: number;
  }>;
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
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
      <div className='mb-8'>
        <h1
          className='text-4xl md:text-5xl font-light text-white mb-2'
          style={{ fontFamily: "Georgia, serif" }}
        >
          Statystyki
        </h1>
        <p className='text-white/60 font-light'>
          Szczegółowe statystyki platformy
        </p>
      </div>

      {/* Main Stats */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            WYDARZENIA
          </div>
          <div className='text-3xl text-white font-light mb-2'>
            {stats?.totalEvents || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.activeEvents || 0} aktywnych
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            SPRZEDANE BILETY
          </div>
          <div className='text-3xl text-white font-light mb-2'>
            {stats?.totalTickets || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.usedTickets || 0} wykorzystanych
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            UŻYTKOWNICY
          </div>
          <div className='text-3xl text-white font-light'>
            {stats?.totalUsers || 0}
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            PRZYCHÓD
          </div>
          <div className='text-3xl text-white font-light'>
            {stats?.totalRevenue?.toLocaleString("pl-PL") || 0}
          </div>
          <div className='text-white/40 text-xs'>PLN</div>
        </div>
      </div>

      {/* Tickets Breakdown */}
      <div className='mb-8'>
        <h2 className='text-2xl font-light text-white mb-4'>Status biletów</h2>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <div className='border border-white/10 p-4'>
            <div className='text-white/40 text-xs tracking-wider mb-1'>
              AKTYWNE
            </div>
            <div className='text-2xl text-white font-light'>
              {stats?.activeTickets || 0}
            </div>
            <div className='text-white/40 text-xs mt-1'>
              {stats?.totalTickets
                ? ((stats.activeTickets / stats.totalTickets) * 100).toFixed(1)
                : 0}
              %
            </div>
          </div>

          <div className='border border-white/10 p-4'>
            <div className='text-white/40 text-xs tracking-wider mb-1'>
              WYKORZYSTANE
            </div>
            <div className='text-2xl text-white font-light'>
              {stats?.usedTickets || 0}
            </div>
            <div className='text-white/40 text-xs mt-1'>
              {stats?.totalTickets
                ? ((stats.usedTickets / stats.totalTickets) * 100).toFixed(1)
                : 0}
              %
            </div>
          </div>

          <div className='border border-white/10 p-4'>
            <div className='text-white/40 text-xs tracking-wider mb-1'>
              ANULOWANE
            </div>
            <div className='text-2xl text-white font-light'>
              {stats?.cancelledTickets || 0}
            </div>
            <div className='text-white/40 text-xs mt-1'>
              {stats?.totalTickets
                ? ((stats.cancelledTickets / stats.totalTickets) * 100).toFixed(
                    1,
                  )
                : 0}
              %
            </div>
          </div>
        </div>
      </div>

      {/* Top Events */}
      <div className='mb-8'>
        <h2 className='text-2xl font-light text-white mb-4'>
          Najpopularniejsze wydarzenia
        </h2>
        <div className='border border-white/10'>
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='bg-white/5'>
                  <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                    WYDARZENIE
                  </th>
                  <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                    SPRZEDANE BILETY
                  </th>
                  <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                    PRZYCHÓD
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats?.topEvents?.map((event) => (
                  <tr
                    key={event.id}
                    className='border-t border-white/10 hover:bg-white/5 transition-colors'
                  >
                    <td className='px-4 py-3 text-white/80'>{event.title}</td>
                    <td className='px-4 py-3 text-white/80'>
                      {event.ticketsSold}
                    </td>
                    <td className='px-4 py-3 text-white/80'>
                      {event.revenue.toLocaleString("pl-PL")} PLN
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {(!stats?.topEvents || stats.topEvents.length === 0) && (
            <div className='text-center py-12 text-white/40'>
              Brak danych o wydarzeniach
            </div>
          )}
        </div>
      </div>

      {/* Additional Stats */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='border border-white/10 p-6'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            ŚREDNIA CENA BILETU
          </div>
          <div className='text-3xl text-white font-light'>
            {stats?.averageTicketPrice?.toLocaleString("pl-PL") || 0} PLN
          </div>
        </div>

        <div className='border border-white/10 p-6'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            UKOŃCZONE WYDARZENIA
          </div>
          <div className='text-3xl text-white font-light'>
            {stats?.completedEvents || 0}
          </div>
        </div>
      </div>
    </div>
  );
}

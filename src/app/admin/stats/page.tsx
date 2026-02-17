"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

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
  bottleRevenue: number;
  averageTicketPrice?: number;
  topEvents: Array<{
    id: string;
    title: string;
    ticketsSold: number;
    revenue: number;
  }>;
  salesOverTime: Array<{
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
            PRZYCHÓD CAŁKOWITY
          </div>
          <div className='text-3xl text-white font-light mb-1'>
            {stats?.totalRevenue?.toLocaleString("pl-PL") || 0}
          </div>
          <div className='text-white/40 text-xs'>PLN</div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            SPRZEDANE BILETY
          </div>
          <div className='text-3xl text-white font-light mb-1'>
            {stats?.totalTickets || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.usedTickets || 0} wykorzystanych
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-xs tracking-wider mb-2'>
            WYDARZENIA
          </div>
          <div className='text-3xl text-white font-light mb-1'>
            {stats?.totalEvents || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.activeEvents || 0} aktywnych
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
      </div>

      {/* Bottle Revenue Stat */}
      <div className='mb-8'>
        <div className='border border-amber-500/20 bg-amber-500/5 p-6 hover:border-amber-500/30 transition-all duration-300'>
          <div className='flex items-center gap-3 mb-2'>
            <svg className='w-5 h-5 text-amber-500' fill='currentColor' viewBox='0 0 20 20'>
              <path d='M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z' />
            </svg>
            <div className='text-amber-500/70 text-xs tracking-wider'>
              ZAROBEK Z BUTELEK (LOŻE VIP)
            </div>
          </div>
          <div className='text-4xl text-amber-500 font-light mb-1'>
            {stats?.bottleRevenue?.toLocaleString("pl-PL") || 0}
          </div>
          <div className='text-amber-500/60 text-xs'>PLN</div>
        </div>
      </div>

      {/* Sales Chart */}
      <div className='mb-8'>
        <h2 className='text-2xl font-light text-white mb-4'>
          Sprzedaż w czasie (ostatnie 30 dni)
        </h2>
        <div className='border border-white/10 p-6 bg-black/20'>
          {stats?.salesOverTime && stats.salesOverTime.length > 0 ? (
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
              {/* Revenue Chart */}
              <div>
                <h3 className='text-sm text-white/60 mb-4 tracking-wider'>
                  PRZYCHÓD (PLN)
                </h3>
                <ResponsiveContainer width='100%' height={250}>
                  <LineChart data={stats.salesOverTime}>
                    <CartesianGrid strokeDasharray='3 3' stroke='#ffffff10' />
                    <XAxis
                      dataKey='date'
                      stroke='#ffffff40'
                      tick={{ fill: "#ffffff60", fontSize: 11 }}
                      tickFormatter={(value) => {
                        const date = new Date(value);
                        return `${date.getDate()}/${date.getMonth() + 1}`;
                      }}
                    />
                    <YAxis
                      stroke='#ffffff40'
                      tick={{ fill: "#ffffff60", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #ffffff20",
                        borderRadius: 0,
                      }}
                      labelStyle={{ color: "#fff" }}
                      itemStyle={{ color: "#fff" }}
                      formatter={(value: number | undefined) => [
                        `${(value || 0).toLocaleString("pl-PL")} PLN`,
                        "Przychód",
                      ]}
                      labelFormatter={(label) => {
                        const date = new Date(label);
                        return date.toLocaleDateString("pl-PL");
                      }}
                    />
                    <Line
                      type='monotone'
                      dataKey='revenue'
                      stroke='#ffffff'
                      strokeWidth={2}
                      dot={{ fill: "#fff", r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Tickets Sold Chart */}
              <div>
                <h3 className='text-sm text-white/60 mb-4 tracking-wider'>
                  SPRZEDANE BILETY
                </h3>
                <ResponsiveContainer width='100%' height={250}>
                  <BarChart data={stats.salesOverTime}>
                    <CartesianGrid strokeDasharray='3 3' stroke='#ffffff10' />
                    <XAxis
                      dataKey='date'
                      stroke='#ffffff40'
                      tick={{ fill: "#ffffff60", fontSize: 11 }}
                      tickFormatter={(value) => {
                        const date = new Date(value);
                        return `${date.getDate()}/${date.getMonth() + 1}`;
                      }}
                    />
                    <YAxis
                      stroke='#ffffff40'
                      tick={{ fill: "#ffffff60", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #ffffff20",
                        borderRadius: 0,
                      }}
                      labelStyle={{ color: "#fff" }}
                      itemStyle={{ color: "#fff" }}
                      formatter={(value: number) => [`${value}`, "Bilety"]}
                      labelFormatter={(label) => {
                        const date = new Date(label);
                        return date.toLocaleDateString("pl-PL");
                      }}
                    />
                    <Bar dataKey='ticketsSold' fill='#ffffff' />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className='text-center py-12 text-white/40'>
              Brak danych o sprzedaży w ostatnich 30 dniach
            </div>
          )}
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

"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface DashboardStats {
  totalEvents: number;
  activeEvents: number;
  totalTickets: number;
  totalUsers: number;
  totalRevenue: number;
  recentTickets: number;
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
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12'>
        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            WYDARZENIA
          </div>
          <div className='text-4xl text-white font-light mb-1'>
            {stats?.totalEvents || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.activeEvents || 0} aktywnych
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            BILETY
          </div>
          <div className='text-4xl text-white font-light mb-1'>
            {stats?.totalTickets || 0}
          </div>
          <div className='text-white/40 text-xs'>
            {stats?.recentTickets || 0} w ostatnim miesiącu
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            UŻYTKOWNICY
          </div>
          <div className='text-4xl text-white font-light'>
            {stats?.totalUsers || 0}
          </div>
        </div>

        <div className='border border-white/10 p-6 hover:border-white/30 transition-all duration-300 md:col-span-2 lg:col-span-3'>
          <div className='text-white/40 text-sm tracking-wider mb-2'>
            PRZYCHÓD
          </div>
          <div className='text-4xl text-white font-light'>
            {stats?.totalRevenue?.toLocaleString("pl-PL") || 0} PLN
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className='mb-8'>
        <h2 className='text-2xl font-light text-white mb-6'>Szybkie akcje</h2>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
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

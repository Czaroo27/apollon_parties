"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface UserStats {
  activeTickets: number;
  upcomingEvents: number;
  vipPoints: number;
  monthlySpending: number;
}

export const DashboardOverview = () => {
  const { data: session } = useSession();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/user/stats");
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

    fetchStats();
  }, []);

  const userName = session?.user?.name?.split(" ")[0] || "Użytkowniku";

  return (
    <div className='space-y-16'>
      {/* Hero Section with Background */}
      <div className='relative -mx-8 -mt-8 mb-16'>
        <div className='relative h-[40vh] min-h-[400px] overflow-hidden'>
          {/* Background Image with Overlay */}
          <div className='absolute inset-0'>
            <img
              src='https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1600&h=900&fit=crop'
              alt='Dashboard'
              className='w-full h-full object-cover'
            />
            <div className='absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent' />
            <div className='absolute inset-0 bg-black/40' />
          </div>

          {/* Content */}
          <div className='relative h-full flex items-center px-8'>
            <div className='space-y-6 max-w-2xl'>
              <div className='inline-block'>
                <div className='text-xs tracking-[0.3em] text-white/50 mb-2'>
                  MEMBER AREA
                </div>
                <div className='w-16 h-px bg-white/30' />
              </div>
              <h1 className='text-5xl md:text-7xl font-light tracking-[0.15em] text-white'>
                WITAJ, {userName.toUpperCase()}
              </h1>
              <p className='text-white/60 text-lg font-light max-w-lg leading-relaxed'>
                Twoja przestrzeń do zarządzania biletami, wydarzeniami i
                ekskluzywnym dostępem do świata Apollon Parties
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats with Gradient Cards */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-6'>
        <div className='relative group'>
          <div className='absolute inset-0 bg-gradient-to-br from-purple-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500' />
          <div className='relative p-6 border border-white/10 space-y-3'>
            <div className='text-white/40 text-xs tracking-[0.2em]'>BILETY</div>
            <div className='text-5xl font-light tabular-nums text-white'>
              {loading ? "—" : stats?.activeTickets || "0"}
            </div>
            <div className='w-8 h-px bg-white/20' />
          </div>
        </div>
        <div className='relative group'>
          <div className='absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500' />
          <div className='relative p-6 border border-white/10 space-y-3'>
            <div className='text-white/40 text-xs tracking-[0.2em]'>
              WYDARZENIA
            </div>
            <div className='text-5xl font-light tabular-nums text-white'>
              {loading ? "—" : stats?.upcomingEvents || "0"}
            </div>
            <div className='w-8 h-px bg-white/20' />
          </div>
        </div>
        <div className='relative group'>
          <div className='absolute inset-0 bg-gradient-to-br from-amber-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500' />
          <div className='relative p-6 border border-white/10 space-y-3'>
            <div className='text-white/40 text-xs tracking-[0.2em]'>
              AP POINTS
            </div>
            <div className='text-5xl font-light tabular-nums text-white'>
              {loading ? "—" : stats?.vipPoints.toLocaleString() || "0"}
            </div>
            <div className='w-8 h-px bg-white/20' />
          </div>
        </div>
        <div className='relative group'>
          <div className='absolute inset-0 bg-gradient-to-br from-green-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500' />
          <div className='relative p-6 border border-white/10 space-y-3'>
            <div className='text-white/40 text-xs tracking-[0.2em]'>
              ZAOSZCZĘDZONE PLN
            </div>
            <div className='text-5xl font-light tabular-nums text-white'>
              {loading ? "—" : stats?.monthlySpending.toLocaleString() || "0"}
            </div>
            <div className='w-8 h-px bg-white/20' />
          </div>
        </div>
      </div>

      {/* Quick Actions with Images */}
      <div className='border-t border-white/10 pt-12 space-y-8'>
        <h2 className='text-xs tracking-[0.3em] text-white/30'>
          SZYBKIE AKCJE
        </h2>
        <div className='grid md:grid-cols-3 gap-6'>
          <Link
            href='/dashboard/events'
            className='group relative overflow-hidden border border-white/10 hover:border-white/30 transition-all duration-500'
          >
            <div className='relative h-64'>
              <img
                src='https://images.unsplash.com/photo-1569924995012-c4c706bfcd51?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
                alt='Kup bilet'
                className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent' />
              <div className='absolute bottom-0 left-0 right-0 p-6 space-y-3'>
                <div className='text-sm tracking-[0.2em]'>KUP BILET</div>
                <div className='w-8 h-px bg-white/50 group-hover:w-16 transition-all duration-500' />
              </div>
            </div>
          </Link>
          <Link
            href='/dashboard/events'
            className='group relative overflow-hidden border border-white/10 hover:border-white/30 transition-all duration-500'
          >
            <div className='relative h-64'>
              <img
                src='https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop'
                alt='Wydarzenia'
                className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent' />
              <div className='absolute bottom-0 left-0 right-0 p-6 space-y-3'>
                <div className='text-sm tracking-[0.2em]'>WYDARZENIA</div>
                <div className='w-8 h-px bg-white/50 group-hover:w-16 transition-all duration-500' />
              </div>
            </div>
          </Link>
          <Link
            href='/dashboard/vip'
            className='group relative overflow-hidden border border-white/10 hover:border-white/30 transition-all duration-500'
          >
            <div className='relative h-64'>
              <img
                src='https://images.unsplash.com/photo-1610133541510-c2a517187ed8?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
                alt='Loże VIP'
                className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent' />
              <div className='absolute bottom-0 left-0 right-0 p-6 space-y-3'>
                <div className='text-sm tracking-[0.2em]'>LOŻE VIP</div>
                <div className='w-8 h-px bg-white/50 group-hover:w-16 transition-all duration-500' />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Benefits */}
      <div className='border-t border-white/10 pt-12 space-y-12'>
        <h2 className='text-xs tracking-[0.3em] text-white/30 text-center'>
          TWOJE KORZYŚCI
        </h2>
        <div className='grid md:grid-cols-3 gap-12'>
          <div className='space-y-4 text-center flex flex-col items-center'>
            <div className='w-px h-12 bg-gradient-to-b from-white/50 to-transparent' />
            <h3 className='text-base tracking-wide'>Priorytet na evencie</h3>
            <p className='text-white/40 text-sm font-light leading-relaxed max-w-xs'>
              Szybszy dostęp i dedykowana obsługa dla posiadaczy konta
            </p>
          </div>
          <div className='space-y-4 text-center flex flex-col items-center'>
            <div className='w-px h-12 bg-gradient-to-b from-white/50 to-transparent' />
            <h3 className='text-base tracking-wide'>Punkty lojalnościowe</h3>
            <p className='text-white/40 text-sm font-light leading-relaxed max-w-xs'>
              Zbieraj punkty za każdy zakup i wymieniaj na nagrody
            </p>
          </div>
          <div className='space-y-4 text-center flex flex-col items-center'>
            <div className='w-px h-12 bg-gradient-to-b from-white/50 to-transparent' />
            <h3 className='text-base tracking-wide'>Wczesny dostęp</h3>
            <p className='text-white/40 text-sm font-light leading-relaxed max-w-xs'>
              Pierwsze informacje o nowych wydarzeniach
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

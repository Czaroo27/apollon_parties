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

const recentActivity = [
  {
    type: "ticket",
    title: "Zakupiono bilet",
    event: "Midnight Elegance",
    date: "25 stycznia 2026",
    time: "18:30",
  },
  {
    type: "favorite",
    title: "Dodano do ulubionych",
    event: "Black Gold Night",
    date: "24 stycznia 2026",
    time: "14:20",
  },
  {
    type: "vip",
    title: "Zdobyto status VIP",
    event: "Awans do VIP Member",
    date: "20 stycznia 2026",
    time: "10:00",
  },
];

const getActivityIcon = (type: string) => {
  switch (type) {
    case "ticket":
      return (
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
      );
    case "favorite":
      return (
        <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 24 24'>
          <path d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z' />
        </svg>
      );
    case "vip":
      return (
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
            d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
          />
        </svg>
      );
    default:
      return null;
  }
};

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

  const statsDisplay = [
    {
      label: "Aktywne Bilety",
      value: loading ? "..." : stats?.activeTickets.toString() || "0",
      icon: (
        <svg
          className='w-6 h-6'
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
      ),
    },
    {
      label: "Nadchodzące Wydarzenia",
      value: loading ? "..." : stats?.upcomingEvents.toString() || "0",
      icon: (
        <svg
          className='w-6 h-6'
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
      ),
    },
    {
      label: "Punkty VIP",
      value: loading ? "..." : stats?.vipPoints.toLocaleString() || "0",
      icon: (
        <svg
          className='w-6 h-6'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
          />
        </svg>
      ),
    },
    {
      label: "Wydane w tym miesiącu",
      value: loading
        ? "..."
        : `${stats?.monthlySpending.toLocaleString() || "0"} PLN`,
      icon: (
        <svg
          className='w-6 h-6'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'
          />
        </svg>
      ),
    },
  ];

  const userName = session?.user?.name?.split(" ")[0] || "Użytkowniku";

  return (
    <div className='space-y-6 md:space-y-8'>
      {/* Welcome Section */}
      <div>
        <h1 className='text-2xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
          Witaj ponownie, {userName}!
        </h1>
        <p className='text-sm md:text-base text-white/60'>
          Oto przegląd Twojego konta i nadchodzących wydarzeń
        </p>
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4'>
        {statsDisplay.map((stat, index) => (
          <div
            key={index}
            className='bg-gradient-to-br from-white/10 to-white/5 rounded-lg border border-white/10 p-4 md:p-6 hover:border-white/20 transition-colors'
          >
            <div className='flex items-start justify-between mb-3 md:mb-4'>
              <div className='text-white/80'>{stat.icon}</div>
            </div>
            <div className='text-2xl md:text-3xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
              {stat.value}
            </div>
            <div className='text-xs md:text-sm text-white/60'>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className='bg-gradient-to-r from-white/10 to-white/5 rounded-lg border border-white/10 p-4 md:p-8'>
        <h2 className='text-xl md:text-2xl font-bold text-white mb-4 md:mb-6 font-[family-name:var(--font-heading)]'>
          Szybkie Akcje
        </h2>
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4'>
          <Link
            href='/wydarzenia'
            className='bg-white text-black py-3 md:py-4 px-4 md:px-6 rounded-lg font-semibold hover:bg-white/90 transition-colors uppercase tracking-wider text-xs md:text-sm text-center'
          >
            Kup Bilet
          </Link>
          <Link
            href='/wydarzenia'
            className='bg-white/10 text-white py-3 md:py-4 px-4 md:px-6 rounded-lg font-semibold hover:bg-white/20 transition-colors border border-white/20 uppercase tracking-wider text-xs md:text-sm text-center'
          >
            Wydarzenia
          </Link>
          <Link
            href='/dashboard?tab=favorites'
            className='bg-white/10 text-white py-3 md:py-4 px-4 md:px-6 rounded-lg font-semibold hover:bg-white/20 transition-colors border border-white/20 uppercase tracking-wider text-xs md:text-sm text-center'
          >
            Ulubione
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className='bg-white/5 rounded-lg border border-white/10 p-4 md:p-8'>
        <h2 className='text-xl md:text-2xl font-bold text-white mb-4 md:mb-6 font-[family-name:var(--font-heading)]'>
          Ostatnia Aktywność
        </h2>
        <div className='space-y-3 md:space-y-4'>
          {recentActivity.map((activity, index) => (
            <div
              key={index}
              className='flex items-start gap-3 md:gap-4 p-3 md:p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors'
            >
              <div className='w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 text-white'>
                {getActivityIcon(activity.type)}
              </div>
              <div className='flex-1 min-w-0'>
                <p className='text-white font-medium text-sm md:text-base truncate'>
                  {activity.title}
                </p>
                <p className='text-white/60 text-xs md:text-sm truncate'>
                  {activity.event}
                </p>
                <p className='text-white/40 text-xs mt-1'>
                  {activity.date} • {activity.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

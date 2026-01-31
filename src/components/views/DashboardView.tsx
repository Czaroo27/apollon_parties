"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { DashboardNav } from "@/components/features/dashboard/DashboardNav";
import { DashboardOverview } from "@/components/features/dashboard/DashboardOverview";
import { UpcomingEvents } from "@/components/features/dashboard/UpcomingEvents";
import { MyTickets } from "@/components/features/dashboard/MyTickets";
import { UserProfile } from "@/components/features/dashboard/UserProfile";
import { VIPLoges } from "@/components/features/dashboard/VIPLoges";

type TabType = "overview" | "events" | "tickets" | "vip" | "profile";

export const DashboardView = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white text-xl'>Ładowanie...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className='min-h-screen bg-black'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8'>
        <div className='flex gap-4 md:gap-8 relative'>
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className='lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white/10 border border-white/20 hover:bg-white/20 transition-colors'
            aria-label='Toggle menu'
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

          {/* Sidebar Navigation - Desktop & Mobile Overlay */}
          <aside
            className={`
            fixed lg:sticky top-0 left-0 h-full lg:h-auto w-64 z-40 lg:z-0
            transform transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            lg:flex-shrink-0 bg-black lg:bg-transparent p-4 lg:p-0 pt-16 lg:pt-0
          `}
          >
            <DashboardNav
              activeTab={activeTab}
              onTabChange={(tab) => {
                setActiveTab(tab);
                setIsMobileMenuOpen(false);
              }}
            />
          </aside>

          {/* Mobile Overlay */}
          {isMobileMenuOpen && (
            <div
              className='fixed inset-0 bg-black/80 z-30 lg:hidden'
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          {/* Main Content */}
          <main className='flex-1 min-w-0'>
            {activeTab === "overview" && <DashboardOverview />}
            {activeTab === "events" && <UpcomingEvents />}
            {activeTab === "tickets" && <MyTickets />}
            {activeTab === "vip" && <VIPLoges />}
            {activeTab === "profile" && <UserProfile />}
          </main>
        </div>
      </div>
    </div>
  );
};

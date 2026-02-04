"use client";

import { useState } from "react";
import { MyTickets } from "@/components/features/dashboard/MyTickets";
import { MyLogeBookings } from "@/components/features/dashboard/MyLogeBookings";

export default function TicketsPage() {
  const [activeTab, setActiveTab] = useState<"tickets" | "loges">("tickets");

  return (
    <div className='space-y-12'>
      {/* Tabs */}
      <div className='flex gap-4 border-b border-white/10'>
        <button
          onClick={() => setActiveTab("tickets")}
          className={`pb-4 text-sm tracking-[0.2em] transition-colors relative ${
            activeTab === "tickets"
              ? "text-white"
              : "text-white/40 hover:text-white/60"
          }`}
        >
          BILETY
          {activeTab === "tickets" && (
            <div className='absolute bottom-0 left-0 right-0 h-px bg-white' />
          )}
        </button>
        <button
          onClick={() => setActiveTab("loges")}
          className={`pb-4 text-sm tracking-[0.2em] transition-colors relative ${
            activeTab === "loges"
              ? "text-white"
              : "text-white/40 hover:text-white/60"
          }`}
        >
          LOŻE VIP
          {activeTab === "loges" && (
            <div className='absolute bottom-0 left-0 right-0 h-px bg-white' />
          )}
        </button>
      </div>

      {/* Content */}
      {activeTab === "tickets" ? <MyTickets /> : <MyLogeBookings />}
    </div>
  );
}

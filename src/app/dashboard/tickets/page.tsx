"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { MyTickets } from "@/components/features/dashboard/MyTickets";
import { MyLogeBookings } from "@/components/features/dashboard/MyLogeBookings";

export default function TicketsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<"tickets" | "loges">("tickets");
  const [showSuccess, setShowSuccess] = useState(false);
  const [purchaseType, setPurchaseType] = useState<"ticket" | "loge">("ticket");
  const [fulfilling, setFulfilling] = useState(false);

  // Debug: log all URL params
  useEffect(() => {
    if (searchParams) {
      const allParams: Record<string, string> = {};
      searchParams.forEach((value, key) => {
        allParams[key] = value;
      });
      console.log("📍 All URL params:", allParams);
      console.log("📍 Full URL:", window.location.href);
    }
  }, [searchParams]);

  useEffect(() => {
    const success = searchParams?.get("success");
    const sessionId = searchParams?.get("session_id");
    const type = searchParams?.get("type");

    console.log("🔍 Tickets page params:", {
      success,
      sessionId,
      type,
      fulfilling,
    });

    if (success === "true") {
      console.log("✅ Payment successful, tickets already created in checkout");
      setShowSuccess(true);
      setPurchaseType(type === "loge" ? "loge" : "ticket");

      // Ukryj komunikat po 8 sekundach
      setTimeout(() => setShowSuccess(false), 8000);
    }
  }, [searchParams, fulfilling]);

  return (
    <div className='space-y-12'>
      {/* Success Message */}
      {showSuccess && (
        <div className='bg-zinc-950 border border-green-500/20 rounded-xl overflow-hidden'>
          <div className='bg-gradient-to-r from-green-500/10 to-transparent p-8 md:p-12'>
            <div className='max-w-3xl mx-auto text-center space-y-6'>
              {/* Icon */}
              <div className='inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 mb-4'>
                <svg
                  className='w-10 h-10 text-green-500'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M5 13l4 4L19 7'
                  />
                </svg>
              </div>

              {/* Title */}
              <div>
                <h2 className='text-3xl md:text-4xl font-light tracking-wide mb-3'>
                  {purchaseType === "loge"
                    ? "Loża zarezerwowana pomyślnie!"
                    : "Płatność zakończona sukcesem!"}
                </h2>
                <p className='text-white/60 leading-relaxed'>
                  {purchaseType === "loge"
                    ? "Twoja ekskluzywna loża VIP została zarezerwowana. Szczegóły rezerwacji znajdziesz poniżej."
                    : "Twoje bilety zostały pomyślnie zakupione. Znajdziesz je poniżej z unikalnym kodem QR."}
                </p>
              </div>

              {/* Features */}
              <div className='grid md:grid-cols-3 gap-6 pt-6'>
                <div className='space-y-2'>
                  <div className='text-white/40 text-xs tracking-wider uppercase'>
                    Potwierdzenie email
                  </div>
                  <div className='text-white font-light'>
                    Wysłane na Twój adres
                  </div>
                </div>
                <div className='space-y-2'>
                  <div className='text-white/40 text-xs tracking-wider uppercase'>
                    Bilety PDF
                  </div>
                  <div className='text-white font-light'>Dostępne poniżej</div>
                </div>
                <div className='space-y-2'>
                  <div className='text-white/40 text-xs tracking-wider uppercase'>
                    Kod QR
                  </div>
                  <div className='text-white font-light'>Gotowy do użycia</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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

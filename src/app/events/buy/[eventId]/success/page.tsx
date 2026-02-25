"use client";

import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";

export default function GuestBuySuccessPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <div className="border border-white/10 p-12">
          <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/50 flex items-center justify-center mx-auto mb-8">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl md:text-3xl font-light tracking-wide mb-4">
            Płatność zakończona
          </h1>
          <p className="text-white/60 mb-2">
            Bilet został wysłany na Twój adres email.
          </p>
          <p className="text-white/50 text-sm">
            Sprawdź skrzynkę (również folder spam). PDF biletu jest w załączniku.
          </p>

          <div className="mt-12 space-y-4">
            <Link
              href="/events"
              className="block w-full py-4 bg-white text-black hover:bg-white/90 transition-colors text-sm tracking-[0.2em] font-light text-center"
            >
              Wróć do wydarzeń
            </Link>
            <Link
              href="/"
              className="block w-full py-3 border border-white/20 hover:border-white/40 transition-colors text-sm tracking-wider text-center"
            >
              Strona główna
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

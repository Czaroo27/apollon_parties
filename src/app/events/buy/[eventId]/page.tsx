"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";

type Event = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: string | null;
  price: number;
  salesEnabled: boolean;
};

export default function GuestBuyPage() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
  });
  const [promoCode, setPromoCode] = useState("");
  const [promoValidation, setPromoValidation] = useState<{
    valid: boolean;
    promoCodeId?: string;
    discountAmount?: number;
    finalAmount?: number;
  } | null>(null);
  const [validatingPromo, setValidatingPromo] = useState(false);

  useEffect(() => {
    if (params.eventId) {
      fetchEvent();
    }
  }, [params.eventId]);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${params.eventId}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data);
      } else {
        setEvent(null);
      }
    } catch {
      setEvent(null);
    } finally {
      setLoading(false);
    }
  };

  const validatePromoCode = async () => {
    if (!promoCode.trim() || !form.email.trim()) {
      setPromoValidation(null);
      return;
    }
    setValidatingPromo(true);
    try {
      const res = await fetch("/api/promo-codes/validate-guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoCode,
          amount: Number(event?.price || 0),
          email: form.email.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPromoValidation(data);
      } else {
        const err = await res.json();
        setError(err.error || "Nieprawidłowy kod");
        setPromoValidation(null);
      }
    } catch {
      setPromoValidation(null);
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.email.trim() || !form.firstName.trim() || !form.lastName.trim()) {
      setError("Wypełnij wszystkie pola");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: params.eventId,
          email: form.email.trim(),
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          promoCodeId: promoValidation?.promoCodeId,
          discountAmount: promoValidation?.discountAmount,
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Wystąpił błąd");
        setSubmitting(false);
      }
    } catch {
      setError("Wystąpił błąd");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white'>Ładowanie...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className='min-h-screen bg-black text-white'>
        <Header />
        <div className='max-w-xl mx-auto px-6 py-20 text-center'>
          <p className='text-white/60 mb-6'>Wydarzenie nie istnieje</p>
          <Link href='/events' className='text-white underline'>
            ← Wróć do wydarzeń
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className='min-h-screen bg-black text-white'>
      <Header />

      <div className='max-w-xl mx-auto px-6 py-12 md:py-20'>
        <Link
          href='/events'
          className='text-white/50 hover:text-white text-sm tracking-wider mb-8 inline-block'
        >
          ← Wróć do wydarzeń
        </Link>

        <div className='border border-white/10 p-8 md:p-12'>
          <div className='text-center mb-10'>
            <div className='text-xs text-white/40 tracking-[0.2em] mb-2'>
              KUP BILET JAKO GOŚĆ
            </div>
            <h1 className='text-2xl md:text-3xl font-light tracking-wide'>
              {event.title}
            </h1>
            <p className='text-white/60 mt-2'>{formattedDate}</p>
            <p className='text-white/50 text-sm mt-1'>{event.location}</p>
            <div className='text-2xl font-light mt-6'>
              {promoValidation?.valid
                ? `${promoValidation.finalAmount?.toFixed(0)}`
                : Number(event.price).toFixed(0)}{" "}
              <span className='text-white/50 text-lg'>PLN</span>
              {promoValidation?.valid && (
                <span className='block text-sm text-green-400 mt-1'>
                  zniżka: -{promoValidation.discountAmount} PLN
                </span>
              )}
            </div>
          </div>

          {!event.salesEnabled ? (
            <div className='text-center py-8 border border-red-500/30 bg-red-500/10 text-red-400'>
              Sprzedaż biletów jest wyłączona
            </div>
          ) : (
            <form onSubmit={handleSubmit} className='space-y-6'>
              <div>
                <label className='block text-white/50 text-xs tracking-wider mb-2'>
                  EMAIL *
                </label>
                <input
                  type='email'
                  required
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                  placeholder='twoj@email.com'
                />
              </div>
              <div>
                <label className='block text-white/50 text-xs tracking-wider mb-2'>
                  IMIĘ *
                </label>
                <input
                  type='text'
                  required
                  value={form.firstName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, firstName: e.target.value }))
                  }
                  className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                  placeholder='Jan'
                />
              </div>
              <div>
                <label className='block text-white/50 text-xs tracking-wider mb-2'>
                  NAZWISKO *
                </label>
                <input
                  type='text'
                  required
                  value={form.lastName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lastName: e.target.value }))
                  }
                  className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                  placeholder='Kowalski'
                />
              </div>

              <div className='space-y-2 pt-2 border-t border-white/10'>
                <label className='block text-white/50 text-xs tracking-wider'>
                  KOD PROMOCYJNY (OPCJONALNIE)
                </label>
                <div className='flex gap-2'>
                  <input
                    type='text'
                    placeholder='Wprowadź kod'
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value.toUpperCase());
                      setPromoValidation(null);
                      setError("");
                    }}
                    disabled={validatingPromo}
                    className='flex-1 bg-black border border-white/20 px-4 py-3 text-sm text-white font-mono tracking-wider placeholder:text-white/30 focus:outline-none focus:border-white/40'
                  />
                  <button
                    type='button'
                    onClick={validatePromoCode}
                    disabled={
                      !promoCode.trim() || !form.email.trim() || validatingPromo
                    }
                    className='px-5 py-3 bg-white/10 border border-white/20 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs tracking-wider'
                  >
                    {validatingPromo ? "..." : "ZASTOSUJ"}
                  </button>
                </div>
                {promoValidation?.valid && (
                  <div className='flex items-center gap-2 text-green-400 text-xs bg-green-500/10 px-3 py-2 border border-green-500/20'>
                    <svg
                      className='w-4 h-4 flex-shrink-0'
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
                    <span>Zniżka: -{promoValidation.discountAmount} PLN</span>
                  </div>
                )}
              </div>

              {error && (
                <div className='text-red-400 text-sm py-2'>{error}</div>
              )}

              <p className='text-white/40 text-xs'>
                Bilet PDF zostanie wysłany na podany adres email po opłaceniu.
              </p>

              <button
                type='submit'
                disabled={submitting}
                className='w-full py-4 bg-white text-black hover:bg-white/90 transition-colors disabled:opacity-50 text-sm tracking-[0.2em] font-light'
              >
                {submitting ? "Przekierowywanie..." : "Przejdź do płatności"}
              </button>
            </form>
          )}

          <p className='text-center text-white/40 text-xs mt-8 pt-6 border-t border-white/10'>
            Masz konto?{" "}
            <Link
              href={`/login?callbackUrl=/dashboard/buy/${event.id}`}
              className='text-white/70 hover:text-white underline'
            >
              Zaloguj się i kup bilet
            </Link>
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

type Event = {
  id: string;
  title: string;
  description: string;
  date: Date | string;
  location: string;
  image: string | null;
  capacity: number;
  price: number;
  status: string;
};

export default function BuyTicketPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);
  const [soldTickets, setSoldTickets] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=/dashboard/buy/${params.eventId}`);
      return;
    }

    if (params.eventId) {
      fetchEvent();
    }
  }, [params.eventId, status, router]);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${params.eventId}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data);
        setSoldTickets(data.soldTickets || 0);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        console.error("Failed to fetch event:", res.status, errorData);
        alert(`❌ Nie można załadować wydarzenia: ${errorData.error || 'Event not found'}`);
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Error fetching event:", error);
      alert("❌ Błąd podczas ładowania wydarzenia. Sprawdź połączenie.");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!event) return;

    setPurchasing(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          quantity: quantity,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(
          `✅ Gratulacje! Zakupiono ${quantity} bilet(ów) na ${event.title}!`,
        );
        router.push("/dashboard?tab=tickets");
      } else {
        const error = await res.json();
        alert(`❌ Błąd: ${error.error}`);
      }
    } catch (error) {
      console.error("Error purchasing tickets:", error);
      alert("❌ Wystąpił błąd podczas zakupu biletów");
    } finally {
      setPurchasing(false);
    }
  };

  if (loading || status === "loading") {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white text-xl'>Ładowanie...</div>
      </div>
    );
  }

  if (!event) {
    return null;
  }

  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const availableTickets = event.capacity - soldTickets;
  const totalPrice = event.price * quantity;

  return (
    <div className='min-h-screen bg-black'>
      {/* Header */}
      <div className='border-b border-white/10 bg-black/50 backdrop-blur-sm sticky top-0 z-50'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-16 md:h-20'>
            <button
              onClick={() => router.back()}
              className='flex items-center gap-2 text-white/60 hover:text-white transition-colors'
            >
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
                  d='M15 19l-7-7 7-7'
                />
              </svg>
              Powrót
            </button>
            <h1 className='text-xl md:text-2xl font-bold text-white font-[family-name:var(--font-heading)]'>
              Kup Bilet
            </h1>
            <div className='w-20'></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12'>
        <div className='grid lg:grid-cols-2 gap-8'>
          {/* Event Details */}
          <div className='space-y-6'>
            {/* Image */}
            <div className='relative h-64 md:h-96 rounded-xl overflow-hidden'>
              {event.image ? (
                <div
                  className='absolute inset-0 bg-cover bg-center'
                  style={{ backgroundImage: `url(${event.image})` }}
                />
              ) : (
                <div className='absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center'>
                  <svg
                    className='w-24 h-24 text-white/20'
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
                </div>
              )}
            </div>

            {/* Info */}
            <div className='bg-white/5 border border-white/10 rounded-xl p-6 space-y-4'>
              <h2 className='text-3xl font-bold text-white font-[family-name:var(--font-heading)]'>
                {event.title}
              </h2>
              <p className='text-white/60 leading-relaxed'>
                {event.description}
              </p>

              <div className='space-y-3 pt-4'>
                <div className='flex items-center gap-3 text-white/80'>
                  <svg
                    className='w-5 h-5 text-white/40'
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
                  <span>
                    {formattedDate} • {formattedTime}
                  </span>
                </div>
                <div className='flex items-center gap-3 text-white/80'>
                  <svg
                    className='w-5 h-5 text-white/40'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
                    />
                  </svg>
                  <span>{event.location}</span>
                </div>
                <div className='flex items-center gap-3 text-white/80'>
                  <svg
                    className='w-5 h-5 text-white/40'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z'
                    />
                  </svg>
                  <span>
                    Pozostało {availableTickets} / {event.capacity} miejsc
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Purchase Form */}
          <div className='lg:sticky lg:top-24 h-fit'>
            <div className='bg-white/5 border border-white/10 rounded-xl p-6 md:p-8 space-y-6'>
              <div>
                <h3 className='text-2xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
                  Zamówienie
                </h3>
                <p className='text-white/60 text-sm'>
                  Wybierz liczbę biletów i potwierdź zakup
                </p>
              </div>

              <div className='space-y-4'>
                {/* Quantity Selector */}
                <div>
                  <label className='block text-sm font-medium text-white/80 mb-3'>
                    Liczba biletów
                  </label>
                  <div className='flex items-center gap-4'>
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className='w-12 h-12 rounded-lg bg-white/10 border border-white/20 text-white font-bold text-xl hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      −
                    </button>
                    <div className='flex-1 text-center'>
                      <div className='text-4xl font-bold text-white font-[family-name:var(--font-heading)]'>
                        {quantity}
                      </div>
                      <div className='text-sm text-white/60 mt-1'>
                        {quantity === 1 ? "bilet" : "bilety"}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setQuantity(Math.min(availableTickets, quantity + 1))
                      }
                      disabled={quantity >= availableTickets}
                      className='w-12 h-12 rounded-lg bg-white/10 border border-white/20 text-white font-bold text-xl hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Price Summary */}
                <div className='bg-white/5 rounded-lg p-4 space-y-2'>
                  <div className='flex justify-between text-white/60'>
                    <span>Cena za bilet</span>
                    <span>{event.price} PLN</span>
                  </div>
                  <div className='flex justify-between text-white/60'>
                    <span>Liczba biletów</span>
                    <span>× {quantity}</span>
                  </div>
                  <div className='border-t border-white/10 pt-2 mt-2'>
                    <div className='flex justify-between items-center'>
                      <span className='text-white font-semibold'>Suma</span>
                      <span className='text-3xl font-bold text-white font-[family-name:var(--font-heading)]'>
                        {totalPrice} PLN
                      </span>
                    </div>
                  </div>
                </div>

                {/* Purchase Button */}
                <button
                  onClick={handlePurchase}
                  disabled={purchasing || availableTickets === 0}
                  className='w-full py-4 bg-white text-black rounded-lg font-bold text-lg hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {purchasing
                    ? "Przetwarzanie..."
                    : availableTickets === 0
                      ? "Wyprzedane"
                      : "Potwierdź zakup"}
                </button>

                {availableTickets > 0 && availableTickets <= 10 && (
                  <div className='text-center text-sm text-yellow-400'>
                    ⚠️ Zostało tylko {availableTickets} miejsc!
                  </div>
                )}
              </div>

              {/* Info */}
              <div className='pt-4 border-t border-white/10 space-y-2 text-sm text-white/60'>
                <p className='flex items-start gap-2'>
                  <svg
                    className='w-5 h-5 flex-shrink-0 mt-0.5'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                  Bilet zostanie wysłany na Twoje konto
                </p>
                <p className='flex items-start gap-2'>
                  <svg
                    className='w-5 h-5 flex-shrink-0 mt-0.5'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                    />
                  </svg>
                  Bezpieczna transakcja
                </p>
                <p className='flex items-start gap-2'>
                  <svg
                    className='w-5 h-5 flex-shrink-0 mt-0.5'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z'
                    />
                  </svg>
                  Unikalny kod QR do wejścia
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

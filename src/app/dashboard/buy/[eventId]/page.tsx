"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useToast } from "@/contexts/ToastContext";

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
  salesEnabled: boolean;
};

export default function BuyTicketPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { showToast } = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);
  const [soldTickets, setSoldTickets] = useState(0);
  const [attendees, setAttendees] = useState<
    Array<{ firstName: string; lastName: string }>
  >([{ firstName: "", lastName: "" }]);
  const [promoCode, setPromoCode] = useState("");
  const [promoValidation, setPromoValidation] = useState<{
    valid: boolean;
    promoCodeId?: string;
    discountAmount?: number;
    finalAmount?: number;
  } | null>(null);
  const [validatingPromo, setValidatingPromo] = useState(false);

  useEffect(() => {
    if (session?.user?.name) {
      const nameParts = session.user.name.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";
      setAttendees([{ firstName, lastName }]);
    }
  }, [session]);

  useEffect(() => {
    // Aktualizuj liczbę uczestników gdy zmienia się quantity
    setAttendees((prev) => {
      const newAttendees = [...prev];
      if (quantity > prev.length) {
        // Dodaj nowe puste pola
        for (let i = prev.length; i < quantity; i++) {
          newAttendees.push({ firstName: "", lastName: "" });
        }
      } else if (quantity < prev.length) {
        // Usuń nadmiarowe pola
        newAttendees.splice(quantity);
      }
      return newAttendees;
    });
  }, [quantity]);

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
        const errorData = await res
          .json()
          .catch(() => ({ error: "Unknown error" }));
        console.error("Failed to fetch event:", res.status, errorData);
        showToast(
          `Nie można załadować wydarzenia: ${errorData.error || "Event not found"}`,
          "error",
        );
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Error fetching event:", error);
      showToast(
        "Błąd podczas ładowania wydarzenia. Sprawdź połączenie.",
        "error",
      );
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const validatePromoCode = async () => {
    if (!promoCode.trim()) {
      setPromoValidation(null);
      return;
    }

    setValidatingPromo(true);
    try {
      const res = await fetch("/api/promo-codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoCode,
          amount: totalPrice,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPromoValidation(data);
        showToast("Kod promocyjny zastosowany!", "success");
      } else {
        const error = await res.json();
        showToast(error.error || "Nieprawidłowy kod", "error");
        setPromoValidation(null);
      }
    } catch (error) {
      showToast("Błąd podczas walidacji kodu", "error");
      setPromoValidation(null);
    } finally {
      setValidatingPromo(false);
    }
  };

  const handlePurchase = async () => {
    if (!event) return;

    // Walidacja - sprawdź czy wszystkie pola są wypełnione
    const allFilled = attendees.every(
      (a) => a.firstName.trim() && a.lastName.trim(),
    );
    if (!allFilled) {
      showToast("Wypełnij imię i nazwisko dla każdego biletu", "error");
      return;
    }

    setPurchasing(true);
    try {
      // Utwórz sesję checkout Stripe
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          quantity: quantity,
          attendees: attendees,
          promoCodeId: promoValidation?.promoCodeId,
          discountAmount: promoValidation?.discountAmount,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Przekieruj do Stripe Checkout
        window.location.href = data.url;
      } else {
        const error = await res.json();
        showToast(`Błąd: ${error.error}`, "error");
        setPurchasing(false);
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
      showToast("Wystąpił błąd podczas tworzenia sesji płatności", "error");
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
  const isEventStarted = new Date() >= eventDate;
  const canPurchase =
    !isEventStarted && event.salesEnabled && availableTickets > 0;

  return (
    <div className='min-h-screen w-full min-w-0 bg-black text-white flex flex-col overflow-x-hidden'>
      {/* Header */}
      <div className='border-b border-white/10 flex-shrink-0'>
        <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 py-6'>
          <div className='flex items-center justify-between'>
            <button
              onClick={() => router.back()}
              className='text-white/40 hover:text-white transition-colors text-sm tracking-[0.2em]'
            >
              ← POWRÓT
            </button>
            <h1 className='text-sm tracking-[0.3em] text-white/60'>
              KUP BILET
            </h1>
            <div className='w-24'></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12'>
        <div className='grid lg:grid-cols-2 gap-8 lg:gap-12 min-w-0'>
          {/* Left: Image & Details */}
          <div className='flex flex-col gap-6 lg:gap-8 min-w-0'>
            {/* Image */}
            {event.image && (
              <div className='relative w-full h-[240px] sm:h-[300px] lg:h-[400px] overflow-hidden rounded-none'>
                <div
                  className='absolute inset-0 bg-cover bg-center'
                  style={{ backgroundImage: `url(${event.image})` }}
                />
                <div className='absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent' />
              </div>
            )}

            {/* Info */}
            <div className='space-y-6 min-w-0'>
              <div>
                <div className='text-white/30 text-xs tracking-[0.2em] mb-4'>
                  {formattedDate} • {formattedTime}
                </div>
                <h2 className='text-3xl md:text-4xl font-light tracking-wide mb-4'>
                  {event.title}
                </h2>
                <p className='text-white/50 font-light leading-relaxed'>
                  {event.description}
                </p>
              </div>

              <div className='grid grid-cols-2 gap-4 sm:gap-6 pt-6 border-t border-white/10'>
                <div className='min-w-0'>
                  <div className='text-white/30 text-xs tracking-[0.2em] mb-2'>
                    LOKALIZACJA
                  </div>
                  <div className='text-white/80 text-sm break-words'>{event.location}</div>
                </div>
                <div>
                  {/* placeholder for alignment */}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Purchase Form */}
          <div className='flex items-center min-w-0'>
            <div className='border border-white/10 p-6 sm:p-10 w-full min-w-0 space-y-6 sm:space-y-8'>
              <div className='text-center pb-6 border-b border-white/10'>
                <div className='text-white/30 text-xs tracking-[0.3em] mb-4'>
                  CENA BILETU
                </div>
                <div className='text-5xl font-light tracking-tight'>
                  {event.price}
                  <span className='text-xl text-white/40 ml-2'>PLN</span>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className='space-y-4'>
                <div className='text-white/30 text-xs tracking-[0.2em] text-center'>
                  LICZBA BILETÓW
                </div>
                <div className='flex items-center justify-center gap-6'>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-light'
                  >
                    −
                  </button>
                  <div className='text-5xl font-light w-20 text-center'>
                    {quantity}
                  </div>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(availableTickets, quantity + 1))
                    }
                    disabled={quantity >= availableTickets}
                    className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-light'
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Attendees Names */}
              <div className='space-y-4 pt-4 border-t border-white/10'>
                <div className='text-white/30 text-xs tracking-[0.2em] text-center'>
                  DANE UCZESTNIKÓW
                </div>
                <div className='space-y-3 max-h-[300px] overflow-y-auto pr-2'>
                  {attendees.map((attendee, index) => (
                    <div key={index} className='space-y-2'>
                      <div className='text-white/40 text-xs tracking-wider'>
                        {index === 0 ? "TY" : `OSOBA ${index + 1}`}
                      </div>
                      <div className='grid grid-cols-2 gap-2'>
                        <input
                          type='text'
                          placeholder='Imię'
                          value={attendee.firstName}
                          onChange={(e) => {
                            const newAttendees = [...attendees];
                            newAttendees[index].firstName = e.target.value;
                            setAttendees(newAttendees);
                          }}
                          className='bg-black border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                        />
                        <input
                          type='text'
                          placeholder='Nazwisko'
                          value={attendee.lastName}
                          onChange={(e) => {
                            const newAttendees = [...attendees];
                            newAttendees[index].lastName = e.target.value;
                            setAttendees(newAttendees);
                          }}
                          className='bg-black border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Promo Code */}
              <div className='space-y-3 pt-4 border-t border-white/10'>
                <div className='text-white/30 text-xs tracking-[0.2em] text-center'>
                  KOD PROMOCYJNY (OPCJONALNIE)
                </div>
                <div className='flex gap-2 min-w-0'>
                  <input
                    type='text'
                    placeholder='Wprowadź kod'
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value.toUpperCase());
                      setPromoValidation(null);
                    }}
                    disabled={validatingPromo}
                    className='flex-1 min-w-0 bg-black border border-white/20 px-4 py-3 text-sm text-white font-mono tracking-wider placeholder:text-white/30 focus:outline-none focus:border-white/40 disabled:opacity-50'
                  />
                  <button
                    onClick={validatePromoCode}
                    disabled={!promoCode.trim() || validatingPromo}
                    className='px-6 py-3 bg-white/10 border border-white/20 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs tracking-wider'
                  >
                    {validatingPromo ? "..." : "ZASTOSUJ"}
                  </button>
                </div>
                {promoValidation?.valid && (
                  <div className='flex items-center gap-2 text-green-400 text-xs tracking-wide bg-green-500/10 px-3 py-2 border border-green-500/20'>
                    <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                    </svg>
                    <span>Zniżka: -{promoValidation.discountAmount} PLN</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className='py-6 border-y border-white/10'>
                <div className='space-y-3'>
                  {promoValidation?.valid && (
                    <>
                      <div className='flex items-center justify-between text-sm text-white/40'>
                        <span>Przed zniżką</span>
                        <span>{totalPrice} PLN</span>
                      </div>
                      <div className='flex items-center justify-between text-sm text-green-400'>
                        <span>Zniżka</span>
                        <span>-{promoValidation.discountAmount} PLN</span>
                      </div>
                    </>
                  )}
                  <div className='flex items-end justify-between'>
                    <div className='text-white/30 text-xs tracking-[0.2em]'>
                      SUMA
                    </div>
                    <div className='text-4xl font-light tracking-tight'>
                      {promoValidation?.valid ? promoValidation.finalAmount : totalPrice}
                      <span className='text-xl text-white/40 ml-2'>PLN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Purchase Button */}
              <button
                onClick={handlePurchase}
                disabled={!canPurchase || purchasing}
                className='w-full py-5 bg-white text-black hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm tracking-[0.2em] font-light'
              >
                {purchasing
                  ? "PRZETWARZANIE..."
                  : isEventStarted
                    ? "WYDARZENIE SIĘ ROZPOCZĘŁO"
                    : !event.salesEnabled
                      ? "SPRZEDAŻ WYŁĄCZONA"
                      : availableTickets === 0
                        ? "WYPRZEDANE"
                        : "POTWIERDŹ ZAKUP"}
              </button>

              {!event.salesEnabled && (
                <div className='text-center text-xs text-red-400 tracking-wider bg-red-500/10 py-3 border border-red-500/20'>
                  ⚠️ Sprzedaż biletów na to wydarzenie jest tymczasowo wyłączona
                </div>
              )}

              {availableTickets > 0 && availableTickets <= 10 && (
                <div className='text-center text-xs text-white/40 tracking-wider'>
                  Pozostało tylko {availableTickets} miejsc
                </div>
              )}

              {/* Info */}
              <div className='pt-6 space-y-2 text-xs text-white/40 leading-relaxed'>
                <p>• Bilet dodany do Twojego konta</p>
                <p>• Unikalny kod QR do wejścia</p>
                <p>• Pobierz bilet w PDF</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string | null;
  goldLogesAvailable: number;
  diamondLogesAvailable: number;
}

const alcoholOptions = [
  { name: "Belvedere", price: 500 },
  { name: "Belvedere Chrome", price: 900 },
  { name: "Tequila Olmeca", price: 490 },
  { name: "Whisky Jack Daniels", price: 440 },
  { name: "Moet Brut 0.75L", price: 600 },
  { name: "Moet Ice 0.75L", price: 700 },
  { name: "Dom Perignon Green Led", price: 2200 },
];

const loges = [
  {
    id: "GOLD",
    name: "GOLD LOGE",
    price: 700,
    capacity: 7,
    image:
      "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2400",
  },
  {
    id: "DIAMOND",
    name: "DIAMOND LOGE",
    price: 1400,
    capacity: 14,
    image:
      "https://images.unsplash.com/photo-1598387993281-cecf8b71a8f8?q=80&w=2400",
  },
];

export default function LogeBookingView({ eventId }: { eventId: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedLoge, setSelectedLoge] = useState<string | null>(null);
  const [selectedAlcohol, setSelectedAlcohol] = useState<string>(
    alcoholOptions[0].name,
  );

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`/api/events/${eventId}`);
        if (res.ok) {
          const data = await res.json();
          setEvent(data);
        }
      } catch (error) {
        console.error("Failed to fetch event:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  const handleBookLoge = async () => {
    if (!session) {
      router.push(`/login?callbackUrl=/loges/${eventId}`);
      return;
    }

    if (!selectedLoge) return;

    setBooking(true);

    try {
      const selectedAlcoholData = alcoholOptions.find(
        (a) => a.name === selectedAlcohol,
      );

      const res = await fetch("/api/loges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          logeType: selectedLoge,
          alcoholType: selectedAlcohol,
          alcoholPrice: selectedAlcoholData?.price,
        }),
      });

      if (res.ok) {
        router.push("/dashboard?tab=loges");
      } else {
        const error = await res.json();
        alert(error.error || "Failed to book loge");
      }
    } catch (error) {
      console.error("Booking error:", error);
      alert("Failed to book loge");
    } finally {
      setBooking(false);
    }
  };

  const selectedLogeData = loges.find((l) => l.id === selectedLoge);
  const selectedAlcoholData = alcoholOptions.find(
    (a) => a.name === selectedAlcohol,
  );

  if (loading) {
    return (
      <div className='min-h-screen bg-black text-white flex items-center justify-center'>
        <Header />
        <div className='inline-block w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin' />
        <Footer />
      </div>
    );
  }

  if (!event) {
    return (
      <div className='min-h-screen bg-black text-white'>
        <Header />
        <div className='flex items-center justify-center min-h-[60vh]'>
          <div className='text-center'>
            <h2 className='text-2xl font-light tracking-wide mb-4'>
              Wydarzenie nie znalezione
            </h2>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-black text-white'>
      <Header />

      {/* Hero */}
      <section className='relative h-[40vh] flex items-center justify-center overflow-hidden'>
        <div
          className='absolute inset-0 bg-cover bg-center'
          style={{
            backgroundImage: event.image
              ? `url(${event.image})`
              : "url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2400')",
          }}
        >
          <div className='absolute inset-0 bg-black/70' />
        </div>

        <div className='relative z-10 text-center px-4 max-w-5xl'>
          <div className='mb-6'>
            <div className='inline-block px-6 py-2 border border-white/20 backdrop-blur-sm mb-4'>
              <span className='text-xs tracking-[0.3em] font-light'>
                VIP BOOKING
              </span>
            </div>
          </div>
          <h1 className='text-4xl md:text-6xl font-light tracking-[0.2em] mb-4 font-[family-name:var(--font-heading)]'>
            {event.title}
          </h1>
          <p className='text-lg text-white/70'>
            {new Date(event.date).toLocaleDateString("pl-PL", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            • {event.location}
          </p>
        </div>
      </section>

      {/* Loges Selection */}
      <section className='py-32 px-4'>
        <div className='max-w-7xl mx-auto'>
          <div className='text-center mb-20'>
            <h2 className='text-4xl md:text-6xl font-light tracking-wide mb-4 font-[family-name:var(--font-heading)]'>
              WYBIERZ LOŻĘ
            </h2>
            <p className='text-white/50'>
              Dostępność:{" "}
              <span className='text-white'>
                Gold ({event.goldLogesAvailable}), Diamond (
                {event.diamondLogesAvailable})
              </span>
            </p>
          </div>

          <div className='grid md:grid-cols-2 gap-8 mb-20'>
            {loges.map((loge) => {
              const available =
                loge.id === "GOLD"
                  ? event.goldLogesAvailable
                  : event.diamondLogesAvailable;

              return (
                <button
                  key={loge.id}
                  onClick={() => available > 0 && setSelectedLoge(loge.id)}
                  disabled={available <= 0}
                  className={`relative aspect-[4/5] overflow-hidden border transition-all ${
                    selectedLoge === loge.id
                      ? "border-white scale-[1.02]"
                      : "border-white/10 hover:border-white/30"
                  } ${available <= 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <div
                    className='absolute inset-0 bg-cover bg-center grayscale'
                    style={{ backgroundImage: `url('${loge.image}')` }}
                  >
                    <div className='absolute inset-0 bg-black/50' />
                  </div>

                  {available <= 0 && (
                    <div className='absolute inset-0 flex items-center justify-center bg-black/70'>
                      <span className='text-2xl tracking-wide font-light'>
                        WYPRZEDANE
                      </span>
                    </div>
                  )}

                  <div className='absolute inset-0 p-8 flex flex-col justify-between'>
                    <div className='self-end px-4 py-2 bg-black/80 backdrop-blur-sm border border-white/10'>
                      <div className='text-2xl font-light'>{loge.capacity}</div>
                      <div className='text-xs tracking-wider text-white/50'>
                        OSÓB
                      </div>
                    </div>

                    <div>
                      <h3 className='text-3xl font-light tracking-wider mb-2'>
                        {loge.name}
                      </h3>
                      <div className='text-4xl font-light'>
                        {loge.price} PLN
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Alcohol Selection */}
          {selectedLogeData && (
            <div className='max-w-3xl mx-auto space-y-8'>
              <div className='text-center pb-8 border-b border-white/10'>
                <h3 className='text-3xl font-light tracking-wide mb-2'>
                  Wybierz alkohol
                </h3>
                <p className='text-white/50'>Obowiązkowy element rezerwacji</p>
              </div>

              <div className='space-y-3'>
                {alcoholOptions.map((alcohol) => (
                  <button
                    key={alcohol.name}
                    onClick={() => setSelectedAlcohol(alcohol.name)}
                    className={`w-full p-6 border transition-all text-left ${
                      selectedAlcohol === alcohol.name
                        ? "bg-white text-black border-white"
                        : "bg-transparent text-white border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className='flex items-center justify-between'>
                      <span className='text-lg font-light tracking-wide'>
                        {alcohol.name}
                      </span>
                      <span className='text-2xl font-light'>
                        {alcohol.price} PLN
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Summary */}
              <div className='pt-8 border-t border-white/10 space-y-6'>
                <div className='space-y-3 text-lg'>
                  <div className='flex justify-between text-white/50'>
                    <span>Loga {selectedLogeData.name}</span>
                    <span>{selectedLogeData.price} PLN</span>
                  </div>
                  <div className='flex justify-between text-white/50'>
                    <span>{selectedAlcohol}</span>
                    <span>{selectedAlcoholData?.price} PLN</span>
                  </div>
                </div>

                <div className='flex justify-between text-3xl font-light pt-6 border-t border-white/10'>
                  <span>RAZEM</span>
                  <span>
                    {selectedLogeData.price + (selectedAlcoholData?.price || 0)}{" "}
                    PLN
                  </span>
                </div>

                <button
                  onClick={handleBookLoge}
                  disabled={booking}
                  className='w-full py-6 bg-white text-black hover:bg-white/90 transition-all tracking-[0.2em] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {booking ? "REZERWOWANIE..." : "POTWIERDŹ REZERWACJĘ"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

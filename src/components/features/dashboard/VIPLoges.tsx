"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type LogeType = "GOLD" | "DIAMOND";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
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

const luxuryImages = [
  "https://images.unsplash.com/photo-1519167758481-83f29da8c8d1?w=1200&q=80",
  "https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=1200&q=80",
  "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80",
  "https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80",
  "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=800&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80",
];

export const VIPLoges = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedLoge, setSelectedLoge] = useState<LogeType | null>(null);
  const [selectedAlcohol, setSelectedAlcohol] = useState<{
    name: string;
    price: number;
  } | null>(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();
        if (!mounted) return;
        const upcoming = data.filter(
          (e: Event) => new Date(e.date) > new Date(),
        );
        setEvents(upcoming);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const getLogePrice = (t: LogeType) => (t === "GOLD" ? 700 : 1400);
  const getTotalPrice = () =>
    selectedLoge && selectedAlcohol
      ? getLogePrice(selectedLoge) + selectedAlcohol.price
      : 0;

  const handleBooking = async () => {
    if (!selectedEvent || !selectedLoge || !selectedAlcohol) return;
    setBooking(true);
    try {
      const res = await fetch("/api/loges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          logeType: selectedLoge,
          alcoholType: selectedAlcohol.name,
          alcoholPrice: selectedAlcohol.price,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "booking failed");
      }

      // success
      setSelectedEvent(null);
      setSelectedLoge(null);
      setSelectedAlcohol(null);
      setTimeout(() => fetch("/api/events").catch(() => {}), 200);
      alert("Rezerwacja loży potwierdzona — sprawdź e‑mail.");
    } catch (err) {
      console.error(err);
      alert("Błąd podczas rezerwacji — spróbuj ponownie.");
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className='space-y-8'>
      <div className='relative h-[380px] rounded-lg overflow-hidden'>
        <img
          src={luxuryImages[5]}
          alt='VIP'
          className='w-full h-full object-cover grayscale'
        />
        <div className='absolute inset-0 flex items-center justify-center'>
          <div className='text-center text-white'>
            <div className='inline-block border border-white/30 px-6 py-2 mb-6 text-xs tracking-widest'>
              EXCLUSIVE ACCESS
            </div>
            <h2 className='text-4xl font-light tracking-wider'>LOŻE VIP</h2>
            <p className='mt-4 max-w-xl mx-auto text-white/70'>
              Doświadcz najwyższego poziomu luksusu i ekskluzywności.
            </p>
          </div>
        </div>
      </div>

      <div className='bg-zinc-950 rounded-lg p-8'>
        <h3 className='text-3xl font-light mb-6'>WYJĄTKOWE WNĘTRZA</h3>
        <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
          {luxuryImages.map((src, i) => (
            <div key={i} className='h-44 overflow-hidden rounded'>
              <img
                src={src}
                alt={`img-${i}`}
                className='w-full h-full object-cover grayscale'
              />
            </div>
          ))}
        </div>
      </div>

      <div className='bg-zinc-950 rounded-lg p-8'>
        <h3 className='text-3xl font-light mb-6'>WYBIERZ SWOJĄ LOŻĘ</h3>
        <div className='grid md:grid-cols-2 gap-8'>
          <div className='border p-6'>
            <h4 className='text-2xl'>GOLD</h4>
            <p className='text-white/70'>Dla 7 osób — 700 PLN</p>
          </div>
          <div className='border p-6'>
            <h4 className='text-2xl'>DIAMOND</h4>
            <p className='text-white/70'>Dla 14 osób — 1400 PLN</p>
          </div>
        </div>
      </div>

      <div className='bg-zinc-950 rounded-lg p-8'>
        <h3 className='text-3xl font-light mb-6'>NADCHODZĄCE WYDARZENIA</h3>

        {loading ? (
          <div className='py-12 text-center text-white/50'>
            Ładowanie wydarzeń…
          </div>
        ) : events.length === 0 ? (
          <div className='py-12 text-center text-white/50'>
            Brak dostępnych wydarzeń
          </div>
        ) : (
          <div className='space-y-6'>
            {events.map((ev) => (
              <div
                key={ev.id}
                className='border p-4 flex items-center justify-between'
              >
                <div>
                  <div className='text-lg'>{ev.title}</div>
                  <div className='text-sm text-white/60'>
                    {new Date(ev.date).toLocaleDateString("pl-PL")}
                  </div>
                </div>
                <div className='flex gap-3'>
                  <button
                    className='px-4 py-2 border'
                    disabled={ev.goldLogesAvailable === 0}
                    onClick={() => {
                      setSelectedEvent(ev);
                      setSelectedLoge("GOLD");
                      setSelectedAlcohol(null);
                    }}
                  >
                    GOLD
                  </button>

                  <button
                    className='px-4 py-2 border'
                    disabled={ev.diamondLogesAvailable === 0}
                    onClick={() => {
                      setSelectedEvent(ev);
                      setSelectedLoge("DIAMOND");
                      setSelectedAlcohol(null);
                    }}
                  >
                    DIAMOND
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedEvent && selectedLoge && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70'>
          <div className='bg-zinc-950 p-8 max-w-2xl w-full rounded'>
            <div className='flex justify-between items-start mb-6'>
              <div>
                <div className='text-2xl'>{selectedEvent.title}</div>
                <div className='text-white/70'>
                  Loża {selectedLoge} — {getLogePrice(selectedLoge)} PLN
                </div>
              </div>
              <button
                className='text-white/50'
                onClick={() => {
                  setSelectedEvent(null);
                  setSelectedLoge(null);
                  setSelectedAlcohol(null);
                }}
              >
                ✕
              </button>
            </div>

            <div className='mb-6'>
              <div className='grid md:grid-cols-2 gap-3'>
                {alcoholOptions.map((a) => (
                  <button
                    key={a.name}
                    onClick={() => setSelectedAlcohol(a)}
                    className={
                      selectedAlcohol?.name === a.name
                        ? "border bg-white text-black p-4"
                        : "border p-4"
                    }
                  >
                    <div className='font-light'>{a.name}</div>
                    <div className='text-sm text-white/60'>{a.price} PLN</div>
                  </button>
                ))}
              </div>
            </div>

            {selectedAlcohol && (
              <div>
                <div className='flex justify-between mb-4 text-white/70'>
                  <div>Loża {selectedLoge}</div>
                  <div>{getLogePrice(selectedLoge)} PLN</div>
                </div>
                <div className='flex justify-between mb-6 text-white/70'>
                  <div>{selectedAlcohol.name}</div>
                  <div>{selectedAlcohol.price} PLN</div>
                </div>

                <div className='flex flex-col gap-3'>
                  <div className='flex justify-between text-2xl'>
                    <div>SUMA</div>
                    <div>{getTotalPrice()} PLN</div>
                  </div>

                  <button
                    onClick={handleBooking}
                    disabled={booking}
                    className='w-full py-3 bg-white text-black'
                  >
                    {booking ? "PRZETWARZANIE..." : "POTWIERDŹ REZERWACJĘ"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

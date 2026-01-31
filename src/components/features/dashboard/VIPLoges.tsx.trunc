"use client";

import { useState, useEffect } from "react";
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
  const [selectedAlcohol, setSelectedAlcohol] = useState<{ name: string; price: number } | null>(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events");
      const data = await res.json();
      const upcoming = data.filter((event: Event) => new Date(event.date) > new Date());
      setEvents(upcoming);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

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

      if (res.ok) {
        alert("Rezerwacja loży potwierdzona! Sprawdź swoją skrzynkę e-mail.");
        setSelectedEvent(null);
        setSelectedLoge(null);
        setSelectedAlcohol(null);
        fetchEvents();
      } else {
        const error = await res.json();
        alert(error.error || "Błąd podczas rezerwacji");
      }
    } catch (error) {
      console.error("Booking error:", error);
      alert("Wystąpił błąd podczas rezerwacji");
    } finally {
      setBooking(false);
    }
  };

  const getLogePrice = (type: LogeType) => (type === "GOLD" ? 700 : 1400);
  const getTotalPrice = () => {
    if (!selectedLoge || !selectedAlcohol) return 0;
    return getLogePrice(selectedLoge) + selectedAlcohol.price;
  };

  return (
    <div className='space-y-8'>
      {/* Hero Section */}
      <div className='relative h-[400px] rounded-lg overflow-hidden group'>
        <img
          src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80'
          alt='Luxury VIP Lounge'
          className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
        />
        <div className='absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black'></div>
        <div className='absolute inset-0 flex items-center justify-center'>
          <div className='text-center'>
            <div className='inline-block border border-white/30 px-6 py-2 mb-6'>
              <span className='text-xs tracking-[0.3em] text-white/90'>EXCLUSIVE ACCESS</span>
            </div>
            <h1 className='text-5xl md:text-6xl font-light tracking-[0.2em] mb-4'>
              LOŻE VIP
            </h1>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-4'></div>
            <p className='text-lg text-white/70 font-light tracking-[0.15em] max-w-xl mx-auto px-4'>
              Doświadcz najwyższego poziomu luksusu i ekskluzywności
            </p>
          </div>
        </div>
      </div>

      {/* Gallery Section */}
      <div className='bg-zinc-950 rounded-lg p-8'>
        <div className='text-center mb-8'>
          <div className='inline-block border border-white/30 px-4 py-1 mb-4'>
            <span className='text-xs tracking-[0.3em] text-white/90'>LUXURY</span>
          </div>
          <h2 className='text-3xl font-light tracking-[0.2em] mb-4'>
            WYJĄTKOWE WNĘTRZA
          </h2>
        </div>

        <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
          {luxuryImages.map((img, index) => (
            <div key={index} className='relative h-48 overflow-hidden rounded group'>
              <img
                src={img}
                alt={`VIP Interior ${index + 1}`}
                className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
              />
            </div>
          ))}
        </div>
      </div>

      {/* Loges Package Selection */}
      <div className='bg-zinc-950 rounded-lg p-8'>
        <div className='text-center mb-8'>
          <div className='inline-block border border-white/30 px-4 py-1 mb-4'>
            <span className='text-xs tracking-[0.3em] text-white/90'>PACKAGES</span>
          </div>
          <h2 className='text-3xl font-light tracking-[0.2em]'>
            WYBIERZ SWOJĄ LOŻĘ
          </h2>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
          {/* Gold Loge */}
          <div className='border border-white/10 p-8 group hover:border-white/30 transition-all'>
            <div className='relative h-64 mb-6 overflow-hidden rounded'>
              <img
                src='https://images.unsplash.com/photo-1598387993281-cecf8b71a8f8?w=800&q=80'
                alt='Gold Loge'
                className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
              />
            </div>
            <h3 className='text-3xl font-light tracking-[0.2em] mb-3'>GOLD</h3>
            <div className='w-px h-8 bg-gradient-to-b from-white/50 to-transparent mb-4'></div>
            <p className='text-white/70 font-light mb-6 tracking-wide'>
              Ekskluzywna przestrzeń dla 7 osób
            </p>
            <div className='text-2xl font-light tracking-wider mb-6'>700 PLN</div>
            <ul className='space-y-3 text-white/70 font-light text-sm'>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Osobny stolik VIP</span>
              </li>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Dedykowana obsługa</span>
              </li>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Premium alkohol</span>
              </li>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Priorytetowe wejście</span>
              </li>
            </ul>
          </div>

          {/* Diamond Loge */}
          <div className='border border-white/10 p-8 group hover:border-white/30 transition-all'>
            <div className='relative h-64 mb-6 overflow-hidden rounded'>
              <img
                src='https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800&q=80'
                alt='Diamond Loge'
                className='w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700'
              />
            </div>
            <h3 className='text-3xl font-light tracking-[0.2em] mb-3'>DIAMOND</h3>
            <div className='w-px h-8 bg-gradient-to-b from-white/50 to-transparent mb-4'></div>
            <p className='text-white/70 font-light mb-6 tracking-wide'>
              Najwyższy poziom luksusu dla 14 osób
            </p>
            <div className='text-2xl font-light tracking-wider mb-6'>1400 PLN</div>
            <ul className='space-y-3 text-white/70 font-light text-sm'>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Prywatna loża z widokiem</span>
              </li>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Concierge service</span>
              </li>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Top shelf alkohol</span>
              </li>
              <li className='flex items-center gap-2'>
                <div className='w-1 h-1 bg-white/50'></div>
                <span>Backstage access</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className='bg-zinc-950 rounded-lg p-8'>
        <div className='text-center mb-8'>
          <div className='inline-block border border-white/30 px-4 py-1 mb-4'>
            <span className='text-xs tracking-[0.3em] text-white/90'>EVENTS</span>
          </div>
          <h2 className='text-3xl font-light tracking-[0.2em]'>
            NADCHODZĄCE WYDARZENIA
          </h2>
        </div>

        {loading ? (
          <div className='text-center py-12 text-white/50'>Ładowanie wydarzeń...</div>
        ) : events.length === 0 ? (
          <div className='text-center py-12 text-white/50'>Brak dostępnych wydarzeń</div>
        ) : (
          <div className='space-y-6'>
            {events.map((event) => (
              <div
                key={event.id}
                className='border border-white/10 p-6 hover:border-white/30 transition-all'
              >
                <div className='grid grid-cols-1 md:grid-cols-3 gap-6 items-center'>
                  <div>
                    <h3 className='text-xl font-light tracking-[0.15em] mb-2'>
                      {event.title}
                    </h3>
                    <p className='text-white/70 font-light text-sm'>
                      {new Date(event.date).toLocaleDateString("pl-PL", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                    <p className='text-white/50 text-xs mt-1'>{event.location}</p>
                  </div>

                  <div className='flex gap-6 items-center justify-center'>
                    <div className='text-center'>
                      <div className='text-xs text-white/50 mb-1 tracking-wider'>GOLD</div>
                      <div className='text-xl font-light'>
                        {event.goldLogesAvailable}
                      </div>
                      <div className='text-xs text-white/40 mt-1'>dostępne</div>
                    </div>
                    <div className='w-px h-12 bg-white/10'></div>
                    <div className='text-center'>
                      <div className='text-xs text-white/50 mb-1 tracking-wider'>DIAMOND</div>
                      <div className='text-xl font-light'>
                        {event.diamondLogesAvailable}
                      </div>
                      <div className='text-xs text-white/40 mt-1'>dostępne</div>
                    </div>
                  </div>

                  <div className='flex gap-3 justify-end'>
                    <button
                      onClick={() => {
                        setSelectedEvent(event);
                        setSelectedLoge("GOLD");
                        setSelectedAlcohol(null);
                      }}
                      disabled={event.goldLogesAvailable === 0}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";
import { useToast } from "@/contexts/ToastContext";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string | null;
  goldLogesAvailable: number;
  diamondLogesAvailable: number;
  salesEnabled: boolean;
}

const alcoholOptions = [
  { name: "Belvedere", price: 500 },
  { name: "Belvedere 1.75L", price: 1400 },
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
    price: 1000,
    capacity: 7,
    image:
      "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2400",
  },
  {
    id: "DIAMOND",
    name: "DIAMOND LOGE",
    price: 2000,
    capacity: 14,
    image:
      "https://images.unsplash.com/photo-1598387993281-cecf8b71a8f8?q=80&w=2400",
  },
];

export default function LogeBookingView({ eventId }: { eventId: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const { showToast } = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedLoge, setSelectedLoge] = useState<string | null>(null);
  const [selectedAlcohol, setSelectedAlcohol] = useState<string>(
    alcoholOptions[0].name,
  );
  const [comment, setComment] = useState<string>("");
  const [attendees, setAttendees] = useState<
    Array<{ firstName: string; lastName: string }>
  >([]);
  const [numberOfPeople, setNumberOfPeople] = useState<number>(0);

  // Ustawianie domyślnych danych właściciela
  useEffect(() => {
    if (session?.user?.name) {
      const nameParts = session.user.name.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";
      setAttendees([{ firstName, lastName }]);
      setNumberOfPeople(1);
    }
  }, [session]);

  // Aktualizowanie listy uczestników gdy zmienia się liczba osób
  useEffect(() => {
    if (numberOfPeople > attendees.length) {
      const newAttendees = [...attendees];
      for (let i = attendees.length; i < numberOfPeople; i++) {
        newAttendees.push({ firstName: "", lastName: "" });
      }
      setAttendees(newAttendees);
    } else if (numberOfPeople < attendees.length) {
      setAttendees((prev) => prev.slice(0, numberOfPeople));
    }
  }, [numberOfPeople]);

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

    // Walidacja - sprawdź czy wszystkie pola są wypełnione
    if (numberOfPeople === 0) {
      showToast("Podaj liczbę osób", "error");
      return;
    }

    const allFilled = attendees
      .slice(0, numberOfPeople)
      .every((a) => a.firstName.trim() && a.lastName.trim());
    if (!allFilled) {
      showToast("Wypełnij imię i nazwisko dla wszystkich uczestników", "error");
      return;
    }

    setBooking(true);

    try {
      const selectedAlcoholData = alcoholOptions.find(
        (a) => a.name === selectedAlcohol,
      );
      const totalAlcoholPrice = selectedAlcoholData?.price || 0;

      const res = await fetch("/api/loges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          logeType: selectedLoge,
          alcoholType: selectedAlcohol,
          alcoholPrice: totalAlcoholPrice,
          attendees: attendees.slice(0, numberOfPeople),
          comment: comment.trim() || null,
        }),
      });

      if (res.ok) {
        showToast("Rezerwacja loży potwierdzona", "success");
        router.push("/dashboard?tab=loges");
      } else {
        const error = await res.json();
        showToast(error.error || "Failed to book loge", "error");
      }
    } catch (error) {
      console.error("Booking error:", error);
      showToast("Failed to book loge", "error");
    } finally {
      setBooking(false);
    }
  };

  const selectedLogeData = loges.find((l) => l.id === selectedLoge);
  const selectedAlcoholData = alcoholOptions.find(
    (a) => a.name === selectedAlcohol,
  );
  const totalAlcoholPrice = selectedAlcoholData?.price || 0;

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
                <p className='text-white/50'>Minimum 1 alkohol</p>
              </div>

              <div className='space-y-3'>
                {alcoholOptions.map((alcohol) => {
                  const isSelected = selectedAlcohol === alcohol.name;

                  return (
                    <button
                      key={alcohol.name}
                      onClick={() => setSelectedAlcohol(alcohol.name)}
                      className={`w-full p-6 border transition-all text-left ${
                        isSelected
                          ? "bg-white/10 border-white/40"
                          : "bg-transparent border-white/10 hover:border-white/30"
                      }`}
                    >
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-4'>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected ? "border-white" : "border-white/30"
                            }`}
                          >
                            {isSelected && (
                              <div className='w-2.5 h-2.5 rounded-full bg-white'></div>
                            )}
                          </div>
                          <span className='text-lg font-light tracking-wide'>
                            {alcohol.name}
                          </span>
                        </div>
                        <span className='text-2xl font-light'>
                          {alcohol.price} PLN
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Number of People */}
              <div className='space-y-4 pb-8 border-b border-white/10'>
                <div className='text-center'>
                  <h3 className='text-2xl font-light tracking-wide mb-2'>
                    Liczba osób
                  </h3>
                  <p className='text-white/50 text-sm'>
                    Maksymalnie {selectedLogeData.capacity} osób
                  </p>
                </div>

                <div className='flex items-center justify-center gap-6'>
                  <button
                    onClick={() =>
                      setNumberOfPeople(Math.max(1, numberOfPeople - 1))
                    }
                    disabled={numberOfPeople <= 1}
                    className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-light'
                  >
                    −
                  </button>
                  <div className='text-5xl font-light w-20 text-center'>
                    {numberOfPeople}
                  </div>
                  <button
                    onClick={() =>
                      setNumberOfPeople(
                        Math.min(selectedLogeData.capacity, numberOfPeople + 1),
                      )
                    }
                    disabled={numberOfPeople >= selectedLogeData.capacity}
                    className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-light'
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Attendees Names */}
              {numberOfPeople > 0 && (
                <div className='space-y-4 pb-8 border-b border-white/10'>
                  <div className='text-center'>
                    <h3 className='text-2xl font-light tracking-wide mb-2'>
                      Dane uczestników
                    </h3>
                    <p className='text-white/50 text-sm'>
                      Wymagane imię i nazwisko każdej osoby
                    </p>
                  </div>

                  <div className='space-y-3 max-h-[400px] overflow-y-auto pr-2'>
                    {attendees
                      .slice(0, numberOfPeople)
                      .map((attendee, index) => (
                        <div
                          key={index}
                          className='space-y-2 p-4 border border-white/10'
                        >
                          <div className='text-white/40 text-xs tracking-wider'>
                            {index === 0
                              ? "TY (WŁAŚCICIEL REZERWACJI)"
                              : `OSOBA ${index + 1}`}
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
              )}

              {/* Comment */}
              <div className='space-y-4 pb-8 border-b border-white/10'>
                <div className='text-center'>
                  <h3 className='text-2xl font-light tracking-wide mb-2'>
                    Komentarz (opcjonalnie)
                  </h3>
                  <p className='text-white/50 text-sm'>
                    Możesz dodać dodatkowe informacje lub prośby
                  </p>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder='Np. preferencje dotyczące lokalizacji loży, szczególne życzenia...'
                  rows={4}
                  maxLength={500}
                  className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 resize-none'
                />
                <div className='text-right text-xs text-white/30'>
                  {comment.length}/500
                </div>
              </div>

              {/* Summary */}
              <div className='pt-8 border-t border-white/10 space-y-6'>
                <div className='space-y-3 text-lg'>
                  <div className='flex justify-between text-white/50'>
                    <span>Loga {selectedLogeData.name}</span>
                    <span>{selectedLogeData.price} PLN</span>
                  </div>
                  {selectedAlcoholData && (
                    <div className='flex justify-between text-white/50'>
                      <span>{selectedAlcoholData.name}</span>
                      <span>{selectedAlcoholData.price} PLN</span>
                    </div>
                  )}
                </div>

                <div className='flex justify-between text-3xl font-light pt-6 border-t border-white/10'>
                  <span>RAZEM</span>
                  <span>{selectedLogeData.price + totalAlcoholPrice} PLN</span>
                </div>

                <button
                  onClick={handleBookLoge}
                  disabled={booking || !event?.salesEnabled}
                  className='w-full py-6 bg-white text-black hover:bg-white/90 transition-all tracking-[0.2em] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {booking
                    ? "REZERWOWANIE..."
                    : !event?.salesEnabled
                      ? "SPRZEDAŻ WYŁĄCZONA"
                      : "POTWIERDŹ REZERWACJĘ"}
                </button>

                {!event?.salesEnabled && (
                  <div className='text-center text-xs text-red-400 tracking-wider bg-red-500/10 py-3 border border-red-500/20'>
                    ⚠️ Rezerwacja lóż dla tego wydarzenia jest tymczasowo
                    wyłączona
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

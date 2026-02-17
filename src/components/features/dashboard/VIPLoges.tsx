"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/contexts/ToastContext";
import { isEventSecret } from "@/components/ui/Countdown";

type LogeType = "GOLD" | "DIAMOND";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  goldLogesAvailable: number;
  diamondLogesAvailable: number;
  salesEnabled?: boolean;
  isSecret?: boolean;
  revealAt?: string | null;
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
    id: "GOLD" as LogeType,
    name: "GOLD LOGE",
    subtitle: "Ekskluzywna strefa dla wymagających",
    price: 700,
    capacity: 7,
    image:
      "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2400",
    features: [
      { label: "Pojemność", value: "7 osób" },
      { label: "Minimalna konsumpcja", value: "1 butelka" },
      { label: "Meble", value: "Premium sofy" },
      { label: "Obsługa", value: "Dedykowany kelner" },
    ],
  },
  {
    id: "DIAMOND" as LogeType,
    name: "DIAMOND LOGE",
    subtitle: "Najwyższy poziom luksusu",
    price: 1400,
    capacity: 14,
    image:
      "https://images.unsplash.com/photo-1598387993281-cecf8b71a8f8?q=80&w=2400",
    features: [
      { label: "Pojemność", value: "14 osób" },
      { label: "Minimalna konsumpcja", value: "1 butelka" },
      { label: "Lokalizacja", value: "Strefa prywatna" },
      { label: "Obsługa", value: "Dedykowany personel" },
    ],
  },
];

export const VIPLoges = () => {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedLoge, setSelectedLoge] = useState<LogeType | null>(null);
  const [alcoholList, setAlcoholList] = useState<Array<{ name: string; price: number; quantity: number }>>([]);
  const [securityIncluded, setSecurityIncluded] = useState<boolean>(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [booking, setBooking] = useState(false);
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
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();
        if (!mounted) return;
        const upcoming = data.filter(
          (e: Event) => 
            new Date(e.date) > new Date() && 
            e.salesEnabled !== false && 
            !isEventSecret(e)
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

  const handleBookLoge = (logeType: LogeType) => {
    setSelectedLoge(logeType);
    setAlcoholList([{ name: alcoholOptions[0].name, price: alcoholOptions[0].price, quantity: 1 }]);
    setSecurityIncluded(false);
    setShowEventModal(true);
  };

  const selectedLogeData = loges.find((l) => l.id === selectedLoge);
  
  const addAlcohol = () => {
    setAlcoholList([...alcoholList, { name: alcoholOptions[0].name, price: alcoholOptions[0].price, quantity: 1 }]);
  };
  
  const removeAlcohol = (index: number) => {
    setAlcoholList(alcoholList.filter((_, i) => i !== index));
  };
  
  const updateAlcohol = (index: number, field: 'name' | 'quantity', value: string | number) => {
    const newList = [...alcoholList];
    if (field === 'name') {
      const selectedOption = alcoholOptions.find(opt => opt.name === value);
      if (selectedOption) {
        newList[index].name = selectedOption.name;
        newList[index].price = selectedOption.price;
      }
    } else {
      newList[index].quantity = Number(value);
    }
    setAlcoholList(newList);
  };
  
  const totalAlcoholPrice = alcoholList.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleBooking = async () => {
    if (!selectedEvent || !selectedLoge || alcoholList.length === 0) return;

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
      const res = await fetch("/api/checkout/loge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          logeType: selectedLoge,
          alcoholList: alcoholList,
          totalAlcoholPrice: totalAlcoholPrice,
          securityIncluded: securityIncluded,
          attendees: attendees.slice(0, numberOfPeople),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "booking failed");
      }

      const data = await res.json();
      // Przekieruj do Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      showToast("Błąd podczas rezerwacji — spróbuj ponownie.", "error");
      setBooking(false);
    }
  };

  return (
    <div className='space-y-12'>
      {/* Hero Section */}
      <div className='relative h-[400px] rounded-2xl overflow-hidden'>
        <div
          className='absolute inset-0 bg-cover bg-center'
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1615887727750-3dfdabd0ba8c?q=80&w=2400')",
          }}
        >
          <div className='absolute inset-0 bg-black/70' />
        </div>

        <div className='relative z-10 h-full flex items-center justify-center text-center px-4'>
          <div>
            <div className='inline-block px-6 py-2 border border-white/20 backdrop-blur-sm mb-6'>
              <span className='text-xs tracking-[0.3em] font-light'>
                EXCLUSIVE ACCESS
              </span>
            </div>
            <h1 className='text-5xl md:text-7xl font-light tracking-[0.2em] mb-6 font-[family-name:var(--font-heading)]'>
              VIP LOUNGE
            </h1>
            <p className='text-lg md:text-xl font-light text-white/70 max-w-2xl mx-auto leading-relaxed'>
              Prywatne loże zaprojektowane dla tych, którzy cenią wyjątkowość,
              intymność i najwyższy standard obsługi
            </p>
          </div>
        </div>
      </div>

      {/* Loges Cards */}
      <div className='space-y-16'>
        {loges.map((loge, index) => (
          <div
            key={loge.id}
            className='bg-zinc-950 rounded-2xl overflow-hidden border border-white/5'
          >
            <div
              className={`grid md:grid-cols-2 gap-0 ${
                index % 2 === 1 ? "md:flex-row-reverse" : ""
              }`}
            >
              {/* Image */}
              <div
                className={`relative aspect-[4/3] md:aspect-auto ${
                  index % 2 === 1 ? "md:order-2" : ""
                }`}
              >
                <div
                  className='absolute inset-0 bg-cover bg-center grayscale hover:grayscale-0 transition-all duration-700'
                  style={{ backgroundImage: `url('${loge.image}')` }}
                >
                  <div className='absolute inset-0 bg-black/30' />
                </div>
                <div className='absolute top-6 right-6 px-6 py-3 bg-black/80 backdrop-blur-sm border border-white/10'>
                  <div className='text-3xl font-light'>{loge.capacity}</div>
                  <div className='text-xs tracking-wider text-white/50'>
                    OSÓB
                  </div>
                </div>
              </div>

              {/* Content */}
              <div
                className={`flex flex-col justify-center p-8 md:p-12 ${
                  index % 2 === 1 ? "md:order-1" : ""
                }`}
              >
                <div className='space-y-6'>
                  <div>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      {loge.subtitle}
                    </div>
                    <h3 className='text-4xl md:text-5xl font-light tracking-wider mb-6'>
                      {loge.name}
                    </h3>
                  </div>

                  {/* Features */}
                  <div className='space-y-4'>
                    {loge.features.map((feature, i) => (
                      <div
                        key={i}
                        className='flex justify-between items-baseline pb-3 border-b border-white/10'
                      >
                        <span className='text-sm tracking-wide text-white/50 uppercase'>
                          {feature.label}
                        </span>
                        <span className='text-base text-white font-light'>
                          {feature.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Price & CTA */}
                  <div className='pt-6'>
                    <div className='flex items-baseline gap-2 mb-6'>
                      <span className='text-5xl font-light'>{loge.price}</span>
                      <span className='text-xl text-white/50'>PLN</span>
                    </div>
                    <button
                      onClick={() => handleBookLoge(loge.id)}
                      className='w-full text-center py-4 bg-white text-black hover:bg-white/90 transition-all duration-300 tracking-[0.2em] text-sm font-medium cursor-pointer'
                    >
                      ZAREZERWUJ TERAZ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Benefits */}
      <div className='bg-zinc-950 rounded-2xl p-8 md:p-12 border border-white/5'>
        <h3 className='text-3xl md:text-4xl font-light tracking-wide mb-12 text-center'>
          CO ZYSKUJESZ
        </h3>
        <div className='grid md:grid-cols-3 gap-8'>
          <div className='text-center space-y-4'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-6' />
            <h4 className='text-xl font-light tracking-wide'>
              Priorytetowe wejście
            </h4>
            <p className='text-white/50 leading-relaxed text-sm'>
              Omiń kolejki i wejdź bezpośrednio do swojej prywatnej strefy
            </p>
          </div>

          <div className='text-center space-y-4'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-6' />
            <h4 className='text-xl font-light tracking-wide'>
              Dedykowany personel
            </h4>
            <p className='text-white/50 leading-relaxed text-sm'>
              Profesjonalny kelner i host dostępny przez cały wieczór
            </p>
          </div>

          <div className='text-center space-y-4'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-6' />
            <h4 className='text-xl font-light tracking-wide'>
              Premium drinks menu
            </h4>
            <p className='text-white/50 leading-relaxed text-sm'>
              Ekskluzywna karta napojów i serwis kelnerski przy stoliku
            </p>
          </div>
        </div>
      </div>

      {/* Events Modal */}
      {showEventModal && selectedLogeData && (
        <div className='fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4'>
          <div className='bg-zinc-950 border border-white/10 max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-xl'>
            {/* Header */}
            <div className='p-6 md:p-8 border-b border-white/10'>
              <div className='flex items-start justify-between'>
                <div>
                  <h3 className='text-2xl md:text-3xl font-light tracking-wide mb-2'>
                    {selectedLogeData.name}
                  </h3>
                  <p className='text-white/50 text-sm tracking-wider'>
                    Wybierz wydarzenie i alkohol
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowEventModal(false);
                    setSelectedEvent(null);
                    setSelectedLoge(null);
                    setSelectedAlcohol("");
                  }}
                  className='text-white/50 hover:text-white transition-colors'
                >
                  <svg
                    className='w-6 h-6'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={1.5}
                      d='M6 18L18 6M6 6l12 12'
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className='p-6 md:p-8 space-y-8'>
              {/* Event Selector */}
              <div>
                <label className='block text-sm tracking-wider text-white/50 uppercase mb-4'>
                  Wybierz wydarzenie
                </label>
                {loading ? (
                  <div className='py-8 text-center text-white/50'>
                    Ładowanie wydarzeń...
                  </div>
                ) : events.length === 0 ? (
                  <div className='py-8 text-center text-white/50'>
                    Brak dostępnych wydarzeń
                  </div>
                ) : (
                  <div className='space-y-3'>
                    {events.map((ev) => {
                      const available =
                        selectedLoge === "GOLD"
                          ? ev.goldLogesAvailable
                          : ev.diamondLogesAvailable;
                      const isDisabled = available === 0;

                      return (
                        <button
                          key={ev.id}
                          onClick={() => !isDisabled && setSelectedEvent(ev)}
                          disabled={isDisabled}
                          className={`w-full p-4 border transition-all text-left ${
                            selectedEvent?.id === ev.id
                              ? "bg-white text-black border-white"
                              : isDisabled
                                ? "bg-transparent text-white/30 border-white/5 cursor-not-allowed"
                                : "bg-transparent text-white border-white/10 hover:border-white/30"
                          }`}
                        >
                          <div className='flex items-center justify-between'>
                            <div>
                              <div className='font-light tracking-wide mb-1'>
                                {ev.title}
                              </div>
                              <div className='text-sm opacity-60'>
                                {new Date(ev.date).toLocaleDateString("pl-PL", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </div>
                            </div>
                            <div className='text-sm'>
                              {isDisabled ? (
                                <span className='text-red-400'>
                                  Brak miejsc
                                </span>
                              ) : (
                                <span className='opacity-60'>
                                  {available} dostępne
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Alcohol List */}
              {selectedEvent && (
                <div>
                  <div className='flex items-center justify-between mb-4'>
                    <label className='block text-sm tracking-wider text-white/50 uppercase'>
                      Wybierz alkohole (min. 1)
                    </label>
                    <button
                      onClick={addAlcohol}
                      className='px-4 py-2 bg-white text-black text-xs tracking-wider hover:bg-white/90 transition-colors'
                    >
                      + DODAJ ALKOHOL
                    </button>
                  </div>
                  <div className='space-y-3'>
                    {alcoholList.map((item, index) => (
                      <div key={index} className='border border-white/10 p-4'>
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
                          <select
                            value={item.name}
                            onChange={(e) => updateAlcohol(index, 'name', e.target.value)}
                            className='bg-black border border-white/20 px-3 py-2 text-white text-sm focus:outline-none focus:border-white/40'
                          >
                            {alcoholOptions.map((opt) => (
                              <option key={opt.name} value={opt.name}>
                                {opt.name} - {opt.price} PLN
                              </option>
                            ))}
                          </select>
                          <div className='flex items-center gap-2'>
                            <button
                              onClick={() => updateAlcohol(index, 'quantity', Math.max(1, item.quantity - 1))}
                              className='w-10 h-10 border border-white/20 hover:border-white/40 transition-colors text-lg'
                            >
                              −
                            </button>
                            <div className='flex-1 text-center text-2xl font-light'>
                              {item.quantity}
                            </div>
                            <button
                              onClick={() => updateAlcohol(index, 'quantity', item.quantity + 1)}
                              className='w-10 h-10 border border-white/20 hover:border-white/40 transition-colors text-lg'
                            >
                              +
                            </button>
                          </div>
                          <div className='flex items-center justify-between'>
                            <span className='text-white/60 text-sm'>
                              = {(item.price * item.quantity).toFixed(0)} PLN
                            </span>
                            {alcoholList.length > 1 && (
                              <button
                                onClick={() => removeAlcohol(index)}
                                className='px-3 py-2 text-red-400 hover:text-red-300 text-xs transition-colors'
                              >
                                USUŃ
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Number of People */}
              {selectedEvent && (
                <div>
                  <label className='block text-sm tracking-wider text-white/50 uppercase mb-4'>
                    Liczba osób
                  </label>
                  <div className='flex items-center justify-center gap-6 p-6 border border-white/10'>
                    <button
                      onClick={() =>
                        setNumberOfPeople(Math.max(1, numberOfPeople - 1))
                      }
                      disabled={numberOfPeople <= 1}
                      className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-light'
                    >
                      −
                    </button>
                    <div className='text-4xl font-light w-20 text-center'>
                      {numberOfPeople}
                    </div>
                    <button
                      onClick={() =>
                        setNumberOfPeople(
                          Math.min(
                            selectedLogeData.capacity,
                            numberOfPeople + 1,
                          ),
                        )
                      }
                      disabled={numberOfPeople >= selectedLogeData.capacity}
                      className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-2xl font-light'
                    >
                      +
                    </button>
                  </div>
                  <p className='text-xs text-white/40 text-center mt-2'>
                    Maksymalnie {selectedLogeData.capacity} osób
                  </p>
                </div>
              )}

              {/* Attendees Names */}
              {selectedEvent && numberOfPeople > 0 && (
                <div>
                  <label className='block text-sm tracking-wider text-white/50 uppercase mb-4'>
                    Dane uczestników
                  </label>
                  <div className='space-y-3 max-h-[300px] overflow-y-auto pr-2'>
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

              {/* Security Option (tylko dla DIAMOND) */}
              {selectedEvent && selectedLoge === "DIAMOND" && (
                <div>
                  <label className='block text-sm tracking-wider text-white/50 uppercase mb-4'>
                    Dodatkowe opcje
                  </label>
                  <button
                    onClick={() => setSecurityIncluded(!securityIncluded)}
                    className={`w-full p-4 border transition-all text-left ${
                      securityIncluded
                        ? "bg-white text-black border-white"
                        : "bg-transparent text-white border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        <div className={`w-5 h-5 border-2 flex items-center justify-center ${
                          securityIncluded ? "border-black bg-black" : "border-white/40"
                        }`}>
                          {securityIncluded && (
                            <svg className='w-3 h-3 text-white' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
                            </svg>
                          )}
                        </div>
                        <span className='font-light tracking-wide text-sm'>
                          Ochrona VIP 24/7
                        </span>
                      </div>
                      <span className='text-lg font-light'>
                        800 PLN
                      </span>
                    </div>
                  </button>
                </div>
              )}

              {/* Price Summary */}
              {selectedEvent && alcoholList.length > 0 && numberOfPeople > 0 && (
                <div className='pt-6 border-t border-white/10 space-y-4'>
                  <div className='flex justify-between text-white/50'>
                    <span>Cena loży</span>
                    <span>{selectedLogeData.price} PLN</span>
                  </div>
                  <div className='space-y-2'>
                    {alcoholList.map((item, index) => (
                      <div key={index} className='flex justify-between text-white/50 text-sm'>
                        <span>{item.quantity}x {item.name}</span>
                        <span>{(item.price * item.quantity).toFixed(0)} PLN</span>
                      </div>
                    ))}
                  </div>
                  {securityIncluded && (
                    <div className='flex justify-between text-white/50'>
                      <span>Ochrona VIP 24/7</span>
                      <span>800 PLN</span>
                    </div>
                  )}
                  <div className='flex justify-between text-2xl font-light pt-4 border-t border-white/10'>
                    <span>Razem</span>
                    <span>
                      {selectedLogeData.price +
                        totalAlcoholPrice +
                        (securityIncluded ? 800 : 0)}{" "}
                      PLN
                    </span>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={handleBooking}
                    disabled={booking}
                    className='w-full text-center py-4 bg-white text-black hover:bg-white/90 transition-all tracking-[0.2em] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                  >
                    {booking ? "PRZETWARZANIE..." : "POTWIERDŹ REZERWACJĘ"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

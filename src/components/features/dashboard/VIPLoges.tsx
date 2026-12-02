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
    id: "GOLD" as LogeType,
    name: "GOLD LOGE",
    subtitle: "Ekskluzywna strefa dla wymagających",
    price: 1000,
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
    price: 2000,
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
  const [promoCode, setPromoCode] = useState("");
  const [promoValidation, setPromoValidation] = useState<{
    valid: boolean;
    promoCodeId?: string;
    discountAmount?: number;
    finalAmount?: number;
  } | null>(null);
  const [validatingPromo, setValidatingPromo] = useState(false);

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

  const validatePromoCode = async () => {
    if (!promoCode.trim() || !selectedLogeData) {
      setPromoValidation(null);
      return;
    }

    const baseAmount = selectedLogeData.price + totalAlcoholPrice + (securityIncluded ? 800 : 0);

    setValidatingPromo(true);
    try {
      const res = await fetch("/api/promo-codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoCode,
          amount: baseAmount,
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
          promoCodeId: promoValidation?.promoCodeId,
          discountAmount: promoValidation?.discountAmount,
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
    <div className='space-y-16'>
      {/* Minimalist Header */}
      <div className='text-center space-y-6 py-12 border-b border-white/10'>
        <div className='inline-block px-6 py-2 border border-white/20'>
          <span className='text-xs tracking-[0.3em] font-light text-white/60'>
            EXCLUSIVE ACCESS
          </span>
        </div>
        <h1 className='text-5xl md:text-7xl font-light tracking-[0.2em] font-[family-name:var(--font-heading)]'>
          VIP LOUNGE
        </h1>
        <p className='text-lg font-light text-white/50 max-w-2xl mx-auto leading-relaxed'>
          Prywatne loże zaprojektowane dla tych, którzy cenią wyjątkowość,
          intymność i najwyższy standard obsługi
        </p>
      </div>

      {/* Loges Selection - Minimalist Style */}
      <div className='grid md:grid-cols-2 gap-8 max-w-6xl mx-auto'>
        {loges.map((loge) => (
          <button
            key={loge.id}
            onClick={() => handleBookLoge(loge.id)}
            className='group relative p-12 border border-white/10 hover:border-white/30 transition-all duration-500 text-left'
          >
            <div className='space-y-8'>
              {/* Header */}
              <div>
                <div className='text-xs tracking-[0.3em] text-white/40 mb-4'>
                  {loge.subtitle}
                </div>
                <h3 className='text-4xl md:text-5xl font-light tracking-wider'>
                  {loge.name}
                </h3>
              </div>

              {/* Features */}
              <div className='space-y-4'>
                {loge.features.map((feature, i) => (
                  <div
                    key={i}
                    className='flex justify-between items-baseline pb-4 border-b border-white/5'
                  >
                    <span className='text-sm tracking-wide text-white/40 uppercase'>
                      {feature.label}
                    </span>
                    <span className='text-base text-white/80 font-light'>
                      {feature.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price */}
              <div className='pt-6 flex items-baseline gap-3 border-t border-white/10'>
                <span className='text-6xl font-light'>{loge.price}</span>
                <span className='text-2xl text-white/40'>PLN</span>
              </div>

              {/* Hover Effect */}
              <div className='mt-6 flex items-center gap-2 text-sm tracking-wider text-white/60 group-hover:text-white transition-colors'>
                <span>WYBIERZ LOŻĘ</span>
                <svg className='w-4 h-4 transform group-hover:translate-x-1 transition-transform' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 5l7 7-7 7' />
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Benefits - Minimal */}
      <div className='max-w-4xl mx-auto py-16 border-t border-white/5'>
        <div className='text-center mb-12'>
          <h3 className='text-3xl font-light tracking-wide text-white/80'>
            CO ZYSKUJESZ
          </h3>
        </div>
        <div className='grid md:grid-cols-3 gap-12'>
          <div className='text-center space-y-3'>
            <div className='w-px h-12 bg-gradient-to-b from-white/30 to-transparent mx-auto mb-4' />
            <h4 className='text-lg font-light tracking-wide text-white/80'>
              Priorytetowe wejście
            </h4>
            <p className='text-white/40 leading-relaxed text-sm'>
              Omiń kolejki i wejdź bezpośrednio do prywatnej strefy
            </p>
          </div>

          <div className='text-center space-y-3'>
            <div className='w-px h-12 bg-gradient-to-b from-white/30 to-transparent mx-auto mb-4' />
            <h4 className='text-lg font-light tracking-wide text-white/80'>
              Dedykowany personel
            </h4>
            <p className='text-white/40 leading-relaxed text-sm'>
              Profesjonalny kelner dostępny przez cały wieczór
            </p>
          </div>

          <div className='text-center space-y-3'>
            <div className='w-px h-12 bg-gradient-to-b from-white/30 to-transparent mx-auto mb-4' />
            <h4 className='text-lg font-light tracking-wide text-white/80'>
              Premium drinks menu
            </h4>
            <p className='text-white/40 leading-relaxed text-sm'>
              Ekskluzywna karta napojów i serwis przy stoliku
            </p>
          </div>
        </div>
      </div>

      {/* Booking Form - Fullscreen */}
      {showEventModal && selectedLogeData && (
        <div className='fixed inset-0 bg-black z-50 overflow-y-auto'>
          <div className='min-h-screen p-6 md:p-12'>
            {/* Minimalist Header */}
            <div className='max-w-4xl mx-auto mb-16'>
              <div className='flex items-center justify-between'>
                <div>
                  <div className='text-xs tracking-[0.3em] text-white/40 mb-3'>
                    REZERWACJA
                  </div>
                  <h3 className='text-4xl font-light tracking-wide'>
                    {selectedLogeData.name}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setShowEventModal(false);
                    setSelectedEvent(null);
                    setSelectedLoge(null);
                    setAlcoholList([]);
                    setPromoCode("");
                    setPromoValidation(null);
                  }}
                  className='text-white/40 hover:text-white transition-colors'
                >
                  <svg className='w-7 h-7' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M6 18L18 6M6 6l12 12' />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className='max-w-4xl mx-auto space-y-12'>
              {/* Step 1: Event Selector */}
              <div className='pb-8 border-b border-white/10'>
                <div className='text-center mb-8'>
                  <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                    KROK 1
                  </div>
                  <h4 className='text-2xl font-light tracking-wide'>
                    Wybierz wydarzenie
                  </h4>
                </div>
                {loading ? (
                  <div className='py-12 text-center text-white/40'>
                    Ładowanie wydarzeń...
                  </div>
                ) : events.length === 0 ? (
                  <div className='py-12 text-center text-white/40'>
                    Brak dostępnych wydarzeń
                  </div>
                ) : (
                  <div className='space-y-2'>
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
                          className={`w-full p-5 border transition-all text-left ${
                            selectedEvent?.id === ev.id
                              ? "bg-white text-black border-white"
                              : isDisabled
                                ? "bg-transparent text-white/20 border-white/5 cursor-not-allowed"
                                : "bg-transparent text-white/80 border-white/10 hover:border-white/30"
                          }`}
                        >
                          <div className='flex items-center justify-between'>
                            <div>
                              <div className='font-light tracking-wide text-lg mb-1'>
                                {ev.title}
                              </div>
                              <div className='text-sm opacity-50'>
                                {new Date(ev.date).toLocaleDateString("pl-PL", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </div>
                            </div>
                            <div className='text-sm'>
                              {isDisabled ? (
                                <span className={selectedEvent?.id === ev.id ? 'text-red-600' : 'text-red-400'}>
                                  Brak miejsc
                                </span>
                              ) : (
                                <span className='opacity-50'>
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

              {/* Step 2: Alcohol Selection */}
              {selectedEvent && (
                <div className='pb-8 border-b border-white/10'>
                  <div className='text-center mb-8'>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      KROK 2
                    </div>
                    <h4 className='text-2xl font-light tracking-wide mb-6'>
                      Wybierz alkohole
                    </h4>
                    <button
                      onClick={addAlcohol}
                      className='px-8 py-3 border border-white/20 hover:border-white/40 text-xs tracking-wider transition-colors'
                    >
                      + DODAJ ALKOHOL
                    </button>
                  </div>
                  <div className='space-y-3'>
                    {alcoholList.map((item, index) => (
                      <div key={index} className='border border-white/5 p-6'>
                        <div className='flex flex-col md:flex-row md:items-center gap-4'>
                          <div className='flex-1'>
                            <select
                              value={item.name}
                              onChange={(e) => updateAlcohol(index, 'name', e.target.value)}
                              className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
                            >
                              {alcoholOptions.map((opt) => (
                                <option key={opt.name} value={opt.name}>
                                  {opt.name} - {opt.price} PLN
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className='flex items-center gap-3'>
                            <button
                              onClick={() => updateAlcohol(index, 'quantity', Math.max(1, item.quantity - 1))}
                              className='w-10 h-10 border border-white/20 hover:border-white/40 transition-colors'
                            >
                              −
                            </button>
                            <div className='text-3xl font-light w-16 text-center'>
                              {item.quantity}
                            </div>
                            <button
                              onClick={() => updateAlcohol(index, 'quantity', item.quantity + 1)}
                              className='w-10 h-10 border border-white/20 hover:border-white/40 transition-colors'
                            >
                              +
                            </button>
                          </div>
                          <div className='flex items-center justify-between md:justify-end gap-4 md:w-48'>
                            <span className='text-white/60 text-lg font-light'>
                              {(item.price * item.quantity).toFixed(0)} PLN
                            </span>
                            {alcoholList.length > 1 && (
                              <button
                                onClick={() => removeAlcohol(index)}
                                className='text-red-400/60 hover:text-red-400 text-xs transition-colors'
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

              {/* Step 3: Number of People */}
              {selectedEvent && (
                <div className='pb-8 border-b border-white/10'>
                  <div className='text-center mb-8'>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      KROK 3
                    </div>
                    <h4 className='text-2xl font-light tracking-wide mb-2'>
                      Liczba osób
                    </h4>
                    <p className='text-white/40 text-sm'>
                      Maksymalnie {selectedLogeData.capacity} osób
                    </p>
                  </div>
                  <div className='flex items-center justify-center gap-8'>
                    <button
                      onClick={() =>
                        setNumberOfPeople(Math.max(1, numberOfPeople - 1))
                      }
                      disabled={numberOfPeople <= 1}
                      className='w-14 h-14 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-3xl font-light'
                    >
                      −
                    </button>
                    <div className='text-6xl font-light w-28 text-center'>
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
                      className='w-14 h-14 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-3xl font-light'
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Attendees Names */}
              {selectedEvent && numberOfPeople > 0 && (
                <div className='pb-8 border-b border-white/10'>
                  <div className='text-center mb-8'>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      KROK 4
                    </div>
                    <h4 className='text-2xl font-light tracking-wide mb-2'>
                      Dane uczestników
                    </h4>
                    <p className='text-white/40 text-sm'>
                      Wymagane imię i nazwisko każdej osoby
                    </p>
                  </div>
                  <div className='space-y-3 max-h-[400px] overflow-y-auto pr-2'>
                    {attendees
                      .slice(0, numberOfPeople)
                      .map((attendee, index) => (
                        <div
                          key={index}
                          className='space-y-3 p-5 border border-white/5'
                        >
                          <div className='text-white/30 text-xs tracking-wider'>
                            {index === 0
                              ? "TY (WŁAŚCICIEL REZERWACJI)"
                              : `OSOBA ${index + 1}`}
                          </div>
                          <div className='grid grid-cols-2 gap-3'>
                            <input
                              type='text'
                              placeholder='Imię'
                              value={attendee.firstName}
                              onChange={(e) => {
                                const newAttendees = [...attendees];
                                newAttendees[index].firstName = e.target.value;
                                setAttendees(newAttendees);
                              }}
                              className='bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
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
                              className='bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Step 5: Additional Options */}
              {selectedEvent && selectedLoge === "DIAMOND" && (
                <div className='pb-8 border-b border-white/10'>
                  <div className='text-center mb-8'>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      KROK 5
                    </div>
                    <h4 className='text-2xl font-light tracking-wide'>
                      Dodatkowe opcje
                    </h4>
                  </div>
                  <button
                    onClick={() => setSecurityIncluded(!securityIncluded)}
                    className={`w-full p-6 border transition-all text-left ${
                      securityIncluded
                        ? "bg-white text-black border-white"
                        : "bg-transparent text-white/80 border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-4'>
                        <div className={`w-6 h-6 border-2 flex items-center justify-center ${
                          securityIncluded ? "border-black bg-black" : "border-white/40"
                        }`}>
                          {securityIncluded && (
                            <svg className='w-4 h-4 text-white' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' />
                            </svg>
                          )}
                        </div>
                        <span className='font-light tracking-wide text-lg'>
                          Ochrona VIP 24/7
                        </span>
                      </div>
                      <span className='text-2xl font-light'>
                        800 PLN
                      </span>
                    </div>
                  </button>
                </div>
              )}

              {/* Step 6: Promo Code */}
              {selectedEvent && (
                <div className='pb-8 border-b border-white/10'>
                  <div className='text-center mb-8'>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      {selectedLoge === "DIAMOND" ? "KROK 6" : "KROK 5"}
                    </div>
                    <h4 className='text-2xl font-light tracking-wide mb-2'>
                      Kod promocyjny
                    </h4>
                    <p className='text-white/40 text-sm'>
                      Opcjonalnie
                    </p>
                  </div>
                  <div className='flex gap-3 max-w-xl mx-auto'>
                    <input
                      type='text'
                      placeholder='Wprowadź kod promocyjny'
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value.toUpperCase());
                        setPromoValidation(null);
                      }}
                      disabled={validatingPromo}
                      className='flex-1 bg-black border border-white/20 px-5 py-4 text-white font-mono tracking-wider text-center placeholder:text-white/30 focus:outline-none focus:border-white/40 disabled:opacity-50'
                    />
                    <button
                      onClick={validatePromoCode}
                      disabled={!promoCode.trim() || validatingPromo}
                      className='px-8 py-4 border border-white/20 hover:border-white/40 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-xs tracking-wider'
                    >
                      {validatingPromo ? "..." : "ZASTOSUJ"}
                    </button>
                  </div>
                  {promoValidation?.valid && (
                    <div className='flex items-center justify-center gap-2 text-green-400 text-sm tracking-wide bg-green-500/10 px-4 py-3 border border-green-500/20 mt-4 max-w-xl mx-auto'>
                      <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                      </svg>
                      <span>Zniżka zastosowana: -{promoValidation.discountAmount} PLN</span>
                    </div>
                  )}
                </div>
              )}

              {/* Final Summary & Checkout */}
              {selectedEvent && alcoholList.length > 0 && numberOfPeople > 0 && (
                <div className='pt-12'>
                  <div className='text-center mb-8'>
                    <div className='text-xs tracking-[0.3em] text-white/40 mb-2'>
                      PODSUMOWANIE
                    </div>
                    <h4 className='text-2xl font-light tracking-wide'>
                      Twoja rezerwacja
                    </h4>
                  </div>

                  <div className='max-w-xl mx-auto space-y-6'>
                    {/* Items breakdown */}
                    <div className='space-y-3 pb-6 border-b border-white/10'>
                      <div className='flex justify-between text-white/50'>
                        <span>Loża {selectedLogeData.name}</span>
                        <span className='font-light'>{selectedLogeData.price} PLN</span>
                      </div>
                      {alcoholList.map((item, index) => (
                        <div key={index} className='flex justify-between text-white/50'>
                          <span>{item.quantity}× {item.name}</span>
                          <span className='font-light'>{(item.price * item.quantity).toFixed(0)} PLN</span>
                        </div>
                      ))}
                      {securityIncluded && (
                        <div className='flex justify-between text-white/50'>
                          <span>Ochrona VIP 24/7</span>
                          <span className='font-light'>800 PLN</span>
                        </div>
                      )}
                    </div>

                    {/* Discount */}
                    {promoValidation?.valid && (
                      <div className='pb-6 border-b border-white/10 space-y-3'>
                        <div className='flex justify-between text-white/40'>
                          <span>Przed zniżką</span>
                          <span>{selectedLogeData.price + totalAlcoholPrice + (securityIncluded ? 800 : 0)} PLN</span>
                        </div>
                        <div className='flex justify-between text-green-400 font-light'>
                          <span>Kod: {promoCode}</span>
                          <span>-{promoValidation.discountAmount} PLN</span>
                        </div>
                      </div>
                    )}

                    {/* Total */}
                    <div className='flex justify-between items-baseline pt-6 border-t border-white/10'>
                      <span className='text-xl tracking-wide text-white/60'>RAZEM</span>
                      <span className='text-5xl font-light'>
                        {promoValidation?.valid 
                          ? promoValidation.finalAmount
                          : selectedLogeData.price + totalAlcoholPrice + (securityIncluded ? 800 : 0)}
                        <span className='text-2xl text-white/40 ml-2'>PLN</span>
                      </span>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={handleBooking}
                      disabled={booking}
                      className='w-full text-center py-6 bg-white text-black hover:bg-white/90 transition-all tracking-[0.25em] text-sm font-light disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-8'
                    >
                      {booking ? "PRZETWARZANIE..." : "POTWIERDŹ REZERWACJĘ"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

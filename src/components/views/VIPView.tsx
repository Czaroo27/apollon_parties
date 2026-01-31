"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";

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
    id: "gold",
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
    id: "diamond",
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
      { label: "Security", value: "Ochrona VIP 24/7" },
    ],
  },
];

export default function VIPView() {
  const router = useRouter();
  const [selectedLoge, setSelectedLoge] = useState<string | null>(null);
  const [selectedAlcohol, setSelectedAlcohol] = useState<string>("");
  const [showBookingModal, setShowBookingModal] = useState(false);

  const handleBookLoge = (logeType: string) => {
    setSelectedLoge(logeType);
    setSelectedAlcohol(alcoholOptions[0].name);
    setShowBookingModal(true);
  };

  const selectedAlcoholData = alcoholOptions.find(
    (a) => a.name === selectedAlcohol,
  );
  const selectedLogeData = loges.find((l) => l.id === selectedLoge);

  return (
    <div className='min-h-screen bg-black text-white'>
      <Header />
      {/* Hero */}
      <section className='relative h-screen flex items-center justify-center overflow-hidden'>
        <div
          className='absolute inset-0 bg-cover bg-center'
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1615887727750-3dfdabd0ba8c?q=80&w=2400')",
          }}
        >
          <div className='absolute inset-0 bg-black/70' />
        </div>

        <div className='relative z-10 text-center px-4 max-w-5xl'>
          <div className='mb-8'>
            <div className='inline-block px-6 py-2 border border-white/20 backdrop-blur-sm mb-6'>
              <span className='text-xs tracking-[0.3em] font-light'>
                EXCLUSIVE ACCESS
              </span>
            </div>
          </div>
          <h1 className='text-6xl md:text-8xl font-light tracking-[0.2em] mb-8 font-[family-name:var(--font-heading)]'>
            VIP LOUNGE
          </h1>
          <p className='text-xl md:text-2xl font-light text-white/70 max-w-3xl mx-auto leading-relaxed'>
            Prywatne loże zaprojektowane dla tych, którzy cenią wyjątkowość,
            intymność i najwyższy standard obsługi
          </p>
        </div>

        <div className='absolute bottom-12 left-1/2 -translate-x-1/2'>
          <div className='w-[1px] h-20 bg-gradient-to-b from-white/50 to-transparent' />
        </div>
      </section>

      {/* Intro */}
      <section className='py-32 px-4'>
        <div className='max-w-7xl mx-auto'>
          <div className='grid md:grid-cols-2 gap-16 items-center'>
            <div>
              <h2 className='text-4xl md:text-6xl font-light tracking-wide mb-8 leading-tight'>
                Doświadczenie,
                <br />
                którego nie zapomnisz
              </h2>
              <div className='space-y-6 text-white/60 leading-relaxed'>
                <p>
                  Nasze loże VIP to przestrzenie stworzone z myślą o najwyższym
                  komforcie i prywatności. Każdy detal został zaprojektowany,
                  aby zapewnić Ci i Twoim gościom niezapomniane wrażenia.
                </p>
                <p>
                  Od priorytetowego wejścia po dedykowaną obsługę – zadbamy o
                  każdy aspekt Twojego wieczoru.
                </p>
              </div>
            </div>
            <div className='relative aspect-[4/5]'>
              <div
                className='absolute inset-0 bg-cover bg-center'
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1762843352604-7c0c52e83793?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
                }}
              >
                <div className='absolute inset-0 bg-gradient-to-t from-black/50 to-transparent' />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Loges */}
      <section className='py-32 px-4 bg-zinc-950'>
        <div className='max-w-7xl mx-auto'>
          <div className='text-center mb-20'>
            <h2 className='text-5xl md:text-7xl font-light tracking-wide mb-6 font-[family-name:var(--font-heading)]'>
              WYBIERZ SWOJĄ LOŻĘ
            </h2>
            <p className='text-white/50 text-lg'>Dwa poziomy ekskluzywności</p>
          </div>

          <div className='space-y-32'>
            {loges.map((loge, index) => (
              <div
                key={loge.id}
                className={`grid md:grid-cols-2 gap-0 ${
                  index % 2 === 1 ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* Image */}
                <div
                  className={`relative aspect-[3/4] ${
                    index % 2 === 1 ? "md:order-2" : ""
                  }`}
                >
                  <div
                    className='absolute inset-0 bg-cover bg-center grayscale hover:grayscale-0 transition-all duration-700'
                    style={{ backgroundImage: `url('${loge.image}')` }}
                  >
                    <div className='absolute inset-0 bg-black/30' />
                  </div>
                  <div className='absolute top-8 right-8 px-6 py-3 bg-black/80 backdrop-blur-sm border border-white/10'>
                    <div className='text-4xl font-light'>{loge.capacity}</div>
                    <div className='text-xs tracking-wider text-white/50'>
                      OSÓB
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div
                  className={`flex flex-col justify-center p-12 md:p-20 bg-black ${
                    index % 2 === 1 ? "md:order-1" : ""
                  }`}
                >
                  <div className='space-y-8'>
                    <div>
                      <div className='text-xs tracking-[0.3em] text-white/40 mb-3'>
                        {loge.subtitle}
                      </div>
                      <h3 className='text-5xl font-light tracking-wider mb-8'>
                        {loge.name}
                      </h3>
                    </div>

                    {/* Features */}
                    <div className='space-y-6'>
                      {loge.features.map((feature, i) => (
                        <div
                          key={i}
                          className='flex justify-between items-baseline pb-4 border-b border-white/10'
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

                    {/* Price */}
                    <div className='pt-8'>
                      <div className='flex items-baseline gap-2 mb-8'>
                        <span className='text-6xl font-light'>
                          {loge.price}
                        </span>
                        <span className='text-xl text-white/50'>PLN</span>
                      </div>
                      <button
                        onClick={() => handleBookLoge(loge.id)}
                        className='w-full text-center py-5 bg-white text-black hover:bg-white/90 transition-all duration-300 tracking-[0.2em] text-sm font-medium'
                      >
                        ZAREZERWUJ TERAZ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {showBookingModal && selectedLogeData && (
        <div className='fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4'>
          <div className='bg-zinc-950 border border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
            {/* Header */}
            <div className='p-8 border-b border-white/10'>
              <div className='flex items-start justify-between'>
                <div>
                  <h3 className='text-3xl font-light tracking-wide mb-2'>
                    {selectedLogeData.name}
                  </h3>
                  <p className='text-white/50 text-sm tracking-wider'>
                    Rezerwacja loży VIP
                  </p>
                </div>
                <button
                  onClick={() => setShowBookingModal(false)}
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
            <div className='p-8 space-y-8'>
              {/* Alcohol Selector */}
              <div>
                <label className='block text-sm tracking-wider text-white/50 uppercase mb-4'>
                  Wybierz alkohol (obowiązkowy)
                </label>
                <div className='space-y-3'>
                  {alcoholOptions.map((alcohol) => (
                    <button
                      key={alcohol.name}
                      onClick={() => setSelectedAlcohol(alcohol.name)}
                      className={`w-full p-4 border transition-all text-left ${
                        selectedAlcohol === alcohol.name
                          ? "bg-white text-black border-white"
                          : "bg-transparent text-white border-white/10 hover:border-white/30"
                      }`}
                    >
                      <div className='flex items-center justify-between'>
                        <span className='font-light tracking-wide'>
                          {alcohol.name}
                        </span>
                        <span className='text-lg font-light'>
                          {alcohol.price} PLN
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Summary */}
              <div className='pt-8 border-t border-white/10 space-y-4'>
                <div className='flex justify-between text-white/50'>
                  <span>Cena loży</span>
                  <span>{selectedLogeData.price} PLN</span>
                </div>
                <div className='flex justify-between text-white/50'>
                  <span>Alkohol ({selectedAlcohol})</span>
                  <span>{selectedAlcoholData?.price} PLN</span>
                </div>
                <div className='flex justify-between text-2xl font-light pt-4 border-t border-white/10'>
                  <span>Razem</span>
                  <span>
                    {selectedLogeData.price + (selectedAlcoholData?.price || 0)}{" "}
                    PLN
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <Link
                href='/events'
                className='block w-full text-center py-5 bg-white text-black hover:bg-white/90 transition-all tracking-[0.2em] text-sm font-medium'
              >
                WYBIERZ WYDARZENIE
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Benefits */}
      <section className='py-32 px-4'>
        <div className='max-w-7xl mx-auto'>
          <div className='grid md:grid-cols-3 gap-16'>
            <div className='text-center space-y-6'>
              <div className='w-px h-20 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
              <h3 className='text-2xl font-light tracking-wide'>
                Priorytetowe wejście
              </h3>
              <p className='text-white/50 leading-relaxed'>
                Omiń kolejki i wejdź bezpośrednio do swojej prywatnej strefy
              </p>
            </div>

            <div className='text-center space-y-6'>
              <div className='w-px h-20 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
              <h3 className='text-2xl font-light tracking-wide'>
                Dedykowany personel
              </h3>
              <p className='text-white/50 leading-relaxed'>
                Profesjonalny kelner i host dostępny przez cały wieczór
              </p>
            </div>

            <div className='text-center space-y-6'>
              <div className='w-px h-20 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
              <h3 className='text-2xl font-light tracking-wide'>
                Premium drinks menu
              </h3>
              <p className='text-white/50 leading-relaxed'>
                Ekskluzywna karta napojów i serwis kelnerski przy stoliku
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

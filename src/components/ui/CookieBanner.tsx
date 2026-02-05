"use client";

import { useState, useEffect } from "react";

export const CookieBanner = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem("cookieConsent", "accepted");
    setShowBanner(false);
  };

  const declineCookies = () => {
    localStorage.setItem("cookieConsent", "declined");
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className='fixed bottom-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-t border-white/10'>
      <div className='container mx-auto px-6 py-6'>
        <div className='flex flex-col md:flex-row items-start md:items-center justify-between gap-4'>
          <div className='flex-1'>
            <p className='text-white/80 font-light text-sm leading-relaxed'>
              Używamy plików cookies w celu poprawy działania strony i analizy
              ruchu. Korzystając z serwisu, zgadzasz się na ich użycie zgodnie z
              naszą{" "}
              <a
                href='/privacy'
                className='text-white underline hover:text-white/70 transition-colors'
              >
                Polityką Prywatności
              </a>
              .
            </p>
          </div>
          <div className='flex gap-3'>
            <button
              onClick={declineCookies}
              className='px-6 py-2 border border-white/20 text-white/60 hover:text-white hover:border-white/40 font-light text-sm transition-all'
            >
              Odrzuć
            </button>
            <button
              onClick={acceptCookies}
              className='px-6 py-2 bg-white text-black hover:bg-white/90 font-light text-sm transition-all'
            >
              Akceptuję
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

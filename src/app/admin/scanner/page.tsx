"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Dynamiczny import z wyłączonym SSR
const QRScanner = dynamic(
  () => import("@/components/features/admin/QRScanner"),
  { ssr: false },
);

interface TicketData {
  id: string;
  qrCode: string;
  status: "ACTIVE" | "USED" | "CANCELLED";
  createdAt: string;
  attendeeFirstName?: string | null;
  attendeeLastName?: string | null;
  logeType?: "GOLD" | "DIAMOND" | null;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  event: {
    id: string;
    title: string;
    date: string;
    location: string;
    price: number;
  };
}

interface VerificationResult {
  success: boolean;
  message?: string;
  error?: string;
  ticket?: TicketData;
  alreadyUsed?: boolean;
}

export default function ScannerPage() {
  const { data: session, status } = useSession();
  const [verificationResult, setVerificationResult] =
    useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isAdmitting, setIsAdmitting] = useState(false);
  const [scanHistory, setScanHistory] = useState<
    Array<{
      time: Date;
      result: VerificationResult;
      admitted: boolean;
    }>
  >([]);

  // Funkcje do odtwarzania dźwięków
  const playSuccessSound = () => {
    const audio = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGJ0fPTgjMGHm7A7+OZUA0PVqzn77BdGAg+ltryxW8gBSuBze/glEILElyx6OyrXBgJPpbY8s1wIgUnfsfw35JBCRVHZ7",
    );
    audio.volume = 0.5;
    audio.play().catch(() => {});
  };

  const playErrorSound = () => {
    const audio = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAgICAgICAgH9+fn5+fn5+fX19fX19fXx8fHx8fHx7e3t7e3t7enp6enp6eXl5eXl5eHh4eHh4d3d3d3d3dnZ2dnZ2dXV1dXV1dHR0dHR0c3Nzc3NzcnJycnJycXFxcXFxcHBwcHBwb29vb29ubm5ubm5tbW1tbW1sbGxsbGxra2tra2tqampqamppaWlpaWloaGhoaGhnZ2dnZ2dmZmZmZmZlZWVlZWVkZGRkZGRjY2NjY2NiYmJiYmJhYWFhYWFgYGBgYGBfX19fX19eXl5eXl5dXV1dXV1cXFxcXFxbW1tbW1taWlpaWlpZWVlZWVlYWFhYWFhXV1dXV1dWVlZWVlZVVVVVVVVUVFRUVFRTU1NTU1NSUlJSUlJRUVFRUVFQUFBQUFBPT09PT09OTk5OTk5NTU1NTU1MTExMTExLS0tLS0tKSkpKSkpJSUlJSUlISEhISEhHR0dHR0dGRkZGRkZFRUVFRUVERERERERDQ0NDQ0NCQkJCQkJBQUFBQUFAQEBAQEA/Pz8/Pz8+Pj4+Pj49PT09PT08PDw8PDw7Ozs7Ozs6Ojo6Ojo5OTk5OTk4ODg4ODg3Nzc3Nzc2NjY2NjY1NTU1NTU0NDQ0NDQzMzMzMzMyMjIyMjIxMTExMTEwMDAwMDAv",
    );
    audio.volume = 0.5;
    audio.play().catch(() => {});
  };

  const handleScanSuccess = async (qrCode: string) => {
    if (isVerifying) return;

    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const response = await fetch("/api/admin/tickets/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ qrCode }),
      });

      const data = await response.json();
      setVerificationResult(data);

      // Odtwórz dźwięk
      if (data.success) {
        playSuccessSound();
      } else {
        playErrorSound();
      }
    } catch (error) {
      console.error("Error verifying ticket:", error);
      setVerificationResult({
        success: false,
        error: "Błąd połączenia z serwerem",
      });
      playErrorSound();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAdmit = async () => {
    if (!verificationResult?.ticket || isAdmitting) return;

    setIsAdmitting(true);
    try {
      const response = await fetch("/api/admin/tickets/admit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ticketId: verificationResult.ticket.id }),
      });

      const data = await response.json();

      if (data.success) {
        // Dodaj do historii jako wpuszczony
        setScanHistory((prev) => [
          {
            time: new Date(),
            result: verificationResult,
            admitted: true,
          },
          ...prev.slice(0, 9),
        ]);
        setVerificationResult(null);
      }
    } catch (error) {
      console.error("Error admitting ticket:", error);
    } finally {
      setIsAdmitting(false);
    }
  };

  const handleReject = () => {
    // Nie wpuszczaj - bilet pozostaje ważny
    if (verificationResult) {
      setScanHistory((prev) => [
        {
          time: new Date(),
          result: verificationResult,
          admitted: false,
        },
        ...prev.slice(0, 9),
      ]);
    }
    setVerificationResult(null);
  };

  if (status === "loading") {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <div className='text-white/60 font-light tracking-wide'>
          Ładowanie...
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen'>
      {/* Header - mobile optimized */}
      <div className='mb-8 space-y-4'>
        <div className='inline-block'>
          <div className='text-xs tracking-[0.3em] text-white/30 mb-2'>
            ADMIN PANEL
          </div>
          <div className='w-12 h-px bg-white/20' />
        </div>
        <h1 className='text-3xl md:text-5xl font-light tracking-[0.15em] text-white'>
          SKANER QR
        </h1>
        <p className='text-white/40 text-sm md:text-base font-light tracking-wide'>
          Zeskanuj kod QR aby zweryfikować bilet
        </p>
      </div>

      {/* Main content - mobile-first layout */}
      <div className='space-y-6'>
        {/* Scanner section */}
        <div className='border border-white/10 p-4 md:p-6'>
          <div className='mb-6'>
            <h2 className='text-lg md:text-xl font-light text-white tracking-wide'>
              Kamera
            </h2>
          </div>

          <QRScanner
            onScanSuccess={handleScanSuccess}
            onScanError={(error) => {
              console.error("Scanner error:", error);
            }}
            shouldStop={verificationResult !== null}
          />

          {isVerifying && (
            <div className='mt-6 p-6 bg-white/5 border border-white/20 text-white text-center'>
              <div className='inline-block w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mb-3' />
              <p className='text-sm tracking-wider'>Weryfikacja biletu...</p>
            </div>
          )}
        </div>

        {/* Scan History - mobile-optimized */}
        <div className='border border-white/10 p-4 md:p-6'>
          <h2 className='text-lg md:text-xl font-light text-white mb-6 tracking-wide'>
            Historia skanów
          </h2>
          <div className='space-y-3'>
            {scanHistory.length === 0 ? (
              <div className='text-center py-12'>
                <div className='w-px h-12 bg-gradient-to-b from-white/20 to-transparent mx-auto mb-6' />
                <p className='text-white/30 text-sm tracking-wide font-light'>
                  Brak historii skanów
                </p>
              </div>
            ) : (
              scanHistory.map((scan, index) => (
                <div
                  key={index}
                  className={`p-4 border transition-all ${
                    scan.admitted
                      ? "bg-green-500/5 border-green-500/20 hover:bg-green-500/10"
                      : scan.result.success
                        ? "bg-yellow-500/5 border-yellow-500/20 hover:bg-yellow-500/10"
                        : "bg-red-500/5 border-red-500/20 hover:bg-red-500/10"
                  }`}
                >
                  <div className='flex items-center justify-between gap-4'>
                    <div className='flex-1 min-w-0'>
                      <p
                        className={`text-sm md:text-base font-light mb-1 truncate ${
                          scan.admitted
                            ? "text-green-400"
                            : scan.result.success
                              ? "text-yellow-400"
                              : "text-red-400"
                        }`}
                      >
                        {scan.result.ticket?.event.title || "Nieznany bilet"}
                      </p>
                      <div className='flex items-center gap-2 text-xs text-white/40'>
                        <span>{scan.time.toLocaleTimeString("pl-PL")}</span>
                        {scan.result.ticket?.attendeeFirstName && (
                          <>
                            <span>•</span>
                            <span className='truncate'>
                              {scan.result.ticket.attendeeFirstName}{" "}
                              {scan.result.ticket.attendeeLastName}
                            </span>
                          </>
                        )}
                        <span>•</span>
                        <span>
                          {scan.admitted
                            ? "WPUSZCZONY"
                            : scan.result.success
                              ? "ODRZUCONY"
                              : "NIEWAŻNY"}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`flex-shrink-0 w-8 h-8 flex items-center justify-center border ${
                        scan.admitted
                          ? "border-green-500/40 bg-green-500/10"
                          : scan.result.success
                            ? "border-yellow-500/40 bg-yellow-500/10"
                            : "border-red-500/40 bg-red-500/10"
                      }`}
                    >
                      {scan.admitted ? (
                        <svg
                          className='w-4 h-4 text-green-400'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M5 13l4 4L19 7'
                          />
                        </svg>
                      ) : scan.result.success ? (
                        <svg
                          className='w-4 h-4 text-yellow-400'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M6 18L18 6M6 6l12 12'
                          />
                        </svg>
                      ) : (
                        <svg
                          className='w-4 h-4 text-red-400'
                          fill='none'
                          stroke='currentColor'
                          viewBox='0 0 24 24'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M6 18L18 6M6 6l12 12'
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Verification Modal - MOBILE FIRST */}
      {verificationResult && (
        <div className='fixed inset-0 z-50 bg-black overflow-y-auto'>
          <div className='w-full max-w-2xl mx-auto px-4 py-4 md:py-8 flex flex-col min-h-screen'>
            {/* Status - compact on mobile */}
            <div
              className={`p-4 md:p-8 text-center ${
                verificationResult.success
                  ? "bg-green-500/20 border-2 border-green-500"
                  : "bg-red-500/20 border-2 border-red-500"
              }`}
            >
              <div className='flex items-center justify-center gap-3 md:gap-4 mb-2'>
                {verificationResult.success ? (
                  <svg className='w-10 h-10 md:w-16 md:h-16 text-green-400' fill='none' stroke='currentColor' viewBox='0 0 24 24' strokeWidth={3}>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
                  </svg>
                ) : (
                  <svg className='w-10 h-10 md:w-16 md:h-16 text-red-400' fill='none' stroke='currentColor' viewBox='0 0 24 24' strokeWidth={3}>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M6 18L18 6M6 6l12 12' />
                  </svg>
                )}
                <span className={`text-3xl md:text-5xl font-bold tracking-wider ${verificationResult.success ? "text-green-400" : "text-red-400"}`}>
                  {verificationResult.success ? "WAŻNY" : "NIEWAŻNY"}
                </span>
              </div>

              {verificationResult.ticket && (
                <div className={`text-base md:text-xl font-medium ${
                  verificationResult.ticket.status === "ACTIVE" ? "text-green-300"
                    : verificationResult.ticket.status === "USED" ? "text-orange-300"
                    : "text-red-300"
                }`}>
                  {verificationResult.ticket.status === "ACTIVE" ? "AKTYWNY"
                    : verificationResult.ticket.status === "USED" ? "WYKORZYSTANY"
                    : "ANULOWANY"}
                </div>
              )}

              {(verificationResult.message || verificationResult.error) && (
                <p className='text-white text-sm md:text-base font-light mt-2'>
                  {verificationResult.message || verificationResult.error}
                </p>
              )}
            </div>

            {/* ACTION BUTTONS - RIGHT AFTER STATUS, ALWAYS VISIBLE */}
            <div className='py-4 md:py-6'>
              {verificationResult.success ? (
                <div className='flex gap-3'>
                  <button
                    onClick={handleReject}
                    disabled={isAdmitting}
                    className='flex-1 py-4 md:py-5 border-2 border-red-500/40 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50 text-base md:text-lg tracking-[0.15em] font-light'
                  >
                    ODRZUĆ
                  </button>
                  <button
                    onClick={handleAdmit}
                    disabled={isAdmitting}
                    className='flex-1 py-4 md:py-5 bg-green-600 text-white hover:bg-green-500 transition-all disabled:opacity-50 text-base md:text-lg tracking-[0.15em] font-bold'
                  >
                    {isAdmitting ? "..." : "WPUŚĆ"}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleReject}
                  className='w-full py-4 md:py-5 bg-white text-black hover:bg-white/90 transition-all text-base md:text-lg tracking-[0.15em] font-light'
                >
                  SKANUJ NASTĘPNY
                </button>
              )}
            </div>

            {/* Ticket Details - scrollable below buttons */}
            {verificationResult.ticket && (
              <div className='bg-white/5 border border-white/10 p-4 md:p-6 space-y-4'>
                {/* Attendee */}
                {verificationResult.ticket.attendeeFirstName &&
                  verificationResult.ticket.attendeeLastName && (
                    <div className='text-center py-4 border-b border-white/10'>
                      <div className='text-white/40 text-xs tracking-wider mb-1'>
                        NALEŻY DO
                      </div>
                      <div className='text-white text-xl md:text-3xl font-light tracking-wide'>
                        {verificationResult.ticket.attendeeFirstName}{" "}
                        {verificationResult.ticket.attendeeLastName}
                      </div>
                    </div>
                  )}

                {/* Event info - compact grid */}
                <div className='grid grid-cols-2 gap-3'>
                  <div className='border border-white/10 p-3'>
                    <div className='text-white/40 text-[10px] md:text-xs tracking-wider mb-1'>WYDARZENIE</div>
                    <div className='text-white text-sm md:text-base font-light'>{verificationResult.ticket.event.title}</div>
                  </div>
                  <div className='border border-white/10 p-3'>
                    <div className='text-white/40 text-[10px] md:text-xs tracking-wider mb-1'>DATA</div>
                    <div className='text-white text-sm md:text-base font-light'>
                      {new Date(verificationResult.ticket.event.date).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                  <div className='border border-white/10 p-3'>
                    <div className='text-white/40 text-[10px] md:text-xs tracking-wider mb-1'>MIEJSCE</div>
                    <div className='text-white text-sm md:text-base font-light'>{verificationResult.ticket.event.location}</div>
                  </div>
                  <div className='border border-white/10 p-3'>
                    <div className='text-white/40 text-[10px] md:text-xs tracking-wider mb-1'>NR BILETU</div>
                    <div className='text-white text-xs font-mono'>#{verificationResult.ticket.id.slice(0, 8).toUpperCase()}</div>
                  </div>
                </div>

                {/* Loge type */}
                {verificationResult.ticket.logeType && (
                  <div className='border border-white/10 p-3 text-center'>
                    <div className='text-white/40 text-[10px] md:text-xs tracking-wider mb-1'>TYP LOŻY</div>
                    <div className={`text-xl font-light ${verificationResult.ticket.logeType === "GOLD" ? "text-yellow-400" : "text-purple-400"}`}>
                      {verificationResult.ticket.logeType}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

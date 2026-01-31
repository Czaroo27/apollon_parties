"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [verificationResult, setVerificationResult] =
    useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scanHistory, setScanHistory] = useState<
    Array<{
      time: Date;
      result: VerificationResult;
    }>
  >([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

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
      setScanHistory((prev) => [
        { time: new Date(), result: data },
        ...prev.slice(0, 9), // Zachowaj ostatnie 10 skanów
      ]);

      // Auto-ukryj wynik po 5 sekundach
      setTimeout(() => {
        setVerificationResult(null);
      }, 5000);
    } catch (error) {
      console.error("Error verifying ticket:", error);
      setVerificationResult({
        success: false,
        error: "Błąd połączenia z serwerem",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  if (status === "loading") {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-lg'>Ładowanie...</div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-8 max-w-4xl'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Skaner QR</h1>
        <p className='text-gray-400'>
          Zeskanuj kod QR z biletu, aby go zweryfikować i oznaczyć jako
          wykorzystany
        </p>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Skaner */}
        <div className='bg-black/40 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6'>
          <h2 className='text-xl font-semibold mb-4'>Skanuj bilet</h2>
          <QRScanner
            onScanSuccess={handleScanSuccess}
            onScanError={(error) => {
              console.error("Scanner error:", error);
            }}
          />

          {isVerifying && (
            <div className='mt-4 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 text-center'>
              <div className='animate-spin inline-block w-6 h-6 border-2 border-blue-300 border-t-transparent rounded-full mb-2' />
              <p>Weryfikacja biletu...</p>
            </div>
          )}
        </div>

        {/* Wynik weryfikacji */}
        <div className='space-y-6'>
          {/* Aktualny wynik */}
          {verificationResult && (
            <div
              className={`bg-black/40 backdrop-blur-sm border rounded-xl p-6 ${
                verificationResult.success
                  ? "border-green-500/30"
                  : "border-red-500/30"
              }`}
            >
              <div className='flex items-start gap-4'>
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                    verificationResult.success
                      ? "bg-green-500/20"
                      : "bg-red-500/20"
                  }`}
                >
                  {verificationResult.success ? (
                    <svg
                      className='w-6 h-6 text-green-400'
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
                  ) : (
                    <svg
                      className='w-6 h-6 text-red-400'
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
                <div className='flex-1'>
                  <h3
                    className={`text-lg font-semibold mb-2 ${
                      verificationResult.success
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {verificationResult.success
                      ? "✓ Bilet zweryfikowany"
                      : "✗ Weryfikacja nieudana"}
                  </h3>
                  <p className='text-gray-300 mb-4'>
                    {verificationResult.message || verificationResult.error}
                  </p>

                  {verificationResult.ticket && (
                    <div className='space-y-2 text-sm'>
                      <div className='flex justify-between py-2 border-t border-white/10'>
                        <span className='text-gray-400'>Wydarzenie:</span>
                        <span className='text-white font-medium'>
                          {verificationResult.ticket.event.title}
                        </span>
                      </div>
                      <div className='flex justify-between py-2 border-t border-white/10'>
                        <span className='text-gray-400'>Data:</span>
                        <span className='text-white'>
                          {new Date(
                            verificationResult.ticket.event.date,
                          ).toLocaleDateString("pl-PL", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className='flex justify-between py-2 border-t border-white/10'>
                        <span className='text-gray-400'>Miejsce:</span>
                        <span className='text-white'>
                          {verificationResult.ticket.event.location}
                        </span>
                      </div>
                      <div className='flex justify-between py-2 border-t border-white/10'>
                        <span className='text-gray-400'>Kupujący:</span>
                        <span className='text-white'>
                          {verificationResult.ticket.user.name ||
                            verificationResult.ticket.user.email}
                        </span>
                      </div>
                      <div className='flex justify-between py-2 border-t border-white/10'>
                        <span className='text-gray-400'>Cena:</span>
                        <span className='text-purple-400 font-semibold'>
                          {Number(
                            verificationResult.ticket.event.price,
                          ).toFixed(2)}{" "}
                          zł
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Historia skanów */}
          <div className='bg-black/40 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6'>
            <h2 className='text-xl font-semibold mb-4'>Historia skanów</h2>
            <div className='space-y-3'>
              {scanHistory.length === 0 ? (
                <p className='text-gray-400 text-sm text-center py-4'>
                  Brak historii skanów
                </p>
              ) : (
                scanHistory.map((scan, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      scan.result.success
                        ? "bg-green-500/10 border-green-500/20"
                        : "bg-red-500/10 border-red-500/20"
                    }`}
                  >
                    <div className='flex items-center justify-between'>
                      <div className='flex-1'>
                        <p
                          className={`text-sm font-medium ${
                            scan.result.success
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {scan.result.ticket?.event.title ||
                            "Nieznane wydarzenie"}
                        </p>
                        <p className='text-xs text-gray-400'>
                          {scan.time.toLocaleTimeString("pl-PL")}
                        </p>
                      </div>
                      <div
                        className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                          scan.result.success
                            ? "bg-green-500/20"
                            : "bg-red-500/20"
                        }`}
                      >
                        {scan.result.success ? (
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
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useToast } from "@/contexts/ToastContext";

interface TicketInfo {
  id: string;
  status: string;
  attendeeFirstName: string | null;
  attendeeLastName: string | null;
  logeType: string | null;
  event: {
    title: string;
    date: string;
    location: string;
  };
}

export const QRScanner = () => {
  const { showToast } = useToast();
  const [scanning, setScanning] = useState(false);
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const [ticketInfo, setTicketInfo] = useState<TicketInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastScanned, setLastScanned] = useState<string>("");

  const startScanner = async () => {
    try {
      const html5QrCode = new Html5Qrcode("qr-reader");
      setScanner(html5QrCode);

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        onScanSuccess,
        () => {}, // ignore errors
      );

      setScanning(true);
    } catch (error) {
      console.error("Error starting scanner:", error);
      showToast("Nie można uruchomić kamery", "error");
    }
  };

  const stopScanner = async () => {
    if (scanner) {
      try {
        await scanner.stop();
        scanner.clear();
        setScanning(false);
      } catch (error) {
        console.error("Error stopping scanner:", error);
      }
    }
  };

  const onScanSuccess = async (qrCode: string) => {
    // Ignoruj jeśli to ten sam kod co przed chwilą (debounce)
    if (qrCode === lastScanned) return;
    setLastScanned(qrCode);
    
    setTimeout(() => setLastScanned(""), 3000); // Reset po 3 sekundach

    setLoading(true);
    try {
      const res = await fetch("/api/scanner/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrCode }),
      });

      const data = await res.json();

      if (res.ok) {
        setTicketInfo(data.ticket);
        showToast("Bilet zwalidowany pomyślnie", "success");
        
        // Auto-clear po 5 sekundach
        setTimeout(() => setTicketInfo(null), 5000);
      } else {
        showToast(data.error || "Nieprawidłowy bilet", "error");
      }
    } catch (error) {
      showToast("Błąd podczas walidacji biletu", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  return (
    <div className='space-y-8'>
      {/* Scanner Controls */}
      <div className='text-center space-y-6'>
        <div className='inline-block'>
          <div className='text-xs tracking-[0.3em] text-white/30 mb-2'>
            QR CODE VALIDATOR
          </div>
          <div className='w-12 h-px bg-white/20 mx-auto' />
        </div>

        {!scanning ? (
          <button
            onClick={startScanner}
            className='px-8 py-4 bg-white text-black text-sm tracking-[0.2em] hover:bg-white/90 transition-colors'
          >
            URUCHOM SKANER
          </button>
        ) : (
          <button
            onClick={stopScanner}
            className='px-8 py-4 bg-red-500 text-white text-sm tracking-[0.2em] hover:bg-red-600 transition-colors'
          >
            ZATRZYMAJ SKANER
          </button>
        )}
      </div>

      {/* Scanner View */}
      <div className='relative'>
        <div
          id='qr-reader'
          className='border border-white/20 overflow-hidden'
          style={{ width: "100%" }}
        />
        {loading && (
          <div className='absolute inset-0 bg-black/80 flex items-center justify-center'>
            <div className='text-white text-sm tracking-wide'>
              Sprawdzanie biletu...
            </div>
          </div>
        )}
      </div>

      {/* Ticket Info */}
      {ticketInfo && (
        <div className='border border-green-500/30 bg-green-500/10 p-6 space-y-4'>
          <div className='flex items-center gap-3 pb-4 border-b border-green-500/20'>
            <div className='w-10 h-10 flex items-center justify-center rounded-full bg-green-500/20'>
              <svg className='w-6 h-6 text-green-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
              </svg>
            </div>
            <div>
              <h3 className='text-xl font-light text-green-400'>BILET WAŻNY</h3>
              <p className='text-green-500/60 text-sm'>Status: {ticketInfo.status}</p>
            </div>
          </div>

          <div className='grid md:grid-cols-2 gap-4 text-sm'>
            <div>
              <div className='text-white/40 mb-1'>Wydarzenie</div>
              <div className='text-white text-lg font-light'>{ticketInfo.event.title}</div>
            </div>
            <div>
              <div className='text-white/40 mb-1'>Data</div>
              <div className='text-white'>
                {new Date(ticketInfo.event.date).toLocaleString("pl-PL")}
              </div>
            </div>
            <div>
              <div className='text-white/40 mb-1'>Lokalizacja</div>
              <div className='text-white'>{ticketInfo.event.location}</div>
            </div>
            {ticketInfo.attendeeFirstName && ticketInfo.attendeeLastName && (
              <div>
                <div className='text-white/40 mb-1'>Uczestnik</div>
                <div className='text-white'>
                  {ticketInfo.attendeeFirstName} {ticketInfo.attendeeLastName}
                </div>
              </div>
            )}
            {ticketInfo.logeType && (
              <div>
                <div className='text-white/40 mb-1'>Loża VIP</div>
                <div className='text-white text-lg font-semibold'>{ticketInfo.logeType}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Instructions */}
      {scanning && !ticketInfo && (
        <div className='text-center text-white/40 text-sm space-y-2'>
          <p>Zeskanuj kod QR z biletu</p>
          <p className='text-xs'>Skieruj kamerę na kod QR</p>
        </div>
      )}
    </div>
  );
};

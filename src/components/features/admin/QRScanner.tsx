"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (error: string) => void;
  shouldStop?: boolean;
}

export default function QRScanner({
  onScanSuccess,
  onScanError,
  shouldStop = false,
}: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    // Pobierz dostępne kamery
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length) {
          setCameras(devices);
          // Wybierz tylną kamerę jeśli dostępna (dla mobile)
          const backCamera = devices.find((device) =>
            device.label.toLowerCase().includes("back"),
          );
          setSelectedCamera(backCamera?.id || devices[0].id);
        }
      })
      .catch((err) => {
        console.error("Error getting cameras:", err);
        setError("Nie można uzyskać dostępu do kamery");
      });

    return () => {
      stopScanning();
    };
  }, []);

  // Automatycznie zatrzymaj skaner gdy shouldStop = true
  useEffect(() => {
    if (shouldStop && isScanning) {
      stopScanning();
    }
  }, [shouldStop, isScanning]);

  const startScanning = async () => {
    if (!selectedCamera) {
      setError("Nie wybrano kamery");
      return;
    }

    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        selectedCamera,
        {
          fps: 30,
          qrbox: { width: 300, height: 300 },
          aspectRatio: 1.0,
        },
        async (decodedText) => {
          // Zatrzymaj skaner natychmiast po zeskanowaniu
          await stopScanning();
          onScanSuccess(decodedText);
        },
        (errorMessage) => {
          // Ignoruj częste błędy skanowania
        },
      );

      setIsScanning(true);
      setError("");
    } catch (err: any) {
      console.error("Error starting scanner:", err);
      setError(err?.message || "Nie można uruchomić skanera");
      if (onScanError) {
        onScanError(err?.message || "Nie można uruchomić skanera");
      }
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
        setIsScanning(false);
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
  };

  const toggleScanning = () => {
    if (isScanning) {
      stopScanning();
    } else {
      startScanning();
    }
  };

  return (
    <div className='space-y-6'>
      {/* Wybór kamery - mobile-friendly */}
      {cameras.length > 1 && !isScanning && (
        <div className='space-y-2'>
          <label className='text-white/40 text-xs tracking-[0.2em]'>
            WYBIERZ KAMERĘ
          </label>
          <select
            value={selectedCamera}
            onChange={(e) => setSelectedCamera(e.target.value)}
            className='w-full bg-black border border-white/20 px-4 py-3 text-white text-sm tracking-wide focus:outline-none focus:border-white/40 cursor-pointer'
          >
            {cameras.map((camera) => (
              <option key={camera.id} value={camera.id}>
                {camera.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Scanner container - mobile optimized */}
      <div className='relative'>
        <div
          id='qr-reader'
          className='w-full mx-auto overflow-hidden bg-black border border-white/20'
          style={{ minHeight: "300px" }}
        />
        {!isScanning && (
          <div className='absolute inset-0 flex items-center justify-center bg-black/90 border border-white/20'>
            <div className='text-center p-6'>
              <div className='w-20 h-20 mx-auto mb-6 border-2 border-white/20 flex items-center justify-center'>
                <svg
                  className='w-12 h-12 text-white/40'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={1.5}
                    d='M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z'
                  />
                </svg>
              </div>
              <p className='text-white/60 text-sm tracking-wider'>
                Gotowy do skanowania
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Błędy - mobile-friendly */}
      {error && (
        <div className='p-4 bg-red-500/10 border border-red-500/30 text-red-300 text-sm'>
          <div className='flex items-start gap-3'>
            <svg
              className='w-5 h-5 flex-shrink-0 mt-0.5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Przycisk kontrolny - mobile-optimized */}
      <button
        onClick={toggleScanning}
        className={`w-full py-4 transition-all text-sm tracking-[0.2em] font-light ${
          isScanning
            ? "bg-red-600/20 border border-red-600/40 text-red-400 hover:bg-red-600/30"
            : "bg-white text-black hover:bg-white/90"
        }`}
      >
        {isScanning ? "ZATRZYMAJ SKANOWANIE" : "ROZPOCZNIJ SKANOWANIE"}
      </button>
    </div>
  );
}

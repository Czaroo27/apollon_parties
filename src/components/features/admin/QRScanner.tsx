"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (error: string) => void;
}

export default function QRScanner({
  onScanSuccess,
  onScanError,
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
          // Wybierz tylną kamerę jeśli dostępna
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
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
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
    <div className='space-y-4'>
      {/* Wybór kamery */}
      {cameras.length > 1 && !isScanning && (
        <div>
          <label className='block text-sm font-medium text-gray-300 mb-2'>
            Wybierz kamerę
          </label>
          <select
            value={selectedCamera}
            onChange={(e) => setSelectedCamera(e.target.value)}
            className='w-full px-4 py-2 bg-black/40 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500'
          >
            {cameras.map((camera) => (
              <option key={camera.id} value={camera.id}>
                {camera.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Scanner container */}
      <div className='relative'>
        <div
          id='qr-reader'
          className='w-full max-w-md mx-auto rounded-xl overflow-hidden bg-black border-2 border-purple-500/30'
        />
        {!isScanning && (
          <div className='absolute inset-0 flex items-center justify-center bg-black/80 rounded-xl'>
            <div className='text-center'>
              <svg
                className='w-16 h-16 mx-auto mb-4 text-purple-400'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z'
                />
              </svg>
              <p className='text-gray-400'>
                Kliknij przycisk aby rozpocząć skanowanie
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Błędy */}
      {error && (
        <div className='p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300'>
          {error}
        </div>
      )}

      {/* Przyciski kontrolne */}
      <div className='flex gap-3'>
        <button
          onClick={toggleScanning}
          className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all ${
            isScanning
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-purple-600 hover:bg-purple-700 text-white"
          }`}
        >
          {isScanning ? "Zatrzymaj skanowanie" : "Rozpocznij skanowanie"}
        </button>
      </div>
    </div>
  );
}

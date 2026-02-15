"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { QRScanner } from "@/components/features/scanner/QRScanner";

export default function ScannerPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (session?.user?.email) {
      fetch("/api/user/role")
        .then((res) => res.json())
        .then((data) => {
          if (data.role !== "BOUNCER" && data.role !== "ADMIN") {
            router.push("/dashboard");
          } else {
            setUserRole(data.role);
          }
        })
        .catch(() => router.push("/dashboard"));
    }
  }, [session, status, router]);

  if (status === "loading" || !userRole) {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white text-xl'>Ładowanie...</div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-black'>
      {/* Header */}
      <div className='border-b border-white/10 py-4'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <h1 className='text-xl md:text-2xl font-light tracking-[0.15em] text-white'>
              SKANER QR
            </h1>
            {userRole === "BOUNCER" && (
              <span className='px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs tracking-wider'>
                BRAMKARZ
              </span>
            )}
          </div>
          <button
            onClick={() => {
              if (userRole === "ADMIN") {
                router.push("/admin");
              } else {
                window.location.href = "/api/auth/signout";
              }
            }}
            className='px-4 py-2 border border-white/20 text-white/60 hover:text-white hover:border-white/40 text-sm transition-colors'
          >
            {userRole === "ADMIN" ? "Panel Admin" : "Wyloguj"}
          </button>
        </div>
      </div>

      {/* Scanner */}
      <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <QRScanner />
      </div>
    </div>
  );
}

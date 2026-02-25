"use client";

import { useSession } from "next-auth/react";
import ScannerView from "@/components/views/ScannerView";

export default function AdminScannerPage() {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-white/60 font-light tracking-wide">Ładowanie...</div>
      </div>
    );
  }

  return <ScannerView headerBadge="ADMIN PANEL" />;
}

"use client";

import { Suspense } from "react";
import { AuthLayout, LoginForm } from "@/components/features/auth";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

export default function LoginPage() {
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated" && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      const callbackUrl = url.searchParams.get("callbackUrl");
      const path = callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/dashboard";
      window.location.href = path;
    }
  }, [status]);

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">
          {status === "authenticated" ? "Przekierowuję..." : "Ładowanie..."}
        </div>
      </div>
    );
  }

  return (
    <AuthLayout>
      <Suspense fallback={<div className="min-h-[40vh] flex items-center justify-center text-white/60">Ładowanie formularza...</div>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}

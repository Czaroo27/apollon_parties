"use client";

import { AuthLayout } from "@/components/features/auth";
import { RegisterForm } from "@/components/features/auth/RegisterForm";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

export default function RegisterPage() {
  const { status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      window.location.href = "/dashboard";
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
      <RegisterForm />
    </AuthLayout>
  );
}

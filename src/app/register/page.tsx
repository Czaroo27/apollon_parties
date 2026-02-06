"use client";

import { AuthLayout } from "@/components/features/auth";
import { RegisterForm } from "@/components/features/auth/RegisterForm";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function RegisterPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Jeśli użytkownik jest już zalogowany, przekieruj na dashboard
    if (status === "authenticated" && session) {
      router.replace("/dashboard");
    }
  }, [status, session, router]);

  // Pokazuj loading podczas sprawdzania sesji
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Ładowanie...</div>
      </div>
    );
  }

  // Jeśli zalogowany, nie pokazuj formularza (middleware powinien przekierować)
  if (status === "authenticated") {
    return null;
  }

  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
}

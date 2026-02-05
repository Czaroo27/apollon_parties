import { AuthLayout } from "@/components/features/auth";
import { RegisterForm } from "@/components/features/auth/RegisterForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zarejestruj się",
  description:
    "Dołącz do ekskluzywnej społeczności Apollon Parties. Uzyskaj dostęp do wydarzeń VIP, loż premium i specjalnych ofert.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterPage() {
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
}

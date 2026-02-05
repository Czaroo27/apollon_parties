import { AuthLayout, LoginForm } from "@/components/features/auth";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zaloguj się",
  description:
    "Zaloguj się do swojego konta Apollon Parties i zarządzaj biletami, rezerwacjami i profilem.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}

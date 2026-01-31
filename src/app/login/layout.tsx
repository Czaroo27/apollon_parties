import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/layout/AuthPageLayout";

export const metadata: Metadata = {
  title: "Logowanie - Apollon Parties Club",
  description: "Zaloguj się do swojego konta Apollon Parties",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthPageLayout>{children}</AuthPageLayout>;
}

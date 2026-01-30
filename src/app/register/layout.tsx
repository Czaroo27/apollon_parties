import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/layout/AuthPageLayout";

export const metadata: Metadata = {
  title: "Rejestracja - NOIR Club",
  description: "Utwórz konto w NOIR Club i dołącz do ekskluzywnych wydarzeń",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthPageLayout>{children}</AuthPageLayout>;
}

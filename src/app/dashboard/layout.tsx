import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - NOIR Club",
  description: "Twój panel użytkownika NOIR",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

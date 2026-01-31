import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - Apollon Parties Club",
  description: "Twój panel użytkownika Apollon Parties",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel - NOIR",
  description: "Panel administracyjny",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

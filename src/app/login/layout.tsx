import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/layout/AuthPageLayout";

export const metadata: Metadata = {
  title: "Logowanie - NOIR Club",
  description: "Zaloguj się do swojego konta NOIR",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthPageLayout>{children}</AuthPageLayout>;
}

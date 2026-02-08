import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Nunito } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ToastProvider } from "@/contexts/ToastContext";
import { StructuredData } from "@/lib/seo/StructuredData";
import { CookieBanner } from "@/components/ui/CookieBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: {
    default: "Apollon Parties - Ekskluzywne Wydarzenia VIP w Warszawie",
    template: "%s | Apollon Parties",
  },
  description:
    "Apollon Parties - najbardziej ekskluzywny klub w Warszawie. Wydarzenia VIP, loże premium, niezapomniane imprezy. Dołącz do elitarnej społeczności.",
  keywords: [
    "apollon parties",
    "klub warszawa",
    "wydarzenia vip",
    "loże premium",
    "imprezy warszawa",
    "ekskluzywny klub",
    "vip events",
    "nocne życie warszawa",
    "bilety online",
    "rezerwacja loży",
  ],
  authors: [{ name: "Apollon Parties" }],
  creator: "Apollon Parties",
  publisher: "Apollon Parties",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: "/",
    siteName: "Apollon Parties",
    title: "Apollon Parties - Ekskluzywne Wydarzenia VIP w Warszawie",
    description:
      "Najbardziej ekskluzywny klub w Warszawie. Wydarzenia VIP, loże premium, niezapomniane imprezy.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Apollon Parties - Ekskluzywny Klub VIP",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Apollon Parties - Ekskluzywne Wydarzenia VIP",
    description:
      "Najbardziej ekskluzywny klub w Warszawie. Wydarzenia VIP, loże premium, niezapomniane imprezy.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='pl'>
      <head>
        <StructuredData />
        <link rel='icon' href='/favicon.ico' sizes='any' />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${nunito.variable} antialiased bg-black text-white`}
      >
        <SessionProvider>
          <ToastProvider>
            <main>{children}</main>
            <CookieBanner />
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

import VIPView from "@/components/views/VIPView";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loże VIP - Ekskluzywne Doświadczenie",
  description:
    "Zarezerwuj prywatną lożę VIP w Apollon Parties. Loże Gold i Diamond z premium alkoholami. Ekskluzywna obsługa, prywatność i luksus na najwyższym poziomie.",
  keywords: [
    "loże vip warszawa",
    "prywatna loża",
    "rezerwacja loży",
    "vip experience",
    "premium club warsaw",
    "gold loge",
    "diamond loge",
  ],
  openGraph: {
    title: "Loże VIP - Apollon Parties",
    description:
      "Zarezerwuj prywatną lożę VIP. Loże Gold i Diamond z premium alkoholami. Ekskluzywna obsługa i luksus.",
    images: ["/og-vip.jpg"],
  },
};
export default function VIPPage() {
  return <VIPView />;
}

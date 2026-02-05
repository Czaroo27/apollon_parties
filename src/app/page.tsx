import { HomeView } from "@/components/views";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ekskluzywne Wydarzenia VIP w Warszawie",
  description:
    "Dołącz do najbardziej ekskluzywnego klubu w Warszawie. Wydarzenia VIP, loże premium, niezapomniane imprezy. Apollon Parties - gdzie elita się spotyka.",
  openGraph: {
    title: "Apollon Parties - Wydarzenia VIP w Warszawie",
    description:
      "Dołącz do najbardziej ekskluzywnego klubu w Warszawie. Wydarzenia VIP, loże premium, niezapomniane imprezy.",
    images: ["/og-image.jpg"],
  },
};

export default function Home() {
  return <HomeView />;
}

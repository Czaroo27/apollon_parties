import EventsView from "@/components/views/EventsView";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nadchodzące Wydarzenia",
  description:
    "Odkryj nadchodzące ekskluzywne wydarzenia w Apollon Parties. Sprawdź dostępne bilety, loże VIP i zarezerwuj swoje miejsce na najbardziej prestiżowych imprezach w Warszawie.",
  keywords: [
    "wydarzenia warszawa",
    "imprezy vip",
    "bilety online",
    "ekskluzywne wydarzenia",
    "apollon parties calendar",
  ],
  openGraph: {
    title: "Nadchodzące Wydarzenia - Apollon Parties",
    description:
      "Odkryj nadchodzące ekskluzywne wydarzenia w Apollon Parties. Sprawdź dostępne bilety i loże VIP.",
    images: ["/og-events.jpg"],
  },
};

export default function EventsPage() {
  return <EventsView />;
}

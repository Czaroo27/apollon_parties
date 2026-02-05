import { AboutUsView } from "@/components/views";

export const metadata = {
  title: "O Nas - Historia i Filozofia",
  description:
    "Poznaj historię Apollon Parties - najbardziej ekskluzywnego klubu w Warszawie. Nasza misja to tworzenie niezapomnianych doświadczeń dla elitarnej społeczności. Nowoczesny projekt eventowy dla młodych, przez młodych.",
  keywords: [
    "o apollon parties",
    "klub warszawa historia",
    "ekskluzywny klub",
    "vip club warsaw",
    "projekt eventowy",
  ],
  openGraph: {
    title: "O Nas - Apollon Parties",
    description:
      "Poznaj historię najbardziej ekskluzywnego klubu w Warszawie. Tworzymy niezapomniane doświadczenia dla elitarnej społeczności.",
    images: ["/og-about.jpg"],
  },
};

export default function AboutPage() {
  return <AboutUsView />;
}

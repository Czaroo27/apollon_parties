import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/features/hero";
import { EventsSection } from "@/components/features/events";
import { AboutSection } from "@/components/features/about";
import { WhyApollonSection } from "../features/why-noir";
import { CTASection } from "@/components/features/cta";

export const HomeView = () => {
  return (
    <div>
      <Header />
      <main className='pt-20'>
        <Hero />
        <EventsSection />
        <AboutSection />
        <WhyApollonSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

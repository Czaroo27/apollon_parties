import { ContactForm } from "@/components/features/contact/ContactForm";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kontakt - Skontaktuj się z nami",
  description:
    "Masz pytania? Skontaktuj się z zespołem Apollon Parties. Email, telefon, lokalizacja. Odpowiadamy na wszystkie zapytania dotyczące wydarzeń i rezerwacji.",
  keywords: [
    "kontakt apollon parties",
    "rezerwacja warszawa",
    "klub warszawa kontakt",
    "vip reservations",
  ],
  openGraph: {
    title: "Kontakt - Apollon Parties",
    description:
      "Skontaktuj się z zespołem Apollon Parties. Odpowiadamy na wszystkie zapytania dotyczące wydarzeń i rezerwacji.",
    images: ["/og-contact.jpg"],
  },
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className='min-h-screen bg-black text-white pt-20'>
        {/* Hero Section */}
        <section className='relative py-32 border-b border-white/20'>
          <div className='container mx-auto px-6'>
            <div className='max-w-4xl mx-auto text-center space-y-8'>
              <div className='inline-block'>
                <div className='text-xs tracking-[0.3em] text-white/50 mb-3'>
                  KONTAKT
                </div>
                <div className='w-16 h-px bg-white/40 mx-auto' />
              </div>
              <h1 className='text-5xl md:text-7xl font-light tracking-[0.15em]'>
                SKONTAKTUJ SIĘ Z NAMI
              </h1>
              <p className='text-white/80 text-lg font-light max-w-2xl mx-auto leading-relaxed'>
                Masz pytania? Chcesz zarezerwować lożę VIP lub otrzymać więcej
                informacji? Jesteśmy do Twojej dyspozycji.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section className='py-24'>
          <div className='container mx-auto px-6'>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

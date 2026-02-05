"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { motion } from "framer-motion";

export const AboutUsView = () => {
  return (
    <div className='min-h-screen bg-black'>
      <Header />
      <main className='pt-20'>
        {/* Hero Section */}

        {/* Story Section with Image */}
        <section className='py-32 bg-black'>
          <div className='container mx-auto px-6'>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-16 items-center max-w-7xl mx-auto'>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className='text-6xl md:text-7xl lg:text-8xl font-light text-white tracking-wide lg:hidden'
                style={{ fontFamily: "Georgia, serif" }}
              >
                O nas
              </motion.h1>
              {/* Left - Image */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className='relative h-[600px] rounded-sm overflow-hidden'
              >
                <div className='absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-10' />
                <img
                  src='https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80'
                  alt='Luxury event'
                  className='w-full h-full object-cover'
                />
              </motion.div>

              {/* Right - Content */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className='space-y-8'
              >
                <div className='space-y-4'>
                  <p
                    className='text-xs uppercase tracking-[0.4em] text-white/40'
                    style={{ fontFamily: "sans-serif" }}
                  >
                    Kim jesteśmy
                  </p>
                  <h2
                    className='text-5xl md:text-6xl font-light text-white leading-tight'
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    Pasja. Determinacja.
                    <br />
                    Młoda energia.
                  </h2>
                </div>

                <div className='w-16 h-[1px] bg-white/30' />

                <div className='space-y-6 text-white/70 text-lg leading-relaxed font-light'>
                  <p>
                    Apollon Parties to projekt stworzony z pasji, determinacji i
                    energii młodego pokolenia. Od początku rozwijamy się
                    dynamicznie, budując markę rozpoznawalną w warszawskim
                    nocnym życiu.
                  </p>
                  <p>
                    Działamy kompleksowo – odpowiadamy za sprzedaż, marketing,
                    wizerunek oraz pełną organizację eventów. Dzięki temu
                    współpraca z nami jest prosta, przejrzysta i bezpieczna.
                    Jeden partner. Pełna odpowiedzialność.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Philosophy Section */}
        <section className='py-32 bg-[#0a0a0a]'>
          <div className='container mx-auto px-6'>
            <div className='max-w-3xl mx-auto text-center space-y-12'>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className='space-y-6'
              >
                <p className='text-xs uppercase tracking-[0.4em] text-white/40'>
                  Nasza Filozofia
                </p>
                <h2
                  className='text-4xl md:text-5xl font-light text-white leading-relaxed'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Dla młodych, przez młodych.
                  <br />
                  Nie sprzedajemy biletów – budujemy społeczność.
                </h2>
              </motion.div>

              <div className='w-16 h-[1px] bg-white/30 mx-auto' />

              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className='text-lg text-white/60 leading-relaxed font-light'
              >
                Rozumiemy potrzeby naszej publiczności, bo jesteśmy jej częścią.
                Nasza społeczność aktywnie kupuje bilety, udostępnia treści w
                social mediach, buduje hype przed eventami i wraca na kolejne
                edycje. To przewaga, której nie da się kupić reklamą.
              </motion.p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className='py-32 bg-black'>
          <div className='container mx-auto px-6'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className='max-w-2xl mx-auto text-center space-y-10'
            >
              <h2
                className='text-5xl md:text-6xl font-light text-white'
                style={{ fontFamily: "Georgia, serif" }}
              >
                Dołącz do nas
              </h2>

              <div className='w-16 h-[1px] bg-white/30 mx-auto' />

              <p className='text-lg text-white/60 font-light leading-relaxed'>
                Odkryj nadchodzące wydarzenia i zarezerwuj swoje miejsce w
                ekskluzywnym świecie Apollon Parties
              </p>

              <div className='pt-6'>
                <a
                  href='/events'
                  className='inline-block px-12 py-4 border border-white/20 text-white font-light tracking-wider hover:bg-white hover:text-black transition-all duration-300 text-sm uppercase'
                >
                  Zobacz wydarzenia
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

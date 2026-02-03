"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { motion } from "framer-motion";

export default function PrivacyPage() {
  return (
    <div className='min-h-screen bg-black'>
      <Header />
      <main className='pt-20'>
        {/* Hero */}
        <section className='py-20 bg-black'>
          <div className='container mx-auto px-6'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className='max-w-4xl mx-auto text-center space-y-6'
            >
              <h1
                className='text-6xl md:text-7xl font-light text-white'
                style={{ fontFamily: "Georgia, serif" }}
              >
                Polityka Prywatności
              </h1>
              <div className='w-16 h-[1px] bg-white/30 mx-auto' />
              <p className='text-white/60 font-light'>
                Ostatnia aktualizacja: 2 lutego 2026
              </p>
            </motion.div>
          </div>
        </section>

        {/* Content */}
        <section className='py-16 bg-black'>
          <div className='container mx-auto px-6'>
            <div className='max-w-4xl mx-auto space-y-12 text-white/70'>
              {/* Introduction */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Wprowadzenie
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <p className='leading-relaxed font-light'>
                  Apollon Parties szanuje prywatność swoich użytkowników.
                  Niniejsza polityka prywatności wyjaśnia, jakie dane zbieramy,
                  w jaki sposób je wykorzystujemy i chronimy podczas korzystania
                  z naszej strony internetowej i usług.
                </p>
              </motion.div>

              {/* Administrator */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Administrator Danych
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-2 font-light'>
                  <p>Administratorem danych osobowych jest:</p>
                  <p className='text-white/90'>
                    Apollon Parties Sp. z o.o.
                    <br />
                    ul. Przykładowa 123, 00-000 Warszawa
                    <br />
                    Email: info@apollonparties.pl
                  </p>
                </div>
              </motion.div>

              {/* Data Collection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Jakie dane zbieramy
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light'>
                  <div>
                    <h3 className='text-xl text-white/90 mb-2'>
                      Dane podane przez użytkownika
                    </h3>
                    <ul className='list-disc list-inside space-y-2 ml-4'>
                      <li>Imię i nazwisko</li>
                      <li>Adres e-mail</li>
                      <li>Numer telefonu</li>
                      <li>Dane związane z zakupem biletów</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className='text-xl text-white/90 mb-2'>
                      Dane zbierane automatycznie
                    </h3>
                    <ul className='list-disc list-inside space-y-2 ml-4'>
                      <li>Adres IP</li>
                      <li>Typ przeglądarki</li>
                      <li>Czas wizyty na stronie</li>
                      <li>Źródło przejścia na stronę</li>
                    </ul>
                  </div>
                </div>
              </motion.div>

              {/* Data Usage */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Cel przetwarzania danych
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <ul className='list-disc list-inside space-y-2 ml-4 font-light'>
                  <li>Realizacja zamówień i sprzedaży biletów</li>
                  <li>Komunikacja z użytkownikami</li>
                  <li>Wysyłka newslettera (za zgodą)</li>
                  <li>Analiza ruchu na stronie</li>
                  <li>Poprawa jakości usług</li>
                  <li>Zabezpieczenie przed nadużyciami</li>
                </ul>
              </motion.div>

              {/* User Rights */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Twoje prawa
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <ul className='list-disc list-inside space-y-2 ml-4 font-light'>
                  <li>Prawo dostępu do swoich danych</li>
                  <li>Prawo do sprostowania danych</li>
                  <li>Prawo do usunięcia danych</li>
                  <li>Prawo do ograniczenia przetwarzania</li>
                  <li>Prawo do przenoszenia danych</li>
                  <li>Prawo do sprzeciwu wobec przetwarzania</li>
                  <li>Prawo do cofnięcia zgody</li>
                </ul>
              </motion.div>

              {/* Cookies */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4 pt-8 border-t border-white/10'
              >
                <h2
                  className='text-4xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Polityka Cookies
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <p className='leading-relaxed font-light'>
                  Nasza strona wykorzystuje pliki cookies (ciasteczka) w celu
                  zapewnienia prawidłowego działania serwisu oraz poprawy
                  komfortu użytkowania.
                </p>
              </motion.div>

              {/* Cookie Types */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Rodzaje cookies
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light'>
                  <div>
                    <h3 className='text-xl text-white/90 mb-2'>Niezbędne</h3>
                    <p>
                      Wymagane do prawidłowego działania strony (sesja,
                      logowanie, koszyk zakupów).
                    </p>
                  </div>
                  <div>
                    <h3 className='text-xl text-white/90 mb-2'>Funkcjonalne</h3>
                    <p>
                      Zapamiętują preferencje użytkownika (język, region,
                      ustawienia).
                    </p>
                  </div>
                  <div>
                    <h3 className='text-xl text-white/90 mb-2'>Analityczne</h3>
                    <p>
                      Zbierają informacje o sposobie korzystania ze strony
                      (Google Analytics).
                    </p>
                  </div>
                  <div>
                    <h3 className='text-xl text-white/90 mb-2'>Marketingowe</h3>
                    <p>
                      Służą do wyświetlania spersonalizowanych reklam i
                      śledzenia kampanii.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Cookie Management */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Zarządzanie cookies
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <p className='leading-relaxed font-light'>
                  Możesz w każdej chwili zmienić ustawienia cookies w swojej
                  przeglądarce. Wyłączenie cookies może wpłynąć na
                  funkcjonalność strony. Więcej informacji znajdziesz w
                  ustawieniach swojej przeglądarki.
                </p>
              </motion.div>

              {/* Security */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Bezpieczeństwo danych
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <p className='leading-relaxed font-light'>
                  Stosujemy odpowiednie środki techniczne i organizacyjne w celu
                  ochrony danych osobowych przed przypadkowym lub celowym
                  zniszczeniem, utratą, zmianą, nieuprawnionym ujawnieniem lub
                  dostępem. Wszystkie dane są przesyłane przy użyciu
                  szyfrowanego połączenia SSL/TLS.
                </p>
              </motion.div>

              {/* Contact */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='space-y-4 pt-8 border-t border-white/10'
              >
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Kontakt
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <p className='leading-relaxed font-light'>
                  W sprawach związanych z ochroną danych osobowych prosimy o
                  kontakt:
                </p>
                <p className='text-white/90 font-light'>
                  Email: privacy@apollonparties.pl
                  <br />
                  Telefon: +48 123 456 789
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className='py-20 bg-[#0a0a0a]'>
          <div className='container mx-auto px-6'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className='max-w-2xl mx-auto text-center space-y-8'
            >
              <p className='text-white/60 font-light'>
                Masz pytania dotyczące prywatności?
              </p>
              <a
                href='/contact'
                className='inline-block px-10 py-4 border border-white/20 text-white font-light tracking-wider hover:bg-white hover:text-black transition-all duration-300 text-sm uppercase'
              >
                Skontaktuj się z nami
              </a>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

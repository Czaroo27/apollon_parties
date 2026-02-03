"use client";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { motion } from "framer-motion";

export default function TermsPage() {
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
                Regulamin
              </h1>
              <div className='w-16 h-[1px] bg-white/30 mx-auto' />
              <p className='text-white/60 font-light'>
                Ostatnia aktualizacja: 3 lutego 2026
              </p>
            </motion.div>
          </div>
        </section>

        {/* Content */}
        <section className='py-16 bg-black'>
          <div className='container mx-auto px-6'>
            <div className='max-w-4xl mx-auto space-y-12 text-white/70'>
              {/* §1. POSTANOWIENIA OGÓLNE */}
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
                  §1. Postanowienia ogólne
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Niniejszy regulamin (dalej: „Regulamin") określa zasady
                    uczestnictwa we wszystkich wydarzeniach organizowanych pod
                    marką Apollon Parties, niezależnie od ich nazwy, daty,
                    lokalizacji, formatu oraz liczby uczestników.
                  </p>
                  <p>
                    Organizatorem wydarzeń jest Apollon Parties, reprezentowane
                    przez właściciela marki lub upoważnionych współorganizatorów
                    (dalej: „Organizator").
                  </p>
                  <p>
                    Regulamin ma charakter stały i uniwersalny i obowiązuje przy
                    każdym wydarzeniu, chyba że Organizator wyraźnie postanowi
                    inaczej w komunikacji danego eventu.
                  </p>
                  <p>
                    Każdy uczestnik, poprzez zakup biletu, wpis na listę gości
                    lub wejście na teren wydarzenia, potwierdza zapoznanie się z
                    Regulaminem i jego pełną akceptację.
                  </p>
                </div>
              </motion.div>

              {/* §2. DANE WYDARZENIA */}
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
                  §2. Dane wydarzenia
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-3 font-light leading-relaxed'>
                  <p>
                    Dane poszczególnych wydarzeń uzupełniane są każdorazowo w
                    komunikacji wydarzenia i obejmują:
                  </p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>Nazwę wydarzenia</li>
                    <li>Datę i godziny trwania</li>
                    <li>Miejsce / lokal oraz miasto</li>
                    <li>Organizatora i partnerów / współorganizatorów</li>
                  </ul>
                </div>
              </motion.div>

              {/* §3. WARUNKI UCZESTNICTWA */}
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
                  §3. Warunki uczestnictwa
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>W wydarzeniu mogą uczestniczyć osoby, które:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>
                      spełniają wymagania wiekowe określone w opisie wydarzenia,
                      lub
                    </li>
                    <li>
                      w przypadku wydarzeń 16+ – posiadają ważną, pisemną zgodę
                      opiekuna prawnego
                    </li>
                  </ul>
                  <p>
                    Organizator zastrzega sobie prawo do sprawdzenia wieku
                    uczestnika na podstawie dokumentu tożsamości.
                  </p>
                  <p>Organizator ma prawo odmówić wstępu osobom:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>nietrzeźwym</li>
                    <li>będącym pod wpływem substancji odurzających</li>
                    <li>agresywnym</li>
                    <li>naruszającym zasady współżycia społecznego</li>
                  </ul>
                  <p>Odmowa wstępu nie uprawnia do zwrotu kosztów biletu.</p>
                </div>
              </motion.div>

              {/* §4. BILETY, LISTY GOŚCI I WEJŚCIE */}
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
                  §4. Bilety, listy gości i wejście
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Warunkiem wejścia na wydarzenie jest posiadanie:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>ważnego biletu, lub</li>
                    <li>potwierdzonego wpisu na listę gości</li>
                  </ul>
                  <p>
                    Organizator może stosować różne pule biletów i progi cenowe.
                  </p>
                  <p>
                    Bilet uprawnia do jednorazowego wejścia, chyba że
                    Organizator postanowi inaczej.
                  </p>
                  <p>
                    Organizator zastrzega sobie prawo do zakończenia sprzedaży
                    biletów w dowolnym momencie.
                  </p>
                </div>
              </motion.div>

              {/* §5. STREFY VIP */}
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
                  §5. Strefy VIP
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Strefy VIP oraz loże mają charakter limitowany.</p>
                  <p>Organizator określa:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>pojemność loży</li>
                    <li>minimalną kwotę konsumpcji</li>
                    <li>zasady rezerwacji</li>
                  </ul>
                  <p>
                    Organizator ma prawo odmówić rezerwacji strefy VIP bez
                    podania przyczyny.
                  </p>
                </div>
              </motion.div>

              {/* §6. ZASADY PORZĄDKOWE I BEZPIECZEŃSTWO */}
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
                  §6. Zasady porządkowe i bezpieczeństwo
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Uczestnicy zobowiązani są do przestrzegania poleceń:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>ochrony</li>
                    <li>obsługi lokalu</li>
                    <li>Organizatora</li>
                  </ul>
                  <p>Zabrania się:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>wnoszenia substancji zabronionych</li>
                    <li>wnoszenia własnego alkoholu</li>
                    <li>niszczenia mienia</li>
                    <li>agresji fizycznej i słownej</li>
                    <li>zakłócania przebiegu wydarzenia</li>
                  </ul>
                  <p>
                    Organizator ma prawo usunąć uczestnika naruszającego
                    Regulamin bez zwrotu kosztów.
                  </p>
                </div>
              </motion.div>

              {/* §7. ALKOHOL */}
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
                  §7. Alkohol
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Sprzedaż alkoholu odbywa się wyłącznie przez bar lokalu.
                  </p>
                  <p>
                    Alkohol sprzedawany jest zgodnie z obowiązującymi przepisami
                    prawa.
                  </p>
                  <p>
                    Organizator nie ponosi odpowiedzialności za skutki spożycia
                    alkoholu przez uczestników.
                  </p>
                  <p>
                    Organizator nie ponosi odpowiedzialności za odmowę sprzedaży
                    alkoholu przez bar.
                  </p>
                  <p>
                    Uczestnik ponosi pełną odpowiedzialność za swoje zachowanie
                    po spożyciu alkoholu.
                  </p>
                  <p>
                    Nadużywanie alkoholu może skutkować odmową dalszego
                    uczestnictwa w wydarzeniu.
                  </p>
                </div>
              </motion.div>

              {/* §8. WIZERUNEK I MEDIA */}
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
                  §8. Wizerunek i media
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Uczestnik wyraża zgodę na utrwalanie i rozpowszechnianie
                    swojego wizerunku w materiałach foto i video.
                  </p>
                  <p>
                    Materiały mogą być wykorzystywane w celach promocyjnych,
                    marketingowych oraz archiwalnych Apollon Parties.
                  </p>
                  <p>
                    Uczestnik zrzeka się roszczeń związanych z wykorzystaniem
                    wizerunku w granicach określonych Regulaminem.
                  </p>
                  <p>
                    Wizerunek może być wykorzystywany bez ograniczeń czasowych i
                    terytorialnych.
                  </p>
                  <p>
                    Materiały mogą być publikowane w mediach społecznościowych,
                    reklamach oraz materiałach drukowanych.
                  </p>
                  <p>
                    Zabrania się wnoszenia profesjonalnego sprzętu foto-video
                    bez zgody Organizatora.
                  </p>
                </div>
              </motion.div>

              {/* §9. ODPOWIEDZIALNOŚĆ */}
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
                  §9. Odpowiedzialność
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Organizator nie ponosi odpowiedzialności za rzeczy osobiste
                    uczestników.
                  </p>
                  <p>
                    Uczestnik ponosi pełną odpowiedzialność materialną za szkody
                    wyrządzone przez siebie.
                  </p>
                  <p>
                    Organizator nie ponosi odpowiedzialności za działania innych
                    uczestników.
                  </p>
                  <p>
                    Organizator nie odpowiada za zdarzenia losowe niezależne od
                    jego działań.
                  </p>
                  <p>
                    Uczestnik zobowiązuje się do naprawienia szkód wyrządzonych
                    z jego winy.
                  </p>
                  <p>
                    Uczestnik bierze udział w wydarzeniu na własną
                    odpowiedzialność zdrowotną.
                  </p>
                  <p>
                    Organizator nie ponosi odpowiedzialności za pogorszenie
                    stanu zdrowia uczestnika w trakcie wydarzenia.
                  </p>
                </div>
              </motion.div>

              {/* §10. ZMIANY I ODWOŁANIE WYDARZENIA */}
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
                  §10. Zmiany i odwołanie wydarzenia
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Organizator zastrzega sobie prawo do zmiany:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>terminu wydarzenia</li>
                    <li>miejsca wydarzenia</li>
                    <li>programu wydarzenia</li>
                  </ul>
                  <p>
                    W przypadku odwołania wydarzenia zasady zwrotów ustalane są
                    indywidualnie.
                  </p>
                  <p>
                    Organizator nie ponosi odpowiedzialności za niewykonanie lub
                    nienależyte wykonanie wydarzenia z przyczyn niezależnych,
                    takich jak siła wyższa.
                  </p>
                </div>
              </motion.div>

              {/* §11. ZGODY OSÓB NIEPEŁNOLETNICH */}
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
                  §11. Zgody osób niepełnoletnich (16+)
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    W przypadku wydarzeń oznaczonych jako 16+, udział osoby
                    niepełnoletniej możliwy jest wyłącznie po okazaniu ważnej,
                    pisemnej zgody opiekuna prawnego.
                  </p>
                  <p>Zgoda musi zawierać:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>imię i nazwisko uczestnika</li>
                    <li>datę urodzenia</li>
                    <li>nazwę wydarzenia</li>
                    <li>dane opiekuna prawnego</li>
                    <li>podpis opiekuna prawnego</li>
                  </ul>
                  <p>
                    Brak zgody skutkuje odmową wstępu bez prawa do zwrotu
                    kosztów biletu.
                  </p>
                </div>
              </motion.div>

              {/* §12. REKLAMACJE I ROSZCZENIA */}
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
                  §12. Reklamacje i roszczenia
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Wszelkie reklamacje należy składać drogą mailową w terminie
                    7 dni od daty wydarzenia.
                  </p>
                  <p>
                    Reklamacja powinna zawierać opis zdarzenia oraz dane
                    kontaktowe zgłaszającego.
                  </p>
                  <p>
                    Organizator rozpatruje reklamacje w terminie do 14 dni
                    roboczych.
                  </p>
                </div>
              </motion.div>

              {/* §13. OCHRONA DANYCH OSOBOWYCH */}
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
                  §13. Ochrona danych osobowych (RODO)
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Administratorem danych osobowych uczestników jest Apollon
                    Parties.
                  </p>
                  <p>
                    Dane osobowe przetwarzane są w celu realizacji wydarzeń oraz
                    działań marketingowych.
                  </p>
                  <p>
                    Dane osobowe mogą być przetwarzane również w celu realizacji
                    przyszłych wydarzeń.
                  </p>
                  <p>
                    Uczestnik ma prawo dostępu do swoich danych oraz ich
                    usunięcia zgodnie z obowiązującymi przepisami.
                  </p>
                  <p>
                    Uczestnik ma prawo do cofnięcia zgody marketingowej w
                    dowolnym momencie.
                  </p>
                  <p>
                    Cofnięcie zgody nie wpływa na zgodność z prawem
                    przetwarzania dokonanego wcześniej.
                  </p>
                </div>
              </motion.div>

              {/* §14. SPONSORZY I PARTNERZY */}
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
                  §14. Sponsorzy i partnerzy
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Organizator zastrzega sobie prawo do obecności sponsorów i
                    partnerów podczas wydarzenia.
                  </p>
                  <p>
                    Uczestnik przyjmuje do wiadomości, że branding sponsorów
                    może być obecny na terenie wydarzenia.
                  </p>
                </div>
              </motion.div>

              {/* §15. ZASADY DOTYCZĄCE PROMOCJI I SPRZEDAŻY */}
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
                  §15. Zasady dotyczące promocji i sprzedaży
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Jakakolwiek działalność handlowa lub promocyjna na terenie
                    wydarzenia wymaga zgody Organizatora.
                  </p>
                  <p>
                    Naruszenie tego zakazu skutkuje usunięciem z wydarzenia.
                  </p>
                </div>
              </motion.div>

              {/* §16. ZASADY OPUSZCZANIA I POWROTU */}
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
                  §16. Zasady opuszczania i powrotu na wydarzenie
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    Organizator może wprowadzić zasadę braku ponownego wejścia
                    po opuszczeniu terenu wydarzenia.
                  </p>
                  <p>
                    Informacja o możliwości ponownego wejścia każdorazowo
                    podawana jest w komunikacji eventu.
                  </p>
                </div>
              </motion.div>

              {/* §17. ZAKAZY SZCZEGÓLNE */}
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
                  §17. Zakazy szczególne
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Zabrania się w szczególności:</p>
                  <ul className='list-disc list-inside space-y-2 ml-4'>
                    <li>wnoszenia niebezpiecznych przedmiotów</li>
                    <li>handlu substancjami zabronionymi</li>
                    <li>nagabywania innych uczestników</li>
                    <li>
                      prowadzenia działalności promocyjnej bez zgody
                      Organizatora
                    </li>
                  </ul>
                  <p>
                    Uczestnik zobowiązany jest do niezwłocznego poinformowania
                    obsługi lub ochrony w przypadku złego samopoczucia.
                  </p>
                </div>
              </motion.div>

              {/* §18. DRESS CODE */}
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
                  §18. Zasady dotyczące ubrań i wyglądu
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Organizator może wprowadzić określony dress code.</p>
                  <p>
                    Niezastosowanie się do dress code'u może skutkować odmową
                    wstępu.
                  </p>
                </div>
              </motion.div>

              {/* §19. DANE KONTAKTOWE */}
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
                  §19. Dane kontaktowe
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>
                    <strong className='text-white/90'>Organizator:</strong>{" "}
                    Apollon Parties
                  </p>
                  <p>
                    <strong className='text-white/90'>E-mail:</strong>{" "}
                    contact@apollonparties.pl
                  </p>
                  <p>
                    <strong className='text-white/90'>Kontakt:</strong> dostępny
                    przez formularz kontaktowy na stronie
                  </p>
                </div>
              </motion.div>

              {/* §20. POSTANOWIENIA KOŃCOWE */}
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
                  §20. Postanowienia końcowe
                </h2>
                <div className='w-12 h-[1px] bg-white/20' />
                <div className='space-y-4 font-light leading-relaxed'>
                  <p>Regulamin obowiązuje od dnia jego publikacji.</p>
                  <p>
                    Regulamin ma zastosowanie do wszystkich wydarzeń
                    organizowanych pod marką Apollon Parties.
                  </p>
                  <p>
                    Organizator zastrzega sobie prawo do aktualizacji
                    Regulaminu.
                  </p>
                  <p>Regulamin podlega prawu polskiemu.</p>
                  <p>
                    Wszelkie spory rozstrzygane będą przez sąd właściwy dla
                    siedziby Organizatora.
                  </p>
                  <p>
                    Wszelkie wątpliwości interpretacyjne rozstrzyga Organizator.
                  </p>
                  <p>
                    Regulamin należy interpretować zgodnie z jego celem oraz
                    charakterem wydarzeń Apollon Parties.
                  </p>
                  <p>
                    Regulamin stanowi integralną część każdej komunikacji
                    eventowej Apollon Parties.
                  </p>
                  <p>
                    Brak znajomości Regulaminu nie zwalnia z obowiązku jego
                    przestrzegania.
                  </p>
                  <p>
                    Regulamin obowiązuje wszystkich uczestników bez wyjątku.
                  </p>
                  <p>
                    W sprawach nieuregulowanych Regulaminem decyzje podejmuje
                    Organizator.
                  </p>
                </div>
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
                Masz pytania dotyczące regulaminu?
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

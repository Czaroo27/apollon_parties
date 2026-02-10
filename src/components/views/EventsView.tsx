"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";
import { Countdown, isEventSecret } from "@/components/ui/Countdown";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: string | null;
  capacity: number;
  price: number;
  status: string;
  salesEnabled: boolean;
  isSecret?: boolean;
  revealAt?: string | null;
}

export default function EventsView() {
  const { data: session } = useSession();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "UPCOMING" | "PAST">("ALL");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          setEvents(data);
        }
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    if (filter === "ALL") return true;
    if (filter === "UPCOMING") return new Date(event.date) >= new Date();
    if (filter === "PAST") return new Date(event.date) < new Date();
    return true;
  });

  return (
    <div className='min-h-screen bg-black text-white'>
      <Header />

      {/* Hero */}
      <section className='relative h-[40vh] md:h-[50vh] flex items-center justify-center overflow-hidden'>
        <div
          className='absolute inset-0 bg-cover bg-center'
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2400')",
          }}
        >
          <div className='absolute inset-0 bg-black/70' />
        </div>

        <motion.div
          className='relative z-10 text-center px-6 max-w-5xl'
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className='mb-6 md:mb-8'>
            <motion.div
              className='inline-block px-6 py-2 border border-white/20 backdrop-blur-sm mb-4 md:mb-6'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className='text-xs tracking-[0.3em] font-light'>
                DISCOVER
              </span>
            </motion.div>
          </div>
          <h1 className='text-4xl md:text-6xl lg:text-8xl font-light tracking-[0.1em] md:tracking-[0.2em] mb-4 md:mb-8 font-[family-name:var(--font-heading)]'>
            WYDARZENIA
          </h1>
          <p className='text-base md:text-xl lg:text-2xl font-light text-white/70 max-w-3xl mx-auto leading-relaxed'>
            Najlepsze imprezy w mieście. Wybierz swoje wydarzenie i dołącz do
            nas.
          </p>
        </motion.div>
      </section>

      {/* Filters */}
      <motion.section
        className='py-8 md:py-16 px-4 border-b border-white/10'
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
      >
        <div className='max-w-7xl mx-auto'>
          <div className='flex flex-wrap justify-center gap-2 md:gap-4'>
            <button
              onClick={() => setFilter("ALL")}
              className={`px-5 md:px-8 py-2.5 md:py-3 text-xs md:text-sm tracking-[0.15em] md:tracking-[0.2em] font-light transition-all ${
                filter === "ALL"
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white hover:border-white/40"
              }`}
            >
              WSZYSTKIE
            </button>
            <button
              onClick={() => setFilter("UPCOMING")}
              className={`px-5 md:px-8 py-2.5 md:py-3 text-xs md:text-sm tracking-[0.15em] md:tracking-[0.2em] font-light transition-all ${
                filter === "UPCOMING"
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white hover:border-white/40"
              }`}
            >
              NADCHODZĄCE
            </button>
            <button
              onClick={() => setFilter("PAST")}
              className={`px-5 md:px-8 py-2.5 md:py-3 text-xs md:text-sm tracking-[0.15em] md:tracking-[0.2em] font-light transition-all ${
                filter === "PAST"
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white hover:border-white/40"
              }`}
            >
              ARCHIWALNE
            </button>
          </div>
        </div>
      </motion.section>

      {/* Events Grid */}
      <motion.section
        className='py-12 md:py-20 lg:py-32 px-4 md:px-6'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className='max-w-7xl mx-auto'
          initial='hidden'
          animate='visible'
          variants={{
            visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
            hidden: {},
          }}
        >
          {loading ? (
            <div className='text-center py-20'>
              <div className='inline-block w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin' />
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className='text-center py-20'>
              <div className='w-px h-32 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
              <h3 className='text-2xl font-light tracking-wide text-white/50'>
                Brak wydarzeń w tej kategorii
              </h3>
            </div>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8'>
              {filteredEvents.map((event) => {
                const secret = isEventSecret(event);
                return (
                  <motion.div
                    key={event.id}
                    variants={{
                      visible: { opacity: 1, y: 0 },
                      hidden: { opacity: 0, y: 20 },
                    }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className='group relative aspect-[3/4] overflow-hidden border border-white/10 hover:border-white/30 hover:z-10 transition-all duration-500'
                  >
                    <div
                      className={`absolute inset-0 bg-cover bg-center transition-all duration-700 ${
                        secret
                          ? "blur-md grayscale brightness-75 scale-105 group-hover:brightness-90"
                          : "grayscale group-hover:grayscale-0"
                      }`}
                      style={{
                        backgroundImage: event.image
                          ? `url(${event.image})`
                          : "url('https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=2400')",
                      }}
                    >
                      <div className='absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-all duration-500' />
                    </div>

                    {secret && (
                      <>
                        <div className='absolute inset-0 bg-black/50' />
                        <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 flex items-center justify-center rounded-full bg-black/60 border border-white/20'>
                          <svg className='w-8 h-8 text-white/90' fill='none' stroke='currentColor' viewBox='0 0 24 24' strokeWidth={1.5}>
                            <path strokeLinecap='round' strokeLinejoin='round' d='M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z' />
                          </svg>
                        </div>
                      </>
                    )}

                    <div className='absolute inset-0 p-5 md:p-8 flex flex-col justify-between'>
                      {!secret && (
                        <div className='self-start'>
                          <div className='px-3 py-1.5 md:px-4 md:py-2 bg-black/80 backdrop-blur-sm border border-white/10'>
                            <div className='text-xl md:text-2xl font-light'>
                              {new Date(event.date).getDate()}
                            </div>
                            <div className='text-[10px] md:text-xs tracking-wider text-white/50'>
                              {new Date(event.date).toLocaleDateString("pl-PL", {
                                month: "short",
                                year: "numeric",
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className='space-y-3 md:space-y-4'>
                        <div className='space-y-1.5 md:space-y-2'>
                          <h3 className='text-lg md:text-2xl font-light tracking-wide'>
                            {secret ? "???" : event.title}
                          </h3>
                          {secret && event.revealAt ? (
                            <Countdown revealAt={event.revealAt} label='Odsłonięcie za:' size='md' />
                          ) : (
                            <div className='flex items-center gap-2 text-xs md:text-sm text-white/60'>
                              <span>{event.location}</span>
                              <span>·</span>
                              <span>
                                {new Date(event.date).toLocaleTimeString("pl-PL", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                          )}
                        </div>

                        {!secret && (
                          <div className='space-y-2 md:space-y-3'>
                            <div className='flex items-center justify-between pt-3 md:pt-4 border-t border-white/10'>
                              <div>
                                <div className='text-[10px] md:text-xs text-white/40 uppercase tracking-wider mb-0.5 md:mb-1'>
                                  Bilet
                                </div>
                                <div className='text-xl md:text-2xl font-light'>
                                  {Number(event.price).toFixed(0)} PLN
                                </div>
                              </div>
                              {event.salesEnabled ? (
                                <Link
                                  href={`/loges/${event.id}`}
                                  className='px-4 md:px-6 py-1.5 md:py-2 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-300'
                                >
                                  <span className='text-[10px] md:text-xs tracking-[0.15em] md:tracking-[0.2em]'>
                                    LOŻA VIP
                                  </span>
                                </Link>
                              ) : (
                                <div className='px-4 md:px-6 py-1.5 md:py-2 bg-red-500/20 border border-red-500/30 text-red-400'>
                                  <span className='text-[10px] md:text-xs tracking-[0.15em] md:tracking-[0.2em]'>
                                    NIEDOSTĘPNA
                                  </span>
                                </div>
                              )}
                            </div>

                            {event.salesEnabled ? (
                              <Link
                                href={
                                  session?.user
                                    ? `/dashboard/buy/${event.id}`
                                    : `/login?callbackUrl=/dashboard/buy/${event.id}`
                                }
                                className='block w-full py-2.5 md:py-3 text-center bg-black/80 backdrop-blur-sm border border-white/30 hover:bg-white hover:text-black transition-all duration-300'
                              >
                                <span className='text-xs tracking-[0.2em]'>
                                  KUP BILET
                                </span>
                              </Link>
                            ) : (
                              <div className='block w-full py-2.5 md:py-3 text-center bg-black/80 backdrop-blur-sm border border-red-500/30 text-red-400 cursor-not-allowed'>
                                <span className='text-xs tracking-[0.2em]'>
                                  SPRZEDAŻ WYŁĄCZONA
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </motion.section>

      <Footer />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Header } from "@/components/layout/header/Header";
import { Footer } from "@/components/layout/footer/Footer";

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
      <section className='relative h-[50vh] flex items-center justify-center overflow-hidden'>
        <div
          className='absolute inset-0 bg-cover bg-center'
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2400')",
          }}
        >
          <div className='absolute inset-0 bg-black/70' />
        </div>

        <div className='relative z-10 text-center px-4 max-w-5xl'>
          <div className='mb-8'>
            <div className='inline-block px-6 py-2 border border-white/20 backdrop-blur-sm mb-6'>
              <span className='text-xs tracking-[0.3em] font-light'>
                DISCOVER
              </span>
            </div>
          </div>
          <h1 className='text-6xl md:text-8xl font-light tracking-[0.2em] mb-8 font-[family-name:var(--font-heading)]'>
            WYDARZENIA
          </h1>
          <p className='text-xl md:text-2xl font-light text-white/70 max-w-3xl mx-auto leading-relaxed'>
            Najlepsze imprezy w mieście. Wybierz swoje wydarzenie i dołącz do
            nas.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className='py-16 px-4 border-b border-white/10'>
        <div className='max-w-7xl mx-auto'>
          <div className='flex justify-center gap-4'>
            <button
              onClick={() => setFilter("ALL")}
              className={`px-8 py-3 text-sm tracking-[0.2em] font-light transition-all ${
                filter === "ALL"
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white hover:border-white/40"
              }`}
            >
              WSZYSTKIE
            </button>
            <button
              onClick={() => setFilter("UPCOMING")}
              className={`px-8 py-3 text-sm tracking-[0.2em] font-light transition-all ${
                filter === "UPCOMING"
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white hover:border-white/40"
              }`}
            >
              NADCHODZĄCE
            </button>
            <button
              onClick={() => setFilter("PAST")}
              className={`px-8 py-3 text-sm tracking-[0.2em] font-light transition-all ${
                filter === "PAST"
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white hover:border-white/40"
              }`}
            >
              ARCHIWALNE
            </button>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className='py-32 px-4'>
        <div className='max-w-7xl mx-auto'>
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
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0'>
              {filteredEvents.map((event, index) => (
                <div
                  key={event.id}
                  className='group relative aspect-[3/4] overflow-hidden border-r border-b border-white/10 hover:z-10'
                >
                  {/* Image */}
                  <div
                    className='absolute inset-0 bg-cover bg-center grayscale group-hover:grayscale-0 transition-all duration-700'
                    style={{
                      backgroundImage: event.image
                        ? `url(${event.image})`
                        : "url('https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=2400')",
                    }}
                  >
                    <div className='absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-all duration-500' />
                  </div>

                  {/* Content */}
                  <div className='absolute inset-0 p-8 flex flex-col justify-between'>
                    {/* Date Badge */}
                    <div className='self-start'>
                      <div className='px-4 py-2 bg-black/80 backdrop-blur-sm border border-white/10'>
                        <div className='text-2xl font-light'>
                          {new Date(event.date).getDate()}
                        </div>
                        <div className='text-xs tracking-wider text-white/50'>
                          {new Date(event.date).toLocaleDateString("pl-PL", {
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Info */}
                    <div className='space-y-4'>
                      <div className='space-y-2'>
                        <h3 className='text-2xl font-light tracking-wide'>
                          {event.title}
                        </h3>
                        <div className='flex items-center gap-2 text-sm text-white/60'>
                          <span>{event.location}</span>
                          <span>•</span>
                          <span>
                            {new Date(event.date).toLocaleTimeString("pl-PL", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className='space-y-3'>
                        <div className='flex items-center justify-between pt-4 border-t border-white/10'>
                          <div>
                            <div className='text-xs text-white/40 uppercase tracking-wider mb-1'>
                              Bilet
                            </div>
                            <div className='text-2xl font-light'>
                              {Number(event.price).toFixed(0)} PLN
                            </div>
                          </div>
                          {event.salesEnabled ? (
                            <Link
                              href={
                                session?.user
                                  ? `/dashboard/buy/${event.id}`
                                  : `/login?callbackUrl=/dashboard/buy/${event.id}`
                              }
                              className='px-6 py-2 bg-white/10 backdrop-blur-sm border border-white/20 group-hover:bg-white group-hover:text-black transition-all duration-300'
                            >
                              <span className='text-xs tracking-[0.2em]'>
                                KUP BILET
                              </span>
                            </Link>
                          ) : (
                            <div className='px-6 py-2 bg-red-500/20 border border-red-500/30 text-red-400'>
                              <span className='text-xs tracking-[0.2em]'>
                                SPRZEDAŻ WYŁĄCZONA
                              </span>
                            </div>
                          )}
                        </div>

                        {event.salesEnabled ? (
                          <Link
                            href={`/loges/${event.id}`}
                            className='block w-full py-3 text-center bg-black/80 backdrop-blur-sm border border-white/30 hover:bg-white hover:text-black transition-all duration-300'
                          >
                            <span className='text-xs tracking-[0.2em]'>
                              LOŻA VIP
                            </span>
                          </Link>
                        ) : (
                          <div className='block w-full py-3 text-center bg-black/80 backdrop-blur-sm border border-red-500/30 text-red-400 cursor-not-allowed'>
                            <span className='text-xs tracking-[0.2em]'>
                              LOŻA NIEDOSTĘPNA
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Hover Effect Lines */}
                  <div className='absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-50 transition-opacity duration-500' />
                  <div className='absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-50 transition-opacity duration-500' />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

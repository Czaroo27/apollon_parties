"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  capacity: number;
  price: number;
  status: string;
  _count: {
    tickets: number;
  };
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    capacity: "",
    price: "",
    goldLogesAvailable: "",
    diamondLogesAvailable: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch("/api/events");
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          date: new Date(formData.date).toISOString(),
          location: formData.location,
          capacity: parseInt(formData.capacity),
          price: parseFloat(formData.price),
          goldLogesAvailable: parseInt(formData.goldLogesAvailable) || 0,
          diamondLogesAvailable: parseInt(formData.diamondLogesAvailable) || 0,
        }),
      });

      if (response.ok) {
        setShowAddForm(false);
        setFormData({
          title: "",
          description: "",
          date: "",
          location: "",
          capacity: "",
          price: "",
          goldLogesAvailable: "",
          diamondLogesAvailable: "",
        });
        await fetchEvents();
      } else {
        console.error("Failed to create event");
      }
    } catch (error) {
      console.error("Error creating event:", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <div className='text-white/60'>Ładowanie...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className='mb-8'>
        <h1
          className='text-4xl md:text-5xl font-light text-white mb-2'
          style={{ fontFamily: "Georgia, serif" }}
        >
          Wydarzenia
        </h1>
        <div className='flex items-center justify-between'>
          <p className='text-white/60 font-light'>
            Kliknij w wydarzenie, aby zobaczyć bilety
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className='px-6 py-2 bg-white text-black font-light hover:bg-white/90 transition-colors'
          >
            Dodaj wydarzenie
          </button>
        </div>
      </div>

      {/* Add Event Form */}
      {showAddForm && (
        <div className='fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6'>
          <div className='bg-black border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
            <div className='p-8'>
              <div className='flex items-center justify-between mb-8'>
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  Nowe wydarzenie
                </h2>
                <button
                  onClick={() => setShowAddForm(false)}
                  className='text-white/60 hover:text-white transition-colors'
                >
                  <svg
                    className='w-6 h-6'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M6 18L18 6M6 6l12 12'
                    />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className='space-y-6'>
                <div>
                  <label className='block text-white/60 text-sm font-light mb-2'>
                    Tytuł
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                  />
                </div>

                <div>
                  <label className='block text-white/60 text-sm font-light mb-2'>
                    Opis
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    rows={4}
                    className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                  />
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-white/60 text-sm font-light mb-2'>
                      Data
                    </label>
                    <input
                      type='datetime-local'
                      required
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                    />
                  </div>

                  <div>
                    <label className='block text-white/60 text-sm font-light mb-2'>
                      Lokalizacja
                    </label>
                    <input
                      type='text'
                      required
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                    />
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-white/60 text-sm font-light mb-2'>
                      Cena (PLN)
                    </label>
                    <input
                      type='number'
                      step='0.01'
                      required
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                    />
                  </div>

                  <div>
                    <label className='block text-white/60 text-sm font-light mb-2'>
                      Pojemność
                    </label>
                    <input
                      type='number'
                      required
                      value={formData.capacity}
                      onChange={(e) =>
                        setFormData({ ...formData, capacity: e.target.value })
                      }
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                    />
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-white/60 text-sm font-light mb-2'>
                      Loże Gold
                    </label>
                    <input
                      type='number'
                      value={formData.goldLogesAvailable}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          goldLogesAvailable: e.target.value,
                        })
                      }
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                    />
                  </div>

                  <div>
                    <label className='block text-white/60 text-sm font-light mb-2'>
                      Loże Diamond
                    </label>
                    <input
                      type='number'
                      value={formData.diamondLogesAvailable}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          diamondLogesAvailable: e.target.value,
                        })
                      }
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                    />
                  </div>
                </div>

                <div className='flex gap-4 pt-4'>
                  <button
                    type='submit'
                    disabled={submitting}
                    className='flex-1 bg-white text-black py-3 font-light hover:bg-white/90 transition-colors disabled:opacity-50'
                  >
                    {submitting ? "Tworzenie..." : "Utwórz wydarzenie"}
                  </button>
                  <button
                    type='button'
                    onClick={() => setShowAddForm(false)}
                    className='px-6 py-3 border border-white/20 text-white/60 hover:text-white hover:border-white/40 font-light transition-colors'
                  >
                    Anuluj
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Events List */}
      <div className='space-y-4'>
        {events.map((event) => (
          <Link
            key={event.id}
            href={`/admin/events/${event.id}/tickets`}
            className='block border border-white/10 hover:border-white/30 transition-all duration-300 group'
          >
            <div className='p-6 flex items-center justify-between'>
              <div className='flex-1'>
                <h3 className='text-2xl font-light text-white mb-2 group-hover:text-white/80 transition-colors'>
                  {event.title}
                </h3>
                <div className='flex flex-wrap items-center gap-6 text-sm text-white/60'>
                  <div className='flex items-center gap-2'>
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
                      />
                    </svg>
                    <span>
                      {new Date(event.date).toLocaleDateString("pl-PL")}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
                      />
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
                      />
                    </svg>
                    <span>{event.location}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z'
                      />
                    </svg>
                    <span>{event._count?.tickets || 0} biletów</span>
                  </div>
                </div>
              </div>

              <div className='flex items-center gap-4'>
                <div className='text-right'>
                  <div className='text-2xl font-light text-white'>
                    {event.price} PLN
                  </div>
                  <div className='text-xs text-white/40'>od osoby</div>
                </div>
                <svg
                  className='w-6 h-6 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 5l7 7-7 7'
                  />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {events.length === 0 && (
        <div className='text-center py-20'>
          <p className='text-white/40 font-light'>Brak wydarzeń</p>
        </div>
      )}
    </div>
  );
}

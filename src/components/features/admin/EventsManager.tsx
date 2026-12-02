"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/contexts/ToastContext";

type Event = {
  id: string;
  title: string;
  description: string;
  date: Date | string;
  location: string;
  image: string | null;
  capacity: number;
  price: number;
  status: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  createdAt: Date | string;
  updatedAt: Date | string;
};

export const EventsManager = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "20:00",
    location: "Apollon Parties Club, Warszawa",
    image: "",
    capacity: 200,
    price: 150,
    goldLogesAvailable: 2,
    diamondLogesAvailable: 1,
  });
  const [submitting, setSubmitting] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events");
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!confirm("Czy na pewno chcesz usunąć to wydarzenie?")) {
      return;
    }

    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setEvents(events.filter((e) => e.id !== eventId));
        showToast("✅ Wydarzenie usunięte!", "success");
      } else {
        showToast("❌ Nie udało się usunąć wydarzenia", "error");
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      showToast("❌ Błąd podczas usuwania", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Połącz datę i czas
      const dateTime = new Date(`${formData.date}T${formData.time}:00`);

      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          date: dateTime.toISOString(),
          location: formData.location,
          image: formData.image || null,
          capacity: formData.capacity,
          price: formData.price,
          goldLogesAvailable: formData.goldLogesAvailable,
          diamondLogesAvailable: formData.diamondLogesAvailable,
        }),
      });

      if (res.ok) {
        const newEvent = await res.json();
        setEvents([...events, newEvent]);
        setShowModal(false);
        setFormData({
          title: "",
          description: "",
          date: "",
          time: "20:00",
          location: "Apollon Parties Club, Warszawa",
          image: "",
          capacity: 200,
          price: 150,
          goldLogesAvailable: 2,
          diamondLogesAvailable: 1,
        });
        showToast("✅ Wydarzenie utworzone!", "success");
      } else {
        const error = await res.json();
        showToast(`❌ Błąd: ${error.error}`, "error");
      }
    } catch (error) {
      console.error("Error creating event:", error);
      showToast("❌ Wystąpił błąd podczas tworzenia wydarzenia", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!confirm("Czy na pewno chcesz usunąć to wydarzenie?")) return;

    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEvents(events.filter((e) => e.id !== id));
        showToast("✅ Wydarzenie usunięte!", "success");
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      showToast("❌ Błąd podczas usuwania", "error");
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-white/60'>Ładowanie wydarzeń...</div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-4xl font-bold text-white font-[family-name:var(--font-heading)]'>
            Wydarzenia
          </h1>
          <p className='text-white/60 mt-1'>
            Zarządzaj eventami i kontroluj sprzedaż
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='px-6 py-3 bg-white text-black font-semibold rounded-lg hover:bg-white/90 transition-all flex items-center gap-2'
        >
          <svg
            className='w-5 h-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 4v16m8-8H4'
            />
          </svg>
          Dodaj Wydarzenie
        </button>
      </div>

      {/* Events List */}
      <div className='space-y-4'>
        {events.map((event) => (
          <div
            key={event.id}
            className='bg-white/5 border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors'
          >
            <div className='flex items-start justify-between mb-4'>
              <div className='flex-1'>
                <h3 className='text-2xl font-bold text-white mb-1 font-[family-name:var(--font-heading)]'>
                  {event.title}
                </h3>
                <p className='text-white/60 text-sm mb-3'>
                  {event.description}
                </p>
                <div className='flex flex-wrap gap-4 text-sm text-white/50'>
                  <span className='flex items-center gap-2'>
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
                    {new Date(event.date).toLocaleDateString("pl-PL")}
                  </span>
                  <span className='flex items-center gap-2'>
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
                        d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                      />
                    </svg>
                    {new Date(event.date).toLocaleTimeString("pl-PL", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className='flex items-center gap-2'>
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
                    </svg>
                    {event.location}
                  </span>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  event.status === "UPCOMING"
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    : event.status === "ONGOING"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-white/10 text-white/40 border border-white/10"
                }`}
              >
                {event.status === "UPCOMING"
                  ? "Zaplanowany"
                  : event.status === "ONGOING"
                    ? "Aktywny"
                    : event.status === "COMPLETED"
                      ? "Zakończony"
                      : "Anulowany"}
              </span>
            </div>

            <div className='grid grid-cols-3 gap-4 mb-4 text-sm'>
              <div className='bg-white/5 rounded-lg p-3'>
                <div className='text-white/60 mb-1'>Pojemność</div>
                <div className='text-white font-bold'>
                  {event.capacity} osób
                </div>
              </div>
              <div className='bg-white/5 rounded-lg p-3'>
                <div className='text-white/60 mb-1'>Cena</div>
                <div className='text-white font-bold'>{event.price} PLN</div>
              </div>
              <div className='bg-white/5 rounded-lg p-3'>
                <div className='text-white/60 mb-1'>Utworzono</div>
                <div className='text-white font-bold'>
                  {new Date(event.createdAt).toLocaleDateString("pl-PL")}
                </div>
              </div>
            </div>

            <div className='flex gap-3'>
              <button
                onClick={() => handleDelete(event.id)}
                className='px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium rounded-lg transition-colors text-sm border border-red-500/30'
              >
                Usuń
              </button>
            </div>
          </div>
        ))}

        {events.length === 0 && (
          <div className='text-center py-12 text-white/40'>
            <svg
              className='w-16 h-16 mx-auto mb-4 opacity-20'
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
            <p>Brak wydarzeń. Dodaj pierwsze wydarzenie.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm'>
          <div className='bg-[#0a0a0a] border border-white/10 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
            <div className='sticky top-0 bg-[#0a0a0a] border-b border-white/10 p-6 flex items-center justify-between'>
              <h2 className='text-2xl font-bold text-white font-[family-name:var(--font-heading)]'>
                Nowe Wydarzenie
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className='p-2 hover:bg-white/10 rounded-lg transition-colors'
              >
                <svg
                  className='w-6 h-6 text-white'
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

            <form onSubmit={handleSubmit} className='p-6 space-y-6'>
              <div>
                <label className='block text-sm font-medium text-white/80 mb-2'>
                  Nazwa Wydarzenia *
                </label>
                <input
                  type='text'
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30'
                  placeholder='np. Midnight Elegance'
                />
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-white/80 mb-2'>
                    Data *
                  </label>
                  <input
                    type='date'
                    required
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-white/80 mb-2'>
                    Godzina *
                  </label>
                  <input
                    type='time'
                    required
                    value={formData.time}
                    onChange={(e) =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                    className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  />
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium text-white/80 mb-2'>
                  Lokalizacja *
                </label>
                <input
                  type='text'
                  required
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-white/80 mb-2'>
                  URL Zdjęcia
                </label>
                <input
                  type='url'
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30'
                  placeholder='https://example.com/image.jpg'
                />
                <p className='text-xs text-white/40 mt-1'>
                  Opcjonalne - wklej URL zdjęcia wydarzenia
                </p>
              </div>

              <div>
                <label className='block text-sm font-medium text-white/80 mb-2'>
                  Opis *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30 resize-none'
                  placeholder='Krótki opis wydarzenia...'
                />
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-white/80 mb-2'>
                    Pojemność *
                  </label>
                  <input
                    type='number'
                    required
                    min='1'
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        capacity: parseInt(e.target.value),
                      })
                    }
                    className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-white/80 mb-2'>
                    Cena (PLN) *
                  </label>
                  <input
                    type='number'
                    required
                    min='0'
                    step='0.01'
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: parseFloat(e.target.value),
                      })
                    }
                    className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  />
                </div>
              </div>

              <div className='border border-white/10 rounded-lg p-4'>
                <h3 className='text-lg font-medium text-white mb-4 flex items-center gap-2'>
                  <svg
                    className='w-5 h-5'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z'
                    />
                  </svg>
                  Loże VIP
                </h3>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-white/80 mb-2'>
                      Loże GOLD *
                    </label>
                    <input
                      type='number'
                      required
                      min='0'
                      value={formData.goldLogesAvailable}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          goldLogesAvailable: parseInt(e.target.value),
                        })
                      }
                      className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                      placeholder='0'
                    />
                    <p className='text-xs text-white/40 mt-1'>
                      Liczba dostępnych loży GOLD (7 osób, 1000 PLN)
                    </p>
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-white/80 mb-2'>
                      Loże DIAMOND *
                    </label>
                    <input
                      type='number'
                      required
                      min='0'
                      value={formData.diamondLogesAvailable}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          diamondLogesAvailable: parseInt(e.target.value),
                        })
                      }
                      className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                      placeholder='0'
                    />
                    <p className='text-xs text-white/40 mt-1'>
                      Liczba dostępnych loży DIAMOND (14 osób, 2000 PLN)
                    </p>
                  </div>
                </div>
              </div>

              <div className='flex gap-3 pt-4 border-t border-white/10'>
                <button
                  type='button'
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                  className='flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-colors disabled:opacity-50'
                >
                  Anuluj
                </button>
                <button
                  type='submit'
                  disabled={submitting}
                  className='flex-1 px-6 py-3 bg-white hover:bg-white/90 text-black font-semibold rounded-lg transition-all disabled:opacity-50'
                >
                  {submitting ? "Tworzenie..." : "Utwórz Wydarzenie"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

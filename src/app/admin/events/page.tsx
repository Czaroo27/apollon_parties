"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  capacity: number;
  price: number;
  status: string;
  salesEnabled: boolean;
  goldLogesAvailable: number;
  diamondLogesAvailable: number;
  _count: {
    tickets: number;
  };
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    capacity: "",
    price: "",
    goldLogesAvailable: "",
    diamondLogesAvailable: "",
    imageUrl: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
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

  const openAddForm = () => {
    setEditingEvent(null);
    setFormData({
      title: "",
      description: "",
      date: "",
      location: "",
      capacity: "",
      price: "",
      goldLogesAvailable: "",
      diamondLogesAvailable: "",
      imageUrl: "",
    });
    setImageFile(null);
    setShowForm(true);
  };

  const openEditForm = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().slice(0, 16),
      location: event.location,
      capacity: event.capacity.toString(),
      price: event.price.toString(),
      goldLogesAvailable: event.goldLogesAvailable.toString(),
      diamondLogesAvailable: event.diamondLogesAvailable.toString(),
      imageUrl: (event as any).image || "",
    });
    setImageFile(null);
    setShowForm(true);
  };

  const toggleSales = async (eventId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          salesEnabled: !currentStatus,
        }),
      });

      if (response.ok) {
        await fetchEvents();
      }
    } catch (error) {
      console.error("Error toggling sales:", error);
    }
  };

  const handleImageUpload = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    const data = await response.json();
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      let imageUrl = formData.imageUrl;

      // Upload image file if selected
      if (imageFile) {
        setUploadingImage(true);
        try {
          imageUrl = await handleImageUpload(imageFile);
        } catch (error) {
          console.error("Image upload failed:", error);
          alert("Nie udało się załadować zdjęcia");
          setSubmitting(false);
          setUploadingImage(false);
          return;
        }
        setUploadingImage(false);
      }

      const url = editingEvent
        ? `/api/events/${editingEvent.id}`
        : "/api/events";
      const method = editingEvent ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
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
          image: imageUrl || null,
        }),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingEvent(null);
        setFormData({
          title: "",
          description: "",
          date: "",
          location: "",
          capacity: "",
          price: "",
          goldLogesAvailable: "",
          diamondLogesAvailable: "",
          imageUrl: "",
        });
        setImageFile(null);
        await fetchEvents();
      } else {
        console.error("Failed to save event");
      }
    } catch (error) {
      console.error("Error saving event:", error);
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
            Zarządzaj wydarzeniami i sprzedażą biletów
          </p>
          <button
            onClick={openAddForm}
            className='px-6 py-2 bg-white text-black font-light hover:bg-white/90 transition-colors'
          >
            Dodaj wydarzenie
          </button>
        </div>
      </div>

      {/* Add/Edit Event Form */}
      {showForm && (
        <div className='fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6'>
          <div className='bg-black border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
            <div className='p-8'>
              <div className='flex items-center justify-between mb-8'>
                <h2
                  className='text-3xl font-light text-white'
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {editingEvent ? "Edytuj wydarzenie" : "Nowe wydarzenie"}
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingEvent(null);
                  }}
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

                {/* Image Upload/URL */}
                <div>
                  <label className='block text-white/60 text-sm font-light mb-2'>
                    Zdjęcie wydarzenia
                  </label>
                  <div className='space-y-3'>
                    {/* URL Input */}
                    <div>
                      <input
                        type='text'
                        placeholder='https://przykład.com/zdjecie.jpg'
                        value={formData.imageUrl}
                        onChange={(e) =>
                          setFormData({ ...formData, imageUrl: e.target.value })
                        }
                        disabled={!!imageFile}
                        className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40 disabled:opacity-50'
                      />
                      <p className='text-white/40 text-xs mt-1'>
                        Wklej link do zdjęcia
                      </p>
                    </div>

                    <div className='flex items-center gap-4'>
                      <div className='h-px flex-1 bg-white/10' />
                      <span className='text-white/40 text-xs'>LUB</span>
                      <div className='h-px flex-1 bg-white/10' />
                    </div>

                    {/* File Upload */}
                    <div>
                      <input
                        type='file'
                        accept='image/*'
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setImageFile(file);
                            setFormData({ ...formData, imageUrl: "" });
                          }
                        }}
                        disabled={!!formData.imageUrl}
                        className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40 disabled:opacity-50 file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-white file:text-black file:font-light file:cursor-pointer'
                      />
                      <p className='text-white/40 text-xs mt-1'>
                        Lub wybierz plik z komputera (JPG, PNG, WebP)
                      </p>
                    </div>

                    {/* Preview */}
                    {(formData.imageUrl || imageFile) && (
                      <div className='mt-4'>
                        <p className='text-white/60 text-xs mb-2'>Podgląd:</p>
                        <div className='relative aspect-video w-full max-w-md border border-white/20 overflow-hidden'>
                          {imageFile ? (
                            <img
                              src={URL.createObjectURL(imageFile)}
                              alt='Preview'
                              className='w-full h-full object-cover'
                            />
                          ) : formData.imageUrl ? (
                            <img
                              src={formData.imageUrl}
                              alt='Preview'
                              className='w-full h-full object-cover'
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "";
                                (e.target as HTMLImageElement).alt =
                                  "Nie można załadować zdjęcia";
                              }}
                            />
                          ) : null}
                        </div>
                        <button
                          type='button'
                          onClick={() => {
                            setFormData({ ...formData, imageUrl: "" });
                            setImageFile(null);
                          }}
                          className='text-white/60 hover:text-white text-xs mt-2 transition-colors'
                        >
                          Usuń zdjęcie
                        </button>
                      </div>
                    )}
                  </div>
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
                    disabled={submitting || uploadingImage}
                    className='flex-1 bg-white text-black py-3 font-light hover:bg-white/90 transition-colors disabled:opacity-50'
                  >
                    {uploadingImage
                      ? "Wczytuję zdjęcie..."
                      : submitting
                        ? editingEvent
                          ? "Zapisywanie..."
                          : "Tworzenie..."
                        : editingEvent
                          ? "Zapisz zmiany"
                          : "Utwórz wydarzenie"}
                  </button>
                  <button
                    type='button'
                    onClick={() => {
                      setShowForm(false);
                      setEditingEvent(null);
                    }}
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
          <div
            key={event.id}
            className='border border-white/10 hover:border-white/30 transition-all duration-300'
          >
            <div className='p-6'>
              <div className='flex items-start justify-between mb-4'>
                <div className='flex-1'>
                  <div className='flex items-center gap-4 mb-2'>
                    <h3 className='text-2xl font-light text-white'>
                      {event.title}
                    </h3>
                    <div
                      className={`px-3 py-1 text-xs tracking-wider ${
                        event.salesEnabled
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {event.salesEnabled
                        ? "SPRZEDAŻ AKTYWNA"
                        : "SPRZEDAŻ WYŁĄCZONA"}
                    </div>
                  </div>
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
                    <div className='flex items-center gap-2'>
                      <span>
                        Gold: {event.goldLogesAvailable} | Diamond:{" "}
                        {event.diamondLogesAvailable}
                      </span>
                    </div>
                  </div>
                </div>

                <div className='text-right'>
                  <div className='text-2xl font-light text-white'>
                    {event.price} PLN
                  </div>
                  <div className='text-xs text-white/40'>od osoby</div>
                </div>
              </div>

              <div className='flex gap-3 pt-4 border-t border-white/10'>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    toggleSales(event.id, event.salesEnabled);
                  }}
                  className={`px-4 py-2 text-sm tracking-wider transition-all ${
                    event.salesEnabled
                      ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                  }`}
                >
                  {event.salesEnabled ? "WYŁĄCZ SPRZEDAŻ" : "WŁĄCZ SPRZEDAŻ"}
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    openEditForm(event);
                  }}
                  className='px-4 py-2 text-sm tracking-wider border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-all'
                >
                  EDYTUJ
                </button>
                <Link
                  href={`/admin/events/${event.id}/tickets`}
                  className='px-4 py-2 text-sm tracking-wider bg-white text-black hover:bg-white/90 transition-all'
                >
                  BILETY
                </Link>
              </div>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className='text-center py-20'>
            <p className='text-white/40 font-light'>Brak wydarzeń</p>
          </div>
        )}
      </div>
    </div>
  );
}

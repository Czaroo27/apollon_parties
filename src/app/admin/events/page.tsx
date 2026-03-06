"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image?: string;
  capacity: number;
  price: number;
  status: string;
  salesEnabled: boolean;
  goldLogesAvailable: number;
  diamondLogesAvailable: number;
  isSecret?: boolean;
  revealAt?: string | null;
  _count: { tickets: number };
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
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
    isSecret: false,
    revealAt: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [eventsTab, setEventsTab] = useState<"current" | "archive">("current");

  useEffect(() => {
    fetchEvents();
  }, []);

  // Cleanup image preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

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
      isSecret: false,
      revealAt: "",
    });
    setImageFile(null);
    setImagePreview(null);
    setUploadError(null);
    setShowForm(true);
  };

  const openEditForm = (event: Event) => {
    setEditingEvent(event);
    const imgUrl = event.image || "";
    
    // Format date bez konwersji timezone - użyj UTC methods aby zachować oryginalną datę
    const formatDateForInput = (dateString: string) => {
      const date = new Date(dateString);
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const day = String(date.getUTCDate()).padStart(2, '0');
      const hours = String(date.getUTCHours()).padStart(2, '0');
      const minutes = String(date.getUTCMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };
    
    setFormData({
      title: event.title,
      description: event.description,
      date: formatDateForInput(event.date),
      location: event.location,
      capacity: event.capacity.toString(),
      price: event.price.toString(),
      goldLogesAvailable: event.goldLogesAvailable.toString(),
      diamondLogesAvailable: event.diamondLogesAvailable.toString(),
      imageUrl: imgUrl,
      isSecret: !!event.isSecret,
      revealAt: event.revealAt ? formatDateForInput(event.revealAt) : "",
    });
    setImageFile(null);
    setImagePreview(imgUrl || null);
    setUploadError(null);
    setShowForm(true);
  };

  const toggleSales = async (eventId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salesEnabled: !currentStatus }),
      });
      if (response.ok) {
        await fetchEvents();
      }
    } catch (error) {
      console.error("Error toggling sales:", error);
    }
  };

  const deleteEvent = async (eventId: string) => {
    setDeleting(true);
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setDeleteConfirm(null);
        await fetchEvents();
      } else {
        const data = await response.json();
        alert(data.error || "Nie udało się usunąć wydarzenia");
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      alert("Błąd podczas usuwania wydarzenia");
    } finally {
      setDeleting(false);
    }
  };

  const handleImageFileChange = (file: File) => {
    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Plik jest za duży (max 10MB)");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setUploadError("Plik musi być obrazem (JPG, PNG, WebP)");
      return;
    }
    setUploadError(null);
    setImageFile(file);
    setFormData((prev) => ({ ...prev, imageUrl: "" }));
    // Create preview
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(URL.createObjectURL(file));
  };

  const handleImageUpload = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: fd,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Upload failed (${response.status})`);
    }

    const data = await response.json();
    return data.url;
  };

  const clearImage = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setFormData((prev) => ({ ...prev, imageUrl: "" }));
    setImageFile(null);
    setImagePreview(null);
    setUploadError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      let imageUrl = formData.imageUrl;

      if (imageFile) {
        setUploadingImage(true);
        try {
          imageUrl = await handleImageUpload(imageFile);
        } catch (error: any) {
          console.error("Image upload failed:", error);
          setUploadError(error.message || "Nie udało się załadować zdjęcia");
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          date: formData.date + ":00.000Z", // Dodaj sekundy i Z (UTC) do formatu datetime-local
          location: formData.location,
          capacity: parseInt(formData.capacity),
          price: parseFloat(formData.price),
          goldLogesAvailable: parseInt(formData.goldLogesAvailable) || 0,
          diamondLogesAvailable: parseInt(formData.diamondLogesAvailable) || 0,
          image: imageUrl || null,
          isSecret: formData.isSecret,
          revealAt: formData.isSecret && formData.revealAt ? formData.revealAt + ":00.000Z" : null,
        }),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingEvent(null);
        clearImage();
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
          isSecret: false,
          revealAt: "",
        });
        await fetchEvents();
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.error || "Nie udało się zapisać wydarzenia");
      }
    } catch (error) {
      console.error("Error saving event:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const currentEvents = events.filter((e) => new Date(e.date) >= startOfToday);
  const archiveEvents = events.filter((e) => new Date(e.date) < startOfToday);
  const displayedEvents = eventsTab === "current" ? currentEvents : archiveEvents;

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
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div className='flex items-center gap-4'>
            <p className='text-white/60 font-light'>
              Zarządzaj wydarzeniami i sprzedażą biletów
            </p>
            <div className='flex border border-white/20'>
              <button
                type='button'
                onClick={() => setEventsTab("current")}
                className={`px-4 py-2 text-sm font-light transition-colors ${
                  eventsTab === "current"
                    ? "bg-white text-black"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                Aktualne ({currentEvents.length})
              </button>
              <button
                type='button'
                onClick={() => setEventsTab("archive")}
                className={`px-4 py-2 text-sm font-light transition-colors ${
                  eventsTab === "archive"
                    ? "bg-white text-black"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                Archiwum ({archiveEvents.length})
              </button>
            </div>
          </div>
          <button
            onClick={openAddForm}
            className='px-6 py-2 bg-white text-black font-light hover:bg-white/90 transition-colors'
          >
            Dodaj wydarzenie
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className='fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6'>
          <div className='bg-black border border-red-500/30 max-w-md w-full p-8'>
            <h3
              className='text-2xl font-light text-white mb-4'
              style={{ fontFamily: "Georgia, serif" }}
            >
              Usuń wydarzenie
            </h3>
            <p className='text-white/60 font-light mb-2'>
              Czy na pewno chcesz usunąć to wydarzenie?
            </p>
            <p className='text-red-400 text-sm mb-6'>
              UWAGA: Zostaną usunięte również wszystkie bilety, rezerwacje lóż i
              powiązane dane. Tej operacji nie można cofnąć.
            </p>
            <div className='flex gap-3'>
              <button
                onClick={() => deleteEvent(deleteConfirm)}
                disabled={deleting}
                className='flex-1 bg-red-600 text-white py-3 font-light hover:bg-red-700 transition-colors disabled:opacity-50'
              >
                {deleting ? "Usuwanie..." : "Tak, usuń wydarzenie"}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className='px-6 py-3 border border-white/20 text-white/60 hover:text-white hover:border-white/40 font-light transition-colors'
              >
                Anuluj
              </button>
            </div>
          </div>
        </div>
      )}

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
                    clearImage();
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
                    {/* File Upload - Primary */}
                    <div>
                      <label className='block w-full cursor-pointer'>
                        <div className='w-full bg-black border border-dashed border-white/30 hover:border-white/50 text-white/60 hover:text-white px-4 py-6 font-light text-center transition-colors'>
                          <svg
                            className='w-8 h-8 mx-auto mb-2 opacity-60'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                          >
                            <path
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={1.5}
                              d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                            />
                          </svg>
                          {imageFile
                            ? imageFile.name
                            : "Kliknij aby wybrać zdjęcie (JPG, PNG, WebP, max 10MB)"}
                        </div>
                        <input
                          type='file'
                          accept='image/jpeg,image/png,image/webp,image/gif'
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageFileChange(file);
                          }}
                          className='hidden'
                        />
                      </label>
                    </div>

                    <div className='flex items-center gap-4'>
                      <div className='h-px flex-1 bg-white/10' />
                      <span className='text-white/40 text-xs'>LUB WKLEJ URL</span>
                      <div className='h-px flex-1 bg-white/10' />
                    </div>

                    {/* URL Input */}
                    <input
                      type='text'
                      placeholder='https://example.com/photo.jpg'
                      value={formData.imageUrl}
                      onChange={(e) => {
                        setFormData({ ...formData, imageUrl: e.target.value });
                        setImageFile(null);
                        setImagePreview(e.target.value || null);
                        setUploadError(null);
                      }}
                      disabled={!!imageFile}
                      className='w-full bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40 disabled:opacity-50 text-sm'
                    />

                    {/* Upload Error */}
                    {uploadError && (
                      <div className='text-red-400 text-sm bg-red-500/10 border border-red-500/20 px-4 py-2'>
                        {uploadError}
                      </div>
                    )}

                    {/* Preview */}
                    {imagePreview && (
                      <div className='mt-2'>
                        <div className='relative aspect-video w-full max-w-md border border-white/20 overflow-hidden bg-white/5'>
                          <img
                            src={imagePreview}
                            alt='Podgląd'
                            className='w-full h-full object-cover'
                            onError={() => setUploadError("Nie można załadować podglądu zdjęcia")}
                          />
                        </div>
                        <button
                          type='button'
                          onClick={clearImage}
                          className='text-red-400 hover:text-red-300 text-xs mt-2 transition-colors'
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

                <div className='space-y-4 border-t border-white/10 pt-4'>
                  <label className='flex items-center gap-3 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={formData.isSecret}
                      onChange={(e) =>
                        setFormData({ ...formData, isSecret: e.target.checked })
                      }
                      className='w-4 h-4 accent-white'
                    />
                    <span className='text-white/80 text-sm font-light'>
                      Wydarzenie jako odkrycie (ukryte do daty odsłony)
                    </span>
                  </label>
                  {formData.isSecret && (
                    <div>
                      <label className='block text-white/60 text-sm font-light mb-2'>
                        Data odsłony
                      </label>
                      <input
                        type='datetime-local'
                        value={formData.revealAt}
                        onChange={(e) =>
                          setFormData({ ...formData, revealAt: e.target.value })
                        }
                        className='w-full max-w-xs bg-black border border-white/20 text-white px-4 py-3 font-light focus:outline-none focus:border-white/40'
                      />
                    </div>
                  )}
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
                      clearImage();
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
        {displayedEvents.map((event) => (
          <div
            key={event.id}
            className='border border-white/10 hover:border-white/30 transition-all duration-300'
          >
            <div className='p-6'>
              <div className='flex items-start justify-between mb-4'>
                <div className='flex-1'>
                  <div className='flex items-center gap-4 mb-2'>
                    {event.image && (
                      <div className='w-16 h-16 flex-shrink-0 border border-white/10 overflow-hidden'>
                        <img
                          src={event.image}
                          alt={event.title}
                          className='w-full h-full object-cover'
                        />
                      </div>
                    )}
                    <div>
                      <div className='flex items-center gap-3'>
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
                      <span>{event._count?.tickets || 0} / {event.capacity} biletów</span>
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

              <div className='flex flex-wrap gap-3 pt-4 border-t border-white/10'>
                {eventsTab === "current" && (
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
                )}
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
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setDeleteConfirm(event.id);
                  }}
                  className='px-4 py-2 text-sm tracking-wider bg-red-600/20 text-red-400 hover:bg-red-600/30 hover:text-red-300 transition-all ml-auto'
                >
                  USUŃ WYDARZENIE
                </button>
              </div>
            </div>
          </div>
        ))}
        {displayedEvents.length === 0 && (
          <div className='text-center py-20'>
            <p className='text-white/40 font-light'>
              {eventsTab === "archive"
                ? "Brak wydarzeń w archiwum"
                : "Brak wydarzeń"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

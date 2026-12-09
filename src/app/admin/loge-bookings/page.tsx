"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface LogeBooking {
  id: string;
  logeType: string;
  alcoholType?: string;
  alcoholPrice?: number;
  bottleQuantity?: number;
  alcoholList?: string;
  totalAlcoholPrice?: number;
  securityIncluded?: boolean;
  securityPrice?: number;
  totalPrice: number;
  status: string;
  qrCode: string;
  attendees: string;
  comment: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
  };
  event: {
    id: string;
    title: string;
    date: string;
    location: string;
    image: string | null;
  };
}

export default function AdminLogeBookingsPage() {
  const [bookings, setBookings] = useState<LogeBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<LogeBooking | null>(
    null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/admin/loge-bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const parseAttendees = (attendeesJson: string) => {
    try {
      return JSON.parse(attendeesJson);
    } catch {
      return [];
    }
  };

  const parseAlcoholList = (alcoholListJson?: string) => {
    if (!alcoholListJson) return [];
    try {
      return JSON.parse(alcoholListJson);
    } catch {
      return [];
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.qrCode.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (booking: LogeBooking, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (
      !confirm(
        `Usunąć rezerwację loży ${booking.logeType} dla ${booking.user.name || booking.user.email}? Zostanie usunięta całkowicie.`,
      )
    )
      return;
    setDeleting(booking.id);
    try {
      const res = await fetch(`/api/admin/loge-bookings/${booking.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== booking.id));
        setSelectedBooking(null);
      } else {
        const err = await res.json();
        alert(err.error || "Błąd podczas usuwania");
      }
    } catch (err) {
      alert("Błąd podczas usuwania");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-[60vh]'>
        <div className='inline-block w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin' />
      </div>
    );
  }

  return (
    <div className='space-y-8'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div>
          <h1 className='text-3xl font-light tracking-[0.2em] mb-2'>
            REZERWACJE LÓŻ
          </h1>
          <p className='text-white/50 text-sm'>
            Zarządzaj wszystkimi rezerwacjami VIP
          </p>
        </div>
        <div className='flex items-center gap-4'>
          <Link
            href='/admin/loge-bookings/add'
            className='px-4 py-3 border border-white/20 text-white hover:bg-white/10 transition-all text-sm tracking-wider'
          >
            + DODAJ LOŻĘ (GOTÓWKA)
          </Link>
          <div className='text-right'>
            <div className='text-3xl font-light'>{bookings.length}</div>
            <div className='text-white/50 text-xs tracking-wider'>
              WSZYSTKICH
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className='flex flex-col sm:flex-row gap-4'>
        <div className='flex-1'>
          <input
            type='text'
            placeholder='Szukaj po nazwie, emailu, wydarzeniu, QR...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
          />
        </div>
        <div className='flex gap-2'>
          {["ALL", "ACTIVE", "USED", "CANCELLED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-3 text-xs tracking-wider transition-all ${
                statusFilter === status
                  ? "bg-white text-black"
                  : "bg-transparent border border-white/20 text-white/60 hover:border-white/40"
              }`}
            >
              {status === "ALL" ? "WSZYSTKIE" : status}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Grid */}
      <div className='grid gap-4'>
        {filteredBookings.map((booking) => {
          const attendees = parseAttendees(booking.attendees);
          return (
            <div
              key={booking.id}
              onClick={() => setSelectedBooking(booking)}
              className='border border-white/10 hover:border-white/30 transition-all cursor-pointer p-6 bg-black/50'
            >
              <div className='grid md:grid-cols-4 gap-6'>
                {/* Event Info */}
                <div className='space-y-2'>
                  <div className='text-xs text-white/40 tracking-wider'>
                    WYDARZENIE
                  </div>
                  <div className='font-light'>{booking.event.title}</div>
                  <div className='text-sm text-white/50'>
                    {new Date(booking.event.date).toLocaleDateString("pl-PL", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                  <div className='text-xs text-white/40'>
                    {booking.event.location}
                  </div>
                </div>

                {/* User Info */}
                <div className='space-y-2'>
                  <div className='text-xs text-white/40 tracking-wider'>
                    ZAMAWIAJĄCY
                  </div>
                  <div className='font-light'>{booking.user.name}</div>
                  <div className='text-sm text-white/50'>
                    {booking.user.email}
                  </div>
                  {booking.user.phone && (
                    <div className='text-sm text-white/50'>
                      {booking.user.phone}
                    </div>
                  )}
                </div>

                {/* Loge Info */}
                <div className='space-y-2'>
                  <div className='text-xs text-white/40 tracking-wider'>
                    LOŻA
                  </div>
                  <div className='font-light text-lg'>
                    {booking.logeType} LOGE
                  </div>
                  <div className='text-sm text-white/50'>
                    {attendees.length} osób
                  </div>
                  <div className='text-sm text-white/50'>
                    {booking.alcoholType}
                  </div>
                  {booking.comment && (
                    <div className='text-xs text-white/40 italic'>
                      Komentarz: {booking.comment.substring(0, 50)}
                      {booking.comment.length > 50 ? "..." : ""}
                    </div>
                  )}
                </div>

                {/* Price & Status */}
                <div className='space-y-2 text-right flex flex-col items-end'>
                  <div className='text-xs text-white/40 tracking-wider'>
                    STATUS
                  </div>
                  <div
                    className={`inline-block px-3 py-1 text-xs tracking-wider ${
                      booking.status === "ACTIVE"
                        ? "bg-green-500/20 text-green-400"
                        : booking.status === "USED"
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {booking.status}
                  </div>
                  <div className='text-2xl font-light mt-2'>
                    {Number(booking.totalPrice).toFixed(0)} PLN
                  </div>
                  <div className='text-xs text-white/40'>
                    {new Date(booking.createdAt).toLocaleDateString("pl-PL")}
                  </div>
                  <button
                    onClick={(e) => handleDelete(booking, e)}
                    disabled={deleting === booking.id}
                    className='mt-2 px-3 py-1.5 text-xs border border-red-500/50 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50'
                  >
                    {deleting === booking.id ? "..." : "Usuń"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredBookings.length === 0 && (
          <div className='text-center py-20 text-white/40'>
            Brak rezerwacji spełniających kryteria
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedBooking && (
        <div
          className='fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4'
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className='bg-black border border-white/20 max-w-3xl w-full max-h-[90vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='sticky top-0 bg-black border-b border-white/10 p-6 flex items-center justify-between'>
              <h2 className='text-2xl font-light tracking-wider'>
                SZCZEGÓŁY REZERWACJI
              </h2>
              <button
                onClick={() => setSelectedBooking(null)}
                className='text-white/60 hover:text-white text-2xl'
              >
                ×
              </button>
            </div>

            <div className='p-6 space-y-8'>
              {/* Event */}
              <div className='space-y-3'>
                <div className='text-xs text-white/40 tracking-wider'>
                  WYDARZENIE
                </div>
                <div className='text-xl font-light'>
                  {selectedBooking.event.title}
                </div>
                <div className='text-white/60'>
                  {new Date(selectedBooking.event.date).toLocaleDateString(
                    "pl-PL",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  )}
                </div>
                <div className='text-white/40'>
                  {selectedBooking.event.location}
                </div>
              </div>

              {/* User */}
              <div className='space-y-3 pt-6 border-t border-white/10'>
                <div className='text-xs text-white/40 tracking-wider'>
                  ZAMAWIAJĄCY
                </div>
                <div className='text-lg font-light'>
                  {selectedBooking.user.name}
                </div>
                <div className='text-white/60'>
                  {selectedBooking.user.email}
                </div>
                {selectedBooking.user.phone && (
                  <div className='text-white/60'>
                    {selectedBooking.user.phone}
                  </div>
                )}
              </div>

              {/* Loge Details */}
              <div className='space-y-3 pt-6 border-t border-white/10'>
                <div className='text-xs text-white/40 tracking-wider'>LOŻA</div>
                <div className='text-2xl font-light'>
                  {selectedBooking.logeType} LOGE
                </div>
                <div className='space-y-4 text-sm'>
                  <div>
                    <div className='text-white/40 mb-1'>Cena loży</div>
                    <div className='text-white/80'>
                      {selectedBooking.logeType === "GOLD" ? "1000" : "2000"}{" "}
                      PLN
                    </div>
                  </div>
                  <div>
                    <div className='text-white/40 mb-2'>Alkohole</div>
                    {parseAlcoholList(selectedBooking.alcoholList).length >
                    0 ? (
                      <div className='space-y-1'>
                        {parseAlcoholList(selectedBooking.alcoholList).map(
                          (item: any, idx: number) => (
                            <div key={idx} className='text-white/80'>
                              {item.quantity}x {item.name} ={" "}
                              {(item.price * item.quantity).toFixed(0)} PLN
                            </div>
                          ),
                        )}
                        <div className='text-white font-semibold mt-2 pt-2 border-t border-white/10'>
                          Razem:{" "}
                          {Number(
                            selectedBooking.totalAlcoholPrice || 0,
                          ).toFixed(0)}{" "}
                          PLN
                        </div>
                      </div>
                    ) : selectedBooking.alcoholType ? (
                      <div className='text-white/80'>
                        {selectedBooking.bottleQuantity || 1}x{" "}
                        {selectedBooking.alcoholType} ={" "}
                        {Number(
                          selectedBooking.totalAlcoholPrice ||
                            selectedBooking.alcoholPrice ||
                            0,
                        ).toFixed(0)}{" "}
                        PLN
                      </div>
                    ) : (
                      <div className='text-white/80'>Bez alkoholu</div>
                    )}
                  </div>
                  {selectedBooking.securityIncluded && (
                    <>
                      <div>
                        <div className='text-white/40 mb-1'>
                          Ochrona VIP 24/7
                        </div>
                        <div className='text-amber-400 font-semibold'>
                          ✓ TAK (
                          {Number(selectedBooking.securityPrice || 800).toFixed(
                            0,
                          )}{" "}
                          PLN)
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Attendees */}
              <div className='space-y-3 pt-6 border-t border-white/10'>
                <div className='text-xs text-white/40 tracking-wider'>
                  UCZESTNICY ({parseAttendees(selectedBooking.attendees).length}
                  )
                </div>
                <div className='space-y-2'>
                  {parseAttendees(selectedBooking.attendees).map(
                    (
                      attendee: { firstName: string; lastName: string },
                      index: number,
                    ) => (
                      <div
                        key={index}
                        className='flex items-center gap-3 p-3 border border-white/10'
                      >
                        <div className='text-white/40 text-xs w-20'>
                          {index === 0 ? "WŁAŚCICIEL" : `OSOBA ${index + 1}`}
                        </div>
                        <div className='text-white/80'>
                          {attendee.firstName} {attendee.lastName}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Comment */}
              {selectedBooking.comment && (
                <div className='space-y-3 pt-6 border-t border-white/10'>
                  <div className='text-xs text-white/40 tracking-wider'>
                    KOMENTARZ
                  </div>
                  <div className='text-white/80 p-4 border border-white/10 bg-white/5'>
                    {selectedBooking.comment}
                  </div>
                </div>
              )}

              {/* QR Code & Status */}
              <div className='space-y-4 pt-6 border-t border-white/10'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <div className='text-xs text-white/40 tracking-wider mb-2'>
                      KOD QR
                    </div>
                    <div className='font-mono text-sm text-white/80 break-all p-3 border border-white/10 bg-white/5'>
                      {selectedBooking.qrCode}
                    </div>
                  </div>
                  <div>
                    <div className='text-xs text-white/40 tracking-wider mb-2'>
                      STATUS
                    </div>
                    <div
                      className={`inline-block px-4 py-2 text-sm tracking-wider ${
                        selectedBooking.status === "ACTIVE"
                          ? "bg-green-500/20 text-green-400"
                          : selectedBooking.status === "USED"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {selectedBooking.status}
                    </div>
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className='pt-6 border-t border-white/10'>
                <div className='flex justify-between items-center'>
                  <div className='text-xl font-light tracking-wider'>
                    ŁĄCZNA CENA
                  </div>
                  <div className='text-4xl font-light'>
                    {Number(selectedBooking.totalPrice).toFixed(0)} PLN
                  </div>
                </div>
              </div>

              {/* Created At */}
              <div className='text-center text-xs text-white/40 pt-4 border-t border-white/10'>
                Rezerwacja utworzona:{" "}
                {new Date(selectedBooking.createdAt).toLocaleString("pl-PL")}
              </div>

              {/* Delete */}
              <div className='pt-6 border-t border-white/10'>
                <button
                  onClick={() => handleDelete(selectedBooking)}
                  disabled={deleting === selectedBooking.id}
                  className='w-full py-3 border border-red-500/50 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50 text-sm tracking-wider'
                >
                  {deleting === selectedBooking.id
                    ? "Usuwanie..."
                    : "Usuń rezerwację (jakby jej nie było)"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

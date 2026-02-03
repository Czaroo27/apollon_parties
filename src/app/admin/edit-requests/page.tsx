"use client";

import { useState, useEffect } from "react";

type EditRequest = {
  id: string;
  ticketId: string;
  userId: string;
  oldFirstName: string | null;
  oldLastName: string | null;
  newFirstName: string;
  newLastName: string;
  reason: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  ticket: {
    id: string;
    qrCode: string;
    event: {
      title: string;
      date: string;
    };
    user: {
      name: string | null;
      email: string;
    };
  };
};

export default function EditRequestsPage() {
  const [requests, setRequests] = useState<EditRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("PENDING");
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    try {
      const url =
        filter === "ALL"
          ? "/api/admin/edit-requests"
          : `/api/admin/edit-requests?status=${filter}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (
    requestId: string,
    action: "approve" | "reject",
  ) => {
    setProcessing(requestId);
    try {
      const res = await fetch(`/api/admin/edit-requests/${requestId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (res.ok) {
        await fetchRequests();
      } else {
        const error = await res.json();
        alert(`Błąd: ${error.error}`);
      }
    } catch (error) {
      console.error("Error processing request:", error);
      alert("Wystąpił błąd podczas przetwarzania żądania");
    } finally {
      setProcessing(null);
    }
  };

  const pendingCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <div className='min-h-screen bg-black text-white p-6 md:p-8'>
      <div className='max-w-7xl mx-auto space-y-8'>
        {/* Header */}
        <div>
          <h1 className='text-3xl md:text-4xl font-light tracking-wide mb-2'>
            ŻĄDANIA EDYCJI BILETÓW
          </h1>
          <p className='text-white/40 text-sm'>
            {pendingCount} oczekujących na zatwierdzenie
          </p>
        </div>

        {/* Filtry */}
        <div className='flex gap-2 border-b border-white/10 pb-4'>
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 text-xs tracking-[0.2em] transition-colors ${
                filter === f
                  ? "text-white border-b-2 border-white"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              {f === "ALL"
                ? "WSZYSTKIE"
                : f === "PENDING"
                  ? "OCZEKUJĄCE"
                  : f === "APPROVED"
                    ? "ZAAKCEPTOWANE"
                    : "ODRZUCONE"}
            </button>
          ))}
        </div>

        {/* Lista żądań */}
        <div className='space-y-4'>
          {loading ? (
            <div className='text-center py-12 text-white/40'>Ładowanie...</div>
          ) : requests.length === 0 ? (
            <div className='text-center py-12 text-white/40'>
              Brak żądań edycji
            </div>
          ) : (
            requests.map((request) => {
              const eventDate = new Date(request.ticket.event.date);
              const requestDate = new Date(request.createdAt);

              return (
                <div
                  key={request.id}
                  className='border border-white/10 p-6 hover:border-white/20 transition-all'
                >
                  <div className='grid md:grid-cols-[1fr,auto] gap-6'>
                    {/* Info */}
                    <div className='space-y-4'>
                      {/* Event */}
                      <div>
                        <div className='text-white/30 text-xs tracking-[0.2em] mb-2'>
                          WYDARZENIE
                        </div>
                        <div className='text-lg font-light'>
                          {request.ticket.event.title}
                        </div>
                        <div className='text-white/40 text-sm'>
                          {eventDate.toLocaleDateString("pl-PL", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>

                      {/* User */}
                      <div>
                        <div className='text-white/30 text-xs tracking-[0.2em] mb-2'>
                          UŻYTKOWNIK
                        </div>
                        <div className='text-sm'>
                          {request.ticket.user.name ||
                            request.ticket.user.email}
                        </div>
                      </div>

                      {/* Changes */}
                      <div className='grid md:grid-cols-2 gap-4 pt-4 border-t border-white/10'>
                        <div>
                          <div className='text-white/30 text-xs tracking-[0.2em] mb-2'>
                            STARE DANE
                          </div>
                          <div className='text-white/60'>
                            {request.oldFirstName || "—"}{" "}
                            {request.oldLastName || "—"}
                          </div>
                        </div>
                        <div>
                          <div className='text-white/30 text-xs tracking-[0.2em] mb-2'>
                            NOWE DANE
                          </div>
                          <div className='text-white font-medium'>
                            {request.newFirstName} {request.newLastName}
                          </div>
                        </div>
                      </div>

                      {/* Reason */}
                      {request.reason && (
                        <div>
                          <div className='text-white/30 text-xs tracking-[0.2em] mb-2'>
                            POWÓD
                          </div>
                          <div className='text-white/60 text-sm'>
                            {request.reason}
                          </div>
                        </div>
                      )}

                      {/* Date & Status */}
                      <div className='flex items-center gap-4 text-xs text-white/40'>
                        <div>
                          {requestDate.toLocaleDateString("pl-PL", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <div
                          className={`px-2 py-1 ${
                            request.status === "PENDING"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : request.status === "APPROVED"
                                ? "bg-green-500/20 text-green-400"
                                : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {request.status === "PENDING"
                            ? "OCZEKUJE"
                            : request.status === "APPROVED"
                              ? "ZAAKCEPTOWANE"
                              : "ODRZUCONE"}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    {request.status === "PENDING" && (
                      <div className='flex flex-col gap-3'>
                        <button
                          onClick={() => handleAction(request.id, "approve")}
                          disabled={processing === request.id}
                          className='px-6 py-3 bg-white text-black hover:bg-white/90 transition-all disabled:opacity-50 text-xs tracking-[0.2em] whitespace-nowrap'
                        >
                          {processing === request.id
                            ? "PRZETWARZANIE..."
                            : "ZATWIERDŹ"}
                        </button>
                        <button
                          onClick={() => handleAction(request.id, "reject")}
                          disabled={processing === request.id}
                          className='px-6 py-3 border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all disabled:opacity-50 text-xs tracking-[0.2em] whitespace-nowrap'
                        >
                          ODRZUĆ
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

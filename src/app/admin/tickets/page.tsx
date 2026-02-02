"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface TicketWithDetails {
  id: string;
  qrCode: string;
  status: "ACTIVE" | "USED" | "CANCELLED";
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  event: {
    id: string;
    title: string;
    date: string;
    location: string;
    price: number;
  };
}

interface TicketsData {
  tickets: TicketWithDetails[];
  stats: {
    totalTickets: number;
    activeTickets: number;
    usedTickets: number;
    cancelledTickets: number;
    totalRevenue: number;
  };
}

export default function AdminTicketsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<TicketsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "USED" | "CANCELLED">(
    "ALL",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/tickets");
      if (response.ok) {
        const data = await response.json();
        setData(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to fetch tickets:", {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateTicketStatus = async (ticketId: string, newStatus: string) => {
    try {
      setUpdatingTicketId(ticketId);
      const response = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        await fetchTickets();
      } else {
        console.error("Failed to update ticket");
      }
    } catch (error) {
      console.error("Error updating ticket:", error);
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const deleteTicket = async (ticketId: string) => {
    if (!confirm("Czy na pewno chcesz usunąć ten bilet?")) {
      return;
    }

    try {
      setUpdatingTicketId(ticketId);
      const response = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchTickets();
      } else {
        console.error("Failed to delete ticket");
      }
    } catch (error) {
      console.error("Error deleting ticket:", error);
    } finally {
      setUpdatingTicketId(null);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-lg'>Ładowanie...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-lg'>Nie udało się załadować biletów</div>
      </div>
    );
  }

  const filteredTickets = data.tickets.filter((ticket) => {
    const matchesFilter = filter === "ALL" || ticket.status === filter;
    const matchesSearch =
      searchQuery === "" ||
      ticket.event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.user.name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-500/20 text-green-300 border-green-500/30";
      case "USED":
        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "CANCELLED":
        return "bg-red-500/20 text-red-300 border-red-500/30";
      default:
        return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "Aktywny";
      case "USED":
        return "Wykorzystany";
      case "CANCELLED":
        return "Anulowany";
      default:
        return status;
    }
  };

  return (
    <div className='container mx-auto px-4 py-8'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Zarządzanie Biletami</h1>
        <p className='text-gray-400'>
          Przeglądaj wszystkie bilety, zarządzaj statusami i zwrotami
        </p>
      </div>

      {/* Statystyki */}
      <div className='grid grid-cols-1 md:grid-cols-5 gap-4 mb-8'>
        <div className='bg-black/40 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6'>
          <div className='text-sm text-gray-400 mb-1'>Wszystkie bilety</div>
          <div className='text-3xl font-bold text-purple-400'>
            {data.stats.totalTickets}
          </div>
        </div>
        <div className='bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-xl p-6'>
          <div className='text-sm text-gray-400 mb-1'>Aktywne</div>
          <div className='text-3xl font-bold text-green-400'>
            {data.stats.activeTickets}
          </div>
        </div>
        <div className='bg-black/40 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6'>
          <div className='text-sm text-gray-400 mb-1'>Wykorzystane</div>
          <div className='text-3xl font-bold text-blue-400'>
            {data.stats.usedTickets}
          </div>
        </div>
        <div className='bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl p-6'>
          <div className='text-sm text-gray-400 mb-1'>Anulowane</div>
          <div className='text-3xl font-bold text-red-400'>
            {data.stats.cancelledTickets}
          </div>
        </div>
        <div className='bg-black/40 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6'>
          <div className='text-sm text-gray-400 mb-1'>Przychód</div>
          <div className='text-3xl font-bold text-purple-400'>
            {Number(data.stats.totalRevenue).toFixed(2)} zł
          </div>
        </div>
      </div>

      {/* Filtry i wyszukiwanie */}
      <div className='bg-black/40 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6 mb-6'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1'>
            <input
              type='text'
              placeholder='Szukaj po nazwie wydarzenia, emailu lub imieniu...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='w-full px-4 py-2 bg-black/40 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500'
            />
          </div>
          <div className='flex gap-2'>
            <button
              onClick={() => setFilter("ALL")}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === "ALL"
                  ? "bg-purple-600 text-white"
                  : "bg-black/40 text-gray-400 hover:bg-black/60"
              }`}
            >
              Wszystkie
            </button>
            <button
              onClick={() => setFilter("ACTIVE")}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === "ACTIVE"
                  ? "bg-green-600 text-white"
                  : "bg-black/40 text-gray-400 hover:bg-black/60"
              }`}
            >
              Aktywne
            </button>
            <button
              onClick={() => setFilter("USED")}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === "USED"
                  ? "bg-blue-600 text-white"
                  : "bg-black/40 text-gray-400 hover:bg-black/60"
              }`}
            >
              Wykorzystane
            </button>
            <button
              onClick={() => setFilter("CANCELLED")}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === "CANCELLED"
                  ? "bg-red-600 text-white"
                  : "bg-black/40 text-gray-400 hover:bg-black/60"
              }`}
            >
              Anulowane
            </button>
          </div>
        </div>
      </div>

      {/* Lista biletów */}
      <div className='bg-black/40 backdrop-blur-sm border border-purple-500/20 rounded-xl overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead>
              <tr className='bg-purple-500/10 border-b border-purple-500/20'>
                <th className='px-6 py-4 text-left text-sm font-semibold text-gray-300'>
                  Wydarzenie
                </th>
                <th className='px-6 py-4 text-left text-sm font-semibold text-gray-300'>
                  Kupujący
                </th>
                <th className='px-6 py-4 text-left text-sm font-semibold text-gray-300'>
                  Data zakupu
                </th>
                <th className='px-6 py-4 text-left text-sm font-semibold text-gray-300'>
                  Cena
                </th>
                <th className='px-6 py-4 text-left text-sm font-semibold text-gray-300'>
                  Status
                </th>
                <th className='px-6 py-4 text-left text-sm font-semibold text-gray-300'>
                  Akcje
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className='border-b border-purple-500/10 hover:bg-purple-500/5 transition-colors'
                >
                  <td className='px-6 py-4'>
                    <div className='font-medium text-white'>
                      {ticket.event.title}
                    </div>
                    <div className='text-sm text-gray-400'>
                      {new Date(ticket.event.date).toLocaleDateString("pl-PL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                    <div className='text-sm text-gray-500'>
                      {ticket.event.location}
                    </div>
                  </td>
                  <td className='px-6 py-4'>
                    <div className='text-white'>
                      {ticket.user.name || "Brak imienia"}
                    </div>
                    <div className='text-sm text-gray-400'>
                      {ticket.user.email}
                    </div>
                  </td>
                  <td className='px-6 py-4 text-gray-300'>
                    {new Date(ticket.createdAt).toLocaleDateString("pl-PL", {
                      day: "numeric",
                      month: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className='px-6 py-4'>
                    <span className='font-semibold text-purple-400'>
                      {Number(ticket.event.price).toFixed(2)} zł
                    </span>
                  </td>
                  <td className='px-6 py-4'>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(
                        ticket.status,
                      )}`}
                    >
                      {getStatusLabel(ticket.status)}
                    </span>
                  </td>
                  <td className='px-6 py-4'>
                    <div className='flex gap-2'>
                      {ticket.status === "ACTIVE" && (
                        <>
                          <button
                            onClick={() =>
                              updateTicketStatus(ticket.id, "USED")
                            }
                            disabled={updatingTicketId === ticket.id}
                            className='px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50'
                          >
                            Wykorzystaj
                          </button>
                          <button
                            onClick={() =>
                              updateTicketStatus(ticket.id, "CANCELLED")
                            }
                            disabled={updatingTicketId === ticket.id}
                            className='px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50'
                          >
                            Anuluj
                          </button>
                        </>
                      )}
                      {ticket.status === "USED" && (
                        <button
                          onClick={() =>
                            updateTicketStatus(ticket.id, "ACTIVE")
                          }
                          disabled={updatingTicketId === ticket.id}
                          className='px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50'
                        >
                          Przywróć
                        </button>
                      )}
                      {ticket.status === "CANCELLED" && (
                        <button
                          onClick={() =>
                            updateTicketStatus(ticket.id, "ACTIVE")
                          }
                          disabled={updatingTicketId === ticket.id}
                          className='px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50'
                        >
                          Przywróć
                        </button>
                      )}
                      <button
                        onClick={() => deleteTicket(ticket.id)}
                        disabled={updatingTicketId === ticket.id}
                        className='px-3 py-1 text-xs bg-gray-700 hover:bg-gray-800 text-white rounded-lg transition-colors disabled:opacity-50'
                      >
                        Usuń
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredTickets.length === 0 && (
          <div className='text-center py-12 text-gray-400'>
            Brak biletów do wyświetlenia
          </div>
        )}
      </div>
    </div>
  );
}

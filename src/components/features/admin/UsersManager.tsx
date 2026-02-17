"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";

interface User {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: "USER" | "VIP" | "ADMIN" | "BOUNCER";
  isVerified: boolean;
  isBlocked: boolean;
  createdAt: string;
  _count: {
    tickets: number;
    logeBookings: number;
  };
}

interface Event {
  id: string;
  title: string;
  date: string;
}

export const UsersManager = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState<string>("");
  const [ticketData, setTicketData] = useState({ 
    eventId: "", 
    quantity: 1,
    attendeeFirstName: "",
    attendeeLastName: "",
    isFree: true
  });
  const [logeData, setLogeData] = useState({
    eventId: "",
    logeType: "GOLD" as "GOLD" | "DIAMOND",
    attendees: [] as Array<{ firstName: string; lastName: string }>,
  });
  const [editData, setEditData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    fetchUsers();
    fetchEvents();
  }, [searchTerm, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (roleFilter !== "all") params.append("role", roleFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);

      const response = await fetch(`/api/admin/users?${params}`);
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch("/api/events");
      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  const performAction = async (action: string, userId: string, data?: any) => {
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, userId, data }),
      });

      if (response.ok) {
        fetchUsers();
        setShowModal(false);
        setSelectedUser(null);
        showToast("Akcja wykonana pomyślnie", "success");
      } else {
        const error = await response.json();
        showToast(error.error || "Wystąpił błąd", "error");
      }
    } catch (error) {
      console.error("Error performing action:", error);
      showToast("Wystąpił błąd", "error");
    }
  };

  const openModal = (user: User, action: string) => {
    setSelectedUser(user);
    setModalAction(action);
    setShowModal(true);

    if (action === "edit") {
      setEditData({
        name: user.name || "",
        email: user.email,
        phone: user.phone || "",
      });
    }
    
    if (action === "giveFreeTicket") {
      const nameParts = (user.name || "").split(" ");
      setTicketData({
        eventId: "",
        quantity: 1,
        attendeeFirstName: nameParts[0] || "",
        attendeeLastName: nameParts.slice(1).join(" ") || "",
        isFree: true
      });
    }
    
    if (action === "giveFreeLoge") {
      const nameParts = (user.name || "").split(" ");
      setLogeData({
        eventId: "",
        logeType: "GOLD",
        attendees: [{ firstName: nameParts[0] || "", lastName: nameParts.slice(1).join(" ") || "" }],
      });
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-20'>
        <div className='text-white/60'>Ładowanie użytkowników...</div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header & Filters */}
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <h2 className='text-2xl font-bold text-white'>
            Zarządzanie Użytkownikami
          </h2>
          <div className='text-white/60'>
            Znaleziono:{" "}
            <span className='text-white font-semibold'>{users.length}</span>{" "}
            użytkowników
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {/* Search */}
          <input
            type='text'
            placeholder='Szukaj po nazwie, emailu lub telefonie...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-white/30'
          />

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className='px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
          >
            <option value='all'>Wszystkie role</option>
            <option value='USER'>USER</option>
            <option value='VIP'>VIP</option>
            <option value='ADMIN'>ADMIN</option>
            <option value='BOUNCER'>BOUNCER (Bramkarz)</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
          >
            <option value='all'>Wszystkie statusy</option>
            <option value='active'>Aktywni</option>
            <option value='blocked'>Zablokowani</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b border-white/10'>
              <th className='text-left py-4 px-4 text-white/60 font-medium'>
                Użytkownik
              </th>
              <th className='text-left py-4 px-4 text-white/60 font-medium'>
                Kontakt
              </th>
              <th className='text-left py-4 px-4 text-white/60 font-medium'>
                Rola
              </th>
              <th className='text-left py-4 px-4 text-white/60 font-medium'>
                Status
              </th>
              <th className='text-left py-4 px-4 text-white/60 font-medium'>
                Bilety
              </th>
              <th className='text-left py-4 px-4 text-white/60 font-medium'>
                Data utworzenia
              </th>
              <th className='text-right py-4 px-4 text-white/60 font-medium'>
                Akcje
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className='border-b border-white/5 hover:bg-white/5 transition-colors'
              >
                <td className='py-4 px-4'>
                  <div>
                    <div className='text-white font-medium'>
                      {user.name || "Brak imienia"}
                    </div>
                    <div className='text-white/40 text-sm'>
                      {user.id.slice(0, 8)}
                    </div>
                  </div>
                </td>
                <td className='py-4 px-4'>
                  <div className='text-white/80 text-sm'>{user.email}</div>
                  <div className='text-white/40 text-xs'>
                    {user.phone || "Brak telefonu"}
                  </div>
                </td>
                <td className='py-4 px-4'>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      user.role === "ADMIN"
                        ? "bg-red-500/20 text-red-300"
                        : user.role === "VIP"
                          ? "bg-yellow-500/20 text-yellow-300"
                          : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className='py-4 px-4'>
                  <div className='flex flex-col gap-1'>
                    {user.isBlocked ? (
                      <span className='px-2 py-1 bg-red-500/20 text-red-300 rounded text-xs'>
                        Zablokowany
                      </span>
                    ) : (
                      <span className='px-2 py-1 bg-green-500/20 text-green-300 rounded text-xs'>
                        Aktywny
                      </span>
                    )}
                    {!user.isVerified && (
                      <span className='px-2 py-1 bg-orange-500/20 text-orange-300 rounded text-xs'>
                        Niezweryfikowany
                      </span>
                    )}
                  </div>
                </td>
                <td className='py-4 px-4'>
                  <div className='text-white/80'>
                    {user._count.tickets} biletów
                    {user._count.logeBookings > 0 && (
                      <div className='text-white/40 text-xs'>
                        {user._count.logeBookings} lóż
                      </div>
                    )}
                  </div>
                </td>
                <td className='py-4 px-4'>
                  <div className='text-white/60 text-sm'>
                    {new Date(user.createdAt).toLocaleDateString("pl-PL")}
                  </div>
                </td>
                <td className='py-4 px-4'>
                  <div className='flex items-center justify-end gap-2'>
                    {/* Edit User */}
                    <button
                      onClick={() => openModal(user, "edit")}
                      className='p-2 hover:bg-purple-500/20 text-purple-400 rounded transition-colors'
                      title='Edytuj dane użytkownika'
                    >
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
                        />
                      </svg>
                    </button>

                    {/* Give Free Ticket */}
                    <button
                      onClick={() => openModal(user, "giveFreeTicket")}
                      className='p-2 hover:bg-green-500/20 text-green-400 rounded transition-colors'
                      title='Daj darmowy bilet'
                    >
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7'
                        />
                      </svg>
                    </button>

                    {/* Give Free Loge */}
                    <button
                      onClick={() => openModal(user, "giveFreeLoge")}
                      className='p-2 hover:bg-yellow-500/20 text-yellow-400 rounded transition-colors'
                      title='Daj lożę VIP'
                    >
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
                        />
                      </svg>
                    </button>

                    {/* Login As User */}
                    <button
                      onClick={async () => {
                        if (confirm(`Zalogować się jako ${user.name || user.email}?`)) {
                          try {
                            const res = await fetch('/api/admin/impersonate', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ userId: user.id })
                            });
                            if (res.ok) {
                              window.location.href = '/dashboard';
                            } else {
                              showToast('Nie udało się zalogować jako użytkownik', 'error');
                            }
                          } catch (error) {
                            showToast('Błąd podczas logowania', 'error');
                          }
                        }
                      }}
                      className='p-2 hover:bg-cyan-500/20 text-cyan-400 rounded transition-colors'
                      title='Zaloguj się jako'
                    >
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                        />
                      </svg>
                    </button>

                    {/* Change Role */}
                    <button
                      onClick={() => openModal(user, "changeRole")}
                      className='p-2 hover:bg-blue-500/20 text-blue-400 rounded transition-colors'
                      title='Zmień rolę'
                    >
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z'
                        />
                      </svg>
                    </button>

                    {/* Block/Unblock */}
                    {user.isBlocked ? (
                      <button
                        onClick={() => performAction("unblock", user.id)}
                        className='p-2 hover:bg-green-500/20 text-green-400 rounded transition-colors'
                        title='Odblokuj'
                      >
                        <svg
                          className='w-5 h-5'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z'
                          />
                        </svg>
                      </button>
                    ) : (
                      <button
                        onClick={() => openModal(user, "block")}
                        className='p-2 hover:bg-red-500/20 text-red-400 rounded transition-colors'
                        title='Zablokuj'
                      >
                        <svg
                          className='w-5 h-5'
                          fill='none'
                          viewBox='0 0 24 24'
                          stroke='currentColor'
                        >
                          <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                          />
                        </svg>
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => openModal(user, "delete")}
                      className='p-2 hover:bg-red-500/20 text-red-400 rounded transition-colors'
                      title='Usuń użytkownika'
                    >
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        viewBox='0 0 24 24'
                        stroke='currentColor'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                        />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className='text-center py-12 text-white/40'>
            Nie znaleziono użytkowników
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && selectedUser && (
        <div className='fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
          <div className='bg-black border border-white/20 rounded-lg max-w-md w-full p-6 space-y-4'>
            <h3 className='text-xl font-bold text-white'>
              {modalAction === "giveFreeTicket" && "Przyznaj darmowy bilet"}
              {modalAction === "giveFreeLoge" && "Przyznaj darmową lożę VIP"}
              {modalAction === "changeRole" && "Zmień rolę użytkownika"}
              {modalAction === "edit" && "Edytuj dane użytkownika"}
              {modalAction === "block" && "Zablokuj użytkownika"}
              {modalAction === "delete" && "Usuń użytkownika"}
            </h3>

            <div className='text-white/60'>
              Użytkownik:{" "}
              <span className='text-white font-semibold'>
                {selectedUser.name}
              </span>
              <br />
              Email: <span className='text-white'>{selectedUser.email}</span>
            </div>

            {modalAction === "giveFreeTicket" && (
              <div className='space-y-4'>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Wybierz wydarzenie
                  </label>
                  <select
                    value={ticketData.eventId}
                    onChange={(e) =>
                      setTicketData({ ...ticketData, eventId: e.target.value })
                    }
                    className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  >
                    <option value=''>-- Wybierz wydarzenie --</option>
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title} -{" "}
                        {new Date(event.date).toLocaleDateString("pl-PL")}
                      </option>
                    ))}
                  </select>
                </div>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-white/80 mb-2'>Imię uczestnika</label>
                    <input
                      type='text'
                      value={ticketData.attendeeFirstName}
                      onChange={(e) =>
                        setTicketData({ ...ticketData, attendeeFirstName: e.target.value })
                      }
                      className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                      placeholder='Imię'
                    />
                  </div>
                  <div>
                    <label className='block text-white/80 mb-2'>Nazwisko uczestnika</label>
                    <input
                      type='text'
                      value={ticketData.attendeeLastName}
                      onChange={(e) =>
                        setTicketData({ ...ticketData, attendeeLastName: e.target.value })
                      }
                      className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                      placeholder='Nazwisko'
                    />
                  </div>
                </div>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Liczba biletów
                  </label>
                  <input
                    type='number'
                    min='1'
                    max='10'
                    value={ticketData.quantity}
                    onChange={(e) =>
                      setTicketData({
                        ...ticketData,
                        quantity: parseInt(e.target.value),
                      })
                    }
                    className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  />
                </div>
                <label className='flex items-center gap-3 cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={ticketData.isFree}
                    onChange={(e) =>
                      setTicketData({ ...ticketData, isFree: e.target.checked })
                    }
                    className='w-4 h-4 accent-green-500'
                  />
                  <span className='text-white/80 text-sm'>
                    Bilet darmowy (nie wlicza się do statystyk wydanych PLN)
                  </span>
                </label>
              </div>
            )}

            {modalAction === "giveFreeLoge" && (
              <div className='space-y-4'>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Wybierz wydarzenie
                  </label>
                  <select
                    value={logeData.eventId}
                    onChange={(e) =>
                      setLogeData({ ...logeData, eventId: e.target.value })
                    }
                    className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/30'
                  >
                    <option value=''>Wybierz wydarzenie</option>
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title} - {new Date(event.date).toLocaleDateString("pl-PL")}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Typ loży
                  </label>
                  <div className='grid grid-cols-2 gap-3'>
                    <button
                      onClick={() => setLogeData({ ...logeData, logeType: "GOLD" })}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                        logeData.logeType === "GOLD"
                          ? "bg-yellow-500 text-black"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      GOLD (700 PLN)
                    </button>
                    <button
                      onClick={() => setLogeData({ ...logeData, logeType: "DIAMOND" })}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                        logeData.logeType === "DIAMOND"
                          ? "bg-cyan-500 text-black"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      DIAMOND (1400 PLN)
                    </button>
                  </div>
                </div>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Liczba osób ({logeData.logeType === "GOLD" ? "max 7" : "max 14"})
                  </label>
                  <div className='flex items-center gap-2 mb-3'>
                    <button
                      onClick={() => {
                        if (logeData.attendees.length > 1) {
                          setLogeData({ ...logeData, attendees: logeData.attendees.slice(0, -1) });
                        }
                      }}
                      disabled={logeData.attendees.length <= 1}
                      className='px-4 py-2 bg-white/10 text-white rounded hover:bg-white/20 disabled:opacity-30'
                    >
                      -
                    </button>
                    <span className='text-white text-lg font-semibold flex-1 text-center'>
                      {logeData.attendees.length} osób
                    </span>
                    <button
                      onClick={() => {
                        const maxCapacity = logeData.logeType === "GOLD" ? 7 : 14;
                        if (logeData.attendees.length < maxCapacity) {
                          setLogeData({ ...logeData, attendees: [...logeData.attendees, { firstName: "", lastName: "" }] });
                        }
                      }}
                      disabled={logeData.attendees.length >= (logeData.logeType === "GOLD" ? 7 : 14)}
                      className='px-4 py-2 bg-white/10 text-white rounded hover:bg-white/20 disabled:opacity-30'
                    >
                      +
                    </button>
                  </div>
                  <div className='space-y-2 max-h-60 overflow-y-auto'>
                    {logeData.attendees.map((attendee, idx) => (
                      <div key={idx} className='grid grid-cols-2 gap-2'>
                        <input
                          type='text'
                          placeholder={`Imię osoby ${idx + 1}`}
                          value={attendee.firstName}
                          onChange={(e) => {
                            const newAttendees = [...logeData.attendees];
                            newAttendees[idx].firstName = e.target.value;
                            setLogeData({ ...logeData, attendees: newAttendees });
                          }}
                          className='px-3 py-2 bg-white/5 border border-white/10 rounded text-white text-sm placeholder:text-white/30'
                        />
                        <input
                          type='text'
                          placeholder={`Nazwisko osoby ${idx + 1}`}
                          value={attendee.lastName}
                          onChange={(e) => {
                            const newAttendees = [...logeData.attendees];
                            newAttendees[idx].lastName = e.target.value;
                            setLogeData({ ...logeData, attendees: newAttendees });
                          }}
                          className='px-3 py-2 bg-white/5 border border-white/10 rounded text-white text-sm placeholder:text-white/30'
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {modalAction === "changeRole" && (
              <div className='space-y-2'>
                <label className='block text-white/80 mb-2'>
                  Wybierz nową rolę
                </label>
                <div className='space-y-2'>
                  {["USER", "VIP", "ADMIN", "BOUNCER"].map((role) => (
                    <button
                      key={role}
                      onClick={() =>
                        performAction("changeRole", selectedUser.id, { role })
                      }
                      className={`w-full px-4 py-2 rounded-lg font-semibold transition-colors ${
                        selectedUser.role === role
                          ? "bg-white text-black"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {role === "BOUNCER" ? "BOUNCER (Bramkarz - tylko skaner)" : role}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {modalAction === "edit" && (
              <div className='space-y-4'>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Imię i nazwisko
                  </label>
                  <input
                    type='text'
                    value={editData.name}
                    onChange={(e) =>
                      setEditData({ ...editData, name: e.target.value })
                    }
                    className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30'
                    placeholder='Wpisz imię i nazwisko'
                  />
                </div>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Adres email
                  </label>
                  <input
                    type='email'
                    value={editData.email}
                    onChange={(e) =>
                      setEditData({ ...editData, email: e.target.value })
                    }
                    className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30'
                    placeholder='Wpisz adres email'
                  />
                </div>
                <div>
                  <label className='block text-white/80 mb-2'>
                    Numer telefonu
                  </label>
                  <input
                    type='tel'
                    value={editData.phone}
                    onChange={(e) =>
                      setEditData({ ...editData, phone: e.target.value })
                    }
                    className='w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:border-white/30'
                    placeholder='Wpisz numer telefonu'
                  />
                </div>
              </div>
            )}

            {modalAction === "block" && (
              <div className='text-red-400'>
                Czy na pewno chcesz zablokować tego użytkownika? Nie będzie mógł
                się zalogować.
              </div>
            )}

            {modalAction === "delete" && (
              <div className='text-red-400'>
                <strong>UWAGA:</strong> Usunięcie użytkownika jest
                nieodwracalne! Wszystkie jego bilety, rezerwacje i dane zostaną
                usunięte.
              </div>
            )}

            <div className='flex gap-3 pt-4'>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedUser(null);
                  setEditData({ name: "", email: "", phone: "" });
                }}
                className='flex-1 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors'
              >
                Anuluj
              </button>
              {modalAction === "giveFreeTicket" && (
                <button
                  onClick={() =>
                    performAction("giveFreeTicket", selectedUser.id, ticketData)
                  }
                  disabled={!ticketData.eventId}
                  className='flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  Przyznaj
                </button>
              )}
              {modalAction === "giveFreeLoge" && (
                <button
                  onClick={() =>
                    performAction("giveFreeLoge", selectedUser.id, logeData)
                  }
                  disabled={!logeData.eventId || logeData.attendees.some(a => !a.firstName.trim() || !a.lastName.trim())}
                  className='flex-1 px-4 py-2 bg-yellow-500 text-black rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  Przyznaj lożę
                </button>
              )}
              {modalAction === "edit" && (
                <button
                  onClick={() =>
                    performAction("edit", selectedUser.id, editData)
                  }
                  className='flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors'
                >
                  Zapisz zmiany
                </button>
              )}
              {modalAction === "block" && (
                <button
                  onClick={() => performAction("block", selectedUser.id)}
                  className='flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors'
                >
                  Zablokuj
                </button>
              )}
              {modalAction === "delete" && (
                <button
                  onClick={() => performAction("delete", selectedUser.id)}
                  className='flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors'
                >
                  Usuń
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

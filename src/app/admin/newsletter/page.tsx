"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";

interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

interface Event {
  id: string;
  title: string;
  date: string;
}

export default function AdminNewsletterPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  const [recipientType, setRecipientType] = useState<"ALL" | "SPECIFIC" | "VIP" | "ADMIN" | "EXCLUDE_EVENT">("ALL");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUsers();
    fetchEvents();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events");
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      showToast("Wypełnij tytuł i treść wiadomości", "error");
      return;
    }

    if (recipientType === "SPECIFIC" && !selectedUserId) {
      showToast("Wybierz użytkownika", "error");
      return;
    }

    if (recipientType === "EXCLUDE_EVENT" && !selectedEventId) {
      showToast("Wybierz wydarzenie", "error");
      return;
    }

    let recipientCount = 0;
    if (recipientType === "ALL") {
      recipientCount = users.length;
    } else if (recipientType === "SPECIFIC") {
      recipientCount = 1;
    } else if (recipientType === "VIP") {
      recipientCount = users.filter(u => u.role === "VIP").length;
    } else if (recipientType === "ADMIN") {
      recipientCount = users.filter(u => u.role === "ADMIN").length;
    } else if (recipientType === "EXCLUDE_EVENT") {
      recipientCount = users.length; // Przybliżona wartość, dokładna policzona na backendzie
    }

    if (!confirm(`Czy na pewno wysłać wiadomość do ~${recipientCount} osób?`)) {
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/admin/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientType,
          userId: selectedUserId || undefined,
          eventId: selectedEventId || undefined,
          subject,
          message,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(`Wysłano ${data.sent} wiadomości`, "success");
        setSubject("");
        setMessage("");
        setSelectedUserId("");
      } else {
        const error = await res.json();
        showToast(error.error || "Błąd podczas wysyłania", "error");
      }
    } catch (error) {
      console.error("Error sending newsletter:", error);
      showToast("Błąd podczas wysyłania newslettera", "error");
    } finally {
      setSending(false);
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
          Newsletter
        </h1>
        <p className='text-white/60 font-light'>
          Wyślij wiadomość email do użytkowników
        </p>
      </div>

      <div className='max-w-4xl space-y-6'>
        {/* Recipient Type */}
        <div>
          <label className='block text-white/80 mb-3 text-sm tracking-wider'>
            ODBIORCY
          </label>
          <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
            {[
              { value: "ALL", label: "Wszyscy", count: users.length },
              { value: "VIP", label: "Tylko VIP", count: users.filter(u => u.role === "VIP").length },
              { value: "ADMIN", label: "Tylko Admini", count: users.filter(u => u.role === "ADMIN").length },
              { value: "EXCLUDE_EVENT", label: "Wszyscy oprócz wydarzenia", count: null },
              { value: "SPECIFIC", label: "Konkretny użytkownik", count: 1 },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setRecipientType(option.value as any)}
                className={`p-4 border transition-all text-left ${
                  recipientType === option.value
                    ? "bg-white text-black border-white"
                    : "bg-transparent text-white border-white/10 hover:border-white/30"
                }`}
              >
                <div className='font-light tracking-wide text-sm mb-1'>
                  {option.label}
                </div>
                {option.count !== null && option.value !== "SPECIFIC" && (
                  <div className='text-xs opacity-60'>
                    {option.count} osób
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Specific User Selector */}
        {recipientType === "SPECIFIC" && (
          <div>
            <label className='block text-white/80 mb-3 text-sm tracking-wider'>
              WYBIERZ UŻYTKOWNIKA
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
            >
              <option value=''>-- Wybierz użytkownika --</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || user.email} ({user.email}) - {user.role}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Event Exclusion Selector */}
        {recipientType === "EXCLUDE_EVENT" && (
          <div>
            <label className='block text-white/80 mb-3 text-sm tracking-wider'>
              WYBIERZ WYDARZENIE (DO WYKLUCZENIA)
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
            >
              <option value=''>-- Wybierz wydarzenie --</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title} - {new Date(event.date).toLocaleDateString("pl-PL")}
                </option>
              ))}
            </select>
            <p className='text-xs text-white/40 mt-2'>
              Newsletter zostanie wysłany do wszystkich, którzy NIE kupili biletu na to wydarzenie
            </p>
          </div>
        )}

        {/* Subject */}
        <div>
          <label className='block text-white/80 mb-3 text-sm tracking-wider'>
            TEMAT WIADOMOŚCI
          </label>
          <input
            type='text'
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder='Np. Nowe wydarzenie - Apollon Parties'
            className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
          />
        </div>

        {/* Message */}
        <div>
          <label className='block text-white/80 mb-3 text-sm tracking-wider'>
            TREŚĆ WIADOMOŚCI
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder='Treść wiadomości email (obsługuje HTML)...'
            rows={12}
            className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 resize-none font-mono text-sm'
          />
          <p className='text-xs text-white/40 mt-2'>
            Możesz użyć HTML: {'<p>, <br>, <strong>, <a href="">, <ul>, <li>'}
          </p>
        </div>

        {/* Preview */}
        {message && (
          <div className='border border-white/10 p-6'>
            <div className='text-white/40 text-xs tracking-wider mb-4'>
              PODGLĄD
            </div>
            <div className='bg-white text-black p-6 rounded'>
              <div className='text-xl font-semibold mb-4'>{subject || "(Brak tytułu)"}</div>
              <div 
                className='prose prose-sm max-w-none'
                dangerouslySetInnerHTML={{ __html: message }}
              />
            </div>
          </div>
        )}

        {/* Send Button */}
        <div className='pt-6 border-t border-white/10'>
          <button
            onClick={handleSend}
            disabled={sending || !subject.trim() || !message.trim()}
            className='w-full md:w-auto px-8 py-4 bg-white text-black hover:bg-white/90 transition-all tracking-[0.2em] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {sending ? "WYSYŁANIE..." : "WYŚLIJ NEWSLETTER"}
          </button>
        </div>
      </div>
    </div>
  );
}

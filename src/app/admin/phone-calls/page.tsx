"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";

interface User {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  lastCallAt: string | null;
}

export default function AdminPhoneCallsPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "called">("pending");
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/phone-calls");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      } else {
        showToast("Błąd podczas ładowania listy", "error");
      }
    } catch (error) {
      console.error("Error fetching phone calls:", error);
      showToast("Błąd podczas ładowania", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (user: User) => {
    if (!user.phone?.trim()) return;
    setToggling(user.id);
    try {
      const called = !user.lastCallAt;
      const res = await fetch(`/api/admin/phone-calls/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ called }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id
              ? { ...u, lastCallAt: called ? new Date().toISOString() : null }
              : u
          )
        );
        showToast(called ? "Oznaczono jako zadzwoniono" : "Odznaczono", "success");
      } else {
        showToast("Błąd podczas aktualizacji", "error");
      }
    } catch (error) {
      showToast("Błąd podczas aktualizacji", "error");
    } finally {
      setToggling(null);
    }
  };

  const filtered =
    filter === "all"
      ? users
      : filter === "called"
        ? users.filter((u) => u.lastCallAt)
        : users.filter((u) => !u.lastCallAt);

  const pendingCount = users.filter((u) => !u.lastCallAt).length;
  const calledCount = users.filter((u) => u.lastCallAt).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-white/60">Ładowanie...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1
          className="text-4xl md:text-5xl font-light text-white mb-2"
          style={{ fontFamily: "Georgia, serif" }}
        >
          Dzwonienie
        </h1>
        <p className="text-white/60 font-light">
          Osoby z numerem telefonu – odhacz po zadzwonieniu
        </p>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div
          className={`px-6 py-3 border cursor-pointer transition-colors ${
            filter === "pending"
              ? "bg-white/10 border-white/30 text-white"
              : "border-white/10 text-white/60 hover:border-white/20"
          }`}
          onClick={() => setFilter("pending")}
        >
          <span className="text-2xl font-light">{pendingCount}</span>
          <span className="ml-2 text-sm tracking-wider">Do zadzwonienia</span>
        </div>
        <div
          className={`px-6 py-3 border cursor-pointer transition-colors ${
            filter === "called"
              ? "bg-white/10 border-white/30 text-white"
              : "border-white/10 text-white/60 hover:border-white/20"
          }`}
          onClick={() => setFilter("called")}
        >
          <span className="text-2xl font-light">{calledCount}</span>
          <span className="ml-2 text-sm tracking-wider">Zadzwoniono</span>
        </div>
        <div
          className={`px-6 py-3 border cursor-pointer transition-colors ${
            filter === "all"
              ? "bg-white/10 border-white/30 text-white"
              : "border-white/10 text-white/60 hover:border-white/20"
          }`}
          onClick={() => setFilter("all")}
        >
          <span className="text-2xl font-light">{users.length}</span>
          <span className="ml-2 text-sm tracking-wider">Wszystkie</span>
        </div>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="border border-white/10 p-12 text-center text-white/50">
            {filter === "pending"
              ? "Brak osób do zadzwonienia"
              : filter === "called"
                ? "Brak osób z odznaczonym dzwonieniem"
                : "Brak użytkowników z numerem telefonu"}
          </div>
        ) : (
          filtered.map((user) => (
            <div
              key={user.id}
              className="border border-white/10 flex flex-col sm:flex-row sm:items-center gap-4 p-4 hover:border-white/20 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="text-white font-light truncate">
                  {user.name || user.email}
                </div>
                <div className="text-white/50 text-sm truncate">{user.email}</div>
                <a
                  href={`tel:${user.phone}`}
                  className="text-white/80 text-sm mt-1 inline-block hover:text-white transition-colors"
                >
                  {user.phone}
                </a>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0">
                {user.lastCallAt && (
                  <span className="text-xs text-white/40">
                    {new Date(user.lastCallAt).toLocaleDateString("pl-PL")}
                  </span>
                )}
                <button
                  onClick={() => handleToggle(user)}
                  disabled={toggling === user.id}
                  className={`
                    flex items-center gap-2 px-4 py-2 text-sm tracking-wider
                    border transition-colors disabled:opacity-50
                    ${
                      user.lastCallAt
                        ? "border-green-500/50 text-green-400 bg-green-500/10 hover:bg-green-500/20"
                        : "border-white/20 text-white/80 hover:bg-white/10"
                    }
                  `}
                >
                  {toggling === user.id ? (
                    "..."
                  ) : user.lastCallAt ? (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Odznacz
                    </>
                  ) : (
                    "Zaznacz – zadzwoniłem"
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

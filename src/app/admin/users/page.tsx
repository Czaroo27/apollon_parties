"use client";

import { useEffect, useState } from "react";

interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  _count: {
    tickets: number;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "ADMIN" | "USER">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: "USER" | "ADMIN") => {
    try {
      setUpdatingUserId(userId);
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        await fetchUsers();
      } else {
        console.error("Failed to update user role");
      }
    } catch (error) {
      console.error("Error updating user role:", error);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesFilter = filter === "ALL" || user.role === filter;
    const matchesSearch =
      searchQuery === "" ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.name?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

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
          Użytkownicy
        </h1>
        <p className='text-white/60 font-light'>
          Zarządzaj użytkownikami systemu
        </p>
      </div>

      {/* Filters and Search */}
      <div className='mb-6 flex flex-col md:flex-row gap-4'>
        <div className='flex gap-2'>
          <button
            onClick={() => setFilter("ALL")}
            className={`px-4 py-2 text-sm tracking-wider transition-all duration-300 ${
              filter === "ALL"
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            WSZYSTKIE
          </button>
          <button
            onClick={() => setFilter("USER")}
            className={`px-4 py-2 text-sm tracking-wider transition-all duration-300 ${
              filter === "USER"
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            UŻYTKOWNICY
          </button>
          <button
            onClick={() => setFilter("ADMIN")}
            className={`px-4 py-2 text-sm tracking-wider transition-all duration-300 ${
              filter === "ADMIN"
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            ADMINI
          </button>
        </div>

        <input
          type='text'
          placeholder='Szukaj po email lub nazwie...'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className='flex-1 bg-white/5 border border-white/10 text-white px-4 py-2 focus:outline-none focus:border-white/30 transition-colors'
        />
      </div>

      {/* Stats */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-8'>
        <div className='border border-white/10 p-4'>
          <div className='text-white/40 text-xs tracking-wider mb-1'>
            WSZYSCY
          </div>
          <div className='text-2xl text-white font-light'>{users.length}</div>
        </div>
        <div className='border border-white/10 p-4'>
          <div className='text-white/40 text-xs tracking-wider mb-1'>
            UŻYTKOWNICY
          </div>
          <div className='text-2xl text-white font-light'>
            {users.filter((u) => u.role === "USER").length}
          </div>
        </div>
        <div className='border border-white/10 p-4'>
          <div className='text-white/40 text-xs tracking-wider mb-1'>
            ADMINI
          </div>
          <div className='text-2xl text-white font-light'>
            {users.filter((u) => u.role === "ADMIN").length}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className='border border-white/10 overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead>
              <tr className='bg-white/5'>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  EMAIL
                </th>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  NAZWA
                </th>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  ROLA
                </th>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  ZWERYFIKOWANY
                </th>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  BILETY
                </th>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  DATA REJ.
                </th>
                <th className='text-left text-xs tracking-wider text-white/60 font-light px-4 py-3'>
                  AKCJE
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className='border-t border-white/10 hover:bg-white/5 transition-colors'
                >
                  <td className='px-4 py-3 text-white/80 text-sm'>
                    {user.email}
                  </td>
                  <td className='px-4 py-3 text-white/80 text-sm'>
                    {user.name || "-"}
                  </td>
                  <td className='px-4 py-3'>
                    <span
                      className={`inline-block px-2 py-1 text-xs tracking-wider ${
                        user.role === "ADMIN"
                          ? "bg-white/20 text-white"
                          : "bg-white/10 text-white/60"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className='px-4 py-3'>
                    <span
                      className={`inline-block px-2 py-1 text-xs ${
                        user.emailVerified
                          ? "text-green-400"
                          : "text-red-400/60"
                      }`}
                    >
                      {user.emailVerified ? "TAK" : "NIE"}
                    </span>
                  </td>
                  <td className='px-4 py-3 text-white/80 text-sm'>
                    {user._count.tickets}
                  </td>
                  <td className='px-4 py-3 text-white/60 text-sm'>
                    {new Date(user.createdAt).toLocaleDateString("pl-PL")}
                  </td>
                  <td className='px-4 py-3'>
                    <select
                      value={user.role}
                      onChange={(e) =>
                        updateUserRole(
                          user.id,
                          e.target.value as "USER" | "ADMIN",
                        )
                      }
                      disabled={updatingUserId === user.id}
                      className='bg-white/10 border border-white/20 text-white text-xs px-2 py-1 focus:outline-none focus:border-white/40 disabled:opacity-50'
                    >
                      <option value='USER' className='bg-black'>
                        USER
                      </option>
                      <option value='ADMIN' className='bg-black'>
                        ADMIN
                      </option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className='text-center py-12 text-white/40'>
            Nie znaleziono użytkowników
          </div>
        )}
      </div>
    </div>
  );
}

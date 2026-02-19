"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface AlcoholSale {
  id: string;
  alcoholName: string;
  price: number;
  quantity: number;
  totalValue: number;
  createdAt: string;
  source: "MANUAL" | "LOGE";
  user: {
    name: string | null;
    email: string;
  };
  event?: {
    title: string;
  };
}

const alcoholOptions = [
  { name: "Belvedere", price: 500 },
  { name: "Belvedere 1.75L", price: 1400 },
  { name: "Belvedere Chrome", price: 900 },
  { name: "Tequila Olmeca", price: 490 },
  { name: "Whisky Jack Daniels", price: 440 },
  { name: "Moet Brut 0.75L", price: 600 },
  { name: "Moet Ice 0.75L", price: 700 },
  { name: "Dom Perignon Green Led", price: 2200 },
];

export default function AlcoholSalesPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [sales, setSales] = useState<AlcoholSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    userId: "",
    alcoholName: "Belvedere",
    price: 500,
    quantity: 1,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, salesRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/alcohol-sales"),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users);
      }

      if (salesRes.ok) {
        const salesData = await salesRes.json();
        setSales(salesData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAlcoholChange = (alcoholName: string) => {
    const alcohol = alcoholOptions.find((a) => a.name === alcoholName);
    if (alcohol) {
      setFormData({
        ...formData,
        alcoholName: alcohol.name,
        price: alcohol.price,
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.userId) {
      showToast("Wybierz użytkownika", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/alcohol-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        showToast("Sprzedaż alkoholu dodana", "success");
        setShowModal(false);
        setFormData({
          userId: "",
          alcoholName: "Belvedere",
          price: 500,
          quantity: 1,
        });
        fetchData();
      } else {
        const error = await res.json();
        showToast(error.error || "Błąd", "error");
      }
    } catch (error) {
      showToast("Błąd podczas dodawania", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Czy na pewno usunąć ten wpis?")) return;

    try {
      const res = await fetch(`/api/admin/alcohol-sales/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showToast("Wpis usunięty", "success");
        fetchData();
      }
    } catch (error) {
      showToast("Błąd podczas usuwania", "error");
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
      <div className='mb-8 flex items-center justify-between'>
        <div>
          <h1
            className='text-4xl md:text-5xl font-light text-white mb-2'
            style={{ fontFamily: "Georgia, serif" }}
          >
            Sprzedaż Alkoholu
          </h1>
          <p className='text-white/60 font-light'>
            Dodaj sprzedaż alkoholu do statystyk użytkownika
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='px-6 py-3 bg-white text-black hover:bg-white/90 transition-colors tracking-wider text-sm'
        >
          + DODAJ SPRZEDAŻ
        </button>
      </div>

      {/* Sales List */}
      <div className='space-y-2'>
        {sales.map((sale) => (
          <div
            key={sale.id}
            className='border border-white/10 p-6 hover:border-white/20 transition-colors'
          >
            <div className='flex items-center justify-between'>
              <div className='flex-1'>
                <div className='flex items-center gap-3 mb-1'>
                  <div className='text-white font-light'>
                    {sale.user.name || sale.user.email}
                  </div>
                  {sale.source === "LOGE" && (
                    <span className='px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs tracking-wider'>
                      Z LOŻY
                    </span>
                  )}
                </div>
                <div className='text-sm text-white/60'>
                  {sale.quantity}x {sale.alcoholName}
                </div>
                {sale.event && (
                  <div className='text-xs text-white/40 mt-1'>
                    Wydarzenie: {sale.event.title}
                  </div>
                )}
              </div>
              <div className='flex items-center gap-6'>
                <div className='text-right'>
                  <div className='text-2xl font-light text-white'>
                    {Number(sale.totalValue).toFixed(0)} PLN
                  </div>
                  <div className='text-xs text-white/40'>
                    {new Date(sale.createdAt).toLocaleDateString("pl-PL")}
                  </div>
                </div>
                {sale.source === "MANUAL" && (
                  <button
                    onClick={() => handleDelete(sale.id)}
                    className='px-3 py-1 text-xs border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors'
                  >
                    Usuń
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {sales.length === 0 && (
          <div className='text-center py-20 text-white/40'>
            Brak wpisów sprzedaży alkoholu
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className='fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4'>
          <div className='bg-zinc-950 border border-white/10 max-w-md w-full rounded-xl p-6 space-y-6'>
            <div className='flex items-center justify-between'>
              <h3 className='text-2xl font-light text-white'>
                Dodaj sprzedaż alkoholu
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className='text-white/60 hover:text-white'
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

            <div>
              <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                UŻYTKOWNIK
              </label>
              <select
                value={formData.userId}
                onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
              >
                <option value=''>-- Wybierz użytkownika --</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                ALKOHOL
              </label>
              <select
                value={formData.alcoholName}
                onChange={(e) => handleAlcoholChange(e.target.value)}
                className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
              >
                {alcoholOptions.map((alcohol) => (
                  <option key={alcohol.name} value={alcohol.name}>
                    {alcohol.name} - {alcohol.price} PLN
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                ILOŚĆ
              </label>
              <div className='flex items-center gap-4'>
                <button
                  onClick={() =>
                    setFormData({ ...formData, quantity: Math.max(1, formData.quantity - 1) })
                  }
                  className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors text-2xl'
                >
                  −
                </button>
                <div className='flex-1 text-center text-3xl font-light text-white'>
                  {formData.quantity}
                </div>
                <button
                  onClick={() =>
                    setFormData({ ...formData, quantity: formData.quantity + 1 })
                  }
                  className='w-12 h-12 border border-white/20 hover:border-white/40 transition-colors text-2xl'
                >
                  +
                </button>
              </div>
            </div>

            <div className='pt-4 border-t border-white/10'>
              <div className='flex justify-between text-white/60 mb-2'>
                <span>Cena jednostkowa</span>
                <span>{formData.price} PLN</span>
              </div>
              <div className='flex justify-between text-2xl font-light text-white'>
                <span>Razem</span>
                <span>{(formData.price * formData.quantity).toFixed(0)} PLN</span>
              </div>
            </div>

            <div className='flex gap-3'>
              <button
                onClick={() => setShowModal(false)}
                className='flex-1 px-4 py-3 border border-white/20 text-white hover:border-white/40 transition-colors'
              >
                Anuluj
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || !formData.userId}
                className='flex-1 px-4 py-3 bg-white text-black hover:bg-white/90 transition-colors disabled:opacity-50'
              >
                {submitting ? "Dodawanie..." : "Dodaj"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

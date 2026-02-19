"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";

interface PromoCode {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export default function PromoCodesPage() {
  const { showToast } = useToast();
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    code: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: 10,
    maxUses: 1,
    unlimitedUses: false,
    hasExpiry: false,
    expiresAt: "",
  });

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    try {
      const res = await fetch("/api/admin/promo-codes");
      if (res.ok) {
        const data = await res.json();
        setPromoCodes(data);
      }
    } catch (error) {
      console.error("Error fetching promo codes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.code.trim()) {
      showToast("Wpisz kod promocyjny", "error");
      return;
    }

    if (formData.discountValue <= 0) {
      showToast("Wartość zniżki musi być większa od 0", "error");
      return;
    }

    if (formData.discountType === "PERCENTAGE" && formData.discountValue > 100) {
      showToast("Zniżka procentowa nie może być większa niż 100%", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/promo-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: formData.code.toUpperCase().trim(),
          discountType: formData.discountType,
          discountValue: formData.discountValue,
          maxUses: formData.unlimitedUses ? null : formData.maxUses,
          expiresAt: formData.hasExpiry && formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null,
        }),
      });

      if (res.ok) {
        showToast("Kod promocyjny dodany", "success");
        setShowModal(false);
        setFormData({
          code: "",
          discountType: "PERCENTAGE",
          discountValue: 10,
          maxUses: 1,
          unlimitedUses: false,
          hasExpiry: false,
          expiresAt: "",
        });
        fetchPromoCodes();
      } else {
        const error = await res.json();
        showToast(error.error || "Błąd podczas dodawania", "error");
      }
    } catch (error) {
      showToast("Błąd podczas dodawania kodu", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/promo-codes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (res.ok) {
        showToast(currentStatus ? "Kod dezaktywowany" : "Kod aktywowany", "success");
        fetchPromoCodes();
      }
    } catch (error) {
      showToast("Błąd podczas zmiany statusu", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Czy na pewno usunąć ten kod promocyjny?")) return;

    try {
      const res = await fetch(`/api/admin/promo-codes/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showToast("Kod usunięty", "success");
        fetchPromoCodes();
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
            Kody Promocyjne
          </h1>
          <p className='text-white/60 font-light'>
            Zarządzaj kodami rabatowymi
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className='px-6 py-3 bg-white text-black hover:bg-white/90 transition-colors tracking-wider text-sm'
        >
          + DODAJ KOD
        </button>
      </div>

      {/* Promo Codes List */}
      <div className='space-y-2'>
        {promoCodes.map((promo) => {
          const isExpired = promo.expiresAt && new Date(promo.expiresAt) < new Date();
          const isMaxedOut = promo.maxUses !== null && promo.usedCount >= promo.maxUses;
          
          return (
            <div
              key={promo.id}
              className={`border p-6 transition-colors ${
                !promo.isActive || isExpired || isMaxedOut
                  ? "border-white/5 bg-white/5"
                  : "border-white/10 hover:border-white/20"
              }`}
            >
              <div className='flex items-center justify-between'>
                <div className='flex-1'>
                  <div className='flex items-center gap-4 mb-2'>
                    <div className='text-2xl font-mono font-bold text-white'>
                      {promo.code}
                    </div>
                    {!promo.isActive && (
                      <span className='px-2 py-1 bg-red-500/20 text-red-400 text-xs tracking-wider'>
                        NIEAKTYWNY
                      </span>
                    )}
                    {isExpired && (
                      <span className='px-2 py-1 bg-orange-500/20 text-orange-400 text-xs tracking-wider'>
                        WYGASŁ
                      </span>
                    )}
                    {isMaxedOut && (
                      <span className='px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs tracking-wider'>
                        WYKORZYSTANY
                      </span>
                    )}
                  </div>
                  <div className='text-white/60 text-sm space-y-1'>
                    <div>
                      Zniżka: {promo.discountType === "PERCENTAGE" ? `${promo.discountValue}%` : `${promo.discountValue} PLN`}
                    </div>
                    <div>
                      Użycia: {promo.usedCount} / {promo.maxUses === null ? "∞" : promo.maxUses}
                    </div>
                    {promo.expiresAt && (
                      <div>
                        Wygasa: {new Date(promo.expiresAt).toLocaleString("pl-PL")}
                      </div>
                    )}
                  </div>
                </div>
                <div className='flex items-center gap-3'>
                  <button
                    onClick={() => toggleActive(promo.id, promo.isActive)}
                    className={`px-4 py-2 text-xs border transition-colors ${
                      promo.isActive
                        ? "border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                        : "border-green-500/30 text-green-400 hover:bg-green-500/10"
                    }`}
                  >
                    {promo.isActive ? "Dezaktywuj" : "Aktywuj"}
                  </button>
                  <button
                    onClick={() => handleDelete(promo.id)}
                    className='px-4 py-2 text-xs border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors'
                  >
                    Usuń
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {promoCodes.length === 0 && (
          <div className='text-center py-20 text-white/40'>
            Brak kodów promocyjnych
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className='fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4'>
          <div className='bg-zinc-950 border border-white/10 max-w-lg w-full rounded-xl p-6 space-y-6'>
            <div className='flex items-center justify-between'>
              <h3 className='text-2xl font-light text-white'>Nowy kod promocyjny</h3>
              <button
                onClick={() => setShowModal(false)}
                className='text-white/60 hover:text-white'
              >
                <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                </svg>
              </button>
            </div>

            <div>
              <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                KOD (np. WELCOME2024)
              </label>
              <input
                type='text'
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder='WPROWADŹ_KOD'
                className='w-full bg-black border border-white/20 px-4 py-3 text-white font-mono tracking-wider focus:outline-none focus:border-white/40'
              />
            </div>

            <div>
              <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                TYP ZNIŻKI
              </label>
              <div className='grid grid-cols-2 gap-3'>
                <button
                  onClick={() => setFormData({ ...formData, discountType: "PERCENTAGE", discountValue: 10 })}
                  className={`px-4 py-3 border transition-all ${
                    formData.discountType === "PERCENTAGE"
                      ? "bg-white text-black border-white"
                      : "bg-transparent text-white border-white/10 hover:border-white/30"
                  }`}
                >
                  Procentowa (%)
                </button>
                <button
                  onClick={() => setFormData({ ...formData, discountType: "FIXED", discountValue: 50 })}
                  className={`px-4 py-3 border transition-all ${
                    formData.discountType === "FIXED"
                      ? "bg-white text-black border-white"
                      : "bg-transparent text-white border-white/10 hover:border-white/30"
                  }`}
                >
                  Kwotowa (PLN)
                </button>
              </div>
            </div>

            <div>
              <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                WARTOŚĆ ZNIŻKI
              </label>
              <input
                type='number'
                min='0'
                max={formData.discountType === "PERCENTAGE" ? 100 : undefined}
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
              />
              <p className='text-xs text-white/40 mt-1'>
                {formData.discountType === "PERCENTAGE" ? "Procent zniżki (0-100)" : "Kwota zniżki w PLN"}
              </p>
            </div>

            <div>
              <label className='flex items-center gap-3 cursor-pointer mb-3'>
                <input
                  type='checkbox'
                  checked={formData.unlimitedUses}
                  onChange={(e) => setFormData({ ...formData, unlimitedUses: e.target.checked })}
                  className='w-4 h-4 accent-white'
                />
                <span className='text-white/80 text-sm'>Nielimitowane użycia</span>
              </label>

              {!formData.unlimitedUses && (
                <div>
                  <label className='block text-white/80 mb-2 text-sm tracking-wider'>
                    MAKSYMALNA LICZBA UŻYĆ
                  </label>
                  <input
                    type='number'
                    min='1'
                    value={formData.maxUses}
                    onChange={(e) => setFormData({ ...formData, maxUses: Number(e.target.value) })}
                    className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
                  />
                </div>
              )}
            </div>

            <div>
              <label className='flex items-center gap-3 cursor-pointer mb-3'>
                <input
                  type='checkbox'
                  checked={formData.hasExpiry}
                  onChange={(e) => setFormData({ ...formData, hasExpiry: e.target.checked })}
                  className='w-4 h-4 accent-white'
                />
                <span className='text-white/80 text-sm'>Data wygaśnięcia</span>
              </label>

              {formData.hasExpiry && (
                <div>
                  <input
                    type='datetime-local'
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    className='w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40'
                  />
                </div>
              )}
            </div>

            <div className='flex gap-3 pt-4 border-t border-white/10'>
              <button
                onClick={() => setShowModal(false)}
                className='flex-1 px-4 py-3 border border-white/20 text-white hover:border-white/40 transition-colors'
              >
                Anuluj
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className='flex-1 px-4 py-3 bg-white text-black hover:bg-white/90 transition-colors disabled:opacity-50'
              >
                {submitting ? "Dodawanie..." : "Dodaj kod"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

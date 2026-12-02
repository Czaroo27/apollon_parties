"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type LogeType = "GOLD" | "DIAMOND";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  goldLogesAvailable: number;
  diamondLogesAvailable: number;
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

export default function AddLogeManualPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [eventId, setEventId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [logeType, setLogeType] = useState<LogeType | "">("");
  const [attendees, setAttendees] = useState<Array<{ firstName: string; lastName: string }>>([
    { firstName: "", lastName: "" },
  ]);
  const [alcoholList, setAlcoholList] = useState<
    Array<{ name: string; price: number; quantity: number }>
  >([{ name: "Belvedere", price: 500, quantity: 1 }]);
  const [securityIncluded, setSecurityIncluded] = useState(false);
  const [comment, setComment] = useState("");

  useEffect(() => {
    fetch("/api/events")
      .then((res) => res.json())
      .then((data) => {
        const withLoges = data.filter(
          (e: Event) =>
            (e.goldLogesAvailable > 0 || e.diamondLogesAvailable > 0) &&
            new Date(e.date) >= new Date(),
        );
        setEvents(withLoges);
        if (withLoges.length > 0 && !eventId) setEventId(withLoges[0].id);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const addAttendee = () => {
    setAttendees([...attendees, { firstName: "", lastName: "" }]);
  };
  const removeAttendee = (index: number) => {
    if (attendees.length > 1) setAttendees(attendees.filter((_, i) => i !== index));
  };
  const updateAttendee = (index: number, field: "firstName" | "lastName", value: string) => {
    const next = [...attendees];
    next[index][field] = value;
    setAttendees(next);
  };

  const addAlcohol = () => {
    setAlcoholList([
      ...alcoholList,
      { name: alcoholOptions[0].name, price: alcoholOptions[0].price, quantity: 1 },
    ]);
  };
  const removeAlcohol = (index: number) => {
    if (alcoholList.length > 1) setAlcoholList(alcoholList.filter((_, i) => i !== index));
  };
  const updateAlcohol = (index: number, field: "name" | "quantity", value: string | number) => {
    const next = [...alcoholList];
    if (field === "name") {
      const opt = alcoholOptions.find((o) => o.name === value);
      if (opt) {
        next[index].name = opt.name;
        next[index].price = opt.price;
      }
    } else {
      next[index].quantity = Number(value);
    }
    setAlcoholList(next);
  };

  const totalAlcoholPrice = alcoholList.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const logePrice = logeType === "GOLD" ? 1000 : logeType === "DIAMOND" ? 2000 : 0;
  const securityPrice = securityIncluded ? 800 : 0;
  const totalPrice = logePrice + totalAlcoholPrice + securityPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validAttendees = attendees.filter((a) => a.firstName.trim() && a.lastName.trim());
    if (validAttendees.length === 0) {
      setError("Podaj imię i nazwisko dla co najmniej jednego uczestnika");
      return;
    }
    if (!eventId || !logeType || !userEmail.trim()) {
      setError("Wypełnij wydarzenie, typ loży i email zamawiającego");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/loge-bookings/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          logeType,
          userEmail: userEmail.trim(),
          attendees: validAttendees,
          alcoholList,
          securityIncluded,
          comment: comment.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Błąd");

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/admin/loge-bookings";
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Błąd podczas zapisu");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="inline-block w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="text-6xl mb-4">✓</div>
        <h2 className="text-2xl font-light tracking-wider text-green-400 mb-2">
          Rezerwacja utworzona (gotówka)
        </h2>
        <p className="text-white/60">Przekierowanie do listy rezerwacji...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link
            href="/admin/loge-bookings"
            className="text-white/50 hover:text-white text-sm tracking-wider mb-4 inline-block"
          >
            ← Powrót do rezerwacji
          </Link>
          <h1 className="text-3xl font-light tracking-[0.2em]">DODAJ LOŻĘ (PŁATNOŚĆ GOTÓWKĄ)</h1>
          <p className="text-white/50 text-sm mt-1">
            Ręczne dodanie rezerwacji loży – oznaczone jako opłacona gotówką
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && (
          <div className="p-4 border border-red-500/50 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Wydarzenie */}
        <div>
          <label className="block text-xs text-white/40 tracking-wider mb-2">WYDARZENIE</label>
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-full bg-black border border-white/20 px-4 py-3 text-white focus:outline-none focus:border-white/40"
            required
          >
            <option value="">Wybierz wydarzenie</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} – {new Date(e.date).toLocaleDateString("pl-PL")} (GOLD: {e.goldLogesAvailable}
                , DIAMOND: {e.diamondLogesAvailable})
              </option>
            ))}
          </select>
        </div>

        {/* Email zamawiającego */}
        <div>
          <label className="block text-xs text-white/40 tracking-wider mb-2">
            EMAIL ZAMAWIAJĄCEGO
          </label>
          <input
            type="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="jan@example.com"
            className="w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40"
            required
          />
        </div>

        {/* Typ loży */}
        <div>
          <label className="block text-xs text-white/40 tracking-wider mb-2">TYP LOŻY</label>
          <div className="flex gap-4">
            {(["GOLD", "DIAMOND"] as const).map((t) => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="logeType"
                  value={t}
                  checked={logeType === t}
                  onChange={() => setLogeType(t)}
                  className="accent-white"
                />
                <span>{t} ({t === "GOLD" ? "1000 PLN" : "2000 PLN"})</span>
              </label>
            ))}
          </div>
        </div>

        {/* Uczestnicy */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-white/40 tracking-wider">UCZESTNICY</label>
            <button
              type="button"
              onClick={addAttendee}
              className="text-xs text-white/60 hover:text-white"
            >
              + Dodaj osobę
            </button>
          </div>
          <div className="space-y-2">
            {attendees.map((a, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  value={a.firstName}
                  onChange={(e) => updateAttendee(i, "firstName", e.target.value)}
                  placeholder="Imię"
                  className="flex-1 bg-black border border-white/20 px-4 py-2 text-white placeholder:text-white/30"
                />
                <input
                  type="text"
                  value={a.lastName}
                  onChange={(e) => updateAttendee(i, "lastName", e.target.value)}
                  placeholder="Nazwisko"
                  className="flex-1 bg-black border border-white/20 px-4 py-2 text-white placeholder:text-white/30"
                />
                <button
                  type="button"
                  onClick={() => removeAttendee(i)}
                  disabled={attendees.length === 1}
                  className="px-3 py-2 border border-white/20 text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Usuń
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Alkohole */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-white/40 tracking-wider">ALKOHOLE</label>
            <button
              type="button"
              onClick={addAlcohol}
              className="text-xs text-white/60 hover:text-white"
            >
              + Dodaj alkohol
            </button>
          </div>
          <div className="space-y-2">
            {alcoholList.map((item, i) => (
              <div key={i} className="flex gap-2 items-center">
                <select
                  value={item.name}
                  onChange={(e) => updateAlcohol(i, "name", e.target.value)}
                  className="flex-1 bg-black border border-white/20 px-4 py-2 text-white"
                >
                  {alcoholOptions.map((opt) => (
                    <option key={opt.name} value={opt.name}>
                      {opt.name} – {opt.price} PLN
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateAlcohol(i, "quantity", e.target.value)}
                  className="w-20 bg-black border border-white/20 px-4 py-2 text-white text-center"
                />
                <span className="text-white/60 text-sm">
                  = {(item.price * item.quantity).toFixed(0)} PLN
                </span>
                <button
                  type="button"
                  onClick={() => removeAlcohol(i)}
                  disabled={alcoholList.length === 1}
                  className="px-3 py-2 border border-white/20 text-white/60 hover:text-white disabled:opacity-30"
                >
                  Usuń
                </button>
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm text-white/60">Suma alkoholi: {totalAlcoholPrice} PLN</div>
        </div>

        {/* Ochrona VIP */}
        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={securityIncluded}
              onChange={(e) => setSecurityIncluded(e.target.checked)}
              className="accent-white"
            />
            <span>Ochrona VIP 24/7 (+800 PLN)</span>
          </label>
        </div>

        {/* Komentarz */}
        <div>
          <label className="block text-xs text-white/40 tracking-wider mb-2">KOMENTARZ (opcjonalnie)</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            className="w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 resize-none"
          />
        </div>

        {/* Podsumowanie */}
        <div className="border-t border-white/10 pt-6">
          <div className="flex justify-between items-center text-xl">
            <span className="text-white/60">RAZEM</span>
            <span className="font-light">{totalPrice} PLN</span>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-4 bg-white text-black font-medium tracking-wider hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Zapisywanie..." : "ZAPISZ – PŁATNOŚĆ GOTÓWKĄ"}
          </button>
          <Link
            href="/admin/loge-bookings"
            className="px-6 py-4 border border-white/20 text-white/60 hover:text-white hover:border-white/40"
          >
            Anuluj
          </Link>
        </div>
      </form>
    </div>
  );
}

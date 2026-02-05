"use client";

import { useState } from "react";

export const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSuccess(true);
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
        setTimeout(() => setSuccess(false), 5000);
      } else {
        const data = await response.json();
        setError(data.error || "Wystąpił błąd. Spróbuj ponownie.");
      }
    } catch (err) {
      setError("Wystąpił błąd połączenia. Spróbuj ponownie.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className='max-w-3xl mx-auto'>
      <form onSubmit={handleSubmit} className='space-y-8'>
        {/* Name & Email */}
        <div className='grid md:grid-cols-2 gap-8'>
          <div className='space-y-3'>
            <label
              htmlFor='name'
              className='block text-xs tracking-[0.2em] text-white/60'
            >
              IMIĘ I NAZWISKO
            </label>
            <input
              type='text'
              id='name'
              name='name'
              value={formData.name}
              onChange={handleChange}
              required
              className='w-full bg-transparent border-b border-white/30 focus:border-white/80 py-3 text-white outline-none transition-colors duration-300 font-light'
              placeholder='Jan Kowalski'
            />
          </div>
          <div className='space-y-3'>
            <label
              htmlFor='email'
              className='block text-xs tracking-[0.2em] text-white/60'
            >
              EMAIL
            </label>
            <input
              type='email'
              id='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              required
              className='w-full bg-transparent border-b border-white/30 focus:border-white/80 py-3 text-white outline-none transition-colors duration-300 font-light'
              placeholder='jan@example.com'
            />
          </div>
        </div>

        {/* Phone & Subject */}
        <div className='grid md:grid-cols-2 gap-8'>
          <div className='space-y-3'>
            <label
              htmlFor='phone'
              className='block text-xs tracking-[0.2em] text-white/60'
            >
              TELEFON
            </label>
            <input
              type='tel'
              id='phone'
              name='phone'
              value={formData.phone}
              onChange={handleChange}
              className='w-full bg-transparent border-b border-white/30 focus:border-white/80 py-3 text-white outline-none transition-colors duration-300 font-light'
              placeholder='+48 123 456 789'
            />
          </div>
          <div className='space-y-3'>
            <label
              htmlFor='subject'
              className='block text-xs tracking-[0.2em] text-white/60'
            >
              TEMAT
            </label>
            <input
              type='text'
              id='subject'
              name='subject'
              value={formData.subject}
              onChange={handleChange}
              required
              className='w-full bg-transparent border-b border-white/30 focus:border-white/80 py-3 text-white outline-none transition-colors duration-300 font-light'
              placeholder='Zapytanie o wydarzenie'
            />
          </div>
        </div>

        {/* Message */}
        <div className='space-y-3'>
          <label
            htmlFor='message'
            className='block text-xs tracking-[0.2em] text-white/60'
          >
            WIADOMOŚĆ
          </label>
          <textarea
            id='message'
            name='message'
            value={formData.message}
            onChange={handleChange}
            required
            rows={6}
            className='w-full bg-transparent border border-white/30 focus:border-white/80 p-4 text-white outline-none transition-colors duration-300 font-light resize-none'
            placeholder='Twoja wiadomość...'
          />
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className='border border-green-500/30 bg-green-500/10 p-4'>
            <p className='text-green-400 text-sm tracking-wide'>
              ✓ Wiadomość została wysłana!
            </p>
          </div>
        )}
        {error && (
          <div className='border border-red-500/30 bg-red-500/10 p-4'>
            <p className='text-red-400 text-sm tracking-wide'>✗ {error}</p>
          </div>
        )}

        {/* Submit Button */}
        <div className='pt-4'>
          <button
            type='submit'
            disabled={submitting}
            className='group relative w-full md:w-auto px-12 py-4 border border-white/30 hover:border-white/80 transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
          >
            <span className='text-sm tracking-[0.2em] text-white'>
              {submitting ? "WYSYŁANIE..." : "WYŚLIJ WIADOMOŚĆ"}
            </span>
            <div className='absolute bottom-0 left-0 w-0 h-px bg-white group-hover:w-full transition-all duration-500' />
          </button>
        </div>
      </form>
    </div>
  );
};

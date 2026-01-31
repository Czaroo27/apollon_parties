"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface UserData {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
}

export const UserProfile = () => {
  const { data: session } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/user/profile");
        if (response.ok) {
          const data = await response.json();
          setUserData(data);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className='text-white text-center py-8'>Ładowanie profilu...</div>
    );
  }

  const userName = userData?.name || session?.user?.name || "Użytkownik";
  const userEmail = userData?.email || session?.user?.email || "";
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const memberSince = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString("pl-PL", {
        month: "long",
        year: "numeric",
      })
    : "Styczeń 2026";
  const isVIP = userData?.role === "ADMIN" || userData?.role === "VIP";

  return (
    <div className='space-y-6 md:space-y-8'>
      <div>
        <h1 className='text-2xl md:text-4xl font-bold text-white mb-2 font-[family-name:var(--font-heading)]'>
          Mój Profil
        </h1>
        <p className='text-sm md:text-base text-white/60'>
          Zarządzaj swoimi danymi osobowymi i preferencjami
        </p>
      </div>

      {/* Profile Card */}
      <div className='bg-gradient-to-br from-white/10 to-white/5 rounded-lg border border-white/10 p-4 md:p-8'>
        <div className='flex flex-col sm:flex-row items-center sm:items-start gap-4 md:gap-6'>
          <div className='w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center border-2 border-white/20'>
            <span className='text-white text-2xl md:text-3xl font-bold'>
              {initials}
            </span>
          </div>
          <div className='flex-1 text-center sm:text-left'>
            <div className='flex flex-col sm:flex-row sm:items-center gap-2 md:gap-3 mb-2'>
              <h2 className='text-2xl md:text-3xl font-bold text-white font-[family-name:var(--font-heading)]'>
                {userName}
              </h2>
              {isVIP && (
                <span className='px-3 py-1 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 text-yellow-400 text-xs font-semibold rounded-full border border-yellow-500/30 inline-block'>
                  ⭐ VIP Member
                </span>
              )}
            </div>
            <p className='text-sm md:text-base text-white/60'>
              Członek od {memberSince}
            </p>
            <div className='flex flex-col sm:flex-row gap-2 md:gap-4 mt-4'>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className='w-full sm:w-auto px-4 py-2 bg-white text-black rounded-lg font-semibold hover:bg-white/90 transition-colors text-sm'
              >
                {isEditing ? "Zapisz Zmiany" : "Edytuj Profil"}
              </button>
              <button className='w-full sm:w-auto px-4 py-2 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-colors text-sm'>
                Zmień Zdjęcie
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className='bg-white/5 rounded-lg border border-white/10 p-4 md:p-8'>
        <h3 className='text-xl md:text-2xl font-bold text-white mb-4 md:mb-6 font-[family-name:var(--font-heading)]'>
          Dane Osobowe
        </h3>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6'>
          <div>
            <label className='block text-sm text-white/60 mb-2'>
              Imię i Nazwisko
            </label>
            <input
              type='text'
              defaultValue={userName}
              disabled={!isEditing}
              className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white disabled:opacity-50'
            />
          </div>
          <div>
            <label className='block text-sm text-white/60 mb-2'>Email</label>
            <input
              type='email'
              defaultValue={userEmail}
              disabled={!isEditing}
              className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white disabled:opacity-50'
            />
          </div>
          <div>
            <label className='block text-sm text-white/60 mb-2'>Telefon</label>
            <input
              type='tel'
              defaultValue='+48 123 456 789'
              disabled={!isEditing}
              className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white disabled:opacity-50'
            />
          </div>
          <div>
            <label className='block text-sm text-white/60 mb-2'>
              Data Urodzenia
            </label>
            <input
              type='date'
              defaultValue='1990-05-15'
              disabled={!isEditing}
              className='w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white disabled:opacity-50'
            />
          </div>
        </div>
      </div>

      {/* VIP Status */}
      <div className='bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-lg border border-yellow-500/20 p-8'>
        <h3 className='text-2xl font-bold text-white mb-4 font-[family-name:var(--font-heading)]'>
          Status VIP
        </h3>
        <div className='space-y-4'>
          <div className='flex justify-between items-center'>
            <span className='text-white/60'>Punkty VIP</span>
            <span className='text-2xl font-bold text-yellow-400'>
              1,250 / 2,000
            </span>
          </div>
          <div className='w-full h-3 bg-white/10 rounded-full overflow-hidden'>
            <div
              className='h-full bg-gradient-to-r from-yellow-500 to-yellow-600'
              style={{ width: "62.5%" }}
            />
          </div>
          <p className='text-white/60 text-sm'>
            Jeszcze 750 punktów do następnego poziomu: Elite VIP
          </p>
        </div>

        <div className='grid grid-cols-3 gap-4 mt-6'>
          <div className='bg-white/5 rounded-lg p-4 border border-white/10'>
            <div className='text-white/80 mb-2'>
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
                  d='M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z'
                />
              </svg>
            </div>
            <div className='text-lg font-bold text-white'>12</div>
            <div className='text-xs text-white/60'>Zakupionych biletów</div>
          </div>
          <div className='bg-white/5 rounded-lg p-4 border border-white/10'>
            <div className='text-white/80 mb-2'>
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
                  d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
                />
              </svg>
            </div>
            <div className='text-lg font-bold text-white'>8</div>
            <div className='text-xs text-white/60'>Wydarzeń VIP</div>
          </div>
          <div className='bg-white/5 rounded-lg p-4 border border-white/10'>
            <div className='text-white/80 mb-2'>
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
                  d='M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z'
                />
              </svg>
            </div>
            <div className='text-lg font-bold text-white'>3</div>
            <div className='text-xs text-white/60'>Nagrody zdobyte</div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className='bg-white/5 rounded-lg border border-white/10 p-8'>
        <h3 className='text-2xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
          Preferencje
        </h3>
        <div className='space-y-4'>
          <div className='flex items-center justify-between p-4 bg-white/5 rounded-lg'>
            <div>
              <p className='text-white font-medium'>Powiadomienia Email</p>
              <p className='text-white/60 text-sm'>
                Otrzymuj informacje o nowych wydarzeniach
              </p>
            </div>
            <button className='w-12 h-6 bg-white rounded-full relative'>
              <div className='absolute right-1 top-1 w-4 h-4 bg-black rounded-full' />
            </button>
          </div>
          <div className='flex items-center justify-between p-4 bg-white/5 rounded-lg'>
            <div>
              <p className='text-white font-medium'>Powiadomienia SMS</p>
              <p className='text-white/60 text-sm'>
                Przypomnienia o nadchodzących wydarzeniach
              </p>
            </div>
            <button className='w-12 h-6 bg-white/20 rounded-full relative'>
              <div className='absolute left-1 top-1 w-4 h-4 bg-white rounded-full' />
            </button>
          </div>
          <div className='flex items-center justify-between p-4 bg-white/5 rounded-lg'>
            <div>
              <p className='text-white font-medium'>Newsletter</p>
              <p className='text-white/60 text-sm'>
                Ekskluzywne oferty i nowości
              </p>
            </div>
            <button className='w-12 h-6 bg-white rounded-full relative'>
              <div className='absolute right-1 top-1 w-4 h-4 bg-black rounded-full' />
            </button>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className='bg-white/5 rounded-lg border border-white/10 p-8'>
        <h3 className='text-2xl font-bold text-white mb-6 font-[family-name:var(--font-heading)]'>
          Bezpieczeństwo
        </h3>
        <div className='space-y-3'>
          <button className='w-full text-left px-4 py-3 bg-white/5 rounded-lg text-white hover:bg-white/10 transition-colors flex items-center justify-between'>
            <span>Zmień Hasło</span>
            <span>→</span>
          </button>
          <button className='w-full text-left px-4 py-3 bg-white/5 rounded-lg text-white hover:bg-white/10 transition-colors flex items-center justify-between'>
            <span>Dwuskładnikowe Uwierzytelnianie</span>
            <span className='px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded'>
              Aktywne
            </span>
          </button>
          <button className='w-full text-left px-4 py-3 bg-white/5 rounded-lg text-white hover:bg-white/10 transition-colors flex items-center justify-between'>
            <span>Sesje i Urządzenia</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

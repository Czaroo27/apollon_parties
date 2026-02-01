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
      <div className='flex items-center justify-center py-12'>
        <div className='text-white/60 font-light'>Ładowanie profilu...</div>
      </div>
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
    <div className='space-y-16'>
      {/* Header */}
      <div className='space-y-4'>
        <div className='inline-block'>
          <div className='text-xs tracking-[0.3em] text-white/30 mb-2'>
            ACCOUNT
          </div>
          <div className='w-12 h-px bg-white/20' />
        </div>
        <h1 className='text-4xl md:text-6xl font-light tracking-[0.15em] text-white'>
          PROFIL
        </h1>
        <div className='text-white/40 text-sm'>Członek od {memberSince}</div>
      </div>

      {/* Profile Card */}
      <div className='border border-white/10 p-12'>
        <div className='flex flex-col md:flex-row gap-12 items-start'>
          {/* Avatar */}
          <div className='flex-shrink-0'>
            <div className='w-32 h-32 border border-white/20 flex items-center justify-center'>
              <span className='text-5xl font-light'>{initials}</span>
            </div>
          </div>

          {/* Info */}
          <div className='flex-1 space-y-8'>
            {isVIP && (
              <div className='inline-block px-4 py-2 border border-yellow-500/30 text-yellow-400/80 text-xs tracking-[0.2em]'>
                VIP MEMBER
              </div>
            )}

            <div>
              <h2 className='text-3xl font-light tracking-wide mb-2'>
                {userName}
              </h2>
              <div className='text-white/40'>{userEmail}</div>
            </div>

            <div className='grid md:grid-cols-2 gap-x-12 gap-y-4 text-sm border-t border-white/10 pt-8'>
              <div>
                <div className='text-white/30 mb-1'>Status Konta</div>
                <div>{isVIP ? "VIP Member" : "Standard Member"}</div>
              </div>
              <div>
                <div className='text-white/30 mb-1'>Data Rejestracji</div>
                <div>{memberSince}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className='border-t border-white/10 pt-12 space-y-8'>
        <h2 className='text-xs tracking-[0.3em] text-white/30'>
          BEZPIECZEŃSTWO
        </h2>
        <div className='space-y-4'>
          <button className='w-full text-left p-6 border border-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-between group'>
            <span className='text-sm tracking-wide'>Zmień hasło</span>
            <span className='text-white/30 group-hover:text-white transition-colors'>
              →
            </span>
          </button>
          <button className='w-full text-left p-6 border border-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-between group'>
            <span className='text-sm tracking-wide'>
              Uwierzytelnianie dwuskładnikowe
            </span>
            <span className='text-xs text-green-400/80 px-3 py-1 border border-green-400/20'>
              AKTYWNE
            </span>
          </button>
          <button className='w-full text-left p-6 border border-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-between group'>
            <span className='text-sm tracking-wide'>Sesje i urządzenia</span>
            <span className='text-white/30 group-hover:text-white transition-colors'>
              →
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

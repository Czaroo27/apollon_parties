"use client";

import Link from "next/link";
import { useState } from "react";
import { PrimaryButton } from "@/components/ui/buttons/PrimaryButton";

export const AuthSection = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <div className='flex items-center gap-4'>
      {isLoggedIn ? (
        <>
          <button
            onClick={handleLogout}
            className='text-sm text-white/60 hover:text-white transition-colors cursor-pointer'
          >
            Wyloguj
          </button>
          <div className='w-8 h-8 rounded-full bg-white/20 flex items-center justify-center'>
            <span className='text-white text-sm font-medium'>U</span>
          </div>
        </>
      ) : (
        <Link
          href='/logowanie'
          className='text-sm text-white/60 hover:text-white transition-colors uppercase tracking-wide'
        >
          Zaloguj się
        </Link>
      )}
      <PrimaryButton>Kup Bilet</PrimaryButton>
    </div>
  );
};

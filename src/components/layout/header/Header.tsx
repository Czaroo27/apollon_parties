"use client";

import Link from "next/link";
import { Nav } from "./Nav";
import { PrimaryButton } from "@/components/ui/buttons/PrimaryButton";
import Logo from "@/components/ui/logo/Logo";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className='fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-white/10'
      >
        <div className='max-w-7xl mx-auto px-6'>
          <div className='flex items-center justify-between h-20'>
            {/* Logo */}
            <Link
              href='/'
              className='text-4xl font-black text-white tracking-[0.3em] hover:opacity-80 transition-all duration-300 font-[family-name:var(--font-heading)] uppercase relative z-50'
            >
              <Logo size={100} fill='white' />
            </Link>

            {/* Desktop Navigation */}
            <div className='hidden lg:block'>
              <Nav />
            </div>

            {/* Desktop Auth Buttons */}
            <div className='hidden lg:flex items-center gap-4'>
              <Link
                href='/login'
                className='text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide'
              >
                Zaloguj
              </Link>
              <Link
                href='/register'
                className='px-6 py-2.5 border border-white/20 text-sm font-medium text-white hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-wide'
              >
                Zarejestruj
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className='lg:hidden relative z-50 w-10 h-10 flex flex-col items-center justify-center gap-1.5 group cursor-pointer'
              aria-label='Toggle menu'
            >
              <span
                className={`w-6 h-0.5 bg-white transition-all duration-300 ${
                  isMenuOpen ? "rotate-45 translate-y-2" : ""
                }`}
              />
              <span
                className={`w-6 h-0.5 bg-white transition-all duration-300 ${
                  isMenuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`w-6 h-0.5 bg-white transition-all duration-300 ${
                  isMenuOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className='fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden'
              onClick={() => setIsMenuOpen(false)}
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className='fixed top-0 right-0 bottom-0 w-80 bg-black/98 backdrop-blur-lg border-l border-white/10 z-40 lg:hidden'
            >
              <div className='flex flex-col h-full pt-28 px-8'>
                {/* Mobile Navigation */}
                <Nav mobile onItemClick={() => setIsMenuOpen(false)} />

                {/* Mobile Auth Buttons */}
                <div className='mt-8 pt-8 border-t border-white/10 flex flex-col gap-3'>
                  <Link
                    href='/register'
                    onClick={() => setIsMenuOpen(false)}
                    className='w-full px-6 py-3 border border-white/20 text-sm font-medium text-white hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-wide text-center'
                  >
                    Zarejestruj
                  </Link>
                  <Link
                    href='/login'
                    onClick={() => setIsMenuOpen(false)}
                    className='w-full text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide text-center py-3'
                  >
                    Zaloguj
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

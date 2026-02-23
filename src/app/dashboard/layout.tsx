"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { DashboardNav } from "@/components/features/dashboard/DashboardNav";
import { useToast } from "@/contexts/ToastContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [impersonatedUser, setImpersonatedUser] = useState<{name: string | null, email: string} | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.email) {
      // Sprawdź rolę użytkownika
      fetch("/api/user/role")
        .then((res) => res.json())
        .then((data) => {
          setUserRole(data.role);
          // Jeśli użytkownik jest bramkarzem, przekieruj do skanera
          if (data.role === "BOUNCER") {
            router.push("/scanner");
          }
        })
        .catch(() => {});
    }
  }, [status, session, router]);

  useEffect(() => {
    if (status === "authenticated") {
      document.title = "Dashboard | Apollon Parties";
      
      // Sprawdź czy jesteśmy w trybie impersonation
      fetch('/api/admin/impersonate/check')
        .then(res => res.json())
        .then(data => {
          if (data.impersonating) {
            setImpersonatedUser(data.user);
          }
        })
        .catch(() => {});
    }
  }, [status]);

  const exitImpersonation = async () => {
    try {
      const res = await fetch('/api/admin/impersonate', { method: 'DELETE' });
      if (res.ok) {
        showToast('Powrót do konta admina', 'success');
        window.location.href = '/admin/users';
      }
    } catch (error) {
      showToast('Błąd podczas wychodzenia z trybu impersonation', 'error');
    }
  };

  if (status === "loading" || !session) {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <div className='text-white text-xl'>
          {status === "loading" ? "Ładowanie..." : "Przekierowuję..."}
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen w-full min-w-0 bg-black overflow-x-hidden'>
      {/* Impersonation Banner */}
      {impersonatedUser && (
        <div className='bg-cyan-500/20 border-b border-cyan-500/30 py-3'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between'>
            <div className='flex items-center gap-3 text-cyan-400'>
              <svg className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
              </svg>
              <span className='text-sm font-light'>
                Zalogowano jako: <strong>{impersonatedUser.name || impersonatedUser.email}</strong>
              </span>
            </div>
            <button
              onClick={exitImpersonation}
              className='px-4 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-xs tracking-wide transition-colors'
            >
              Wróć do admina
            </button>
          </div>
        </div>
      )}
      
      <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8 min-w-0'>
        <div className='flex gap-4 md:gap-8 relative min-w-0'>
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className='lg:hidden fixed top-4 right-4 z-50 p-2 rounded-lg bg-white/10 border border-white/20 hover:bg-white/20 transition-colors'
            aria-label='Toggle menu'
          >
            <svg
              className='w-6 h-6 text-white'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M6 18L18 6M6 6l12 12'
                />
              ) : (
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M4 6h16M4 12h16M4 18h16'
                />
              )}
            </svg>
          </button>

          {/* Sidebar Navigation - Desktop & Mobile Overlay */}
          <aside
            className={`
            fixed lg:sticky lg:top-4 left-0 h-full lg:h-[calc(100vh-2rem)] w-64 z-40 lg:z-0
            transform transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            lg:flex-shrink-0 bg-black lg:bg-transparent p-4 lg:p-0 pt-16 lg:pt-0 lg:overflow-y-auto
          `}
          >
            <DashboardNav />
          </aside>

          {/* Mobile Overlay */}
          {isMobileMenuOpen && (
            <div
              className='fixed inset-0 bg-black/80 z-30 lg:hidden'
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          {/* Main Content */}
          <main className='flex-1 min-w-0'>{children}</main>
        </div>
      </div>
    </div>
  );
}

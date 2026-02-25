"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    id: "overview",
    label: "PRZEGLĄD",
    href: "/admin",
  },
  {
    id: "events",
    label: "WYDARZENIA",
    href: "/admin/events",
  },
  {
    id: "tickets",
    label: "BILETY",
    href: "/admin/tickets",
  },
  {
    id: "loge-bookings",
    label: "REZERWACJE LÓŻ",
    href: "/admin/loge-bookings",
  },
  {
    id: "edit-requests",
    label: "ŻĄDANIA EDYCJI",
    href: "/admin/edit-requests",
  },
  {
    id: "scanner",
    label: "SKANER QR",
    href: "/admin/scanner",
  },
  {
    id: "users",
    label: "UŻYTKOWNICY",
    href: "/admin/users",
  },
  {
    id: "phone-calls",
    label: "DZWONIENIE",
    href: "/admin/phone-calls",
  },
  {
    id: "alcohol-sales",
    label: "SPRZEDAŻ ALKOHOLU",
    href: "/admin/alcohol-sales",
  },
  {
    id: "promo-codes",
    label: "KODY PROMOCYJNE",
    href: "/admin/promo-codes",
  },
  {
    id: "newsletter",
    label: "NEWSLETTER",
    href: "/admin/newsletter",
  },
  {
    id: "stats",
    label: "STATYSTYKI",
    href: "/admin/stats",
  },
];

export const AdminNav = () => {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className='space-y-1'>
      {navItems.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className={`
            block py-3 px-4 text-sm tracking-[0.15em] font-light transition-all duration-300
            border-l-2
            ${
              isActive(item.href)
                ? "border-white text-white bg-white/5"
                : "border-transparent text-white/40 hover:text-white hover:border-white/30"
            }
          `}
        >
          {item.label}
        </Link>
      ))}

      <div className='pt-6 mt-6 border-t border-white/10'>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className='w-full text-left py-3 px-4 text-sm tracking-[0.15em] font-light text-white/40 hover:text-white transition-all duration-300 border-l-2 border-transparent hover:border-white/30'
        >
          WYLOGUJ
        </button>
      </div>
    </nav>
  );
};

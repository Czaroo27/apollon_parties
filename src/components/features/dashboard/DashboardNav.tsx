"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    id: "overview",
    label: "PRZEGLĄD",
    href: "/dashboard",
  },
  {
    id: "tickets",
    label: "BILETY",
    href: "/dashboard/tickets",
  },
  {
    id: "events",
    label: "WYDARZENIA",
    href: "/dashboard/events",
  },
  {
    id: "vip",
    label: "VIP LOŻE",
    href: "/dashboard/vip",
  },
  {
    id: "profile",
    label: "PROFIL",
    href: "/dashboard/profile",
  },
];

interface DashboardNavProps {
  activeTab?: any;
  onTabChange?: (tab: any) => void;
}

export const DashboardNav = ({ activeTab, onTabChange }: DashboardNavProps) => {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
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
          className='w-full text-left py-3 px-4 text-sm tracking-[0.15em] font-light text-white/40 hover:text-white transition-all duration-300 border-l-2 border-transparent hover:border-white/30 cursor-pointer'
        >
          WYLOGUJ
        </button>
      </div>
    </nav>
  );
};

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib";

const navItems = [
  { label: "Wydarzenia", href: "/events" },
  { label: "O Nas", href: "/about" },
  { label: "VIP", href: "/vip" },
  { label: "Kontakt", href: "/contact" },
];

export const Nav = () => {
  const pathname = usePathname();

  return (
    <nav className='flex items-center gap-8'>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "text-sm font-medium uppercase tracking-wide transition-colors hover:text-white/80",
            pathname === item.href ? "text-white" : "text-white/60",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
};

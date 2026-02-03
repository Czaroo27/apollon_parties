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

interface NavProps {
  mobile?: boolean;
  onItemClick?: () => void;
}

export const Nav = ({ mobile = false, onItemClick }: NavProps) => {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav className='flex flex-col gap-6'>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "text-lg font-medium uppercase tracking-wide transition-colors hover:text-white",
              pathname === item.href ? "text-white" : "text-white/60",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    );
  }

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

import Link from "next/link";

const navLinks = [
  { label: "Wydarzenia", href: "/wydarzenia" },
  { label: "O Klubie", href: "/o-klubie" },
  { label: "VIP", href: "/vip" },
  { label: "Kontakt", href: "/kontakt" },
];

export const FooterNav = () => {
  return (
    <div className='space-y-4'>
      <h3 className='text-white font-semibold uppercase tracking-wider text-sm'>
        Nawigacja
      </h3>
      <ul className='space-y-3'>
        {navLinks.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className='text-white/60 hover:text-white transition-colors text-sm'
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

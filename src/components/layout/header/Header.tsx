import Link from "next/link";
import { Nav } from "./Nav";
import { PrimaryButton } from "@/components/ui/buttons/PrimaryButton";
import Logo from "@/components/ui/logo/Logo";
export const Header = () => {
  return (
    <header className='fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-white/10'>
      <div className='max-w-7xl mx-auto px-6'>
        <div className='flex items-center justify-between h-20'>
          {/* Logo */}
          <Link
            href='/'
            className='text-4xl font-black text-white tracking-[0.3em] hover:opacity-80 transition-all duration-300 font-[family-name:var(--font-heading)] uppercase relative'
          >
            <Logo size={100} fill='white' />
          </Link>

          {/* Navigation */}
          <Nav />

          {/* Auth & CTA */}
          <PrimaryButton href="/wydarzenia">Kup Bilet</PrimaryButton>
        </div>
      </div>
    </header>
  );
};

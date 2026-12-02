import Link from "next/link";
import { FooterBrand } from "./FooterBrand";
import { FooterNav } from "./FooterNav";
import { FooterContact } from "./FooterContact";
import { FooterSocial } from "./FooterSocial";
import { FooterBottom } from "./FooterBottom";

export const Footer = () => {
  return (
    <footer className='bg-black border-t border-white/10 py-16'>
      <div className='container mx-auto px-6'>
        {/* Powered by */}
        <div className='text-center mb-12'>
          <p className='text-white text-base md:text-lg font-bold tracking-wide font-[family-name:var(--font-nunito)]'>
            powered by{" "}
            <Link
              href='https://cezaryszczepaniak.com'
              target='_blank'
              rel='noopener noreferrer'
              className='text-white hover:opacity-90 transition-opacity'
            >
              Cezary Szczepaniak
            </Link>
          </p>
        </div>

        {/* Main Footer Content */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12'>
          <FooterBrand />
          <FooterNav />
          <FooterContact />
          <FooterSocial />
        </div>

        {/* Bottom Bar */}
        <FooterBottom />
      </div>
    </footer>
  );
};

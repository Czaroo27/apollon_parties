import { FooterBrand } from "./FooterBrand";
import { FooterNav } from "./FooterNav";
import { FooterContact } from "./FooterContact";
import { FooterSocial } from "./FooterSocial";
import { FooterBottom } from "./FooterBottom";

export const Footer = () => {
  return (
    <footer className='bg-black border-t border-white/10 py-16'>
      <div className='container mx-auto px-6'>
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

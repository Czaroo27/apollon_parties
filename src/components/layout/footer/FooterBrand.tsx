import Link from "next/link";
import Logo from "@/components/ui/logo/Logo";

export const FooterBrand = () => {
  return (
    <div className='space-y-4'>
      <Link href='/' className='inline-block'>
        <Logo fill='white' />
      </Link>
      <p className='text-white/60 text-sm max-w-xs leading-relaxed'>
        Ekskluzywny imprezy w sercu miasta.
      </p>
    </div>
  );
};

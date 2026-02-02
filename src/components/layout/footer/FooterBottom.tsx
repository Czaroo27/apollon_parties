import Link from "next/link";

export const FooterBottom = () => {
  return (
    <div className='border-t border-white/10 pt-8 mt-12'>
      <div className='flex flex-col md:flex-row justify-between items-center gap-4'>
        <p className='text-white/60 text-sm'>
          © 2026 Apollon Parties. Wszelkie prawa zastrzeżone.
        </p>
        <div className='flex gap-6'>
          <Link
            href='/privacy'
            className='text-white/60 hover:text-white transition-colors text-sm'
          >
            Polityka Prywatności
          </Link>
          <Link
            href='/terms'
            className='text-white/60 hover:text-white transition-colors text-sm'
          >
            Regulamin
          </Link>
        </div>
      </div>
    </div>
  );
};

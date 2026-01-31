import Link from "next/link";

export const FooterBrand = () => {
  return (
    <div className='space-y-4'>
      <Link
        href='/'
        className='text-3xl font-bold text-white tracking-wider font-[family-name:var(--font-heading)] inline-block'
      >
        Apollon Parties
      </Link>
      <p className='text-white/60 text-sm max-w-xs leading-relaxed'>
        Ekskluzywny klub nocny w sercu miasta.
        <br />
        Tam, gdzie noc staje się sztuką.
      </p>
    </div>
  );
};

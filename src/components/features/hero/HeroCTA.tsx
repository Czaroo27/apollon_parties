import Link from "next/link";

export const HeroCTA = () => {
  return (
    <div className='flex flex-col items-center gap-8'>
      <Link href='/dashboard'>
        <button className='group px-10 py-4 bg-white text-black text-sm uppercase tracking-[0.2em] font-semibold hover:bg-white/90 transition-all duration-300 flex items-center gap-3 cursor-pointer'>
          Rezerwuj miejsce
          <svg
            className='w-5 h-5 transition-transform group-hover:translate-x-1'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M17 8l4 4m0 0l-4 4m4-4H3'
            />
          </svg>
        </button>
      </Link>

      {/* Scroll indicator */}
      <div className='flex flex-col items-center gap-2 mt-12 animate-bounce'>
        <svg
          className='w-6 h-6 text-white/50'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M19 14l-7 7m0 0l-7-7m7 7V3'
          />
        </svg>
      </div>
    </div>
  );
};

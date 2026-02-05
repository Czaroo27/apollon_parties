import Link from "next/link";
import { CTAFeatures } from "./CTAFeatures";

export const CTASection = () => {
  return (
    <section className='py-32 bg-[#09090B]'>
      <div className='container mx-auto px-6'>
        <div className='max-w-4xl mx-auto text-center space-y-12'>
          {/* Title */}
          <div className='space-y-6'>
            <h2 className='text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight font-[family-name:var(--font-heading)]'>
              Dołącz do
              <br />
              społeczności Apollon
            </h2>
            <p className='text-white/70 text-lg max-w-2xl mx-auto'>
              Wydarzenia, które wypełniają kluby i zostają w pamięci. Miejsca
              ograniczone.
            </p>
          </div>

          {/* CTA Button */}
          <div>
            <Link href='/dashboard'>
              <button className='group px-10 py-5 bg-white text-black text-sm uppercase tracking-[0.2em] font-bold hover:bg-white/90 transition-all duration-300 flex items-center gap-3 mx-auto cursor-pointer'>
                Kup bilet teraz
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
          </div>

          {/* Features */}
          <CTAFeatures />
        </div>
      </div>
    </section>
  );
};

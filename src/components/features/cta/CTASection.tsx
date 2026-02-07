"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CTAFeatures } from "./CTAFeatures";

export const CTASection = () => {
  return (
    <motion.section
      className='py-32 bg-[#09090B]'
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
    >
      <div className='container mx-auto px-6'>
        <div className='max-w-4xl mx-auto text-center space-y-12'>
          <motion.div
            className='space-y-6'
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className='text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight font-[family-name:var(--font-heading)]'>
              Dołącz do
              <br />
              społeczności Apollon
            </h2>
            <p className='text-white/70 text-lg max-w-2xl mx-auto'>
              Wydarzenia, które wypełniają kluby i zostają w pamięci. Miejsca
              ograniczone.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25, duration: 0.5 }}
          >
            <CTAFeatures />
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

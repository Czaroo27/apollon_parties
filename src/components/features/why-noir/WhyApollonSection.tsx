"use client";

import { FeatureCard } from "./FeatureCard";
import { motion } from "framer-motion";

const features = [
  {
    icon: (
      <svg
        className='w-10 h-10 text-white'
        fill='currentColor'
        viewBox='0 0 24 24'
      >
        <path d='M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z' />
      </svg>
    ),
    title: "VIP Experience",
    description:
      "Prywatne loże, dedykowany personel i ekskluzywne menu napojów dla wymagających gości",
  },
  {
    icon: (
      <svg
        className='w-10 h-10 text-white'
        fill='currentColor'
        viewBox='0 0 24 24'
      >
        <path d='M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z' />
      </svg>
    ),
    title: "Selekcja Gości",
    description:
      "Starannie dobrane towarzystwo zapewnia wyjątkową atmosferę i komfort każdego wieczoru",
  },
  {
    icon: (
      <svg
        className='w-10 h-10 text-white'
        fill='currentColor'
        viewBox='0 0 24 24'
      >
        <path d='M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z' />
      </svg>
    ),
    title: "Światowi Artyści",
    description:
      "Regularnie goszczący międzynarodowi DJ-e i wykonawcy na najwyższym poziomie",
  },
];

export const WhyApollonSection = () => {
  return (
    <motion.section
      className='py-24 bg-black'
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5 }}
    >
      <div className='container mx-auto px-6'>
        <motion.div
          className='text-center mb-16 space-y-4'
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className='text-sm uppercase tracking-[0.3em] text-white/60'>
            Ekskluzywność
          </p>
          <h2 className='text-5xl md:text-6xl font-bold text-white font-[family-name:var(--font-heading)]'>
            Dlaczego Apollon Parties
          </h2>
          <p className='text-white/70 text-lg max-w-2xl mx-auto'>
            Doświadczenie, które wykracza poza standardy zwykłego klubu nocnego
          </p>
        </motion.div>

        <motion.div
          className='grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16'
          initial='hidden'
          whileInView='visible'
          viewport={{ once: true, margin: "-60px" }}
          variants={{
            visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
            hidden: {},
          }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={{
                visible: { opacity: 1, y: 0 },
                hidden: { opacity: 0, y: 20 },
              }}
              transition={{ duration: 0.45 }}
            >
              <FeatureCard {...feature} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

"use client";

import { HeroTitle } from "./HeroTitle";
import { HeroCTA } from "./HeroCTA";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const Logo3D = dynamic(() => import("./Logo3D").then((mod) => mod.Logo3D), {
  ssr: false,
  loading: () => (
    <div className='w-full h-full bg-black flex items-center justify-center'>
      <div className='text-white/40 text-sm tracking-[0.3em]'>LOADING...</div>
    </div>
  ),
});

const container = {
  animate: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

const item = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
};

export const Hero = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className='relative min-h-screen flex items-center justify-center overflow-hidden bg-black'>
      <div className='relative z-20 container mx-auto px-6'>
        <motion.div
          className='max-w-5xl mx-auto space-y-8'
          variants={container}
          initial='initial'
          animate='animate'
        >
          <motion.div className='h-[350px] w-full mx-auto' variants={item}>
            {mounted && <Logo3D />}
          </motion.div>

          <div className='text-center space-y-8'>
            <motion.div variants={item}>
              <HeroTitle />
            </motion.div>
            <motion.div variants={item}>
              <HeroCTA />
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div className='absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-10' />
    </section>
  );
};

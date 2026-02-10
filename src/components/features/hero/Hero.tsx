"use client";

import { HeroTitle } from "./HeroTitle";
import { HeroCTA } from "./HeroCTA";
import { Countdown, isEventSecret } from "@/components/ui/Countdown";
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
  const [nextRevealAt, setNextRevealAt] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchNextSecret = async () => {
      try {
        const res = await fetch("/api/events");
        if (!res.ok) return;
        const data = await res.json();
        const now = new Date();
        const secretReveals = (data || [])
          .filter((e: { isSecret?: boolean; revealAt?: string | null }) => isEventSecret(e))
          .map((e: { revealAt: string }) => ({ revealAt: e.revealAt }))
          .sort((a: { revealAt: string }, b: { revealAt: string }) =>
            new Date(a.revealAt).getTime() - new Date(b.revealAt).getTime()
          );
        if (secretReveals.length > 0) setNextRevealAt(secretReveals[0].revealAt);
      } catch {
        // ignore
      }
    };
    fetchNextSecret();
  }, []);

  return (
    <section className='relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-black'>
      {nextRevealAt && (
        <motion.div
          className='relative z-20 w-full py-4 md:py-6 border-b border-white/10'
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className='container mx-auto px-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6'>
            <span className='text-white/50 text-xs md:text-sm uppercase tracking-[0.2em] font-light'>
              Nadchodzące odkrycie
            </span>
            <Countdown revealAt={nextRevealAt} label='' size='lg' className='flex items-center' />
          </div>
        </motion.div>
      )}

      <div className='relative z-20 container mx-auto px-6 flex-1 flex items-center justify-center'>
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

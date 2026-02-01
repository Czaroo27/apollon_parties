"use client";

import { HeroTitle } from "./HeroTitle";
import { HeroCTA } from "./HeroCTA";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";

const Logo3D = dynamic(() => import("./Logo3D").then((mod) => mod.Logo3D), {
  ssr: false,
  loading: () => (
    <div className='w-full h-full bg-black flex items-center justify-center'>
      <div className='text-white/40 text-sm tracking-[0.3em]'>LOADING...</div>
    </div>
  ),
});

export const Hero = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className='relative min-h-screen flex items-center justify-center overflow-hidden bg-black'>
      {/* Content */}
      <div className='relative z-20 container mx-auto px-6'>
        <div className='max-w-5xl mx-auto space-y-8'>
          {/* 3D Logo */}
          <div className='h-[350px] w-full mx-auto'>
            {mounted && <Logo3D />}
          </div>

          {/* Text Content */}
          <div className='text-center space-y-8'>
            <HeroTitle />
            <HeroCTA />
          </div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className='absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-10' />
    </section>
  );
};

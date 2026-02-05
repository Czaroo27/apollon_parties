"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function NotFound() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className='relative min-h-screen bg-black flex items-center justify-center overflow-hidden'>
      {/* Animated Background */}
      <div className='absolute inset-0'>
        <motion.div
          className='absolute inset-0'
          style={{
            background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(255,255,255,0.03) 0%, transparent 50%)`,
          }}
        />
        <div className='absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000,transparent)]' />
      </div>

      {/* Content */}
      <div className='relative z-10 container mx-auto px-6'>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className='text-center space-y-12'
        >
          {/* 404 Number */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className='relative'
          >
            <h1
              className='text-[20rem] md:text-[25rem] font-light leading-none text-transparent bg-clip-text bg-gradient-to-b from-white/20 to-white/5 select-none'
              style={{ fontFamily: "Georgia, serif" }}
            >
              404
            </h1>
            <motion.div
              className='absolute inset-0 flex items-center justify-center'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <div className='text-white/40 text-xl md:text-2xl tracking-[0.5em] uppercase font-light'>
                Zaginiona
              </div>
            </motion.div>
          </motion.div>

          {/* Text Content */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className='space-y-8 max-w-2xl mx-auto'
          >
            <div className='space-y-4'>
              <h2
                className='text-4xl md:text-5xl font-light text-white'
                style={{ fontFamily: "Georgia, serif" }}
              >
                Ta strona nie istnieje
              </h2>
              <div className='w-16 h-[1px] bg-white/30 mx-auto' />
            </div>

            <p className='text-lg text-white/60 leading-relaxed font-light'>
              Strona, której szukasz, została przeniesiona lub nigdy nie
              istniała.
              <br />
              Może to być znak, żeby odkryć nasze wydarzenia?
            </p>
          </motion.div>

          {/* Buttons */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className='flex flex-col sm:flex-row gap-4 justify-center pt-8'
          >
            <Link
              href='/'
              className='group relative px-10 py-4 border border-white/20 text-white font-light tracking-wider hover:bg-white hover:text-black transition-all duration-300 text-sm uppercase overflow-hidden'
            >
              <span className='relative z-10'>Strona główna</span>
              <motion.div
                className='absolute inset-0 bg-white'
                initial={{ x: "-100%" }}
                whileHover={{ x: 0 }}
                transition={{ duration: 0.3 }}
              />
            </Link>

            <Link
              href='/events'
              className='group relative px-10 py-4 bg-white text-black font-light tracking-wider hover:bg-white/90 transition-all duration-300 text-sm uppercase overflow-hidden'
            >
              <span className='relative z-10'>Zobacz wydarzenia</span>
            </Link>
          </motion.div>

          {/* Floating particles */}
          <div className='absolute inset-0 overflow-hidden pointer-events-none'>
            {typeof window !== "undefined" &&
              [...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className='absolute w-1 h-1 bg-white/20 rounded-full'
                  initial={{
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                  }}
                  animate={{
                    y: [null, Math.random() * window.innerHeight],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: Math.random() * 10 + 10,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              ))}
          </div>
        </motion.div>
      </div>

      {/* Gradient Overlays */}
      <div className='absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black to-transparent pointer-events-none' />
      <div className='absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none' />
    </div>
  );
}

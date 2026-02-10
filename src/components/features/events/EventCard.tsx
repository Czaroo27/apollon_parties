"use client";

import { useState } from "react";
import { Countdown, isEventSecret } from "@/components/ui/Countdown";

interface EventCardProps {
  image: string;
  date: string;
  title: string;
  description: string;
  time: string;
  price: string;
  isSecret?: boolean;
  revealAt?: string | null;
}

export const EventCard = ({
  image,
  date,
  title,
  description,
  time,
  price,
  isSecret,
  revealAt,
}: EventCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const secret = isEventSecret({ isSecret, revealAt });

  return (
    <div className='group relative overflow-hidden cursor-pointer'>
      <div className='relative aspect-[3/4] overflow-hidden'>
        <img
          src={image}
          alt={secret ? "Wkrótce" : title}
          className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
            secret
              ? "blur-3xl scale-105 grayscale brightness-75 group-hover:brightness-90"
              : "group-hover:brightness-90"
          }`}
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80";
          }}
        />

        <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />

        {secret && (
          <>
            <div className='absolute inset-0 bg-black/40' />
            <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full bg-black/50 border border-white/20'>
              <svg
                className='w-7 h-7 text-white/90'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  d='M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z'
                />
              </svg>
            </div>
          </>
        )}

        {!secret && (
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsFavorite(!isFavorite);
            }}
            className='absolute top-4 right-4 w-10 h-10 bg-black/20 backdrop-blur-sm flex items-center justify-center hover:bg-black/40 transition-all'
          >
            <svg
              className={`w-5 h-5 ${isFavorite ? "fill-white" : "fill-none"} stroke-white transition-all`}
              viewBox='0 0 24 24'
              strokeWidth={1.5}
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z'
              />
            </svg>
          </button>
        )}

        {!secret && (
          <div className='absolute bottom-4 left-4 bg-white px-4 py-2'>
            <span className='text-black text-xs font-bold tracking-widest uppercase'>
              {date}
            </span>
          </div>
        )}
      </div>

      <div className='py-6 space-y-3'>
        <h3
          className='text-3xl font-light text-white leading-tight group-hover:text-white/80 transition-colors'
          style={{ fontFamily: "Georgia, serif" }}
        >
          {secret ? "???" : title}
        </h3>

        {secret && revealAt ? (
          <Countdown revealAt={revealAt} label='Odsłonięcie za:' size='sm' />
        ) : (
          <>
            <p className='text-white/60 text-sm font-light leading-relaxed'>
              {description}
            </p>
            <div className='flex items-center justify-between pt-4 text-sm'>
              <span className='text-white/40 font-light'>{time}</span>
              <span className='text-white font-light'>{price}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

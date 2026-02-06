"use client";

import { useState } from "react";

interface EventCardProps {
  image: string;
  date: string;
  title: string;
  description: string;
  time: string;
  price: string;
}

export const EventCard = ({
  image,
  date,
  title,
  description,
  time,
  price,
}: EventCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className='group relative overflow-hidden cursor-pointer'>
      {/* Image Container */}
      <div className='relative aspect-[3/4] overflow-hidden'>
        <img
          src={image}
          alt={title}
          className='w-full h-full object-cover transition-all duration-700 group-hover:scale-105 group-hover:brightness-90'
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80';
          }}
        />

        {/* Subtle gradient overlay */}
        <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' />

        {/* Favorite Button */}
        <button
          onClick={() => setIsFavorite(!isFavorite)}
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

        {/* Date Badge */}
        <div className='absolute bottom-4 left-4 bg-white px-4 py-2'>
          <span className='text-black text-xs font-bold tracking-widest uppercase'>
            {date}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className='py-6 space-y-3'>
        <h3
          className='text-3xl font-light text-white leading-tight group-hover:text-white/80 transition-colors'
          style={{ fontFamily: "Georgia, serif" }}
        >
          {title}
        </h3>

        <p className='text-white/60 text-sm font-light leading-relaxed'>
          {description}
        </p>

        <div className='flex items-center justify-between pt-4 text-sm'>
          <span className='text-white/40 font-light'>{time}</span>
          <span className='text-white font-light'>{price}</span>
        </div>
      </div>
    </div>
  );
};

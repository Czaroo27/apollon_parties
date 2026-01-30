"use client";

import { useState } from "react";
import Image from "next/image";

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
    <div className='group relative h-[600px] overflow-hidden cursor-pointer'>
      {/* Image */}
      <Image
        src={image}
        alt={title}
        fill
        className='object-cover transition-transform duration-700 group-hover:scale-110'
      />

      {/* Dark overlay gradient */}
      <div className='absolute inset-0 bg-gradient-to-t from-black from-30% via-black/80 via-60% to-transparent' />

      {/* Favorite button */}
      <button
        onClick={() => setIsFavorite(!isFavorite)}
        className='absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors z-20'
      >
        <svg
          className={`w-5 h-5 ${isFavorite ? "fill-white" : "fill-none"} stroke-white transition-all`}
          viewBox='0 0 24 24'
          strokeWidth={2}
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z'
          />
        </svg>
      </button>

      {/* Content */}
      <div className='absolute inset-0 flex flex-col justify-end p-8 z-10'>
        {/* Date badge */}
        <div className='absolute bottom-[200px] left-8 bg-white text-black px-5 py-2.5 text-sm font-bold tracking-wider'>
          {date}
        </div>

        {/* Title and description */}
        <div className='space-y-3 mb-6'>
          <h3 className='text-4xl font-bold text-white font-[family-name:var(--font-heading)] leading-tight'>
            {title}
          </h3>
          <p className='text-white/80 text-base'>{description}</p>
        </div>

        {/* Time and price */}
        <div className='flex items-center justify-between text-white'>
          <span className='text-sm'>{time}</span>
          <span className='text-lg font-semibold'>{price}</span>
        </div>
      </div>
    </div>
  );
};

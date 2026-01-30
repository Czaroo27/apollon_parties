const features = [
  {
    icon: (
      <svg
        className='w-6 h-6 text-white'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
        />
      </svg>
    ),
    text: "Bezpieczna płatność",
  },
  {
    icon: (
      <svg
        className='w-6 h-6 text-white'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
        />
      </svg>
    ),
    text: "Natychmiastowe potwierdzenie",
  },
  {
    icon: (
      <svg
        className='w-6 h-6 text-white'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z'
        />
      </svg>
    ),
    text: "Bilety mobilne",
  },
];

export const CTAFeatures = () => {
  return (
    <div className='flex flex-wrap items-center justify-center gap-8 md:gap-12'>
      {features.map((feature, index) => (
        <div key={index} className='flex items-center gap-3'>
          <div className='text-white/70'>{feature.icon}</div>
          <span className='text-white/70 text-sm'>{feature.text}</span>
        </div>
      ))}
    </div>
  );
};

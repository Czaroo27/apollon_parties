const contactInfo = [
  {
    icon: (
      <svg
        className='w-4 h-4'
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
    label: "kontakt@apollonparties.club",
  },
  {
    icon: (
      <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
        />
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
        />
      </svg>
    ),
    label: "Warszawa, Polska",
  },
  {
    icon: (
      <svg
        className='w-4 h-4'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeWidth={2}
          d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
        />
      </svg>
    ),
    label: "Pt-Sb: 22:00 - 6:00",
  },
];

export const FooterContact = () => {
  return (
    <div className='space-y-4'>
      <h3 className='text-white font-semibold uppercase tracking-wider text-sm'>
        Kontakt
      </h3>
      <ul className='space-y-3'>
        {contactInfo.map((info, index) => (
          <li
            key={index}
            className='text-white/60 text-sm flex items-start gap-3'
          >
            <span className='text-white/40 mt-0.5'>{info.icon}</span>
            <span>{info.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

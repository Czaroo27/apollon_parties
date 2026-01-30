const stats = [
  {
    value: "500+",
    label: "Ekskluzywnych wydarzeń",
  },
  {
    value: "10K+",
    label: "Premium członków",
  },
  {
    value: "★ 4.9",
    label: "Ocena",
  },
];

export const AuthHero = () => {
  return (
    <div className='relative h-full min-h-screen'>
      {/* Background Image */}
      <div
        className='absolute inset-0 bg-cover bg-center'
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1200&q=80')",
        }}
      />

      {/* Overlay */}
      <div className='absolute inset-0 bg-black/60' />

      {/* Content */}
      <div className='relative h-full flex flex-col justify-center items-center text-center px-8 py-20'>
        <div className='max-w-2xl space-y-8'>
          {/* Quote */}
          <div className='space-y-6'>
            <div className='w-16 h-px bg-white/40 mx-auto' />
            <h2 className='text-5xl md:text-6xl font-bold text-white leading-tight font-[family-name:var(--font-heading)]'>
              "Tam, gdzie noc
              <br />
              ożywa"
            </h2>
            <p className='text-white/70 text-lg'>
              Doświadcz najbardziej ekskluzywnych wydarzeń w mieście.
              <br />
              Ograniczony dostęp, nieograniczone wspomnienia.
            </p>
          </div>

          {/* Stats */}
          <div className='grid grid-cols-3 gap-8 pt-12'>
            {stats.map((stat, index) => (
              <div key={index} className='space-y-2'>
                <div className='text-3xl font-bold text-white font-[family-name:var(--font-heading)]'>
                  {stat.value}
                </div>
                <div className='text-xs text-white/60 uppercase tracking-wider'>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

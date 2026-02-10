const stats = [
  {
    value: "500+",
    label: "Gości miesięcznie",
  },
  {
    value: "50+",
    label: "Wydarzeń rocznie",
  },
  {
    value: "4.9★",
    label: "Średnia ocena",
  },
];

export const AboutStats = () => {
  return (
    <div className='grid grid-cols-3 gap-4 md:gap-8 mt-12'>
      {stats.map((stat, index) => (
        <div key={index} className='space-y-2 text-center md:text-left'>
          <div className='text-3xl md:text-4xl lg:text-5xl font-bold text-white font-[family-name:var(--font-heading)]'>
            {stat.value}
          </div>
          <div className='text-xs md:text-sm text-white/60 leading-tight'>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
};

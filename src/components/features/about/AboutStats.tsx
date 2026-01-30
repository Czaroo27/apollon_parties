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
    value: "5★",
    label: "Średnia ocena",
  },
];

export const AboutStats = () => {
  return (
    <div className='grid grid-cols-3 mt-12'>
      {stats.map((stat, index) => (
        <div key={index} className='space-y-1'>
          <div className='text-5xl font-bold text-white font-[family-name:var(--font-heading)]'>
            {stat.value}
          </div>
          <div className='text-sm text-white/60'>{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

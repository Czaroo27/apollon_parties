export const HeroTitle = () => {
  return (
    <div className='flex flex-col items-center space-y-6'>
      <p className='text-sm uppercase tracking-[0.3em] text-white/70 font-light text-center border border-white/20 p-2 mb-4'>
        Apollon Parties | Warszawa
      </p>
      <h1 className='text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.1] font-[family-name:var(--font-heading)] text-center'>
        Wydarzenia, które zostają w pamięci
      </h1>
      <p className='text-lg md:text-xl text-white/80 font-light max-w-2xl mx-auto text-center leading-relaxed'>
        Nowoczesny projekt eventowy z pełną organizacją. Nie sprzedajemy tylko
        biletów – budujemy społeczność.
      </p>
    </div>
  );
};

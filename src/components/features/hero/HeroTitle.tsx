export const HeroTitle = () => {
  return (
    <div className='flex flex-col items-center space-y-6'>
      <p className='text-sm uppercase tracking-[0.3em] text-white/70 font-light text-center '>
        Exclusive Nightlife
      </p>
      <h1 className='text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.1] font-[family-name:var(--font-heading)] text-center'>
        Tam, gdzie noc
        <br />
        staje się sztuką
      </h1>
      <p className='text-lg md:text-xl text-white/80 font-light max-w-2xl mx-auto text-center'>
        Ekskluzywne wydarzenie. Wyselekcjonowane towarzystwo.
        <br />
        Niezapomniane przeżycia.
      </p>
    </div>
  );
};

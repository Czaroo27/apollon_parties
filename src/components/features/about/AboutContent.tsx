import { AboutStats } from "./AboutStats";

export const AboutContent = () => {
  return (
    <div className='space-y-8'>
      <div className='space-y-4'>
        <p className='text-sm uppercase tracking-[0.3em] text-white/60'>
          O nas
        </p>
        <h2 className='text-5xl md:text-6xl font-bold text-white leading-tight font-[family-name:var(--font-heading)]'>
          Redefinicja
          <br />
          nocnego życia
        </h2>
      </div>

      <div className='space-y-6 text-white/80 text-lg leading-relaxed max-w-xl'>
        <p>
          Apollon Parties to nie tylko klub nocny. To przestrzeń, gdzie
          spotykają się ludzie ceniący wyjątkowe doznania, perfekcyjny design i
          niepowtarzalną atmosferę.
        </p>
        <p>
          Każdy wieczór to starannie wyselekcjonowana mieszanka światowej
          muzyki, wykwintnych trunków i towarzystwa, które docenia prawdziwy
          luksus.
        </p>
      </div>

      <AboutStats />
    </div>
  );
};

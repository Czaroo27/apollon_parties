import { AboutStats } from "./AboutStats";

export const AboutContent = () => {
  return (
    <div className='space-y-8'>
      <div className='space-y-4'>
        <p className='text-sm uppercase tracking-[0.3em] text-white/60'>
          O nas
        </p>
        <h2 className='text-5xl md:text-6xl font-bold text-white leading-tight font-[family-name:var(--font-heading)]'>
          Młode pokolenie.
          <br />
          Nowa energia.
        </h2>
      </div>

      <div className='space-y-6 text-white/80 text-lg leading-relaxed max-w-xl'>
        <p>
          Apollon Parties to projekt stworzony z pasji, determinacji i energii
          młodego pokolenia. Rozwijamy się dynamicznie, budując markę
          rozpoznawalną w warszawskim nocnym życiu.
        </p>
        <p>
          Działamy kompleksowo – odpowiadamy za sprzedaż, marketing, wizerunek
          oraz pełną organizację eventów. Rozumiemy potrzeby naszej
          publiczności, bo jesteśmy jej częścią.
        </p>
      </div>

      <AboutStats />
    </div>
  );
};

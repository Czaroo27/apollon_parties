import { HeroTitle } from "./HeroTitle";
import { HeroCTA } from "./HeroCTA";

export const Hero = () => {
  return (
    <section className='relative min-h-screen flex items-center justify-center overflow-hidden'>
      {/* Background image with overlay */}
      <div className='absolute inset-0 z-0'>
        <div className='absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/90 z-10' />
        <div
          className='w-full h-full bg-cover bg-center bg-no-repeat'
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=1920&q=80')",
          }}
        />
      </div>

      {/* Content */}
      <div className='relative z-20 container mx-auto px-6 py-32 text-center'>
        <div className='max-w-5xl mx-auto space-y-12'>
          <HeroTitle />
          <HeroCTA />
        </div>
      </div>

      {/* Decorative elements */}
      <div className='absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-10' />
    </section>
  );
};

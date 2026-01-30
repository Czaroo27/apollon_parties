import { AboutContent } from "./AboutContent";
import { AboutImage } from "./AboutImage";

export const AboutSection = () => {
  return (
    <section className='py-24 bg-[#09090B]'>
      <div className='container mx-auto px-6'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-16 items-center'>
          {/* Left - Content */}
          <AboutContent />

          {/* Right - Image */}
          <AboutImage />
        </div>
      </div>
    </section>
  );
};

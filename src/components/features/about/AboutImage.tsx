import Image from "next/image";

export const AboutImage = () => {
  return (
    <div className='relative h-[600px] overflow-hidden'>
      <Image
        src='/images/IMG_1960.jpg'
        alt='Apollon Parties Interior'
        fill
        className='object-cover'
      />
    </div>
  );
};

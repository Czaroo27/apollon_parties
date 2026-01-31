import Image from "next/image";

export const AboutImage = () => {
  return (
    <div className='relative h-[600px] overflow-hidden'>
      <Image
        src='https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=1200&q=80'
        alt='Apollon Parties Interior'
        fill
        className='object-cover'
      />
    </div>
  );
};

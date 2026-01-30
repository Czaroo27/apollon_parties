interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <div className='flex flex-col items-center text-center space-y-6'>
      {/* Icon */}
      <div className='w-20 h-20 rounded-full bg-white/5 flex items-center justify-center'>
        {icon}
      </div>

      {/* Title */}
      <h3 className='text-2xl font-bold text-white font-[family-name:var(--font-heading)]'>
        {title}
      </h3>

      {/* Description */}
      <p className='text-white/70 text-base leading-relaxed max-w-sm'>
        {description}
      </p>
    </div>
  );
};

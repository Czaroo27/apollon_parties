import Link from "next/link";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

export const DashboardHeader = ({ onMenuClick }: DashboardHeaderProps) => {
  return (
    <header className='border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between h-16 md:h-20'>
          <div className='flex items-center gap-4'>
            {/* Hamburger Menu - Mobile Only */}
            <button
              onClick={onMenuClick}
              className='lg:hidden text-white hover:text-white/80 transition-colors cursor-pointer'
              aria-label='Toggle menu'
            >
              <svg
                className='w-6 h-6'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M4 6h16M4 12h16M4 18h16'
                />
              </svg>
            </button>

            {/* Logo */}
            <Link
              href='/'
              className='text-2xl md:text-3xl font-bold text-white tracking-[0.3em] font-[family-name:var(--font-heading)]'
            >
              Apollon Parties
            </Link>
          </div>

          {/* User Menu */}
          <div className='flex items-center gap-2 md:gap-4'>
            <div className='text-right hidden sm:block'>
              <p className='text-white text-sm font-medium'>Jan Kowalski</p>
              <p className='text-white/60 text-xs'>VIP Member</p>
            </div>
            <div className='w-9 h-9 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center border border-white/10'>
              <span className='text-white text-xs md:text-sm font-semibold'>
                JK
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

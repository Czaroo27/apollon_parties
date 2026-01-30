import { AuthHero } from "./AuthHero";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className='min-h-screen bg-black flex'>
      {/* Left Side - Form */}
      <div className='w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-16'>
        {children}
      </div>

      {/* Right Side - Hero */}
      <div className='hidden lg:block lg:w-1/2'>
        <AuthHero />
      </div>
    </div>
  );
};

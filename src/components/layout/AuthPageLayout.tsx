interface AuthPageLayoutProps {
  children: React.ReactNode;
}

export const AuthPageLayout = ({ children }: AuthPageLayoutProps) => {
  return (
    <div className="min-h-screen bg-black">
      {children}
    </div>
  );
};

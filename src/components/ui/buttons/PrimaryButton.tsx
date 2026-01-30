import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "default" | "outline";
}

export const PrimaryButton = ({
  children,
  className,
  variant = "default",
  ...props
}: PrimaryButtonProps) => {
  return (
    <button
      className={cn(
        "px-8 py-3 font-semibold transition-all duration-200 uppercase tracking-wider cursor-pointer",
        variant === "default" &&
          "bg-white text-black hover:bg-gray-200 active:scale-95",
        variant === "outline" &&
          "border-2 border-white text-white hover:bg-white hover:text-black",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

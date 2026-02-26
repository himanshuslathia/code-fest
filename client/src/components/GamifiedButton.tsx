import { ButtonHTMLAttributes, forwardRef } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion } from "framer-motion";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface GamifiedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "destructive" | "ghost";
  size?: "sm" | "md" | "lg" | "xl";
  isPending?: boolean;
}

export const GamifiedButton = forwardRef<HTMLButtonElement, GamifiedButtonProps>(
  ({ className, variant = "primary", size = "md", isPending, children, disabled, ...props }, ref) => {
    
    const baseStyles = "relative inline-flex items-center justify-center font-display font-bold rounded-xl transition-all duration-150 outline-none";
    
    const variants = {
      primary: "bg-primary text-primary-foreground border-b-4 border-[hsl(var(--primary-shadow))] hover:brightness-110 active:border-b-0 active:translate-y-1",
      secondary: "bg-secondary text-secondary-foreground border-b-4 border-[hsl(var(--secondary-shadow))] hover:brightness-110 active:border-b-0 active:translate-y-1",
      accent: "bg-accent text-accent-foreground border-b-4 border-[hsl(var(--accent-shadow))] hover:brightness-110 active:border-b-0 active:translate-y-1",
      destructive: "bg-destructive text-destructive-foreground border-b-4 border-[hsl(var(--destructive-shadow))] hover:brightness-110 active:border-b-0 active:translate-y-1",
      ghost: "bg-transparent text-muted-foreground hover:bg-slate-800 hover:text-foreground active:scale-95",
    };

    const sizes = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-3 text-base",
      lg: "px-8 py-4 text-lg",
      xl: "px-10 py-5 text-xl",
    };

    const disabledStyles = "opacity-50 cursor-not-allowed active:translate-y-0 active:border-b-4 hover:brightness-100";

    return (
      <motion.button
        ref={ref}
        whileTap={disabled || isPending ? {} : { scale: 0.98 }}
        disabled={disabled || isPending}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          (disabled || isPending) && disabledStyles,
          className
        )}
        {...props}
      >
        {isPending ? (
          <div className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Loading...</span>
          </div>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);

GamifiedButton.displayName = "GamifiedButton";

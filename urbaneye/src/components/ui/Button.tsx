import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

export function Button({ variant = "primary", className, children, ...props }: ButtonProps) {
  const baseClasses = "uppercase tracking-widest text-xs font-bold rounded flex items-center justify-center transition-all duration-500 px-6 py-3";
  
  const variants = {
    primary: "bg-gold-500 text-olive-900 hover:brightness-110 hover:shadow-[0_0_15px_rgba(201,184,130,0.3)]",
    secondary: "bg-transparent border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-olive-900",
    ghost: "bg-transparent text-cream-200 hover:text-gold-500 hover:bg-olive-800/50"
  };

  return (
    <button className={cn(baseClasses, variants[variant], className)} {...props}>
      {children}
    </button>
  );
}

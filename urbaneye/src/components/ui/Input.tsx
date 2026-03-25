import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full bg-transparent border-b border-gold-border text-cream-100 pb-2 focus:outline-none focus:border-gold-500 transition-colors duration-500 font-sans placeholder-cream-200/50",
        className
      )}
      {...props}
    />
  );
}

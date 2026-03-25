import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: "olive" | "gold" | "success" | "warning" | "error";
}

export function Badge({ color = "olive", className, children, ...props }: BadgeProps) {
  const colors = {
    olive: "bg-olive-800 text-cream-200 border border-gold-border",
    gold: "bg-gold-500 text-olive-900",
    success: "bg-[#6B8F4E] text-white",
    warning: "bg-warning text-olive-900",
    error: "bg-[#A63D2F] text-white"
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold",
        colors[color],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

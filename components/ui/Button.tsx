import type { ButtonHTMLAttributes, ReactNode } from "react";

const variants = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-xs",
  secondary: "bg-white text-blue-700 border border-blue-200 hover:bg-blue-50",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-xs",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
  success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  fullWidth?: boolean;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
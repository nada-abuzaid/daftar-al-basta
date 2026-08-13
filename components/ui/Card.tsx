import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
};

export function Card({ children, className = "", interactive = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs ${interactive ? "cursor-pointer transition hover:border-blue-200 hover:shadow-sm" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

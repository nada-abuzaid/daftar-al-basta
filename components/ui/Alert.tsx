type AlertProps = {
  variant?: "error" | "success" | "info";
  children: string;
};

const styles = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
} as const;

export function Alert({ variant = "info", children }: AlertProps) {
  return (
    <div className={`rounded-xl border px-3 py-2 text-sm ${styles[variant]}`}>
      {children}
    </div>
  );
}
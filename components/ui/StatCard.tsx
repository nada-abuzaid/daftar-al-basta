import type { LucideIcon } from "lucide-react";
import { Icon } from "@/components/ui/Icon";

type StatCardProps = {
  label: string;
  value: string;
  accent?: "default" | "warning" | "success";
  icon?: LucideIcon;
};

export function StatCard({ label, value, accent = "default", icon }: StatCardProps) {
  const valueClass =
    accent === "warning"
      ? "text-amber-600"
      : accent === "success"
        ? "text-emerald-600"
        : "text-blue-600";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500">{label}</p>
        {icon ? (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Icon icon={icon} size={14} />
          </span>
        ) : null}
      </div>
      <p className={`mt-1 text-xl font-bold ${valueClass}`}>{value}</p>
    </div>
  );
}
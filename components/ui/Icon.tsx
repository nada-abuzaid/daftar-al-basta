import type { LucideIcon } from "lucide-react";

type IconProps = {
  icon: LucideIcon;
  size?: number;
  className?: string;
};

/**
 * Standardized outline icon wrapper.
 * - strokeWidth 2
 * - rounded line caps/joins
 * - consistent sizing
 */
export function Icon({ icon: IconComponent, size = 20, className = "" }: IconProps) {
  return (
    <IconComponent
      size={size}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    />
  );
}
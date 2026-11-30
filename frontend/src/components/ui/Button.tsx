import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "warning" | "success";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-accent text-paper shadow-[inset_0_1px_0_oklch(1_0_0/0.18),0_1px_2px_oklch(0.2_0.05_266/0.2)] hover:bg-accent-hover hover:-translate-y-px hover:shadow-hover active:translate-y-0 active:bg-accent-active",
  secondary:
    "bg-surface text-ink border border-line-strong shadow-card hover:border-accent-border hover:text-accent hover:-translate-y-px active:translate-y-0",
  ghost: "bg-transparent text-ink-muted hover:bg-surface-sunken hover:text-ink",
  danger:
    "bg-danger-fg text-paper shadow-sm hover:-translate-y-px hover:brightness-110 active:translate-y-0",
  warning:
    "bg-warn-bg text-warn-fg border border-warn-border hover:-translate-y-px hover:border-warn-fg active:translate-y-0",
  success:
    "bg-ok-fg text-paper shadow-sm hover:-translate-y-px hover:brightness-110 active:translate-y-0",
};

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-base",
  lg: "h-12 px-5 text-md",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`inline-flex select-none items-center justify-center gap-2 rounded-control font-medium transition-[background-color,border-color,color,transform,box-shadow,filter] duration-200 ease-out-quart active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANT[variant]} ${SIZE[size]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Icon name="loader-2" size={16} className="motion-safe:animate-spin" />}
      {children}
    </button>
  );
}

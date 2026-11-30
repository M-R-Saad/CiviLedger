import type { ReactNode } from "react";
import { Icon } from "./Icon";

type Variant = "info" | "success" | "warning" | "error";

const TONE: Record<Variant, string> = {
  info: "border-accent-border bg-accent-quiet text-ink",
  success: "border-ok-border bg-ok-bg text-ok-fg",
  warning: "border-warn-border bg-warn-bg text-warn-fg",
  error: "border-danger-border bg-danger-bg text-danger-fg",
};

const ICON_NAME: Record<Variant, string> = {
  info: "info",
  success: "check-circle-2",
  warning: "alert-triangle",
  error: "alert-circle",
};

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
}: {
  variant?: Variant;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex gap-3 rounded-container border p-4 ${TONE[variant]} ${className}`}
      role={variant === "error" ? "alert" : "status"}
    >
      <Icon name={ICON_NAME[variant]} size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

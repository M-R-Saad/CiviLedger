import type { ReactNode } from "react";
import { Rosette } from "../brand/Guilloche";

/** Short heading, one sentence, one action. Used by every empty list and table. */
export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      {icon && (
        <div className="relative mb-3 flex h-24 w-24 items-center justify-center" aria-hidden="true">
          <Rosette
            className="absolute inset-0 h-full w-full text-engrave-strong motion-safe:animate-spin-slow"
            curves={12}
            lobes={8}
            inner={58}
            amp={26}
          />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-accent shadow-card motion-safe:animate-float">
            {icon}
          </span>
        </div>
      )}
      <p className="text-md font-semibold text-ink">{title}</p>
      {description && (
        <p className="max-w-[46ch] text-pretty text-sm text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

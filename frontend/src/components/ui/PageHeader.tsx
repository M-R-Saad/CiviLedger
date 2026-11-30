import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon";

export function PageHeader({
  title,
  description,
  actions,
  backTo,
  backLabel,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  backTo?: string;
  backLabel?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {backTo && (
        <Link
          to={backTo}
          className="group mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink hover:no-underline"
        >
          <Icon
            name="arrow-left"
            size={14}
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          {backLabel}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          {description && (
            <p className="mt-1.5 max-w-[68ch] text-base text-ink-muted">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

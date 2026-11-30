import { useId } from "react";
import { motion } from "framer-motion";

/** Segmented filter with a sliding selection pill. */
export function FilterTabs<K extends string>({
  options,
  value,
  onChange,
  label,
  counts,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
  label?: string;
  counts?: Partial<Record<K, number>>;
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[10px] border border-line bg-surface-sunken p-1"
    >
      {options.map((o) => {
        const active = value === o.key;
        const count = counts?.[o.key];
        return (
          <button
            key={o.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.key)}
            className={`relative inline-flex h-8 items-center gap-1.5 rounded-[7px] px-3 text-sm font-medium transition-colors duration-150 ${
              active ? "text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId={id}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-[7px] border border-line bg-surface shadow-card"
                aria-hidden="true"
              />
            )}
            <span className="relative">{o.label}</span>
            {count !== undefined && (
              <span
                className={`relative rounded-full px-1.5 text-[11px] tabular-nums ${
                  active ? "bg-accent-quiet text-accent" : "bg-surface text-ink-subtle"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

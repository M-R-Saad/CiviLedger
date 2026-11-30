import { useEffect, useRef, type ReactNode } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { Icon } from "./Icon";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode | string;
  color?: "accent" | "ok" | "warn" | "danger" | "default";
  subtitle?: string;
}

const TONE: Record<NonNullable<StatsCardProps["color"]>, { chip: string; value: string }> = {
  accent: { chip: "bg-accent-quiet text-accent", value: "text-ink" },
  ok: { chip: "bg-ok-bg text-ok-fg", value: "text-ink" },
  warn: { chip: "bg-warn-bg text-warn-fg", value: "text-ink" },
  danger: { chip: "bg-danger-bg text-danger-fg", value: "text-ink" },
  default: { chip: "bg-surface-sunken text-ink-muted", value: "text-ink" },
};

/** Numbers tick up once when the tile first enters view. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce || !inView) {
      el.textContent = String(value);
      return;
    }
    const controls = animate(0, value, {
      duration: Math.min(0.4 + value * 0.04, 1),
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, inView, reduce]);

  return <span ref={ref}>{reduce ? value : 0}</span>;
}

export function StatsCard({ label, value, icon, color = "default", subtitle }: StatsCardProps) {
  const c = TONE[color] ?? TONE.default;

  return (
    <div className="group relative h-full overflow-hidden rounded-container border border-line bg-surface p-4 shadow-card transition-[border-color,box-shadow,transform] duration-200 ease-out-quart hover:-translate-y-0.5 hover:border-line-strong hover:shadow-hover sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-ink-muted">{label}</span>
        {icon && (
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 ease-out-expo group-hover:-rotate-6 group-hover:scale-110 ${c.chip}`}
            aria-hidden="true"
          >
            {typeof icon === "string" ? <Icon name={icon} size={16} /> : icon}
          </span>
        )}
      </div>
      <div className={`mt-3 text-[2rem] font-semibold leading-none tracking-tight tabular-nums ${c.value}`}>
        {typeof value === "number" ? <CountUp value={value} /> : value}
      </div>
      {subtitle && <p className="mt-2 text-xs text-ink-subtle">{subtitle}</p>}
    </div>
  );
}

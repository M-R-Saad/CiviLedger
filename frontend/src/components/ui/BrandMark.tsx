import { motion } from "framer-motion";
import { useT } from "../../i18n/I18nProvider";

/**
 * CiviLedger mark: an ink tile holding an open seal ring (the "C") with a citron
 * proof block sitting in its opening: the record, closed by its on-chain anchor.
 */

const RING = "M22.6 21.5A8.6 8.6 0 1 1 22.6 10.5";
const BLOCK = "M24.6 13.1L27.5 16L24.6 18.9L21.7 16Z";

type Tone = "ink" | "paper";

export function LogoMark({
  size = 28,
  tone = "ink",
  animated = false,
  className = "",
}: {
  size?: number;
  /** ink: accent tile on light/dark app chrome. paper: light tile for the dark hero. */
  tone?: Tone;
  animated?: boolean;
  className?: string;
}) {
  const tile = tone === "ink" ? "var(--accent)" : "var(--hero-fg)";
  const stroke = tone === "ink" ? "var(--text-on-accent)" : "var(--hero-bg)";

  const draw = animated
    ? {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
      }
    : {};

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="32" height="32" rx="9" fill={tile} />
      <motion.path
        d={RING}
        stroke={stroke}
        strokeWidth="3.2"
        strokeLinecap="round"
        {...draw}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.path
        d={BLOCK}
        fill="var(--citron)"
        style={{ transformOrigin: "24.6px 16px" }}
        initial={animated ? { scale: 0, rotate: -90 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.5, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

export function BrandMark({
  showWordmark = true,
  size = 28,
  variant = "compact",
  tone = "ink",
}: {
  showWordmark?: boolean;
  size?: number;
  variant?: "compact" | "full";
  tone?: Tone;
}) {
  const { t } = useT();
  const textColor = tone === "ink" ? "text-ink" : "text-hero-fg";
  const subColor = tone === "ink" ? "text-ink-muted" : "text-hero-fg-muted";

  if (variant === "full") {
    return (
      <span className="inline-flex select-none items-center gap-3">
        <LogoMark size={40} tone={tone} />
        <span className="flex flex-col leading-none">
          <span className={`text-lg font-semibold tracking-tight ${textColor}`}>
            {t("app.name")}
          </span>
          <span className={`mt-1 text-xs ${subColor}`}>{t("app.tagline")}</span>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex select-none items-center gap-2.5">
      <LogoMark size={size} tone={tone} />
      {showWordmark && (
        <span className={`text-md font-semibold tracking-tight ${textColor}`}>
          {t("app.name")}
        </span>
      )}
    </span>
  );
}

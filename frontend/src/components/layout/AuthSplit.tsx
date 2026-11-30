import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useT } from "../../i18n/I18nProvider";
import { Icon } from "../ui/Icon";
import { Rosette } from "../brand/Guilloche";
import { LogoMark } from "../ui/BrandMark";

const EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Two-column auth layout: an engraved ink panel that explains the promise,
 * and the paper side that holds the task. The panel hides below lg.
 */
export function AuthSplit({ children }: { children: ReactNode }) {
  const { t } = useT();
  const points = [
    { key: "tamperproof", icon: "fingerprint" },
    { key: "citizen", icon: "hand-heart" },
    { key: "instant", icon: "timer" },
  ];

  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-hero-bg text-hero-fg lg:sticky lg:top-16 lg:flex lg:h-[calc(100svh-4rem)] lg:flex-col lg:justify-between lg:self-start lg:p-12 xl:p-16">
        <Rosette
          className="absolute -bottom-56 -right-56 -z-10 h-[44rem] w-[44rem] text-hero-line motion-safe:animate-spin-slow"
          curves={22}
          lobes={11}
        />
        <Rosette
          className="absolute -left-24 -top-24 -z-10 h-72 w-72 text-hero-line motion-safe:animate-spin-slower"
          curves={12}
          lobes={7}
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EXPO }}
        >
          <LogoMark size={44} tone="paper" animated />
          <h2 className="mt-8 max-w-[18ch] text-balance text-[clamp(1.8rem,1.2rem+1.5vw,2.5rem)] font-semibold leading-[1.1] tracking-tight">
            {t("landing.what.heading")}
          </h2>
        </motion.div>

        <ul className="mt-12 space-y-5">
          {points.map((p, i) => (
            <motion.li
              key={p.key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.25 + i * 0.1, ease: EXPO }}
              className="flex items-center gap-3.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hero-line bg-hero-bg2 text-citron">
                <Icon name={p.icon} size={17} />
              </span>
              <span className="text-md font-medium">{t(`landing.what.${p.key}.title`)}</span>
            </motion.li>
          ))}
        </ul>
      </aside>

      <div className="relative flex items-start justify-center px-5 py-10 sm:px-8 sm:py-14 lg:items-center">
        <div className="bg-ledger pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative w-full max-w-xl">{children}</div>
      </div>
    </div>
  );
}

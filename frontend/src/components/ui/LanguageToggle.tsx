import { motion } from "framer-motion";
import { useId } from "react";
import { useT } from "../../i18n/I18nProvider";

/** Segmented EN / বাংলা switch with a sliding selection pill. */
export function LanguageToggle({ tone = "default" }: { tone?: "default" | "hero" }) {
  const { lang, setLang, t } = useT();
  const pillId = useId();

  const frame =
    tone === "hero"
      ? "border-hero-line bg-transparent"
      : "border-line-strong bg-surface";
  const idle =
    tone === "hero"
      ? "text-hero-fg-muted hover:text-hero-fg"
      : "text-ink-muted hover:text-ink";
  const active = tone === "hero" ? "text-hero-bg" : "text-accent";
  const pill = tone === "hero" ? "bg-hero-fg" : "bg-accent-quiet";

  const options: { code: "en" | "bn"; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "bn", label: "বাংলা" },
  ];

  return (
    <div
      className={`inline-flex h-8 items-center rounded-control border p-0.5 ${frame}`}
      role="group"
      aria-label={t("lang.toggle")}
    >
      {options.map((o) => {
        const on = lang === o.code;
        return (
          <button
            key={o.code}
            type="button"
            onClick={() => setLang(o.code)}
            aria-pressed={on}
            className={`relative h-full rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150 ${
              on ? active : idle
            }`}
          >
            {on && (
              <motion.span
                layoutId={pillId}
                className={`absolute inset-0 rounded-[6px] ${pill}`}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden="true"
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

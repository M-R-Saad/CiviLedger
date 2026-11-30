import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "../../context/ThemeProvider";
import { useT } from "../../i18n/I18nProvider";
import { Icon } from "./Icon";

export function ThemeToggle({ tone = "default" }: { tone?: "default" | "hero" }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { t } = useT();
  const isDark = resolvedTheme === "dark";

  const skin =
    tone === "hero"
      ? "border-hero-line bg-transparent text-hero-fg-muted hover:bg-hero-bg2 hover:text-hero-fg"
      : "border-line-strong bg-surface text-ink-muted hover:bg-surface-sunken hover:text-ink";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t("theme.switchToLight") : t("theme.switchToDark")}
      title={isDark ? t("theme.switchToLight") : t("theme.switchToDark")}
      className={`inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-control border transition-colors duration-150 ease-out ${skin}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={resolvedTheme}
          initial={{ opacity: 0, y: 10, rotate: -60 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: -10, rotate: 60 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center justify-center"
        >
          <Icon name={isDark ? "sun" : "moon"} size={16} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

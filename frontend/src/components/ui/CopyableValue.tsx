import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "../../i18n/I18nProvider";
import { truncateMiddle } from "../../lib/format";
import { Icon } from "./Icon";

interface CopyableValueProps {
  value: string;
  /** `token` shows in full; hash / address / tx are truncated in the middle. */
  kind?: "hash" | "address" | "token" | "tx";
  href?: string | null;
}

export function CopyableValue({
  value,
  kind = "token",
  href,
}: CopyableValueProps) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const shown = kind === "token" ? value : truncateMiddle(value);

  async function copy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <span className="inline-flex max-w-full items-center gap-1.5 align-middle">
      <code
        className="truncate rounded-[5px] border border-line bg-surface-sunken px-2 py-0.5 font-mono text-xs text-ink"
        title={value}
      >
        {shown}
      </code>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] transition-colors ${
          copied
            ? "bg-ok-bg text-ok-fg"
            : "text-ink-muted hover:bg-surface-sunken hover:text-ink"
        }`}
        aria-label={copied ? t("action.copied") : t("action.copy")}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "ok" : "copy"}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.12 }}
            className="inline-flex items-center justify-center"
          >
            <Icon name={copied ? "check" : "copy"} size={13} />
          </motion.span>
        </AnimatePresence>
      </button>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
          aria-label={t("action.viewOnExplorer")}
        >
          <Icon name="external-link" size={13} />
        </a>
      )}
    </span>
  );
}

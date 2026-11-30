import { useT } from "../../i18n/I18nProvider";

const TONE: Record<string, { pill: string; dot: string; pulse?: boolean }> = {
  ACTIVE: {
    pill: "border-ok-border bg-ok-bg text-ok-fg",
    dot: "bg-ok-fg",
  },
  VALID: {
    pill: "border-ok-border bg-ok-bg text-ok-fg",
    dot: "bg-ok-fg",
  },
  PENDING: {
    pill: "border-warn-border bg-warn-bg text-warn-fg",
    dot: "bg-warn-fg",
    pulse: true,
  },
  SUSPENDED: {
    pill: "border-warn-border bg-warn-bg text-warn-fg",
    dot: "bg-warn-fg",
  },
  REVOKED: {
    pill: "border-danger-border bg-danger-bg text-danger-fg",
    dot: "bg-danger-fg",
  },
  EXPIRED: {
    pill: "border-danger-border bg-danger-bg text-danger-fg",
    dot: "bg-danger-fg",
  },
  INVALID_SIGNATURE: {
    pill: "border-danger-border bg-danger-bg text-danger-fg",
    dot: "bg-danger-fg",
  },
  ISSUER_NOT_TRUSTED: {
    pill: "border-danger-border bg-danger-bg text-danger-fg",
    dot: "bg-danger-fg",
  },
  SUPERSEDED: {
    pill: "border-line bg-surface-sunken text-ink-muted",
    dot: "bg-ink-subtle",
  },
};

/** Takes a semantic status key, renders the translated label with a status dot. */
export function StatusPill({ status }: { status: string }) {
  const { t } = useT();
  const style = TONE[status] ?? {
    pill: "border-line bg-surface-sunken text-ink-muted",
    dot: "bg-ink-subtle",
  };
  const labelKey = `status.${status}`;
  const translated = t(labelKey);
  const label = translated === labelKey ? status : translated;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style.pill}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot} ${
          style.pulse ? "motion-safe:animate-pulse" : ""
        }`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

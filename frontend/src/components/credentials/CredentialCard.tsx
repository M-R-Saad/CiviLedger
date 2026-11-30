import { Link } from "react-router-dom";
import { StatusPill } from "../ui/StatusPill";
import { Icon } from "../ui/Icon";
import { Rosette, WaveBand } from "../brand/Guilloche";
import { useT } from "../../i18n/I18nProvider";
import { formatDate, truncateMiddle } from "../../lib/format";
import type { Credential } from "../../types";

/** Each credential type gets its own engraving ink, like different banknote denominations. */
const TYPE_META: Record<string, { icon: string; band: string; ink: string; chip: string }> = {
  IDENTITY: {
    icon: "id-card",
    band: "bg-accent-quiet",
    ink: "text-accent",
    chip: "bg-accent text-paper",
  },
  ACADEMIC_DEGREE: {
    icon: "graduation-cap",
    band: "bg-ok-bg",
    ink: "text-ok-fg",
    chip: "bg-ok-fg text-paper",
  },
  DRIVING_LICENSE: {
    icon: "car",
    band: "bg-warn-bg",
    ink: "text-warn-fg",
    chip: "bg-warn-fg text-paper",
  },
};

const FALLBACK = TYPE_META.IDENTITY;

export function CredentialCard({
  credential,
  children,
}: {
  credential: Credential;
  children?: React.ReactNode;
}) {
  const { t, lang } = useT();
  const code = credential.CredentialType?.code || "";
  const meta = TYPE_META[code] ?? { ...FALLBACK, icon: "file-check-2" };
  const detailHref = `/citizen/credential/${credential.id}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-surface shadow-card transition-[border-color,box-shadow,transform] duration-300 ease-out-quart hover:-translate-y-1 hover:border-line-strong hover:shadow-hover">
      {/* Engraved header band */}
      <div className={`relative h-24 overflow-hidden ${meta.band}`}>
        <WaveBand className={`absolute inset-0 h-full w-full opacity-30 ${meta.ink}`} lines={12} waves={3} />
        <Rosette
          className={`absolute -right-12 -top-14 h-44 w-44 opacity-40 transition-transform duration-[1.5s] ease-out-expo group-hover:rotate-45 ${meta.ink}`}
          curves={12}
          lobes={10}
        />
        <div className="relative flex items-start justify-between gap-3 p-4">
          <span className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-card ${meta.chip}`}>
            <Icon name={meta.icon} size={22} />
          </span>
          <StatusPill status={credential.status_cache} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-4">
        <Link
          to={detailHref}
          className="block truncate text-lg font-semibold tracking-tight text-ink transition-colors after:absolute after:inset-0 after:content-[''] hover:text-accent hover:no-underline"
        >
          {credential.CredentialType?.display_name || credential.credential_type_id}
        </Link>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-ink-muted">
          <Icon name="landmark" size={14} className="shrink-0" />
          {credential.issuer?.name || credential.issuer_org_id}
        </p>

        <dl className="mb-5 mt-4 grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-ink-subtle">{t("common.issued")}</dt>
            <dd className="mt-0.5 font-medium tabular-nums text-ink">
              {formatDate(credential.issued_at, lang)}
            </dd>
          </div>
          <div>
            <dt className="text-ink-subtle">
              {credential.expires_at ? t("common.expires") : t("verify.evidence.anchorId")}
            </dt>
            <dd className={`mt-0.5 truncate text-ink ${credential.expires_at ? "font-medium tabular-nums" : "font-mono"}`}>
              {credential.expires_at
                ? formatDate(credential.expires_at, lang)
                : credential.onchain_anchor_id
                  ? truncateMiddle(credential.onchain_anchor_id, 6, 4)
                  : t("common.na")}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-line-strong pt-3.5 [&_a]:relative [&_a]:z-10">
          <span className="serial truncate text-ink-subtle">
            No. {truncateMiddle(credential.id, 4, 4).toUpperCase()}
          </span>
          {children}
        </div>
      </div>

      {/* Holographic sheen on hover */}
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,oklch(1_0_0/0.35)_50%,transparent_65%)] transition-transform duration-700 ease-out group-hover:translate-x-full dark:bg-[linear-gradient(105deg,transparent_35%,oklch(1_0_0/0.06)_50%,transparent_65%)]"
        aria-hidden="true"
      />
    </article>
  );
}

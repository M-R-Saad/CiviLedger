import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApi } from "../../hooks/useApi";
import { useT } from "../../i18n/I18nProvider";
import { governanceApi } from "../../services/api";
import { formatDateTime } from "../../lib/format";
import { txUrl } from "../../lib/explorer";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";

interface GovEventRow {
  id: string;
  event_type: string;
  details?: { name?: string; onchain_address?: string };
  onchain_tx_hash?: string;
  createdAt?: string;
  created_at?: string;
}

interface StatusEventRow {
  id: string;
  previous_status: string;
  new_status: string;
  reason?: string;
  onchain_tx_hash?: string;
  createdAt?: string;
  created_at?: string;
}

export default function AuditLog() {
  const { t, lang } = useT();
  const { run, data, loading } = useApi<{
    governanceEvents?: GovEventRow[];
    statusEvents?: StatusEventRow[];
  }>(governanceApi.auditLog);
  const [tab, setTab] = useState<"governance" | "status">("governance");

  useEffect(() => {
    run();
  }, [run]);

  const govEvents = data?.governanceEvents || [];
  const statusEvents = data?.statusEvents || [];

  const govColumns: Column<GovEventRow>[] = [
    {
      key: "event_type",
      header: t("oversight.colEvent"),
      render: (e) => {
        const mapped = e.event_type.includes("APPROVED")
          ? "ACTIVE"
          : e.event_type.includes("PROPOSED")
            ? "PENDING"
            : "SUPERSEDED";
        return (
          <div className="flex items-center gap-2">
            <StatusPill status={mapped} />
            <span className="font-mono text-xs text-ink-muted">
              {e.event_type}
            </span>
          </div>
        );
      },
    },
    {
      key: "details",
      header: t("oversight.colDetails"),
      render: (e) => (
        <span className="text-ink">
          {e.details?.name || e.details?.onchain_address?.slice(0, 12) || "—"}
        </span>
      ),
    },
    {
      key: "tx",
      header: t("oversight.colTxHash"),
      render: (e) =>
        e.onchain_tx_hash ? (
          <CopyableValue
            value={e.onchain_tx_hash}
            kind="tx"
            href={txUrl(e.onchain_tx_hash)}
          />
        ) : (
          <span className="text-ink-subtle">—</span>
        ),
    },
    {
      key: "time",
      header: t("oversight.colTime"),
      render: (e) => {
        const raw = e.createdAt || e.created_at || "";
        return (
          <span className="tabular-nums text-ink-muted">
            {raw ? formatDateTime(raw, lang) : "—"}
          </span>
        );
      },
    },
  ];

  const statusColumns: Column<StatusEventRow>[] = [
    {
      key: "previous",
      header: t("oversight.colPrevious"),
      render: (e) => <StatusPill status={e.previous_status} />,
    },
    {
      key: "new",
      header: t("oversight.colNew"),
      render: (e) => <StatusPill status={e.new_status} />,
    },
    {
      key: "reason",
      header: t("oversight.colReason"),
      render: (e) => (
        <span className="text-ink-muted">{e.reason || "—"}</span>
      ),
    },
    {
      key: "tx",
      header: t("oversight.colTxHash"),
      render: (e) =>
        e.onchain_tx_hash ? (
          <CopyableValue
            value={e.onchain_tx_hash}
            kind="tx"
            href={txUrl(e.onchain_tx_hash)}
          />
        ) : (
          <span className="text-ink-subtle">—</span>
        ),
    },
    {
      key: "time",
      header: t("oversight.colTime"),
      render: (e) => {
        const raw = e.createdAt || e.created_at || "";
        return (
          <span className="tabular-nums text-ink-muted">
            {raw ? formatDateTime(raw, lang) : "—"}
          </span>
        );
      },
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title={t("nav.auditLog")}
        description={t("oversight.auditSubtitle")}
        backTo="/oversight"
        backLabel={t("oversight.backToDashboard")}
      />

      {/* Animated segmented tabs */}
      <div className="inline-flex rounded-container border border-line bg-surface-sunken p-1">
        {(
          [
            {
              key: "governance",
              label: t("oversight.tabGovernance"),
              count: govEvents.length,
            },
            {
              key: "status",
              label: t("oversight.tabStatus"),
              count: statusEvents.length,
            },
          ] as const
        ).map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`relative rounded-control px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active ? "text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="audit-tab-pill"
                  transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                  className="absolute inset-0 rounded-control border border-line bg-surface shadow-sm"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {item.label}
                <span className="rounded-full bg-surface-sunken px-1.5 py-0.5 text-[11px] tabular-nums text-ink-muted">
                  {item.count}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {tab === "governance" ? (
        <DataTable
          columns={govColumns}
          rows={govEvents}
          getRowKey={(e) => e.id}
          loading={loading}
          caption={t("oversight.tabGovernance")}
          empty={
            <EmptyState
              icon={<Icon name="scroll-text" size={26} />}
              title={t("oversight.govEmpty")}
            />
          }
        />
      ) : (
        <DataTable
          columns={statusColumns}
          rows={statusEvents}
          getRowKey={(e) => e.id}
          loading={loading}
          caption={t("oversight.tabStatus")}
          empty={
            <EmptyState
              icon={<Icon name="file-check-2" size={26} />}
              title={t("oversight.statusEmpty")}
            />
          }
        />
      )}
    </div>
  );
}

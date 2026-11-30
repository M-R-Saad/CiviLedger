import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import { useT } from "../../i18n/I18nProvider";
import { issuerApi } from "../../services/api";
import { formatDate } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatsCard } from "../../components/ui/StatsCard";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { StatusPill } from "../../components/ui/StatusPill";
import { CopyableValue } from "../../components/ui/CopyableValue";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Field";
import { EmptyState } from "../../components/ui/EmptyState";
import { Icon } from "../../components/ui/Icon";
import { FilterTabs } from "../../components/ui/FilterTabs";
import { StaggerGrid, StaggerItem } from "../../components/ui/Motion";
import type { Credential } from "../../types";

interface IssuerStats {
  total: number;
  active: number;
  suspended: number;
  revoked: number;
}

const FILTERS = ["ALL", "ACTIVE", "SUSPENDED", "REVOKED"] as const;

export default function IssueDashboard() {
  const { t, lang } = useT();
  const { run, data: credentials, loading } = useApi<Credential[]>(
    issuerApi.listIssued
  );
  const [stats, setStats] = useState<IssuerStats | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [query, setQuery] = useState("");

  useEffect(() => {
    run();
    issuerApi
      .stats()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, [run]);

  const rows = useMemo(() => {
    const list = credentials || [];
    const q = query.trim().toLowerCase();
    return list.filter((c) => {
      if (filter !== "ALL" && c.status_cache !== filter) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.citizen_user_id.toLowerCase().includes(q) ||
        (c.CredentialType?.display_name || "").toLowerCase().includes(q)
      );
    });
  }, [credentials, filter, query]);

  const columns: Column<Credential>[] = [
    {
      key: "id",
      header: t("issuer.colCredential"),
      render: (c) => (
        <div className="space-y-1">
          {c.CredentialType?.display_name && (
            <p className="text-xs font-medium text-ink">
              {c.CredentialType.display_name}
            </p>
          )}
          <CopyableValue value={c.id} kind="hash" />
        </div>
      ),
    },
    {
      key: "citizen",
      header: t("common.citizen"),
      render: (c) => <CopyableValue value={c.citizen_user_id} kind="hash" />,
    },
    {
      key: "status",
      header: t("common.status"),
      render: (c) => <StatusPill status={c.status_cache} />,
    },
    {
      key: "issued_at",
      header: t("common.issued"),
      render: (c) => (
        <span className="tabular-nums text-ink-muted">
          {formatDate(c.issued_at, lang)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (c) => (
        <div className="inline-flex items-center gap-2">
          <Link
            to={`/issuer/credential/${c.id}`}
            className="rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-sunken hover:no-underline"
          >
            {t("action.view")}
          </Link>
          <Link
            to={`/issuer/manage/${c.id}`}
            className="rounded-control border border-accent-border bg-accent-quiet px-2.5 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-paper hover:no-underline"
          >
            {t("action.manage")}
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={t("issuer.dashboardTitle")}
        description={t("issuer.dashboardSubtitle")}
        actions={
          <Link to="/issuer/new" className="hover:no-underline">
            <Button>
              <Icon name="file-plus" size={16} />
              {t("nav.issueNew")}
            </Button>
          </Link>
        }
      />

      {stats && (
        <StaggerGrid className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StaggerItem>
            <StatsCard
              label={t("stats.totalIssued")}
              value={stats.total}
              color="accent"
              icon="file-check-2"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.ACTIVE")}
              value={stats.active}
              color="ok"
              icon="shield-check"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.SUSPENDED")}
              value={stats.suspended}
              color="warn"
              icon="pause-circle"
            />
          </StaggerItem>
          <StaggerItem>
            <StatsCard
              label={t("status.REVOKED")}
              value={stats.revoked}
              color="danger"
              icon="x-circle"
            />
          </StaggerItem>
        </StaggerGrid>
      )}

      {/* Search + filter toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          options={FILTERS.map((key) => ({
            key,
            label: key === "ALL" ? t("filter.all") : t(`status.${key}`),
          }))}
          value={filter}
          onChange={setFilter}
        />
        <div className="relative w-full sm:w-72">
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
          <Input
            className="pl-9"
            type="search"
            placeholder={t("issuer.searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(c) => c.id}
        loading={loading}
        caption={t("issuer.dashboardTitle")}
        empty={
          <EmptyState
            icon={<Icon name="file-check-2" size={26} />}
            title={t("issuer.emptyTitle")}
            description={t("issuer.emptyBody")}
            action={
              <Link to="/issuer/new" className="hover:no-underline">
                <Button size="sm">{t("nav.issueNew")}</Button>
              </Link>
            }
          />
        }
      />
    </div>
  );
}
